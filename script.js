/**
 * Login Logic for Tower of Hanoi
 */

document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('login-form');
    const adminLoginForm = document.getElementById('admin-login-form');
    const guestBtn = document.getElementById('guest-btn');
    
    // UI Elements
    const roleSelection = document.getElementById('role-selection');
    const userSection = document.getElementById('user-login-section');
    const adminSection = document.getElementById('admin-login-section');
    const mainTitle = document.getElementById('main-title');

    // Global toggle functions (making them accessible to onclick)
    window.showForm = (role) => {
        roleSelection.classList.add('hidden');
        if (role === 'user') {
            userSection.classList.remove('hidden');
            mainTitle.textContent = "USER PORTAL";
        } else {
            adminSection.classList.remove('hidden');
            mainTitle.textContent = "ADMIN HQ";
        }
    };

    window.showRoleSelection = () => {
        userSection.classList.add('hidden');
        adminSection.classList.add('hidden');
        roleSelection.classList.remove('hidden');
        mainTitle.textContent = "Tower of Hanoi";
    };

    // Handle User Login
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const username = document.getElementById('username').value.trim();
        const errorMsg = document.getElementById('error-message');

        if (!username) {
            errorMsg.classList.remove('hidden');
            return;
        }

        localStorage.setItem("username", username);
        window.location.href = "game.html";
    });

    // Handle Admin Login
    adminLoginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const id = document.getElementById('admin-username').value.trim();
        const pass = document.getElementById('admin-password').value.trim();
        const errorMsg = document.getElementById('admin-error-message');

        // Basic check for demo
        if (id === 'admin' && pass === 'admin123') {
            localStorage.setItem("username", "Administrator");
            localStorage.setItem("adminSession", "true");
            window.location.href = "admin.html"; // Assuming an admin board exists
        } else {
            errorMsg.classList.remove('hidden');
            errorMsg.textContent = "Invalid Admin Credentials";
        }
    });

    // Handle Guest Access
    guestBtn.addEventListener('click', () => {
        localStorage.setItem("username", "Guest");
        window.location.href = "game.html";
    });
});
