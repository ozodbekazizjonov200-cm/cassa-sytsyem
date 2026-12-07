import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { formatCurrency, formatDate } from '../data/initialData';
import { Plus, Edit2, Trash2, Search, User, Phone, Mail, Eye, X } from 'lucide-react';

function CustomerModal({ customer, onSave, onClose, t }) {
  const [form, setForm] = useState({
    name: customer?.name || '', phone: customer?.phone || '',
    email: customer?.email || '', address: customer?.address || '',
  });
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl shadow-2xl p-6 w-80 animate-fadeIn">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-gray-800">{customer ? t('edit') : t('addCustomer')}</h3>
          <button onClick={onClose}><X className="w-5 h-5 text-gray-400" /></button>
        </div>
        <div className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">{t('fullName')} *</label>
            <input required value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} className="input-field" placeholder="Ism Familiya" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">{t('phone')} *</label>
            <input required value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} className="input-field" placeholder="+998 90 000 00 00" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">{t('email')}</label>
            <input type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} className="input-field" placeholder="email@example.com" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">{t('address')}</label>
            <input value={form.address} onChange={e => setForm(f => ({ ...f, address: e.target.value }))} className="input-field" placeholder="" />
          </div>
          <div className="flex gap-3 pt-2">
            <button onClick={() => form.name && form.phone && onSave(form)} className="btn-primary flex-1">
              {customer ? t('saveChanges') : t('addCustomer')}
            </button>
            <button onClick={onClose} className="btn-secondary px-4">{t('cancel')}</button>
          </div>
        </div>
      </div>
    </div>
  );
}

function CustomerDetailModal({ customer, orders, onClose, t }) {
  const customerOrders = orders.filter(o => o.customerId === customer.id || o.customer === customer.name);
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md animate-fadeIn max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-5 border-b border-gray-100">
          <h3 className="font-bold text-gray-800">{customer.name}</h3>
          <button onClick={onClose}><X className="w-5 h-5 text-gray-400" /></button>
        </div>
        <div className="p-5 space-y-4">
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div><p className="text-gray-400 text-xs">{t('phone')}</p><p className="font-medium text-gray-700">{customer.phone}</p></div>
            <div><p className="text-gray-400 text-xs">{t('email')}</p><p className="font-medium text-gray-700">{customer.email || '-'}</p></div>
            <div><p className="text-gray-400 text-xs">{t('address')}</p><p className="font-medium text-gray-700">{customer.address || '-'}</p></div>
            <div><p className="text-gray-400 text-xs">{t('customerSince')}</p><p className="font-medium text-gray-700">{new Date(customer.createdAt).toLocaleDateString()}</p></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-teal-50 rounded-xl p-3 text-center">
              <p className="text-2xl font-bold text-teal-600">{customer.totalOrders}</p>
              <p className="text-xs text-gray-500">{t('totalOrders')}</p>
            </div>
            <div className="bg-blue-50 rounded-xl p-3 text-center">
              <p className="text-lg font-bold text-blue-600">{formatCurrency(customer.totalSpent)}</p>
              <p className="text-xs text-gray-500">{t('totalSpent')}</p>
            </div>
          </div>
          {customerOrders.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase mb-2">{t('recentOrders')}</p>
              <div className="space-y-2">
                {customerOrders.slice(0, 5).map(o => (
                  <div key={o.id} className="flex items-center justify-between text-sm bg-gray-50 rounded-lg px-3 py-2">
                    <span className="font-medium text-gray-700">{o.orderNumber}</span>
                    <span className="text-teal-600">{formatCurrency(o.total)}</span>
                    <span className="text-xs text-gray-400">{new Date(o.createdAt).toLocaleDateString()}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function CustomersPage() {
  const { customers, orders, addCustomer, updateCustomer, deleteCustomer, t } = useApp();
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editCust, setEditCust] = useState(null);
  const [viewCust, setViewCust] = useState(null);

  const filtered = customers.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.phone.includes(search)
  );

  return (
    <div className="h-full overflow-y-auto p-6 pb-28">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-gray-800">{t('customers')}</h2>
          <p className="text-sm text-gray-500">{customers.length} {t('customersCount')}</p>
        </div>
        <button onClick={() => { setEditCust(null); setShowModal(true); }} className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" /> {t('addCustomer')}
        </button>
      </div>

      <div className="relative mb-5 max-w-xs">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input type="text" placeholder={t('searchByNameOrPhone')} value={search}
          onChange={e => setSearch(e.target.value)} className="input-field pl-9" />
      </div>

      <div className="bg-white rounded-2xl shadow-card overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-100">
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">{t('customer')}</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">{t('phone')}</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">{t('totalOrders')}</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">{t('totalSpent')}</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">{t('joined')}</th>
              <th className="text-right px-4 py-3 text-xs font-semibold text-gray-500 uppercase">{t('actions')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {filtered.map(customer => (
              <tr key={customer.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 bg-teal-100 rounded-full flex items-center justify-center">
                      <span className="text-sm font-bold text-teal-600">{customer.name.charAt(0)}</span>
                    </div>
                    <div>
                      <p className="font-medium text-gray-800">{customer.name}</p>
                      <p className="text-xs text-gray-400">{customer.email}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 text-gray-600">{customer.phone}</td>
                <td className="px-4 py-3"><span className="badge bg-teal-50 text-teal-700">{customer.totalOrders}</span></td>
                <td className="px-4 py-3 font-semibold text-gray-700">{formatCurrency(customer.totalSpent)}</td>
                <td className="px-4 py-3 text-gray-400 text-xs">{new Date(customer.createdAt).toLocaleDateString()}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-end gap-1">
                    <button onClick={() => setViewCust(customer)} className="p-1.5 text-teal-500 hover:bg-teal-50 rounded-lg"><Eye className="w-4 h-4" /></button>
                    <button onClick={() => { setEditCust(customer); setShowModal(true); }} className="p-1.5 text-blue-500 hover:bg-blue-50 rounded-lg"><Edit2 className="w-4 h-4" /></button>
                    <button onClick={() => { if (confirm('Delete customer?')) deleteCustomer(customer.id); }} className="p-1.5 text-red-400 hover:bg-red-50 rounded-lg"><Trash2 className="w-4 h-4" /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div className="flex flex-col items-center justify-center py-12 text-gray-400">
            <User className="w-10 h-10 mb-2 opacity-30" />
            <p>{t('noCustomersFound')}</p>
          </div>
        )}
      </div>

      {showModal && (
        <CustomerModal
          customer={editCust}
          t={t}
          onSave={(data) => { editCust ? updateCustomer(editCust.id, data) : addCustomer(data); setShowModal(false); }}
          onClose={() => setShowModal(false)}
        />
      )}
      {viewCust && <CustomerDetailModal customer={viewCust} orders={orders} t={t} onClose={() => setViewCust(null)} />}
    </div>
  );
}
