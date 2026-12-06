"""Schemas for user directory search."""

from uuid import UUID

from pydantic import BaseModel, ConfigDict, EmailStr, Field


class UserSearchRead(BaseModel):
    """Safe user fields for typeahead / roster search (never password_hash)."""

    model_config = ConfigDict(from_attributes=True)

    id: UUID = Field(description="The unique identifier of the user")
    email: EmailStr = Field(description="The email of the user")
    name: str | None = Field(description="The display name of the user", default=None)
