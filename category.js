import './style.css';
import { addCartItem, getCart, getProducts } from './api.js';

let authToken = localStorage.getItem('token');
let cartCount = 0;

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

async function fetchInitialCart() {
  if (!authToken) return;
  try {
    const res = await getCart(authToken);
    if (res.ok) {
      cartCount = res.items.reduce((acc, item) => acc + item.quantity, 0);
      const countSpan = document.querySelector('.cart-count');
      if (countSpan) countSpan.textContent = cartCount;
    }
  } catch (e) {
    console.error(e);
  }
}

function redirectToLogin() {
  const currentPath = window.location.pathname.split('/').pop() || 'index.html';
  const params = window.location.search;
  window.location.href = `./login.html?redirect=${currentPath}${encodeURIComponent(params)}`;
}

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
      if (countSpan) {
        countSpan.textContent = cartCount;
        countSpan.style.animation = 'pulse 0.3s ease';
        setTimeout(() => countSpan.style.animation = '', 300);
      }
      showToast('Product added to cart!');
    } else {
      showToast('Failed to add to cart', 'error');
    }
  } catch (err) {
    showToast('Network error while adding to cart', 'error');
  }
}

async function renderCategory() {
  // get URL param
  const urlParams = new URLSearchParams(window.location.search);
  const type = urlParams.get('type') || ''; // phones, tvs, laptops

  // Set titles
  const titleMap = {
    'phones': 'Smartphones & Accessories',
    'tvs': 'Televisions & Home Theater',
    'laptops': 'Laptops & Computers'
  };
  document.getElementById('categoryTitle').textContent = titleMap[type] || 'All Products';

  try {
    const products = await getProducts();

    // Filter products based on name heuristic
    let filtered = [];
    if (type === 'phones') {
      filtered = products.filter(p => /(phone|samsung|pixel|oneplus|iphone|motorola|nothing|mobile|smartphone)/i.test(p.name));
    } else if (type === 'tvs') {
      filtered = products.filter(p => /(tv|television|oled|qled|tcl|lg|sony|display|monitor)/i.test(p.name));
    } else if (type === 'laptops') {
      filtered = products.filter(p => /(laptop|macbook|thinkpad|zephyrus|spectre|book|pavilion|inspiron|xps)/i.test(p.name));
    } else {
      filtered = products;
    }

    const listContainer = document.getElementById('productList');
    if (filtered.length === 0) {
      listContainer.innerHTML = '<p>No products found in this category.</p>';
      return;
    }

    listContainer.innerHTML = filtered.map(p => {
      const imageMap = {
        'Apple iPhone 15 Pro Max 256GB': 'https://m.media-amazon.com/images/I/41lQuD3zXhL._SY300_SX300_QL70_FMwebp_.jpg',
        'Samsung Galaxy S24 Ultra': 'https://m.media-amazon.com/images/I/41X9qNxoJKL._SY300_SX300_QL70_FMwebp_.jpg',
        'Google Pixel 8 Pro': 'https://m.media-amazon.com/images/I/71r0349s3cL._SX679_.jpg',
        'OnePlus 12 5G': 'https://m.media-amazon.com/images/I/71YzJwmRFCL._SL1500_.jpg',
        'Nothing Phone (2) 256GB': 'https://encrypted-tbn2.gstatic.com/shopping?q=tbn:ANd9GcS4QKuYTqjuZtuhfLWpCeWFS8uGAQRpKmAUu25hVNeogG1Cj5R7c8nAupdxvnnuma-3pL8_Fqi-k0kPLyVr01SJcWAWfs7noQ',
        'Motorola Edge+ (2023)': 'https://m.media-amazon.com/images/I/71ciwmAEyRL._SL1500_.jpg',
        'LG C3 Series 65-Inch Class OLED TV': 'https://encrypted-tbn3.gstatic.com/shopping?q=tbn:ANd9GcSlYJ-hqgviy5X9YYjrXQU_bFzurHw8B4IiuK2a3IMgrNk5ohDPGi7Elic_s8VQvwZzTggRa-rj15sGejrEVwgnJan_7op_GwImg-gKGamjFWfY3Swa0b5lgss',
        'Samsung 55-Inch Neo QLED 4K': 'https://media-ik.croma.com/prod/https://media.tatacroma.com/Croma%20Assets/Entertainment/Television/Images/315370_0_m2julo.png?tr=w-640',
        'Sony Bravia XR 65-Inch OLED': 'https://encrypted-tbn1.gstatic.com/shopping?q=tbn:ANd9GcRUbseV0j_UEcJDEdpdwEAG1o4B7TTyBS_khGmeQLKyBEH1mPp7iYzmlPSN6G--PeJgfa1Fnl6pzSYC2gTUA7AjPS3W4p3eaBLXftJyDvIreMY-iYKCcD71HQ',
        'TCL 6-Series 4K UHD QLED': 'https://encrypted-tbn3.gstatic.com/shopping?q=tbn:ANd9GcT0mAefYkD_UVLISqug-78YvdqgES_qgUque16MyBv63BExgXTcxdtXxL_0McPKo4CItw0ERxFmhhlOydQJRkbNQac_BT1WF7GeC3leskAc1WjotDMha7rWhL0',
        'Apple MacBook Pro 14-inch M3': 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?q=80&w=600&auto=format&fit=crop',
        'Dell XPS 15 Laptop': 'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?q=80&w=600&auto=format&fit=crop',
        'Lenovo ThinkPad X1 Carbon Gen 11': 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?q=80&w=600&auto=format&fit=crop',
        'ASUS ROG Zephyrus G14 Gaming Laptop': 'https://images.unsplash.com/photo-1603302576837-37561b2e2302?q=80&w=600&auto=format&fit=crop',
        'HP Spectre x360 2-in-1': 'https://images.unsplash.com/photo-1544731612-de7f96afe55f?q=80&w=600&auto=format&fit=crop'
      };

      const fallbacks = {
        'phones': 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?q=80&w=400&auto=format&fit=crop',
        'tvs': 'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?q=80&w=400&auto=format&fit=crop',
        'laptops': 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?q=80&w=400&auto=format&fit=crop'
      };

      let imageStr = imageMap[p.name];
      if (!imageStr) {
        const lowerName = p.name.toLowerCase();
        if (/(watch|smartwatch|band)/i.test(lowerName)) imageStr = 'https://images.unsplash.com/photo-1546868871-70c122467d9b?q=80&w=400&auto=format&fit=crop';
        else if (/(iphone|ios)/i.test(lowerName)) imageStr = 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?q=80&w=400&auto=format&fit=crop';
        else if (/(samsung|galaxy)/i.test(lowerName) && !/(watch)/i.test(lowerName)) imageStr = 'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?q=80&w=400&auto=format&fit=crop';
        else if (/(apple)/i.test(lowerName) && !/(watch)/i.test(lowerName)) imageStr = 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?q=80&w=400&auto=format&fit=crop';
        else if (/(pixel|google)/i.test(lowerName)) imageStr = 'https://images.unsplash.com/photo-1598327105666-5b89351aff97?q=80&w=400&auto=format&fit=crop';
        else if (/(phone|mobile|smartphone|android|oneplus|motorola|nothing)/i.test(lowerName)) imageStr = fallbacks['phones'];
        else if (/(macbook|apple laptop)/i.test(lowerName)) imageStr = 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?q=80&w=400&auto=format&fit=crop';
        else if (/(laptop|computer|notebook|pc|dell|hp|lenovo|thinkpad|asus|rog)/i.test(lowerName)) imageStr = fallbacks['laptops'];
        else if (/(tv|television|oled|qled|display|lg|sony)/i.test(lowerName)) imageStr = fallbacks['tvs'];
        else imageStr = ''; // Removed generic fallback image
      }

      // If no image is found at all, we'll just not render the src
      const imgTarget = imageStr ? `src="${imageStr}"` : '';

      return `
          <div class="category-card item-listing-card">
            <div class="product-image-container" style="height: 200px; display: flex; align-items: center; justify-content: center; overflow: hidden; background: #f7f7f7; border-radius: 8px;">
                <img ${imgTarget} 
                     alt="${p.name}" 
                     style="max-height: 100%; max-width: 100%; object-fit: contain; transition: transform 0.3s ease; ${!imageStr ? 'display: none;' : ''}" 
                     class="product-img" />
            </div>
            <div style="padding: 10px; display: flex; flex-direction: column; flex-grow: 1;">
              <h3 style="font-size: 1rem; color: #0f1111; margin-bottom: 8px; line-height: 1.2; height: 2.4em; overflow: hidden; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical;">${p.name}</h3>
              <div style="font-size: 1.3rem; font-weight: 800; color: #0f1111; margin-bottom: 8px;">
                  $${p.price.toFixed(2)}
              </div>
              <p style="color: #007600; font-size: 0.85rem; margin-bottom: 12px;">✓ Prime FREE Delivery</p>
              <button class="add-to-cart-btn" data-id="${p.id}" data-name="${p.name}" data-price="${p.price}" style="
                  background: linear-gradient(to bottom, #ffd814, #f7ca00); 
                  border: 1px solid #f2c200;
                  padding: 8px 15px; 
                  border-radius: 20px; 
                  cursor: pointer; 
                  font-weight: 500;
                  transition: all 0.2s;
                  width: 100%;
                  margin-top: auto;
                  box-shadow: 0 2px 5px rgba(213,217,217,.5);
              ">Add to Cart</button>
            </div>
          </div>
          `;
    }).join('');

    // Attach Add To Cart events
    document.querySelectorAll('.add-to-cart-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const pId = e.target.getAttribute('data-id');
        const pName = e.target.getAttribute('data-name');
        const pPrice = e.target.getAttribute('data-price');
        addToCart(pId, pName, pPrice);
      });
    });

  } catch (e) {
    console.error(e);
    document.getElementById('productList').innerHTML = '<p>Failed to load products.</p>';
  }
}

document.addEventListener('DOMContentLoaded', () => {
  // Setup login interaction
  const loginBtn = document.getElementById('loginBtn');
  if (loginBtn && !authToken) {
      loginBtn.addEventListener('click', redirectToLogin);
  }

  if (authToken) {
      const storedName = localStorage.getItem('username');
      const displayName = storedName ? storedName : 'back';
      const loginLine1 = document.getElementById('loginStatusLine');
      const loginLine2 = loginLine1 ? loginLine1.nextElementSibling : null;
      
      if (loginLine1) loginLine1.textContent = `Hello, ${displayName}`;
      if (loginLine2) loginLine2.textContent = 'Sign Out';
      
      if (loginBtn) {
          loginBtn.removeEventListener('click', redirectToLogin);
          loginBtn.addEventListener('click', () => {
              localStorage.removeItem('token');
              localStorage.removeItem('username');
              localStorage.removeItem('email');
              window.location.reload(); // Refresh to show signed out state
          });
      }
  }

  fetchInitialCart();
  renderCategory();
});
