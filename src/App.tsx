
import { useEffect, useMemo, useState } from 'react';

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

export default function App() {
  const [categories, setCategories] = useState<Category[]>(
    () => loadData('leto_categories', initialCategories)
  );

  const [products, setProducts] = useState<Product[]>(
    () => loadData('leto_products', initialProducts)
  );

  const [activeCategory, setActiveCategory] = useState('Все');
  const [search, setSearch] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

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
    const handleBack = () => {
      setIsAdmin(
        window.location.pathname.replace(/\/+$/, '') === '/letoadmin26'
      );
      setLoggedIn(false);
      setSelectedProduct(null);
    };

    window.addEventListener('popstate', handleBack);
    return () => window.removeEventListener('popstate', handleBack);
  }, []);

  useEffect(() => {
    if (!selectedProduct) return;

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSelectedProduct(null);
    };

    document.addEventListener('keydown', handleEscape);
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = '';
    };
  }, [selectedProduct]);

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

  const filteredProducts = useMemo(() => {
    const query = search.trim().toLowerCase();

    return products.filter(p => {
      const matchesCategory =
        activeCategory === 'Все' || p.category === activeCategory;

      const matchesSearch =
        !query ||
        p.name.toLowerCase().includes(query) ||
        p.description.toLowerCase().includes(query) ||
        p.category.toLowerCase().includes(query);

      return matchesCategory && matchesSearch;
    });
  }, [products, activeCategory, search]);

  if (isAdmin && !loggedIn) {
    return (
      <main className="app admin-page">
        <header className="header">
          <a className="brand" href="/">LETO<span>.</span></a>
          <button className="admin-back" onClick={openMenu}>
            Вернуться в меню ↗
          </button>
        </header>

        <section className="admin-login">
          <p className="eyebrow">PRIVATE ACCESS</p>
          <h1>Пространство<br /><em>LETO.</em></h1>
          <p>Управление ресторанным меню</p>
          <button className="admin-primary" onClick={login}>
            Войти в панель ↗
          </button>
        </section>
      </main>
    );
  }

  if (isAdmin) {
    return (
      <main className="app admin-page">
        <header className="header">
          <a className="brand" href="/">LETO<span>.</span></a>
          <button className="admin-back" onClick={openMenu}>В меню ↗</button>
        </header>

        <section className="admin-main">
          <p className="eyebrow">LETO / MANAGEMENT</p>
          <h1>Управление<br /><em>меню</em></h1>

          <div className="admin-section">
            <h2>Новая позиция</h2>

            <input
              className="admin-input"
              placeholder="Название блюда"
              value={name}
              onChange={e => setName(e.target.value)}
            />

            <textarea
              className="admin-input"
              placeholder="Описание блюда"
              value={description}
              onChange={e => setDescription(e.target.value)}
            />

            <input
              className="admin-input"
              placeholder="Цена в тенге"
              type="number"
              value={price}
              onChange={e => setPrice(e.target.value)}
            />

            <input
              className="admin-input"
              placeholder="Эмодзи блюда"
              value={emoji}
              onChange={e => setEmoji(e.target.value)}
            />

            <input
              className="admin-input"
              placeholder="Ссылка на фотографию"
              value={image}
              onChange={e => setImage(e.target.value)}
            />

            <select
              className="admin-input"
              value={category}
              onChange={e => setCategory(e.target.value)}
            >
              <option value="">Выберите категорию</option>
              {categories.map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>

            <button className="admin-primary" onClick={addProduct}>
              Добавить позицию +
            </button>
          </div>

          <div className="admin-section">
            <h2>Категории меню</h2>

            <input
              className="admin-input"
              placeholder="Новая категория"
              value={newCategory}
              onChange={e => setNewCategory(e.target.value)}
            />

            <button className="admin-primary" onClick={addCategory}>
              Создать категорию +
            </button>

            {categories.map(c => (
              <div className="admin-row" key={c}>
                <span>{c}</span>
                <button
                  className="admin-delete"
                  onClick={() => deleteCategory(c)}
                >
                  Удалить
                </button>
              </div>
            ))}
          </div>

          <div className="admin-section">
            <h2>Все позиции меню ({products.length})</h2>

            {products.map(p => (
              <div className="admin-row" key={p.id}>
                <span>
                  {p.emoji} {p.name} · {p.price.toLocaleString('ru-RU')} ₸
                </span>
                <button
                  className="admin-delete"
                  onClick={() => deleteProduct(p.id)}
                >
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
        <a className="brand" href="/">LETO<span>.</span></a>

        <div className="header-right">
          <span className="header-label">RESTAURANT</span>
          <span className="header-dot" />
          <span className="header-label">TARAZ</span>
        </div>
      </header>

      <section className="hero">
        <div className="hero-topline">
          <span>EST. WITH LOVE</span>
          <span>MENU · 2027</span>
        </div>

        <h1>
          Вкус лета.<br />
          <em>Вне времени.</em>
        </h1>

        <p className="hero-description">
          Хорошая кухня. Красивые моменты.<br />
          Добро пожаловать в LETO.
        </p>

        <a className="hero-link" href="#menu">
          ОТКРЫТЬ МЕНЮ <span>↓</span>
        </a>

        <div className="hero-decoration">L.</div>
      </section>

      <section className="menu" id="menu">
        <div className="menu-intro">
          <div>
            <p className="eyebrow">ИСКУССТВО ВКУСА</p>
            <h2>Наше <em>меню</em></h2>
          </div>

          <p className="menu-note">
            Выбирайте настроение.<br />
            Мы позаботимся об остальном.
          </p>
        </div>

        <div className="search-wrap">
          <span className="search-icon">⌕</span>

          <input
            className="menu-search"
            type="search"
            placeholder="Что сегодня по вкусу?"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />

          {search && (
            <button
              className="search-clear"
              onClick={() => setSearch('')}
            >
              ×
            </button>
          )}
        </div>

        <div className="categories">
          <button
            className={activeCategory === 'Все' ? 'category active' : 'category'}
            onClick={() => setActiveCategory('Все')}
          >
            Всё меню
          </button>

          {categories.map(c => (
            <button
              key={c}
              className={activeCategory === c ? 'category active' : 'category'}
              onClick={() => setActiveCategory(c)}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="products">
          {filteredProducts.map((p, index) => (
            <article
              className="product"
              key={p.id}
              style={{ animationDelay: `${index * 45}ms`, cursor: 'pointer' }}
              onClick={() => setSelectedProduct(p)}
              tabIndex={0}
              role="button"
              aria-label={`Подробнее о блюде ${p.name}`}
              onKeyDown={e => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setSelectedProduct(p);
                }
              }}
            >
              <div className="product-image">
                {p.image ? (
                  <img
                    src={p.image}
                    alt={p.name}
                    loading="lazy"
                    onError={e => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                ) : (
                  <span>{p.emoji}</span>
                )}

                <span className="image-number">
                  {String(index + 1).padStart(2, '0')}
                </span>
              </div>

              <div className="product-info">
                <span className="product-category">{p.category}</span>
                <h3>{p.name}</h3>
                <p>{p.description}</p>
                <span className="price">
                  {p.price.toLocaleString('ru-RU')} ₸
                </span>
              </div>

              <span className="product-arrow">↗</span>
            </article>
          ))}
        </div>

        {filteredProducts.length === 0 && (
          <div className="empty-state">
            <span>✳</span>
            <h3>Пока ничего не нашли</h3>
            <p>Попробуйте другое название или вернитесь ко всему меню.</p>

            <button onClick={() => {
              setSearch('');
              setActiveCategory('Все');
            }}>
              Сбросить поиск ↗
            </button>
          </div>
        )}
      </section>

      <footer className="footer">
        <div className="footer-top">
          <span className="brand">LETO<span>.</span></span>
          <span className="footer-tag">A PLACE TO FEEL GOOD</span>
        </div>

        <div className="footer-line" />

        <div className="footer-bottom">
          <span>GOOD FOOD. GOOD MOOD.</span>
          <span>© 2027 LETO</span>
        </div>
      </footer>

      {selectedProduct && (
        <div
          onClick={() => setSelectedProduct(null)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 1000,
            background: 'rgba(10, 12, 8, 0.82)',
            backdropFilter: 'blur(12px)',
            WebkitBackdropFilter: 'blur(12px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px'
          }}
        >
          <section
            onClick={e => e.stopPropagation()}
            style={{
              position: 'relative',
              width: '100%',
              maxWidth: '540px',
              maxHeight: '90vh',
              overflowY: 'auto',
              background: '#20231b',
              border: '1px solid rgba(165, 167, 123, 0.28)',
              borderRadius: '22px',
              color: '#f2f0e6',
              boxShadow: '0 30px 100px rgba(0,0,0,.45)'
            }}
          >
            <button
              onClick={() => setSelectedProduct(null)}
              aria-label="Закрыть"
              style={{
                position: 'absolute',
                top: '14px',
                right: '14px',
                zIndex: 2,
                width: '42px',
                height: '42px',
                borderRadius: '50%',
                border: '1px solid rgba(255,255,255,.3)',
                background: 'rgba(15,17,12,.65)',
                color: '#fff',
                fontSize: '25px',
                cursor: 'pointer'
              }}
            >
              ×
            </button>

            <div
              style={{
                height: 'clamp(220px, 50vw, 330px)',
                background: '#292d22',
                overflow: 'hidden',
                borderRadius: '22px 22px 0 0',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              {selectedProduct.image ? (
                <img
                  src={selectedProduct.image}
                  alt={selectedProduct.name}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover'
                  }}
                />
              ) : (
                <span style={{ fontSize: '90px' }}>
                  {selectedProduct.emoji}
                </span>
              )}
            </div>

            <div style={{ padding: '26px 28px 30px' }}>
              <p
                style={{
                  color: '#a5a77b',
                  fontSize: '11px',
                  letterSpacing: '2px',
                  textTransform: 'uppercase',
                  margin: '0 0 12px'
                }}
              >
                {selectedProduct.category}
              </p>

              <h2
                style={{
                  fontFamily: 'Playfair Display, serif',
                  fontSize: 'clamp(28px, 7vw, 38px)',
                  fontWeight: 500,
                  lineHeight: 1.15,
                  margin: '0 0 15px'
                }}
              >
                {selectedProduct.name}
              </h2>

              <p
                style={{
                  color: '#c1c2b5',
                  lineHeight: 1.7,
                  fontSize: '15px',
                  margin: '0 0 25px'
                }}
              >
                {selectedProduct.description || 'Подробности о блюде уточняйте у персонала ресторана.'}
              </p>

              <div
                style={{
                  borderTop: '1px solid rgba(165,167,123,.22)',
                  paddingTop: '20px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '15px'
                }}
              >
                <span
                  style={{
                    color: '#a5a77b',
                    fontSize: '11px',
                    letterSpacing: '1.5px'
                  }}
                >
                  ЦЕНА
                </span>

                <strong style={{ fontSize: '24px', fontWeight: 500 }}>
                  {selectedProduct.price.toLocaleString('ru-RU')} ₸
                </strong>
              </div>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
