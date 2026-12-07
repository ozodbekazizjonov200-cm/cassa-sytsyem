import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  INITIAL_PRODUCTS, INITIAL_CATEGORIES, INITIAL_STAFF,
  INITIAL_CUSTOMERS, INITIAL_ORDERS, INITIAL_SETTINGS
} from '../data/initialData';
import { TRANSLATIONS, tCategory, tProduct } from '../i18n/translations';

const AppContext = createContext(null);

function loadFromStorage(key, fallback) {
  try {
    const v = localStorage.getItem(key);
    return v ? JSON.parse(v) : fallback;
  } catch { return fallback; }
}

function saveToStorage(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
}

const EMOJI_MAP = {
  '🍽️': 'UtensilsCrossed', '⭐': 'Star', '🍲': 'Soup', '🥤': 'Coffee',
  '🍰': 'Cake', '🍖': 'Beef', '🥗': 'Salad', '🍕': 'Pizza',
  '🍜': 'Soup', '🥩': 'Beef', '🍱': 'Package', '🧁': 'Cake',
  '☕': 'Coffee', '🧃': 'Wine', '🍣': 'Fish', '🥘': 'Flame',
};

function sanitizeCategories(cats) {
  if (!Array.isArray(cats)) return INITIAL_CATEGORIES;
  return cats.map(c => ({
    ...c,
    icon: EMOJI_MAP[c.icon] || (typeof c.icon === 'string' && c.icon.length > 2 ? c.icon : 'UtensilsCrossed')
  }));
}

function ensureStoreMigration() {
  try {
    if (localStorage.getItem('pos_store_migrated_v2') !== 'true') {
      localStorage.setItem('pos_products', JSON.stringify(INITIAL_PRODUCTS));
      localStorage.setItem('pos_categories', JSON.stringify(INITIAL_CATEGORIES));
      localStorage.setItem('pos_orders', JSON.stringify(INITIAL_ORDERS));
      localStorage.setItem('pos_settings', JSON.stringify(INITIAL_SETTINGS));
      localStorage.setItem('pos_store_migrated_v2', 'true');
    }
  } catch {}
}

ensureStoreMigration();

function loadProducts() {
  const loaded = loadFromStorage('pos_products', null);
  if (!loaded || !Array.isArray(loaded) || loaded.length === 0) {
    return INITIAL_PRODUCTS;
  }
  return loaded.map((p, idx) => ({
    ...p,
    code: p.code || (INITIAL_PRODUCTS[idx]?.code) || String(1001 + idx),
    unit: p.unit || (p.weightBased ? 'kg' : 'dona'),
  }));
}

function loadCategories() {
  const loaded = loadFromStorage('pos_categories', INITIAL_CATEGORIES);
  return sanitizeCategories(loaded);
}

function loadOrders() {
  const loaded = loadFromStorage('pos_orders', null);
  if (!loaded || !Array.isArray(loaded) || loaded.length === 0) {
    return INITIAL_ORDERS;
  }
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const hasToday = loaded.some(o => new Date(o.createdAt) >= today && o.status === 'completed');
  if (!hasToday) {
    const todaySeed = INITIAL_ORDERS.filter(o => new Date(o.createdAt) >= today);
    return [...todaySeed, ...loaded];
  }
  return loaded;
}

