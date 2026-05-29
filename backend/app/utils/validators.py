ALLOWED_CV_EXTENSIONS = {"pdf", "docx"}


def is_allowed_cv_extension(extension: str) -> bool:
    return extension.lower().lstrip(".") in ALLOWED_CV_EXTENSIONS
