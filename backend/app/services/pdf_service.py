from pathlib import Path


async def render_cv_pdf(html_content: str, output_path: Path) -> Path:
    output_path.write_bytes(b"")
    return output_path
