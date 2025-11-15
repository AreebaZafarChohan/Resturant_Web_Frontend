// Home page JavaScript

document.addEventListener('DOMContentLoaded', function() {
    loadTrendingDishes();
});

async function loadTrendingDishes() {
    try {
        const response = await apiCall('/menu');
        const trendingDishes = response.slice(0, 6); // Get first 6 items as trending
        const dishesContainer = document.getElementById('trending-dishes');
        
        dishesContainer.innerHTML = '';
        
        trendingDishes.forEach(dish => {
            const dishElement = createDishCard(dish);
            dishesContainer.appendChild(dishElement);
        });
    } catch (error) {
        console.error('Error loading trending dishes:', error);
    }
}

function createDishCard(dish) {
    const dishCard = document.createElement('div');
    dishCard.className = 'dish-card';
    
    // Calculate average rating stars
    const fullStars = Math.floor(dish.rating);
    const hasHalfStar = dish.rating % 1 !== 0;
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
    
    dishCard.innerHTML = `
        <img src="${dish.imageUrl || 'images/default-food.jpg'}" alt="${dish.name}" class="dish-image">
        <div class="dish-content">
            <div class="dish-category">${dish.category}</div>
            <h3 class="dish-name">${dish.name}</h3>
            <p class="dish-description">${dish.description}</p>
            <div class="dish-price">${formatCurrency(dish.price)}</div>
            <div class="dish-rating">
                ${starsHtml}
                <span>(${dish.rating})</span>
            </div>
            <button class="add-to-cart" onclick="addToCart(${dish.id}, '${dish.name}', ${dish.price}, '${dish.imageUrl || 'images/default-food.jpg'}')">
                Add to Cart
            </button>
        </div>
    `;
    
    return dishCard;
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