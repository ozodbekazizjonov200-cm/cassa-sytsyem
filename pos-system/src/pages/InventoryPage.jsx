import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { formatCurrency } from '../data/initialData';
import {
  Plus, Minus, AlertTriangle, TrendingUp, TrendingDown,
  Package, Scale, Barcode, X, Trash2, ChevronDown, Check, Upload
} from 'lucide-react';

function AddProductWarehouseModal({ categories, onClose, onSave, t, tCat, nextCode }) {
  const validCats = categories.filter(c => c.id !== 'cat-1');
  const [catDropdownOpen, setCatDropdownOpen] = useState(false);
  const [form, setForm] = useState({
    name: '',
    category: validCats[0]?.id || 'cat-2',
    unit: 'dona',
    code: nextCode,
    barcode: `478001001${nextCode}`,
    price: '',
    purchasePrice: '',
    stock: 20,
    image: '',
    description: ''
  });

  const selectedCatObj = validCats.find(c => c.id === form.category) || validCats[0];

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setForm(f => ({ ...f, image: reader.result }));
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.price) return;
    const cat = categories.find(c => c.id === form.category);
    onSave({
      name: form.name.trim(),
      category: form.category,
      categoryName: cat?.name || 'General',
      unit: form.unit,
      weightBased: form.unit === 'kg',
      code: form.code.trim() || nextCode,
      barcode: form.barcode.trim() || form.code.trim() || nextCode,
      price: Number(form.price),
      purchasePrice: Number(form.purchasePrice) || Math.round(Number(form.price) * 0.7),
      stock: Number(form.stock) || 0,
      image: form.image || 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=300&q=80',
      description: form.description.trim() || (form.unit === 'kg' ? 'Tarozi mahsuloti (1 kg)' : 'Qadoqlangan mahsulot'),
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-fadeIn">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col max-h-[92vh]">
        <div className="flex items-center justify-between p-5 border-b border-gray-100 bg-teal-500 text-white">
          <div className="flex items-center gap-2.5">
            <Package className="w-5 h-5" />
            <h3 className="font-extrabold text-base">{t('addProduct')} ({t('inventory')})</h3>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-full bg-white/20 hover:bg-white/30 text-white">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 overflow-y-auto space-y-4">
          <div>
            <label className="block text-xs font-bold text-gray-600 mb-1">{t('productName')} *</label>
            <input
              required
              value={form.name}
              onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
              className="input-field"
              placeholder="Masalan: Qizil olma, Sut 1L, Choy..."
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            {/* Custom Sleek Category Dropdown */}
            <div className="relative">
              <label className="block text-xs font-bold text-gray-600 mb-1">{t('category')}</label>
              <button
                type="button"
                onClick={() => setCatDropdownOpen(o => !o)}
                className="w-full input-field flex items-center justify-between text-left bg-white hover:border-teal-400 transition-colors"
              >
                <span className="truncate font-semibold text-gray-800 text-xs sm:text-sm">
                  {selectedCatObj ? tCat(selectedCatObj) : 'Tanlang'}
                </span>
                <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${catDropdownOpen ? 'rotate-180' : ''}`} />
              </button>

              {catDropdownOpen && (
                <div className="absolute left-0 right-0 top-full mt-1.5 bg-white rounded-2xl shadow-xl border border-gray-100 py-1.5 z-50 max-h-48 overflow-y-auto animate-fadeIn">
                  {validCats.map(c => {
                    const isSelected = c.id === form.category;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => {
                          setForm(f => ({ ...f, category: c.id }));
                          setCatDropdownOpen(false);
                        }}
                        className={`w-full px-3.5 py-2 text-left text-xs sm:text-sm flex items-center justify-between transition-colors ${
                          isSelected
                            ? 'bg-teal-50 text-teal-700 font-bold'
                            : 'text-gray-700 hover:bg-gray-50 font-medium'
                        }`}
                      >
                        <span className="truncate">{tCat(c)}</span>
                        {isSelected && <Check className="w-4 h-4 text-teal-600 flex-shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1">O'lchov birligi</label>
              <div className="grid grid-cols-2 gap-1.5 bg-gray-100 p-1 rounded-xl">
                <button
                  type="button"
                  onClick={() => setForm(f => ({ ...f, unit: 'dona' }))}
                  className={`py-2 rounded-lg text-xs font-bold transition-all ${
                    form.unit === 'dona' ? 'bg-white text-teal-600 shadow-xs' : 'text-gray-500'
                  }`}
                >
                  Dona
                </button>
                <button
                  type="button"
                  onClick={() => setForm(f => ({ ...f, unit: 'kg' }))}
                  className={`py-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1 ${
                    form.unit === 'kg' ? 'bg-white text-teal-600 shadow-xs' : 'text-gray-500'
                  }`}
                >
                  <Scale className="w-3 h-3" /> kg (Tarozi)
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1">4 xonali kod</label>
              <input
                value={form.code}
                onChange={e => setForm(f => ({ ...f, code: e.target.value }))}
                className="input-field font-mono"
                placeholder="1017"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1 flex items-center gap-1">
                <Barcode className="w-3.5 h-3.5 text-teal-600" /> {t('barcode')}
              </label>
              <input
                value={form.barcode}
                onChange={e => setForm(f => ({ ...f, barcode: e.target.value }))}
                className="input-field font-mono"
                placeholder="4780010010176"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1">{t('sellingPrice')} *</label>
              <input
                required
                type="number"
                min="0"
                value={form.price}
                onChange={e => setForm(f => ({ ...f, price: e.target.value }))}
                className="input-field"
                placeholder="18000"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1">{t('purchasePrice')}</label>
              <input
                type="number"
                min="0"
                value={form.purchasePrice}
                onChange={e => setForm(f => ({ ...f, purchasePrice: e.target.value }))}
                className="input-field"
                placeholder="12000"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1">
                Boshlang'ich {form.unit === 'kg' ? '(kg)' : '(dona)'}
              </label>
              <input
                type="number"
                min="0"
                step={form.unit === 'kg' ? '0.1' : '1'}
                value={form.stock}
                onChange={e => setForm(f => ({ ...f, stock: e.target.value }))}
                className="input-field"
              />
            </div>
          </div>

          {/* Image File Uploader (URL emas!) */}
          <div>
            <label className="block text-xs font-bold text-gray-600 mb-1.5">Mahsulot rasmi</label>
            <div className="flex items-center gap-3">
              {form.image ? (
                <div className="relative w-16 h-16 flex-shrink-0">
                  <img
                    src={form.image}
                    alt="Mahsulot rasmi"
                    className="w-16 h-16 rounded-2xl object-cover border border-gray-200 shadow-xs"
                  />
                  <button
                    type="button"
                    onClick={() => setForm(f => ({ ...f, image: '' }))}
                    className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-rose-500 text-white flex items-center justify-center shadow-sm hover:bg-rose-600"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ) : (
                <div className="w-16 h-16 rounded-2xl bg-gray-100 border border-dashed border-gray-300 flex items-center justify-center text-gray-400 flex-shrink-0">
                  <Package className="w-6 h-6 opacity-50" />
                </div>
              )}

              <label className="flex-1 cursor-pointer flex items-center justify-center gap-2 py-3.5 px-4 rounded-2xl border-2 border-dashed border-teal-300 bg-teal-50/50 hover:bg-teal-50 text-teal-700 font-bold text-xs transition-colors">
                <Upload className="w-4 h-4 text-teal-600" />
                <span>{form.image ? "Boshqa rasm tanlash" : "Kompyuterdan rasm yuklash"}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button type="submit" className="btn-primary flex-1 py-3 font-bold">
              {t('addProduct')}
            </button>
            <button type="button" onClick={onClose} className="btn-secondary px-6 py-3 font-bold">
              {t('cancel')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function InventoryPage() {
  const { products, categories, addProduct, updateProduct, deleteProduct, t, tCat, tProd } = useApp();
  const [search, setSearch] = useState('');
  const [stockType, setStockType] = useState('all');
  const [modal, setModal] = useState(null); // { product, type: 'in'|'out' }
  const [showAddModal, setShowAddModal] = useState(false);
  const [qty, setQty] = useState(1);
  const [note, setNote] = useState('');
  const [history, setHistory] = useState([]);

  const filtered = products.filter(p => {
    const query = search.trim().toLowerCase();
    const transName = tProd(p.name).toLowerCase();
    const origName = p.name.toLowerCase();
    const code = p.code ? String(p.code).toLowerCase() : '';
    const barcode = p.barcode ? String(p.barcode).toLowerCase() : '';
    const matchSearch = !query || transName.includes(query) || origName.includes(query) || code.includes(query) || barcode.includes(query);
    const matchType = stockType === 'all' || (stockType === 'low' && p.stock <= 10) || (stockType === 'ok' && p.stock > 10);
    return matchSearch && matchType;
  });

  const nextCode = String(1001 + products.length);

  const handleStock = () => {
    if (!modal || qty <= 0) return;
    const change = modal.type === 'in' ? qty : -qty;
    const newStock = Math.max(0, Number((modal.product.stock + change).toFixed(2)));
    updateProduct(modal.product.id, { stock: newStock });
    setHistory(prev => [{
      product: tProd(modal.product.name),
      unit: modal.product.unit || (modal.product.weightBased ? 'kg' : 'dona'),
      type: modal.type,
      qty,
      note,
      date: new Date().toISOString(),
      newStock
    }, ...prev.slice(0, 49)]);
    setModal(null);
    setQty(1);
    setNote('');
  };

  return (
    <div className="h-full overflow-y-auto p-6 pb-28 space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h2 className="text-xl font-bold text-gray-800">{t('inventoryTitle')}</h2>
          <p className="text-sm text-gray-500">{t('inventorySub')}</p>
        </div>
        <button
          type="button"
          onClick={() => setShowAddModal(true)}
          className="btn-primary flex items-center gap-2 px-4 py-2.5 text-sm font-bold shadow-md shadow-teal-500/20"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span>{t('addProduct')}</span>
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="card flex items-center gap-3">
          <div className="p-2.5 bg-teal-50 rounded-xl"><Package className="w-5 h-5 text-teal-600" /></div>
          <div><p className="text-2xl font-bold text-gray-800">{products.length}</p><p className="text-sm text-gray-500">{t('totalProducts')}</p></div>
        </div>
        <div className="card flex items-center gap-3">
          <div className="p-2.5 bg-amber-50 rounded-xl"><AlertTriangle className="w-5 h-5 text-amber-500" /></div>
          <div><p className="text-2xl font-bold text-gray-800">{products.filter(p => p.stock <= 10).length}</p><p className="text-sm text-gray-500">{t('lowStock')}</p></div>
        </div>
        <div className="card flex items-center gap-3">
          <div className="p-2.5 bg-blue-50 rounded-xl"><TrendingUp className="w-5 h-5 text-blue-500" /></div>
          <div><p className="text-2xl font-bold text-gray-800">{Math.round(products.reduce((s, p) => s + p.stock, 0))}</p><p className="text-sm text-gray-500">{t('totalItems')}</p></div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-3 flex-wrap">
        <input
          type="text"
          placeholder={t('searchProductsOrBarcode')}
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="input-field flex-1 max-w-xs"
        />
        <div className="flex gap-1 bg-gray-100 rounded-xl p-1">
          {[
            ['all', t('all')],
            ['low', t('lowStock')],
            ['ok', t('inStock')]
          ].map(([v, l]) => (
            <button
              key={v}
              onClick={() => setStockType(v)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                stockType === v ? 'bg-white shadow-sm text-teal-600 font-semibold' : 'text-gray-500 hover:text-gray-800'
              }`}
            >
              {l}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-card overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-100">
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">{t('product')}</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">{t('category')}</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">{t('barcode')}</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">{t('stock')}</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">{t('status')}</th>
              <th className="text-right px-4 py-3 text-xs font-semibold text-gray-500 uppercase">{t('actions')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {filtered.map(product => {
              const unit = product.unit || (product.weightBased ? 'kg' : 'dona');
              return (
                <tr key={product.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={product.image}
                        alt={product.name}
                        className="w-12 h-12 rounded-xl object-cover border border-gray-200 shadow-xs flex-shrink-0"
                        onError={e => { e.target.src = 'https://via.placeholder.com/48?text=Product'; }}
                      />
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono text-[10px] font-black text-teal-700 bg-teal-50 px-1.5 py-0.5 rounded border border-teal-100">
                            #{product.code || '1001'}
                          </span>
                          <p className="font-bold text-gray-800 text-xs sm:text-sm">{tProd(product.name)}</p>
                          {unit === 'kg' && (
                            <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-amber-50 text-amber-700 text-[10px] font-bold border border-amber-200">
                              <Scale className="w-2.5 h-2.5" /> Tarozi
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-gray-400 mt-0.5">{formatCurrency(product.price)} / {unit}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="badge bg-teal-50 text-teal-700">{tCat(product.categoryName || product.category)}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="font-mono text-xs text-gray-500">{product.barcode || product.code}</span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-16 h-1.5 bg-gray-100 rounded-full">
                        <div
                          className={`h-full rounded-full ${product.stock <= 5 ? 'bg-red-500' : product.stock <= 10 ? 'bg-amber-400' : 'bg-teal-500'}`}
                          style={{ width: `${Math.min(100, (product.stock / 100) * 100)}%` }}
                        />
                      </div>
                      <span className={`font-bold ${product.stock <= 10 ? 'text-red-500' : 'text-gray-700'}`}>
                        {product.stock} {unit}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    {product.stock === 0
                      ? <span className="badge bg-red-100 text-red-600">{t('outOfStock')}</span>
                      : product.stock <= 10
                      ? <span className="badge bg-amber-100 text-amber-600">{t('lowStock')}</span>
                      : <span className="badge bg-green-100 text-green-600">{t('inStock')}</span>}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <button onClick={() => { setModal({ product, type: 'in' }); setQty(1); }}
                        className="flex items-center gap-1 px-2.5 py-1.5 bg-teal-50 text-teal-600 rounded-lg text-xs font-medium hover:bg-teal-100">
                        <TrendingUp className="w-3.5 h-3.5" /> {t('stockIn')}
                      </button>
                      <button onClick={() => { setModal({ product, type: 'out' }); setQty(1); }}
                        className="flex items-center gap-1 px-2.5 py-1.5 bg-red-50 text-red-500 rounded-lg text-xs font-medium hover:bg-red-100">
                        <TrendingDown className="w-3.5 h-3.5" /> {t('stockOut')}
                      </button>
                      <button
                        onClick={() => {
                          if (confirm(`"${tProd(product.name)}" mahsulotini ombordan o'chirishni tasdiqlaysizmi?`)) {
                            deleteProduct(product.id);
                          }
                        }}
                        className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        title={t('delete')}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Recent Activity */}
      {history.length > 0 && (
        <div className="bg-white rounded-2xl shadow-card p-4">
          <h3 className="font-semibold text-gray-700 mb-3">{t('recentActivity')}</h3>
          <div className="space-y-2">
            {history.slice(0, 10).map((h, i) => (
              <div key={i} className="flex items-center gap-3 text-sm">
                <div className={`w-2 h-2 rounded-full ${h.type === 'in' ? 'bg-teal-500' : 'bg-red-400'}`} />
                <span className="font-medium text-gray-700">{h.product}</span>
                <span className={h.type === 'in' ? 'text-teal-600' : 'text-red-500'}>
                  {h.type === 'in' ? '+' : '-'}{h.qty} {h.unit}
                </span>
                {h.note && <span className="text-gray-400">— {h.note}</span>}
                <span className="ml-auto text-xs text-gray-400">
                  {new Date(h.date).toLocaleTimeString()}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Stock In/Out Modal */}
      {modal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-2xl p-6 w-80 animate-fadeIn">
            <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
              {modal.type === 'in' ? (
                <>
                  <TrendingUp className="w-4 h-4 text-teal-600" />
                  <span>{t('stockIn')}</span>
                </>
              ) : (
                <>
                  <TrendingDown className="w-4 h-4 text-red-500" />
                  <span>{t('stockOut')}</span>
                </>
              )}
              <span className="text-gray-400 font-normal">|</span>
              <span className="truncate">{tProd(modal.product.name)}</span>
            </h3>
            <p className="text-sm text-gray-500 mb-4">
              {t('stock')}: <strong>{modal.product.stock} {modal.product.unit || (modal.product.weightBased ? 'kg' : 'dona')}</strong>
            </p>
            <div className="mb-4">
              <label className="block text-xs font-medium text-gray-600 mb-1">{t('quantity')}</label>
              <div className="flex items-center gap-3">
                <button onClick={() => setQty(q => Math.max(0.5, Number((q - 1).toFixed(2))))} className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center hover:bg-gray-200">
                  <Minus className="w-4 h-4" />
                </button>
                <input
                  type="number"
                  min="0.1"
                  step={modal.product.unit === 'kg' || modal.product.weightBased ? '0.1' : '1'}
                  value={qty}
                  onChange={e => setQty(Math.max(0.1, Number(e.target.value)))}
                  className="input-field text-center w-24"
                />
                <button onClick={() => setQty(q => Number((q + 1).toFixed(2)))} className="w-8 h-8 bg-teal-500 text-white rounded-lg flex items-center justify-center hover:bg-teal-600">
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="mb-5">
              <label className="block text-xs font-medium text-gray-600 mb-1">{t('note')}</label>
              <input value={note} onChange={e => setNote(e.target.value)} className="input-field" placeholder="" />
            </div>
            <div className="flex gap-3">
              <button onClick={handleStock} className="btn-primary flex-1">{t('confirm')}</button>
              <button onClick={() => setModal(null)} className="btn-secondary px-4">{t('cancel')}</button>
            </div>
          </div>
        </div>
      )}

      {/* Add New Product Modal */}
      {showAddModal && (
        <AddProductWarehouseModal
          categories={categories}
          nextCode={nextCode}
          onClose={() => setShowAddModal(false)}
          onSave={addProduct}
          t={t}
          tCat={tCat}
        />
      )}
    </div>
  );
}
