
import { useEffect, useMemo, useRef, useState, type ChangeEvent, type PointerEvent } from 'react';

type Category = string;

type Product = {
  id: number;
  name: string;
  category: Category;
  description: string;
  price: number;
  emoji: string;
  image: string;
  available?: boolean;
};

const initialCategories = [
  'Завтраки',
  'Основные блюда',
  'Закуски',
  'Напитки',
  'Десерты'
];

const initialProducts: Product[] = [
  { id: 1, name: 'LETO Breakfast', category: 'Завтраки', description: 'Идеальное начало дня', price: 3500, emoji: '🍳', image: '', available: true },
  { id: 2, name: 'Avocado Toast', category: 'Завтраки', description: 'Авокадо, тост, яйцо', price: 2800, emoji: '🥑', image: '', available: true },
  { id: 3, name: 'Beef Steak', category: 'Основные блюда', description: 'Сочный стейк с гарниром', price: 6500, emoji: '🥩', image: '', available: true },
  { id: 4, name: 'Pasta Alfredo', category: 'Основные блюда', description: 'Паста в сливочном соусе', price: 3900, emoji: '🍝', image: '', available: true },
  { id: 5, name: 'Caesar Salad', category: 'Закуски', description: 'Классический салат Цезарь', price: 3200, emoji: '🥗', image: '', available: true },
  { id: 6, name: 'Fresh Lemonade', category: 'Напитки', description: 'Освежающий лимонад', price: 1500, emoji: '🍋', image: '', available: true },
  { id: 7, name: 'Chocolate Cake', category: 'Десерты', description: 'Нежный шоколадный десерт', price: 2200, emoji: '🍰', image: '', available: true }
];

/* Слой занимает всю карточку и располагает метку в её правом верхнем углу */
const badgeLayerStyle: React.CSSProperties = {
  position: 'absolute',
  inset: 0,
  zIndex: 30,
  pointerEvents: 'none'
};

const unavailableBadgeStyle: React.CSSProperties = {
  position: 'absolute',
  top: '12px',
  right: '12px',
  bottom: 'auto',
  left: 'auto',
  zIndex: 31,
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: 'max-content',
  maxWidth: 'calc(100% - 24px)',
  padding: '7px 11px',
  borderRadius: '30px',
  background: 'rgba(24, 25, 19, 0.96)',
  border: '1px solid rgba(198, 166, 106, 0.48)',
  color: '#d6bd8c',
  fontSize: '10px',
  fontWeight: 700,
  lineHeight: 1.2,
  letterSpacing: '0.35px',
  pointerEvents: 'none',
  whiteSpace: 'nowrap',
  boxShadow: '0 3px 12px rgba(0,0,0,0.25)'
};

function loadData<T>(key: string, fallback: T): T {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) as T : fallback;
  } catch {
    return fallback;
  }
}

function canvasToImage(canvas: HTMLCanvasElement): Promise<string> {
  return new Promise((resolve, reject) => {
    const encode = (quality: number) => {
      canvas.toBlob(blob => {
        if (!blob) {
          reject(new Error('Ошибка обработки фотографии'));
          return;
        }

        if (blob.size > 500 * 1024 && quality > 0.48) {
          encode(quality - 0.1);
          return;
        }

        const reader = new FileReader();

        reader.onload = () => {
          if (typeof reader.result === 'string') resolve(reader.result);
          else reject(new Error('Не удалось сохранить фотографию'));
        };

        reader.onerror = () => reject(new Error('Ошибка чтения фотографии'));
        reader.readAsDataURL(blob);
      }, 'image/jpeg', quality);
    };

    encode(0.84);
  });
}

