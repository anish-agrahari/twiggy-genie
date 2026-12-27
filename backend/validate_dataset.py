
import json
from pathlib import Path

DATASET_DIR = Path(__file__).resolve().parent.parent / "dataset"


def load_json(filename):
    path = DATASET_DIR / filename

    with open(path, "r", encoding="utf-8") as file:
        return json.load(file)


def validate_dataset():
    restaurants = load_json("restaurants.json")
    dishes = load_json("dishes.json")
    intents = load_json("intents.json")

    restaurant_ids = {r["id"] for r in restaurants}
    dish_ids = {d["id"] for d in dishes}

    print("\n===== TWIGGY GENIE DATA VALIDATION =====")

    print(f"Restaurants: {len(restaurants)}")
    print(f"Dishes: {len(dishes)}")
    print(f"Intents: {len(intents)}")

    assert len(restaurants) == 120
    assert len(dishes) == 3000
    assert len(intents) == 40

    assert len(restaurant_ids) == len(restaurants)
    assert len(dish_ids) == len(dishes)

    for dish in dishes:
        assert dish["restaurant_id"] in restaurant_ids

    cities = sorted(set(r["city"] for r in restaurants))

    print("\nCities:")
    for city in cities:
        count = sum(r["city"] == city for r in restaurants)
        print(f"{city}: {count} restaurants")

    closed = sum(not r["is_open"] for r in restaurants)

    print(f"\nClosed restaurants: {closed}")
    print("\nAll validation checks passed!")


if __name__ == "__main__":
    validate_dataset()
