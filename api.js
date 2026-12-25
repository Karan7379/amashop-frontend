export const DEFAULT_PRODUCTS = [
  // Phones
  { id: 1, name: "Apple iPhone 15 Pro Max 256GB", price: 1199.00, stock: 50 },
  { id: 2, name: "Samsung Galaxy S24 Ultra", price: 1299.00, stock: 35 },
  { id: 3, name: "Google Pixel 8 Pro", price: 899.00, stock: 20 },
  { id: 4, name: "OnePlus 12 5G", price: 799.00, stock: 15 },
  { id: 5, name: "Nothing Phone (2) 256GB", price: 649.00, stock: 25 },
  { id: 6, name: "Motorola Edge+ (2023)", price: 799.99, stock: 12 },
  { id: 7, name: "Apple Watch Series 9 GPS + Cellular", price: 499.00, stock: 30 },
  { id: 8, name: "Samsung Galaxy Watch6 Bluetooth", price: 299.00, stock: 25 },
  // TVs
  { id: 9, name: "LG C3 Series 65-Inch Class OLED TV", price: 1599.00, stock: 10 },
  { id: 10, name: "Samsung 55-Inch Neo QLED 4K", price: 1299.00, stock: 12 },
  { id: 11, name: "Sony Bravia XR 65-Inch OLED", price: 2199.00, stock: 8 },
  { id: 12, name: "TCL 6-Series 4K UHD QLED", price: 949.99, stock: 20 },
  // Laptops
  { id: 13, name: "Apple MacBook Pro 14-inch M3", price: 1599.00, stock: 25 },
  { id: 14, name: "Dell XPS 15 Laptop", price: 1499.00, stock: 18 },
  { id: 15, name: "Lenovo ThinkPad X1 Carbon Gen 11", price: 1699.00, stock: 20 },
  { id: 16, name: "ASUS ROG Zephyrus G14 Gaming Laptop", price: 1399.00, stock: 14 },
  { id: 17, name: "HP Spectre x360 2-in-1", price: 1249.99, stock: 10 }
];

const DEMO_USERS_KEY = 'amashop_demo_users';
const DEMO_ORDERS_KEY = 'amashop_demo_orders';
const FORCE_DEMO = import.meta.env.VITE_DEMO_MODE === 'true';

function isJsonResponse(res) {
  const ct = res.headers.get('content-type') || '';
  return ct.includes('application/json');
}

function isBackendUnavailable(res) {
  if (res.status === 404 && !isJsonResponse(res)) return true;
  if (res.status === 405) return true;
  if (res.status === 502 || res.status === 503 || res.status === 504) return true;
  return false;
}

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function getCartKey(token) {
  const email = localStorage.getItem('email') || token || 'guest';
  return `amashop_demo_cart_${email}`;
}

export function isDemoToken(token) {
  return typeof token === 'string' && token.startsWith('demo-token-');
}

export async function fetchProductsWithSeed() {
  if (!FORCE_DEMO) {
    try {
      const res = await fetch('/product-service/products');
      if (res.ok && isJsonResponse(res)) {
        let products = await res.json();
        if (products.length < DEFAULT_PRODUCTS.length) {
          for (const p of DEFAULT_PRODUCTS) {
            if (!products.some((existing) => existing.name === p.name)) {
              await fetch('/product-service/products', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name: p.name, price: p.price, stock: p.stock })
              });
            }
          }
          const refreshRes = await fetch('/product-service/products');
          if (refreshRes.ok && isJsonResponse(refreshRes)) {
            products = await refreshRes.json();
          }
        }
        return products;
      }
      if (!isBackendUnavailable(res)) {
        throw new Error(`HTTP ${res.status}`);
      }
    } catch (err) {
      if (!(err instanceof TypeError)) {
        console.warn('Product service unavailable, using local catalog:', err);
      }
    }
  }
  return DEFAULT_PRODUCTS;
}

export async function getProducts() {
  if (!FORCE_DEMO) {
    try {
      const res = await fetch('/product-service/products');
      if (res.ok && isJsonResponse(res)) {
        return await res.json();
      }
      if (!isBackendUnavailable(res)) {
        throw new Error(`HTTP ${res.status}`);
      }
    } catch (err) {
      if (!(err instanceof TypeError)) {
        console.warn('Product service unavailable, using local catalog:', err);
      }
    }
  }
  return DEFAULT_PRODUCTS;
}

export async function signupUser({ name, email, password }) {
  if (!FORCE_DEMO) {
    try {
      const res = await fetch('/auth-service/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password })
      });
      if (!isBackendUnavailable(res)) {
        if (!res.ok) return { ok: false, demo: false, error: 'Signup failed' };
        return { ok: true, demo: false };
      }
    } catch {
      // Fall back to local demo auth
    }
  }

  const users = readJson(DEMO_USERS_KEY, []);
  const normalizedEmail = String(email).trim().toLowerCase();
  if (users.some((u) => u.email === normalizedEmail)) {
    return { ok: false, demo: true, error: 'An account with this email already exists' };
  }
  users.push({ name: name || normalizedEmail.split('@')[0], email: normalizedEmail, password });
  writeJson(DEMO_USERS_KEY, users);
  return { ok: true, demo: true };
}

