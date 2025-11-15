// Reviews page JavaScript

document.addEventListener('DOMContentLoaded', function() {
    // Check authentication status
    checkAuthStatus();
    
    loadMenuItemsForReview();
    loadReviews();
    setupStarRating();

    const reviewForm = document.getElementById('review-form');
    if (reviewForm) {
        reviewForm.addEventListener('submit', submitReview);
    }
});

function checkAuthStatus() {
    const token = localStorage.getItem('token');
    const submitButton = document.querySelector('.submit-review');
    const authNotice = document.createElement('div');
    authNotice.className = 'auth-notice';
    authNotice.style.cssText = `
        background-color: #e74c3c;
        color: white;
        padding: 1rem;
        border-radius: var(--border-radius);
        margin-bottom: 1rem;
        text-align: center;
        display: ${token ? 'none' : 'block'};
    `;
    authNotice.innerHTML = 'Please <a href="login.html" style="color: #fff; text-decoration: underline;">log in</a> to submit a review.';
    
    const formContainer = document.querySelector('.add-review .container');
    if (formContainer && !document.querySelector('.auth-notice')) {
        formContainer.insertBefore(authNotice, formContainer.firstChild);
    }
    
    if (submitButton) {
        submitButton.disabled = !token;
        if (!token) {
            submitButton.title = 'Please log in to submit a review';
        }
    }
}

async function loadMenuItemsForReview() {
    try {
        const response = await apiCall('/menu');
        const menuItemSelect = document.getElementById('review-menu-item');

        // Clear existing options except the first one
        if (menuItemSelect) {
            menuItemSelect.innerHTML = '<option value="">Select a menu item</option>';

            response.forEach(item => {
                const option = document.createElement('option');
                option.value = item.id;
                option.textContent = item.name;
                menuItemSelect.appendChild(option);
            });
        }
    } catch (error) {
        console.error('Error loading menu items for review:', error);
    }
}

async function loadReviews() {
    try {
        const response = await apiCall('/reviews');
        const reviewsContainer = document.getElementById('reviews-container');

        if (reviewsContainer) {
            reviewsContainer.innerHTML = '';

            if (response.length === 0) {
                reviewsContainer.innerHTML = '<p class="no-reviews">No reviews yet. Be the first to review!</p>';
                return;
            }

            response.forEach(review => {
                const reviewElement = createReviewElement(review);
                reviewsContainer.appendChild(reviewElement);
            });
        }
    } catch (error) {
        console.error('Error loading reviews:', error);
        const reviewsContainer = document.getElementById('reviews-container');
        if (reviewsContainer) {
            reviewsContainer.innerHTML = '<p class="error">Failed to load reviews. Please try again later.</p>';
        }
    }
}

function createReviewElement(review) {
    const reviewElement = document.createElement('div');
    reviewElement.className = 'review';

    let starsHtml = '';
    for (let i = 1; i <= 5; i++) {
        starsHtml += i <= review.rating ? '<i class="fas fa-star"></i>' : '<i class="far fa-star"></i>';
    }

    reviewElement.innerHTML = `
        <div class="review-user">
            <div class="review-user-info">
                <h4>${review.userName}</h4>
                <p>${new Date(review.createdAt).toLocaleDateString()}</p>
            </div>
        </div>
        <div class="review-content">
            <div class="review-rating">${starsHtml}</div>
            ${review.menuItemName ? `<p><strong>Menu Item:</strong> ${review.menuItemName}</p>` : ''}
            ${review.comment ? `<p>${review.comment}</p>` : ''}
        </div>
    `;

    return reviewElement;
}

function setupStarRating() {
    const starRating = document.querySelector('.star-rating');
    if (!starRating) return;

    const stars = starRating.querySelectorAll('i');
    const ratingInput = document.getElementById('review-rating');

    stars.forEach(star => {
        star.addEventListener('click', function() {
            const rating = parseInt(this.getAttribute('data-rating'));
            ratingInput.value = rating;
            stars.forEach((s, index) => s.className = index < rating ? 'fas fa-star active' : 'far fa-star');
        });

        star.addEventListener('mouseover', function() {
            const rating = parseInt(this.getAttribute('data-rating'));
            stars.forEach((s, index) => s.className = index < rating ? 'fas fa-star active' : 'far fa-star');
        });
    });

    starRating.addEventListener('mouseleave', function() {
        const currentRating = parseInt(ratingInput.value) || 0;
        stars.forEach((s, index) => s.className = index < currentRating ? 'fas fa-star active' : 'far fa-star');
    });
}

// FIXED submitReview function
async function submitReview(e) {
    e.preventDefault();

    // Check if user is logged in
    const token = localStorage.getItem('token');
    if (!token) {
        showNotification('Please log in to submit a review', 'error');
        setTimeout(() => {
            window.location.href = 'login.html';
        }, 2000);
        return;
    }

    // Get form values
    const menuItemIdValue = document.getElementById('review-menu-item').value;
    const menuItemId = menuItemIdValue ? parseInt(menuItemIdValue) : null;
    const rating = parseInt(document.getElementById('review-rating').value);
    const comment = document.getElementById('review-comment').value.trim();

    // Validate inputs
    if (!rating || rating < 1 || rating > 5) {
        showNotification('Please select a rating between 1 and 5', 'error');
        return;
    }

    if (!comment) {
        showNotification('Please provide a comment', 'error');
        return;
    }

    // Prepare review data
    const reviewData = {
        menuItemId: menuItemId,
        rating: rating,
        comment: comment
    };

    try {
        // Submit review using the apiCall function
        await apiCall('/reviews', {
            method: 'POST',
            body: JSON.stringify(reviewData)
        });

        showNotification('Review submitted successfully!', 'success');
        
        // Reset form
        document.getElementById('review-form').reset();
        document.getElementById('review-rating').value = 0;
        const stars = document.querySelectorAll('.star-rating i');
        stars.forEach(star => star.className = 'far fa-star');

        // Reload reviews
        setTimeout(loadReviews, 1000);
    } catch (error) {
        console.error('Error submitting review:', error);
        if (error.message && error.message.includes('401')) {
            // Handle 401 specifically
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            showNotification('Session expired. Please log in again.', 'error');
            setTimeout(() => {
                window.location.href = 'login.html';
            }, 2000);
        } else {
            showNotification('Failed to submit review. Please try again.', 'error');
        }
    }
}