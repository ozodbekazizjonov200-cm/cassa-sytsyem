import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { formatCurrency, formatDate } from '../data/initialData';
import { Search, Eye, X, Filter, CheckCircle, XCircle, Clock } from 'lucide-react';

const STATUS_COLORS = {
  completed: 'bg-green-100 text-green-700',
  pending: 'bg-amber-100 text-amber-700',
  cancelled: 'bg-red-100 text-red-600',
};

function OrderDetailModal({ order, onClose, onUpdateStatus, t, tProd }) {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md animate-fadeIn max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-5 border-b border-gray-100">
          <div>
            <h3 className="font-bold text-gray-800">{order.orderNumber}</h3>
            <p className="text-xs text-gray-400 mt-0.5">{formatDate(order.createdAt)}</p>
          </div>
          <button onClick={onClose}><X className="w-5 h-5 text-gray-400 hover:text-gray-600" /></button>
        </div>
        <div className="p-5 space-y-4">
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div><p className="text-gray-400">{t('customer')}</p><p className="font-medium text-gray-700">{order.customer}</p></div>
            <div><p className="text-gray-400">{t('type')}</p><p className="font-medium text-gray-700">{order.type}</p></div>
            <div><p className="text-gray-400">{t('paymentMethod')}</p><p className="font-medium text-gray-700">{order.paymentMethod === 'Cash' ? t('cash') : order.paymentMethod === 'Card' ? t('card') : order.paymentMethod}</p></div>
            <div><p className="text-gray-400">{t('roleCashier')}</p><p className="font-medium text-gray-700">{order.cashier}</p></div>
          </div>

          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase mb-2">{t('products')}</p>
            <div className="space-y-2">
              {order.items.map((item, i) => (
                <div key={i} className="flex items-center gap-2 text-sm">
                  <img src={item.image} alt={item.name} className="w-8 h-8 rounded-lg object-cover"
                    onError={e => { e.target.src = 'https://via.placeholder.com/32?text=?'; }} />
                  <span className="flex-1 text-gray-700">{tProd(item.name)}</span>
                  <span className="text-gray-400">x{item.quantity}</span>
                  <span className="font-medium text-gray-700">{formatCurrency(item.price * item.quantity)}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="border-t border-gray-100 pt-3 space-y-1.5 text-sm">
            <div className="flex justify-between text-gray-500"><span>{t('subtotal')}</span><span>{formatCurrency(order.subtotal)}</span></div>
            {order.discount > 0 && <div className="flex justify-between text-green-600"><span>{t('discount')}</span><span>-{formatCurrency(order.discount)}</span></div>}
            <div className="flex justify-between text-gray-500"><span>{t('tax')}</span><span>{formatCurrency(order.tax)}</span></div>
            <div className="flex justify-between font-bold text-gray-800"><span>{t('total')}</span><span className="text-teal-600">{formatCurrency(order.total)}</span></div>
          </div>

          {order.status === 'pending' && (
            <div className="flex gap-2 pt-2">
              <button onClick={() => onUpdateStatus(order.id, 'completed')} className="btn-primary flex-1 flex items-center justify-center gap-1.5">
                <CheckCircle className="w-4 h-4" /> {t('confirm')}
              </button>
              <button onClick={() => onUpdateStatus(order.id, 'cancelled')} className="btn-danger flex-1 flex items-center justify-center gap-1.5">
                <XCircle className="w-4 h-4" /> {t('cancel')}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function OrdersPage() {
  const { orders, updateOrderStatus, t, tProd } = useApp();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);

  const filtered = useMemo(() => {
    return orders.filter(o => {
      const matchSearch = o.orderNumber.toLowerCase().includes(search.toLowerCase()) ||
        o.customer.toLowerCase().includes(search.toLowerCase());
      const matchStatus = statusFilter === 'all' || o.status === statusFilter;
      const matchDate = !dateFilter || o.createdAt.startsWith(dateFilter);
      return matchSearch && matchStatus && matchDate;
    });
  }, [orders, search, statusFilter, dateFilter]);

  const counts = useMemo(() => ({
    all: orders.length,
    completed: orders.filter(o => o.status === 'completed').length,
    pending: orders.filter(o => o.status === 'pending').length,
    cancelled: orders.filter(o => o.status === 'cancelled').length,
  }), [orders]);

  return (
    <div className="h-full overflow-y-auto p-6 pb-28">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-gray-800">Orders</h2>
          <p className="text-sm text-gray-500">{orders.length} total orders</p>
        </div>
      </div>

      {/* Status Tabs */}
      <div className="flex gap-2 mb-5 flex-wrap">
        {[['all', 'All'], ['completed', 'Completed'], ['pending', 'Pending'], ['cancelled', 'Cancelled']].map(([v, l]) => (
          <button key={v} onClick={() => setStatusFilter(v)}
            className={`tab-btn ${statusFilter === v ? 'active' : ''}`}>
            {l} <span className={`ml-1.5 text-xs px-1.5 py-0.5 rounded-full ${statusFilter === v ? 'bg-white/30 text-white' : 'bg-gray-200 text-gray-600'}`}>{counts[v]}</span>
          </button>
        ))}
      </div>

      {/* Filters */}
      <div className="flex gap-3 mb-5">
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input type="text" placeholder="Search order or customer..." value={search}
            onChange={e => setSearch(e.target.value)} className="input-field pl-9" />
        </div>
        <input type="date" value={dateFilter} onChange={e => setDateFilter(e.target.value)} className="input-field w-44" />
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-card overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-100">
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Order</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Customer</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Type</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Items</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Total</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Status</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Date</th>
              <th className="text-right px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {filtered.map(order => (
              <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-4 py-3 font-medium text-gray-700">{order.orderNumber}</td>
                <td className="px-4 py-3 text-gray-600">{order.customer}</td>
                <td className="px-4 py-3"><span className="badge bg-blue-50 text-blue-600">{order.type}</span></td>
                <td className="px-4 py-3 text-gray-500">{order.items.length} items</td>
                <td className="px-4 py-3 font-semibold text-gray-700">{formatCurrency(order.total)}</td>
                <td className="px-4 py-3">
                  <span className={`badge ${STATUS_COLORS[order.status] || 'bg-gray-100 text-gray-600'}`}>
                    {order.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-gray-400 text-xs">{new Date(order.createdAt).toLocaleDateString()}</td>
                <td className="px-4 py-3 text-right">
                  <button onClick={() => setSelectedOrder(order)} className="p-1.5 text-blue-500 hover:bg-blue-50 rounded-lg transition-colors">
                    <Eye className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div className="flex flex-col items-center justify-center py-12 text-gray-400">
            <Clock className="w-10 h-10 mb-2 opacity-30" />
            <p>{t('noSalesPeriod')}</p>
          </div>
        )}
      </div>

      {selectedOrder && (
        <OrderDetailModal
          order={selectedOrder}
          onClose={() => setSelectedOrder(null)}
          onUpdateStatus={(id, status) => { updateOrderStatus(id, status); setSelectedOrder(null); }}
          t={t}
          tProd={tProd}
        />
      )}
    </div>
  );
}

