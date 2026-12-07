import React from 'react';
import { NavLink } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import {
  ShoppingBag, LayoutDashboard, Wallet, Package, Grid3X3, Layers,
  Users, BarChart3, UserCog, Settings, Monitor
} from 'lucide-react';

const navItems = [
  { to: '/', icon: Wallet, key: 'cashier', exact: true },
  { to: '/kiosk', icon: Monitor, key: 'kioskMode', isKiosk: true },
  { to: '/dashboard', icon: LayoutDashboard, key: 'dashboard' },
  { to: '/inventory', icon: Grid3X3, key: 'inventory' },
  { to: '/categories', icon: Layers, key: 'categories' },
  { to: '/reports', icon: BarChart3, key: 'reports' },
  { to: '/staff', icon: UserCog, key: 'staff' },
  { to: '/settings', icon: Settings, key: 'settings' },
];

export default function Sidebar() {
  const { settings, currentUser, t } = useApp();

  return (
    <div className="w-56 bg-white border-r border-gray-100 flex flex-col h-full shadow-panel flex-shrink-0">
      {/* Logo */}
      <div className="px-4 py-5 border-b border-gray-100">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 bg-teal-500 rounded-xl flex items-center justify-center shadow-sm">
            <ShoppingBag className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="font-bold text-gray-800 text-sm leading-tight">{settings.storeName}</p>
            <p className="text-xs text-teal-500 font-medium">{t('posSystem')}</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {navItems.map(item => {
          if (item.to !== '/' && currentUser?.role === 'cashier' &&
            ['/staff', '/settings', '/reports'].includes(item.to)) return null;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.exact}
              className={({ isActive }) =>
                `nav-item ${isActive ? 'active' : ''} ${
                  item.isKiosk ? 'text-teal-700 font-bold hover:bg-teal-50' : ''
                }`
              }
            >
              <item.icon className={`w-4 h-4 flex-shrink-0 ${item.isKiosk ? 'text-teal-600' : ''}`} />
              <span className="flex-1 truncate">{t(item.key)}</span>
              {item.isKiosk && (
                <span className="px-1.5 py-0.5 rounded-md bg-teal-500 text-white text-[9px] font-black tracking-wider uppercase">
                  KIOSK
                </span>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Bottom */}
      <div className="px-3 pb-4 border-t border-gray-100 pt-3">
        <div className="flex items-center gap-2 px-3 py-2 bg-teal-50 rounded-xl">
          <div className="w-7 h-7 bg-teal-100 rounded-full flex items-center justify-center">
            <span className="text-xs font-bold text-teal-600">
              {currentUser?.name?.charAt(0)}
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold text-gray-700 truncate">{currentUser?.name}</p>
            <p className="text-xs text-teal-500 capitalize">
              {currentUser?.role === 'admin' ? t('roleAdmin') : t('roleCashier')}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
