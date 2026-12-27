import csv
from pathlib import Path

from app.core.database import SessionLocal
from app.models import Restaurant, Dish

BASE_DIR = Path(__file__).resolve().parent.parent
DATASET_DIR = BASE_DIR / "dataset"


def import_restaurants(db):
    with open(DATASET_DIR / "restaurants.csv", encoding="utf-8-sig") as file:
        for row in csv.DictReader(file):
            restaurant = Restaurant(
                id=row["id"],
                name=row["name"],
                city=row["city"],
                cuisine=row["cuisine"],
                description=row["description"],
                lat=float(row["lat"]),
                lng=float(row["lng"]),
                rating=float(row["rating"]),
                open_hours=row["open_hours"],
                is_open=row["is_open"].lower() == "true",
                price_band=int(row["price_band"])
            )
            db.merge(restaurant)


def import_dishes(db):
    with open(DATASET_DIR / "dishes.csv", encoding="utf-8-sig") as file:
        for row in csv.DictReader(file):
            dish = Dish(
                id=row["id"],
                restaurant_id=row["restaurant_id"],
                name=row["name"],
                veg_type=row["veg_type"],
                jain_friendly=row["jain_friendly"].lower() == "true",
                spice_level=row["spice_level"],
                allergens=[
                    item.strip()
                    for item in row["allergens"].split(";")
                    if item.strip()
                ],
                price=float(row["price"]),
                prep_minutes=int(row["prep_minutes"]),
                rating=float(row["rating"])
            )
            db.merge(dish)


def main():
    db = SessionLocal()

    try:
        import_restaurants(db)
        import_dishes(db)
        db.commit()

        print("Dataset imported successfully!")
        print("Restaurants:", db.query(Restaurant).count())
        print("Dishes:", db.query(Dish).count())

    except Exception:
        db.rollback()
        raise

    finally:
        db.close()


if __name__ == "__main__":
    main()