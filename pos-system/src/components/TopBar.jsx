import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { LogOut, User, ChevronDown, AlertTriangle, Globe } from 'lucide-react';

export default function TopBar({ titleKey, fallbackTitle }) {
  const { currentUser, logout, getLowStockProducts, lang, setLang, t } = useApp();
  const [showMenu, setShowMenu] = useState(false);
  const lowStock = getLowStockProducts();

  const title = titleKey ? t(titleKey) : fallbackTitle;

  const languages = [
    { code: 'uz', label: 'UZB', flag: "O'zb" },
    { code: 'ru', label: 'РУС', flag: 'Рус' },
    { code: 'en', label: 'ENG', flag: 'Eng' },
  ];

  return (
    <div className="flex items-center justify-between px-6 py-3 bg-white border-b border-gray-100 shadow-sm flex-shrink-0">
      <h1 className="text-lg font-semibold text-gray-800">{title}</h1>

      <div className="flex items-center gap-4">
        {/* Language Selector */}
        <div className="flex items-center bg-gray-100/80 p-1 rounded-xl text-xs font-medium border border-gray-200/60 shadow-inner">
          <Globe className="w-3.5 h-3.5 text-gray-400 ml-1.5 mr-1" />
          {languages.map(l => (
            <button
              key={l.code}
              type="button"
              onClick={() => setLang(l.code)}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all duration-150 ${
                lang === l.code
                  ? 'bg-teal-500 text-white shadow-sm'
                  : 'text-gray-500 hover:text-gray-800 hover:bg-gray-200/50'
              }`}
            >
              {l.label}
            </button>
          ))}
        </div>

        {/* Low Stock Warning */}
        {lowStock.length > 0 && (
          <div className="flex items-center gap-1.5 bg-amber-50 text-amber-600 px-3 py-1.5 rounded-lg text-xs font-medium border border-amber-100">
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>{lowStock.length} {t('lowStock')}</span>
          </div>
        )}

        {/* User Profile */}
        <div className="relative">
          <button
            onClick={() => setShowMenu(!showMenu)}
            className="flex items-center gap-2 hover:bg-gray-50 px-3 py-1.5 rounded-xl transition-all border border-transparent hover:border-gray-200/60"
          >
            <div className="w-8 h-8 bg-teal-100 rounded-full flex items-center justify-center">
              <User className="w-4 h-4 text-teal-600" />
            </div>
            <div className="text-left">
              <p className="text-sm font-medium text-gray-700 leading-tight">{currentUser?.name}</p>
              <p className="text-xs text-gray-400 capitalize">
                {currentUser?.role === 'admin' ? t('roleAdmin') : t('roleCashier')}
              </p>
            </div>
            <ChevronDown className="w-4 h-4 text-gray-400" />
          </button>

          {showMenu && (
            <div className="absolute right-0 top-full mt-1 bg-white border border-gray-100 rounded-xl shadow-lg py-1 w-40 z-50 animate-fadeIn">
              <button
                onClick={() => { logout(); setShowMenu(false); }}
                className="flex items-center gap-2 w-full px-4 py-2 text-sm text-red-500 hover:bg-red-50 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                {t('logout')}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
