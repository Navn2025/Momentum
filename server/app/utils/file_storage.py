import uuid
from pathlib import Path

from fastapi import UploadFile

from app.core.config import get_settings
from app.core.exceptions import ValidationAppError

settings = get_settings()
UPLOAD_ROOT = Path(settings.UPLOAD_DIR)


async def save_upload(
    user_id: uuid.UUID, task_id: uuid.UUID, upload_file: UploadFile
) -> tuple[str, int, str, str]:
    """Persist an uploaded file to local disk under uploads/{user_id}/{task_id}/.

    Returns (file_url, file_size, content_type, file_name). Local disk is a
    deliberate placeholder — no cloud storage credentials are configured yet.
    Swapping to S3/GCS later only touches this module and the repository that
    calls it.
    """
    max_bytes = settings.MAX_UPLOAD_SIZE_MB * 1024 * 1024
    original_name = Path(upload_file.filename or "file").name
    stored_name = f"{uuid.uuid4()}_{original_name}"

    dest_dir = UPLOAD_ROOT / str(user_id) / str(task_id)
    dest_dir.mkdir(parents=True, exist_ok=True)
    dest_path = dest_dir / stored_name

    size = 0
    with dest_path.open("wb") as f:
        while chunk := await upload_file.read(1024 * 1024):
            size += len(chunk)
            if size > max_bytes:
                f.close()
                dest_path.unlink(missing_ok=True)
                raise ValidationAppError(f"File exceeds the {settings.MAX_UPLOAD_SIZE_MB}MB limit.")
            f.write(chunk)

    file_url = f"/uploads/{user_id}/{task_id}/{stored_name}"
    content_type = upload_file.content_type or "application/octet-stream"
    return file_url, size, content_type, original_name


def delete_upload(file_url: str) -> None:
    relative = file_url.removeprefix("/uploads/")
    path = UPLOAD_ROOT / relative
    path.unlink(missing_ok=True)
