import { useEffect, useState } from 'react';

type GameItem = {
  id: number;
  name: string;
  item_type: string;
  rarity: string;
  stats: any; // JSONB приходит как объект
  price: number;
};

function App() {
  const [items, setItems] = useState<GameItem[]>([]);
  const [rarityFilter, setRarityFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<string>('default');

  useEffect(() => {
    // Обратите внимание на порт 8001!
    fetch('http://127.0.0.1:8001/items')
      .then(res => res.json())
      .then(data => setItems(data))
      .catch(err => console.error("Ошибка загрузки:", err));
  }, []);

  // Фильтрация по редкости + сортировка по цене (всё на клиенте)
  const visibleItems = items
    .filter(item => rarityFilter === 'all' || item.rarity === rarityFilter)
    .slice()
    .sort((a, b) => {
      if (sortBy === 'price_asc') return a.price - b.price;
      if (sortBy === 'price_desc') return b.price - a.price;
      return 0; // 'default' — сохраняем исходный порядок с сервера
    });

  // Цвета для редкости
  const getRarityColor = (rarity: string) => {
    switch(rarity) {
      case 'legendary': return '#FF8C00'; // Оранжевый
      case 'epic': return '#9370DB';      // Фиолетовый
      case 'rare': return '#4169E1';      // Синий
      case 'uncommon': return '#32CD32';  // Зеленый
      default: return '#A9A9A9';          // Серый (common)
    }
  };

  return (
    <div style={{ padding: '40px', fontFamily: 'sans-serif', backgroundColor: '#1a1a1a', color: '#e0e0e0', minHeight: '100vh' }}>
      <h1 style={{ color: '#d4af37' }}>🐉 Skyrim Inventory</h1>
      <p>Welcome to the Dragonborn's chest.</p>

      <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap', marginTop: '20px' }}>
        <label style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '14px', color: '#aaa' }}>
          Редкость
          <select
            value={rarityFilter}
            onChange={e => setRarityFilter(e.target.value)}
            style={{ padding: '8px', borderRadius: '6px', border: '1px solid #444', backgroundColor: '#2a2a2a', color: '#e0e0e0' }}
          >
            <option value="all">all</option>
            <option value="common">common</option>
            <option value="uncommon">uncommon</option>
            <option value="rare">rare</option>
            <option value="epic">epic</option>
            <option value="legendary">legendary</option>
          </select>
        </label>

        <label style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '14px', color: '#aaa' }}>
          Сортировка по цене
          <select
            value={sortBy}
            onChange={e => setSortBy(e.target.value)}
            style={{ padding: '8px', borderRadius: '6px', border: '1px solid #444', backgroundColor: '#2a2a2a', color: '#e0e0e0' }}
          >
            <option value="default">default</option>
            <option value="price_asc">price_asc</option>
            <option value="price_desc">price_desc</option>
          </select>
        </label>
      </div>

      <div style={{ display: 'grid', gap: '15px', marginTop: '20px' }}>
        {visibleItems.map(item => (
          <div key={item.id} style={{ 
            border: `2px solid ${getRarityColor(item.rarity)}`, 
            padding: '15px', 
            borderRadius: '8px',
            backgroundColor: '#2a2a2a'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ margin: 0, color: getRarityColor(item.rarity) }}>
                {item.name}
              </h2>
              <span style={{ fontSize: '14px', color: '#888', textTransform: 'uppercase' }}>
                {item.item_type} • {item.rarity}
              </span>
            </div>
            <p style={{ margin: '10px 0 5px 0', color: '#ccc' }}>
              Price: <strong>{item.price}</strong> gold
            </p>
            <div style={{ fontSize: '14px', color: '#aaa' }}>
              Stats: {JSON.stringify(item.stats)}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;