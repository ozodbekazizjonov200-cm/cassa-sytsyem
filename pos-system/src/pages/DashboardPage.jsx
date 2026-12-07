import React, { useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { formatCurrency } from '../data/initialData';
import { TrendingUp, ShoppingCart, Users, Package, ArrowUp, ArrowDown } from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell, Legend
} from 'recharts';

export default function DashboardPage() {
  const { orders, products, customers, t, tProd, lang } = useApp();

  const stats = useMemo(() => {
    const completed = orders.filter(o => o.status === 'completed');
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const todayOrders = completed.filter(o => new Date(o.createdAt) >= today);
    const weekAgo = new Date(Date.now() - 7 * 86400000);
    const weekOrders = completed.filter(o => new Date(o.createdAt) >= weekAgo);
    const monthAgo = new Date(Date.now() - 30 * 86400000);
    const monthOrders = completed.filter(o => new Date(o.createdAt) >= monthAgo);

    const todayRevenue = todayOrders.reduce((s, o) => s + o.total, 0);
    const weekRevenue = weekOrders.reduce((s, o) => s + o.total, 0);
    const monthRevenue = monthOrders.reduce((s, o) => s + o.total, 0);
    const totalRevenue = completed.reduce((s, o) => s + o.total, 0);

    return { todayOrders, weekRevenue, monthRevenue, totalRevenue, todayRevenue, completed };
  }, [orders]);

  // Weekly chart data - Haftaning kunlarini to'liq tilga moslashtirish (UZB / RUS / ENG)
  const weeklyData = useMemo(() => {
    const dayNames = {
      uz: ['Dush', 'Sesh', 'Chor', 'Pay', 'Juma', 'Shan', 'Yak'],
      ru: ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'],
      en: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
    };
    const days = dayNames[lang] || dayNames.uz;
    return days.map((day, i) => {
      const date = new Date();
      date.setDate(date.getDate() - (6 - i));
      date.setHours(0, 0, 0, 0);
      const nextDate = new Date(date); nextDate.setDate(nextDate.getDate() + 1);
      const dayOrders = orders.filter(o => {
        const d = new Date(o.createdAt);
        return d >= date && d < nextDate && o.status === 'completed';
      });
      return { day, revenue: dayOrders.reduce((s, o) => s + o.total, 0), orders: dayOrders.length };
    });
  }, [orders, lang]);

  // Best sellers
  const bestSellers = useMemo(() => {
    const map = {};
    orders.filter(o => o.status === 'completed').forEach(o => {
      o.items.forEach(item => {
        if (!map[item.id]) map[item.id] = { name: item.name, sold: 0, revenue: 0 };
        map[item.id].sold += item.quantity;
        map[item.id].revenue += item.price * item.quantity;
      });
    });
    return Object.values(map).sort((a, b) => b.sold - a.sold).slice(0, 5);
  }, [orders]);

  // Payment method distribution
  const paymentData = useMemo(() => {
    const map = {};
    orders.filter(o => o.status === 'completed').forEach(o => {
      const label = o.paymentMethod === 'Cash' ? t('cash') : o.paymentMethod === 'Card' ? t('card') : o.paymentMethod;
      map[label] = (map[label] || 0) + 1;
    });
    return Object.entries(map).map(([name, value]) => ({ name, value }));
  }, [orders, t]);

  const COLORS = ['#14b8a6', '#3b82f6', '#f59e0b', '#8b5cf6'];

  const statCards = [
    { label: t('todayRevenue'), value: formatCurrency(stats.todayRevenue), icon: TrendingUp, color: 'teal', sub: `${stats.todayOrders.length} ${t('ordersToday')}` },
    { label: t('monthlyRevenue'), value: formatCurrency(stats.monthRevenue), icon: TrendingUp, color: 'blue', sub: t('last30Days') },
    { label: t('totalOrders'), value: stats.completed.length, icon: ShoppingCart, color: 'purple', sub: t('allTime') },
    { label: t('totalCustomers'), value: customers.length, icon: Users, color: 'orange', sub: t('registered') },
    { label: t('totalProducts'), value: products.length, icon: Package, color: 'pink', sub: `${products.filter(p => p.stock <= 10).length} ${t('lowStock')}` },
    { label: t('totalRevenue'), value: formatCurrency(stats.totalRevenue), icon: TrendingUp, color: 'green', sub: t('allTime') },
  ];

  const colorMap = {
    teal: 'bg-teal-50 text-teal-600', blue: 'bg-blue-50 text-blue-600',
    purple: 'bg-purple-50 text-purple-600', orange: 'bg-orange-50 text-orange-600',
    pink: 'bg-pink-50 text-pink-600', green: 'bg-green-50 text-green-600'
  };

  return (
    <div className="h-full overflow-y-auto p-6 pb-28 space-y-6">
      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {statCards.map((card, i) => (
          <div key={i} className="card">
            <div className={`inline-flex p-2 rounded-xl mb-3 ${colorMap[card.color]}`}>
              <card.icon className="w-5 h-5" />
            </div>
            <p className="text-xl font-bold text-gray-800">{card.value}</p>
            <p className="text-xs text-gray-500 mt-0.5">{card.label}</p>
            <p className="text-xs text-gray-400 mt-1">{card.sub}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Revenue Chart */}
        <div className="card xl:col-span-2">
          <h3 className="font-semibold text-gray-700 mb-4">{t('weeklyRevenue')}</h3>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={weeklyData} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#14b8a6" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#14b8a6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="day" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 10 }} tickFormatter={v => v >= 1000000 ? (v / 1000000).toFixed(1) + 'M' : v >= 1000 ? (v / 1000).toFixed(0) + 'K' : v} />
              <Tooltip formatter={v => formatCurrency(v)} />
              <Area type="monotone" dataKey="revenue" stroke="#14b8a6" strokeWidth={2} fill="url(#colorRev)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Payment Pie */}
        <div className="card">
          <h3 className="font-semibold text-gray-700 mb-4">{t('paymentMethods')}</h3>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={paymentData} cx="50%" cy="50%" innerRadius={55} outerRadius={80} paddingAngle={3} dataKey="value">
                {paymentData.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Legend iconType="circle" iconSize={8} />
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Best Sellers */}
        <div className="card">
          <h3 className="font-semibold text-gray-700 mb-4">{t('bestSellers')}</h3>
          <div className="space-y-3">
            {bestSellers.map((item, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className="w-6 h-6 bg-teal-100 rounded-full flex items-center justify-center text-xs font-bold text-teal-600">
                  {i + 1}
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-700">{tProd(item.name)}</p>
                  <div className="mt-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-teal-500 rounded-full"
                      style={{ width: `${Math.min(100, (item.sold / (bestSellers[0]?.sold || 1)) * 100)}%` }}
                    />
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-gray-700">{item.sold} {t('sold')}</p>
                  <p className="text-xs text-gray-400">{formatCurrency(item.revenue)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Orders Chart */}
        <div className="card">
          <h3 className="font-semibold text-gray-700 mb-4">{t('dailyOrders')}</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={weeklyData} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="day" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="orders" fill="#14b8a6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

