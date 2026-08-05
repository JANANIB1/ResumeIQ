import fitz  # PyMuPDF
from fastapi import HTTPException, status

from app.utils.text_utils import clean_text, truncate_text

# Reject files larger than 5 MB before attempting to parse
MAX_FILE_BYTES = 5 * 1024 * 1024


def extract_text_from_pdf(file_bytes: bytes) -> str:
    """
    Extract all text from a PDF supplied as raw bytes.
    The bytes object is used in-memory and never written to disk.

    Raises HTTP 400 for password-protected or unreadable PDFs.
    Raises HTTP 413 for files exceeding the size limit.
    """
    if len(file_bytes) > MAX_FILE_BYTES:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail=f"Resume file must be under {MAX_FILE_BYTES // (1024 * 1024)} MB",
        )

    try:
        # Open from bytes — no temp file created
        doc = fitz.open(stream=file_bytes, filetype="pdf")
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Could not open PDF. Make sure the file is a valid, unencrypted PDF.",
        )

    if doc.is_encrypted:
        doc.close()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Password-protected PDFs are not supported.",
        )

    pages: list[str] = []
    for page in doc:
        pages.append(page.get_text())
    doc.close()

    raw_text = "\n\n".join(pages)
    if not raw_text.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No readable text found in this PDF. It may be image-based (scanned). "
                   "Please use a text-based PDF.",
        )

    cleaned = clean_text(raw_text)
    return truncate_text(cleaned)
