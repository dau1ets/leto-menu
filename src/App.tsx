
import { useEffect, useState } from 'react';

type Category = string;

type Product = {
  id: number;
  name: string;
  category: Category;
  description: string;
  price: number;
  emoji: string;
  image: string;
};

const initialCategories = [
  'Завтраки',
  'Основные блюда',
  'Закуски',
  'Напитки',
  'Десерты'
];

const initialProducts: Product[] = [
  { id: 1, name: 'LETO Breakfast', category: 'Завтраки', description: 'Идеальное начало дня', price: 3500, emoji: '🍳', image: '' },
  { id: 2, name: 'Avocado Toast', category: 'Завтраки', description: 'Авокадо, тост, яйцо', price: 2800, emoji: '🥑', image: '' },
  { id: 3, name: 'Beef Steak', category: 'Основные блюда', description: 'Сочный стейк с гарниром', price: 6500, emoji: '🥩', image: '' },
  { id: 4, name: 'Pasta Alfredo', category: 'Основные блюда', description: 'Паста в сливочном соусе', price: 3900, emoji: '🍝', image: '' },
  { id: 5, name: 'Caesar Salad', category: 'Закуски', description: 'Классический салат Цезарь', price: 3200, emoji: '🥗', image: '' },
  { id: 6, name: 'Fresh Lemonade', category: 'Напитки', description: 'Освежающий лимонад', price: 1500, emoji: '🍋', image: '' },
  { id: 7, name: 'Chocolate Cake', category: 'Десерты', description: 'Нежный шоколадный десерт', price: 2200, emoji: '🍰', image: '' }
];

function loadData<T>(key: string, fallback: T): T {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) as T : fallback;
  } catch {
    return fallback;
  }
}

const categoryIcons: Record<string, string> = {
  'Все': '✦',
  'Завтраки': '♧',
  'Основные блюда': '♨',
  'Закуски': '❋',
  'Напитки': '♧',
  'Десерты': '♢'
};

