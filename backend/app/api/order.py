
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session, joinedload

from app.core.database import get_db
from app.api.auth import get_current_user

from app.models.user import User
from app.models.cart import Cart, CartItem
from app.models.order import Order, OrderItem

from app.schemas.order import OrderResponse


router = APIRouter(
    prefix="/api/orders",
    tags=["Orders"]
)


# POST: Place an order using the current user's cart
@router.post("/", response_model=OrderResponse)
def place_order(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    cart = (
        db.query(Cart)
        .options(
            joinedload(Cart.items).joinedload(CartItem.dish)
        )
        .filter(Cart.user_id == current_user.id)
        .first()
    )

    if not cart or not cart.items:
        raise HTTPException(
            status_code=400,
            detail="Your cart is empty"
        )

    subtotal = round(
        sum(item.quantity * item.dish.price for item in cart.items),
        2
    )

    delivery_fee = 0.0

    order = Order(
        user_id=current_user.id,
        restaurant_id=cart.restaurant_id,
        status="placed",
        subtotal=subtotal,
        delivery_fee=delivery_fee,
        total_amount=round(subtotal + delivery_fee, 2)
    )

    db.add(order)
    db.flush()

    for cart_item in cart.items:
        order_item = OrderItem(
            order_id=order.id,
            dish_id=cart_item.dish_id,
            dish_name=cart_item.dish.name,
            quantity=cart_item.quantity,
            unit_price=cart_item.dish.price,
            line_total=round(
                cart_item.quantity * cart_item.dish.price, 2
            )
        )

        db.add(order_item)

    # Remove the cart after successfully creating the order
    db.delete(cart)

    db.commit()
    db.refresh(order)

    return order


# GET: View all orders belonging to the logged-in user
@router.get("/", response_model=list[OrderResponse])
def get_my_orders(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    orders = (
        db.query(Order)
        .options(joinedload(Order.items))
        .filter(Order.user_id == current_user.id)
        .order_by(Order.created_at.desc())
        .all()
    )

    return orders

# GET: View details of a specific order
@router.get("/{order_id}", response_model=OrderResponse)
def get_order_details(
    order_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    order = (
        db.query(Order)
        .options(joinedload(Order.items))
        .filter(
            Order.id == order_id,
            Order.user_id == current_user.id
        )
        .first()
    )

    if not order:
        raise HTTPException(
            status_code=404,
            detail="Order not found"
        )

    return order



# PATCH: Cancel an order
@router.patch("/{order_id}/cancel", response_model=OrderResponse)
def cancel_order(
    order_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    order = (
        db.query(Order)
        .options(joinedload(Order.items))
        .filter(
            Order.id == order_id,
            Order.user_id == current_user.id
        )
        .first()
    )

    if not order:
        raise HTTPException(
            status_code=404,
            detail="Order not found"
        )

    if order.status != "placed":
        raise HTTPException(
            status_code=400,
            detail="Only placed orders can be cancelled"
        )

    order.status = "cancelled"

    db.commit()
    db.refresh(order)

    return order

