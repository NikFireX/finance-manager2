import random
from datetime import datetime, timedelta
import json
import argparse

FILE_PATH = "db.json"

CATEGORIES = {
    1: ["Groceries", "Restaurant", "Coffee", "Food delivery", "Lunch", "Dinner", "Snacks"],
    2: ["Taxi", "Bus", "Metro", "Fuel", "Uber", "Parking"],
    3: ["Clothes", "Electronics", "Accessories", "Shoes", "Books", "Furniture"],
    4: ["Salary", "Freelance", "Bonus", "Scholarship", "Part-time job", "Dividend"],
    5: ["Cinema", "Games", "Concert", "Netflix", "Spotify", "Theater", "Event"],
    6: ["Pharmacy", "Doctor", "Gym", "Dentist", "Vitamins"],
}

# User profiles define spending/income behavior
USER_PROFILES = {
    "rich": {
        "salary_range": (4000, 8000),
        "salary_titles": ["Salary", "Bonus", "Dividend"],
        "extra_income_chance": 0.2,
        "extra_income_range": (500, 2000),
        "daily_expense_count": (1, 4),
        "category_weights": [20, 10, 25, 0, 15, 10, 20],  # food, transport, shopping, salary, entertainment, health, other
        "big_purchase_chance": 0.15,
        "big_purchase_range": (300, 2000),
    },
    "average": {
        "salary_range": (2000, 4000),
        "salary_titles": ["Salary", "Part-time job"],
        "extra_income_chance": 0.1,
        "extra_income_range": (200, 800),
        "daily_expense_count": (1, 3),
        "category_weights": [30, 20, 15, 0, 15, 10, 10],
        "big_purchase_chance": 0.08,
        "big_purchase_range": (100, 600),
    },
    "student": {
        "salary_range": (300, 800),
        "salary_titles": ["Scholarship", "Part-time job", "Freelance"],
        "extra_income_chance": 0.15,
        "extra_income_range": (50, 300),
        "daily_expense_count": (1, 2),
        "category_weights": [35, 25, 10, 0, 20, 5, 5],
        "big_purchase_chance": 0.04,
        "big_purchase_range": (50, 200),
    },
}

EXPENSE_RANGES = {
    1: (8, 80),      # Food
    2: (5, 40),      # Transport
    3: (30, 300),    # Shopping
    5: (10, 120),    # Entertainment
    6: (10, 80),     # Health
    7: (5, 60),      # Other (mapped to category 7 but stored as nearest)
}


def load_db():
    with open(FILE_PATH, "r", encoding="utf-8") as f:
        return json.load(f)


def save_db(data):
    with open(FILE_PATH, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2, ensure_ascii=False)


def get_next_tx_id(transactions):
    return max((t["id"] for t in transactions), default=0) + 1


def random_date_in_range(start: datetime, end: datetime) -> datetime:
    return start + timedelta(days=random.randint(0, (end - start).days))


