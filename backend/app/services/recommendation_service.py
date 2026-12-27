
from sqlalchemy.orm import Session

from app.models.user import User
from app.models.dish import Dish
from app.models.restaurant import Restaurant


def get_recommendations(db: Session, user: User):
    """
    Generate personalized food recommendations
    using customer preferences.
    """

    dishes = (
        db.query(Dish, Restaurant)
        .join(Restaurant, Dish.restaurant_id == Restaurant.id)
        .filter(Restaurant.is_open.is_(True))
        .all()
    )

    recommendations = []

    user_diet = (user.diet or "").lower()
    user_allergens = {
        str(allergen).strip().lower()
        for allergen in (user.allergens or [])
        if allergen
    }

    for dish, restaurant in dishes:

        # Dietary filtering
        veg_type = (dish.veg_type or "").lower()

        if user_diet == "veg" and veg_type != "veg":
            continue

        if user_diet == "jain":
            if veg_type != "veg" or not dish.jain_friendly:
                continue

        if user_diet == "eggetarian":
            if veg_type not in ["veg", "egg"]:
                continue

        if user_diet == "nonveg":
            if veg_type not in ["veg", "egg", "nonveg"]:
                continue

        # Strict budget filtering
        if dish.price is None or dish.price > user.budget:
            continue

        # Allergen filtering
        if user_allergens:
            if not isinstance(dish.allergens, list):
                continue

            dish_allergens = {
                str(allergen).strip().lower()
                for allergen in dish.allergens
                if allergen
            }

            if user_allergens.intersection(dish_allergens):
                continue

        # Recommendation scoring
        score = 0

        # Prefer customer's city
        if (
            restaurant.city
            and restaurant.city.lower() == user.city.lower()
        ):
            score += 20

        # Dish rating
        score += (dish.rating or 0) * 10

        # Restaurant rating
        score += (restaurant.rating or 0) * 5

        # Jain preference bonus
        if user_diet == "jain" and dish.jain_friendly:
            score += 15

        recommendations.append({
            "dish_id": dish.id,
            "dish_name": dish.name,
            "restaurant_id": restaurant.id,
            "restaurant_name": restaurant.name,
            "city": restaurant.city,
            "cuisine": restaurant.cuisine,
            "price": dish.price,
            "rating": dish.rating,
            "spice_level": dish.spice_level,
            "prep_minutes": dish.prep_minutes,
            "jain_friendly": dish.jain_friendly,
            "score": round(score, 2)
        })

    recommendations.sort(
        key=lambda item: item["score"],
        reverse=True
    )

    return recommendations[:10]
