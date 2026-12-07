import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { formatCurrency, formatDate } from '../data/initialData';
import {
  TrendingUp, Banknote, CreditCard, Package,
  Search, Award, Receipt, ChevronRight, Monitor
} from 'lucide-react';
import ReceiptModal from '../components/ReceiptModal';

export default function CashierPage() {
  const { orders, products, categories, t, tCat, tProd } = useApp();

  const [period, setPeriod] = useState('today'); // 'today' | 'yesterday' | 'week' | 'month' | 'all'
  const [searchItem, setSearchItem] = useState('');
  const [selectedCat, setSelectedCat] = useState('all');
  const [sortBy, setSortBy] = useState('count'); // 'count' | 'revenue'
  const [viewReceiptOrder, setViewReceiptOrder] = useState(null);

  // Filter orders by chosen period
  const filteredOrders = useMemo(() => {
    const now = new Date();
    const completed = orders.filter(o => o.status === 'completed');

    if (period === 'all') return completed;

    if (period === 'today') {
      const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      return completed.filter(o => new Date(o.createdAt) >= todayStart);
    }

    if (period === 'yesterday') {
      const yStart = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
      const yEnd = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      return completed.filter(o => {
        const d = new Date(o.createdAt);
        return d >= yStart && d < yEnd;
      });
    }

    if (period === 'week') {
      const weekAgo = new Date(now.getTime() - 7 * 86400000);
      return completed.filter(o => new Date(o.createdAt) >= weekAgo);
    }

    if (period === 'month') {
      const monthAgo = new Date(now.getTime() - 30 * 86400000);
      return completed.filter(o => new Date(o.createdAt) >= monthAgo);
    }

    return completed;
  }, [orders, period]);

  // Aggregate metrics: How much money was earned today/period
  const metrics = useMemo(() => {
    let totalRevenue = 0;
    let cashRevenue = 0;
    let cardRevenue = 0;
    let totalItemsSold = 0;

    filteredOrders.forEach(o => {
      totalRevenue += o.total;
      if (o.paymentMethod === 'Cash') {
        cashRevenue += o.total;
      } else {
        cardRevenue += o.total;
      }
      if (Array.isArray(o.items)) {
        o.items.forEach(it => {
          totalItemsSold += (it.quantity || 1);
        });
      }
    });

    const checksCount = filteredOrders.length;
    const avgCheck = checksCount > 0 ? Math.round(totalRevenue / checksCount) : 0;
    const cashPercent = totalRevenue > 0 ? Math.round((cashRevenue / totalRevenue) * 100) : 0;
    const cardPercent = totalRevenue > 0 ? Math.round((cardRevenue / totalRevenue) * 100) : 0;

    return {
      totalRevenue,
      cashRevenue,
      cardRevenue,
      cashPercent,
      cardPercent,
      checksCount,
      avgCheck,
      totalItemsSold
    };
  }, [filteredOrders]);

  // Calculate: "Qaysi narsa ko'proq sotildi" (Items ranked by sold quantity or revenue)
  const rankedItems = useMemo(() => {
    const itemMap = {};

    filteredOrders.forEach(o => {
      if (!Array.isArray(o.items)) return;
      o.items.forEach(it => {
        const id = it.id || it.name;
        if (!itemMap[id]) {
          const orig = products.find(p => p.id === it.id || p.name === it.name) || it;
          itemMap[id] = {
            id,
            name: it.name,
            code: orig.code || '1001',
            image: it.image || orig.image || 'https://via.placeholder.com/150',
            category: it.category || orig.category || 'cat-2',
            categoryName: it.categoryName || orig.categoryName || 'General',
            price: it.price,
            stock: orig.stock !== undefined ? orig.stock : 25,
            soldCount: 0,
            totalRevenue: 0,
          };
        }
        itemMap[id].soldCount += (it.quantity || 1);
        itemMap[id].totalRevenue += (it.price * (it.quantity || 1));
      });
    });

    let list = Object.values(itemMap);

    // Filter by Category
    if (selectedCat !== 'all') {
      list = list.filter(it => it.category === selectedCat);
    }

    // Filter by Search (including 4-digit code)
    if (searchItem.trim()) {
      const q = searchItem.trim().toLowerCase();
      list = list.filter(it => {
        const trans = tProd(it.name).toLowerCase();
        const orig = it.name.toLowerCase();
        const code = it.code ? String(it.code).toLowerCase() : '';
        return trans.includes(q) || orig.includes(q) || code.includes(q);
      });
    }

    // Sort by count or revenue
    list.sort((a, b) => {
      if (sortBy === 'revenue') {
        return b.totalRevenue - a.totalRevenue;
      }
      return b.soldCount - a.soldCount;
    });

    return list;
  }, [filteredOrders, products, selectedCat, searchItem, sortBy, tProd]);

  // Top 3 best sellers for podium spotlight
  const topThree = rankedItems.slice(0, 3);

  // Period label for headings
  const periodLabel =
    period === 'today' ? t('filterToday') :
    period === 'yesterday' ? t('filterYesterday') :
    period === 'week' ? t('filterWeek') :
    period === 'month' ? t('filterMonth') : t('filterAll');

  return (
    <div className="h-full overflow-y-auto p-6 pb-28 space-y-6 animate-fadeIn">
      {/* 1. TOP HEADER & TIME PERIOD SELECTOR */}
      <div className="bg-white rounded-3xl p-6 shadow-card border border-gray-100 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-teal-500 text-white flex items-center justify-center shadow-md shadow-teal-500/20">
              <TrendingUp className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">
                {t('cashier')}
              </h1>
              <p className="text-xs text-gray-500 mt-0.5">
                {t('cashierSubtitle')} • {periodLabel} holatiga
              </p>
            </div>
          </div>
        </div>

        {/* Right side: Period Pills */}
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center bg-gray-100/80 p-1 rounded-2xl border border-gray-200/60 shadow-inner">
            {[
              { id: 'today', label: t('filterToday') },
              { id: 'yesterday', label: t('filterYesterday') },
              { id: 'week', label: t('filterWeek') },
              { id: 'month', label: t('filterMonth') },
              { id: 'all', label: t('filterAll') },
            ].map(tab => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setPeriod(tab.id)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all duration-150 ${
                  period === tab.id
                    ? 'bg-teal-500 text-white shadow-sm'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-200/50'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <Link
            to="/kiosk"
            className="btn-primary flex items-center gap-2 py-2 px-3.5 text-xs font-bold shadow-md shadow-teal-500/20"
          >
            <Monitor className="w-4 h-4" />
            <span>{t('openKiosk')}</span>
          </Link>
        </div>
      </div>

      {/* 2. REVENUE KPI SUMMARY: NECHA PUL TOPILDI */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Bugun topilgan umumiy daromad */}
        <div className="bg-gradient-to-br from-teal-500 to-teal-600 rounded-3xl p-6 text-white shadow-card shadow-teal-500/10 flex flex-col justify-between relative overflow-hidden">
          <div className="absolute -right-4 -bottom-4 w-28 h-28 bg-white/10 rounded-full blur-xl pointer-events-none" />
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-teal-100">
                {t('todayEarned')} ({periodLabel})
              </span>
              <div className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center">
                <TrendingUp className="w-4 h-4 text-white" />
              </div>
            </div>
            <p className="text-2xl lg:text-3xl font-black tracking-tight">
              {formatCurrency(metrics.totalRevenue)}
            </p>
          </div>
          <div className="mt-4 pt-3 border-t border-teal-400/40 flex items-center justify-between text-xs text-teal-100">
            <span>{metrics.checksCount} ta chek urildi</span>
            <span className="font-bold bg-white/20 px-2 py-0.5 rounded-lg">Muvaffaqiyatli</span>
          </div>
        </div>

        {/* Card 2: Naqd tushum */}
        <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-card flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                {t('cashIncome')} (Naqd)
              </span>
              <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <Banknote className="w-4 h-4" />
              </div>
            </div>
            <p className="text-xl lg:text-2xl font-black text-gray-900 mt-1">
              {formatCurrency(metrics.cashRevenue)}
            </p>
          </div>
          <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-xs">
            <span className="text-gray-400">Jami daromaddagi ulushi:</span>
            <span className="font-extrabold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-lg">
              {metrics.cashPercent}%
            </span>
          </div>
        </div>

        {/* Card 3: Karta orqali tushum */}
        <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-card flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                {t('cardIncome')} (Terminal)
              </span>
              <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                <CreditCard className="w-4 h-4" />
              </div>
            </div>
            <p className="text-xl lg:text-2xl font-black text-gray-900 mt-1">
              {formatCurrency(metrics.cardRevenue)}
            </p>
          </div>
          <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-xs">
            <span className="text-gray-400">Jami daromaddagi ulushi:</span>
            <span className="font-extrabold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-lg">
              {metrics.cardPercent}%
            </span>
          </div>
        </div>

        {/* Card 4: O'rtacha chek va mahsulotlar soni */}
        <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-card flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                {t('avgCheck')}
              </span>
              <div className="w-8 h-8 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
                <Receipt className="w-4 h-4" />
              </div>
            </div>
            <p className="text-xl lg:text-2xl font-black text-gray-900 mt-1">
              {formatCurrency(metrics.avgCheck)}
            </p>
          </div>
          <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-xs">
            <span className="text-gray-400">Jami sotilgan taomlar:</span>
            <span className="font-extrabold text-purple-600 bg-purple-50 px-2 py-0.5 rounded-lg">
              {metrics.totalItemsSold} dona
            </span>
          </div>
        </div>
      </div>

      {/* 3. PODIUM: TOP 3 MOST SOLD ITEMS (Eng ko'p sotilganlar podiumi) */}
      {topThree.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Award className="w-5 h-5 text-amber-500" />
              <h2 className="text-base font-bold text-gray-900">
                {periodLabel} bo'yicha Top 3 eng xaridorgir taomlar
              </h2>
            </div>
            <span className="text-xs text-gray-400 font-medium">Yetakchi mahsulotlar</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {topThree.map((item, idx) => {
              const badgeColors = [
                { bg: 'bg-amber-500 text-white', text: 'text-amber-600', rank: '#1 Oltin' },
                { bg: 'bg-slate-400 text-white', text: 'text-slate-600', rank: '#2 Kumush' },
                { bg: 'bg-amber-700 text-white', text: 'text-amber-800', rank: '#3 Bronza' },
              ][idx];

              const share = metrics.totalRevenue > 0
                ? Math.round((item.totalRevenue / metrics.totalRevenue) * 100)
                : 0;

              return (
                <div
                  key={item.id}
                  className="bg-white rounded-3xl p-5 border border-gray-100 shadow-card hover:shadow-card-hover transition-all flex flex-col justify-between relative overflow-hidden group"
                >
                  <div className="flex items-start gap-4">
                    <div className="relative">
                      <img
                        src={item.image}
                        alt=""
                        className="w-16 h-16 rounded-2xl object-cover shadow-sm group-hover:scale-105 transition-transform"
                        onError={e => { e.target.src = 'https://via.placeholder.com/150'; }}
                      />
                      <span className={`absolute -top-2 -left-2 px-2 py-0.5 rounded-full text-[10px] font-black shadow-sm ${badgeColors.bg}`}>
                        {idx + 1}
                      </span>
                    </div>

                    <div className="flex-1 min-w-0">
                      <span className={`text-[11px] font-extrabold ${badgeColors.text} uppercase tracking-wider`}>
                        {badgeColors.rank}
                      </span>
                      <h4 className="text-sm font-bold text-gray-900 truncate mt-0.5">
                        {tProd(item.name)}
                      </h4>
                      <p className="text-xs text-gray-400 truncate">
                        {tCat(item.categoryName || item.category)}
                      </p>
                    </div>
                  </div>

                  {/* Stats */}
                  <div className="mt-4 pt-3 border-t border-gray-50 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-gray-500 font-medium">{t('soldQty')}:</span>
                      <span className="font-black text-gray-900 text-sm">{item.soldCount} dona</span>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-gray-500 font-medium">{t('revenueGenerated')}:</span>
                      <span className="font-extrabold text-teal-600 text-sm">{formatCurrency(item.totalRevenue)}</span>
                    </div>

                    {/* Progress Bar of Sales Share */}
                    <div className="pt-1">
                      <div className="flex justify-between text-[11px] text-gray-400 mb-1">
                        <span>{t('shareInSales')}</span>
                        <span className="font-bold text-gray-700">{share}%</span>
                      </div>
                      <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-teal-500 rounded-full transition-all duration-500"
                          style={{ width: `${Math.min(100, Math.max(8, share))}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 4. MAIN SECTION: QAYSI NARSA KO'PROQ SOTILDI (FULL RANKED LIST & FILTERS) */}
      <div className="bg-white rounded-3xl p-6 shadow-card border border-gray-100 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-gray-100">
          <div>
            <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
              <Award className="w-5 h-5 text-teal-500" />
              <span>{t('mostSoldTitle')}</span>
            </h2>
            <p className="text-xs text-gray-500 mt-0.5">
              {t('mostSoldSubtitle')} ({rankedItems.length} xil taom sotildi)
            </p>
          </div>

          {/* Search & Sort controls */}
          <div className="flex items-center gap-2.5 flex-wrap">
            <div className="relative min-w-[200px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Taom nomini qidirish..."
                value={searchItem}
                onChange={e => setSearchItem(e.target.value)}
                className="input-field pl-9 py-2 text-xs"
              />
            </div>

            {/* Sort Toggle */}
            <div className="flex items-center bg-gray-100 p-1 rounded-xl text-xs font-semibold">
              <button
                type="button"
                onClick={() => setSortBy('count')}
                className={`px-3 py-1.5 rounded-lg transition-all ${
                  sortBy === 'count' ? 'bg-white text-teal-700 shadow-sm font-bold' : 'text-gray-500 hover:text-gray-800'
                }`}
              >
                {t('sortByCount')}
              </button>
              <button
                type="button"
                onClick={() => setSortBy('revenue')}
                className={`px-3 py-1.5 rounded-lg transition-all ${
                  sortBy === 'revenue' ? 'bg-white text-teal-700 shadow-sm font-bold' : 'text-gray-500 hover:text-gray-800'
                }`}
              >
                {t('sortByRevenue')}
              </button>
            </div>
          </div>
        </div>

        {/* Category Pills Filter */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          <button
            type="button"
            onClick={() => setSelectedCat('all')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
              selectedCat === 'all'
                ? 'bg-teal-500 text-white shadow-sm'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {t('allCategories')}
          </button>
          {categories.filter(c => c.id !== 'cat-1').map(cat => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCat(cat.id)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                selectedCat === cat.id
                  ? 'bg-teal-500 text-white shadow-sm'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {tCat(cat)}
            </button>
          ))}
        </div>

        {/* Table of ranked items */}
        {rankedItems.length === 0 ? (
          <div className="p-12 text-center text-gray-400">
            <Package className="w-12 h-12 mx-auto mb-2 opacity-30" />
            <p className="text-sm font-semibold">{t('noSalesPeriod')}</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-gray-100 text-gray-400 uppercase text-[11px] tracking-wider">
                  <th className="pb-3 font-semibold pl-2">#</th>
                  <th className="pb-3 font-semibold">{t('product')}</th>
                  <th className="pb-3 font-semibold">{t('category')}</th>
                  <th className="pb-3 font-semibold text-right">{t('price')}</th>
                  <th className="pb-3 font-semibold text-center">{t('soldQty')}</th>
                  <th className="pb-3 font-semibold text-right">{t('revenueGenerated')}</th>
                  <th className="pb-3 font-semibold pr-2">{t('shareInSales')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {rankedItems.map((item, idx) => {
                  const share = metrics.totalRevenue > 0
                    ? Math.round((item.totalRevenue / metrics.totalRevenue) * 100)
                    : 0;

                  return (
                    <tr key={item.id} className="hover:bg-gray-50/70 transition-colors">
                      <td className="py-3.5 pl-2 font-bold text-gray-400">
                        {idx + 1}
                      </td>
                      <td className="py-3.5">
                        <div className="flex items-center gap-3">
                          <img
                            src={item.image}
                            alt=""
                            className="w-12 h-12 rounded-xl object-cover border border-gray-200 shadow-xs flex-shrink-0"
                            onError={e => { e.target.src = 'https://via.placeholder.com/48?text=Food'; }}
                          />
                          <div>
                            <div className="flex items-center gap-1.5">
                              <span className="font-mono text-[10px] font-black text-teal-700 bg-teal-50 px-1.5 py-0.5 rounded border border-teal-100">
                                #{item.code || '1001'}
                              </span>
                              <p className="font-bold text-gray-800 text-xs sm:text-sm">
                                {tProd(item.name)}
                              </p>
                            </div>
                            <p className="text-[11px] text-gray-400 mt-0.5">
                              Qoldiq: <span className={item.stock <= 10 ? 'text-amber-600 font-semibold' : 'text-gray-600'}>{item.stock} ta</span>
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5">
                        <span className="px-2.5 py-1 rounded-lg bg-teal-50 text-teal-700 font-semibold text-[11px]">
                          {tCat(item.categoryName || item.category)}
                        </span>
                      </td>
                      <td className="py-3.5 text-right font-medium text-gray-600">
                        {formatCurrency(item.price)}
                      </td>
                      <td className="py-3.5 text-center">
                        <span className="inline-block px-2.5 py-1 rounded-xl bg-gray-100 text-gray-900 font-extrabold text-xs">
                          {item.soldCount} dona
                        </span>
                      </td>
                      <td className="py-3.5 text-right font-extrabold text-teal-600 text-xs sm:text-sm">
                        {formatCurrency(item.totalRevenue)}
                      </td>
                      <td className="py-3.5 pr-2 min-w-[120px]">
                        <div className="flex items-center gap-2">
                          <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-teal-500 rounded-full"
                              style={{ width: `${Math.min(100, Math.max(5, share))}%` }}
                            />
                          </div>
                          <span className="text-[11px] font-bold text-gray-600 w-8 text-right">{share}%</span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* 5. TODAY'S SALES / RECEIPTS LOG (BUGUNGI KASSA CHEKLARI TARIXI) */}
      <div className="bg-white rounded-3xl p-6 shadow-card border border-gray-100 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-gray-100">
          <div>
            <h3 className="font-bold text-gray-900 text-base flex items-center gap-2">
              <Receipt className="w-5 h-5 text-teal-500" />
              <span>{t('todayReceiptsTitle')}</span>
            </h3>
            <p className="text-xs text-gray-500 mt-0.5">
              {filteredOrders.length} ta operatsiya ({periodLabel})
            </p>
          </div>
          <span className="text-xs font-semibold text-teal-600 bg-teal-50 px-3 py-1 rounded-xl">
            Jonli kassa jurnali
          </span>
        </div>

        {filteredOrders.length === 0 ? (
          <p className="text-xs text-gray-400 text-center py-6">{t('noSalesPeriod')}</p>
        ) : (
          <div className="divide-y divide-gray-50">
            {filteredOrders.slice(0, 10).map(ord => (
              <div
                key={ord.id}
                className="py-3 flex items-center justify-between gap-3 hover:bg-gray-50/50 px-2 rounded-2xl transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-teal-50 text-teal-600 flex items-center justify-center font-bold text-xs">
                    <Receipt className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-gray-900 text-xs">{ord.orderNumber}</span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                        ord.paymentMethod === 'Cash' ? 'bg-emerald-50 text-emerald-700' : 'bg-blue-50 text-blue-700'
                      }`}>
                        {ord.paymentMethod === 'Cash' ? t('cash') : t('card')}
                      </span>
                    </div>
                    <p className="text-[11px] text-gray-400 mt-0.5">
                      {formatDate(ord.createdAt)} • {ord.cashier || 'Kassir'} • {ord.customer || 'Oddiy mijoz'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className="text-xs font-extrabold text-gray-900">{formatCurrency(ord.total)}</p>
                    <p className="text-[11px] text-gray-400">
                      {ord.items?.length || 1} xil mahsulot
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setViewReceiptOrder(ord)}
                    className="p-2 rounded-xl bg-gray-100 hover:bg-teal-50 hover:text-teal-600 transition-colors"
                    title={t('viewReceipt')}
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* View Receipt Modal */}
      {viewReceiptOrder && (
        <ReceiptModal
          order={viewReceiptOrder}
          onClose={() => setViewReceiptOrder(null)}
        />
      )}
    </div>
  );
}
