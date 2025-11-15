// Cart page JavaScript

document.addEventListener('DOMContentLoaded', function() {
    loadCartItems();
});

function loadCartItems() {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const cartItemsContainer = document.getElementById('cart-items');
    const checkoutBtn = document.getElementById('checkout-btn');
    
    if (cart.length === 0) {
        cartItemsContainer.innerHTML = `
            <div class="empty-cart">
                <i class="fas fa-shopping-cart"></i>
                <h3>Your cart is empty</h3>
                <p>Add delicious items from our menu</p>
                <a href="menu.html" class="btn btn-primary">Browse Menu</a>
            </div>
        `;
        checkoutBtn.disabled = true;
        updateCartSummary();
        return;
    }
    
    cartItemsContainer.innerHTML = '';
    
    cart.forEach((item, index) => {
        const cartItemElement = createCartItemElement(item, index);
        cartItemsContainer.appendChild(cartItemElement);
    });
    
    checkoutBtn.disabled = false;
    updateCartSummary();
}

function createCartItemElement(item, index) {
    const cartItem = document.createElement('div');
    cartItem.className = 'cart-item';
    cartItem.innerHTML = `
        <img src="${item.imageUrl}" alt="${item.name}" class="cart-item-image">
        <div class="cart-item-details">
            <h3 class="cart-item-name">${item.name}</h3>
            <div class="cart-item-price">${formatCurrency(item.price)}</div>
            <div class="quantity-controls">
                <button class="quantity-btn" onclick="updateQuantity(${index}, -1)">-</button>
                <span class="quantity">${item.quantity}</span>
                <button class="quantity-btn" onclick="updateQuantity(${index}, 1)">+</button>
                <button class="remove-btn" onclick="removeFromCart(${index})">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        </div>
    `;
    
    return cartItem;
}

function updateQuantity(index, change) {
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    
    if (cart[index]) {
        cart[index].quantity += change;
        
        // Remove item if quantity becomes 0 or less
        if (cart[index].quantity <= 0) {
            cart.splice(index, 1);
        }
        
        localStorage.setItem('cart', JSON.stringify(cart));
        
        // Update UI
        loadCartItems();
        updateCartCount();
    }
}

function removeFromCart(index) {
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    
    if (index >= 0 && index < cart.length) {
        cart.splice(index, 1);
        localStorage.setItem('cart', JSON.stringify(cart));
        
        // Update UI
        loadCartItems();
        updateCartCount();
    }
}

function updateCartSummary() {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    let subtotal = 0;
    
    cart.forEach(item => {
        subtotal += item.price * item.quantity;
    });
    
    const tax = subtotal * 0.08; // 8% tax
    const delivery = subtotal > 0 ? 3.99 : 0; // $3.99 delivery fee
    const total = subtotal + tax + delivery;
    
    document.getElementById('subtotal').textContent = formatCurrency(subtotal);
    document.getElementById('tax').textContent = formatCurrency(tax);
    document.getElementById('delivery').textContent = formatCurrency(delivery);
    document.getElementById('total').textContent = formatCurrency(total);
}

// Add event listener to checkout button
document.addEventListener('DOMContentLoaded', function() {
    const checkoutBtn = document.getElementById('checkout-btn');
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', processCheckout);
    }
});

async function processCheckout() {
    const token = localStorage.getItem('token');
    
    if (!token) {
        showNotification('Please login to continue with checkout', 'error');
        setTimeout(() => {
            window.location.href = 'login.html';
        }, 2000);
        return;
    }
    
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    
    if (cart.length === 0) {
        showNotification('Your cart is empty', 'error');
        return;
    }
    
    // Prepare order data
    const orderItems = cart.map(item => ({
        menuItemId: item.id,
        quantity: item.quantity,
        priceAtPurchase: item.price
    }));
    
    const orderData = {
        items: orderItems,
        totalAmount: calculateTotal()
    };
    
    try {
        // This would typically create a checkout session with your backend
        // For now, we'll show a notification
        showNotification('Proceeding to checkout...', 'success');
        
        // In a real implementation, you would call your backend API to create a checkout session
        // const response = await apiCall('/orders/create-checkout-session', {
        //     method: 'POST',
        //     body: JSON.stringify(orderData)
        // });
        
        // Then redirect to Stripe checkout
        // window.location.href = `https://checkout.stripe.com/pay/${response.sessionId}`;
        
        // For demo purposes, we'll just clear the cart and redirect to order confirmation
        setTimeout(() => {
            localStorage.removeItem('cart');
            updateCartCount();
            showNotification('Order placed successfully!', 'success');
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 2000);
        }, 2000);
    } catch (error) {
        console.error('Error processing checkout:', error);
        showNotification('Error processing checkout. Please try again.', 'error');
    }
}

function calculateTotal() {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    let subtotal = 0;
    
    cart.forEach(item => {
        subtotal += item.price * item.quantity;
    });
    
    const tax = subtotal * 0.08; // 8% tax
    const delivery = subtotal > 0 ? 3.99 : 0; // $3.99 delivery fee
    
    return subtotal + tax + delivery;
}