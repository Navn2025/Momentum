import logging
from datetime import datetime, timezone

from sqlalchemy.orm import Session

from app.core.exceptions import ConflictError, UnauthorizedError
from app.core.security import (
    create_access_token,
    generate_password_reset_token,
    generate_refresh_token,
    hash_opaque_token,
    hash_password,
    verify_password,
)
from app.models.password_reset_token import PasswordResetToken
from app.models.refresh_token import RefreshToken
from app.models.user import User
from app.repositories.password_reset_token_repository import PasswordResetTokenRepository
from app.repositories.refresh_token_repository import RefreshTokenRepository
from app.repositories.user_repository import UserRepository
from app.schemas.auth import LoginRequest, RegisterRequest, TokenResponse

logger = logging.getLogger("flowtrack.auth")


class AuthService:
    """Owns the register/login/refresh/logout/password-reset flows.

    Kept framework-agnostic (no FastAPI imports) so it's testable directly and
    reusable from anywhere else that needs to authenticate a user (e.g. a
    future CLI or the AI tool layer), not just the HTTP route handlers.
    """

    def __init__(self, db: Session) -> None:
        self.db = db
        self.users = UserRepository(db)
        self.refresh_tokens = RefreshTokenRepository(db)
        self.password_reset_tokens = PasswordResetTokenRepository(db)

    def register(self, data: RegisterRequest) -> tuple[User, TokenResponse]:
        if self.users.get_by_email(data.email) is not None:
            raise ConflictError("An account with this email already exists.")

        user = self.users.create(
            User(
                email=data.email,
                hashed_password=hash_password(data.password),
                full_name=data.full_name,
            )
        )
        tokens = self._issue_tokens(user)
        return user, tokens

    def login(self, data: LoginRequest) -> tuple[User, TokenResponse]:
        user = self.users.get_by_email(data.email)
        if user is None or not verify_password(data.password, user.hashed_password):
            raise UnauthorizedError("Incorrect email or password.")
        if not user.is_active:
            raise UnauthorizedError("This account has been deactivated.")

        user.last_login_at = datetime.now(timezone.utc)
        self.users.update(user)

        tokens = self._issue_tokens(user)
        return user, tokens

    def refresh(self, raw_refresh_token: str) -> TokenResponse:
        token_hash = hash_opaque_token(raw_refresh_token)
        stored = self.refresh_tokens.get_by_hash(token_hash)

        if stored is None or stored.revoked_at is not None:
            raise UnauthorizedError("Refresh token is invalid or has been revoked.")
        if stored.expires_at < datetime.now(timezone.utc):
            raise UnauthorizedError("Refresh token has expired.")

        # Rotate: revoke the presented token and issue a fresh pair. A token
        # can only ever be redeemed once, so replay of a stolen-but-unused
        # token is limited to a single use before it stops working.
        self.refresh_tokens.revoke(stored)

        user = self.users.get(stored.user_id)
        if user is None or not user.is_active:
            raise UnauthorizedError("Account is no longer active.")

        return self._issue_tokens(user)

    def logout(self, raw_refresh_token: str) -> None:
        token_hash = hash_opaque_token(raw_refresh_token)
        stored = self.refresh_tokens.get_by_hash(token_hash)
        if stored is not None and stored.revoked_at is None:
            self.refresh_tokens.revoke(stored)

    def forgot_password(self, email: str) -> None:
        """Issue a password-reset token if the email matches an account.

        Always succeeds from the caller's perspective regardless of whether
        the email exists — leaking "this email isn't registered" lets an
        attacker enumerate accounts, so the route always returns 202.
        """
        user = self.users.get_by_email(email)
        if user is None:
            return

        raw_token, token_hash, expires_at = generate_password_reset_token()
        self.password_reset_tokens.create(
            PasswordResetToken(user_id=user.id, token_hash=token_hash, expires_at=expires_at)
        )

        # No transactional email provider is wired up yet — logging the raw
        # token is a deliberate placeholder for local/dev testing only. This
        # must be replaced with a real email send before this ships.
        logger.warning("Password reset token for %s (dev-only log): %s", user.email, raw_token)

    def reset_password(self, raw_token: str, new_password: str) -> None:
        token_hash = hash_opaque_token(raw_token)
        stored = self.password_reset_tokens.get_by_hash(token_hash)

        if stored is None or stored.used_at is not None:
            raise UnauthorizedError("Reset token is invalid or has already been used.")
        if stored.expires_at < datetime.now(timezone.utc):
            raise UnauthorizedError("Reset token has expired.")

        user = self.users.get(stored.user_id)
        if user is None:
            raise UnauthorizedError("Reset token is invalid or has already been used.")

        user.hashed_password = hash_password(new_password)
        self.users.update(user)

        stored.used_at = datetime.now(timezone.utc)
        self.password_reset_tokens.update(stored)

        # A password reset invalidates every existing session, not just the
        # device the reset happened on.
        self.refresh_tokens.revoke_all_for_user(user.id)

    def _issue_tokens(self, user: User) -> TokenResponse:
        access_token = create_access_token(user.id)
        raw_refresh_token, token_hash, expires_at = generate_refresh_token()

        self.refresh_tokens.create(
            RefreshToken(user_id=user.id, token_hash=token_hash, expires_at=expires_at)
        )

        return TokenResponse(access_token=access_token, refresh_token=raw_refresh_token)