export default function App() {
  const [categories, setCategories] = useState<Category[]>(
    () => loadData('leto_categories', initialCategories)
  );

  const [products, setProducts] = useState<Product[]>(
    () => loadData('leto_products', initialProducts)
  );

  const [activeCategory, setActiveCategory] = useState('Все');
  const [favorites, setFavorites] = useState<number[]>(
    () => loadData('leto_favorites', [])
  );
  const [showFavorites, setShowFavorites] = useState(false);

  const [isAdmin, setIsAdmin] = useState(
    window.location.pathname.replace(/\/+$/, '') === '/letoadmin26'
  );

  const [loggedIn, setLoggedIn] = useState(false);

  const [newCategory, setNewCategory] = useState('');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [emoji, setEmoji] = useState('🍽️');
  const [image, setImage] = useState('');
  const [category, setCategory] = useState('');

  useEffect(() => {
    localStorage.setItem('leto_categories', JSON.stringify(categories));
  }, [categories]);

  useEffect(() => {
    localStorage.setItem('leto_products', JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem('leto_favorites', JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    const handleBack = () => {
      setIsAdmin(
        window.location.pathname.replace(/\/+$/, '') === '/letoadmin26'
      );
      setLoggedIn(false);
    };

    window.addEventListener('popstate', handleBack);
    return () => window.removeEventListener('popstate', handleBack);
  }, []);

  function openMenu() {
    window.history.pushState({}, '', '/');
    setIsAdmin(false);
    setLoggedIn(false);
  }

  function login() {
    const password = prompt('Введите пароль администратора');

    if (password === 'leto2026') {
      setLoggedIn(true);
    } else if (password !== null) {
      alert('Неверный пароль');
    }
  }

  function addProduct() {
    if (!name.trim() || !category || !price || Number(price) <= 0) {
      alert('Заполните название, категорию и цену');
      return;
    }

    const product: Product = {
      id: Date.now(),
      name: name.trim(),
      category,
      description: description.trim(),
      price: Number(price),
      emoji,
      image: image.trim()
    };

    setProducts(prev => [...prev, product]);
    setName('');
    setDescription('');
    setPrice('');
    setEmoji('🍽️');
    setImage('');

    alert('Блюдо добавлено!');
  }

  function deleteProduct(id: number) {
    if (confirm('Удалить эту позицию?')) {
      setProducts(prev => prev.filter(p => p.id !== id));
      setFavorites(prev => prev.filter(f => f !== id));
    }
  }

  function addCategory() {
    const value = newCategory.trim();

    if (!value) return;

    if (categories.includes(value)) {
      alert('Такая категория уже существует');
      return;
    }

    setCategories(prev => [...prev, value]);
    setNewCategory('');
  }

  function deleteCategory(value: string) {
    if (products.some(p => p.category === value)) {
      alert('Сначала удалите блюда из этой категории');
      return;
    }

    if (confirm(`Удалить категорию «${value}»?`)) {
      setCategories(prev => prev.filter(c => c !== value));
    }
  }

  function toggleFavorite(id: number) {
    setFavorites(prev =>
      prev.includes(id)
        ? prev.filter(f => f !== id)
        : [...prev, id]
    );
  }

  const filteredProducts = products.filter(p => {
    const categoryMatch = activeCategory === 'Все' || p.category === activeCategory;
    const favoriteMatch = !showFavorites || favorites.includes(p.id);
    return categoryMatch && favoriteMatch;
  });

  if (isAdmin && !loggedIn) {
    return (
      <main className="app admin-app">
        <header className="header">
          <button className="header-icon" onClick={openMenu}>←</button>
          <span className="brand">L E T O</span>
          <span className="header-spacer" />
        </header>

        <section className="admin-login">
          <span className="eyebrow">PRIVATE ACCESS</span>
          <div className="admin-emblem">L</div>
          <h1>Панель<br />администратора</h1>
          <p>Управление меню ресторана LETO</p>
          <button className="admin-primary" onClick={login}>
            Войти в систему →
          </button>
        </section>
      </main>
    );
  }

  if (isAdmin) {
    return (
      <main className="app admin-app">
        <header className="header">
          <button className="header-icon" onClick={openMenu}>←</button>
          <span className="brand">L E T O</span>
          <span className="header-spacer" />
        </header>

        <section className="admin-content">
          <span className="eyebrow">CONTROL PANEL / LETO</span>
          <h1>Управление<br /><i>меню ресторана</i></h1>

          <div className="admin-section">
            <h2>Добавить позицию</h2>

            <input className="admin-input" placeholder="Название блюда"
              value={name} onChange={e => setName(e.target.value)} />

            <textarea className="admin-input" placeholder="Описание блюда"
              value={description} onChange={e => setDescription(e.target.value)} />

            <input className="admin-input" placeholder="Цена в тенге"
              type="number" value={price} onChange={e => setPrice(e.target.value)} />

            <input className="admin-input" placeholder="Эмодзи блюда 🍕"
              value={emoji} onChange={e => setEmoji(e.target.value)} />

            <input className="admin-input" placeholder="Ссылка на фото блюда"
              value={image} onChange={e => setImage(e.target.value)} />

            <select className="admin-input" value={category}
              onChange={e => setCategory(e.target.value)}>
              <option value="">Выберите категорию</option>
              {categories.map(c => <option key={c} value={c}>{c}</option>)}
            </select>

            <button className="admin-primary" onClick={addProduct}>
              + Добавить блюдо
            </button>
          </div>

          <div className="admin-section">
            <h2>Категории</h2>

            <input className="admin-input" placeholder="Название новой категории"
              value={newCategory} onChange={e => setNewCategory(e.target.value)} />

            <button className="admin-primary" onClick={addCategory}>
              + Добавить категорию
            </button>

            {categories.map(c => (
              <div className="admin-row" key={c}>
                <span>{c}</span>
                <button className="admin-delete" onClick={() => deleteCategory(c)}>
                  Удалить
                </button>
              </div>
            ))}
          </div>

          <div className="admin-section">
            <h2>Позиции меню ({products.length})</h2>

            {products.map(p => (
              <div className="admin-row" key={p.id}>
                <span>{p.emoji} {p.name}</span>
                <button className="admin-delete" onClick={() => deleteProduct(p.id)}>
                  Удалить
                </button>
              </div>
            ))}
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="app">
      <header className="header">
        <button className="header-icon hamburger" aria-label="Наверх"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
          <span></span><span></span>
        </button>

        <span className="brand">L E T O</span>

        <button className="header-icon header-favorite"
          aria-label="Избранное"
          onClick={() => {
            setShowFavorites(!showFavorites);
            setActiveCategory('Все');
            document.getElementById('menu')?.scrollIntoView({ behavior: 'smooth' });
          }}>
          {showFavorites ? '♥' : '♡'}
        </button>
      </header>

      <section className="hero">
        <div className="hero-content">
          <span className="hero-kicker">RESTAURANT & BAR · TARAZ</span>
          <h1>Modern<br />Mediterranean<br />Dining<span>.</span></h1>
          <p>Сезонные ингредиенты.<br />Изысканный вкус.</p>
          <a href="#menu" className="hero-button">
            Открыть меню <span>→</span>
          </a>
        </div>

        <div className="hero-pagination">
          <span></span><span className="selected"></span><span></span>
        </div>
      </section>

      <section className="menu" id="menu">
        <div className="categories">
          <button
            className={activeCategory === 'Все' && !showFavorites ? 'category active' : 'category'}
            onClick={() => {
              setActiveCategory('Все');
              setShowFavorites(false);
            }}>
            <span className="category-icon">✦</span>
            Все
          </button>

          {categories.map(c => (
            <button
              key={c}
              className={activeCategory === c && !showFavorites ? 'category active' : 'category'}
              onClick={() => {
                setActiveCategory(c);
                setShowFavorites(false);
              }}>
              <span className="category-icon">{categoryIcons[c] || '✧'}</span>
              {c}
            </button>
          ))}
        </div>

        <div className="menu-heading">
          <div>
            <span className="eyebrow">LETO SELECTION</span>
            <h2>{showFavorites ? 'Избранное' : 'Наше меню'}</h2>
          </div>
          <span className="menu-count">{filteredProducts.length} блюд</span>
        </div>

        <div className="products">
          {filteredProducts.map(p => (
            <article className="product" key={p.id}>
              <div className="product-image">
                {p.image ? (
                  <img
                    src={p.image}
                    alt={p.name}
                    onError={e => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                ) : (
                  <span className="product-emoji">{p.emoji}</span>
                )}
              </div>

              <div className="product-info">
                <div className="product-name-row">
                  <h3>{p.name}</h3>
                  <button
                    className={favorites.includes(p.id) ? 'favorite-button favorited' : 'favorite-button'}
                    aria-label="Добавить в избранное"
                    onClick={() => toggleFavorite(p.id)}>
                    {favorites.includes(p.id) ? '♥' : '♡'}
                  </button>
                </div>

                <p>{p.description}</p>

                <div className="product-bottom">
                  <span className="price">{p.price.toLocaleString('ru-RU')} ₸</span>
                  <span className="product-category">{p.category}</span>
                </div>
              </div>
            </article>
          ))}
        </div>

        {filteredProducts.length === 0 && (
          <div className="empty-menu">
            <span>♡</span>
            <p>Здесь пока нет блюд</p>
          </div>
        )}
      </section>

      <footer className="footer">
        <span className="footer-brand">L E T O</span>
        <p>GOOD FOOD. GOOD MOOD.</p>
        <span>RESTAURANT & BAR · TARAZ</span>
        <small>© 2026 LETO</small>
      </footer>

      <nav className="bottom-nav">
        <button className="bottom-item active"
          onClick={() => {
            setShowFavorites(false);
            setActiveCategory('Все');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}>
          <span>⌂</span>
          <small>Главная</small>
        </button>

        <button className="bottom-item"
          onClick={() => {
            setShowFavorites(false);
            document.getElementById('menu')?.scrollIntoView({ behavior: 'smooth' });
          }}>
          <span>♧</span>
          <small>Меню</small>
        </button>

        <button className="bottom-item"
          onClick={() => {
            setShowFavorites(true);
            setActiveCategory('Все');
            document.getElementById('menu')?.scrollIntoView({ behavior: 'smooth' });
          }}>
          <span>♡</span>
          <small>Избранное</small>
        </button>

        <button className="bottom-item"
          onClick={() => {
            alert('LETO Restaurant & Bar · Taraz');
          }}>
          <span>♙</span>
          <small>О нас</small>
        </button>
      </nav>
    </main>
  );
}
