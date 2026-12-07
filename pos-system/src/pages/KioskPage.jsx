import React, { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { formatCurrency, formatDate } from '../data/initialData';
import { printReceiptHtml } from '../components/ReceiptModal';
import {
  ShoppingBag, Search, Plus, Minus, X, Check, ArrowRight, Printer,
  CreditCard, QrCode, Banknote, ShieldCheck, RefreshCw, Clock,
  Scale, ScanBarcode, Store, Zap, ChevronDown
} from 'lucide-react';

// Realistic POS Scanner Beep using Web Audio API
function playScannerBeep() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1850, ctx.currentTime);
    gain.gain.setValueAtTime(0.12, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.09);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.09);
  } catch {}
}

const BARCODE_PATTERN = [3, 1, 2, 1, 1, 3, 2, 1, 3, 1, 1, 2, 3, 1, 2, 1, 3, 2, 1, 1, 3, 1, 2, 1, 3, 1, 2, 2, 1, 3];

/* =========================================================================
   1. AUTHENTIC STORE THERMAL RECEIPT MODAL
   ========================================================================= */
function KioskTicketModal({ order, tokenNumber, onClose, t, tProd }) {
  const { settings } = useApp();
  const printRef = useRef(null);
  const [countdown, setCountdown] = useState(25);

  const fiscalCode = order.fiscalCode || `284${String(order.orderNumber || '1001').replace(/\D/g, '').padStart(4, '0')}${String(new Date(order.createdAt).getTime()).slice(-5)}`;
  const nkmNumber = 'LG4200918472';

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown(c => {
        if (c <= 1) {
          clearInterval(timer);
          onClose();
          return 0;
        }
        return c - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [onClose]);

  const handlePrint = () => {
    if (!printRef.current) return;
    printReceiptHtml(printRef.current.innerHTML, `Chek-${order.orderNumber}`);
  };

  const payLabel =
    order.paymentMethod === 'Cash' ? t('cash') :
    order.paymentMethod === 'Card' ? t('card') :
    order.paymentMethod;

  return (
    <div className="fixed inset-0 bg-black/75 backdrop-blur-md flex items-center justify-center z-50 p-4 animate-fadeIn">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden flex flex-col max-h-[92vh]">
        <div className="bg-teal-500 text-white p-4 px-5 text-center relative">
          <div className="w-11 h-11 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-1.5 shadow-inner">
            <Check className="w-6 h-6 text-white stroke-[3]" />
          </div>
          <h2 className="text-lg font-black">{t('orderComplete')}</h2>
          <p className="text-xs text-teal-100">Chek № {order.orderNumber} • Navbat: {tokenNumber}</p>
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-1.5 rounded-full bg-white/20 hover:bg-white/30 text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto flex-1 bg-gray-200/80">
          <div className="max-w-[330px] mx-auto shadow-lg rounded-sm overflow-hidden">
            <div className="h-2 bg-[#fffdf7] border-b border-dashed border-gray-300" />

            <div
              ref={printRef}
              className="bg-[#fffdf7] px-5 py-4 font-mono text-[11px] text-gray-950 space-y-2 leading-snug"
            >
              {/* Store Header */}
              <div className="center text-center space-y-0.5">
                <p className="text-base font-black tracking-wider uppercase">{settings.storeName || 'Smart Market'}</p>
                <p className="text-[10px] text-gray-700">{settings.storeAddress}</p>
                <p className="text-[10px] text-gray-700">Tel: {settings.storePhone}</p>
                <p className="text-[10px] font-bold">STIR (INN): {settings.inn || '305849210'}</p>
                <p className="text-[9px] text-gray-600">ONLAYN-NKM №: {nkmNumber}</p>
              </div>

              <div className="divider border-t border-dashed border-gray-500 my-2" />

              <div className="center text-center font-black text-xs tracking-widest uppercase">
                SOTUV CHEKI № {order.orderNumber}
              </div>

              {/* Meta */}
              <div className="space-y-0.5 text-[10px]">
                <div className="row flex justify-between">
                  <span>Sana / Vaqt:</span>
                  <span className="font-bold">{formatDate(order.createdAt)}</span>
                </div>
                <div className="row flex justify-between">
                  <span>Kassa / Navbat:</span>
                  <span className="font-bold">#01 • {tokenNumber}</span>
                </div>
              </div>

              <div className="divider border-t border-dashed border-gray-500 my-2" />

              <div className="row flex justify-between text-[10px] font-bold uppercase text-gray-600">
                <span>Mahsulot</span>
                <span>Summa</span>
              </div>

              {/* Items */}
              <div className="space-y-2 py-1">
                {order.items.map((item, idx) => {
                  const isKg = item.weightBased || item.unit === 'kg';
                  const qtyStr = isKg ? `${Number(item.quantity).toFixed(3)} kg` : `${item.quantity} dona`;
                  const lineTotal = Math.round(item.price * item.quantity);
                  const itemVat = Math.round(lineTotal * (settings.taxRate / (100 + settings.taxRate)));
                  return (
                    <div key={idx} className="item-block space-y-0.5">
                      <div className="row flex justify-between items-start gap-2">
                        <span className="font-bold text-gray-950">
                          {idx + 1}. {tProd(item.name)}
                        </span>
                        <span className="font-bold text-gray-950 whitespace-nowrap">
                          {formatCurrency(lineTotal)}
                        </span>
                      </div>
                      <div className="row sub flex justify-between text-[10px] text-gray-600 pl-2">
                        <span>{qtyStr} × {formatCurrency(item.price)}</span>
                        <span>QQS: {formatCurrency(itemVat)}</span>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="divider border-t border-dashed border-gray-500 my-2" />

              {/* Totals */}
              <div className="space-y-1 text-[11px]">
                <div className="row flex justify-between">
                  <span>Oraliq jami:</span>
                  <span>{formatCurrency(order.subtotal)}</span>
                </div>
                <div className="row flex justify-between">
                  <span>QQS ({settings.taxRate}%):</span>
                  <span>{formatCurrency(order.tax)}</span>
                </div>
                <div className="double-divider border-t-2 border-gray-950 pt-1.5 mt-1 row flex justify-between items-baseline text-sm font-black">
                  <span>JAMI TO'LANDI:</span>
                  <span>{formatCurrency(order.total)}</span>
                </div>
              </div>

              <div className="divider border-t border-dashed border-gray-500 my-2" />

              <div className="space-y-0.5 text-[10px]">
                <div className="row flex justify-between">
                  <span>To'lov turi:</span>
                  <span className="font-bold">{payLabel}</span>
                </div>
                {order.paidAmount > 0 && (
                  <>
                    <div className="row flex justify-between">
                      <span>Qabul qilindi:</span>
                      <span className="font-bold">{formatCurrency(order.paidAmount)}</span>
                    </div>
                    <div className="row flex justify-between">
                      <span>Qaytim:</span>
                      <span className="font-bold">{formatCurrency(Math.max(0, order.paidAmount - order.total))}</span>
                    </div>
                  </>
                )}
              </div>

              <div className="divider border-t border-dashed border-gray-500 my-2" />

              {/* Authentic Fiscal QR + Barcode Block */}
              <div className="center text-center space-y-1.5 pt-1">
                <div className="flex items-center justify-center gap-3">
                  <div className="p-1 bg-white border border-gray-300 rounded">
                    <QrCode className="w-14 h-14 text-gray-950" />
                  </div>
                  <div className="text-left text-[9px] space-y-0.5">
                    <p className="font-black uppercase">OFD FISKAL CHEK</p>
                    <p>Fiskal belgi:</p>
                    <p className="font-bold tracking-wider">{fiscalCode}</p>
                    <p className="text-gray-500">soliq.uz • Tasdiqlangan</p>
                  </div>
                </div>

                <div className="barcode-bars flex justify-center items-stretch h-7 gap-[1.5px] pt-1">
                  {BARCODE_PATTERN.map((w, idx) => (
                    <span
                      key={idx}
                      className={w === 3 ? 'bar-thick bg-gray-950 w-[3px]' : w === 2 ? 'bar-gap w-[2px]' : 'bar-thin bg-gray-950 w-[1.5px]'}
                    />
                  ))}
                </div>
                <p className="text-[9px] tracking-[0.25em] text-gray-700">{order.orderNumber}</p>

                <p className="text-[10px] font-black uppercase tracking-wider pt-1">
                  {settings.receiptFooter || "XARIDINGIZ UCHUN RAHMAT!"}
                </p>
              </div>
            </div>

            <div className="h-2 bg-[#fffdf7] border-t border-dashed border-gray-300" />
          </div>
        </div>

        <div className="p-4 bg-white border-t border-gray-100 space-y-2">
          <div className="flex gap-2">
            <button
              onClick={handlePrint}
              className="btn-primary flex-1 py-3 flex items-center justify-center gap-2 text-sm font-bold shadow-md"
            >
              <Printer className="w-4 h-4" />
              <span>{t('printReceipt')}</span>
            </button>
            <button
              onClick={onClose}
              className="btn-secondary px-5 py-3 font-bold text-xs"
            >
              {t('close')}
            </button>
          </div>
          <p className="text-center text-[11px] text-gray-400">
            {countdown} soniyada yangi xaridor uchun avtomatik yopiladi
          </p>
        </div>
      </div>
    </div>
  );
}

/* =========================================================================
   2. ELEKTRON TAROZI MODAL (Modern Design + On-Screen Touch Keyboard)
   ========================================================================= */
function ScaleModal({ isOpen, initialProduct, products, onClose, onAddWeighed, tProd }) {
  const weightedProducts = useMemo(
    () => products.filter(p => p.weightBased || p.unit === 'kg'),
    [products]
  );

  const [selectedId, setSelectedId] = useState(initialProduct?.id || weightedProducts[0]?.id || products[0]?.id);
  const [weightStr, setWeightStr] = useState('1');
  const [showKeyboard, setShowKeyboard] = useState(true);
  const [prodDropdownOpen, setProdDropdownOpen] = useState(false);

  useEffect(() => {
    if (isOpen) {
      if (initialProduct) {
        setSelectedId(initialProduct.id);
      } else if (weightedProducts.length > 0 && !selectedId) {
        setSelectedId(weightedProducts[0].id);
      }
      setWeightStr('1');
      setShowKeyboard(true);
      setProdDropdownOpen(false);
    }
  }, [isOpen, initialProduct, weightedProducts, selectedId]);

  if (!isOpen) return null;

  const product = products.find(p => p.id === selectedId) || initialProduct || products[0];
  if (!product) return null;

  const numericWeight = Math.max(0, parseFloat(weightStr) || 0);
  const unitPrice = product.discount > 0
    ? Math.round(product.price * (1 - product.discount / 100))
    : product.price;
  const totalSum = Math.round(unitPrice * numericWeight);

  const presets = ['0.25', '0.5', '1', '1.5', '2', '3', '5'];

  const handleKeyPress = (key) => {
    if (key === 'C') {
      setWeightStr('0');
      return;
    }
    if (key === 'BACK') {
      setWeightStr(prev => {
        if (prev.length <= 1) return '0';
        return prev.slice(0, -1);
      });
      return;
    }
    if (key === '.') {
      setWeightStr(prev => {
        if (prev.includes('.')) return prev;
        return (prev || '0') + '.';
      });
      return;
    }
    // Digit 0-9
    setWeightStr(prev => {
      if (prev === '0') return key;
      if (prev.includes('.') && prev.split('.')[1].length >= 3) return prev;
      if (prev.length >= 6) return prev;
      return prev + key;
    });
  };

  const adjustGrams = (delta) => {
    const next = Math.max(0, Number((numericWeight + delta).toFixed(3)));
    setWeightStr(String(next));
  };

  const handleConfirm = () => {
    if (numericWeight <= 0) return;
    playScannerBeep();
    onAddWeighed(product, Number(numericWeight.toFixed(3)));
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-6 animate-fadeIn">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md max-h-[88vh] overflow-hidden flex flex-col border border-gray-100">
        {/* Clean Header */}
        <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between bg-white flex-shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center border border-teal-100">
              <Scale className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-extrabold text-gray-900 text-sm leading-tight">Elektron Tarozi</h3>
              <p className="text-[10px] text-gray-400 font-medium">Vaznni kiriting yoki tanlang</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-500 flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 space-y-2.5 overflow-y-auto flex-1">
          {/* Product selector if opened from header */}
          {!initialProduct && (
            <div className="relative">
              <button
                type="button"
                onClick={() => setProdDropdownOpen(o => !o)}
                className="w-full input-field py-2 px-3 flex items-center justify-between text-left bg-gray-50 hover:border-teal-400 transition-colors"
              >
                <span className="truncate font-bold text-xs text-gray-800">
                  #{product.code} — {tProd(product.name)} ({formatCurrency(product.price)} / kg)
                </span>
                <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${prodDropdownOpen ? 'rotate-180' : ''}`} />
              </button>
              {prodDropdownOpen && (
                <div className="absolute left-0 right-0 top-full mt-1 bg-white rounded-2xl shadow-xl border border-gray-100 py-1 z-50 max-h-44 overflow-y-auto animate-fadeIn">
                  {(weightedProducts.length > 0 ? weightedProducts : products).map(p => {
                    const isSelected = p.id === product.id;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => {
                          setSelectedId(p.id);
                          setProdDropdownOpen(false);
                        }}
                        className={`w-full px-3 py-2 text-left text-xs flex items-center justify-between transition-colors ${
                          isSelected ? 'bg-teal-50 text-teal-700 font-bold' : 'text-gray-700 hover:bg-gray-50 font-medium'
                        }`}
                      >
                        <span className="truncate">#{p.code} — {tProd(p.name)} ({formatCurrency(p.price)} / kg)</span>
                        {isSelected && <Check className="w-3.5 h-3.5 text-teal-600 flex-shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Product Strip */}
          <div className="flex items-center gap-3 p-2.5 bg-gray-50/90 rounded-2xl border border-gray-200/60">
            <img
              src={product.image}
              alt={product.name}
              className="w-10 h-10 rounded-xl object-cover border border-gray-200 flex-shrink-0"
              onError={e => { e.target.src = 'https://via.placeholder.com/60?text=Kg'; }}
            />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="font-mono text-[10px] font-black text-teal-700 bg-teal-50 px-1.5 py-0.5 rounded border border-teal-100">
                  #{product.code}
                </span>
                <p className="font-extrabold text-xs text-gray-900 truncate">{tProd(product.name)}</p>
              </div>
              <p className="text-[11px] font-bold text-teal-600">{formatCurrency(unitPrice)} / 1 kg</p>
            </div>
          </div>

          {/* Sleek Modern Weight & Price Readout */}
          <div
            onClick={() => setShowKeyboard(true)}
            className="bg-gradient-to-br from-teal-50 to-emerald-50/60 rounded-2xl px-4 py-2.5 border-2 border-teal-500/30 cursor-pointer transition-all"
          >
            <div className="flex items-center justify-between gap-3">
              <div>
                <span className="text-[10px] font-extrabold text-teal-700 uppercase tracking-wider">Vazn (kg)</span>
                <div className="flex items-baseline gap-1">
                  <input
                    type="text"
                    inputMode="decimal"
                    value={weightStr}
                    onFocus={() => setShowKeyboard(true)}
                    onChange={e => {
                      const val = e.target.value.replace(',', '.');
                      if (/^\d*\.?\d{0,3}$/.test(val)) setWeightStr(val || '0');
                    }}
                    className="w-24 bg-transparent text-2xl font-black font-mono text-gray-900 focus:outline-none"
                  />
                  <span className="text-xs font-extrabold text-teal-700">kg</span>
                </div>
              </div>

              <div className="text-right">
                <span className="text-[10px] font-extrabold text-gray-400 uppercase tracking-wider">Jami summa</span>
                <p className="text-lg font-black text-teal-700">{formatCurrency(totalSum)}</p>
              </div>
            </div>
          </div>

          {/* Quick Presets + Fine Adjust (Hammasi sig'adigan grid) */}
          <div className="grid grid-cols-5 gap-1.5">
            {presets.map(val => (
              <button
                key={val}
                type="button"
                onClick={() => setWeightStr(val)}
                className={`py-1.5 rounded-xl text-[11px] font-extrabold border transition-all ${
                  weightStr === val
                    ? 'bg-teal-500 text-white border-teal-500 shadow-sm'
                    : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
                }`}
              >
                {val} kg
              </button>
            ))}
            <button
              type="button"
              onClick={() => adjustGrams(-0.1)}
              className="py-1.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-[11px] font-black text-gray-700"
            >
              -100g
            </button>
            <button
              type="button"
              onClick={() => adjustGrams(0.1)}
              className="py-1.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-[11px] font-black text-gray-700"
            >
              +100g
            </button>
            <button
              type="button"
              onClick={() => setWeightStr('0')}
              className="py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-[11px] font-black text-rose-600 border border-rose-200"
            >
              0
            </button>
          </div>

          {/* On-Screen Touch Keyboard / Numpad */}
          {showKeyboard && (
            <div className="bg-gray-100/90 p-2 rounded-2xl border border-gray-200/80 grid grid-cols-3 gap-1.5">
              {['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', 'BACK'].map(key => (
                <button
                  key={key}
                  type="button"
                  onClick={() => handleKeyPress(key)}
                  className={`h-9 rounded-xl font-black text-sm transition-all active:scale-95 flex items-center justify-center shadow-xs ${
                    key === 'BACK'
                      ? 'bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200'
                      : key === '.'
                      ? 'bg-teal-50 hover:bg-teal-100 text-teal-700 border border-teal-200 text-lg'
                      : 'bg-white hover:bg-gray-50 text-gray-900 border border-gray-200/80'
                  }`}
                >
                  {key === 'BACK' ? '⌫' : key}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-3 px-4 bg-gray-50 border-t border-gray-100 flex gap-2.5 flex-shrink-0">
          <button
            type="button"
            onClick={() => setWeightStr('0')}
            className="px-4 py-3 rounded-2xl bg-rose-50 hover:bg-rose-100 text-rose-600 font-bold text-xs border border-rose-200 transition-colors"
          >
            Tara (0)
          </button>
          <button
            type="button"
            disabled={numericWeight <= 0}
            onClick={handleConfirm}
            className="btn-primary flex-1 py-3 text-sm font-black flex items-center justify-center gap-2 shadow-lg shadow-teal-500/20 disabled:opacity-40 rounded-2xl"
          >
            <Scale className="w-4 h-4" />
            <span>Qo'shish ({formatCurrency(totalSum)})</span>
          </button>
        </div>
      </div>
    </div>
  );
}

/* =========================================================================
   3. SKANER APPARATI MODAL (Barcode Scanner Terminal)
   ========================================================================= */
function ScannerModal({ isOpen, products, onClose, onScanCode, tProd }) {
  const [code, setCode] = useState('');
  const [lastScanned, setLastScanned] = useState(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 80);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const triggerScan = (val) => {
    const clean = String(val || code).trim();
    if (!clean) return;
    const found = onScanCode(clean);
    if (found) {
      setLastScanned({ ok: true, product: found, code: clean });
      setCode('');
    } else {
      setLastScanned({ ok: false, code: clean });
    }
    inputRef.current?.focus();
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fadeIn">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden flex flex-col">
        <div className="p-4 px-5 bg-gray-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-teal-500 flex items-center justify-center">
              <ScanBarcode className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-black text-base leading-tight">Skaner Apparati</h3>
              <p className="text-[11px] text-gray-400">Shtrix-kod yoki 4 xonali kodni skanerlang</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {/* Laser Scanner Visual */}
          <div className="relative bg-gray-950 rounded-2xl p-6 text-center overflow-hidden border border-gray-800">
            <div className="absolute left-4 right-4 top-1/2 -translate-y-1/2 h-0.5 bg-rose-500 shadow-[0_0_12px_#f43f5e] animate-pulse" />
            <ScanBarcode className="w-16 h-16 text-gray-400 mx-auto opacity-80" />
            <p className="text-[11px] font-mono text-emerald-400 mt-2">
              USB / BLUETOOTH SKANER TAYYOR • BEEP FAOL
            </p>
          </div>

          {/* Input */}
          <form
            onSubmit={e => { e.preventDefault(); triggerScan(); }}
            className="flex gap-2"
          >
            <input
              ref={inputRef}
              type="text"
              value={code}
              onChange={e => setCode(e.target.value)}
              placeholder="Shtrix-kod (4780010010053) yoki 1005..."
              className="input-field font-mono text-sm flex-1"
            />
            <button type="submit" className="btn-primary px-4 font-bold text-xs flex items-center gap-1.5">
              <Zap className="w-4 h-4" />
              <span>Skan</span>
            </button>
          </form>

          {/* Status Feedback */}
          {lastScanned && (
            <div className={`p-3 rounded-xl text-xs font-bold flex items-center gap-2 ${
              lastScanned.ok
                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                : 'bg-rose-50 text-rose-700 border border-rose-200'
            }`}>
              {lastScanned.ok ? (
                <>
                  <Check className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  <span>Qo'shildi: {tProd(lastScanned.product.name)} ({lastScanned.code})</span>
                </>
              ) : (
                <>
                  <X className="w-4 h-4 text-rose-600 flex-shrink-0" />
                  <span>"{lastScanned.code}" bo'yicha mahsulot topilmadi!</span>
                </>
              )}
            </div>
          )}

          {/* Quick Demo Scan Buttons */}
          <div>
            <p className="text-[11px] font-bold text-gray-400 uppercase mb-2">Tezkor test skanerlash</p>
            <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto pr-1">
              {products.slice(0, 8).map(p => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => triggerScan(p.barcode || p.code)}
                  className="p-2 rounded-xl border border-gray-200 hover:border-teal-400 hover:bg-teal-50/50 text-left transition-all flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <p className="font-bold text-xs text-gray-800 truncate">{tProd(p.name)}</p>
                    <p className="font-mono text-[10px] text-gray-400">{p.barcode || p.code}</p>
                  </div>
                  <ScanBarcode className="w-4 h-4 text-teal-600 flex-shrink-0" />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* =========================================================================
   4. CHECKOUT & PAYMENT MODAL (with Cash Qaytim / Change calculator)
   ========================================================================= */
function KioskCheckoutModal({
  isOpen,
  onClose,
  kioskCart,
  onOrderCompleted,
  t
}) {
  const { settings } = useApp();
  const [selectedPay, setSelectedPay] = useState('Card');
  const [paidAmount, setPaidAmount] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  if (!isOpen) return null;

  const subtotal = kioskCart.reduce((s, it) => s + Math.round(it.price * it.quantity), 0);
  const tax = Math.round(subtotal * (settings.taxRate / 100));
  const total = subtotal + tax;
  const paidNum = Number(paidAmount) || 0;
  const change = selectedPay === 'Cash' && paidNum > total ? paidNum - total : 0;

  const handlePay = () => {
    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      onOrderCompleted({
        paymentMethod: selectedPay === 'Card' ? 'Card' : selectedPay === 'QR' ? 'Card (QR)' : 'Cash',
        orderType: 'Magazin',
        subtotal,
        tax,
        total,
        paidAmount: selectedPay === 'Cash' ? (paidNum || total) : 0,
        items: kioskCart,
      });
      setPaidAmount('');
    }, 600);
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center z-50 p-4 animate-fadeIn">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]">
        <div className="p-5 px-6 border-b border-gray-100 flex items-center justify-between bg-teal-500 text-white">
          <div>
            <h3 className="font-extrabold text-lg tracking-tight">{t('checkout')}</h3>
            <p className="text-xs text-teal-100">To'lov turini tanlang va chek chiqaring</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full bg-white/20 hover:bg-white/30 text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-5 flex-1">
          <div>
            <label className="block text-xs font-extrabold text-gray-500 uppercase tracking-wider mb-2.5">
              {t('payMethodSelect')}
            </label>
            <div className="grid grid-cols-3 gap-3">
              <button
                type="button"
                onClick={() => setSelectedPay('Card')}
                className={`p-4 rounded-2xl border-2 text-center flex flex-col items-center justify-center gap-2 transition-all ${
                  selectedPay === 'Card'
                    ? 'border-teal-500 bg-teal-50/70 shadow-sm'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                  selectedPay === 'Card' ? 'bg-teal-500 text-white' : 'bg-gray-100 text-gray-600'
                }`}>
                  <CreditCard className="w-6 h-6" />
                </div>
                <div>
                  <p className="font-bold text-gray-900 text-xs">Bank kartasi</p>
                  <p className="text-[10px] text-gray-400 mt-0.5">Uzcard / Humo</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setSelectedPay('QR')}
                className={`p-4 rounded-2xl border-2 text-center flex flex-col items-center justify-center gap-2 transition-all ${
                  selectedPay === 'QR'
                    ? 'border-teal-500 bg-teal-50/70 shadow-sm'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                  selectedPay === 'QR' ? 'bg-teal-500 text-white' : 'bg-gray-100 text-gray-600'
                }`}>
                  <QrCode className="w-6 h-6" />
                </div>
                <div>
                  <p className="font-bold text-gray-900 text-xs">QR To'lov</p>
                  <p className="text-[10px] text-gray-400 mt-0.5">Payme / Click</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setSelectedPay('Cash')}
                className={`p-4 rounded-2xl border-2 text-center flex flex-col items-center justify-center gap-2 transition-all ${
                  selectedPay === 'Cash'
                    ? 'border-teal-500 bg-teal-50/70 shadow-sm'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                  selectedPay === 'Cash' ? 'bg-teal-500 text-white' : 'bg-gray-100 text-gray-600'
                }`}>
                  <Banknote className="w-6 h-6" />
                </div>
                <div>
                  <p className="font-bold text-gray-900 text-xs">Naqd pul</p>
                  <p className="text-[10px] text-gray-400 mt-0.5">Kassada to'lash</p>
                </div>
              </button>
            </div>
          </div>

          {selectedPay === 'Cash' && (
            <div className="bg-amber-50/70 border border-amber-200 rounded-2xl p-4 space-y-2">
              <label className="block text-xs font-bold text-gray-700">Xaridor bergan summa (so'm)</label>
              <input
                type="number"
                value={paidAmount}
                onChange={e => setPaidAmount(e.target.value)}
                placeholder={String(total)}
                className="input-field font-mono font-bold text-base bg-white"
              />
              {change > 0 && (
                <div className="flex justify-between items-center text-sm font-black text-emerald-700 pt-1">
                  <span>Qaytim:</span>
                  <span>{formatCurrency(change)}</span>
                </div>
              )}
            </div>
          )}

          <div className="bg-gray-50 rounded-2xl p-4 border border-gray-100 space-y-2">
            <div className="flex justify-between text-xs text-gray-500">
              <span>Mahsulotlar:</span>
              <span className="font-bold text-gray-800">{kioskCart.length} xil</span>
            </div>
            <div className="flex justify-between text-xs text-gray-500">
              <span>QQS ({settings.taxRate}%):</span>
              <span className="font-bold text-gray-800">{formatCurrency(tax)}</span>
            </div>
            <div className="flex justify-between items-baseline pt-2 border-t border-gray-200 text-sm font-black text-gray-900">
              <span>{t('total')}:</span>
              <span className="text-xl text-teal-600 font-black">{formatCurrency(total)}</span>
            </div>
          </div>
        </div>

        <div className="p-5 px-6 bg-white border-t border-gray-100 flex gap-3">
          <button type="button" onClick={onClose} className="btn-secondary px-6 py-4 font-bold text-sm">
            {t('cancel')}
          </button>
          <button
            type="button"
            onClick={handlePay}
            disabled={isProcessing}
            className="btn-primary flex-1 py-4 text-base font-extrabold flex items-center justify-center gap-2 shadow-lg shadow-teal-500/20 disabled:opacity-50"
          >
            {isProcessing ? (
              <>
                <RefreshCw className="w-5 h-5 animate-spin" />
                <span>{t('printingReceipt')}</span>
              </>
            ) : (
              <>
                <span>To'lash va Chek chiqarish ({formatCurrency(total)})</span>
                <ArrowRight className="w-5 h-5" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

/* =========================================================================
   5. MAIN MAGAZIN / KIOSK TERMINAL PAGE (Tarozi + Skaner + Chek)
   ========================================================================= */
export default function KioskPage() {
  const navigate = useNavigate();
  const {
    products,
    categories,
    orders,
    setOrders,
    setProducts,
    settings,
    lang,
    setLang,
    t,
    tCat,
    tProd,
    showNotification
  } = useApp();

  const [activeCategory, setActiveCategory] = useState('cat-1');
  const [search, setSearch] = useState('');
  const [kioskCart, setKioskCart] = useState([]);
  const [showCheckout, setShowCheckout] = useState(false);
  const [completedOrderData, setCompletedOrderData] = useState(null);
  const [currentTime, setCurrentTime] = useState(new Date());

  // Tarozi & Skaner state
  const [scaleState, setScaleState] = useState({ open: false, product: null });
  const [showScanner, setShowScanner] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Cart Operations
  const addExactToCart = useCallback((product, qtyToAdd = 1) => {
    setKioskCart(prev => {
      const exists = prev.find(i => i.id === product.id);
      if (exists) {
        return prev.map(i =>
          i.id === product.id
            ? { ...i, quantity: Number((i.quantity + qtyToAdd).toFixed(3)) }
            : i
        );
      }
      return [...prev, { ...product, quantity: qtyToAdd }];
    });
  }, []);

  const handleProductClick = useCallback((product) => {
    if (product.weightBased || product.unit === 'kg') {
      setScaleState({ open: true, product });
    } else {
      playScannerBeep();
      addExactToCart(product, 1);
    }
  }, [addExactToCart]);

  const handleBarcodeScan = useCallback((rawCode) => {
    const q = String(rawCode).trim().toLowerCase();
    const found = products.find(p =>
      (p.barcode && String(p.barcode).toLowerCase() === q) ||
      (p.code && String(p.code).toLowerCase() === q)
    );
    if (!found) return null;

    playScannerBeep();
    if (found.weightBased || found.unit === 'kg') {
      setShowScanner(false);
      setScaleState({ open: true, product: found });
    } else {
      addExactToCart(found, 1);
      showNotification(`Skanerlandi: ${tProd(found.name)}`);
    }
    return found;
  }, [products, addExactToCart, showNotification, tProd]);

  // Global Hardware Barcode Scanner Listener (rapid typing + Enter when not focused in input)
  useEffect(() => {
    let buffer = '';
    let lastTime = 0;

    const onKeyDown = (e) => {
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      const now = Date.now();
      if (now - lastTime > 120) buffer = '';
      lastTime = now;

      if (e.key === 'Enter' && buffer.length >= 4) {
        handleBarcodeScan(buffer);
        buffer = '';
      } else if (/^[0-9a-zA-Z]$/.test(e.key)) {
        buffer += e.key;
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleBarcodeScan]);

  const updateQuantity = (productId, delta) => {
    setKioskCart(prev => {
      return prev
        .map(i => {
          if (i.id === productId) {
            const newQty = Number((i.quantity + delta).toFixed(3));
            return newQty > 0 ? { ...i, quantity: newQty } : null;
          }
          return i;
        })
        .filter(Boolean);
    });
  };

  const clearKioskCart = () => setKioskCart([]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter(p => {
      const matchCat = activeCategory === 'cat-1' || p.category === activeCategory;
      const trans = tProd(p.name).toLowerCase();
      const orig = p.name.toLowerCase();
      const code = p.code ? String(p.code).toLowerCase() : '';
      const barcode = p.barcode ? String(p.barcode).toLowerCase() : '';
      const matchQ = !q || trans.includes(q) || orig.includes(q) || code.includes(q) || barcode.includes(q);
      return matchCat && matchQ;
    });
  }, [products, activeCategory, search, tProd]);

  const subtotal = kioskCart.reduce((s, it) => s + Math.round(it.price * it.quantity), 0);
  const tax = Math.round(subtotal * (settings.taxRate / 100));
  const finalTotal = subtotal + tax;

  const handleOrderCompleted = (data) => {
    const tokenNum = '#A-' + String((orders.length % 99) + 1).padStart(3, '0');
    const newOrder = {
      id: `ord-kiosk-${Date.now()}`,
      orderNumber: `CHK-${1050 + orders.length}`,
      tokenNumber: tokenNum,
      type: 'Magazin',
      status: 'completed',
      customer: `Xaridor (${tokenNum})`,
      items: data.items.map(i => ({ ...i })),
      subtotal: data.subtotal,
      discount: 0,
      tax: data.tax,
      total: data.total,
      paidAmount: data.paidAmount || 0,
      paymentMethod: data.paymentMethod,
      createdAt: new Date().toISOString(),
      cashier: 'Kassa #01',
    };

    // Deduct stock from warehouse
    setProducts(prev => prev.map(p => {
      const cartItem = data.items.find(i => i.id === p.id);
      if (cartItem) {
        return { ...p, stock: Math.max(0, Number((p.stock - cartItem.quantity).toFixed(2))) };
      }
      return p;
    }));

    setOrders(prev => [newOrder, ...prev]);
    setShowCheckout(false);
    setCompletedOrderData({ order: newOrder, tokenNumber: tokenNum });
    clearKioskCart();
    showNotification(`Chek chiqarildi! № ${newOrder.orderNumber}`);
  };

  const languages = [
    { code: 'uz', label: 'UZB' },
    { code: 'ru', label: 'РУС' },
    { code: 'en', label: 'ENG' },
  ];

  return (
    <div className="h-screen w-screen overflow-hidden bg-gray-100 flex flex-col font-sans select-none">
      {/* 1. TOP HEADER */}
      <header className="bg-white px-5 py-3 border-b border-gray-200/80 shadow-sm flex items-center justify-between flex-shrink-0 z-20 gap-3">
        <div className="flex items-center gap-3 flex-shrink-0">
          <div className="w-11 h-11 bg-teal-500 rounded-2xl flex items-center justify-center text-white shadow-md shadow-teal-500/20">
            <Store className="w-6 h-6 stroke-[2.2]" />
          </div>
          <div>
            <h1 className="text-lg font-black text-gray-900 tracking-tight leading-none">
              {settings.storeName || 'Smart Market'}
            </h1>
            <p className="text-[11px] text-teal-600 font-extrabold mt-1 tracking-wider uppercase flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              MAGAZIN KASSA #01
            </p>
          </div>
        </div>

        {/* Center: Search / Barcode Input */}
        <div className="flex-1 max-w-md mx-2">
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Mahsulot, 4 xonali kod yoki shtrix-kod..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter' && search.trim()) {
                  const found = handleBarcodeScan(search);
                  if (found) setSearch('');
                }
              }}
              className="w-full pl-10 pr-9 py-2.5 text-xs bg-gray-100 hover:bg-gray-200/60 focus:bg-white rounded-2xl border border-gray-200/90 focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 transition-all font-medium"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-gray-600 rounded-full"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Right Controls: Tarozi + Skaner + Clock + Lang + Admin */}
        <div className="flex items-center gap-2 flex-shrink-0">
          {/* Tarozi Button */}
          <button
            type="button"
            onClick={() => setScaleState({ open: true, product: null })}
            className="px-3 py-2 rounded-2xl bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200 font-extrabold text-xs flex items-center gap-1.5 transition-all active:scale-95"
            title="Elektron tarozi"
          >
            <Scale className="w-4 h-4 text-amber-600" />
            <span className="hidden sm:inline">Tarozi</span>
          </button>

          {/* Skaner Apparati Button */}
          <button
            type="button"
            onClick={() => setShowScanner(true)}
            className="px-3 py-2 rounded-2xl bg-gray-900 hover:bg-gray-800 text-white font-extrabold text-xs flex items-center gap-1.5 shadow-sm transition-all active:scale-95"
            title="Shtrix-kod skaner apparati"
          >
            <ScanBarcode className="w-4 h-4 text-teal-400" />
            <span className="hidden sm:inline">Skaner</span>
          </button>

          {/* Clock */}
          <div className="hidden xl:flex items-center gap-1.5 px-3 py-1.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-bold text-gray-600">
            <Clock className="w-3.5 h-3.5 text-teal-600" />
            <span>{currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
          </div>

          {/* Language Selector */}
          <div className="flex items-center bg-gray-100 p-1 rounded-2xl border border-gray-200">
            {languages.map(l => (
              <button
                key={l.code}
                type="button"
                onClick={() => setLang(l.code)}
                className={`px-2 py-1 rounded-xl text-xs font-black transition-all ${
                  lang === l.code
                    ? 'bg-teal-500 text-white shadow-sm'
                    : 'text-gray-500 hover:text-gray-900'
                }`}
              >
                {l.label}
              </button>
            ))}
          </div>

          {/* Back to Admin Mode */}
          <button
            type="button"
            onClick={() => navigate('/')}
            className="p-2.5 rounded-2xl border border-gray-200 hover:bg-gray-100 text-gray-500 hover:text-gray-900 transition-colors flex items-center gap-1 text-xs font-bold"
            title={t('backToAdmin')}
          >
            <ShieldCheck className="w-4 h-4 text-teal-600" />
            <span className="hidden xl:inline">{t('backToAdmin')}</span>
          </button>
        </div>
      </header>

      {/* MAIN CONTAINER: LEFT (Products & Categories) + RIGHT (Cart Panel) */}
      <div className="flex-1 flex overflow-hidden">
        {/* LEFT COLUMN */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* CATEGORY TABS - Hammasi skrollsiz sig'adi */}
          <div className="bg-white border-b border-gray-200 px-4 py-2.5 flex flex-wrap items-center gap-1.5 flex-shrink-0 shadow-sm">
            {categories.map(cat => {
              const isActive = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveCategory(cat.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-extrabold whitespace-nowrap transition-all duration-200 flex items-center gap-1.5 active:scale-95 ${
                    isActive
                      ? 'bg-teal-500 text-white shadow-md shadow-teal-500/20'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200/80'
                  }`}
                >
                  <span>{tCat(cat)}</span>
                </button>
              );
            })}
          </div>

          {/* PRODUCT VITRINA */}
          <main className="flex-1 overflow-y-auto p-5">
            <div className="max-w-7xl mx-auto">
              {filteredProducts.length === 0 ? (
                <div className="p-16 text-center text-gray-400">
                  <ShoppingBag className="w-16 h-16 mx-auto mb-3 opacity-30" />
                  <p className="text-base font-bold">{t('noProductsFound')}</p>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {filteredProducts.map(p => {
                    const inCart = kioskCart.find(i => i.id === p.id);
                    const hasDiscount = p.discount > 0;
                    const isKg = p.weightBased || p.unit === 'kg';
                    const finalPrice = hasDiscount
                      ? Math.round(p.price * (1 - p.discount / 100))
                      : p.price;

                    return (
                      <div
                        key={p.id}
                        onClick={() => handleProductClick(p)}
                        className="bg-white rounded-3xl overflow-hidden border border-gray-100 shadow-card hover:shadow-card-hover transition-all duration-200 flex flex-col justify-between cursor-pointer group active:scale-95 relative"
                      >
                        <div className="relative h-40 overflow-hidden bg-gray-100">
                          <img
                            src={p.image}
                            alt={p.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            onError={e => { e.target.src = 'https://via.placeholder.com/300?text=Product'; }}
                          />

                          <span className="absolute top-2.5 left-2.5 bg-gray-950/80 backdrop-blur-sm text-white font-mono text-[10px] font-black px-2 py-0.5 rounded-lg shadow-sm border border-white/20">
                            {p.code || '1001'}
                          </span>

                          {isKg && (
                            <span className="absolute top-2.5 right-2.5 bg-amber-500 text-white text-[10px] font-black px-2 py-0.5 rounded-lg shadow-md flex items-center gap-1">
                              <Scale className="w-3 h-3" /> Tarozi
                            </span>
                          )}

                          {hasDiscount && !isKg && (
                            <span className="absolute top-2.5 right-2.5 bg-rose-500 text-white text-[10px] font-black px-2 py-0.5 rounded-lg shadow-md">
                              -{p.discount}%
                            </span>
                          )}

                          {inCart && (
                            <div className="absolute bottom-2.5 right-2.5 bg-teal-500 text-white font-black text-xs px-2 h-7 rounded-full flex items-center justify-center shadow-lg ring-2 ring-white">
                              {isKg ? `${inCart.quantity} kg` : inCart.quantity}
                            </div>
                          )}
                        </div>

                        <div className="p-3.5 flex-1 flex flex-col justify-between">
                          <div>
                            <h3 className="font-extrabold text-gray-900 text-sm sm:text-base leading-snug line-clamp-1 group-hover:text-teal-600 transition-colors">
                              {tProd(p.name)}
                            </h3>
                            <p className="text-[11px] text-gray-400 mt-0.5 font-mono">
                              {p.barcode || p.code}
                            </p>
                          </div>

                          <div className="mt-3 pt-2.5 border-t border-gray-50 flex items-center justify-between gap-2">
                            <div>
                              <p className="text-sm sm:text-base font-black text-teal-600">
                                {formatCurrency(finalPrice)}
                              </p>
                              <p className="text-[10px] text-gray-400 font-bold">
                                / {isKg ? '1 kg' : 'dona'}
                              </p>
                            </div>

                            {isKg ? (
                              <button
                                type="button"
                                onClick={(e) => { e.stopPropagation(); setScaleState({ open: true, product: p }); }}
                                className="px-3 py-1.5 rounded-2xl bg-amber-500 hover:bg-amber-600 text-white font-extrabold text-xs shadow-md shadow-amber-500/20 flex items-center gap-1 active:scale-95 transition-all"
                              >
                                <Scale className="w-3.5 h-3.5" />
                                <span>Tortish</span>
                              </button>
                            ) : inCart ? (
                              <div
                                className="flex items-center gap-1.5 bg-teal-50 p-1 rounded-2xl border border-teal-200"
                                onClick={e => e.stopPropagation()}
                              >
                                <button
                                  type="button"
                                  onClick={() => updateQuantity(p.id, -1)}
                                  className="w-6 h-6 rounded-xl bg-white text-gray-700 hover:bg-gray-100 flex items-center justify-center shadow-sm"
                                >
                                  <Minus className="w-3 h-3" />
                                </button>
                                <span className="font-black text-teal-700 text-xs w-4 text-center">
                                  {inCart.quantity}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => updateQuantity(p.id, 1)}
                                  className="w-6 h-6 rounded-xl bg-teal-500 text-white hover:bg-teal-600 flex items-center justify-center shadow-sm"
                                >
                                  <Plus className="w-3 h-3" />
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={(e) => { e.stopPropagation(); handleProductClick(p); }}
                                className="px-3 py-1.5 rounded-2xl bg-teal-500 hover:bg-teal-600 text-white font-extrabold text-xs shadow-md shadow-teal-500/20 flex items-center gap-1 active:scale-95 transition-all"
                              >
                                <Plus className="w-3.5 h-3.5 stroke-[3]" />
                                <span>{t('addToCart')}</span>
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </main>
        </div>

        {/* RIGHT COLUMN: CART PANEL */}
        <aside className="w-72 sm:w-80 lg:w-84 bg-white border-l border-gray-200 flex flex-col shadow-xl z-20 flex-shrink-0">
          <div className="p-4 px-5 border-b border-gray-200/80 bg-gray-50/70 flex items-center justify-between flex-shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-teal-500 text-white flex items-center justify-center shadow-sm">
                <ShoppingBag className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-black text-gray-900 text-sm">{t('myOrder')}</h2>
                <p className="text-[11px] text-gray-400 font-medium">{kioskCart.length} xil mahsulot</p>
              </div>
            </div>
            {kioskCart.length > 0 && (
              <button
                type="button"
                onClick={clearKioskCart}
                className="text-[11px] font-bold text-rose-500 hover:text-rose-700 hover:bg-rose-50 px-2.5 py-1.5 rounded-xl transition-colors"
              >
                {t('clearAll')}
              </button>
            )}
          </div>

          {kioskCart.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center p-6 text-center text-gray-400">
              <div className="w-20 h-20 rounded-full bg-gray-50 flex items-center justify-center mb-3 border-2 border-dashed border-gray-200">
                <ShoppingBag className="w-10 h-10 text-gray-300" />
              </div>
              <p className="font-bold text-gray-700 text-sm">Savat hozircha bo'sh</p>
              <p className="text-xs text-gray-400 mt-1 max-w-[220px]">
                Mahsulotni tanlang, <span className="text-teal-600 font-bold">Skaner</span> bilan skanerlang yoki <span className="text-amber-600 font-bold">Tarozi</span>da torting
              </p>
            </div>
          ) : (
            <div className="flex-1 overflow-y-auto p-3.5 space-y-2.5">
              {kioskCart.map(item => {
                const isKg = item.weightBased || item.unit === 'kg';
                const step = isKg ? 0.25 : 1;
                return (
                  <div
                    key={item.id}
                    className="bg-gray-50/90 rounded-2xl p-3 border border-gray-200/70 flex items-center gap-3 shadow-xs"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-12 h-12 rounded-xl object-cover bg-gray-100 flex-shrink-0 border border-gray-200"
                      onError={e => { e.target.src = 'https://via.placeholder.com/60?text=Item'; }}
                    />

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        {item.code && (
                          <span className="bg-gray-900 text-white font-mono text-[9px] font-black px-1.5 py-0.5 rounded">
                            {item.code}
                          </span>
                        )}
                        <p className="font-extrabold text-xs text-gray-900 truncate">
                          {tProd(item.name)}
                        </p>
                      </div>

                      <p className="text-xs font-black text-teal-600 mt-0.5">
                        {formatCurrency(Math.round(item.price * item.quantity))}
                      </p>

                      <div className="flex items-center gap-2 mt-1.5">
                        <div className="flex items-center gap-1 bg-white p-0.5 rounded-xl border border-gray-200 shadow-xs">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.id, -step)}
                            className="w-6 h-6 rounded-lg bg-gray-50 hover:bg-gray-100 text-gray-700 flex items-center justify-center transition-colors"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="font-black text-gray-900 text-[11px] px-1.5 text-center">
                            {isKg ? `${item.quantity} kg` : item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.id, step)}
                            className="w-6 h-6 rounded-lg bg-teal-500 hover:bg-teal-600 text-white flex items-center justify-center transition-colors"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => updateQuantity(item.id, -item.quantity)}
                      className="p-1.5 text-gray-400 hover:text-rose-500 rounded-xl hover:bg-rose-50 transition-colors"
                      title={t('delete')}
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {/* Cart Footer */}
          <div className="p-4 px-5 bg-gray-50/90 border-t border-gray-200 space-y-3 flex-shrink-0">
            <div className="space-y-1.5 text-xs text-gray-500">
              <div className="flex justify-between">
                <span>Oraliq jami:</span>
                <span className="font-bold text-gray-800">{formatCurrency(subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span>QQS ({settings.taxRate}%):</span>
                <span className="font-bold text-gray-800">{formatCurrency(tax)}</span>
              </div>
              <div className="flex justify-between items-baseline pt-2 border-t border-gray-200 text-sm font-black text-gray-900">
                <span>Jami:</span>
                <span className="text-xl text-teal-600 font-black">{formatCurrency(finalTotal)}</span>
              </div>
            </div>

            <button
              type="button"
              disabled={kioskCart.length === 0}
              onClick={() => setShowCheckout(true)}
              className="w-full btn-primary py-4 text-sm font-black rounded-2xl flex items-center justify-center gap-2 shadow-lg shadow-teal-500/20 disabled:opacity-40 disabled:cursor-not-allowed active:scale-98 transition-all"
            >
              <span>To'lov va Chek chiqarish</span>
              <ArrowRight className="w-4 h-4 stroke-[2.5]" />
            </button>
          </div>
        </aside>
      </div>

      {/* MODALS */}
      <ScaleModal
        isOpen={scaleState.open}
        initialProduct={scaleState.product}
        products={products}
        onClose={() => setScaleState({ open: false, product: null })}
        onAddWeighed={(prod, kg) => {
          addExactToCart(prod, kg);
          showNotification(`${tProd(prod.name)}: ${kg} kg qo'shildi`);
        }}
        tProd={tProd}
      />

      <ScannerModal
        isOpen={showScanner}
        products={products}
        onClose={() => setShowScanner(false)}
        onScanCode={handleBarcodeScan}
        tProd={tProd}
      />

      <KioskCheckoutModal
        isOpen={showCheckout}
        onClose={() => setShowCheckout(false)}
        kioskCart={kioskCart}
        onOrderCompleted={handleOrderCompleted}
        t={t}
      />

      {completedOrderData && (
        <KioskTicketModal
          order={completedOrderData.order}
          tokenNumber={completedOrderData.tokenNumber}
          onClose={() => setCompletedOrderData(null)}
          t={t}
          tProd={tProd}
        />
      )}
    </div>
  );
}
