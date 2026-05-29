from io import BytesIO
from pathlib import Path

import fitz
from docx import Document


def detect_file_type(path: Path) -> str:
    return path.suffix.lower().lstrip(".")


def extract_text_from_upload(file_name: str, content: bytes, content_type: str = "") -> str:
    suffix = Path(file_name).suffix.lower()

    if suffix == ".pdf" or content_type == "application/pdf":
        return _extract_pdf_text(content)

    if suffix == ".docx" or content_type.endswith("wordprocessingml.document"):
        return _extract_docx_text(content)

    return content.decode("utf-8", errors="ignore")


def _extract_pdf_text(content: bytes) -> str:
    with fitz.open(stream=content, filetype="pdf") as document:
        return "\n".join(page.get_text("text") for page in document)


def _extract_docx_text(content: bytes) -> str:
    document = Document(BytesIO(content))
    return "\n".join(paragraph.text for paragraph in document.paragraphs)