function CropEditor({
  src,
  onSave,
  onCancel
}: {
  src: string;
  onSave: (image: string) => void;
  onCancel: () => void;
}) {
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [saving, setSaving] = useState(false);

  const frameRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const pointerRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const img = new Image();

    img.onload = () => {
      setDimensions({
        width: img.naturalWidth,
        height: img.naturalHeight
      });
    };

    img.src = src;
  }, [src]);

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);

    pointerRef.current = {
      x: event.clientX,
      y: event.clientY
    };
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;

    const dx = event.clientX - pointerRef.current.x;
    const dy = event.clientY - pointerRef.current.y;

    pointerRef.current = {
      x: event.clientX,
      y: event.clientY
    };

    setOffset(prev => ({
      x: prev.x + dx,
      y: prev.y + dy
    }));
  }

  function handlePointerUp(event: PointerEvent<HTMLDivElement>) {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  }

  async function saveCrop() {
    if (!dimensions.width || !dimensions.height || !frameRef.current) return;

    setSaving(true);

    try {
      const canvas = document.createElement('canvas');
      const outputWidth = 1000;
      const outputHeight = 750;

      canvas.width = outputWidth;
      canvas.height = outputHeight;

      const context = canvas.getContext('2d');
      if (!context) throw new Error('Canvas недоступен');

      const frameWidth = frameRef.current.getBoundingClientRect().width;
      const frameHeight = frameWidth * 0.75;

      const baseScale = Math.max(
        frameWidth / dimensions.width,
        frameHeight / dimensions.height
      );

      const finalScale = baseScale * zoom;
      const imageWidth = dimensions.width * finalScale;
      const imageHeight = dimensions.height * finalScale;

      const finalOffsetX = offset.x * outputWidth / frameWidth;
      const finalOffsetY = offset.y * outputHeight / frameHeight;

      const drawWidth = imageWidth * outputWidth / frameWidth;
      const drawHeight = imageHeight * outputHeight / frameHeight;

      const x = (outputWidth - drawWidth) / 2 + finalOffsetX;
      const y = (outputHeight - drawHeight) / 2 + finalOffsetY;

      const img = imageRef.current;
      if (!img) throw new Error('Изображение не найдено');

      context.fillStyle = '#ffffff';
      context.fillRect(0, 0, outputWidth, outputHeight);
      context.drawImage(img, x, y, drawWidth, drawHeight);

      const result = await canvasToImage(canvas);
      onSave(result);
    } catch {
      alert('Не удалось обрезать фотографию. Попробуй другое изображение.');
      setSaving(false);
    }
  }

  const baseWidth = dimensions.width
    ? dimensions.width * Math.max(320 / dimensions.width, 240 / dimensions.height)
    : 320;

  const baseHeight = dimensions.width
    ? dimensions.height * (baseWidth / dimensions.width)
    : 240;

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      zIndex: 10000,
      background: 'rgba(8,9,6,0.94)',
      backdropFilter: 'blur(18px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 18,
      overflowY: 'auto'
    }}>
      <div style={{
        width: '100%',
        maxWidth: 440,
        margin: 'auto',
        padding: '22px 18px',
        borderRadius: 18,
        background: '#191a14',
        border: '1px solid rgba(198,166,106,0.22)',
        color: '#f4f1e8'
      }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 8
        }}>
          <span style={{
            fontSize: 10,
            letterSpacing: 2,
            color: '#c6a66a',
            fontWeight: 700
          }}>
            LETO / PHOTO EDITOR
          </span>

          <button
            type="button"
            onClick={onCancel}
            disabled={saving}
            style={{
              background: 'none',
              border: 0,
              color: '#aaa99e',
              fontSize: 26,
              cursor: 'pointer'
            }}
          >
            ×
          </button>
        </div>

        <h2 style={{
          fontFamily: 'Playfair Display, serif',
          fontSize: 28,
          fontWeight: 500,
          margin: '10px 0 6px'
        }}>
          Настройка <em>фото</em>
        </h2>

        <p style={{
          fontSize: 12,
          color: '#a09e91',
          marginBottom: 20,
          lineHeight: 1.5
        }}>
          Перемещай фотографию и настрой масштаб так, чтобы блюдо красиво смотрелось в карточке.
        </p>

        <div
          ref={frameRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          style={{
            position: 'relative',
            width: '100%',
            aspectRatio: '4 / 3',
            overflow: 'hidden',
            borderRadius: 12,
            background: '#292a22',
            border: '1px solid rgba(198,166,106,0.5)',
            cursor: 'grab',
            touchAction: 'none',
            userSelect: 'none'
          }}
        >
          {dimensions.width > 0 ? (
            <img
              ref={imageRef}
              src={src}
              alt="Обрезка фотографии"
              draggable={false}
              style={{
                position: 'absolute',
                width: baseWidth,
                height: baseHeight,
                maxWidth: 'none',
                left: '50%',
                top: '50%',
                transform: `translate(-50%, -50%) translate(${offset.x}px, ${offset.y}px) scale(${zoom})`,
                transformOrigin: 'center',
                pointerEvents: 'none'
              }}
            />
          ) : (
            <div style={{
              position: 'absolute',
              inset: 0,
              display: 'grid',
              placeItems: 'center',
              color: '#c6a66a',
              fontSize: 12
            }}>
              Загружаем фотографию...
            </div>
          )}

          <div style={{
            position: 'absolute',
            inset: 0,
            border: '1px solid rgba(255,255,255,0.22)',
            pointerEvents: 'none'
          }} />

          <div style={{
            position: 'absolute',
            inset: '33.33% 0',
            borderTop: '1px solid rgba(255,255,255,0.2)',
            borderBottom: '1px solid rgba(255,255,255,0.2)',
            pointerEvents: 'none'
          }} />

          <div style={{
            position: 'absolute',
            inset: '0 33.33%',
            borderLeft: '1px solid rgba(255,255,255,0.2)',
            borderRight: '1px solid rgba(255,255,255,0.2)',
            pointerEvents: 'none'
          }} />
        </div>

        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          marginTop: 20,
          marginBottom: 10
        }}>
          <span style={{ fontSize: 12, color: '#c5c2b5' }}>
            Масштаб фотографии
          </span>
          <span style={{ fontSize: 12, color: '#c6a66a' }}>
            {Math.round(zoom * 100)}%
          </span>
        </div>

        <input
          type="range"
          min="1"
          max="3"
          step="0.01"
          value={zoom}
          onChange={e => setZoom(Number(e.target.value))}
          style={{
            width: '100%',
            accentColor: '#c6a66a',
            cursor: 'pointer'
          }}
        />

        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          marginTop: 8,
          color: '#858477',
          fontSize: 10
        }}>
          <span>Перемещай фото пальцем или мышью</span>
          <button
            type="button"
            onClick={() => {
              setZoom(1);
              setOffset({ x: 0, y: 0 });
            }}
            style={{
              background: 'none',
              border: 0,
              color: '#c6a66a',
              cursor: 'pointer',
              fontSize: 10
            }}
          >
            Сбросить
          </button>
        </div>

        <div style={{
          display: 'flex',
          gap: 10,
          marginTop: 24
        }}>
          <button
            type="button"
            onClick={onCancel}
            disabled={saving}
            style={{
              flex: 1,
              padding: 14,
              borderRadius: 9,
              background: '#292a22',
              border: '1px solid rgba(198,166,106,0.2)',
              color: '#e5e1d5',
              cursor: 'pointer',
              fontSize: 12
            }}
          >
            Отмена
          </button>

          <button
            type="button"
            onClick={saveCrop}
            disabled={saving || !dimensions.width}
            style={{
              flex: 1.5,
              padding: 14,
              borderRadius: 9,
              background: '#c6a66a',
              border: 0,
              color: '#171810',
              cursor: 'pointer',
              fontWeight: 700,
              fontSize: 12,
              opacity: saving ? 0.6 : 1
            }}
          >
            {saving ? 'Сохраняем...' : 'Сохранить фото ✓'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [categories, setCategories] = useState<Category[]>(
    () => loadData('leto_categories', initialCategories)
  );

  const [products, setProducts] = useState<Product[]>(() =>
    loadData<Product[]>('leto_products', initialProducts).map(product => ({
      ...product,
      available: product.available !== false
    }))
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
  const [available, setAvailable] = useState(true);

  const [editingId, setEditingId] = useState<number | null>(null);
  const [previewImage, setPreviewImage] = useState<Product | null>(null);
  const [uploading, setUploading] = useState(false);
  const [cropSource, setCropSource] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      localStorage.setItem('leto_categories', JSON.stringify(categories));
    } catch {
      alert('Не удалось сохранить категории в браузере.');
    }
  }, [categories]);

  useEffect(() => {
    try {
      localStorage.setItem('leto_products', JSON.stringify(products));
    } catch {
      alert('Не хватило места в хранилище браузера. Уменьшите количество фотографий или их размер.');
    }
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
        setCropSource('');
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

  async function handleImageUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!file) return;

    if (file.size > 3 * 1024 * 1024) {
      alert('Фотография слишком большая. Максимальный размер — 3 МБ.');
      event.target.value = '';
      return;
    }

    if (!file.type.startsWith('image/')) {
      alert('Выберите файл изображения.');
      event.target.value = '';
      return;
    }

    setUploading(true);

    try {
      const objectUrl = URL.createObjectURL(file);
      const img = new Image();

      img.onload = () => {
        URL.revokeObjectURL(objectUrl);
        setCropSource(URL.createObjectURL(file));
        setUploading(false);
      };

      img.onerror = () => {
        URL.revokeObjectURL(objectUrl);
        setUploading(false);
        alert('Не удалось открыть изображение.');
      };

      img.src = objectUrl;
    } catch {
      setUploading(false);
      alert('Не удалось загрузить фотографию.');
    } finally {
      event.target.value = '';
    }
  }

  function removeImage() {
    setImage('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  }

  function resetForm() {
    setName('');
    setDescription('');
    setPrice('');
    setEmoji('🍽️');
    setImage('');
    setCategory('');
    setAvailable(true);
    setEditingId(null);

    if (fileInputRef.current) fileInputRef.current.value = '';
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
      image: image.trim(),
      available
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
    setAvailable(product.available !== false);

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function toggleAvailability(id: number) {
    setProducts(prev =>
      prev.map(product =>
        product.id === id
          ? { ...product, available: product.available === false }
          : product
      )
    );
  }

  function deleteProduct(id: number) {
    if (confirm('Удалить эту позицию?')) {
      setProducts(prev => prev.filter(p => p.id !== id));

      if (editingId === id) resetForm();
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
    image,
    available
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

            <div style={{
              margin: '18px 0',
              padding: '17px',
              border: '1px solid rgba(198,166,106,0.2)',
              borderRadius: '12px',
              background: '#171811'
            }}>
              <p className="eyebrow" style={{ marginBottom: 12 }}>
                ФОТОГРАФИЯ БЛЮДА
              </p>

              {image ? (
                <div style={{
                  position: 'relative',
                  width: '100%',
                  maxWidth: '260px',
                  marginBottom: 15
                }}>
                  <img
                    src={image}
                    alt="Предпросмотр фотографии"
                    style={{
                      display: 'block',
                      width: '100%',
                      aspectRatio: '4 / 3',
                      objectFit: 'cover',
                      borderRadius: '10px',
                      border: '1px solid rgba(198,166,106,0.25)'
                    }}
                  />
                  <span style={{
                    display: 'block',
                    marginTop: 8,
                    color: '#c6a66a',
                    fontSize: 10
                  }}>
                    ✓ Фотография обрезана и готова
                  </span>
                </div>
              ) : (
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: '100%',
                  maxWidth: '260px',
                  aspectRatio: '4 / 3',
                  marginBottom: 15,
                  border: '1px dashed rgba(198,166,106,0.3)',
                  borderRadius: '10px',
                  background: '#202119',
                  color: '#a09e91',
                  fontSize: 12,
                  textAlign: 'center'
                }}>
                  Фото пока не выбрано
                </div>
              )}

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                disabled={uploading}
                style={{
                  position: 'absolute',
                  width: 1,
                  height: 1,
                  padding: 0,
                  margin: -1,
                  overflow: 'hidden',
                  clip: 'rect(0, 0, 0, 0)',
                  whiteSpace: 'nowrap',
                  border: 0
                }}
              />

              <button
                type="button"
                className="admin-primary"
                disabled={uploading}
                onClick={() => fileInputRef.current?.click()}
                style={{ marginTop: 0 }}
              >
                {uploading
                  ? 'Открываем фотографию...'
                  : image
                    ? 'Заменить фотографию ↗'
                    : 'Загрузить фотографию +'}
              </button>

              {image && (
                <button
                  type="button"
                  className="admin-secondary"
                  onClick={removeImage}
                >
                  Удалить фотографию
                </button>
              )}

              <p style={{
                margin: '12px 0 0',
                color: '#888779',
                fontSize: 10,
                lineHeight: 1.6
              }}>
                JPG, PNG, WEBP. Максимальный размер исходного файла — 3 МБ.
                Перед сохранением можно настроить положение и масштаб фотографии.
              </p>
            </div>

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

            <label className="availability-control">
              <input
                type="checkbox"
                checked={available}
                onChange={e => setAvailable(e.target.checked)}
              />
              <span className="availability-control-text">
                <strong>{available ? 'В наличии' : 'Нет в наличии'}</strong>
                <small>
                  {available
                    ? 'Блюдо отображается как доступное'
                    : 'Блюдо будет отмечено как недоступное'}
                </small>
              </span>
              <span className={`availability-switch ${available ? 'is-on' : ''}`}>
                <span />
              </span>
            </label>

            <div className="admin-preview">
              <p className="eyebrow">ПРЕДПРОСМОТР</p>
              <article
                className={`product ${available ? '' : 'product-unavailable'}`}
                style={{ position: 'relative' }}
              >
                {!available && (
                  <div style={badgeLayerStyle}>
                    <span
                      className="availability-badge unavailable-badge"
                      style={unavailableBadgeStyle}
                    >
                      Нет в наличии
                    </span>
                  </div>
                )}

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
                  <span className="image-fallback">{formPreview.emoji}</span>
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

            <button
              className="admin-primary"
              onClick={saveProduct}
              disabled={uploading || !!cropSource}
            >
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
                <button className="admin-delete" onClick={() => deleteCategory(c)}>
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
                  <span className={`admin-availability ${p.available === false ? 'is-unavailable' : 'is-available'}`}>
                    {p.available === false ? '● Нет в наличии' : '● В наличии'}
                  </span>
                </div>

                <div className="admin-product-actions">
                  <button
                    className="admin-edit"
                    onClick={() => toggleAvailability(p.id)}
                  >
                    {p.available === false ? 'Вернуть' : 'Нет в наличии'}
                  </button>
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

        {cropSource && (
          <CropEditor
            src={cropSource}
            onCancel={() => setCropSource('')}
            onSave={croppedImage => {
              setImage(croppedImage);
              setCropSource('');
            }}
          />
        )}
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
              className={`product ${p.available === false ? 'product-unavailable' : ''}`}
              key={p.id}
              style={{
                animationDelay: `${index * 45}ms`,
                position: 'relative',
                isolation: 'isolate'
              }}
            >
              {p.available === false && (
                <div style={badgeLayerStyle}>
                  <span
                    className="availability-badge unavailable-badge"
                    style={unavailableBadgeStyle}
                  >
                    Нет в наличии
                  </span>
                </div>
              )}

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
              {previewImage.available === false && (
                <span
                  className="availability-badge unavailable-badge modal-unavailable"
                  style={{
                    ...unavailableBadgeStyle,
                    position: 'relative',
                    top: 'auto',
                    right: 'auto',
                    marginTop: 12
                  }}
                >
                  Нет в наличии
                </span>
              )}
              <strong>{previewImage.price.toLocaleString('ru-RU')} ₸</strong>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
