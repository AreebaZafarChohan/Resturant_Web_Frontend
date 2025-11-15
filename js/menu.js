// Menu page JavaScript

document.addEventListener('DOMContentLoaded', function() {
    loadMenuItems();
    setupCategoryFilters();
    
    // Set up Intersection Observer for animations
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.1
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    }, observerOptions);
    
    // Observe all dish cards
    const dishCards = document.querySelectorAll('.dish-card');
    dishCards.forEach(card => {
        observer.observe(card);
    });
});

async function loadMenuItems(category = 'all') {
    try {
        let response;
        
        if (category === 'all') {
            response = await apiCall('/menu');
        } else {
            response = await apiCall(`/menu/category/${category}`);
        }
        
        const menuContainer = document.getElementById('menu-items');
        menuContainer.innerHTML = '';
        
        if (response.length === 0) {
            menuContainer.innerHTML = '<p class="no-items">No items found in this category.</p>';
            return;
        }
        
        response.forEach(item => {
            const itemElement = createMenuItemCard(item);
            menuContainer.appendChild(itemElement);
        });
    } catch (error) {
        console.error('Error loading menu items:', error);
        document.getElementById('menu-items').innerHTML = '<p class="error">Failed to load menu items. Please try again later.</p>';
    }
}

function createMenuItemCard(item) {
    const card = document.createElement('div');
    card.className = 'dish-card'; // Card starts with animation class but will be visible when in viewport
    
    // Calculate average rating stars
    const fullStars = Math.floor(item.rating);
    const hasHalfStar = item.rating % 1 !== 0;
    const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);
    
    let starsHtml = '';
    for (let i = 0; i < fullStars; i++) {
        starsHtml += '<i class="fas fa-star"></i>';
    }
    if (hasHalfStar) {
        starsHtml += '<i class="fas fa-star-half-alt"></i>';
    }
    for (let i = 0; i < emptyStars; i++) {
        starsHtml += '<i class="far fa-star"></i>';
    }
    
    card.innerHTML = `
        <img src="${item.imageUrl || 'images/default-food.jpg'}" alt="${item.name}" class="dish-image">
        <div class="dish-content">
            <div class="dish-category">${item.category}</div>
            <h3 class="dish-name">${item.name}</h3>
            <p class="dish-description">${item.description}</p>
            <div class="dish-price">${formatCurrency(item.price)}</div>
            <div class="dish-rating">
                ${starsHtml}
                <span>(${item.rating})</span>
            </div>
            <button class="add-to-cart" onclick="addToCart(${item.id}, '${item.name.replace(/'/g, "\\'")}', ${item.price}, '${item.imageUrl || 'images/default-food.jpg'}')">
                Add to Cart
            </button>
        </div>
    `;
    
    return card;
}

function setupCategoryFilters() {
    const filterButtons = document.querySelectorAll('.filter-btn');
    
    filterButtons.forEach(button => {
        button.addEventListener('click', function() {
            // Remove active class from all buttons
            filterButtons.forEach(btn => btn.classList.remove('active'));
            
            // Add active class to clicked button
            this.classList.add('active');
            
            // Get category from data attribute
            const category = this.getAttribute('data-category');
            
            // Load menu items for selected category
            loadMenuItems(category);
        });
    });
}

function addToCart(menuItemId, name, price, imageUrl) {
    // Get existing cart from localStorage or create new one
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    
    // Check if item already exists in cart
    const existingItem = cart.find(item => item.id === menuItemId);
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            id: menuItemId,
            name: name,
            price: price,
            imageUrl: imageUrl,
            quantity: 1
        });
    }
    
    // Save updated cart to localStorage
    localStorage.setItem('cart', JSON.stringify(cart));
    
    // Update cart count
    updateCartCount();
    
    // Show notification
    showNotification(`${name} added to cart!`);
}