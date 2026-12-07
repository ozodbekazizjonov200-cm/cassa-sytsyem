import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Settings, Store, DollarSign, FileText, User, Palette, Save, Shield } from 'lucide-react';

export default function SettingsPage() {
  const { settings, updateSettings, currentUser, updateStaff, staff, showNotification, t } = useApp();
  const [form, setForm] = useState({ ...settings });
  const [profileForm, setProfileForm] = useState({
    name: currentUser?.name || '',
    email: currentUser?.email || '',
    phone: currentUser?.phone || '',
    newPassword: '',
  });
  const [activeTab, setActiveTab] = useState('store');

  const handleSaveSettings = () => updateSettings(form);

  const handleSaveProfile = () => {
    const updates = { name: profileForm.name, email: profileForm.email, phone: profileForm.phone };
    if (profileForm.newPassword) updates.password = profileForm.newPassword;
    updateStaff(currentUser.id, updates);
    showNotification('Profile updated!');
  };

  const tabs = [
    { id: 'store', label: t('store'), icon: Store },
    { id: 'payments', label: t('taxPricing'), icon: DollarSign },
    { id: 'receipt', label: t('receipt'), icon: FileText },
    { id: 'profile', label: t('profile'), icon: User },
  ];

  return (
    <div className="h-full overflow-y-auto p-6 pb-28 max-w-3xl">
      <div className="mb-6">
        <h2 className="text-xl font-bold text-gray-800">{t('settingsTitle')}</h2>
        <p className="text-sm text-gray-500">{t('settingsSub')}</p>
      </div>

      <div className="flex gap-2 mb-6 border-b border-gray-100 pb-3">
        {tabs.map(tab => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium transition-all
              ${activeTab === tab.id ? 'bg-teal-500 text-white' : 'text-gray-500 hover:bg-gray-100'}`}>
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'store' && (
        <div className="card space-y-4">
          <h3 className="font-semibold text-gray-700 flex items-center gap-2"><Store className="w-4 h-4" /> {t('storeInfo')}</h3>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">{t('storeName')}</label>
            <input value={form.storeName} onChange={e => setForm(f => ({ ...f, storeName: e.target.value }))} className="input-field" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">{t('address')}</label>
            <input value={form.storeAddress} onChange={e => setForm(f => ({ ...f, storeAddress: e.target.value }))} className="input-field" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">{t('phone')}</label>
            <input value={form.storePhone} onChange={e => setForm(f => ({ ...f, storePhone: e.target.value }))} className="input-field" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">{t('currency')}</label>
            <select value={form.currency} onChange={e => setForm(f => ({ ...f, currency: e.target.value }))} className="input-field">
              <option value="UZS">UZS (O'zbek so'mi)</option>
              <option value="USD">USD (US Dollar)</option>
              <option value="EUR">EUR (Euro)</option>
              <option value="RUB">RUB (Рубль)</option>
            </select>
          </div>
          <button onClick={handleSaveSettings} className="btn-primary flex items-center gap-2">
            <Save className="w-4 h-4" /> {t('saveSettings')}
          </button>
        </div>
      )}

      {activeTab === 'payments' && (
        <div className="card space-y-4">
          <h3 className="font-semibold text-gray-700 flex items-center gap-2"><DollarSign className="w-4 h-4" /> {t('taxPricing')}</h3>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">{t('taxRate')}</label>
            <input type="number" min="0" max="100" value={form.taxRate} onChange={e => setForm(f => ({ ...f, taxRate: Number(e.target.value) }))} className="input-field" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">{t('defaultDiscount')}</label>
            <input type="number" min="0" max="100" value={form.discount} onChange={e => setForm(f => ({ ...f, discount: Number(e.target.value) }))} className="input-field" />
          </div>
          <button onClick={handleSaveSettings} className="btn-primary flex items-center gap-2">
            <Save className="w-4 h-4" /> {t('saveSettings')}
          </button>
        </div>
      )}

      {activeTab === 'receipt' && (
        <div className="card space-y-4">
          <h3 className="font-semibold text-gray-700 flex items-center gap-2"><FileText className="w-4 h-4" /> {t('receipt')}</h3>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">{t('receiptFooterMessage')}</label>
            <textarea value={form.receiptFooter} onChange={e => setForm(f => ({ ...f, receiptFooter: e.target.value }))}
              className="input-field resize-none" rows={3} placeholder="" />
          </div>
          <div className="p-4 bg-gray-50 rounded-xl text-xs font-mono text-gray-600">
            <p className="font-bold text-center text-sm mb-1">{form.storeName}</p>
            <p className="text-center">{form.storeAddress}</p>
            <p className="text-center">{form.storePhone}</p>
            <div className="border-t border-dashed border-gray-300 my-2" />
            <p className="text-center text-gray-400">... {t('items')} ...</p>
            <div className="border-t border-dashed border-gray-300 my-2" />
            <p className="text-center italic">{form.receiptFooter}</p>
          </div>
          <button onClick={handleSaveSettings} className="btn-primary flex items-center gap-2">
            <Save className="w-4 h-4" /> {t('saveSettings')}
          </button>
        </div>
      )}

      {activeTab === 'profile' && (
        <div className="card space-y-4">
          <h3 className="font-semibold text-gray-700 flex items-center gap-2"><User className="w-4 h-4" /> {t('myProfile')}</h3>
          <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl">
            <div className="w-14 h-14 bg-teal-100 rounded-xl flex items-center justify-center">
              <span className="text-2xl font-bold text-teal-600">{currentUser?.name?.charAt(0)}</span>
            </div>
            <div>
              <p className="font-semibold text-gray-800">{currentUser?.name}</p>
              <span className={`badge ${currentUser?.role === 'admin' ? 'bg-purple-100 text-purple-700' : 'bg-teal-100 text-teal-700'}`}>
                {currentUser?.role === 'admin' ? t('roleAdmin') : t('roleCashier')}
              </span>
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">{t('fullName')}</label>
            <input value={profileForm.name} onChange={e => setProfileForm(f => ({ ...f, name: e.target.value }))} className="input-field" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">{t('email')}</label>
            <input type="email" value={profileForm.email} onChange={e => setProfileForm(f => ({ ...f, email: e.target.value }))} className="input-field" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">{t('phone')}</label>
            <input value={profileForm.phone} onChange={e => setProfileForm(f => ({ ...f, phone: e.target.value }))} className="input-field" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">{t('newPasswordOptional')}</label>
            <input type="password" value={profileForm.newPassword} onChange={e => setProfileForm(f => ({ ...f, newPassword: e.target.value }))} className="input-field" placeholder="" />
          </div>
          <button onClick={handleSaveProfile} className="btn-primary flex items-center gap-2">
            <Save className="w-4 h-4" /> {t('saveProfile')}
          </button>
        </div>
      )}
    </div>
  );
}
