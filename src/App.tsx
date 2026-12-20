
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
      const admin =
        window.location.pathname.replace(/\/+$/, '') === '/letoadmin26';

      setIsAdmin(admin);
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

  function categoryCount(value: string) {
    if (value === 'Все') return products.length;

    return products.filter(p => p.category === value).length;
  }

  if (isAdmin && !loggedIn) {
    return (
      <main className="app">
        <header className="header">
          <span className="brand">LETO<span>.</span></span>
          <button className="category" onClick={openMenu}>В меню</button>
        </header>

        <section className="hero">
          <p className="eyebrow">PRIVATE ACCESS</p>
          <h1>Панель<br /><span>администратора</span></h1>
          <p className="hero-description">
            Управление меню ресторана
          </p>

          <button className="admin-primary" onClick={login}>
            Войти в админку
          </button>
        </section>
      </main>
    );
  }

  if (isAdmin) {
    return (
      <main className="app">
        <header className="header">
          <span className="brand">LETO<span>.</span></span>
          <button className="category" onClick={openMenu}>В меню</button>
        </header>

        <section className="menu">
          <p className="eyebrow">CONTROL PANEL</p>
          <h1 className="admin-title">Управление меню</h1>

          <div className="admin-section">
            <h2>Добавить позицию</h2>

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
              placeholder="Эмодзи блюда 🍕"
              value={emoji}
              onChange={e => setEmoji(e.target.value)}
            />

            <input
              className="admin-input"
              placeholder="Ссылка на фото блюда"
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
              + Добавить блюдо
            </button>
          </div>

          <div className="admin-section">
            <h2>Категории</h2>

            <input
              className="admin-input"
              placeholder="Название новой категории"
              value={newCategory}
              onChange={e => setNewCategory(e.target.value)}
            />

            <button className="admin-primary" onClick={addCategory}>
              + Добавить категорию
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
            <h2>Позиции меню ({products.length})</h2>

            {products.map(p => (
              <div className="admin-row" key={p.id}>
                <span>{p.emoji} {p.name}</span>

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
        <span className="brand">LETO<span>.</span></span>

        <span className="header-label">
          RESTAURANT & BAR
        </span>
      </header>

      <section className="hero">
        <p className="eyebrow">TASTE THE MOMENT</p>

        <h1>
          Вкусные моменты.<br />
          <span>Стиль жизни.</span>
        </h1>

        <p className="hero-description">
          Откройте меню LETO и найдите то,
          что сделает ваш день особенным.
        </p>
      </section>

      <section className="menu">
        <div className="section-heading">
          <p className="eyebrow">OUR SELECTION</p>
          <h2>Наше меню</h2>
        </div>

        <div
          className="search-wrap"
          style={{
            position: 'relative',
            marginBottom: 24
          }}
        >
          <span
            style={{
              position: 'absolute',
              left: 17,
              top: '50%',
              transform: 'translateY(-50%)',
              color: '#a99b70',
              fontSize: 19,
              pointerEvents: 'none'
            }}
          >
            ⌕
          </span>

          <input
            type="search"
            className="admin-input"
            aria-label="Поиск по меню"
            placeholder="Найти блюдо или напиток..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{
              margin: 0,
              padding: '16px 44px',
              background: '#191a15',
              borderRadius: 14,
              borderColor: 'rgba(255,255,255,.08)'
            }}
          />

          {search && (
            <button
              onClick={() => setSearch('')}
              aria-label="Очистить поиск"
              style={{
                position: 'absolute',
                right: 13,
                top: '50%',
                transform: 'translateY(-50%)',
                background: 'transparent',
                border: 0,
                color: '#a99b70',
                fontSize: 20
              }}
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
            Все <span>{categoryCount('Все')}</span>
          </button>

          {categories.map(c => (
            <button
              key={c}
              className={activeCategory === c ? 'category active' : 'category'}
              onClick={() => setActiveCategory(c)}
            >
              {c} <span>{categoryCount(c)}</span>
            </button>
          ))}
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            margin: '0 0 17px',
            color: '#918f84',
            fontSize: 11
          }}
        >
          <span>
            {search ? 'Результаты поиска' : activeCategory === 'Все' ? 'Всё меню' : activeCategory}
          </span>

          <span>
            {filteredProducts.length} {filteredProducts.length === 1 ? 'позиция' : 'позиций'}
          </span>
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
                  <span>{p.emoji}</span>
                )}
              </div>

              <div className="product-info">
                <span className="price">
                  {p.price.toLocaleString('ru-RU')} ₸
                </span>

                <h3>{p.name}</h3>
                <p>{p.description}</p>
              </div>
            </article>
          ))}
        </div>

        {filteredProducts.length === 0 && (
          <div
            style={{
              padding: '45px 20px',
              textAlign: 'center',
              background: '#191a15',
              border: '1px solid rgba(255,255,255,.06)',
              borderRadius: 18
            }}
          >
            <div style={{ fontSize: 32, marginBottom: 14 }}>⌕</div>

            <h3 style={{
              fontFamily: 'Playfair Display, serif',
              fontWeight: 400,
              fontSize: 23,
              margin: '0 0 10px'
            }}>
              Ничего не найдено
            </h3>

            <p style={{
              color: '#918f84',
              fontSize: 12,
              lineHeight: 1.6
            }}>
              Попробуйте изменить запрос
              или выбрать другую категорию.
            </p>

            <button
              className="category"
              onClick={() => {
                setSearch('');
                setActiveCategory('Все');
              }}
            >
              Показать всё меню
            </button>
          </div>
        )}
      </section>

      <footer>
        <span className="brand">LETO<span>.</span></span>
        <p>GOOD FOOD. GOOD MOOD.</p>
        <small>© 2027 LETO Restaurant</small>
      </footer>
    </main>
  );
}
