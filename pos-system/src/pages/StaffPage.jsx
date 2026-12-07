import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { formatCurrency } from '../data/initialData';
import { Plus, Edit2, Trash2, User, Shield, X, Wallet } from 'lucide-react';

function StaffModal({ member, onSave, onClose, t }) {
  const [form, setForm] = useState({
    name: member?.name || '',
    username: member?.username || '',
    password: member?.password || '',
    salary: member?.salary !== undefined ? member.salary : 3500000,
    email: member?.email || '',
    phone: member?.phone || '',
    role: member?.role === 'admin' ? 'admin' : 'cashier',
    status: 'active',
  });

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-fadeIn">
      <div className="bg-white rounded-3xl shadow-2xl p-6 w-full max-w-md">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-extrabold text-gray-900 text-base">
              {member ? t('edit') : t('addStaff')}
            </h3>
            <p className="text-xs text-gray-400">
              {member?.role === 'admin' ? t('roleAdmin') : t('roleCashier')}
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-xl bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-500"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1">{t('fullName')} *</label>
              <input
                required
                value={form.name}
                onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                className="input-field"
                placeholder="Ism Familiya"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1">{t('username')} *</label>
              <input
                required
                value={form.username}
                onChange={e => setForm(f => ({ ...f, username: e.target.value }))}
                className="input-field"
                placeholder="kassir1"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1">{t('password')} *</label>
              <input
                required
                type="password"
                value={form.password}
                onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                className="input-field"
                placeholder="••••"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1">Oylik maosh (so'm) *</label>
              <input
                required
                type="number"
                min="0"
                step="100000"
                value={form.salary}
                onChange={e => setForm(f => ({ ...f, salary: Number(e.target.value) || 0 }))}
                className="input-field font-bold text-teal-700"
                placeholder="3500000"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1">{t('email')}</label>
              <input
                type="email"
                value={form.email}
                onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                className="input-field"
                placeholder="email@pos.uz"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1">{t('phone')}</label>
              <input
                value={form.phone}
                onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
                className="input-field"
                placeholder="+998 90 ..."
              />
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              onClick={() => form.name && form.username && form.password && onSave(form)}
              className="btn-primary flex-1 py-3 font-bold"
            >
              {member ? t('saveChanges') : t('addStaff')}
            </button>
            <button onClick={onClose} className="btn-secondary px-5 py-3 font-bold">
              {t('cancel')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function StaffPage() {
  const { staff, addStaff, updateStaff, deleteStaff, currentUser, t } = useApp();
  const [showModal, setShowModal] = useState(false);
  const [editMember, setEditMember] = useState(null);

  if (currentUser?.role !== 'admin') {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center text-gray-400">
          <Shield className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p className="font-medium">{t('accessDenied')}</p>
          <p className="text-sm">{t('adminOnly')}</p>
        </div>
      </div>
    );
  }

  const totalPayroll = staff.reduce((sum, m) => sum + (Number(m.salary) || 0), 0);

  return (
    <div className="h-full overflow-y-auto p-6 pb-28 space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h2 className="text-xl font-bold text-gray-800">{t('staffTitle')}</h2>
          <p className="text-sm text-gray-500">{staff.length} {t('staffCount')}</p>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-2.5 bg-white px-4 py-2.5 rounded-2xl border border-gray-100 shadow-card">
            <div className="w-8 h-8 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center">
              <Wallet className="w-4 h-4" />
            </div>
            <div>
              <p className="text-[10px] font-bold text-gray-400 uppercase">Jami oylik fondi</p>
              <p className="text-sm font-black text-teal-600">{formatCurrency(totalPayroll)}</p>
            </div>
          </div>

          <button
            onClick={() => { setEditMember(null); setShowModal(true); }}
            className="btn-primary flex items-center gap-2 py-2.5 px-4"
          >
            <Plus className="w-4 h-4" /> {t('addStaff')}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {staff.map(member => (
          <div key={member.id} className="card hover:shadow-card-hover transition-all flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${member.role === 'admin' ? 'bg-purple-100' : 'bg-teal-100'}`}>
                  <span className="text-lg font-bold text-gray-700">{member.name.charAt(0)}</span>
                </div>
                <div>
                  <p className="font-semibold text-gray-800">{member.name}</p>
                  <span className={`badge ${member.role === 'admin' ? 'bg-purple-100 text-purple-700' : 'bg-teal-100 text-teal-700'}`}>
                    {member.role === 'admin' ? t('roleAdmin') : t('roleCashier')}
                  </span>
                </div>
              </div>

              {/* Monthly Salary Box */}
              <div className="bg-teal-50/70 border border-teal-100 rounded-xl p-3 mb-4 flex items-center justify-between">
                <span className="text-xs font-bold text-gray-500">Oylik maosh:</span>
                <span className="text-sm font-black text-teal-700">
                  {formatCurrency(Number(member.salary) || 0)}
                </span>
              </div>

              <div className="space-y-1.5 text-sm text-gray-500 mb-4">
                <div className="flex items-center gap-2">
                  <User className="w-3.5 h-3.5" />
                  <span>@{member.username}</span>
                </div>
                {member.email && <p className="text-xs">{member.email}</p>}
                {member.phone && <p className="text-xs">{member.phone}</p>}
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => { setEditMember(member); setShowModal(true); }}
                className="flex-1 py-1.5 text-xs font-medium bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 flex items-center justify-center gap-1"
              >
                <Edit2 className="w-3 h-3" /> {t('edit')}
              </button>
              {member.id !== currentUser?.id && (
                <button
                  onClick={() => { if (confirm('Xodimni o\'chirishni tasdiqlaysizmi?')) deleteStaff(member.id); }}
                  className="flex-1 py-1.5 text-xs font-medium bg-red-50 text-red-500 rounded-lg hover:bg-red-100 flex items-center justify-center gap-1"
                >
                  <Trash2 className="w-3 h-3" /> {t('delete')}
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <StaffModal
          member={editMember}
          t={t}
          onSave={(data) => {
            editMember ? updateStaff(editMember.id, data) : addStaff(data);
            setShowModal(false);
          }}
          onClose={() => setShowModal(false)}
        />
      )}
    </div>
  );
}
