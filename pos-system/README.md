# 🛒 POS Cashier Management System

A complete, modern Point of Sale (POS) system built with React JS, Tailwind CSS, and Recharts.

## 🚀 Getting Started

```bash
cd pos-system
npm install
npm run dev
```

Then open **http://localhost:5173** in your browser.

## 🔐 Demo Login Credentials

| Role | Username | Password |
|------|----------|----------|
| Admin | `admin` | `admin123` |
| Cashier | `cashier1` | `cash123` |

## ✨ Features

### 🧾 Cashier Dashboard
- Product grid with images, prices, categories
- Real-time search and category filtering
- One-click add to cart
- Order type tabs: Dine In, Wait List, Take Away
- Customer selector

### 🛒 Shopping Cart & Checkout
- Add/remove items with quantity controls
- Discount percentage field
- Auto-calculated tax (12% default)
- Payment methods: Cash, Card, Other
- Receipt generation and print

### 📦 Product Management
- Full CRUD (Add/Edit/Delete)
- Image URL support
- Barcode, category, prices, stock
- Search and filter

### 📊 Inventory Management
- Stock level visualization
- Stock In / Stock Out operations
- Activity log
- Low stock alerts

### 🗂️ Categories Management
- Create/Edit/Delete categories
- Icon and color picker

### 📋 Orders Management
- View all orders with status
- Filter by status and date
- Complete or cancel pending orders
- Full order detail modal

### 👥 Customers Management
- Add/Edit/Delete customers
- Purchase history
- Total spent tracking

### 📈 Reports & Analytics
- Weekly/Monthly/Yearly periods
- Revenue and Profit charts
- Category revenue breakdown
- Payment method distribution

### 👤 Staff Management (Admin only)
- Add/Edit/Delete staff members
- Admin and Cashier roles
- Active/Inactive status

### ⚙️ Settings
- Store name, address, phone
- Currency (UZS default)
- Tax rate configuration
- Receipt footer message
- Personal profile editing

## 🏗️ Tech Stack

- React 18, React Router v6, Tailwind CSS v3, Recharts, Lucide React, Vite
