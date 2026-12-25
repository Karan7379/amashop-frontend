import './style.css';
import './cart.css';
import { clearCart, getCart, placeOrder, removeCartItem } from './api.js';

let authToken = localStorage.getItem('token');
let cartItemsDetailed = [];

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

// 1. Fetch Cart Data
async function fetchCart() {
    if (!authToken) {
        window.location.href = './login.html?redirect=cart.html';
        return;
    }

    try {
        const res = await getCart(authToken);

        if (!res.ok) {
            if (res.unauthorized) {
                localStorage.removeItem('token');
                window.location.href = './login.html?redirect=cart.html';
                return;
            }
            throw new Error(res.error || 'Error fetching cart');
        }

        const cartItems = res.items;

        // items from carta_db already have productName, price, and quantity
        cartItemsDetailed = cartItems.map(dbItem => ({
            productId: dbItem.productId,
            name: dbItem.productName || 'Unknown Product',
            price: dbItem.price || 0,
            quantity: dbItem.quantity,
            cartId: dbItem.id // Just in case
        }));

        renderCartItems();

    } catch (e) {
        console.error("Error fetching cart", e);
        document.getElementById('loadingText').innerText = "Failed to load cart.";
    }
}

async function deleteCartItem(productId) {
    if (!authToken) return;
    try {
        const res = await removeCartItem(authToken, productId);
        if (res.ok) {
            showToast('Item deleted from cart');
            await fetchCart(); // refresh
        }
    } catch (e) {
        showToast('Error deleting item', 'error');
    }
}

