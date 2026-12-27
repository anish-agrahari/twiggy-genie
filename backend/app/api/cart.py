
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session, joinedload

from app.core.database import get_db
from app.api.auth import get_current_user
from app.models.user import User
from app.models.cart import Cart, CartItem
from app.models.dish import Dish
from app.models.restaurant import Restaurant
from app.schemas.cart import (
    CartItemAdd,
    CartItemUpdate,
    CartResponse
)

router = APIRouter(prefix="/api/cart", tags=["Cart"])


def validate_dish_for_user(dish, user):
    diet = user.diet.lower()
    veg_type = dish.veg_type.lower()

    if diet in ["veg", "jain", "eggetarian"]:
        if veg_type != "veg":
            raise HTTPException(
                status_code=400,
                detail="This dish is not compatible with your dietary preference"
            )

    if diet == "jain" and not dish.jain_friendly:
        raise HTTPException(
            status_code=400,
            detail="This dish is not Jain-friendly"
        )

    user_allergens = {
        allergen.lower()
        for allergen in (user.allergens or [])
    }

    dish_allergens = {
        allergen.lower()
        for allergen in (dish.allergens or [])
    }

    matching_allergens = user_allergens.intersection(
        dish_allergens
    )

    if matching_allergens:
        raise HTTPException(
            status_code=400,
            detail="Dish contains allergens in your profile: "
            + ", ".join(sorted(matching_allergens))
        )



def calculate_subtotal(cart):
    return sum(
        item.quantity * item.dish.price
        for item in cart.items
    )


def get_user_cart(db, user_id):
    return (
        db.query(Cart)
        .options(joinedload(Cart.items).joinedload(CartItem.dish))
        .filter(Cart.user_id == user_id)
        .first()
    )



def build_cart_response(cart):
    return {
        "id": cart.id,
        "restaurant_id": cart.restaurant_id,
        "items": [
            {
                "id": item.id,
                "dish_id": item.dish_id,
                "dish_name": item.dish.name,
                "quantity": item.quantity,
                "unit_price": item.dish.price,
                "line_total": round(
                    item.quantity * item.dish.price, 2
                )
            }
            for item in cart.items
        ],
        "subtotal": round(calculate_subtotal(cart), 2)
    }



@router.get("/", response_model=CartResponse)
def view_cart(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    cart = get_user_cart(db, current_user.id)

    if not cart:
        raise HTTPException(status_code=404, detail="Cart is empty")

    return build_cart_response(cart)


@router.post("/items", response_model=CartResponse)
def add_to_cart(
    item_data: CartItemAdd,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    dish = db.query(Dish).filter(
        Dish.id == item_data.dish_id
    ).first()

    if not dish:
        raise HTTPException(status_code=404, detail="Dish not found")

    validate_dish_for_user(dish, current_user)

    restaurant = db.query(Restaurant).filter(
        Restaurant.id == dish.restaurant_id
    ).first()

    if not restaurant or not restaurant.is_open:
        raise HTTPException(
            status_code=400,
            detail="Restaurant is currently closed"
        )

    cart = get_user_cart(db, current_user.id)

    if not cart:
        cart = Cart(
            user_id=current_user.id,
            restaurant_id=dish.restaurant_id
        )
        db.add(cart)
        db.flush()

    elif cart.restaurant_id != dish.restaurant_id:
        raise HTTPException(
            status_code=400,
            detail="Your cart contains dishes from another restaurant. Clear your cart first."
        )

    cart_item = next(
        (i for i in cart.items if i.dish_id == dish.id),
        None
    )

    if cart_item:
        new_quantity = cart_item.quantity + item_data.quantity

        if new_quantity > 20:
            raise HTTPException(
                status_code=400,
                detail="Maximum quantity per dish is 20"
            )

        cart_item.quantity = new_quantity
    else:
        cart_item = CartItem(
            cart_id=cart.id,
            dish_id=dish.id,
            quantity=item_data.quantity
        )
        db.add(cart_item)

    db.commit()

    cart = get_user_cart(db, current_user.id)
    return build_cart_response(cart)


@router.patch("/items/{item_id}", response_model=CartResponse)
def update_cart_item(
    item_id: int,
    item_data: CartItemUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    cart = get_user_cart(db, current_user.id)

    if not cart:
        raise HTTPException(status_code=404, detail="Cart not found")

    cart_item = next(
        (i for i in cart.items if i.id == item_id),
        None
    )

    if not cart_item:
        raise HTTPException(status_code=404, detail="Cart item not found")

    cart_item.quantity = item_data.quantity

    db.commit()

    cart = get_user_cart(db, current_user.id)
    return build_cart_response(cart)


@router.delete("/items/{item_id}", response_model=CartResponse)
def remove_cart_item(
    item_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    cart = get_user_cart(db, current_user.id)

    if not cart:
        raise HTTPException(status_code=404, detail="Cart not found")

    cart_item = next(
        (i for i in cart.items if i.id == item_id),
        None
    )

    if not cart_item:
        raise HTTPException(status_code=404, detail="Cart item not found")

    db.delete(cart_item)
    db.flush()

    remaining_items = db.query(CartItem).filter(CartItem.cart_id == cart.id).count()

    if remaining_items == 0:
        db.delete(cart)

    db.commit()

    cart = get_user_cart(db, current_user.id)

    if not cart:
        return {
            "id": 0,
            "restaurant_id": None,
            "items": [],
            "subtotal": 0
        }

    return build_cart_response(cart)


@router.delete("/", response_model=CartResponse)
def clear_cart(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    cart = get_user_cart(db, current_user.id)

    if not cart:
        return {
            "id": 0,
            "restaurant_id": None,
            "items": [],
            "subtotal": 0
        }

    db.delete(cart)
    db.commit()

    return {
        "id": 0,
        "restaurant_id": None,
        "items": [],
        "subtotal": 0
    }
