-- Схема для Skyrim Inventory
CREATE TABLE items (
    id SERIAL PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    item_type VARCHAR(50) NOT NULL CHECK (item_type IN ('weapon', 'armor', 'potion', 'ingredient')),
    rarity VARCHAR(20) NOT NULL CHECK (rarity IN ('common', 'uncommon', 'rare', 'epic', 'legendary')),
    stats JSONB,
    description TEXT,
    price INT NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Вставляем предметы Скайрима (Названия на английском!)
INSERT INTO items (name, item_type, rarity, stats, description, price) VALUES
('Iron Sword', 'weapon', 'common', '{"damage": 7, "weight": 9}', 'A basic iron sword. Reliable and cheap.', 25),
('Daedric Sword', 'weapon', 'legendary', '{"damage": 14, "weight": 16}', 'Forged from the heart of a Daedra. Extremely powerful.', 2000),
('Ebony Bow', 'weapon', 'epic', '{"damage": 17, "weight": 16}', 'A beautifully crafted bow made of ebony.', 800),
('Steel Plate Armor', 'armor', 'common', '{"armor": 40, "weight": 38}', 'Heavy armor made of steel plates.', 150),
('Dragonplate Armor', 'armor', 'legendary', '{"armor": 62, "weight": 40}', 'Armor crafted from dragon scales and bones.', 3500),
('Health Potion', 'potion', 'common', '{"heal": 50}', 'Restores 50 points of Health.', 36),
('Ultimate Healing Potion', 'potion', 'rare', '{"heal": 150}', 'Restores 150 points of Health.', 200),
('Blue Mountain Flower', 'ingredient', 'common', '{"effects": ["Restore Health", "Fortify Conjuration"]}', 'A common mountain flower used in alchemy.', 2),
('Giant Toe', 'ingredient', 'rare', '{"effects": ["Damage Stamina", "Fortify Health"]}', 'A giant toe. Used in powerful potions.', 50);