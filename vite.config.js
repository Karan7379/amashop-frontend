import { defineConfig } from 'vite';

export default defineConfig({
  server: {
    proxy: {
      '/product-service/products': {
        target: 'http://localhost:8083',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/product-service\/products/, '/products')
      },
      '/cart-service/cart': {
        target: 'http://localhost:8084',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/cart-service\/cart/, '/cart')
      },
      '/order-service/orders': {
        target: 'http://localhost:8082',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/order-service\/orders/, '/orders')
      },
      // OAuth2 routes (more specific — must come before /auth-service/auth)
      '/auth-service/oauth2': {
        target: 'http://localhost:8081',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/auth-service\/oauth2/, '/oauth2')
      },
      '/auth-service/login/oauth2': {
        target: 'http://localhost:8081',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/auth-service/, '')
      },
      // General auth API
      '/auth-service/auth': {
        target: 'http://localhost:8081',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/auth-service\/auth/, '/auth')
      }
    }
  },
  build: {
    rollupOptions: {
      input: {
        main: 'index.html',
        cart: 'cart.html',
        category: 'category.html',
        login: 'login.html'
      }
    }
  }
});