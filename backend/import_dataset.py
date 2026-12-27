
import csv
from pathlib import Path

from app.core.database import SessionLocal
from app.models import Restaurant, Dish

BASE_DIR = Path(__file__).resolve().parent.parent
DATASET_DIR = BASE_DIR / "dataset"
BATCH_SIZE = 500


def read_csv(filename):
    with open(DATASET_DIR / filename, encoding="utf-8-sig") as file:
        return list(csv.DictReader(file))


def import_restaurants(db):
    rows = read_csv("restaurants.csv")
    records = []

    for row in rows:
        records.append({
            "id": row["id"],
            "name": row["name"],
            "city": row["city"],
            "cuisine": row["cuisine"],
            "description": row["description"],
            "lat": float(row["lat"]),
            "lng": float(row["lng"]),
            "rating": float(row["rating"]),
            "open_hours": row["open_hours"],
            "is_open": row["is_open"].lower() == "true",
            "price_band": int(row["price_band"]),
        })

    db.bulk_insert_mappings(Restaurant, records)
    print(f"Restaurants prepared: {len(records)}")


def import_dishes(db):
    rows = read_csv("dishes.csv")

    for start in range(0, len(rows), BATCH_SIZE):
        batch = rows[start:start + BATCH_SIZE]
        records = []

        for row in batch:
            records.append({
                "id": row["id"],
                "restaurant_id": row["restaurant_id"],
                "name": row["name"],
                "veg_type": row["veg_type"],
                "jain_friendly": row["jain_friendly"].lower() == "true",
                "spice_level": row["spice_level"],
                "allergens": [
                    item.strip()
                    for item in row["allergens"].split(";")
                    if item.strip()
                ],
                "price": float(row["price"]),
                "prep_minutes": int(row["prep_minutes"]),
                "rating": float(row["rating"]),
            })

        db.bulk_insert_mappings(Dish, records)
        print(f"Dishes imported: {min(start + len(batch), len(rows))}/{len(rows)}")


def main():
    db = SessionLocal()

    try:
        import_restaurants(db)
        db.commit()

        import_dishes(db)
        db.commit()

        print("\nDataset imported successfully!")
        print("Restaurants:", db.query(Restaurant).count())
        print("Dishes:", db.query(Dish).count())

    except Exception:
        db.rollback()
        raise

    finally:
        db.close()


if __name__ == "__main__":
    main()
