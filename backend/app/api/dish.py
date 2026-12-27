
from fastapi import APIRouter, Depends, HTTPException, Query, Response
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.api.auth import get_current_user
from app.models.user import User
from app.models.dish import Dish
from app.models.restaurant import Restaurant
from app.models.cart import CartItem
from app.models.order import OrderItem
from app.models.restaurant import Restaurant

from app.schemas.dish import (
    DishCreate,
    DishUpdate,
    DishResponse
)

router = APIRouter(prefix="/api/dishes", tags=["Dishes"])


def verify_admin(current_user: User):
    if current_user.role != "admin":
        raise HTTPException(
            status_code=403,
            detail="Only administrators can manage dishes"
        )


# PUBLIC: Get all dishes with filters
@router.get("/", response_model=list[DishResponse])
def get_dishes(
    restaurant_id: str | None = None,
    cuisine: str | None = None,
    veg_type: str | None = Query(
        None,
        pattern="^(veg|nonveg|egg)$",
        description="Dish type: veg, nonveg or egg"
    ),
    max_price: float | None = Query(None, gt=0),
    jain_friendly: bool | None = None,
    search: str | None = None,
    min_rating: float | None = Query(None, ge=0, le=5),
    sort_by: str | None = Query(
        None,
        pattern="^(price_asc|price_desc|rating_desc)$"
    ),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=100),
    response: Response = None,
    db: Session = Depends(get_db)
):
    query = db.query(Dish, Restaurant).join(
        Restaurant,
        Dish.restaurant_id == Restaurant.id
    )

    if restaurant_id:
        query = query.filter(Dish.restaurant_id == restaurant_id)

    if cuisine:
        query = query.filter(Restaurant.cuisine.ilike(f"%{cuisine}%"))

    if veg_type:
        query = query.filter(Dish.veg_type.ilike(veg_type))

    if max_price is not None:
        query = query.filter(Dish.price <= max_price)

    if jain_friendly is not None:
        query = query.filter(Dish.jain_friendly == jain_friendly)

    if search:
        query = query.filter(Dish.name.ilike(f"%{search}%"))

    if min_rating is not None:
        query = query.filter(Dish.rating >= min_rating)

    if sort_by == "price_asc":
        query = query.order_by(Dish.price.asc())
    elif sort_by == "price_desc":
        query = query.order_by(Dish.price.desc())
    elif sort_by == "rating_desc":
        query = query.order_by(Dish.rating.desc())

    total_count = query.count()

    response.headers["X-Total-Count"] = str(total_count)

    results = query.offset(skip).limit(limit).all()

    return [
    {
        **{
            column.name: getattr(dish, column.name)
            for column in Dish.__table__.columns
        },
        "restaurant_name": restaurant.name,
        "cuisine": restaurant.cuisine,
    }
    for dish, restaurant in results
    ]


# PUBLIC: Get dish by ID
@router.get("/{dish_id}", response_model=DishResponse)
def get_dish(
    dish_id: str,
    db: Session = Depends(get_db)
):
    dish = db.query(Dish).filter(Dish.id == dish_id).first()

    if not dish:
        raise HTTPException(
            status_code=404,
            detail="Dish not found"
        )

    return dish


# ADMIN ONLY: Create dish
@router.post("/", response_model=DishResponse, status_code=201)
def create_dish(
    dish_data: DishCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    verify_admin(current_user)

    existing = db.query(Dish).filter(
        Dish.id == dish_data.id
    ).first()

    if existing:
        raise HTTPException(
            status_code=400,
            detail="Dish ID already exists"
        )

    restaurant = db.query(Restaurant).filter(
        Restaurant.id == dish_data.restaurant_id
    ).first()

    if not restaurant:
        raise HTTPException(
            status_code=404,
            detail="Restaurant not found"
        )

    dish = Dish(**dish_data.model_dump())

    db.add(dish)
    db.commit()
    db.refresh(dish)

    return dish


# ADMIN ONLY: Update dish
@router.patch("/{dish_id}", response_model=DishResponse)
def update_dish(
    dish_id: str,
    dish_data: DishUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    verify_admin(current_user)

    dish = db.query(Dish).filter(
        Dish.id == dish_id
    ).first()

    if not dish:
        raise HTTPException(
            status_code=404,
            detail="Dish not found"
        )

    update_data = dish_data.model_dump(exclude_unset=True)

    if not update_data:
        raise HTTPException(
            status_code=400,
            detail="No update data provided"
        )

    if "restaurant_id" in update_data:
        restaurant = db.query(Restaurant).filter(
            Restaurant.id == update_data["restaurant_id"]
        ).first()

        if not restaurant:
            raise HTTPException(
                status_code=404,
                detail="Restaurant not found"
            )

        in_cart = db.query(CartItem).filter(
            CartItem.dish_id == dish_id
        ).first()

        if in_cart:
            raise HTTPException(
                status_code=400,
                detail="Cannot move a dish that is currently in a cart"
            )

    for key, value in update_data.items():
        setattr(dish, key, value)

    db.commit()
    db.refresh(dish)

    return dish


# ADMIN ONLY: Delete dish
@router.delete("/{dish_id}")
def delete_dish(
    dish_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    verify_admin(current_user)

    dish = db.query(Dish).filter(
        Dish.id == dish_id
    ).first()

    if not dish:
        raise HTTPException(
            status_code=404,
            detail="Dish not found"
        )

    in_cart = db.query(CartItem).filter(
        CartItem.dish_id == dish_id
    ).first()

    if in_cart:
        raise HTTPException(
            status_code=400,
            detail="Cannot delete a dish that is currently in a cart"
        )

    in_order = db.query(OrderItem).filter(
        OrderItem.dish_id == dish_id
    ).first()

    if in_order:
        raise HTTPException(
            status_code=400,
            detail="Cannot delete a dish linked to an existing order"
        )

    db.delete(dish)
    db.commit()

    return {
        "message": "Dish deleted successfully",
        "dish_id": dish_id
    }