def generate_transactions(user_id: int, n: int, profile_name: str, start_date: datetime, end_date: datetime, start_id: int):
    profile = USER_PROFILES[profile_name]
    transactions = []
    tx_id = start_id
    balance = 0

    # Build a day-by-day timeline
    total_days = (end_date - start_date).days + 1
    days = [start_date + timedelta(days=i) for i in range(total_days)]

    # We'll scatter n transactions across the date range
    # but enforce salary logic on salary days
    target_expense_count = n
    expenses_added = 0

    for day in days:
        is_salary_day = day.day == 1  # salary on the 1st of each month
        is_mid_salary = day.day == 15  # some profiles get mid-month income

        # ── INCOME: salary on the 1st ──
        if is_salary_day:
            amount = random.randint(*profile["salary_range"])
            title = random.choice(profile["salary_titles"])
            balance += amount
            transactions.append({
                "id": tx_id,
                "title": title,
                "amount": amount,
                "type": "income",
                "categoryId": 4,
                "date": day.strftime("%Y-%m-%d"),
                "userId": user_id
            })
            tx_id += 1

        # ── INCOME: occasional extra income ──
        if is_mid_salary and random.random() < profile["extra_income_chance"]:
            amount = random.randint(*profile["extra_income_range"])
            title = random.choice(["Freelance", "Bonus", "Side job", "Consultation"])
            balance += amount
            transactions.append({
                "id": tx_id,
                "title": title,
                "amount": amount,
                "type": "income",
                "categoryId": 4,
                "date": day.strftime("%Y-%m-%d"),
                "userId": user_id
            })
            tx_id += 1

        # ── EXPENSES ──
        if balance <= 0 or expenses_added >= target_expense_count:
            continue

        # How many expenses today?
        # Spend more right after salary, less at end of month
        days_since_salary = (day.day - 1) % 30
        if days_since_salary <= 5:
            count_range = (profile["daily_expense_count"][0], profile["daily_expense_count"][1] + 1)
        elif day.day >= 25:
            count_range = (0, profile["daily_expense_count"][0])
        else:
            count_range = profile["daily_expense_count"]

        daily_count = random.randint(*count_range)

        for _ in range(daily_count):
            if expenses_added >= target_expense_count or balance <= 0:
                break

            # Big purchase chance
            if random.random() < profile["big_purchase_chance"]:
                category_id = random.choice([3, 5, 6])  # shopping, entertainment, health
                amount = random.randint(*profile["big_purchase_range"])
                title = random.choice(CATEGORIES[category_id])
            else:
                # Weighted category pick (excluding salary=4)
                weights = profile["category_weights"]
                cat_choices = [1, 2, 3, 5, 6]
                w = [weights[0], weights[1], weights[2], weights[4], weights[5]]
                category_id = random.choices(cat_choices, weights=w, k=1)[0]
                lo, hi = EXPENSE_RANGES.get(category_id, (10, 50))
                amount = random.randint(lo, hi)
                title = random.choice(CATEGORIES[category_id])

            amount = min(amount, balance)
            if amount <= 0:
                continue

            balance -= amount
            expenses_added += 1

            transactions.append({
                "id": tx_id,
                "title": title,
                "amount": amount,
                "type": "expense",
                "categoryId": category_id,
                "date": day.strftime("%Y-%m-%d"),
                "userId": user_id
            })
            tx_id += 1

    return transactions, tx_id


def main():
    parser = argparse.ArgumentParser(description="Generate transactions for a user in db.json")
    parser.add_argument("--user", type=int, required=True, help="User ID (e.g. 1)")
    parser.add_argument("--count", type=int, default=30, help="Number of expense transactions to generate")
    parser.add_argument("--profile", choices=["rich", "average", "student"], default="average",
                        help="Spending profile")
    parser.add_argument("--from", dest="date_from", default=None,
                        help="Start date YYYY-MM-DD (default: 3 months ago)")
    parser.add_argument("--to", dest="date_to", default=None,
                        help="End date YYYY-MM-DD (default: today)")
    parser.add_argument("--replace", action="store_true",
                        help="Replace existing transactions for this user instead of appending")

    args = parser.parse_args()

    end_date = datetime.strptime(args.date_to, "%Y-%m-%d") if args.date_to else datetime.today()
    start_date = datetime.strptime(args.date_from, "%Y-%m-%d") if args.date_from else end_date - timedelta(days=90)

    db = load_db()

    # Find user
    user = next((u for u in db["users"] if u["id"] == args.user), None)
    if not user:
        print(f"❌ User with id={args.user} not found in db.json")
        return

    existing = user.get("transactions", [])

    if args.replace:
        existing = []
        print(f"🗑  Cleared existing transactions for user {args.user}")

    start_id = get_next_tx_id(existing)

    print(f"🚀 Generating {args.count} transactions for user {args.user} ({args.profile} profile)")
    print(f"   Period: {start_date.date()} → {end_date.date()}")

    new_txs, _ = generate_transactions(
        user_id=args.user,
        n=args.count,
        profile_name=args.profile,
        start_date=start_date,
        end_date=end_date,
        start_id=start_id
    )

    # Strip userId from transactions since they're nested inside the user object
    for tx in new_txs:
        tx.pop("userId", None)

    user["transactions"] = existing + new_txs

    save_db(db)

    income_count = sum(1 for t in new_txs if t["type"] == "income")
    expense_count = sum(1 for t in new_txs if t["type"] == "expense")
    print(f"✅ Added {len(new_txs)} transactions ({income_count} income, {expense_count} expenses)")
    print(f"   Total transactions for user {args.user}: {len(user['transactions'])}")


if __name__ == "__main__":
    main()