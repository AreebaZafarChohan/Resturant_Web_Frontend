// Main JavaScript file - Common functionality across all pages

// DOM Content Loaded Event
document.addEventListener('DOMContentLoaded', function() {
    // Mobile Navigation Toggle
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');

    if (hamburger && navMenu) {
        hamburger.addEventListener('click', function() {
            navMenu.classList.toggle('active');
        });

        // Close mobile menu when clicking on a link
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', () => {
                navMenu.classList.remove('active');
            });
        });
    }

    // Check authentication status
    checkAuthStatus();
    
    // Update cart count
    updateCartCount();
});

// Authentication helpers
function checkAuthStatus() {
    const token = localStorage.getItem('token');
    const authBtn = document.getElementById('auth-btn');
    
    if (authBtn) {
        if (token) {
            // User is logged in
            authBtn.textContent = 'Logout';
            authBtn.onclick = logout;
        } else {
            // User is not logged in
            authBtn.textContent = 'Login';
            authBtn.onclick = () => window.location.href = 'login.html';
        }
    }
}

function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    checkAuthStatus();
    window.location.href = 'index.html';
}

function updateCartCount() {
    const cartCountElement = document.querySelector('.cart-count');
    if (!cartCountElement) return;
    
    // Get cart from localStorage
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const count = cart.reduce((total, item) => total + item.quantity, 0);
    
    cartCountElement.textContent = count;
}

// API helper functions
const API_BASE_URL = 'http://localhost:5000/api'; // Update this to your backend URL

// Mock data for testing when backend is not available
const mockData = {
    menuItems: [
        {
            id: 1,
            name: 'Margherita Pizza',
            description: 'Classic pizza with tomato sauce and mozzarella',
            price: 12.99,
            category: 'Pizza',
            imageUrl: 'images/pizza1.jpg',
            rating: 4.5
        },
        {
            id: 2,
            name: 'Pepperoni Pizza', 
            description: 'Pizza topped with pepperoni slices',
            price: 14.99,
            category: 'Pizza',
            imageUrl: 'images/pizza2.jpg',
            rating: 4.7
        },
        {
            id: 3,
            name: 'Veggie Burger',
            description: 'Burger with grilled vegetables and sauce',
            price: 10.99,
            category: 'Burgers',
            imageUrl: 'images/burger1.jpg',
            rating: 4.3
        },
        {
            id: 4,
            name: 'Chicken Burger',
            description: 'Grilled chicken with lettuce and mayo',
            price: 11.99,
            category: 'Burgers', 
            imageUrl: 'images/burger2.jpg',
            rating: 4.6
        },
        {
            id: 5,
            name: 'Spaghetti Carbonara',
            description: 'Pasta with eggs, cheese, pancetta and black pepper',
            price: 13.99,
            category: 'Pasta',
            imageUrl: 'images/pasta1.jpg',
            rating: 4.4
        },
        {
            id: 6,
            name: 'Fettuccine Alfredo',
            description: 'Pasta with creamy Alfredo sauce',
            price: 12.99,
            category: 'Pasta',
            imageUrl: 'images/pasta2.jpg',
            rating: 4.2
        },
        {
            id: 7,
            name: 'Coca Cola',
            description: 'Refreshing cold drink',
            price: 2.99,
            category: 'Drinks',
            imageUrl: 'images/drink1.jpg',
            rating: 4.0
        },
        {
            id: 8,
            name: 'Orange Juice',
            description: 'Freshly squeezed orange juice',
            price: 3.99,
            category: 'Drinks',
            imageUrl: 'images/drink2.jpg',
            rating: 4.5
        },
        {
            id: 9,
            name: 'Chocolate Cake',
            description: 'Rich chocolate cake with cream',
            price: 6.99,
            category: 'Desserts',
            imageUrl: 'images/dessert1.jpg',
            rating: 4.8
        },
        {
            id: 10,
            name: 'Ice Cream',
            description: 'Vanilla ice cream with chocolate sauce',
            price: 4.99,
            category: 'Desserts',
            imageUrl: 'images/dessert2.jpg',
            rating: 4.6
        }
    ]
};

async function apiCall(endpoint, options = {}) {
    // Try the real API first
    try {
        const token = localStorage.getItem('token');
        const headers = {
            'Content-Type': 'application/json',
            ...options.headers
        };

        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }

        const response = await fetch(`${API_BASE_URL}${endpoint}`, {
            ...options,
            headers
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        return response.json();
    } catch (error) {
        console.error(`API call failed for ${endpoint}:`, error);
        
        // Return mock data for menu endpoints if API fails
        if (endpoint.startsWith('/menu')) {
            if (endpoint.includes('/category/')) {
                const category = endpoint.split('/').pop();
                return mockData.menuItems.filter(item => item.category === category);
            } else {
                return mockData.menuItems;
            }
        }
        
        // Throw error for other endpoints that should require backend
        throw error;
    }
}

// Format currency
function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
    }).format(amount);
}

// Show notification
function showNotification(message, type = 'success') {
    // Remove existing notifications
    const existingNotification = document.querySelector('.notification');
    if (existingNotification) {
        existingNotification.remove();
    }
    
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 15px 20px;
        border-radius: 5px;
        color: white;
        z-index: 10000;
        ${type === 'success' ? 'background-color: #27ae60;' : 'background-color: #e74c3c;'}
    `;
    
    document.body.appendChild(notification);
    
    // Remove notification after 3 seconds
    setTimeout(() => {
        notification.remove();
    }, 3000);
}