
from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field

from typing import Literal


class PaymentCreate(BaseModel):
    order_id: int
    payment_method: str = Field(
        pattern="^(cod|online)$"
    )


class PaymentResponse(BaseModel):
    id: int
    order_id: int
    payment_method: str
    payment_status: str
    amount: float
    transaction_id: str | None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class PaymentStatusUpdate(BaseModel):
    payment_status: Literal["paid"]
