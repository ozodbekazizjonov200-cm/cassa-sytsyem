import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { formatCurrency } from '../data/initialData';
import {
  Plus, Edit2, Trash2, X, ArrowLeft, Search, Tag, Package,
  AlertTriangle, Check, Layers, Percent, MoreVertical, Eye
} from 'lucide-react';

const THEME_PRESETS = [
  { id: 'teal', name: 'Zumrad (Teal)', bg: 'bg-teal-50', text: 'text-teal-700', border: 'border-teal-200', bar: 'bg-teal-500' },
  { id: 'amber', name: 'Oltin (Amber)', bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200', bar: 'bg-amber-500' },
  { id: 'blue', name: 'Moviy (Blue)', bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200', bar: 'bg-blue-500' },
  { id: 'purple', name: 'Binafsha (Purple)', bg: 'bg-purple-50', text: 'text-purple-700', border: 'border-purple-200', bar: 'bg-purple-500' },
  { id: 'rose', name: 'Qizil (Rose)', bg: 'bg-rose-50', text: 'text-rose-700', border: 'border-rose-200', bar: 'bg-rose-500' },
  { id: 'emerald', name: 'Yashil (Emerald)', bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200', bar: 'bg-emerald-500' },
];

function getTheme(colorId) {
  return THEME_PRESETS.find(t => t.id === colorId) || THEME_PRESETS[0];
}

/* Modern Category Add/Edit Modal - Clean & Professional (No toy icons/colors) */
function ModernCategoryModal({ category, onSave, onClose, t }) {
  const [name, setName] = useState(category?.name || '');
  const [description, setDescription] = useState(category?.description || '');
  const [color, setColor] = useState(category?.color || 'teal');
  const [isActive, setIsActive] = useState(category?.isActive !== false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    onSave({
      name: name.trim(),
      description: description.trim(),
      color,
      isActive,
      icon: 'UtensilsCrossed'
    });
  };

  const activeTheme = getTheme(color);

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md animate-fadeIn overflow-hidden">
        {/* Header with theme preview accent */}
        <div className={`h-2.5 w-full ${activeTheme.bar}`} />
        <div className="p-5 border-b border-gray-100 flex items-center justify-between">
          <div>
            <h3 className="font-bold text-gray-800 text-lg">
              {category ? t('edit') : t('addCategory')}
            </h3>
            <p className="text-xs text-gray-500 mt-0.5">
              {category ? 'Kategoriya ma\'lumotlarini yangilash' : 'Yangi mahsulot toifasi yaratish'}
            </p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 p-1.5 rounded-lg hover:bg-gray-100 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1.5">
              {t('categoryName')} *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={e => setName(e.target.value)}
              className="input-field"
              placeholder="Masalan: Sho'rvalar, Ichimliklar, Salatlar..."
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1.5">
              {t('description')} (ixtiyoriy)
            </label>
            <textarea
              value={description}
              onChange={e => setDescription(e.target.value)}
              className="input-field resize-none"
              rows={2}
              placeholder="Kategoriya haqida qisqacha ma'lumot..."
            />
          </div>

          {/* Modern Theme Presets */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-2">
              {t('themeStyle')}
            </label>
            <div className="grid grid-cols-3 gap-2">
              {THEME_PRESETS.map(preset => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => setColor(preset.id)}
                  className={`p-2 rounded-xl border text-left transition-all duration-150 flex items-center gap-2 ${
                    color === preset.id
                      ? `${preset.border} ${preset.bg} ring-2 ring-teal-500 shadow-sm font-semibold`
                      : 'border-gray-200 hover:border-gray-300 bg-white'
                  }`}
                >
                  <div className={`w-3.5 h-3.5 rounded-full ${preset.bar} flex-shrink-0`} />
                  <span className="text-xs text-gray-700 truncate">{preset.name.split(' ')[0]}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Status Toggle */}
          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl border border-gray-100">
            <div>
              <p className="text-xs font-semibold text-gray-700">{t('status')}</p>
              <p className="text-xs text-gray-400">Kassada ko'rinish holati</p>
            </div>
            <button
              type="button"
              onClick={() => setIsActive(!isActive)}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                isActive ? 'bg-green-100 text-green-700' : 'bg-gray-200 text-gray-600'
              }`}
            >
              {isActive ? t('active') : t('inactive')}
            </button>
          </div>

          <div className="flex gap-3 pt-2">
            <button type="submit" className="btn-primary flex-1 py-2.5">
              {category ? t('saveChanges') : t('addCategory')}
            </button>
            <button type="button" onClick={onClose} className="btn-secondary px-5">
              {t('cancel')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* Category Product Modal (Add/Edit Product directly in Category) */
function CategoryProductModal({ product, category, onSave, onClose, t, tCat }) {
  const [form, setForm] = useState({
    name: product?.name || '',
    price: product?.price || '',
    purchasePrice: product?.purchasePrice || '',
    stock: product?.stock !== undefined ? product?.stock : 50,
    discount: product?.discount || 0,
    image: product?.image || '',
    barcode: product?.barcode || '',
    description: product?.description || '',
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    onSave({
      ...form,
      category: category.id,
      categoryName: category.name,
      price: Number(form.price) || 0,
      purchasePrice: Number(form.purchasePrice) || 0,
      stock: Number(form.stock) || 0,
      discount: Math.min(100, Math.max(0, Number(form.discount) || 0)),
    });
  };

  const finalPrice = form.price
    ? Math.round(Number(form.price) * (1 - (Number(form.discount) || 0) / 100))
    : 0;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg animate-fadeIn max-h-[90vh] overflow-y-auto">
        <div className="p-5 border-b border-gray-100 flex items-center justify-between">
          <div>
            <h3 className="font-bold text-gray-800 text-lg">
              {product ? t('editProduct') : t('addCategoryProduct')}
            </h3>
            <p className="text-xs text-teal-600 font-medium mt-0.5">
              Kategoriya: {tCat(category)}
            </p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 p-1.5 rounded-lg hover:bg-gray-100">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">{t('productName')} *</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
              className="input-field"
              placeholder="Masalan: Tovuqli sho'rva, Lag'mon, Choy..."
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">{t('sellingPrice')} (so'm) *</label>
              <input
                type="number"
                min="0"
                required
                value={form.price}
                onChange={e => setForm(f => ({ ...f, price: e.target.value }))}
                className="input-field font-semibold text-teal-600"
                placeholder="0"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">{t('purchasePrice')} (so'm)</label>
              <input
                type="number"
                min="0"
                value={form.purchasePrice}
                onChange={e => setForm(f => ({ ...f, purchasePrice: e.target.value }))}
                className="input-field"
                placeholder="0"
              />
            </div>
          </div>

          {/* Discount & Stock */}
          <div className="grid grid-cols-2 gap-3 p-3 bg-teal-50/50 rounded-xl border border-teal-100">
            <div>
              <label className="block text-xs font-semibold text-teal-800 mb-1 flex items-center gap-1">
                <Percent className="w-3.5 h-3.5 text-teal-600" />
                {t('discountPercent')}
              </label>
              <input
                type="number"
                min="0"
                max="100"
                value={form.discount}
                onChange={e => setForm(f => ({ ...f, discount: e.target.value }))}
                className="input-field bg-white"
                placeholder="0"
              />
              {Number(form.discount) > 0 && Number(form.price) > 0 && (
                <p className="text-[11px] text-teal-700 font-semibold mt-1">
                  Chegirma bilan: {formatCurrency(finalPrice)}
                </p>
              )}
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1 flex items-center gap-1">
                <Package className="w-3.5 h-3.5 text-gray-500" />
                {t('stock')} *
              </label>
              <input
                type="number"
                min="0"
                required
                value={form.stock}
                onChange={e => setForm(f => ({ ...f, stock: e.target.value }))}
                className="input-field bg-white"
                placeholder="0"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1.5">Mahsulot rasmi</label>
            <div className="flex items-center gap-3">
              {form.image ? (
                <img
                  src={form.image}
                  alt="preview"
                  className="w-16 h-16 rounded-xl object-cover border border-gray-200 flex-shrink-0"
                  onError={e => { e.target.style.display = 'none'; }}
                />
              ) : (
                <div className="w-16 h-16 rounded-xl bg-gray-100 border border-dashed border-gray-300 flex items-center justify-center text-gray-400 text-xs flex-shrink-0">
                  Rasm
                </div>
              )}
              <label className="flex-1 cursor-pointer flex items-center justify-center gap-2 py-3 px-4 rounded-xl border-2 border-dashed border-teal-300 bg-teal-50/50 hover:bg-teal-50 text-teal-700 font-bold text-xs transition-colors">
                <span>Kompyuterdan rasm yuklash</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={e => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const reader = new FileReader();
                    reader.onload = () => setForm(f => ({ ...f, image: reader.result }));
                    reader.readAsDataURL(file);
                  }}
                />
              </label>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">{t('barcode')}</label>
              <input
                type="text"
                value={form.barcode}
                onChange={e => setForm(f => ({ ...f, barcode: e.target.value }))}
                className="input-field"
                placeholder="1001001"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">{t('description')}</label>
              <input
                type="text"
                value={form.description}
                onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                className="input-field"
                placeholder="Taom tavsifi..."
              />
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button type="submit" className="btn-primary flex-1 py-2.5">
              {product ? t('saveChanges') : t('addCategoryProduct')}
            </button>
            <button type="button" onClick={onClose} className="btn-secondary px-5">
              {t('cancel')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* Quick Batch Discount Modal for Category */
function CategoryDiscountModal({ category, onApplyDiscount, onClose, t, tCat }) {
  const [discountPercent, setDiscountPercent] = useState(10);

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm animate-fadeIn p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-teal-100 flex items-center justify-center text-teal-600">
              <Percent className="w-4 h-4" />
            </div>
            <h3 className="font-bold text-gray-800">{t('setDiscount')}</h3>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-xs text-gray-500 mb-4">
          <strong className="text-gray-800">{tCat(category)}</strong> kategoriyasidagi barcha mahsulotlarga chegirma belgilash:
        </p>

        <div className="mb-5">
          <label className="block text-xs font-semibold text-gray-700 mb-2">{t('discountPercent')}</label>
          <div className="flex items-center gap-2">
            {[0, 5, 10, 15, 20, 25].map(p => (
              <button
                key={p}
                type="button"
                onClick={() => setDiscountPercent(p)}
                className={`flex-1 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                  discountPercent === p
                    ? 'bg-teal-500 text-white border-teal-500 shadow-sm'
                    : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                }`}
              >
                {p === 0 ? "0%" : `${p}%`}
              </button>
            ))}
          </div>
          <input
            type="number"
            min="0"
            max="100"
            value={discountPercent}
            onChange={e => setDiscountPercent(Math.min(100, Math.max(0, Number(e.target.value))))}
            className="input-field mt-3 text-center text-base font-bold text-teal-600"
            placeholder="0"
          />
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => { onApplyDiscount(category.id, discountPercent); onClose(); }}
            className="btn-primary flex-1 py-2"
          >
            {t('confirm')}
          </button>
          <button onClick={onClose} className="btn-secondary px-4">
            {t('cancel')}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function CategoriesPage() {
  const {
    categories, addCategory, updateCategory, deleteCategory,
    products, addProduct, updateProduct, deleteProduct,
    t, tCat, tProd, showNotification
  } = useApp();

  const [selectedCategory, setSelectedCategory] = useState(null);
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [editCategory, setEditCategory] = useState(null);

  const [showProductModal, setShowProductModal] = useState(false);
  const [editProduct, setEditProduct] = useState(null);
  const [showDiscountModal, setShowDiscountModal] = useState(false);
  const [searchInCat, setSearchInCat] = useState('');

  // Exclude "All Menu" virtual category
  const displayCats = categories.filter(c => c.id !== 'cat-1');

  // Filter products for the selected category
  const categoryProducts = useMemo(() => {
    if (!selectedCategory) return [];
    return products.filter(p => p.category === selectedCategory.id);
  }, [products, selectedCategory]);

  const filteredCatProducts = useMemo(() => {
    const query = searchInCat.trim().toLowerCase();
    if (!query) return categoryProducts;
    return categoryProducts.filter(p => {
      const transName = tProd(p.name).toLowerCase();
      const origName = p.name.toLowerCase();
      const barcode = p.barcode ? p.barcode.toLowerCase() : '';
      const code = p.code ? p.code.toLowerCase() : '';
      return transName.includes(query) || origName.includes(query) || barcode.includes(query) || code.includes(query);
    });
  }, [categoryProducts, searchInCat, tProd]);

  const handleSaveCategory = (data) => {
    if (editCategory) {
      updateCategory(editCategory.id, data);
      if (selectedCategory && selectedCategory.id === editCategory.id) {
        setSelectedCategory({ ...selectedCategory, ...data });
      }
    } else {
      addCategory(data);
    }
    setShowCategoryModal(false);
    setEditCategory(null);
  };

  const handleSaveProduct = (data) => {
    if (editProduct) {
      updateProduct(editProduct.id, data);
    } else {
      addProduct(data);
    }
    setShowProductModal(false);
    setEditProduct(null);
  };

  const handleBatchDiscount = (categoryId, discountPercent) => {
    products.forEach(p => {
      if (p.category === categoryId) {
        updateProduct(p.id, { discount: discountPercent });
      }
    });
    showNotification(`${tCat(selectedCategory)} uchun ${discountPercent}% chegirma belgilandi!`);
  };

  /* =========================================================================
     VIEW 2: Inside a Category (Shows ALL soups / drinks / dishes in category)
     ========================================================================= */
  if (selectedCategory) {
    const theme = getTheme(selectedCategory.color);
    const avgPrice = categoryProducts.length
      ? Math.round(categoryProducts.reduce((s, p) => s + p.price, 0) / categoryProducts.length)
      : 0;
    const totalStock = categoryProducts.reduce((s, p) => s + p.stock, 0);

    return (
      <div className="h-full overflow-y-auto p-6 pb-28 space-y-5 animate-fadeIn">
        {/* Navigation & Header */}
        <div className="bg-white rounded-2xl p-5 shadow-card border border-gray-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => { setSelectedCategory(null); setSearchInCat(''); }}
              className="p-2.5 rounded-xl bg-gray-100 hover:bg-teal-50 hover:text-teal-600 transition-colors flex items-center justify-center flex-shrink-0"
              title={t('backToCategories')}
            >
              <ArrowLeft className="w-5 h-5 text-gray-700 hover:text-teal-600" />
            </button>
            <div>
              <div className="flex items-center gap-2">
                <div className={`w-3 h-3 rounded-full ${theme.bar}`} />
                <h2 className="text-xl font-bold text-gray-900">{tCat(selectedCategory)}</h2>
                <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${theme.bg} ${theme.text}`}>
                  {categoryProducts.length} {t('items')}
                </span>
              </div>
              <p className="text-xs text-gray-500 mt-1">
                {t('avgPrice')}: <span className="font-semibold text-gray-700">{formatCurrency(avgPrice)}</span> • {t('totalCategoryStock')}: <span className="font-semibold text-gray-700">{totalStock} ta</span>
              </p>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => setShowDiscountModal(true)}
              className="btn-secondary flex items-center gap-1.5 text-xs py-2 px-3 hover:border-teal-300"
            >
              <Percent className="w-3.5 h-3.5 text-teal-600" />
              <span>{t('setDiscount')}</span>
            </button>
            <button
              onClick={() => { setEditProduct(null); setShowProductModal(true); }}
              className="btn-primary flex items-center gap-1.5 text-xs py-2 px-3.5 shadow-sm"
            >
              <Plus className="w-4 h-4" />
              <span>{t('addCategoryProduct')}</span>
            </button>
          </div>
        </div>

        {/* Search within category */}
        <div className="flex items-center justify-between gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder={`${tCat(selectedCategory)} ichidan qidirish...`}
              value={searchInCat}
              onChange={e => setSearchInCat(e.target.value)}
              className="input-field pl-9 bg-white"
            />
          </div>
          <span className="text-xs text-gray-400 font-medium">
            {filteredCatProducts.length} ta mahsulot ko'rsatilmoqda
          </span>
        </div>

        {/* Products Grid in Category */}
        {filteredCatProducts.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center shadow-card border border-gray-100">
            <div className="w-14 h-14 bg-teal-50 text-teal-600 rounded-2xl flex items-center justify-center mx-auto mb-3">
              <Package className="w-7 h-7 opacity-60" />
            </div>
            <h4 className="text-base font-bold text-gray-800">{t('noProductsInCat')}</h4>
            <p className="text-xs text-gray-500 mt-1 max-w-sm mx-auto">
              Shu toifaga yangi mahsulot qo'shing va u darhol kassada va hisobotlarda paydo bo'ladi.
            </p>
            <button
              onClick={() => { setEditProduct(null); setShowProductModal(true); }}
              className="btn-primary mt-4 inline-flex items-center gap-1.5 text-xs py-2 px-4"
            >
              <Plus className="w-4 h-4" /> {t('addCategoryProduct')}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredCatProducts.map(p => {
              const hasDiscount = p.discount > 0;
              const discountedPrice = hasDiscount
                ? Math.round(p.price * (1 - p.discount / 100))
                : p.price;

              return (
                <div
                  key={p.id}
                  className="bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-card hover:shadow-card-hover transition-all duration-200 flex flex-col group"
                >
                  {/* Product Image & Badges */}
                  <div className="relative h-40 bg-gray-100 overflow-hidden">
                    <img
                      src={p.image}
                      alt={p.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      onError={e => { e.target.src = 'https://via.placeholder.com/300x200?text=No+Image'; }}
                    />

                    {/* Small 4-digit code badge on top */}
                    <span className="absolute top-2.5 left-2.5 bg-gray-950/80 backdrop-blur-sm text-white font-mono text-[10px] font-black px-2 py-0.5 rounded-lg shadow-sm border border-white/20">
                      {p.code || '1001'}
                    </span>

                    {hasDiscount && (
                      <span className="absolute top-2.5 right-2.5 bg-rose-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-lg shadow-sm">
                        -{p.discount}% {t('applyDiscount')}
                      </span>
                    )}
                    {p.stock <= 10 && !hasDiscount && (
                      <span className="absolute top-2.5 right-2.5 bg-amber-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-lg shadow-sm flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3" />
                        {t('low')}
                      </span>
                    )}
                  </div>

                  {/* Product Details */}
                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono text-[11px] font-extrabold text-teal-700 bg-teal-50 px-1.5 py-0.5 rounded">
                          {p.code || '1001'}
                        </span>
                        <h4 className="font-bold text-gray-800 text-sm truncate">{tProd(p.name)}</h4>
                      </div>
                      <p className="text-xs text-gray-400 mt-1 truncate">{p.description || tCat(selectedCategory)}</p>

                      {/* Pricing */}
                      <div className="mt-2.5 flex items-baseline gap-2">
                        <span className="text-base font-extrabold text-teal-600">
                          {formatCurrency(discountedPrice)}
                        </span>
                        {hasDiscount && (
                          <span className="text-xs text-gray-400 line-through">
                            {formatCurrency(p.price)}
                          </span>
                        )}
                      </div>

                      {/* Stock & Cost info */}
                      <div className="mt-2 flex items-center justify-between text-xs text-gray-500 pt-2 border-t border-gray-50">
                        <span>Qoldiq: <strong className={p.stock <= 10 ? 'text-amber-600' : 'text-gray-700'}>{p.stock} ta</strong></span>
                        {p.purchasePrice > 0 && (
                          <span className="text-[11px] text-gray-400">Tan narx: {formatCurrency(p.purchasePrice)}</span>
                        )}
                      </div>
                    </div>

                    {/* Action buttons */}
                    <div className="mt-3 pt-3 border-t border-gray-100 flex items-center gap-1.5">
                      <button
                        onClick={() => { setEditProduct(p); setShowProductModal(true); }}
                        className="flex-1 py-1.5 px-2 bg-blue-50 text-blue-600 rounded-lg text-xs font-semibold hover:bg-blue-100 transition-colors flex items-center justify-center gap-1"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                        <span>{t('edit')}</span>
                      </button>
                      <button
                        onClick={() => {
                          const newDisc = prompt(`"${tProd(p.name)}" uchun chegirma foizi (0-100):`, p.discount || 0);
                          if (newDisc !== null) {
                            const val = Math.min(100, Math.max(0, Number(newDisc) || 0));
                            updateProduct(p.id, { discount: val });
                          }
                        }}
                        className={`p-1.5 rounded-lg text-xs font-semibold transition-colors flex items-center justify-center ${
                          hasDiscount
                            ? 'bg-rose-100 text-rose-700 hover:bg-rose-200'
                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        }`}
                        title="Chegirma belgilash"
                      >
                        <Percent className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => {
                          if (confirm(`"${tProd(p.name)}" mahsulotini o'chirishni tasdiqlaysizmi?`)) {
                            deleteProduct(p.id);
                          }
                        }}
                        className="p-1.5 rounded-lg text-xs font-semibold bg-red-50 text-red-500 hover:bg-red-100 transition-colors flex items-center justify-center"
                        title={t('delete')}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Product Modal */}
        {showProductModal && (
          <CategoryProductModal
            product={editProduct}
            category={selectedCategory}
            onSave={handleSaveProduct}
            onClose={() => { setShowProductModal(false); setEditProduct(null); }}
            t={t}
            tCat={tCat}
          />
        )}

        {/* Discount Modal */}
        {showDiscountModal && (
          <CategoryDiscountModal
            category={selectedCategory}
            onApplyDiscount={handleBatchDiscount}
            onClose={() => setShowDiscountModal(false)}
            t={t}
            tCat={tCat}
          />
        )}
      </div>
    );
  }

  /* =========================================================================
     VIEW 1: Main Modern Categories List (Ultra-modern restaurant cards)
     ========================================================================= */
  return (
    <div className="h-full overflow-y-auto p-6 pb-28 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">{t('categories')}</h2>
          <p className="text-sm text-gray-500 mt-0.5">
            {displayCats.length} {t('categoriesCount')} • Mahsulotlarni ko'rish va boshqarish uchun kategoriyani bosing
          </p>
        </div>
        <button
          onClick={() => { setEditCategory(null); setShowCategoryModal(true); }}
          className="btn-primary flex items-center gap-2 py-2.5 px-4 shadow-sm"
        >
          <Plus className="w-4 h-4" />
          <span>{t('addCategory')}</span>
        </button>
      </div>

      {/* Modern Categories Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {displayCats.map(cat => {
          const theme = getTheme(cat.color);
          const catProds = products.filter(p => p.category === cat.id);
          const count = catProds.length;
          const avgPrice = count
            ? Math.round(catProds.reduce((s, p) => s + p.price, 0) / count)
            : 0;

          // Preview thumbnails of actual food in this category
          const previewThumbnails = catProds.slice(0, 3).map(p => p.image);

          return (
            <div
              key={cat.id}
              onClick={() => setSelectedCategory(cat)}
              className="bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-card hover:shadow-card-hover hover:border-gray-200 transition-all duration-200 cursor-pointer flex flex-col group"
            >
              {/* Top Accent Bar */}
              <div className={`h-2.5 w-full ${theme.bar}`} />

              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-bold text-gray-900 text-lg group-hover:text-teal-600 transition-colors">
                        {tCat(cat)}
                      </h3>
                      <p className="text-xs text-gray-400 mt-0.5">
                        {count} ta mahsulot
                      </p>
                    </div>

                    {/* Quick Edit/Delete */}
                    <div className="flex items-center gap-1 opacity-70 group-hover:opacity-100 transition-opacity" onClick={e => e.stopPropagation()}>
                      <button
                        onClick={(e) => { e.stopPropagation(); setEditCategory(cat); setShowCategoryModal(true); }}
                        className="p-1.5 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                        title={t('edit')}
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          if (confirm(`"${tCat(cat)}" kategoriyasini o'chirishni tasdiqlaysizmi?`)) {
                            deleteCategory(cat.id);
                          }
                        }}
                        className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                        title={t('delete')}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Overlapping Food Product Avatars (Real modern preview) */}
                  <div className="mt-4 flex items-center justify-between">
                    <div className="flex items-center -space-x-2">
                      {previewThumbnails.length > 0 ? (
                        previewThumbnails.map((img, i) => (
                          <img
                            key={i}
                            src={img}
                            alt=""
                            className="w-9 h-9 rounded-full object-cover border-2 border-white shadow-sm"
                            onError={e => { e.target.style.display = 'none'; }}
                          />
                        ))
                      ) : (
                        <div className="w-9 h-9 rounded-full bg-gray-100 border-2 border-white flex items-center justify-center text-xs text-gray-400">
                          Bo'sh
                        </div>
                      )}
                      {count > 3 && (
                        <div className="w-9 h-9 rounded-full bg-teal-100 text-teal-700 font-bold text-xs flex items-center justify-center border-2 border-white shadow-sm">
                          +{count - 3}
                        </div>
                      )}
                    </div>

                    <div className="text-right">
                      <p className="text-[11px] text-gray-400">{t('avgPrice')}</p>
                      <p className="text-xs font-bold text-gray-700">
                        {count ? formatCurrency(avgPrice) : '0'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Bottom View Button */}
                <div className="mt-5 pt-3 border-t border-gray-100 flex items-center justify-between text-xs font-semibold text-teal-600 group-hover:text-teal-700">
                  <span>{t('viewProducts')} ({count})</span>
                  <span className="group-hover:translate-x-1 transition-transform">→</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Modern Category Modal */}
      {showCategoryModal && (
        <ModernCategoryModal
          category={editCategory}
          onSave={handleSaveCategory}
          onClose={() => { setShowCategoryModal(false); setEditCategory(null); }}
          t={t}
        />
      )}
    </div>
  );
}
