from fastapi import FastAPI
import psycopg2
from psycopg2.extras import RealDictCursor
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

# Разрешаем React-приложению делать запросы
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Подключаемся к новой базе Skyrim (порт 5434!)
def get_db_connection():
    return psycopg2.connect(
        host="localhost",
        port="5434",
        dbname="skyrim",
        user="dovahkiin",
        password="dragonborn",
        cursor_factory=RealDictCursor
    )

@app.get("/items")
def get_items():
    conn = get_db_connection()
    cur = conn.cursor()
    # Сортируем по убыванию цены, чтобы самые дорогие предметы были сверху
    cur.execute("SELECT id, name, item_type, rarity, stats, price FROM items ORDER BY price DESC;")
    items = cur.fetchall()
    cur.close()
    conn.close()
    return items