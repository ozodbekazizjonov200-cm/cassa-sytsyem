import React, { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import { formatCurrency } from '../data/initialData';
import { TrendingUp, Download } from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, PieChart, Pie, Cell, Legend
} from 'recharts';

export default function ReportsPage() {
  const { orders, products, t, tCat } = useApp();
  const [period, setPeriod] = useState('week');

  const completed = orders.filter(o => o.status === 'completed');

  const periodData = useMemo(() => {
    const days = period === 'week' ? 7 : period === 'month' ? 30 : 365;
    const result = [];
    for (let i = days - 1; i >= 0; i--) {
      const date = new Date(); date.setDate(date.getDate() - i); date.setHours(0, 0, 0, 0);
      const nextDate = new Date(date); nextDate.setDate(nextDate.getDate() + 1);
      const dayOrders = completed.filter(o => {
        const d = new Date(o.createdAt);
        return d >= date && d < nextDate;
      });
      const label = period === 'year'
        ? date.toLocaleString('default', { month: 'short' })
        : `${date.getDate()}/${date.getMonth() + 1}`;
      result.push({
        date: label,
        revenue: dayOrders.reduce((s, o) => s + o.total, 0),
        orders: dayOrders.length,
        profit: dayOrders.reduce((s, o) => s + o.items.reduce((ps, it) => ps + (it.price - (it.purchasePrice || 0)) * it.quantity, 0), 0),
      });
    }
    return result;
  }, [completed, period]);

  const totalRevenue = completed.reduce((s, o) => s + o.total, 0);
  const totalProfit = completed.reduce((s, o) =>
    s + o.items.reduce((ps, it) => ps + (it.price - (it.purchasePrice || 0)) * it.quantity, 0), 0);

  const categoryRevenue = useMemo(() => {
    const map = {};
    completed.forEach(o => {
      o.items.forEach(it => {
        const cat = tCat(it.categoryName || it.category) || 'Boshqa';
        map[cat] = (map[cat] || 0) + it.price * it.quantity;
      });
    });
    return Object.entries(map).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
  }, [completed, tCat]);

  const paymentBreakdown = useMemo(() => {
    const map = {};
    completed.forEach(o => {
      const methodLabel = o.paymentMethod === 'Cash' ? t('cash') : o.paymentMethod === 'Card' ? t('card') : o.paymentMethod;
      map[methodLabel] = (map[methodLabel] || 0) + o.total;
    });
    return Object.entries(map).map(([name, value]) => ({ name, value }));
  }, [completed, t]);

  const COLORS = ['#14b8a6', '#3b82f6', '#f59e0b', '#8b5cf6', '#ef4444', '#10b981'];

  return (
    <div className="h-full overflow-y-auto p-6 pb-28 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-800">{t('reportsTitle')}</h2>
          <p className="text-sm text-gray-500">{t('reportsSub')}</p>
        </div>
        <div className="flex gap-2">
          {[
            ['week', t('weekly')],
            ['month', t('monthly')],
            ['year', t('yearly')]
          ].map(([v, l]) => (
            <button key={v} onClick={() => setPeriod(v)} className={`tab-btn ${period === v ? 'active' : ''}`}>{l}</button>
          ))}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: t('totalRevenue'), value: formatCurrency(totalRevenue), color: 'teal' },
          { label: t('profit'), value: formatCurrency(totalProfit), color: 'green' },
          { label: t('totalOrders'), value: completed.length, color: 'blue' },
          { label: t('avgOrderValue'), value: completed.length ? formatCurrency(totalRevenue / completed.length) : '0', color: 'purple' },
        ].map((s, i) => (
          <div key={i} className="card">
            <p className="text-xs text-gray-500 mb-1">{s.label}</p>
            <p className="text-xl font-bold text-gray-800">{s.value}</p>
          </div>
        ))}
      </div>

      {/* Revenue Chart */}
      <div className="card">
        <h3 className="font-semibold text-gray-700 mb-4">{t('revenueOverTime')}</h3>
        <ResponsiveContainer width="100%" height={260}>
          <AreaChart data={periodData} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#14b8a6" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#14b8a6" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="profit" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10b981" stopOpacity={0.2} />
                <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
            <XAxis dataKey="date" tick={{ fontSize: 11 }} interval="preserveStartEnd" />
            <YAxis tick={{ fontSize: 10 }} tickFormatter={v => v >= 1000000 ? (v / 1000000).toFixed(1) + 'M' : v >= 1000 ? (v / 1000).toFixed(0) + 'K' : v} />
            <Tooltip formatter={v => formatCurrency(v)} />
            <Area type="monotone" dataKey="revenue" name={t('revenue')} stroke="#14b8a6" strokeWidth={2} fill="url(#rev)" />
            <Area type="monotone" dataKey="profit" name={t('profit')} stroke="#10b981" strokeWidth={2} fill="url(#profit)" />
            <Legend />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Category Revenue */}
        <div className="card">
          <h3 className="font-semibold text-gray-700 mb-4">{t('revenueByCategory')}</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={categoryRevenue.slice(0, 6)} layout="vertical" margin={{ left: 10, right: 10 }}>
              <XAxis type="number" tick={{ fontSize: 10 }} tickFormatter={v => v >= 1000000 ? (v / 1000000).toFixed(1) + 'M' : v >= 1000 ? (v / 1000).toFixed(0) + 'K' : v} />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} width={90} />
              <Tooltip formatter={v => formatCurrency(v)} />
              <Bar dataKey="value" fill="#14b8a6" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Payment Breakdown */}
        <div className="card">
          <h3 className="font-semibold text-gray-700 mb-4">{t('paymentRevenueSplit')}</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={paymentBreakdown} cx="50%" cy="50%" outerRadius={75} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false}>
                {paymentBreakdown.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip formatter={v => formatCurrency(v)} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Daily Orders Bar */}
      <div className="card">
        <h3 className="font-semibold text-gray-700 mb-4">{t('orderVolume')}</h3>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={periodData} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
            <XAxis dataKey="date" tick={{ fontSize: 11 }} interval="preserveStartEnd" />
            <YAxis tick={{ fontSize: 11 }} />
            <Tooltip />
            <Bar dataKey="orders" name={t('totalOrders')} fill="#3b82f6" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
