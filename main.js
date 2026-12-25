import './style.css';
import { addCartItem, fetchProductsWithSeed, getCart } from './api.js';

let authToken = localStorage.getItem('token');
let cartCount = 0;

// Utility for showing toast notifications
function showToast(message, type = 'success') {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.style.background = type === 'success' ? '#4caf50' : '#f44336';
  toast.style.color = '#fff';
  toast.style.padding = '12px 20px';
  toast.style.borderRadius = '8px';
  toast.style.boxShadow = '0 4px 12px rgba(0,0,0,0.15)';
  toast.style.animation = 'fadeInDown 0.3s ease';
  toast.innerText = message;
  
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transition = 'opacity 0.3s ease';
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

// 1. Authenticate (Auto-login or signup)
async function addToCart(productId, productName, price) {
    if (!authToken) {
        redirectToLogin();
        return;
    }
    try {
        const res = await addCartItem(authToken, {
            productId: productId,
            productName: String(productName),
            price: Number(price),
            quantity: 1
        });
        if (res.ok) {
            cartCount++;
            const countSpan = document.querySelector('.cart-count');
            if (countSpan) countSpan.textContent = cartCount;
            showToast('Added to cart!');
        }
    } catch (err) {
        console.error("Cart error:", err);
    }
}

function redirectToLogin() {
    window.location.href = './login.html?redirect=index.html';
}

async function handleLogin() {
    redirectToLogin();
}

async function fetchInitialCart() {
  if (!authToken) return;
  try {
    const res = await getCart(authToken);
    if (res.ok) {
      cartCount = res.items.reduce((acc, item) => acc + item.quantity, 0);
      const countSpan = document.querySelector('.cart-count');
      if (countSpan) countSpan.textContent = cartCount;
    }
  } catch(e) {
    console.error(e);
  }
}

// Render Department Categories & Top Sellers Scroller
const renderCategories = async (products) => {
  const container = document.getElementById('categoryContainer');
  const scrollerContainer = document.getElementById('scrollerContainer');
  
  if (!container) return;

  const categories = [
      { id: 'phones', title: 'Smartphones & Accessories', image: 'https://images.unsplash.com/photo-1592890288564-76628a30a657?q=80&w=600&auto=format&fit=crop' },
      { id: 'tvs', title: 'Televisions & Home Theater', image: 'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?q=80&w=600&auto=format&fit=crop' },
      { id: 'laptops', title: 'Laptops & Computers', image: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?q=80&w=600&auto=format&fit=crop' }
  ];

  // Render Grid
  container.innerHTML = categories.map(cat => `
    <div class="category-card" style="cursor: pointer;" onclick="window.location.href='./category.html?type=${cat.id}'">
      <h2>${cat.title}</h2>
      <div class="product-image-container" style="height: 200px; display: flex; align-items: center; justify-content: center; overflow: hidden; background: #fff; border-radius: 8px;">
        <img src="${cat.image}" alt="${cat.title}" loading="lazy" style="max-height: 100%; max-width: 100%; object-fit: cover; transition: transform 0.5s ease;" />
      </div>
      <a href="./category.html?type=${cat.id}" class="shop-now-btn" role="button">Shop ${cat.title}</a>
    </div>
  `).join('');

  // Render Scroller with products
  if (scrollerContainer) {
    try {
        const productList = Array.isArray(products) ? products : [];
        
        const imageMap = {
            'Apple iPhone 15 Pro Max 256GB': 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?q=80&w=200&auto=format&fit=crop',
            'Samsung Galaxy S24 Ultra': 'https://images.unsplash.com/photo-1709405230985-78e718cc9560?q=80&w=200&auto=format&fit=crop',
            'Google Pixel 8 Pro': 'https://images.unsplash.com/photo-1598327105666-5b89351aff97?q=80&w=200&auto=format&fit=crop',
            'Apple MacBook Pro 14-inch M3': 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?q=80&w=200&auto=format&fit=crop',
            'LG C3 Series 65-Inch Class OLED TV': 'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?q=80&w=200&auto=format&fit=crop'
        };

        const topSellers = productList.slice(0, 8); // Just show first 8 as top sellers
        
        scrollerContainer.innerHTML = topSellers.map(p => {
          let imageStr = imageMap[p.name];
          if (!imageStr) {
              const lowerName = p.name.toLowerCase();
              if (/(watch|smartwatch|band)/i.test(lowerName)) imageStr = 'https://images.unsplash.com/photo-1546868871-70c122467d9b?q=80&w=200&auto=format&fit=crop';
              else if (/(phone|iphone|samsung|pixel)/i.test(lowerName)) imageStr = 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?q=80&w=200&auto=format&fit=crop';
              else if (/(tv|oled|display)/i.test(lowerName)) imageStr = 'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?q=80&w=200&auto=format&fit=crop';
              else if (/(laptop|macbook|book)/i.test(lowerName)) imageStr = 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?q=80&w=200&auto=format&fit=crop';
              else imageStr = ''; // Removed generic fallback image
          }

          let categoryType = 'phones';
          if (/(tv|oled|qled|display)/i.test(p.name.toLowerCase())) categoryType = 'tvs';
          else if (/(laptop|macbook|book|xps)/i.test(p.name.toLowerCase())) categoryType = 'laptops';

          const imgTarget = imageStr ? `src="${imageStr}"` : '';

          return `
            <div class="mini-product" onclick="window.location.href='./category.html?type=${categoryType}'">
              <img ${imgTarget} alt="${p.name}" loading="lazy" style="${!imageStr ? 'display: none;' : ''}" />
              <span style="font-size:0.8rem; font-weight:600; text-align:center; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; width:140px;">${p.name}</span>
              <span style="font-size:0.9rem; font-weight:800; color:#B12704;">$${p.price.toFixed(2)}</span>
            </div>
          `;
        }).join('');
    } catch (e) {
        console.error("Error loading scroller", e);
    }
  }
};

const setupInteractions = () => {
  const loginBtn = document.getElementById('loginBtn');
  loginBtn?.addEventListener('click', handleLogin);

  document.querySelectorAll('.add-to-cart-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
          const pId = e.target.getAttribute('data-id');
          const pName = e.target.getAttribute('data-name');
          const pPrice = e.target.getAttribute('data-price');
          addToCart(pId, pName, pPrice);
      });
  });
};

// Initialize
document.addEventListener('DOMContentLoaded', async () => {
  setupInteractions();
  // Check auth state
  if (authToken) {
      const storedName = localStorage.getItem('username');
      const displayName = storedName ? storedName : 'back';
      const loginLine1 = document.getElementById('loginStatusLine');
      const loginLine2 = loginLine1 ? loginLine1.nextElementSibling : null;
      
      if (loginLine1) loginLine1.textContent = `Hello, ${displayName}`;
      if (loginLine2) loginLine2.textContent = 'Sign Out';
      
      const loginBtn = document.getElementById('loginBtn');
      if (loginBtn) {
          loginBtn.removeEventListener('click', handleLogin);
          loginBtn.addEventListener('click', () => {
              localStorage.removeItem('token');
              localStorage.removeItem('username');
              localStorage.removeItem('email');
              window.location.reload(); // Refresh the page to show signed out state
          });
      }

      fetchInitialCart();
  }

  const products = await fetchProductsWithSeed();
  await renderCategories(products);
});
