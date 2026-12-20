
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

  const [editingId, setEditingId] = useState<number | null>(null);
  const [previewImage, setPreviewImage] = useState<Product | null>(null);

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
    };

    window.addEventListener('popstate', handleBack);
    return () => window.removeEventListener('popstate', handleBack);
  }, []);

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setPreviewImage(null);
      }
    };

    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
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

  function resetForm() {
    setName('');
    setDescription('');
    setPrice('');
    setEmoji('🍽️');
    setImage('');
    setCategory('');
    setEditingId(null);
  }

  function saveProduct() {
    if (!name.trim() || !category || !price || Number(price) <= 0) {
      alert('Заполните название, категорию и корректную цену');
      return;
    }

    const product: Product = {
      id: editingId ?? Date.now(),
      name: name.trim(),
      category,
      description: description.trim(),
      price: Number(price),
      emoji: emoji.trim() || '🍽️',
      image: image.trim()
    };

    if (editingId !== null) {
      setProducts(prev =>
        prev.map(p => p.id === editingId ? product : p)
      );
      alert('Изменения сохранены!');
    } else {
      setProducts(prev => [...prev, product]);
      alert('Блюдо добавлено!');
    }

    resetForm();
  }

  function startEditing(product: Product) {
    setEditingId(product.id);
    setName(product.name);
    setDescription(product.description);
    setPrice(String(product.price));
    setEmoji(product.emoji);
    setImage(product.image);
    setCategory(product.category);

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function deleteProduct(id: number) {
    if (confirm('Удалить эту позицию?')) {
      setProducts(prev => prev.filter(p => p.id !== id));

      if (editingId === id) {
        resetForm();
      }
    }
  }

  function addCategory() {
    const value = newCategory.trim();

    if (!value) return;

    if (categories.some(c => c.toLowerCase() === value.toLowerCase())) {
      alert('Такая категория уже существует');
      return;
    }

    setCategories(prev => [...prev, value]);
    setNewCategory('');
  }

  function deleteCategory(value: string) {
    if (products.some(p => p.category === value)) {
      alert('Сначала переместите или удалите блюда из этой категории');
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

  const formPreview: Product = {
    id: editingId ?? 0,
    name: name.trim() || 'Название блюда',
    category: category || 'Категория',
    description: description.trim() || 'Описание блюда появится здесь',
    price: Number(price) || 0,
    emoji: emoji || '🍽️',
    image
  };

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
          <button className="admin-back" onClick={openMenu}>
            В меню ↗
          </button>
        </header>

        <section className="admin-main">
          <p className="eyebrow">LETO / MANAGEMENT</p>
          <h1>Управление<br /><em>меню</em></h1>

          <div className="admin-stats">
            <div>
              <span>{products.length}</span>
              <small>Позиций</small>
            </div>
            <div>
              <span>{categories.length}</span>
              <small>Категорий</small>
            </div>
          </div>

          <div className="admin-section">
            <h2>{editingId !== null ? 'Редактирование блюда' : 'Новая позиция'}</h2>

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
              rows={3}
            />

            <input
              className="admin-input"
              placeholder="Цена в тенге"
              type="number"
              min="1"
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

            <div className="admin-preview">
              <p className="eyebrow">ПРЕДПРОСМОТР</p>
              <article className="product">
                <div className="product-image">
                  {formPreview.image && (
                    <img
                      src={formPreview.image}
                      alt={formPreview.name}
                      onError={e => {
                        e.currentTarget.style.display = 'none';
                      }}
                    />
                  )}
                  <span>{formPreview.emoji}</span>
                </div>
                <div className="product-info">
                  <span className="product-category">{formPreview.category}</span>
                  <h3>{formPreview.name}</h3>
                  <p>{formPreview.description}</p>
                  <span className="price">
                    {formPreview.price > 0
                      ? formPreview.price.toLocaleString('ru-RU') + ' ₸'
                      : 'Цена'}
                  </span>
                </div>
              </article>
            </div>

            <button className="admin-primary" onClick={saveProduct}>
              {editingId !== null ? 'Сохранить изменения ✓' : 'Добавить позицию +'}
            </button>

            {editingId !== null && (
              <button className="admin-secondary" onClick={resetForm}>
                Отменить редактирование
              </button>
            )}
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
            <h2>Все позиции меню</h2>

            {products.length === 0 && (
              <p className="admin-empty">Пока нет добавленных блюд.</p>
            )}

            {products.map(p => (
              <div className="admin-product-row" key={p.id}>
                <div className="admin-product-info">
                  <strong>{p.emoji} {p.name}</strong>
                  <span>{p.category} · {p.price.toLocaleString('ru-RU')} ₸</span>
                </div>

                <div className="admin-product-actions">
                  <button
                    className="admin-edit"
                    onClick={() => startEditing(p)}
                  >
                    Изменить
                  </button>
                  <button
                    className="admin-delete"
                    onClick={() => deleteProduct(p.id)}
                  >
                    Удалить
                  </button>
                </div>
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
              aria-label="Очистить поиск"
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
              style={{ animationDelay: `${index * 45}ms` }}
            >
              <button
                className="product-image"
                type="button"
                onClick={() => setPreviewImage(p)}
                aria-label={`Открыть фотографию: ${p.name}`}
              >
                {p.image && (
                  <img
                    src={p.image}
                    alt={p.name}
                    loading="lazy"
                    onError={e => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                )}
                <span className="image-fallback">{p.emoji}</span>
                <span className="image-number">
                  {String(index + 1).padStart(2, '0')}
                </span>
              </button>

              <div className="product-info">
                <span className="product-category">{p.category}</span>
                <h3>{p.name}</h3>
                <p>{p.description}</p>
                <span className="price">
                  {p.price.toLocaleString('ru-RU')} ₸
                </span>
              </div>

              <button
                className="product-arrow"
                type="button"
                onClick={() => setPreviewImage(p)}
                aria-label={`Подробнее о блюде ${p.name}`}
              >
                ↗
              </button>
            </article>
          ))}
        </div>

        {filteredProducts.length === 0 && (
          <div className="empty-state">
            <span>✳</span>
            <h3>Пока ничего не нашли</h3>
            <p>Попробуйте другое название или вернитесь ко всему меню.</p>
            <button
              onClick={() => {
                setSearch('');
                setActiveCategory('Все');
              }}
            >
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

      {previewImage && (
        <div
          className="image-modal"
          onClick={() => setPreviewImage(null)}
          role="presentation"
        >
          <div
            className="image-modal-content"
            onClick={e => e.stopPropagation()}
          >
            <button
              className="image-modal-close"
              onClick={() => setPreviewImage(null)}
              aria-label="Закрыть"
            >
              ×
            </button>

            <div className="image-modal-photo">
              {previewImage.image ? (
                <img src={previewImage.image} alt={previewImage.name} />
              ) : (
                <span>{previewImage.emoji}</span>
              )}
            </div>

            <div className="image-modal-info">
              <span className="product-category">{previewImage.category}</span>
              <h2>{previewImage.name}</h2>
              <p>{previewImage.description}</p>
              <strong>{previewImage.price.toLocaleString('ru-RU')} ₸</strong>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
