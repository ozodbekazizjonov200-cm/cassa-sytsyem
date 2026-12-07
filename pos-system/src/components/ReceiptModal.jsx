import React, { useRef } from 'react';
import { useApp } from '../context/AppContext';
import { formatCurrency, formatDate } from '../data/initialData';
import { X, Printer, Check, QrCode } from 'lucide-react';

export function printReceiptHtml(htmlContent, title = 'Chek') {
  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  document.body.appendChild(iframe);

  const doc = iframe.contentWindow?.document || iframe.contentDocument;
  doc.open();
  doc.write(`
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8" />
        <title>${title}</title>
        <style>
          @page { size: 80mm auto; margin: 3mm; }
          * { box-sizing: border-box; margin: 0; padding: 0; }
          body {
            font-family: 'Courier New', Consolas, monospace;
            font-size: 11px;
            line-height: 1.45;
            color: #000;
            width: 74mm;
            margin: 0 auto;
            padding: 6px;
          }
          .center { text-align: center; }
          .right { text-align: right; }
          .bold { font-weight: 700; }
          .black { font-weight: 900; }
          .upper { text-transform: uppercase; }
          .divider { border-top: 1px dashed #000; margin: 7px 0; }
          .double-divider { border-top: 2px solid #000; margin: 7px 0; }
          .row { display: flex; justify-content: space-between; align-items: baseline; gap: 6px; }
          .item-block { margin-bottom: 6px; }
          .sub { font-size: 10px; color: #222; padding-left: 8px; }
          .total-row { font-size: 14px; font-weight: 900; }
          .barcode-bars {
            display: flex; justify-content: center; align-items: stretch;
            height: 28px; gap: 1.5px; margin: 6px auto 2px;
          }
          .bar-thin { width: 1.5px; background: #000; }
          .bar-thick { width: 3px; background: #000; }
          .bar-gap { width: 2px; background: transparent; }
          svg { width: 52px; height: 52px; }
        </style>
      </head>
      <body>${htmlContent}</body>
    </html>
  `);
  doc.close();

  setTimeout(() => {
    try {
      iframe.contentWindow.focus();
      iframe.contentWindow.print();
    } catch {
      window.print();
    }
    setTimeout(() => {
      if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
    }, 2000);
  }, 150);
}

const BARCODE_PATTERN = [3, 1, 2, 1, 1, 3, 2, 1, 3, 1, 1, 2, 3, 1, 2, 1, 3, 2, 1, 1, 3, 1, 2, 1, 3, 1, 2, 2, 1, 3];

export default function ReceiptModal({ order, onClose }) {
  const { settings, t, tProd } = useApp();
  const printRef = useRef(null);

  const fiscalCode = order.fiscalCode || `284${String(order.orderNumber || '1001').replace(/\D/g, '').padStart(4, '0')}${String(new Date(order.createdAt).getTime()).slice(-5)}`;
  const nkmNumber = 'LG4200918472';

  const payLabel =
    order.paymentMethod === 'Cash' ? t('cash') :
    order.paymentMethod === 'Card' ? t('card') :
    order.paymentMethod;

  const handlePrint = () => {
    if (!printRef.current) return;
    printReceiptHtml(printRef.current.innerHTML, `Chek-${order.orderNumber}`);
  };

  return (
    <div className="fixed inset-0 bg-black/65 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fadeIn">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden flex flex-col max-h-[92vh]">
        <div className="flex items-center justify-between p-4 px-5 border-b border-gray-100 bg-teal-500 text-white">
          <h3 className="font-extrabold text-sm flex items-center gap-2">
            <Check className="w-4 h-4 stroke-[3]" />
            <span>{t('orderComplete')} — {order.orderNumber}</span>
          </h3>
          <button onClick={onClose} className="p-1.5 rounded-full bg-white/20 hover:bg-white/30 text-white transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Authentic 80mm Thermal Paper Receipt */}
        <div className="p-5 overflow-y-auto flex-1 bg-gray-200/80">
          <div className="max-w-[330px] mx-auto shadow-lg rounded-sm overflow-hidden">
            {/* Top thermal paper edge */}
            <div className="h-2 bg-[#fffdf7] border-b border-dashed border-gray-300" />

            <div
              ref={printRef}
              id="receipt-print"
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
                  <span>Kassa / Kassir:</span>
                  <span className="font-bold">#01 • {order.cashier || 'Admin'}</span>
                </div>
              </div>

              <div className="divider border-t border-dashed border-gray-500 my-2" />

              {/* Column Header */}
              <div className="row flex justify-between text-[10px] font-bold uppercase text-gray-600">
                <span>Mahsulot</span>
                <span>Summa</span>
              </div>

              {/* Itemized List */}
              <div className="space-y-2 py-1">
                {order.items.map((item, i) => {
                  const isKg = item.weightBased || item.unit === 'kg';
                  const qtyStr = isKg ? `${Number(item.quantity).toFixed(3)} kg` : `${item.quantity} dona`;
                  const lineTotal = Math.round(item.price * item.quantity);
                  const itemVat = Math.round(lineTotal * (settings.taxRate / (100 + settings.taxRate)));
                  return (
                    <div key={i} className="item-block space-y-0.5">
                      <div className="row flex justify-between items-start gap-2">
                        <span className="font-bold text-gray-950">
                          {i + 1}. {tProd(item.name)}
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
                  <span>{t('subtotal')}:</span>
                  <span>{formatCurrency(order.subtotal)}</span>
                </div>
                {order.discount > 0 && (
                  <div className="row flex justify-between font-bold">
                    <span>{t('discount')}:</span>
                    <span>-{formatCurrency(order.discount)}</span>
                  </div>
                )}
                <div className="row flex justify-between">
                  <span>QQS ({settings.taxRate}%):</span>
                  <span>{formatCurrency(order.tax)}</span>
                </div>
                <div className="double-divider border-t-2 border-gray-950 pt-1.5 mt-1 row flex justify-between items-baseline text-sm font-black">
                  <span>{t('total').toUpperCase()}:</span>
                  <span>{formatCurrency(order.total)}</span>
                </div>
              </div>

              <div className="divider border-t border-dashed border-gray-500 my-2" />

              {/* Payment */}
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

                {/* Barcode lines */}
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

        <div className="flex gap-3 p-4 bg-white border-t border-gray-100">
          <button onClick={handlePrint} className="btn-primary flex-1 flex items-center justify-center gap-2 py-3 font-bold">
            <Printer className="w-4 h-4" />
            <span>{t('printReceipt')}</span>
          </button>
          <button onClick={onClose} className="btn-secondary px-6 py-3 font-bold">
            {t('close')}
          </button>
        </div>
      </div>
    </div>
  );
}
