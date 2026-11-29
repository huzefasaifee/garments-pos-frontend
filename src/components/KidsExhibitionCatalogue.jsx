import { useEffect, useMemo, useState } from 'react';
import { Heart, RotateCcw, Search, Sparkles, X } from 'lucide-react';
import { API_BASE } from '../config';
import workbookProducts from '../data/kids-exhibition-products.json';
import { ProductImage } from './ProductImage';
import './kids-exhibition-catalogue.css';

const GENDERS = ['All styles', 'Boys', 'Girls', 'Unisex'];
const PRICE_FILTERS = [
  { label: 'Any price', value: 'all' },
  { label: 'Under ₹500', value: 'under-500' },
  { label: '₹500–₹1,000', value: '500-1000' },
  { label: '₹1,000+', value: 'over-1000' },
];

const normalizeProductName = (value) => String(value || '').toLowerCase().replace(/[^a-z0-9]/g, '');
const normalizeProductSize = (value) => String(value || '').trim().toLowerCase().replace(/\.0$/, '').replace(/\s*cm$/, '').replace(/\s+/g, '');
const normalizeProductColor = (value) => {
  const color = normalizeProductName(value);
  return ({
    mix: 'multiple',
    multi: 'multiple',
    multiplecolours: 'multiple',
    multiplecolors: 'multiple',
    w: 'white',
    navy: 'navyblue',
    nevyblue: 'navyblue',
  })[color] || color;
};
const getProductKey = (item) => [
  normalizeProductName(item.name),
  normalizeProductSize(item.size),
  normalizeProductColor(item.color),
  Number(item.price) || 0,
].join('|');

const getGender = (item) => {
  const declaredGender = String(item.gender || item.for || '').toLowerCase();
  if (/girl|female/.test(declaredGender)) return 'Girls';
  if (/boy|male/.test(declaredGender)) return 'Boys';
  if (/unisex|all/.test(declaredGender)) return 'Unisex';

  const productText = `${item.name || ''} ${item.category || ''} ${item.brand || ''}`.toLowerCase();
  if (/girls?|female|frock|skirt/.test(productText)) return 'Girls';
  if (/boys?|male/.test(productText)) return 'Boys';
  return 'Unisex';
};

const getColorValue = (color) => {
  const knownColors = {
    black: '#252525', blue: '#4b8ed8', brown: '#94613c', green: '#43a66a',
    grey: '#9299a1', gray: '#9299a1', orange: '#ef873b', pink: '#ed8bb0',
    purple: '#9a72c2', red: '#e75c58', white: '#f7f7f3', yellow: '#f1c84c',
  };
  const match = Object.keys(knownColors).find((name) => String(color).toLowerCase().includes(name));
  return match ? knownColors[match] : '#9aada2';
};

