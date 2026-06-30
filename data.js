// data.js — Product data + Local API layer

const PRODUCTS = [
  { id: 1,  name: 'Espresso Classico',      price: 3.50,  stock: 50, is_active: 1, image_path: 'images/hot-beverages.png' },
  { id: 2,  name: 'Creamy Cold Brew',        price: 4.75,  stock: 40, is_active: 1, image_path: 'images/cold-beverages.png' },
  { id: 3,  name: 'Signature Mocha',         price: 5.00,  stock: 35, is_active: 1, image_path: 'images/hot-beverages.png' },
  { id: 4,  name: 'Caramel Macchiato',       price: 5.25,  stock: 30, is_active: 1, image_path: 'images/cold-beverages.png' },
  { id: 5,  name: 'Refreshing Lemonade',     price: 3.25,  stock: 60, is_active: 1, image_path: 'images/refreshment.png' },
  { id: 6,  name: 'Belgian Waffle Delight',  price: 6.00,  stock: 25, is_active: 1, image_path: 'images/desserts.png' },
  { id: 7,  name: 'Crispy Burger Combo',     price: 8.50,  stock: 20, is_active: 1, image_path: 'images/burger-frenchfries.png' },
  { id: 8,  name: 'Special Coffee Combo',    price: 9.99,  stock: 15, is_active: 1, image_path: 'images/special-combo.png' },
  { id: 9,  name: 'Vanilla Latte',           price: 4.50,  stock: 45, is_active: 1, image_path: 'images/hot-beverages.png' },
  { id: 10, name: 'Mango Smoothie',          price: 4.00,  stock: 30, is_active: 1, image_path: 'images/refreshment.png' },
  { id: 11, name: 'Chocolate Brownie',       price: 3.75,  stock: 40, is_active: 1, image_path: 'images/desserts.png' },
  { id: 12, name: 'Iced Americano',          price: 3.50,  stock: 55, is_active: 1, image_path: 'images/cold-beverages.png' },
];

const COUPONS = {
  'COFFEE35': { discount_pct: 35, label: '35% off first order' },
  'SAVE10':   { discount_pct: 10, label: '10% off' },
  'WELCOME20':{ discount_pct: 20, label: '20% welcome discount' },
};

const DEMO_ORDERS = [
  { id: 1001, items_summary: 'Espresso Classico x2, Creamy Cold Brew x1',        payment_method: 'delivery', coupon_code: 'COFFEE35', discount_amount: 3.18, total_amount: 8.50,  status: 'completed', created_at: '2026-06-20 10:30:00' },
  { id: 1002, items_summary: 'Signature Mocha x1, Belgian Waffle Delight x2',    payment_method: 'wallet',   coupon_code: '',         discount_amount: 0,    total_amount: 17.00, status: 'preparing', created_at: '2026-06-25 14:15:00' },
  { id: 1003, items_summary: 'Crispy Burger Combo x1, Mango Smoothie x2',        payment_method: 'visa',     coupon_code: 'SAVE10',   discount_amount: 1.65, total_amount: 14.85, status: 'pending',   created_at: '2026-06-28 09:00:00' },
];

// ProductsAPI — async layer; swap getAll() to fetch a real endpoint without touching any other file
const ProductsAPI = {
  getAll: function () {
    return Promise.resolve(PRODUCTS);
  },
  getActive: function () {
    return Promise.resolve(PRODUCTS.filter(function (p) { return p.is_active; }));
  },
  search: function (query) {
    var q = (query || '').trim().toLowerCase();
    if (!q) return this.getActive();
    return Promise.resolve(
      PRODUCTS.filter(function (p) { return p.is_active && p.name.toLowerCase().includes(q); })
    );
  },
  getById: function (id) {
    return Promise.resolve(PRODUCTS.find(function (p) { return p.id === id; }) || null);
  }
};
