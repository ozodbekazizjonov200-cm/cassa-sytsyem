export const INITIAL_CATEGORIES = [
  { id: 'cat-1', name: 'All Menu', icon: 'ShoppingBag', color: 'teal' },
  { id: 'cat-2', name: 'Fruits & Veg', icon: 'Leaf', color: 'green' },
  { id: 'cat-3', name: 'Dairy', icon: 'Coffee', color: 'blue' },
  { id: 'cat-4', name: 'Bakery & Sweets', icon: 'Cake', color: 'yellow' },
  { id: 'cat-5', name: 'Drinks', icon: 'Wine', color: 'teal' },
  { id: 'cat-6', name: 'Grocery & Meat', icon: 'Beef', color: 'orange' },
  { id: 'cat-7', name: 'Household', icon: 'Package', color: 'purple' },
];

export const INITIAL_PRODUCTS = [
  {
    id: 'prod-1', name: 'Red Apple', category: 'cat-2', categoryName: 'Fruits & Veg',
    code: '1001', barcode: '4780010010015', unit: 'kg', weightBased: true,
    price: 18000, purchasePrice: 12000, stock: 85,
    image: 'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=300&q=80',
    description: 'Sarxil qizil olma (tarozi, 1 kg)', rating: 4.9
  },
  {
    id: 'prod-2', name: 'Banana', category: 'cat-2', categoryName: 'Fruits & Veg',
    code: '1002', barcode: '4780010010022', unit: 'kg', weightBased: true,
    price: 24000, purchasePrice: 17000, stock: 60,
    image: 'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=300&q=80',
    description: 'Yangi banan (tarozi, 1 kg)', rating: 4.8
  },
  {
    id: 'prod-3', name: 'Tomatoes', category: 'cat-2', categoryName: 'Fruits & Veg',
    code: '1003', barcode: '4780010010039', unit: 'kg', weightBased: true,
    price: 16000, purchasePrice: 10000, stock: 70,
    image: 'https://images.unsplash.com/photo-1546470427-e26264be0b11?w=300&q=80',
    description: 'Qizil pomidor (tarozi, 1 kg)', rating: 4.7
  },
  {
    id: 'prod-4', name: 'Potatoes', category: 'cat-2', categoryName: 'Fruits & Veg',
    code: '1004', barcode: '4780010010046', unit: 'kg', weightBased: true,
    price: 8000, purchasePrice: 5000, stock: 150,
    image: 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=300&q=80',
    description: 'Toza kartoshka (tarozi, 1 kg)', rating: 4.6
  },
  {
    id: 'prod-5', name: 'Fresh Milk 1L', category: 'cat-3', categoryName: 'Dairy',
    code: '1005', barcode: '4780010010053', unit: 'dona', weightBased: false,
    price: 14000, purchasePrice: 10000, stock: 45,
    image: 'https://images.unsplash.com/photo-1563636619-e9143da7973b?w=300&q=80',
    description: 'Tabiiy sut 3.2%, 1 litr', rating: 4.9
  },
  {
    id: 'prod-6', name: 'Cheese', category: 'cat-3', categoryName: 'Dairy',
    code: '1006', barcode: '4780010010060', unit: 'kg', weightBased: true,
    price: 95000, purchasePrice: 72000, stock: 25,
    image: 'https://images.unsplash.com/photo-1486297678162-eb2a19b0a32d?w=300&q=80',
    description: 'Golland pishlog\'i (tarozi, 1 kg)', rating: 4.8
  },
  {
    id: 'prod-7', name: 'Fresh Bread', category: 'cat-4', categoryName: 'Bakery & Sweets',
    code: '1007', barcode: '4780010010077', unit: 'dona', weightBased: false,
    price: 5000, purchasePrice: 3000, stock: 90,
    image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=300&q=80',
    description: 'Issiq non / buxanka', rating: 4.9
  },
  {
    id: 'prod-8', name: 'Milk Chocolate', category: 'cat-4', categoryName: 'Bakery & Sweets',
    code: '1008', barcode: '4780010010084', unit: 'dona', weightBased: false,
    price: 19000, purchasePrice: 13500, stock: 65,
    image: 'https://images.unsplash.com/photo-1511381939415-e44015466834?w=300&q=80',
    description: 'Sutli shokolad plitkasi 90g', rating: 4.8
  },
  {
    id: 'prod-9', name: 'Coca-Cola 1.5L', category: 'cat-5', categoryName: 'Drinks',
    code: '1009', barcode: '4780010010091', unit: 'dona', weightBased: false,
    price: 15000, purchasePrice: 11000, stock: 120,
    image: 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?w=300&q=80',
    description: 'Salqin ichimlik 1.5 litr', rating: 4.9
  },
  {
    id: 'prod-10', name: 'Mineral Water 1.5L', category: 'cat-5', categoryName: 'Drinks',
    code: '1010', barcode: '4780010010107', unit: 'dona', weightBased: false,
    price: 5000, purchasePrice: 3000, stock: 200,
    image: 'https://images.unsplash.com/photo-1548839140-29a749e1cf4d?w=300&q=80',
    description: 'Gazsiz toza ichimlik suvi 1.5L', rating: 4.7
  },
  {
    id: 'prod-11', name: 'Green Tea', category: 'cat-5', categoryName: 'Drinks',
    code: '1011', barcode: '4780010010114', unit: 'dona', weightBased: false,
    price: 22000, purchasePrice: 15000, stock: 55,
    image: 'https://images.unsplash.com/photo-1564890369478-c89ca6d9cde9?w=300&q=80',
    description: 'Ko\'k choy 200g qadoqda', rating: 4.8
  },
  {
    id: 'prod-12', name: 'Sunflower Oil 1L', category: 'cat-6', categoryName: 'Grocery & Meat',
    code: '1012', barcode: '4780010010121', unit: 'dona', weightBased: false,
    price: 26000, purchasePrice: 20000, stock: 80,
    image: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=300&q=80',
    description: 'Tozalangan kungaboqar yog\'i 1L', rating: 4.8
  },
  {
    id: 'prod-13', name: 'Sugar', category: 'cat-6', categoryName: 'Grocery & Meat',
    code: '1013', barcode: '4780010010138', unit: 'kg', weightBased: true,
    price: 15000, purchasePrice: 11500, stock: 140,
    image: 'https://images.unsplash.com/photo-1581441363689-1f3c3c414635?w=300&q=80',
    description: 'Oq shakar (tarozi, 1 kg)', rating: 4.7
  },
  {
    id: 'prod-14', name: 'Rice', category: 'cat-6', categoryName: 'Grocery & Meat',
    code: '1014', barcode: '4780010010145', unit: 'kg', weightBased: true,
    price: 22000, purchasePrice: 16500, stock: 110,
    image: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=300&q=80',
    description: 'Lazer / Devzira guruch (tarozi, 1 kg)', rating: 4.9
  },
  {
    id: 'prod-15', name: 'Beef Meat', category: 'cat-6', categoryName: 'Grocery & Meat',
    code: '1015', barcode: '4780010010152', unit: 'kg', weightBased: true,
    price: 98000, purchasePrice: 80000, stock: 35,
    image: 'https://images.unsplash.com/photo-1603048297172-c92544798d5a?w=300&q=80',
    description: 'Yangi mol go\'shti lahm (tarozi, 1 kg)', rating: 4.9
  },
  {
    id: 'prod-16', name: 'Washing Powder', category: 'cat-7', categoryName: 'Household',
    code: '1016', barcode: '4780010010169', unit: 'dona', weightBased: false,
    price: 38000, purchasePrice: 28000, stock: 42,
    image: 'https://images.unsplash.com/photo-1583947215259-38e31be8751f?w=300&q=80',
    description: 'Kir yuvish kukuni avtomat 3 kg', rating: 4.7
  },
];