export function KidsExhibitionCatalogue() {
  const [linkedInventoryIds] = useState(() => {
    const sharedIds = new URLSearchParams(window.location.search).get('items');
    return sharedIds === null ? null : new Set(sharedIds.split(',').filter(Boolean));
  });
  const [inventory, setInventory] = useState(() => workbookProducts.map((item) => ({ ...item, category: 'Kidswear' })));
  const [categories, setCategories] = useState(['Kidswear']);
  const [search, setSearch] = useState('');
  const [gender, setGender] = useState('All styles');
  const [size, setSize] = useState('All sizes');
  const [type, setType] = useState('All types');
  const [color, setColor] = useState('');
  const [price, setPrice] = useState('all');
  const [favorites, setFavorites] = useState([]);
  const [showFavorites, setShowFavorites] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const loadProducts = async () => {
      try {
        const productsResponse = await fetch(`${API_BASE}/products`);
        if (!productsResponse.ok) return;
        const products = await productsResponse.json();
        const productsByKey = new Map(products.map((item) => [getProductKey(item), item]));
        const catalogueProducts = workbookProducts.map((item) => {
          const inventoryItem = productsByKey.get(getProductKey(item));
          return {
            ...item,
            inventoryId: inventoryItem?.id,
            category: inventoryItem?.category || 'Kidswear',
            brand: inventoryItem?.brand || '',
            imageUrl: item.imageUrl || inventoryItem?.imageUrl || null,
          };
        });
        setInventory(catalogueProducts);
        setCategories([...new Set(catalogueProducts.map((item) => item.category))].sort());
      } catch {
        return;
      }
    };

    loadProducts();
  }, []);

  const sizes = useMemo(
    () => [...new Set(inventory.map((item) => String(item.size || '')).filter(Boolean))]
      .sort((a, b) => a.localeCompare(b, undefined, { numeric: true })),
    [inventory]
  );
  const colors = useMemo(
    () => [...new Set(inventory.map((item) => String(item.color || '').trim()).filter(Boolean))],
    [inventory]
  );

  const filteredItems = useMemo(() => {
    const term = search.trim().toLowerCase();
    return inventory.filter((item) => {
      if (linkedInventoryIds && !linkedInventoryIds.has(String(item.inventoryId))) return false;
      const searchable = `${item.name || ''} ${item.brand || ''} ${item.color || ''} ${item.category || ''}`.toLowerCase();
      const itemPrice = Number(item.price) || 0;
      const matchesPrice = price === 'all'
        || (price === 'under-500' && itemPrice < 500)
        || (price === '500-1000' && itemPrice >= 500 && itemPrice <= 1000)
        || (price === 'over-1000' && itemPrice > 1000);
      return (!term || searchable.includes(term))
        && (gender === 'All styles' || getGender(item) === gender)
        && (size === 'All sizes' || String(item.size) === size)
        && (type === 'All types' || item.category === type)
        && (!color || String(item.color || '').toLowerCase() === color.toLowerCase())
        && matchesPrice
        && (!showFavorites || favorites.includes(item.id));
    });
  }, [color, favorites, gender, inventory, linkedInventoryIds, price, search, showFavorites, size, type]);

  const resetFilters = () => {
    setSearch('');
    setGender('All styles');
    setSize('All sizes');
    setType('All types');
    setColor('');
    setPrice('all');
    setShowFavorites(false);
  };

  const toggleFavorite = (itemId) => {
    setFavorites((current) => current.includes(itemId)
      ? current.filter((id) => id !== itemId)
      : [...current, itemId]);
  };

  return (
    <main className="kids-catalogue">
      <header className="kids-header">
        <a className="kids-brand" href="/star-kidswear/exhibition" aria-label="Star Apparels kids catalogue home">
          <img className="kids-brand-mark" src="/assets/branding/star-logo.jpg" alt="" />
          <span><strong>STAR KIDS</strong><small>little looks, big smiles</small></span>
        </a>
        <div className="expo-date"><Sparkles size={16} aria-hidden="true" /> Exhibition <strong>15 Nov</strong></div>
      </header>

      <section className="kids-intro" aria-labelledby="kids-title">
        <div>
          <p className="kids-kicker">A little style adventure</p>
          <h1 id="kids-title">Pick your <span>happy</span> outfit!</h1>
          <p className="kids-subtitle">Find a favorite, then show Mum. There are lovely looks for everyone.</p>
        </div>
        <button
          className={`favorite-filter${showFavorites ? ' is-active' : ''}`}
          type="button"
          aria-pressed={showFavorites}
          onClick={() => setShowFavorites((current) => !current)}
        >
          <Heart size={19} fill={showFavorites ? 'currentColor' : 'none'} />
          <span>My picks</span>
          <b>{favorites.length}</b>
        </button>
      </section>

      <section className="kids-filters" aria-label="Find an outfit">
        <label className="kids-search">
          <Search size={20} aria-hidden="true" />
          <span className="sr-only">Search styles</span>
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search clothes or colours" />
          {search && <button type="button" aria-label="Clear search" onClick={() => setSearch('')}><X size={18} /></button>}
        </label>

        <div className="filter-row">
          <fieldset className="kids-filter-group gender-filter">
            <legend>Who is it for?</legend>
            <div className="filter-options gender-options">
              {GENDERS.map((option) => (
                <button key={option} type="button" className={gender === option ? 'selected' : ''} aria-pressed={gender === option} onClick={() => setGender(option)}>{option}</button>
              ))}
            </div>
          </fieldset>

          <label className="kids-filter-group select-filter">
            <span>Clothing type</span>
            <select value={type} onChange={(event) => setType(event.target.value)}>
              <option>All types</option>
              {categories.map((categoryName) => <option key={categoryName}>{categoryName}</option>)}
            </select>
          </label>

          <label className="kids-filter-group select-filter">
            <span>Size</span>
            <select value={size} onChange={(event) => setSize(event.target.value)}>
              <option>All sizes</option>
              {sizes.map((itemSize) => <option key={itemSize}>{itemSize}</option>)}
            </select>
          </label>
        </div>

        <div className="filter-row detail-filters">
          <fieldset className="kids-filter-group color-filter">
            <legend>Pick a colour</legend>
            <div className="color-options">
              {colors.map((itemColor) => (
                <button
                  key={itemColor}
                  type="button"
                  className={color === itemColor ? 'selected' : ''}
                  style={{ '--swatch': getColorValue(itemColor) }}
                  aria-label={itemColor}
                  aria-pressed={color === itemColor}
                  title={itemColor}
                  onClick={() => setColor((current) => current === itemColor ? '' : itemColor)}
                ><span /></button>
              ))}
              {colors.length === 0 && <span className="filter-hint">Colours will appear here</span>}
              {color && <button className="clear-color" type="button" onClick={() => setColor('')}>Any colour</button>}
            </div>
          </fieldset>

          <fieldset className="kids-filter-group price-filter">
            <legend>Price</legend>
            <div className="filter-options price-options">
              {PRICE_FILTERS.map((option) => (
                <button key={option.value} type="button" className={price === option.value ? 'selected' : ''} aria-pressed={price === option.value} onClick={() => setPrice(option.value)}>{option.label}</button>
              ))}
            </div>
          </fieldset>
        </div>
      </section>

      <section className="kids-results" aria-live="polite">
        <div className="results-heading">
          <div>
            <p className="kids-kicker">Ready, set, style!</p>
            <h2>{showFavorites ? 'Your happy picks' : 'Find a new favourite'}</h2>
          </div>
          <div className="result-tools">
            <span className="result-count">{filteredItems.length} {filteredItems.length === 1 ? 'look' : 'looks'}</span>
            <button type="button" className="reset-filters" onClick={resetFilters}><RotateCcw size={15} /> Reset</button>
          </div>
        </div>

        {loading ? (
          <p className="catalogue-message" role="status">Finding the cutest looks...</p>
        ) : filteredItems.length === 0 ? (
          <div className="empty-results">
            <span aria-hidden="true">🧸</span>
            <h3>{linkedInventoryIds ? 'No looks match this link' : 'No looks match those filters'}</h3>
            <p>{linkedInventoryIds ? 'Open the full exhibition collection to see every listed style.' : 'Try a different size, colour, or price.'}</p>
            {linkedInventoryIds
              ? <a href="/star-kidswear/exhibition">Show all exhibition products</a>
              : <button type="button" onClick={resetFilters}>Show all listed styles</button>}
          </div>
        ) : (
          <div className="kids-product-grid">
            {filteredItems.map((item, index) => {
              const isFavorite = favorites.includes(item.id);
              const inStock = Number(item.stock) > 0;
              return (
                <article className="kids-product" key={item.id} style={{ '--card-order': index }}>
                  <div className="product-photo">
                    <ProductImage src={item.imageUrl} alt={`${item.name} ${item.color || ''} kidswear`} className="kids-product-image" />
                    <button
                      className={`heart-button${isFavorite ? ' is-favorite' : ''}`}
                      type="button"
                      aria-label={`${isFavorite ? 'Remove' : 'Add'} ${item.name} ${isFavorite ? 'from' : 'to'} my picks`}
                      aria-pressed={isFavorite}
                      onClick={() => toggleFavorite(item.id)}
                    ><Heart size={21} fill={isFavorite ? 'currentColor' : 'none'} /></button>
                    <span className={`stock-sticker${inStock ? '' : ' sold-out'}`}>{inStock ? 'Ready to try!' : 'All gone'}</span>
                  </div>
                  <div className="product-details">
                    <p className="product-type">{item.category || 'Kidswear'} <span>{getGender(item)}</span></p>
                    <h3>{item.name}</h3>
                    <p className="product-variation">{item.color || 'Lovely colour'} <span aria-hidden="true">·</span> Size {item.size || 'See in store'}</p>
                    <p className="product-price">₹{item.price}</p>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <footer className="kids-footer">
        <p>See something you love? Bring your grown-up to the exhibition on <strong>15 November</strong> to try it on!</p>
        <span>Made for little smiles <span aria-hidden="true">♥</span></span>
      </footer>
    </main>
  );
}