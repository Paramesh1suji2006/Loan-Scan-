// Global authentication check for all pages
function initAuthSystem() {
    const authBtn = document.getElementById('auth-btn');
    if (!authBtn) return;
    
    const isLoggedIn = localStorage.getItem('userLoggedIn') === 'true';
    const userEmail = localStorage.getItem('userEmail');
    
    if (isLoggedIn && userEmail) {
        // User is logged in
        authBtn.textContent = 'Logout';
        authBtn.href = '#';
        authBtn.className = 'logout-btn';
        
        authBtn.onclick = function(e) {
            e.preventDefault();
            handleLogout();
        };
        
        // Add welcome message
        addWelcomeMessage(userEmail);
    } else {
        // User is not logged in
        authBtn.textContent = 'Login';
        authBtn.href = 'login.html';
        authBtn.className = 'login-btn';
        authBtn.onclick = null;
    }
}

function handleLogout() {
    if (confirm('Are you sure you want to logout?')) {
        localStorage.removeItem('userLoggedIn');
        localStorage.removeItem('userEmail');
        localStorage.removeItem('eligibilityData');
        localStorage.removeItem('realTimeResult');
        
        alert('Logged out successfully!');
        window.location.href = 'index.html';
    }
}

function addWelcomeMessage(email) {
    const authBtn = document.getElementById('auth-btn');
    const existingWelcome = document.querySelector('.welcome-message');
    
    if (!existingWelcome && authBtn) {
        const welcomeMsg = document.createElement('li');
        welcomeMsg.className = 'welcome-message';
        welcomeMsg.innerHTML = `<span style="color: #fff; font-size: 0.9rem;">Welcome, ${email.split('@')[0]}</span>`;
        authBtn.parentElement.parentElement.insertBefore(welcomeMsg, authBtn.parentElement);
    }
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', initAuthSystem);