export const INITIAL_STAFF = [
  {
    id: 'staff-1', name: 'Admin User', username: 'admin', password: '1201',
    role: 'admin', salary: 6000000, email: 'admin@pos.uz', phone: '+998901234567',
    avatar: null, status: 'active', createdAt: new Date().toISOString()
  },
  {
    id: 'staff-2', name: 'Aziz Karimov', username: 'cashier1', password: 'cash123',
    role: 'cashier', salary: 3500000, email: 'aziz@pos.uz', phone: '+998901234568',
    avatar: null, status: 'active', createdAt: new Date().toISOString()
  },
  {
    id: 'staff-3', name: 'Malika Yusupova', username: 'cashier2', password: 'cash456',
    role: 'cashier', salary: 3500000, email: 'malika@pos.uz', phone: '+998901234569',
    avatar: null, status: 'active', createdAt: new Date().toISOString()
  },
];

export const INITIAL_CUSTOMERS = [
  {
    id: 'cust-1', name: 'Bobur Rashidov', phone: '+998901111111',
    email: 'bobur@email.com', address: 'Toshkent, Yunusobod', totalOrders: 15, totalSpent: 1250000,
    createdAt: new Date(Date.now() - 86400000 * 60).toISOString()
  },
  {
    id: 'cust-2', name: 'Shahlo Mirzayeva', phone: '+998902222222',
    email: 'shahlo@email.com', address: 'Toshkent, Chilonzor', totalOrders: 8, totalSpent: 680000,
    createdAt: new Date(Date.now() - 86400000 * 30).toISOString()
  },
  {
    id: 'cust-3', name: 'Jasur Toshmatov', phone: '+998903333333',
    email: 'jasur@email.com', address: 'Toshkent, Mirzo Ulugbek', totalOrders: 22, totalSpent: 2100000,
    createdAt: new Date(Date.now() - 86400000 * 90).toISOString()
  },
];