function renderCartItems() {
    const container = document.getElementById('cartItemsContainer');
    let totalQuantity = 0;
    let totalPrice = 0;

    if (cartItemsDetailed.length === 0) {
        container.innerHTML = `<p style="font-size: 1.2rem;">Your cart is empty. <a href="./index.html" style="color: #007185;">Continue Shopping</a></p>`;
    } else {
        container.innerHTML = cartItemsDetailed.map(item => {
            totalQuantity += item.quantity;
            totalPrice += item.quantity * item.price;

            const imageMap = {
                'Apple iPhone 15 Pro Max 256GB': 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?q=80&w=400&auto=format&fit=crop',
                'Samsung Galaxy S24 Ultra': 'https://images.unsplash.com/photo-1709405230985-78e718cc9560?q=80&w=400&auto=format&fit=crop',
                'Google Pixel 8 Pro': 'https://images.unsplash.com/photo-1598327105666-5b89351aff97?q=80&w=400&auto=format&fit=crop',
                'OnePlus 12 5G': 'https://images.unsplash.com/photo-1678911820864-e2c567c655d7?q=80&w=400&auto=format&fit=crop',
                'Nothing Phone (2) 256GB': 'https://images.unsplash.com/photo-1688649061031-64d55734bc7e?q=80&w=400&auto=format&fit=crop',
                'Motorola Edge+ (2023)': 'https://images.unsplash.com/photo-1628155930542-3c7a64e2c833?q=80&w=400&auto=format&fit=crop',
                'LG C3 Series 65-Inch Class OLED TV': 'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?q=80&w=400&auto=format&fit=crop',
                'Samsung 55-Inch Neo QLED 4K': 'https://images.unsplash.com/photo-1593784991095-a205039475fe?q=80&w=400&auto=format&fit=crop',
                'Sony Bravia XR 65-Inch OLED': 'https://images.unsplash.com/photo-1558941753-a621150e5644?q=80&w=400&auto=format&fit=crop',
                'TCL 6-Series 4K UHD QLED': 'https://images.unsplash.com/photo-1509281373149-e957c6296406?q=80&w=400&auto=format&fit=crop',
                'Apple MacBook Pro 14-inch M3': 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?q=80&w=400&auto=format&fit=crop',
                'Dell XPS 15 Laptop': 'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?q=80&w=400&auto=format&fit=crop',
                'Lenovo ThinkPad X1 Carbon Gen 11': 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?q=80&w=400&auto=format&fit=crop',
                'ASUS ROG Zephyrus G14 Gaming Laptop': 'https://images.unsplash.com/photo-1603302576837-37561b2e2302?q=80&w=400&auto=format&fit=crop',
                'HP Spectre x360 2-in-1': 'https://images.unsplash.com/photo-1544731612-de7f96afe55f?q=80&w=400&auto=format&fit=crop'
            };

            const fallbacks = {
                'phones': 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?q=80&w=200&auto=format&fit=crop',
                'tvs': 'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?q=80&w=200&auto=format&fit=crop',
                'laptops': 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?q=80&w=200&auto=format&fit=crop'
            };

            let imageStr = imageMap[item.name];
            if (!imageStr) {
                const lowerName = item.name.toLowerCase();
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

            const imgTarget = imageStr ? `src="${imageStr}"` : '';

            return `
          <div class="cart-item">
            <div style="width: 150px; height: 150px; display: flex; align-items: center; justify-content: center; background: #f7f7f7; border-radius: 8px; overflow: hidden; margin-right: 20px;">
                <img class="cart-item-img" 
                     ${imgTarget} 
                     alt="${item.name}" 
                     style="max-height: 100%; max-width: 100%; object-fit: contain; ${!imageStr ? 'display: none;' : ''}" />
            </div>
            <div class="cart-item-details">
                <div class="cart-item-title">${item.name}</div>
                <div style="color: #007600; font-size: 0.9rem; margin-bottom: 5px;">✓ In Stock</div>
                <div style="margin-bottom: 15px;">Quantity: <span style="font-weight: bold;">${item.quantity}</span></div>
                <div style="font-size: 0.9rem;">
                    <a href="#" class="delete-btn" data-id="${item.productId}" style="color: #007185; text-decoration: none;">Delete</a> | 
                    <a href="#" style="color: #007185; text-decoration: none;">Save for later</a>
                </div>
            </div>
            <div class="cart-item-price">$${(item.price * item.quantity).toFixed(2)}</div>
          </div>
          `;
        }).join('');
    }

    // Bind delete events
    document.querySelectorAll('.delete-btn').forEach(btn => {
        btn.addEventListener('click', async (e) => {
            e.preventDefault();
            const pId = e.target.getAttribute('data-id');
            await deleteCartItem(pId);
        });
    });

    // Update Summary
    document.querySelector('.cart-count').textContent = totalQuantity;
    document.getElementById('summaryItemCount').textContent = totalQuantity;
    document.getElementById('summaryTotalItemsPrice').textContent = `$${totalPrice.toFixed(2)}`;
    document.getElementById('summaryTotalPrice').textContent = `$${totalPrice.toFixed(2)}`;
}

document.addEventListener('DOMContentLoaded', () => {
    // Top-bar login check
    const loginBtn = document.getElementById('loginBtn');
    if (authToken) {
        const storedName = localStorage.getItem('username');
        const displayName = storedName ? storedName : 'back';
        const loginLine1 = document.getElementById('loginStatusLine');
        const loginLine2 = loginLine1 ? loginLine1.nextElementSibling : null;
        
        if (loginLine1) loginLine1.textContent = `Hello, ${displayName}`;
        if (loginLine2) loginLine2.textContent = 'Sign Out';
        
        if (loginBtn) {
            loginBtn.addEventListener('click', () => {
                localStorage.removeItem('token');
                localStorage.removeItem('username');
                localStorage.removeItem('email');
                window.location.href = './login.html?redirect=cart.html';
            });
        }
    } else {
        if (loginBtn) {
            loginBtn.addEventListener('click', () => {
               window.location.href = './login.html?redirect=cart.html';
            });
        }
    }

    fetchCart();

    document.querySelector('.checkout-btn')?.addEventListener('click', async () => {
        if (cartItemsDetailed.length === 0) {
            showToast('Your cart is empty', 'error');
        } else {
            showToast('Processing checkout...');

            const orderItems = cartItemsDetailed.map(item => ({
                productId: Number(item.productId),
                productName: item.name,
                quantity: item.quantity,
                price: item.price
            }));

            try {
                const res = await placeOrder(authToken, orderItems);

                if (res.ok) {
                    showToast(res.demo ? 'Order placed! (demo mode)' : 'Checkout successful! Order Placed!');
                    await clearCart(authToken);
                    cartItemsDetailed = [];
                    renderCartItems();
                } else {
                    showToast('Checkout failed', 'error');
                }
            } catch (e) {
                console.error(e);
                showToast('Error during checkout', 'error');
            }
        }
    });

});
