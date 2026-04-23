import random
from datetime import datetime, timedelta
import json

FILE_PATH = "db.json"

categories = {
    1: ["Groceries", "Restaurant", "Coffee", "Food delivery"],
    2: ["Taxi", "Bus", "Metro", "Fuel"],
    3: ["Clothes", "Electronics", "Accessories"],
    4: ["Salary", "Freelance", "Bonus", "Scholarship"],
    5: ["Cinema", "Games", "Concert", "Netflix"],
    6: ["Pharmacy", "Doctor", "Gym"],
    7: ["Other"]
}

def load_db():
    with open(FILE_PATH, "r", encoding="utf-8") as f:
        return json.load(f)

def save_db(data):
    with open(FILE_PATH, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2, ensure_ascii=False)

def get_next_id(transactions):
    return max([t["id"] for t in transactions], default=0) + 1


def random_date():
    start = datetime(2026, 3, 1)
    end = datetime(2026, 4, 30)
    return start + timedelta(days=random.randint(0, (end - start).days))


def generate_user(user_id, total_count, start_id):
    txs = []

    balance = 0
    transactions = []

    # создаём события (даты)
    for _ in range(total_count):
        transactions.append(random_date())

    transactions.sort()

    for date in transactions:
        day = date.day

        # ===== ДОХОД =====
        if day <= 3 and random.random() < 0.6:
            if user_id >= 3:
                title = "Scholarship"
                amount = random.randint(300, 700)
            elif user_id == 2:
                title = random.choice(["Freelance", "Part-time job"])
                amount = random.randint(800, 2500)
            else:
                title = "Salary"
                amount = random.randint(2500, 4000)

            balance += amount

            txs.append({
                "id": start_id,
                "title": title,
                "amount": amount,
                "type": "income",
                "categoryId": 4,
                "date": date.strftime("%Y-%m-%d"),
                "userId": user_id
            })
            start_id += 1
            continue

        # ===== РАСХОД =====
        if balance <= 0:
            continue  # нельзя тратить без денег

        # всплеск трат после зарплаты
        days_from_income = day
        multiplier = 1.5 if days_from_income <= 5 else 1
        if day > 20:
            multiplier *= 0.7  # конец месяца — экономия

        category = random.choice([1,2,3,5,6,7])
        title = random.choice(categories[category])

        base_amount = {
            1: random.randint(10, 150),
            2: random.randint(5, 40),
            3: random.randint(50, 500),
            5: random.randint(20, 200),
            6: random.randint(10, 100),
            7: random.randint(5, 100)
        }[category]

        amount = int(base_amount * multiplier)

        # ограничение балансом
        amount = min(amount, balance)

        if amount <= 0:
            continue

        balance -= amount

        txs.append({
            "id": start_id,
            "title": title,
            "amount": amount,
            "type": "expense",
            "categoryId": category,
            "date": date.strftime("%Y-%m-%d"),
            "userId": user_id
        })
        start_id += 1

    return txs, start_id


def main():
    db = load_db()
    current = db.get("transactions", [])
    start_id = get_next_id(current)

    new_transactions = []

    new, start_id = generate_user(1, 50, start_id)
    new_transactions += new

    new, start_id = generate_user(2, 50, start_id)
    new_transactions += new

    for uid in [3,4,5]:
        new, start_id = generate_user(uid, 10, start_id)
        new_transactions += new

    db["transactions"].extend(new_transactions)

    save_db(db)

    print(f"Добавлено {len(new_transactions)} транзакций")


if __name__ == "__main__":
    main()