export const INITIAL_SETTINGS = {
  storeName: "Smart Market",
  storeAddress: "Toshkent, Chilonzor tumani, 12-uy",
  storePhone: "+998 71 123 45 67",
  inn: "305849210",
  currency: "UZS",
  taxRate: 12,
  discount: 0,
  receiptFooter: "Xaridingiz uchun rahmat! Yana tashrif buyuring!",
  theme: "light",
  logo: null,
};

function generateOrdersData() {
  const orders = [];
  const names = ['Bobur R.', 'Shahlo M.', 'Jasur T.', 'Alisher N.', 'Nilufar K.', 'Oddiy mijoz', 'Oddiy mijoz'];

  for (let i = 0; i < 12; i++) {
    const today = new Date();
    today.setHours(9 + Math.floor(i * 0.7), (i * 19) % 60, 0, 0);
    const startIdx = (i * 2) % (INITIAL_PRODUCTS.length - 2);
    const items = INITIAL_PRODUCTS.slice(startIdx, startIdx + 2).map(p => ({
      ...p,
      quantity: p.weightBased ? Number((1 + (i % 3) * 0.5).toFixed(2)) : ((i + 1) % 3) + 1
    }));
    const subtotal = items.reduce((s, it) => s + Math.round(it.price * it.quantity), 0);
    const discount = (i % 4 === 0) ? Math.round(subtotal * 0.05) : 0;
    const discountedSubtotal = subtotal - discount;
    const tax = Math.round(discountedSubtotal * 0.12);
    const total = Math.round(discountedSubtotal + tax);

    orders.push({
      id: `ord-today-${i + 1}`,
      orderNumber: `CHK-${1050 + i}`,
      type: 'Magazin',
      status: 'completed',
      customer: names[i % names.length],
      items,
      subtotal,
      discount,
      tax,
      total,
      paymentMethod: i % 2 === 0 ? 'Cash' : 'Card',
      createdAt: today.toISOString(),
      cashier: INITIAL_STAFF[i % 2 === 0 ? 0 : 1].name,
    });
  }

  for (let i = 12; i < 40; i++) {
    const date = new Date(Date.now() - (Math.random() * 25 + 1) * 86400000);
    const startIdx = (i * 3) % (INITIAL_PRODUCTS.length - 2);
    const items = INITIAL_PRODUCTS.slice(startIdx, startIdx + 2).map(p => ({
      ...p,
      quantity: p.weightBased ? Number((0.5 + (i % 4) * 0.5).toFixed(2)) : (i % 3) + 1
    }));
    const subtotal = items.reduce((s, it) => s + Math.round(it.price * it.quantity), 0);
    orders.push({
      id: `ord-${i + 1}`,
      orderNumber: `CHK-${1000 + i}`,
      type: 'Magazin',
      status: i % 10 === 0 ? 'cancelled' : 'completed',
      customer: names[i % names.length],
      items,
      subtotal,
      discount: 0,
      tax: Math.round(subtotal * 0.12),
      total: Math.round(subtotal * 1.12),
      paymentMethod: i % 2 === 0 ? 'Cash' : 'Card',
      createdAt: date.toISOString(),
      cashier: INITIAL_STAFF[i % 2 === 0 ? 0 : 1].name,
    });
  }
  return orders;
}

export const INITIAL_ORDERS = generateOrdersData();

export function formatCurrency(amount) {
  return new Intl.NumberFormat('uz-UZ').format(Math.round(amount)) + " so'm";
}

export function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString('uz-UZ', {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit'
  });
}
