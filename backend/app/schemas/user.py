
from pydantic import BaseModel, EmailStr, Field, ConfigDict
from typing import Literal


class UserRegister(BaseModel):
    model_config = ConfigDict(extra="forbid")

    name: str = Field(min_length=2, max_length=100)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)

    diet: Literal["veg", "jain", "eggetarian", "nonveg"] = "veg"

    allergens: list[str] = Field(default_factory=list)

    city: str = Field(min_length=2, max_length=100)

    address: str | None = None

    budget: int = Field(default=500, gt=0, le=100000)


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserResponse(BaseModel):
    id: int
    name: str
    email: EmailStr
    phone: str | None = None
    diet: str
    allergens: list[str]
    address: str | None = None
    city: str
    budget: int

    model_config = ConfigDict(from_attributes=True)


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"


class UserProfileUpdate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    name: str | None = Field(default=None, min_length=2, max_length=100)

    phone: str | None = Field(default=None, min_length=10, max_length=20)

    diet: Literal["veg", "jain", "eggetarian", "nonveg"] | None = None

    allergens: list[str] | None = None

    address: str | None = Field(default=None, max_length=500)

    city: str | None = Field(default=None, min_length=2, max_length=100)

    budget: int | None = Field(default=None, gt=0, le=100000)
