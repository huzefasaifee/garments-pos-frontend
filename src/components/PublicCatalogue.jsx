import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ChevronDown,
  Heart,
  Home,
  MapPin,
  Package,
  Search,
  ShoppingBag,
  Shirt,
  User,
  X,
} from 'lucide-react';
import QRCode from 'qrcode';
import { API_BASE } from '../config';
import { ProductImage } from './ProductImage';

const STORE_NAME = 'Star Apparels';
const STORE_TAGLINE = 'Makes you shine';
const STORE_PHONE = '9945715152';
const STORE_ADDRESS = 'Shop No. 5, Metro Greens, Tilekar Nagar, Kondhwa BK, Pune - 411048';

const AGE_BANDS = [
  { label: '0–6', subtitle: 'Months', value: '0-6' },
  { label: '6–24', subtitle: 'Months', value: '6-24' },
  { label: '2–4', subtitle: 'Years', value: '2-4' },
  { label: '4–6', subtitle: 'Years', value: '4-6' },
  { label: '6–14', subtitle: 'Years', value: '6-14' },
];

function getGender(item) {
  const suppliedGender = String(item.gender || item.audience || item.section || '').toLowerCase();
  if (/\b(girl|girls|female)\b/.test(suppliedGender)) return 'Girls';
  if (/\b(boy|boys|male)\b/.test(suppliedGender)) return 'Boys';

  const text = `${item.name || ''} ${item.category || ''} ${item.brand || ''}`.toLowerCase();
  if (/\bgirls?\b|\bfemale\b/.test(text)) return 'Girls';
  if (/\bboys?\b|\bmale\b/.test(text)) return 'Boys';
  return 'Unisex';
}

function getAgeBand(item) {
  const suppliedAge = String(item.ageBand || item.ageGroup || item.ageRange || '').toLowerCase();
  if (/\b0[-– ]?6\b|\bnewborn\b|\binfant\b/.test(suppliedAge)) return '0-6';
  if (/6[-– ]?24|6 months|1 year|2 year/.test(suppliedAge)) return '6-24';
  if (/\b2[-– ]?4\b/.test(suppliedAge)) return '2-4';
  if (/\b4[-– ]?6\b/.test(suppliedAge)) return '4-6';
  if (/\b6[-– ]?14\b/.test(suppliedAge)) return '6-14';

  const size = String(item.size || '').trim().toLowerCase();
  if (/^(0|1|newborn|nb|0-6m)$/.test(size)) return '0-6';
  if (/^(2|3|6-24m)$/.test(size) || /^\d{1,2}m$/.test(size) && Number.parseInt(size, 10) <= 24) return '6-24';
  if (/^(2y|2-4y|18|20|22|24)$/.test(size)) return '2-4';
  if (/^(4y|4-6y|26|28|30)$/.test(size)) return '4-6';
  if (/^\d{1,2}y$/.test(size) || /^\d{2}$/.test(size)) {
    const number = Number.parseInt(size, 10);
    if (number >= 6 && number <= 14) return '6-14';
  }
  return '';
}

