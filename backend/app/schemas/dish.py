
from pydantic import BaseModel, ConfigDict, Field
from typing import Literal


class DishCreate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    id: str = Field(min_length=2, max_length=10)
    restaurant_id: str = Field(min_length=2, max_length=10)
    name: str = Field(min_length=2, max_length=150)

    veg_type: Literal["veg", "nonveg", "egg"]
    jain_friendly: bool = False
    spice_level: str | None = None
    allergens: list[str] = Field(default_factory=list)

    price: float = Field(gt=0, le=100000)
    prep_minutes: int | None = Field(default=None, ge=0)
    rating: float | None = Field(default=None, ge=0, le=5)


class DishUpdate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    restaurant_id: str | None = Field(default=None, min_length=2, max_length=10)
    name: str | None = Field(default=None, min_length=2, max_length=150)

    veg_type: Literal["veg", "nonveg", "egg"] | None = None
    jain_friendly: bool | None = None
    spice_level: str | None = None
    allergens: list[str] | None = None

    price: float | None = Field(default=None, gt=0, le=100000)
    prep_minutes: int | None = Field(default=None, ge=0)
    rating: float | None = Field(default=None, ge=0, le=5)


class DishResponse(BaseModel):
    id: str
    restaurant_id: str
    restaurant_name: str | None = None
    cuisine: str | None = None
    name: str
    veg_type: str
    jain_friendly: bool
    spice_level: str | None = None
    allergens: list[str] = Field(default_factory=list)
    price: float
    prep_minutes: int | None = None
    rating: float | None = None

    model_config = ConfigDict(from_attributes=True)
