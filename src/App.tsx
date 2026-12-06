
import { useState } from 'react';

const categories = [
  'Все',
  'Завтраки',
  'Основные блюда',
  'Закуски',
  'Напитки',
  'Десерты'
];

const products = [
  { id: 1, name: 'LETO Breakfast', category: 'Завтраки', description: 'Идеальное начало дня', price: 3500, emoji: '🍳' },
  { id: 2, name: 'Avocado Toast', category: 'Завтраки', description: 'Авокадо, тост, яйцо', price: 2800, emoji: '🥑' },
  { id: 3, name: 'Beef Steak', category: 'Основные блюда', description: 'Сочный стейк с гарниром', price: 6500, emoji: '🥩' },
  { id: 4, name: 'Pasta Alfredo', category: 'Основные блюда', description: 'Паста в сливочном соусе', price: 3900, emoji: '🍝' },
  { id: 5, name: 'Caesar Salad', category: 'Закуски', description: 'Классический салат Цезарь', price: 3200, emoji: '🥗' },
  { id: 6, name: 'Fresh Lemonade', category: 'Напитки', description: 'Освежающий лимонад', price: 1500, emoji: '🍋' },
  { id: 7, name: 'Chocolate Cake', category: 'Десерты', description: 'Нежный шоколадный десерт', price: 2200, emoji: '🍰' }
];

export default function App() {
  const [activeCategory, setActiveCategory] = useState('Все');

  const filteredProducts = activeCategory === 'Все'
    ? products
    : products.filter(p => p.category === activeCategory);

  return (
    <main className="app">
      <header className="header">
        <span className="brand">LETO<span>.</span></span>
        <span className="header-label">RESTAURANT & BAR</span>
      </header>

      <section className="hero">
        <p className="eyebrow">TASTE THE MOMENT</p>
        <h1>Добро пожаловать<br />в <span>LETO</span></h1>
        <p className="hero-description">
          Откройте для себя наше меню
        </p>
      </section>

      <section className="menu">
        <div className="section-heading">
          <p className="eyebrow">OUR SELECTION</p>
          <h2>Наше меню</h2>
        </div>

        <div className="categories">
          {categories.map(category => (
            <button
              key={category}
              className={activeCategory === category ? 'category active' : 'category'}
              onClick={() => setActiveCategory(category)}
            >
              {category}
            </button>
          ))}
        </div>

        <div className="products">
          {filteredProducts.map(product => (
            <article className="product" key={product.id}>
              <div className="product-image">{product.emoji}</div>
              <div className="product-info">
                <div className="product-top">
                  <h3>{product.name}</h3>
                  <span className="price">
                    {product.price.toLocaleString('ru-RU')} ₸
                  </span>
                </div>
                <p>{product.description}</p>
                <span className="product-category">{product.category}</span>
              </div>
            </article>
          ))}
        </div>
      </section>

      <footer>
        <span className="brand">LETO<span>.</span></span>
        <p>GOOD FOOD. GOOD MOOD.</p>
        <small>© 2026 LETO Restaurant</small>
      </footer>
    </main>
  );
}
