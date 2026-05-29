from pydantic import BaseModel, Field, field_validator


ADMIN_ROLES = {"owner", "admin", "support"}


class AdminUserRead(BaseModel):
    user_id: str
    email: str
    full_name: str = ""
    role: str
    is_active: bool
    created_at: str = ""


class AdminUserCreate(BaseModel):
    email: str
    password: str = Field(min_length=12, max_length=128)
    full_name: str = Field(default="", max_length=120)
    role: str = "admin"

    @field_validator("email")
    @classmethod
    def validate_email(cls, value: str) -> str:
        value = value.strip().lower()
        if "@" not in value or "." not in value.rsplit("@", 1)[-1]:
            raise ValueError("Enter a valid email address.")
        return value

    @field_validator("role")
    @classmethod
    def validate_role(cls, value: str) -> str:
        if value not in ADMIN_ROLES:
            raise ValueError("Invalid admin role.")
        return value


class AdminUserUpdate(BaseModel):
    role: str | None = None
    is_active: bool | None = None

    @field_validator("role")
    @classmethod
    def validate_role(cls, value: str | None) -> str | None:
        if value is not None and value not in ADMIN_ROLES:
            raise ValueError("Invalid admin role.")
        return value


class CurrentUser(BaseModel):
    id: str
    email: str = ""
    is_demo: bool = False