export function PublicCatalogue() {
  const [inventory, setInventory] = useState([]);
  const [categories, setCategories] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [category, setCategory] = useState('All categories');
  const [size, setSize] = useState('All sizes');
  const [gender, setGender] = useState('All');
  const [ageBand, setAgeBand] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [catalogueQrCode, setCatalogueQrCode] = useState('');

  useEffect(() => {
    const loadCatalogue = async () => {
      try {
        const [productsResponse, categoriesResponse] = await Promise.all([
          fetch(`${API_BASE}/products`),
          fetch(`${API_BASE}/categories`),
        ]);

        if (!productsResponse.ok) throw new Error('Unable to load the catalogue');

        const products = await productsResponse.json();
        const categoryList = categoriesResponse.ok ? await categoriesResponse.json() : [];
        setInventory(products);
        setCategories(categoryList);
      } catch (err) {
        setError(err.message || 'Unable to load the catalogue');
      } finally {
        setLoading(false);
      }
    };

    loadCatalogue();
  }, []);

  useEffect(() => {
    QRCode.toDataURL(`${window.location.origin}/star-kidswear/catalogue`, {
      width: 180,
      margin: 2,
      color: { dark: '#172f68', light: '#ffffff' },
    })
      .then(setCatalogueQrCode)
      .catch(() => setCatalogueQrCode(''));
  }, []);

  const sizes = useMemo(
    () => [...new Set(inventory.map((item) => String(item.size || '')).filter(Boolean))].sort(),
    [inventory]
  );

  const filteredItems = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    return inventory.filter((item) => {
      const searchable = `${item.name || ''} ${item.brand || ''} ${item.color || ''} ${item.category || ''}`.toLowerCase();
      const itemGender = getGender(item);
      return (
        (!term || searchable.includes(term)) &&
        (category === 'All categories' || item.category === category) &&
        (size === 'All sizes' || String(item.size) === size) &&
        (gender === 'All' || itemGender === gender) &&
        (ageBand === 'All' || getAgeBand(item) === ageBand)
      );
    });
  }, [ageBand, category, gender, inventory, searchTerm, size]);

  const categoryItems = useMemo(() => {
    const source = categories.length > 0
      ? categories
      : [...new Set(inventory.map((item) => item.category).filter(Boolean))];
    return source.slice(0, 10);
  }, [categories, inventory]);

  const clearFilters = () => {
    setSearchTerm('');
    setCategory('All categories');
    setSize('All sizes');
    setGender('All');
    setAgeBand('All');
  };

  return (
    <main className="min-h-screen bg-[#f7f8fa] pb-24 text-[#172f68]">
      <header className="sticky top-0 z-30 border-b border-[#edf0f4] bg-white/95 backdrop-blur">
        <div className="mx-auto max-w-6xl px-4 pt-3">
          <div className="flex items-center justify-between gap-3">
            <Link to="/star-kidswear/catalogue" className="flex items-center gap-2" aria-label={`${STORE_NAME} catalogue home`}>
              <img src="/assets/branding/star-logo.jpg" alt="" className="h-10 w-10 rounded-full object-cover" />
              <div>
                <p className="text-sm font-black uppercase tracking-[0.08em]">{STORE_NAME}</p>
                <p className="text-[11px] font-bold text-[#c66b08]">{STORE_TAGLINE}</p>
              </div>
            </Link>
            <div className="flex items-center">
              <button type="button" className="relative rounded-full p-2 text-[#26334d]" aria-label="Wishlist">
                <Heart size={22} />
              </button>
              <button type="button" className="relative rounded-full p-2 text-[#26334d]" aria-label="Shopping bag">
                <ShoppingBag size={22} />
                {inventory.length > 0 && (
                  <span className="absolute right-0 top-0 grid h-5 w-5 place-items-center rounded-full bg-[#e53935] text-[10px] font-bold text-white">
                    {inventory.length > 99 ? '99+' : inventory.length}
                  </span>
                )}
              </button>
              <Link to="/login" className="rounded-full p-2 text-[#26334d]" aria-label="Staff sign in">
                <User size={22} />
              </Link>
            </div>
          </div>

          <div className="mt-3 flex items-center gap-2 border-t border-[#edf0f4] pt-3">
            <button
              type="button"
              className="flex shrink-0 items-center gap-1 text-sm font-bold text-[#26334d]"
              onClick={() => document.getElementById('shop-for-heading')?.scrollIntoView({ behavior: 'smooth' })}
            >
              {gender === 'All' ? 'Shop for' : gender} <ChevronDown size={15} />
            </button>
            <button
              type="button"
              className="ml-auto flex shrink-0 items-center gap-1 text-sm font-semibold text-[#26334d]"
              onClick={() => document.getElementById('store-details')?.scrollIntoView({ behavior: 'smooth' })}
            >
              <MapPin size={16} className="text-[#e53935]" />
              Pune
            </button>
          </div>

          <div className="relative my-3">
            <Search className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#8a94a6]" size={20} />
            <input
              type="search"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Search clothes, brands..."
              className="h-12 w-full rounded-full border border-[#dde2ea] bg-[#f7f8fa] pl-11 pr-12 text-base outline-none focus:border-[#403092] focus:ring-2 focus:ring-[#e8e4f7]"
            />
            {searchTerm && (
              <button type="button" onClick={() => setSearchTerm('')} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-[#7c879a]" aria-label="Clear search">
                <X size={18} />
              </button>
            )}
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-6xl">
        {error && (
          <div role="alert" className="mx-4 mt-4 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            <AlertCircle size={18} />
            {error}
          </div>
        )}

        <section className="border-b border-[#edf0f4] bg-white py-5" aria-labelledby="shop-for-heading">
          <div className="mb-3 flex items-center justify-between px-4">
            <h2 id="shop-for-heading" className="text-lg font-extrabold text-[#203e82]">Shop for</h2>
            {gender !== 'All' && (
              <button type="button" onClick={() => setGender('All')} className="text-sm font-bold text-[#c66b08]">Show all</button>
            )}
          </div>
          <div className="grid grid-cols-2 gap-3 px-4">
            {[
              { label: 'Girl fashion', value: 'Girls', accent: 'bg-[#f7e7ef]', text: 'text-[#a52a68]' },
              { label: 'Boy fashion', value: 'Boys', accent: 'bg-[#e7f1f6]', text: 'text-[#1d6482]' },
            ].map((option) => {
              const count = inventory.filter((item) => getGender(item) === option.value).length;
              const active = gender === option.value;
              return (
                <button
                  type="button"
                  key={option.value}
                  onClick={() => setGender(active ? 'All' : option.value)}
                  className={`flex min-h-20 items-center justify-between rounded-2xl border px-4 text-left ${option.accent} ${active ? 'border-[#403092] ring-2 ring-[#ddd7f4]' : 'border-transparent'}`}
                >
                  <span>
                    <span className={`block text-base font-black ${option.text}`}>{option.label}</span>
                    <span className="mt-1 block text-xs font-semibold text-[#7b8495]">{count} styles</span>
                  </span>
                  <Shirt size={38} strokeWidth={1.35} className={option.text} />
                </button>
              );
            })}
          </div>

          <div className="mt-5 px-4">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-base font-extrabold text-[#203e82]">Shop by age</h3>
              {ageBand !== 'All' && (
                <button type="button" onClick={() => setAgeBand('All')} className="text-sm font-bold text-[#c66b08]">Clear age</button>
              )}
            </div>
            <div className="flex gap-2 overflow-x-auto pb-1">
              {AGE_BANDS.map((band) => {
                const active = ageBand === band.value;
                return (
                  <button
                    type="button"
                    key={band.value}
                    onClick={() => setAgeBand(active ? 'All' : band.value)}
                    className={`min-w-[92px] rounded-2xl border px-3 py-3 text-center transition ${active ? 'border-[#403092] bg-[#403092] text-white ring-2 ring-[#ddd7f4]' : 'border-[#dde2ea] bg-[#f7f8fa] text-[#26334d]'}`}
                  >
                    <span className="block text-lg font-black">{band.label}</span>
                    <span className={`mt-0.5 block text-xs font-bold ${active ? 'text-white' : 'text-[#c66b08]'}`}>{band.subtitle}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        <section className="border-b border-[#edf0f4] bg-white py-5" aria-labelledby="shop-category-heading">
          <div className="mb-3 flex items-center justify-between px-4">
            <h2 id="shop-category-heading" className="text-lg font-extrabold text-[#203e82]">Shop by category</h2>
            <button type="button" onClick={clearFilters} className="text-sm font-bold text-[#c66b08]">View all</button>
          </div>
          <div className="flex gap-3 overflow-x-auto px-4 pb-1">
            {categoryItems.map((item) => {
              const representative = inventory.find((product) => product.category === item);
              const active = category === item;
              return (
                <button
                  type="button"
                  key={item}
                  onClick={() => setCategory(active ? 'All categories' : item)}
                  className={`min-w-[112px] overflow-hidden rounded-2xl border bg-white text-left transition ${active ? 'border-[#403092] ring-2 ring-[#ddd7f4]' : 'border-[#e2e5eb]'}`}
                >
                  <div className="h-24 w-full overflow-hidden bg-[#edf6fa]">
                    {representative?.imageUrl ? (
                      <ProductImage src={representative.imageUrl} alt="" className="h-24 w-full" />
                    ) : (
                      <div className="flex h-24 items-center justify-center text-[#403092]"><Shirt size={46} strokeWidth={1.3} /></div>
                    )}
                  </div>
                  <div className="border-t border-[#edf0f4] px-2 py-2.5 text-center">
                    <span className="block truncate text-sm font-bold text-[#26334d]">{item}</span>
                    <span className="mt-0.5 block text-xs text-[#c66b08]">Shop now</span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        <section className="bg-[#f7f8fa] px-4 py-6" aria-labelledby="styles-heading">
          <div className="mb-4 flex items-end justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#c66b08]">Explore</p>
              <h2 id="styles-heading" className="mt-1 text-xl font-extrabold text-[#203e82]">
                {[
                  gender === 'All' ? '' : gender,
                  ageBand === 'All' ? '' : AGE_BANDS.find((band) => band.value === ageBand)?.label + ' ' + AGE_BANDS.find((band) => band.value === ageBand)?.subtitle,
                  category === 'All categories' ? 'Popular styles' : category,
                ].filter(Boolean).join(' · ')}
              </h2>
            </div>
            <label className="shrink-0">
              <span className="sr-only">Filter by size</span>
              <select value={size} onChange={(event) => setSize(event.target.value)} className="h-10 rounded-full border border-[#dde2ea] bg-white px-3 text-sm font-semibold text-[#26334d] outline-none">
                <option>All sizes</option>
                {sizes.map((item) => <option key={item}>{item}</option>)}
              </select>
            </label>
          </div>

          {loading ? (
            <div className="py-16 text-center text-[#526789]">Loading the latest styles...</div>
          ) : filteredItems.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#ccd4df] bg-white px-6 py-14 text-center">
              <Package className="mx-auto text-[#6c7896]" size={32} />
              <h3 className="mt-3 font-bold">No styles found</h3>
              <p className="mt-1 text-sm text-[#526789]">Try another category or size.</p>
              <button type="button" onClick={clearFilters} className="mt-5 rounded-full bg-[#403092] px-5 py-2.5 text-sm font-bold text-white">Clear filters</button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
              {filteredItems.map((item) => {
                const inStock = Number(item.stock) > 0;
                return (
                  <article key={item.id} className="overflow-hidden rounded-2xl border border-[#e4e7ec] bg-white">
                    <div className="relative">
                      <ProductImage src={item.imageUrl} alt={`${item.name} ${item.color || ''}`} className="h-44 w-full sm:h-52" />
                      {!inStock && (
                        <span className="absolute left-2 top-2 rounded-full bg-[#26334d] px-2.5 py-1 text-[10px] font-bold text-white">SOLD OUT</span>
                      )}
                    </div>
                    <div className="p-3">
                      <p className="truncate text-[11px] font-bold uppercase tracking-wide text-[#7b8495]">{item.brand || item.category || 'Kidswear'}</p>
                      <h3 className="mt-1 line-clamp-2 min-h-10 text-sm font-semibold leading-5 text-[#26334d]">{item.name}</h3>
                      <p className="mt-1 text-xs text-[#7b8495]">{item.color || 'Assorted'} · Size {item.size}</p>
                      <p className="mt-2 text-lg font-black text-[#172f68]">₹{item.price}</p>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <section id="store-details" className="mx-4 mb-8 rounded-2xl bg-[#172f68] p-5 text-white" aria-labelledby="visit-us-heading">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#f3bd72]">Visit our store</p>
          <h2 id="visit-us-heading" className="mt-2 text-xl font-extrabold">{STORE_NAME}</h2>
          <p className="mt-2 text-sm leading-6 text-[#dfe8f5]">{STORE_ADDRESS}</p>
          <a href={`tel:${STORE_PHONE}`} className="mt-4 inline-flex rounded-full bg-white px-4 py-2 text-sm font-bold text-[#172f68]">Call {STORE_PHONE}</a>
          {catalogueQrCode && (
            <div className="mt-5 flex items-center gap-3 border-t border-white/15 pt-4">
              <img src={catalogueQrCode} alt="QR code to open the catalogue" className="h-20 w-20 rounded-lg bg-white p-1.5" />
              <p className="max-w-[180px] text-sm font-semibold">Scan to open this catalogue on your phone.</p>
            </div>
          )}
        </section>
      </div>

      <nav className="fixed bottom-0 left-0 right-0 z-40 border-t border-[#e6e9ef] bg-white" aria-label="Main navigation">
        <div className="mx-auto grid h-16 max-w-xl grid-cols-4">
          <button type="button" className="flex flex-col items-center justify-center gap-1 text-[#e53935]" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
            <Home size={21} fill="currentColor" />
            <span className="text-[11px] font-bold">Shopping</span>
          </button>
          <button type="button" className="flex flex-col items-center justify-center gap-1 text-[#26334d]" onClick={() => document.getElementById('shop-category-heading')?.scrollIntoView({ behavior: 'smooth' })}>
            <Shirt size={22} />
            <span className="text-[11px] font-bold">Categories</span>
          </button>
          <button type="button" className="flex flex-col items-center justify-center gap-1 text-[#26334d]" aria-label="Wishlist">
            <Heart size={22} />
            <span className="text-[11px] font-bold">Wishlist</span>
          </button>
          <Link to="/login" className="flex flex-col items-center justify-center gap-1 text-[#26334d]">
            <User size={22} />
            <span className="text-[11px] font-bold">Account</span>
          </Link>
        </div>
      </nav>
    </main>
  );
}