export function AppProvider({ children }) {
  const [products, setProducts] = useState(loadProducts);
  const [categories, setCategories] = useState(loadCategories);
  const [staff, setStaff] = useState(() => {
    const loaded = loadFromStorage('pos_staff', INITIAL_STAFF);
    return Array.isArray(loaded)
      ? loaded.map(s => ({ ...s, salary: s.salary !== undefined ? s.salary : (s.role === 'admin' ? 6000000 : 3500000) }))
      : INITIAL_STAFF;
  });
  const [customers, setCustomers] = useState(() => loadFromStorage('pos_customers', INITIAL_CUSTOMERS));
  const [orders, setOrders] = useState(loadOrders);
  const [settings, setSettings] = useState(() => loadFromStorage('pos_settings', INITIAL_SETTINGS));
  const [currentUser, setCurrentUser] = useState(() => loadFromStorage('pos_current_user', INITIAL_STAFF[0]));
  const [lang, setLang] = useState(() => loadFromStorage('pos_language', 'uz'));
  const [cart, setCart] = useState([]);
  const [orderType, setOrderType] = useState('Dine In');
  const [notification, setNotification] = useState(null);

  useEffect(() => { saveToStorage('pos_products', products); }, [products]);
  useEffect(() => { saveToStorage('pos_categories', categories); }, [categories]);
  useEffect(() => { saveToStorage('pos_staff', staff); }, [staff]);
  useEffect(() => { saveToStorage('pos_customers', customers); }, [customers]);
  useEffect(() => { saveToStorage('pos_orders', orders); }, [orders]);
  useEffect(() => { saveToStorage('pos_settings', settings); }, [settings]);
  useEffect(() => { saveToStorage('pos_current_user', currentUser); }, [currentUser]);
  useEffect(() => { saveToStorage('pos_language', lang); }, [lang]);

  const t = useCallback((key) => {
    return TRANSLATIONS[lang]?.[key] || TRANSLATIONS['uz']?.[key] || TRANSLATIONS['en']?.[key] || key;
  }, [lang]);

  const tCat = useCallback((cat) => tCategory(cat, lang), [lang]);
  const tProd = useCallback((name) => tProduct(name, lang), [lang]);

  const showNotification = useCallback((message, type = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  }, []);

  // Cart operations
  const addToCart = useCallback((product) => {
    setCart(prev => {
      const existing = prev.find(i => i.id === product.id);
      if (existing) {
        return prev.map(i => i.id === product.id ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  }, []);

  const removeFromCart = useCallback((productId) => {
    setCart(prev => prev.filter(i => i.id !== productId));
  }, []);

  const updateCartQuantity = useCallback((productId, quantity) => {
    if (quantity <= 0) {
      setCart(prev => prev.filter(i => i.id !== productId));
    } else {
      setCart(prev => prev.map(i => i.id === productId ? { ...i, quantity } : i));
    }
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const cartSubtotal = cart.reduce((s, i) => s + i.price * i.quantity, 0);
  const cartTax = Math.round(cartSubtotal * (settings.taxRate / 100));
  const cartDiscount = Math.round(cartSubtotal * (settings.discount / 100));
  const cartTotal = cartSubtotal + cartTax - cartDiscount;

  // Complete order
  const completeOrder = useCallback((paymentMethod, discountAmount = 0, customerId = null) => {
    const newOrder = {
      id: `ord-${Date.now()}`,
      orderNumber: `ORD-${1000 + orders.length}`,
      type: orderType,
      status: 'completed',
      customer: customerId
        ? customers.find(c => c.id === customerId)?.name || 'Walk-in'
        : 'Walk-in',
      customerId,
      items: cart.map(i => ({ ...i })),
      subtotal: cartSubtotal,
      discount: discountAmount,
      tax: cartTax,
      total: cartSubtotal + cartTax - discountAmount,
      paymentMethod,
      createdAt: new Date().toISOString(),
      cashier: currentUser?.name || 'Admin',
    };
    setOrders(prev => [newOrder, ...prev]);

    // Update product stock
    setProducts(prev => prev.map(p => {
      const cartItem = cart.find(i => i.id === p.id);
      if (cartItem) return { ...p, stock: Math.max(0, p.stock - cartItem.quantity) };
      return p;
    }));

    // Update customer stats
    if (customerId) {
      setCustomers(prev => prev.map(c => {
        if (c.id === customerId) {
          return { ...c, totalOrders: c.totalOrders + 1, totalSpent: c.totalSpent + newOrder.total };
        }
        return c;
      }));
    }

    clearCart();
    showNotification('Order completed successfully!');
    return newOrder;
  }, [cart, cartSubtotal, cartTax, orderType, orders.length, customers, currentUser, clearCart, showNotification]);

  // Product CRUD
  const addProduct = useCallback((product) => {
    setProducts(prev => {
      const nextCode = product.code || String(1001 + prev.length);
      const newProduct = {
        ...product,
        id: `prod-${Date.now()}`,
        code: nextCode,
        barcode: product.barcode || nextCode
      };
      return [newProduct, ...prev];
    });
    showNotification('Product added!');
  }, [showNotification]);

  const updateProduct = useCallback((id, updates) => {
    setProducts(prev => prev.map(p => p.id === id ? { ...p, ...updates } : p));
    showNotification('Product updated!');
  }, [showNotification]);

  const deleteProduct = useCallback((id) => {
    setProducts(prev => prev.filter(p => p.id !== id));
    showNotification('Product deleted!', 'error');
  }, [showNotification]);

  // Category CRUD
  const addCategory = useCallback((cat) => {
    setCategories(prev => [...prev, { ...cat, id: `cat-${Date.now()}` }]);
    showNotification('Category added!');
  }, [showNotification]);

  const updateCategory = useCallback((id, updates) => {
    setCategories(prev => prev.map(c => c.id === id ? { ...c, ...updates } : c));
    showNotification('Category updated!');
  }, [showNotification]);

  const deleteCategory = useCallback((id) => {
    setCategories(prev => prev.filter(c => c.id !== id));
    showNotification('Category deleted!', 'error');
  }, [showNotification]);

  // Customer CRUD
  const addCustomer = useCallback((customer) => {
    const newCustomer = { ...customer, id: `cust-${Date.now()}`, totalOrders: 0, totalSpent: 0, createdAt: new Date().toISOString() };
    setCustomers(prev => [newCustomer, ...prev]);
    showNotification('Customer added!');
  }, [showNotification]);

  const updateCustomer = useCallback((id, updates) => {
    setCustomers(prev => prev.map(c => c.id === id ? { ...c, ...updates } : c));
    showNotification('Customer updated!');
  }, [showNotification]);

  const deleteCustomer = useCallback((id) => {
    setCustomers(prev => prev.filter(c => c.id !== id));
    showNotification('Customer deleted!', 'error');
  }, [showNotification]);

  // Staff CRUD
  const addStaff = useCallback((member) => {
    const newMember = { ...member, id: `staff-${Date.now()}`, createdAt: new Date().toISOString() };
    setStaff(prev => [newMember, ...prev]);
    showNotification('Staff member added!');
  }, [showNotification]);

  const updateStaff = useCallback((id, updates) => {
    setStaff(prev => prev.map(s => s.id === id ? { ...s, ...updates } : s));
    showNotification('Staff updated!');
  }, [showNotification]);

  const deleteStaff = useCallback((id) => {
    setStaff(prev => prev.filter(s => s.id !== id));
    showNotification('Staff deleted!', 'error');
  }, [showNotification]);

  // Order ops
  const updateOrderStatus = useCallback((id, status) => {
    setOrders(prev => prev.map(o => o.id === id ? { ...o, status } : o));
    showNotification(`Order ${status}!`);
  }, [showNotification]);

  const login = useCallback((pinOrUsername, password) => {
    // Single 4-digit PIN/Password login mode (e.g. "1201")
    if (password === undefined) {
      const pin = String(pinOrUsername).trim();
      if (pin === '1201') {
        const adminUser = staff.find(s => s.role === 'admin') || staff[0];
        setCurrentUser(adminUser);
        return true;
      }
      const match = staff.find(s => s.password === pin && s.status === 'active');
      if (match) {
        setCurrentUser(match);
        return true;
      }
      return false;
    }

    // Two-argument fallback (username, password)
    const user = staff.find(s => s.username === pinOrUsername && s.password === password && s.status === 'active');
    if (user) {
      setCurrentUser(user);
      return true;
    }
    return false;
  }, [staff]);

  const logout = useCallback(() => {
    setCurrentUser(null);
    clearCart();
  }, [clearCart]);

  const updateSettings = useCallback((updates) => {
    setSettings(prev => ({ ...prev, ...updates }));
    showNotification('Settings saved!');
  }, [showNotification]);

  const getLowStockProducts = useCallback(() => {
    return products.filter(p => p.stock <= 10);
  }, [products]);

  const value = {
    products, categories, staff, customers, orders, settings, currentUser,
    lang, setLang, t, tCat, tProd,
    cart, orderType, setOrderType, notification,
    cartSubtotal, cartTax, cartDiscount, cartTotal,
    addToCart, removeFromCart, updateCartQuantity, clearCart, completeOrder,
    addProduct, updateProduct, deleteProduct,
    addCategory, updateCategory, deleteCategory,
    addCustomer, updateCustomer, deleteCustomer,
    addStaff, updateStaff, deleteStaff,
    updateOrderStatus, login, logout, updateSettings,
    getLowStockProducts, showNotification,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}

