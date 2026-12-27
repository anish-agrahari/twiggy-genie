
from pydantic import BaseModel, Field, ConfigDict


class CartItemAdd(BaseModel):
    dish_id: str
    quantity: int = Field(default=1, ge=1, le=20)


class CartItemUpdate(BaseModel):
    quantity: int = Field(ge=1, le=20)



class CartItemResponse(BaseModel):
    id: int
    dish_id: str
    dish_name: str
    quantity: int
    unit_price: float
    line_total: float

    model_config = ConfigDict(from_attributes=True)


class CartResponse(BaseModel):
    id: int
    restaurant_id: str | None
    items: list[CartItemResponse]
    subtotal: float

