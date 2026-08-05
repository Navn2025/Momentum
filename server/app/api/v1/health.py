from fastapi import APIRouter

router = APIRouter(tags=["health"])


@router.get("/health")
def health_check() -> dict[str, str]:
    """Liveness probe — no DB dependency, so it stays fast and always reachable."""
    return {"status": "ok"}
