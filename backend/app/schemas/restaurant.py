
from pydantic import BaseModel, ConfigDict, Field


class RestaurantCreate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    id: str = Field(min_length=2, max_length=10)
    name: str = Field(min_length=2, max_length=150)
    city: str = Field(min_length=2, max_length=100)
    cuisine: str = Field(min_length=2, max_length=100)

    description: str | None = Field(default=None, max_length=500)
    lat: float | None = None
    lng: float | None = None
    rating: float | None = Field(default=None, ge=0, le=5)
    open_hours: str | None = Field(default=None, max_length=50)
    is_open: bool = True
    price_band: int | None = Field(default=None, ge=1)


class RestaurantUpdate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    name: str | None = Field(default=None, min_length=2, max_length=150)
    city: str | None = Field(default=None, min_length=2, max_length=100)
    cuisine: str | None = Field(default=None, min_length=2, max_length=100)
    description: str | None = Field(default=None, max_length=500)
    lat: float | None = None
    lng: float | None = None
    rating: float | None = Field(default=None, ge=0, le=5)
    open_hours: str | None = Field(default=None, max_length=50)
    is_open: bool | None = None
    price_band: int | None = Field(default=None, ge=1)


class RestaurantResponse(BaseModel):
    id: str
    name: str
    city: str
    cuisine: str
    description: str | None = None
    lat: float | None = None
    lng: float | None = None
    rating: float | None = None
    open_hours: str | None = None
    is_open: bool
    price_band: int | None = None

    model_config = ConfigDict(from_attributes=True)
