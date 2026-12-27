from pydantic import BaseModel, ConfigDict


class RecommendationResponse(BaseModel):
    dish_id: str
    dish_name: str
    restaurant_id: str
    restaurant_name: str
    city: str
    cuisine: str
    price: float
    rating: float | None
    spice_level: str | None
    prep_minutes: int | None
    jain_friendly: bool
    score: float

    model_config = ConfigDict(from_attributes=True)