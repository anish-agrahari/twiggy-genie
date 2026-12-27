
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.api.auth import get_current_user
from app.models.user import User
from app.models.restaurant import Restaurant
from app.models.dish import Dish

from app.schemas.restaurant import (
    RestaurantCreate,
    RestaurantUpdate,
    RestaurantResponse
)

router = APIRouter(
    prefix="/api/restaurants",
    tags=["Restaurants"]
)


def verify_admin(current_user: User):
    if current_user.role != "admin":
        raise HTTPException(
            status_code=403,
            detail="Only administrators can manage restaurants"
        )


# PUBLIC: Get all restaurants
@router.get("/", response_model=list[RestaurantResponse])
def get_restaurants(
    city: str | None = None,
    cuisine: str | None = None,
    min_rating: float | None = None,
    is_open: bool | None = None,
    db: Session = Depends(get_db)
):
    query = db.query(Restaurant)

    if city:
        query = query.filter(Restaurant.city.ilike(city))

    if cuisine:
        query = query.filter(Restaurant.cuisine.ilike(cuisine))

    if min_rating is not None:
        query = query.filter(Restaurant.rating >= min_rating)

    if is_open is not None:
        query = query.filter(Restaurant.is_open == is_open)

    return query.all()


# PUBLIC: Get restaurant by ID
@router.get("/{restaurant_id}", response_model=RestaurantResponse)
def get_restaurant(
    restaurant_id: str,
    db: Session = Depends(get_db)
):
    restaurant = db.query(Restaurant).filter(
        Restaurant.id == restaurant_id
    ).first()

    if not restaurant:
        raise HTTPException(
            status_code=404,
            detail="Restaurant not found"
        )

    return restaurant


# ADMIN ONLY: Create restaurant
@router.post("/", response_model=RestaurantResponse, status_code=201)
def create_restaurant(
    restaurant_data: RestaurantCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    verify_admin(current_user)

    existing = db.query(Restaurant).filter(
        Restaurant.id == restaurant_data.id
    ).first()

    if existing:
        raise HTTPException(
            status_code=400,
            detail="Restaurant ID already exists"
        )

    restaurant = Restaurant(**restaurant_data.model_dump())

    db.add(restaurant)
    db.commit()
    db.refresh(restaurant)

    return restaurant


# ADMIN ONLY: Update restaurant
@router.patch("/{restaurant_id}", response_model=RestaurantResponse)
def update_restaurant(
    restaurant_id: str,
    restaurant_data: RestaurantUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    verify_admin(current_user)

    restaurant = db.query(Restaurant).filter(
        Restaurant.id == restaurant_id
    ).first()

    if not restaurant:
        raise HTTPException(
            status_code=404,
            detail="Restaurant not found"
        )

    update_data = restaurant_data.model_dump(exclude_unset=True)

    for key, value in update_data.items():
        setattr(restaurant, key, value)

    db.commit()
    db.refresh(restaurant)

    return restaurant


# ADMIN ONLY: Delete restaurant
@router.delete("/{restaurant_id}")
def delete_restaurant(
    restaurant_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    verify_admin(current_user)

    restaurant = db.query(Restaurant).filter(
        Restaurant.id == restaurant_id
    ).first()

    if not restaurant:
        raise HTTPException(
            status_code=404,
            detail="Restaurant not found"
        )

    dish_count = db.query(Dish).filter(
        Dish.restaurant_id == restaurant_id
    ).count()

    if dish_count > 0:
        raise HTTPException(
            status_code=400,
            detail="Cannot delete a restaurant that still has dishes"
        )

    db.delete(restaurant)
    db.commit()

    return {
        "message": "Restaurant deleted successfully",
        "restaurant_id": restaurant_id
    }
