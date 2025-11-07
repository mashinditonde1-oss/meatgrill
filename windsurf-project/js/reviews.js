document.addEventListener('DOMContentLoaded', function() {
    // DOM Elements
    const reviewForm = document.getElementById('reviewForm');
    const reviewsContainer = document.getElementById('reviewsContainer');
    const reviewTemplate = document.getElementById('reviewTemplate');
    
    // Chef Character Elements
    const chefCharacter = document.getElementById('chefCharacter');
    const leftEye = document.querySelector('.left-eye');
    const rightEye = document.querySelector('.right-eye');
    const mouth = document.querySelector('.chef-mouth');
    const reviewText = document.getElementById('reviewText');
    const starInputs = document.querySelectorAll('.star-rating input[type="radio"]');
    
    // Track chef state
    let chefState = 'idle';
    let lookInterval;
    
    // Initialize chef
    function initChef() {
        // Start with idle animation
        setChefState('idle');
        
        // Watch text input
        if (reviewText) {
            reviewText.addEventListener('focus', () => setChefState('typing'));
            reviewText.addEventListener('blur', () => setChefState('idle'));
            reviewText.addEventListener('input', handleTextInput);
        }
        
        // Watch star rating
        starInputs.forEach(star => {
            star.addEventListener('mouseover', (e) => handleStarHover(e.target.value));
            star.addEventListener('click', (e) => handleStarClick(e.target.value));
        });
        
        // Make eyes follow cursor when hovering over form
        const formContainer = document.querySelector('.review-form');
        if (formContainer) {
            formContainer.addEventListener('mousemove', (e) => {
                if (chefState === 'idle' || chefState === 'typing') {
                    lookAtCursor(e);
                }
            });
            
            formContainer.addEventListener('mouseleave', () => {
                if (chefState === 'idle' || chefState === 'typing') {
                    resetEyes();
                }
            });
        }
    }
    
    // Set chef's emotional state
    function setChefState(state) {
        chefState = state;
        chefCharacter.className = 'chef-character';
        
        switch(state) {
            case 'happy':
                chefCharacter.classList.add('chef-animation-happy');
                mouth.style.borderRadius = '50% 50% 0 0';
                mouth.style.borderBottom = '3px solid #333';
                mouth.style.width = '20px';
                mouth.style.height = '10px';
                break;
                
            case 'sad':
                chefCharacter.classList.add('chef-animation-sad');
                mouth.style.borderRadius = '50% 50% 50% 50%';
                mouth.style.borderBottom = '3px solid #333';
                mouth.style.width = '20px';
                mouth.style.height = '20px';
                break;
                
            case 'typing':
                chefCharacter.classList.add('chef-animation-look');
                mouth.style.borderRadius = '50%';
                mouth.style.borderBottom = '2px solid #333';
                mouth.style.width = '10px';
                mouth.style.height = '10px';
                break;
                
            default: // idle
                resetEyes();
                mouth.style.borderRadius = '0 0 50% 50%';
                mouth.style.borderBottom = '3px solid #333';
                mouth.style.width = '30px';
                mouth.style.height = '15px';
        }
    }
    
    // Make eyes look at cursor
    function lookAtCursor(e) {
        const rect = chefCharacter.getBoundingClientRect();
        const chefX = rect.left + rect.width / 2;
        const chefY = rect.top + 50; // Eye level
        
        const angle = Math.atan2(e.clientY - chefY, e.clientX - chefX);
        const distance = Math.min(3, Math.hypot(e.clientX - chefX, e.clientY - chefY) / 50);
        
        const eyeX = Math.cos(angle) * distance;
        const eyeY = Math.sin(angle) * distance;
        
        leftEye.style.transform = `translate(${eyeX}px, ${eyeY}px)`;
        rightEye.style.transform = `translate(${eyeX}px, ${eyeY}px)`;
    }
    
    // Reset eyes to center
    function resetEyes() {
        leftEye.style.transform = 'translate(0, 0)';
        rightEye.style.transform = 'translate(0, 0)';
    }
    
    // Handle text input
    function handleTextInput() {
        const text = reviewText.value.toLowerCase();
        
        // Check for positive words
        const positiveWords = ['good', 'great', 'amazing', 'love', 'awesome', 'perfect', 'excellent', 'best', 'tasty', 'delicious', 'yummy'];
        const negativeWords = ['bad', 'terrible', 'awful', 'disappointing', 'poor', 'worst', 'disgusting', 'horrible'];
        
        const hasPositive = positiveWords.some(word => text.includes(word));
        const hasNegative = negativeWords.some(word => text.includes(word));
        
        if (hasPositive && !hasNegative) {
            setChefState('happy');
        } else if (hasNegative) {
            setChefState('sad');
        } else {
            setChefState('typing');
        }
    }
    
    // Handle star hover
    function handleStarHover(rating) {
        if (chefState !== 'idle') return;
        
        const stars = parseInt(rating);
        if (stars >= 4) {
            setChefState('happy');
        } else if (stars <= 2) {
            setChefState('sad');
        }
    }
    
    // Handle star click
    function handleStarClick(rating) {
        const stars = parseInt(rating);
        if (stars >= 4) {
            setChefState('happy');
            setTimeout(() => setChefState('idle'), 2000);
        } else if (stars <= 2) {
            setChefState('sad');
            setTimeout(() => setChefState('idle'), 2000);
        }
    }
    
    // Initialize reviews from localStorage or use sample data
    let reviews = JSON.parse(localStorage.getItem('meatGrillReviews')) || [];
    
    // Initialize the chef character
    initChef();
    
    // Display existing reviews
    displayReviews();
    
    // Handle form submission
    if (reviewForm) {
        reviewForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            // Get form data
            const name = document.getElementById('reviewerName').value.trim();
            const rating = document.querySelector('input[name="rating"]:checked')?.value;
            const text = document.getElementById('reviewText').value.trim();
            
            // Validate form
            if (!name || !rating || !text) {
                alert('Please fill in all fields');
                return;
            }
            
            // Create new review
            const newReview = {
                id: Date.now(),
                name: name,
                rating: parseInt(rating),
                text: text,
                date: new Date().toISOString()
            };
            
            // Add to beginning of array (newest first)
            reviews.unshift(newReview);
            
            // Save to localStorage
            localStorage.setItem('meatGrillReviews', JSON.stringify(reviews));
            
            // Show happy animation
            setChefState('happy');
            
            // Clear form and reset after a delay
            setTimeout(() => {
                reviewForm.reset();
                displayReviews();
                
                // Show success message with the chef
                const successMessage = document.createElement('div');
                successMessage.className = 'success-message';
                successMessage.innerHTML = 'Thank you for your review! <i class="fas fa-heart"></i>';
                reviewForm.appendChild(successMessage);
                
                // Remove message after 3 seconds
                setTimeout(() => {
                    successMessage.style.opacity = '0';
                    setTimeout(() => successMessage.remove(), 500);
                    setChefState('idle');
                }, 3000);
            }, 1000);
        });
    }
    
    // Display all reviews
    function displayReviews() {
        if (!reviewsContainer) return;
        
        // Clear existing reviews
        reviewsContainer.innerHTML = '';
        
        if (reviews.length === 0) {
            // Show message if no reviews
            const noReviews = document.createElement('p');
            noReviews.className = 'no-reviews';
            noReviews.textContent = 'No reviews yet. Be the first to review!';
            noReviews.style.textAlign = 'center';
            noReviews.style.color = '#666';
            reviewsContainer.appendChild(noReviews);
            return;
        }
        
        // Add each review to the container
        reviews.forEach(review => {
            const reviewElement = createReviewElement(review);
            reviewsContainer.appendChild(reviewElement);
        });
    }
    
    // Create a review element from template
    function createReviewElement(review) {
        const clone = reviewTemplate.content.cloneNode(true);
        
        // Get name initials for avatar
        const nameParts = review.name.split(' ');
        const initials = nameParts.length > 1 
            ? nameParts[0].charAt(0) + nameParts[1].charAt(0)
            : review.name.substring(0, 2);
        
        // Format date
        const date = new Date(review.date);
        const formattedDate = date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
        
        // Set review data
        clone.querySelector('.reviewer-avatar').textContent = initials;
        clone.querySelector('.reviewer-name').textContent = review.name;
        clone.querySelector('.review-rating').innerHTML = '★'.repeat(review.rating) + '☆'.repeat(5 - review.rating);
        clone.querySelector('.review-date').textContent = formattedDate;
        clone.querySelector('.review-text').textContent = review.text;
        
        return clone;
    }
});
