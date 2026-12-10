import os
from fastapi import FastAPI
import psycopg2
from psycopg2.extras import RealDictCursor
from fastapi.middleware.cors import CORSMiddleware
from openai import OpenAI  # <--- Библиотека для работы с AI

app = FastAPI()

# Разрешаем React-приложению делать запросы
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- НАСТРОЙКА ЛОКАЛЬНОГО AI (OLLAMA) ---
# Мы говорим библиотеке идти не в интернет, а на ваш компьютер (порт 11434)
client = OpenAI(
    base_url="http://localhost:11434/v1",
    api_key="ollama", # Ключ не проверяется, но должен быть строкой
)
# ----------------------------------------

# Подключаемся к новой базе Skyrim (порт 5434)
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
    # ВАЖНО: добавили description в SELECT, чтобы видеть сохраненные описания
    cur.execute("SELECT id, name, item_type, rarity, stats, price, description FROM items ORDER BY price DESC;")
    items = cur.fetchall()
    cur.close()
    conn.close()
    return items

# --- НОВЫЙ ЭНДПОИНТ ДЛЯ ГЕНЕРАЦИИ ОПИСАНИЯ ---
@app.post("/items/{item_id}/generate-description")
def generate_description(item_id: int):
    conn = get_db_connection()
    cur = conn.cursor()
    
    # 1. Достаем предмет из базы
    cur.execute("SELECT name, item_type, rarity FROM items WHERE id = %s;", (item_id,))
    item = cur.fetchone()
    
    if not item:
        cur.close()
        conn.close()
        return {"error": "Item not found"}

    # 2. Английский промпт для идеального лора
    prompt = f"""
    You are an expert writer for The Elder Scrolls V: Skyrim. 
    Write a short, epic, atmospheric description for this item (max 15 words).
    Item: {item['name']}
    Type: {item['item_type']}
    
    Rules:
    1. Output ONLY the description.
    2. Do NOT use quotes.
    3. Do NOT mention the rarity ({item['rarity']}) or stats.
    4. Write in ENGLISH.
    """

    try:
        # 3. Делаем запрос к локальной модели
        response = client.chat.completions.create(
            model="llama3.2", # Или "qwen2.5:3b", если оставили её
            messages=[{"role": "user", "content": prompt}],
            max_tokens=50,
            temperature=0.6 
        )
        
        new_description = response.choices[0].message.content.strip().strip('"')
        
        # 4. Сохраняем в базу
        cur.execute("UPDATE items SET description = %s WHERE id = %s;", (new_description, item_id))
        conn.commit()
        
        return {"id": item_id, "description": new_description}
    
    except Exception as e:
        return {"error": str(e)}
    finally:
        cur.close()
        conn.close()