const AUTH_API_URL = '/api/auth';

// Login handling
const loginForm = document.getElementById('login-form');
if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        const errorMsg = document.getElementById('error-msg');
        const authCard = document.getElementById('auth-card');

        try {
            const url = `${AUTH_API_URL}/login`;
            console.log(`Attempting login at: ${url}`);
            
            if (window.location.protocol === 'file:') {
                throw new Error("Local file detected. Please use http://localhost:3000");
            }

            const response = await fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });

            const data = await response.json();

            if (response.ok) {
                localStorage.setItem('token', data.token);
                localStorage.setItem('username', data.username);
                // Trigger success animation
                const btn = loginForm.querySelector('button');
                btn.innerText = 'Identity Verified';
                btn.style.background = 'linear-gradient(135deg, #10b981, #059669)';
                
                setTimeout(() => {
                    window.location.href = 'index.html';
                }, 1000);
            } else {
                // Shake effect on error
                authCard.classList.add('shake');
                errorMsg.innerText = data.msg || 'Verification failed.';
                errorMsg.style.display = 'block';
                setTimeout(() => authCard.classList.remove('shake'), 500);
            }
        } catch (err) {
            console.error(err);
            errorMsg.innerText = `Network Error: ${err.message}. Ensure server is running at http://localhost:3000`;
            errorMsg.style.display = 'block';
        }
    });
}

// Signup handling
const signupForm = document.getElementById('signup-form');
if (signupForm) {
    signupForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const username = document.getElementById('username').value;
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        const errorMsg = document.getElementById('error-msg');

        try {
            const response = await fetch(`${AUTH_API_URL}/signup`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, email, password })
            });

            const data = await response.json();

            if (response.ok) {
                // Success animation
                const btn = signupForm.querySelector('button');
                btn.innerText = 'Identity Created';
                btn.style.background = 'linear-gradient(135deg, #10b981, #059669)';
                
                setTimeout(() => {
                    window.location.href = 'login.html';
                }, 1500);
            } else {
                errorMsg.innerText = data.msg || 'Signup failed.';
                errorMsg.style.display = 'block';
            }
        } catch (err) {
            console.error(err);
            errorMsg.innerText = 'Network error. Is the server running?';
            errorMsg.style.display = 'block';
        }
    });
}

// Logout function
window.logout = () => {
    console.log('Logging out...');
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    localStorage.removeItem('expense_data_cache');
    localStorage.removeItem('expense_settings_cache');
    window.location.href = 'login.html';
};

// Auto-run auth check on file load
(function checkAuth() {
    const token = localStorage.getItem('token');
    const path = window.location.pathname;
    const isAuthPage = path.includes('login.html') || path.includes('signup.html');
    
    if (!token && !isAuthPage) {
        window.location.href = 'login.html';
    } else if (token && isAuthPage) {
        window.location.href = 'index.html';
    }
})();