export async function loginUser({ email, password }) {
  if (!FORCE_DEMO) {
    try {
      const res = await fetch('/auth-service/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      if (!isBackendUnavailable(res)) {
        if (!res.ok) return { ok: false, demo: false, error: 'Invalid email or password' };
        const data = await res.json();
        return { ok: true, demo: false, token: data.token, name: data.name };
      }
    } catch {
      // Fall back to local demo auth
    }
  }

  const users = readJson(DEMO_USERS_KEY, []);
  const normalizedEmail = String(email).trim().toLowerCase();
  const user = users.find((u) => u.email === normalizedEmail && u.password === password);
  if (!user) {
    return { ok: false, demo: true, error: 'Invalid email or password (create an account first in demo mode)' };
  }
  return {
    ok: true,
    demo: true,
    token: `demo-token-${btoa(normalizedEmail).replace(/=+$/g, '')}`,
    name: user.name,
    email: user.email
  };
}

export async function tryGoogleLogin(oauthHref) {
  if (!FORCE_DEMO) {
    try {
      const res = await fetch(oauthHref, { method: 'GET', redirect: 'manual' });
      if (res.type === 'opaqueredirect' || (res.status >= 300 && res.status < 400)) {
        return { redirectToBackend: true };
      }
    } catch {
      // Fall back to local demo Google sign-in
    }
  }
  return {
    redirectToBackend: false,
    demo: true,
    token: 'demo-token-google-user',
    name: 'Demo User',
    email: 'demo@amashop.local'
  };
}

export async function getCart(token) {
  if (!FORCE_DEMO && !isDemoToken(token)) {
    try {
      const res = await fetch('/cart-service/cart', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!isBackendUnavailable(res)) {
        if (res.status === 401 || res.status === 403) {
          return { ok: false, unauthorized: true, items: [] };
        }
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        return { ok: true, demo: false, items: await res.json() };
      }
    } catch (err) {
      if (!(err instanceof TypeError)) {
        return { ok: false, unauthorized: false, items: [], error: err.message };
      }
    }
  }
  return { ok: true, demo: true, items: readJson(getCartKey(token), []) };
}

export async function addCartItem(token, item) {
  if (!FORCE_DEMO && !isDemoToken(token)) {
    try {
      const res = await fetch('/cart-service/cart', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(item)
      });
      if (!isBackendUnavailable(res)) {
        return { ok: res.ok, demo: false };
      }
    } catch {
      // Fall back to local cart
    }
  }

  const key = getCartKey(token);
  const cart = readJson(key, []);
  const pid = Number(item.productId);
  const existing = cart.find((c) => Number(c.productId) === pid);
  if (existing) {
    existing.quantity += Number(item.quantity || 1);
  } else {
    cart.push({
      id: Date.now(),
      productId: pid,
      productName: String(item.productName),
      price: Number(item.price),
      quantity: Number(item.quantity || 1)
    });
  }
  writeJson(key, cart);
  return { ok: true, demo: true };
}

export async function removeCartItem(token, productId) {
  if (!FORCE_DEMO && !isDemoToken(token)) {
    try {
      const res = await fetch(`/cart-service/cart/${productId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!isBackendUnavailable(res)) {
        return { ok: res.ok, demo: false };
      }
    } catch {
      // Fall back to local cart
    }
  }

  const key = getCartKey(token);
  const pid = Number(productId);
  const cart = readJson(key, []).filter((c) => Number(c.productId) !== pid);
  writeJson(key, cart);
  return { ok: true, demo: true };
}

export async function clearCart(token) {
  if (!FORCE_DEMO && !isDemoToken(token)) {
    try {
      const res = await fetch('/cart-service/cart/clear', {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!isBackendUnavailable(res)) {
        return { ok: res.ok, demo: false };
      }
    } catch {
      // Fall back to local cart
    }
  }

  writeJson(getCartKey(token), []);
  return { ok: true, demo: true };
}

export async function placeOrder(token, orderItems) {
  if (!FORCE_DEMO && !isDemoToken(token)) {
    try {
      const res = await fetch('/order-service/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(orderItems)
      });
      if (!isBackendUnavailable(res)) {
        return { ok: res.ok, demo: false };
      }
    } catch {
      // Fall back to local order history
    }
  }

  const orders = readJson(DEMO_ORDERS_KEY, []);
  orders.push({
    id: Date.now(),
    createdAt: new Date().toISOString(),
    email: localStorage.getItem('email') || null,
    items: orderItems
  });
  writeJson(DEMO_ORDERS_KEY, orders);
  return { ok: true, demo: true };
}
