import { useEffect, useState } from 'react';

type GameItem = {
  id: number;
  name: string;
  item_type: string;
  rarity: string;
  stats: any;
  price: number;
  description?: string;
};

function App() {
  const [items, setItems] = useState<GameItem[]>([]);
  const [loadingId, setLoadingId] = useState<number | null>(null); // <--- Новое состояние загрузки

  useEffect(() => {
    fetch('http://127.0.0.1:8001/items')
      .then(res => res.json())
      .then(data => setItems(data))
      .catch(err => console.error("Ошибка загрузки:", err));
  }, []);

  const generateDesc = async (id: number) => {
    setLoadingId(id); // Включаем загрузку для этого предмета
    try {
      const res = await fetch(`http://127.0.0.1:8001/items/${id}/generate-description`, {
        method: 'POST'
      });
      const data = await res.json();
      
      // Если Python вернул ошибку, показываем её
      if (data.error) {
        alert("Ошибка: " + data.error);
        return; 
      }

      if (data.description) {
        setItems(prevItems => 
          prevItems.map(item => 
            item.id === id ? { ...item, description: data.description } : item
          )
        );
      }
    } catch (err) {
      console.error("Ошибка генерации", err);
      alert("Сетевая ошибка. Проверьте терминал!");
    } finally {
      setLoadingId(null); // Выключаем загрузку в любом случае
    }
  };

  const getRarityColor = (rarity: string) => {
    switch(rarity) {
      case 'legendary': return '#FF8C00';
      case 'epic': return '#9370DB';
      case 'rare': return '#4169E1';
      case 'uncommon': return '#32CD32';
      default: return '#A9A9A9';
    }
  };

  return (
    <div style={{ padding: '40px', fontFamily: 'sans-serif', backgroundColor: '#1a1a1a', color: '#e0e0e0', minHeight: '100vh' }}>
      <h1 style={{ color: '#d4af37' }}>🐉 Skyrim Inventory</h1>
      
      <div style={{ display: 'grid', gap: '15px', marginTop: '20px' }}>
        {items.map(item => (
          <div key={item.id} style={{ 
            border: `2px solid ${getRarityColor(item.rarity)}`, 
            padding: '15px', borderRadius: '8px', backgroundColor: '#2a2a2a'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ margin: 0, color: getRarityColor(item.rarity) }}>{item.name}</h2>
              <span style={{ fontSize: '14px', color: '#888', textTransform: 'uppercase' }}>
                {item.item_type} • {item.rarity}
              </span>
            </div>
            <p style={{ margin: '10px 0 5px 0', color: '#ccc' }}>Price: <strong>{item.price}</strong> gold</p>
            <div style={{ fontSize: '14px', color: '#aaa' }}>Stats: {JSON.stringify(item.stats)}</div>

            <button 
              onClick={() => generateDesc(item.id)}
              disabled={loadingId === item.id} // Блокируем кнопку, пока идет загрузка
              style={{ 
                marginTop: '15px', padding: '8px 12px', cursor: loadingId === item.id ? 'wait' : 'pointer',
                backgroundColor: loadingId === item.id ? '#888' : '#d4af37', // Меняем цвет при загрузке
                border: 'none', borderRadius: '4px', fontWeight: 'bold'
              }}
            >
              {loadingId === item.id ? '⏳ Thinking...' : '✨ Generate Lore with AI'}
            </button>

            {item.description && (
              <p style={{ color: '#88cc88', fontStyle: 'italic', marginTop: '10px', borderLeft: '3px solid #88cc88', paddingLeft: '10px' }}>
                "{item.description}"
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;