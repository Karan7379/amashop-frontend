import { loginUser, signupUser, tryGoogleLogin } from './api.js';

let isLoginMode = true;

function showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const toast = document.createElement('div');
    toast.style.background = type === 'success' ? '#4caf50' : '#f44336';
    toast.style.color = '#fff';
    toast.style.padding = '12px 20px';
    toast.style.borderRadius = '8px';
    toast.style.boxShadow = '0 4px 12px rgba(0,0,0,0.15)';
    toast.innerText = message;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
}

// =============================================
// Handle Google OAuth2 redirect (token in URL)
// =============================================
(function handleOAuthRedirect() {
    const params = new URLSearchParams(window.location.search);
    const token = params.get('token');
    const name = params.get('name');
    const email = params.get('email');

    if (token) {
        // Store auth data from Google OAuth redirect
        localStorage.setItem('token', token);
        localStorage.setItem('username', name || (email ? email.split('@')[0] : 'User'));
        if (email) localStorage.setItem('email', email);

        // Clean the URL (remove token params)
        window.history.replaceState({}, document.title, window.location.pathname);

        // Show success toast briefly, then redirect to target page
        const redirectTarget = params.get('redirect') || 'index.html';
        showToast('Google sign-in successful!');
        setTimeout(() => {
            window.location.href = redirectTarget;
        }, 800);
        return;
    }
})();

const toggleMode = () => {
    isLoginMode = !isLoginMode;
    document.getElementById('pageTitle').innerText = isLoginMode ? 'Sign-In' : 'Create Account';
    document.getElementById('submitBtn').innerText = isLoginMode ? 'Sign-In' : 'Create your AmaShop account';
    document.getElementById('nameGroup').style.display = isLoginMode ? 'none' : 'block';
    document.getElementById('signupToggle').style.display = isLoginMode ? 'block' : 'none';
    document.getElementById('loginToggle').style.display = isLoginMode ? 'none' : 'block';
};

document.getElementById('toggleMode').addEventListener('click', toggleMode);
document.getElementById('toggleModeLogin').addEventListener('click', toggleMode);

document.getElementById('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const name = document.getElementById('name').value;

    try {
        if (!isLoginMode) {
            // Signup
            const signupRes = await signupUser({ name, email, password });
            if (!signupRes.ok) {
                showToast(signupRes.error || 'Signup failed', 'error');
                return;
            }
            showToast(signupRes.demo ? 'Account created (demo mode)! Signing you in...' : 'Account created! Signing you in...');
        }

        // Login
        const loginRes = await loginUser({ email, password });

        if (loginRes.ok) {
            localStorage.setItem('token', loginRes.token);
            localStorage.setItem('username', loginRes.name || (isLoginMode ? email.split('@')[0] : name));
            localStorage.setItem('email', loginRes.email || email);
            showToast(loginRes.demo ? 'Login successful! (demo mode)' : 'Login successful!');
            setTimeout(() => {
                const redirect = new URLSearchParams(window.location.search).get('redirect') || 'index.html';
                window.location.href = redirect;
            }, 800);
        } else {
            showToast(loginRes.error || 'Invalid email or password', 'error');
        }
    } catch (err) {
        console.error(err);
        showToast('An error occurred. Please try again.', 'error');
    }
});

const googleLoginBtn = document.getElementById('googleLoginBtn');
if (googleLoginBtn) {
    googleLoginBtn.addEventListener('click', async (e) => {
        e.preventDefault();
        const result = await tryGoogleLogin(googleLoginBtn.getAttribute('href'));
        if (result.redirectToBackend) {
            window.location.href = googleLoginBtn.getAttribute('href');
            return;
        }
        localStorage.setItem('token', result.token);
        localStorage.setItem('username', result.name);
        localStorage.setItem('email', result.email);
        showToast('Signed in with Google (demo mode)!');
        setTimeout(() => {
            const redirect = new URLSearchParams(window.location.search).get('redirect') || 'index.html';
            window.location.href = redirect;
        }, 800);
    });
}
