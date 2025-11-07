// Cookie Management Functions
function setCookie(name, value, days = 7) {
    const date = new Date();
    date.setTime(date.getTime() + (days * 24 * 60 * 60 * 1000));
    const expires = 'expires=' + date.toUTCString();
    document.cookie = `${name}=${encodeURIComponent(JSON.stringify(value))}; ${expires}; path=/; SameSite=Lax`;
}

function getCookie(name) {
    const nameEQ = name + '=';
    const cookies = document.cookie.split(';');
    
    for (let i = 0; i < cookies.length; i++) {
        let cookie = cookies[i];
        while (cookie.charAt(0) === ' ') {
            cookie = cookie.substring(1);
        }
        if (cookie.indexOf(nameEQ) === 0) {
            try {
                return JSON.parse(decodeURIComponent(cookie.substring(nameEQ.length)));
            } catch (e) {
                console.error('Error parsing cookie', e);
                return null;
            }
        }
    }
    return null;
}

function deleteCookie(name) {
    document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
}

// Cookie Consent Banner
function showCookieConsent() {
    if (!getCookie('cookieConsent')) {
        const banner = document.createElement('div');
        banner.id = 'cookie-consent-banner';
        banner.style.cssText = `
            position: fixed;
            bottom: 0;
            left: 0;
            right: 0;
            background: rgba(0, 0, 0, 0.9);
            color: white;
            padding: 15px 20px;
            display: flex;
            justify-content: space-between;
            align-items: center;
            z-index: 1000;
            box-shadow: 0 -2px 10px rgba(0, 0, 0, 0.2);
        `;
        
        banner.innerHTML = `
            <div style="max-width: 800px; margin: 0 auto; width: 100%;">
                <p style="margin: 0 15px 10px 0; line-height: 1.5;">
                    We use cookies to enhance your experience. By continuing to browse, you agree to our use of cookies.
                    <a href="/privacy" style="color: var(--accent-color); text-decoration: underline; margin-left: 5px;">Learn more</a>
                </p>
                <div>
                    <button id="accept-cookies" style="
                        background: var(--accent-color);
                        color: #000;
                        border: none;
                        padding: 8px 20px;
                        border-radius: 4px;
                        cursor: pointer;
                        font-weight: 600;
                        margin-right: 10px;
                    ">Accept All</button>
                    <button id="reject-cookies" style="
                        background: transparent;
                        color: #fff;
                        border: 1px solid #666;
                        padding: 8px 20px;
                        border-radius: 4px;
                        cursor: pointer;
                    ">Reject Non-Essential</button>
                </div>
            </div>
        `;
        
        document.body.appendChild(banner);
        
        document.getElementById('accept-cookies').addEventListener('click', () => {
            setCookie('cookieConsent', { necessary: true, preferences: true, analytics: true, marketing: true });
            banner.style.display = 'none';
            initCookies(true);
        });
        
        document.getElementById('reject-cookies').addEventListener('click', () => {
            setCookie('cookieConsent', { necessary: true, preferences: false, analytics: false, marketing: false });
            banner.style.display = 'none';
            initCookies(false);
        });
    } else {
        const consent = getCookie('cookieConsent');
        initCookies(consent.preferences);
    }
}

// Initialize cookie functionality
function initCookies(enablePreferences) {
    if (enablePreferences) {
        // Load cart from cookie if exists
        const savedCart = getCookie('restaurantCart');
        if (savedCart && Array.isArray(savedCart)) {
            cart = savedCart;
        }
        
        // Load location preference
        const savedLocation = getCookie('preferredLocation');
        if (savedLocation && (savedLocation === 'bindura' || savedLocation === 'harare')) {
            selectedLocation = savedLocation;
        }
        
        // Save to cookies when cart changes
        const originalPush = Array.prototype.push;
        Array.prototype.push = function() {
            const result = originalPush.apply(this, arguments);
            if (this === cart) {
                setCookie('restaurantCart', cart, 1); // Expires in 1 day
            }
            return result;
        };
        
        // Override cart modifications to save to cookies
        const originalSplice = Array.prototype.splice;
        Array.prototype.splice = function() {
            const result = originalSplice.apply(this, arguments);
            if (this === cart) {
                setCookie('restaurantCart', cart, 1);
            }
            return result;
        };
    }
}

document.addEventListener('DOMContentLoaded', function() {
    // Initialize AOS
    AOS.init({
        duration: 800,
        easing: 'ease-in-out',
        once: true
    });

    // Show cookie consent banner
    showCookieConsent();

    // DOM Elements
    const tabBtns = document.querySelectorAll('.tab-btn');
    const menuItems = document.querySelectorAll('.menu-item');
    const addToCartBtns = document.querySelectorAll('.add-to-cart');
    const orderItems = document.querySelector('.order-items');
    const totalAmount = document.querySelector('.total-amount');
    const checkoutBtn = document.querySelector('.checkout-btn');
    const viewCartBtn = document.querySelector('.view-cart-btn');
    const clearCartBtn = document.querySelector('.clear-cart-btn');
    const cartModal = document.querySelector('.cart-modal');
    const closeCartModal = document.querySelector('.close-cart-modal');
    const sendOrderBtn = document.querySelector('.send-order-btn');
    const locationBtns = document.querySelectorAll('.location-btn');
    
    // Cart state
    let cart = [];
    let selectedLocation = 'bindura';
    
    // Location data
    const locations = {
        bindura: {
            name: 'Bindura Branch',
            address: '94/95 Simamwi Complex, Second Street, Bindura',
            phone: '+263 77 326 1060',
            whatsapp: '263773261060'
        },
        harare: {
            name: 'Harare Branch',
            address: '123 Harare Street, Harare CBD',
            phone: '+263 78 611 8764',
            whatsapp: '263786118764'
        }
    };

    // Initialize the page
    function init() {
        setupEventListeners();
        updateLocationUI();
        updateOrderSummary();
    }

    // Set up all event listeners
    function setupEventListeners() {
        // Menu tabs
        tabBtns.forEach(btn => {
            btn.addEventListener('click', handleTabClick);
        });
        
        // Add to cart buttons
        addToCartBtns.forEach(btn => {
            btn.addEventListener('click', handleAddToCart);
        });
        
        // Location selection
        locationBtns.forEach(btn => {
            btn.addEventListener('click', handleLocationSelect);
        });
        
        // Cart actions
        viewCartBtn.addEventListener('click', openCartModal);
        clearCartBtn.addEventListener('click', clearCart);
        closeCartModal.addEventListener('click', closeModal);
        sendOrderBtn.addEventListener('click', sendOrder);
        
        // Close modal when clicking outside
        window.addEventListener('click', (e) => {
            if (e.target === cartModal) {
                closeModal();
            }
        });
    }
    
    // Handle tab click
    function handleTabClick() {
        // Remove active class from all buttons
        tabBtns.forEach(b => b.classList.remove('active'));
        // Add active class to clicked button
        this.classList.add('active');
        
        const category = this.getAttribute('data-category');
        filterMenuItems(category);
    }
    
    // Filter menu items by category
    function filterMenuItems(category) {
        menuItems.forEach(item => {
            if (category === 'all' || item.getAttribute('data-category') === category) {
                item.style.display = 'block';
                item.style.animation = 'fadeIn 0.5s ease-in-out';
                setTimeout(() => {
                    item.style.animation = '';
                }, 500);
            } else {
                item.style.display = 'none';
            }
        });
    }
    
    // Handle add to cart
    function handleAddToCart() {
        const card = this.closest('.menu-item');
        const item = card.querySelector('h3').textContent;
        const price = parseFloat(this.getAttribute('data-price'));
        const image = card.querySelector('img') ? card.querySelector('img').src : '';
        
        // Check if item already in cart
        const existingItem = cart.find(cartItem => cartItem.item === item);
        
        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            cart.push({
                item,
                price,
                quantity: 1,
                image
            });
        }
        
        updateOrderSummary();
        
        // Button animation
        const originalHTML = this.innerHTML;
        this.innerHTML = '<i class="fas fa-check"></i> Added!';
        this.style.backgroundColor = '#4CAF50';
        this.disabled = true;
        
        // Reset button after animation
        setTimeout(() => {
            this.innerHTML = originalHTML;
            this.style.backgroundColor = '';
            this.disabled = false;
        }, 1000);
        
        // Enable checkout button if cart was empty
        if (cart.length === 1) {
            document.querySelector('.checkout-btn').disabled = false;
        }
    }
    
    // Handle location selection
    function handleLocationSelect() {
        selectedLocation = this.getAttribute('data-location');
        updateLocationUI();
        
        // Save location preference if cookies are enabled
        const consent = getCookie('cookieConsent');
        if (consent && consent.preferences) {
            setCookie('preferredLocation', selectedLocation, 30); // Save for 30 days
        }
    }
    
    // Update UI based on selected location
    function updateLocationUI() {
        // Update active button
        locationBtns.forEach(btn => {
            if (btn.getAttribute('data-location') === selectedLocation) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });
        
        // Update modal location info if open
        if (cartModal.classList.contains('active')) {
            updateModalLocation();
        }
    }
    
    // Update location in modal
    function updateModalLocation() {
        const location = locations[selectedLocation];
        const locationName = document.querySelector('.location-name');
        const locationAddress = document.querySelector('.location-address');
        
        if (locationName) locationName.textContent = location.name;
        if (locationAddress) locationAddress.textContent = location.address;
    }
    
    // Update order summary
    function updateOrderSummary() {
        const emptyCartMessage = document.querySelector('.empty-cart-message');
        const orderItemsContainer = document.querySelector('.order-items');
        const cartItems = orderItemsContainer.querySelectorAll('.order-item');
        
        // Clear current items
        cartItems.forEach(item => item.remove());
        
        // If cart is empty, show empty message and return
        if (cart.length === 0) {
            emptyCartMessage.style.display = 'block';
            document.querySelector('.checkout-btn').disabled = true;
            totalAmount.textContent = '$0.00';
            return;
        }
        
        // Hide empty message
        emptyCartMessage.style.display = 'none';
        
        // Add items to order summary
        cart.forEach((item, index) => {
            const itemElement = document.createElement('div');
            itemElement.className = 'order-item';
            itemElement.setAttribute('data-index', index);
            
            const itemTotal = (item.price * item.quantity).toFixed(2);
            
            itemElement.innerHTML = `
                <div class="order-item-details">
                    <div class="order-item-name">${item.item}</div>
                    <div class="order-item-price">$${itemTotal}</div>
                </div>
                <div class="order-item-actions">
                    <button class="quantity-btn decrease-quantity" data-index="${index}">-</button>
                    <span class="item-quantity">${item.quantity}</span>
                    <button class="quantity-btn increase-quantity" data-index="${index}">+</button>
                    <button class="remove-item" data-index="${index}">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
            `;
            
            orderItemsContainer.appendChild(itemElement);
        });
        
        // Update total
        updateTotal();
        
        // Add event listeners to quantity buttons and remove buttons
        addQuantityEventListeners();
    }
    
    // Update cart modal items
    function updateCartModal() {
        const cartItemsContainer = document.querySelector('.cart-items-container');
        cartItemsContainer.innerHTML = '';
        
        if (cart.length === 0) {
            cartItemsContainer.innerHTML = '<p>Your cart is empty</p>';
            return;
        }
        
        cart.forEach((item, index) => {
            const itemElement = document.createElement('div');
            itemElement.className = 'cart-item';
            itemElement.setAttribute('data-index', index);
            
            const itemTotal = (item.price * item.quantity).toFixed(2);
            
            itemElement.innerHTML = `
                <div class="cart-item-details">
                    <div class="cart-item-name">${item.item}</div>
                    <div class="cart-item-price">$${itemTotal}</div>
                </div>
                <div class="cart-item-quantity">
                    <button class="quantity-btn modal-decrease" data-index="${index}">-</button>
                    <span>${item.quantity}</span>
                    <button class="quantity-btn modal-increase" data-index="${index}">+</button>
                </div>
            `;
            
            cartItemsContainer.appendChild(itemElement);
        });
        
        // Update modal total
        updateModalTotal();
        
        // Add event listeners to modal quantity buttons
        addModalQuantityEventListeners();
    }
    
    // Add event listeners to quantity buttons
    function addQuantityEventListeners() {
        // Decrease quantity
        document.querySelectorAll('.decrease-quantity').forEach(btn => {
            btn.addEventListener('click', function() {
                const index = parseInt(this.getAttribute('data-index'));
                updateItemQuantity(index, -1);
            });
        });
        
        // Increase quantity
        document.querySelectorAll('.increase-quantity').forEach(btn => {
            btn.addEventListener('click', function() {
                const index = parseInt(this.getAttribute('data-index'));
                updateItemQuantity(index, 1);
            });
        });
        
        // Remove item
        document.querySelectorAll('.remove-item').forEach(btn => {
            btn.addEventListener('click', function(e) {
                e.stopPropagation();
                const index = parseInt(this.getAttribute('data-index'));
                removeItem(index);
            });
        });
    }
    
    // Add event listeners to modal quantity buttons
    function addModalQuantityEventListeners() {
        // Decrease quantity in modal
        document.querySelectorAll('.modal-decrease').forEach(btn => {
            btn.addEventListener('click', function() {
                const index = parseInt(this.getAttribute('data-index'));
                updateItemQuantity(index, -1, true);
            });
        });
        
        // Increase quantity in modal
        document.querySelectorAll('.modal-increase').forEach(btn => {
            btn.addEventListener('click', function() {
                const index = parseInt(this.getAttribute('data-index'));
                updateItemQuantity(index, 1, true);
            });
        });
    }
    
    // Update item quantity
    function updateItemQuantity(index, change, isModal = false) {
        if (index < 0 || index >= cart.length) return;
        
        cart[index].quantity += change;
        
        // If quantity is 0 or less, remove the item
        if (cart[index].quantity <= 0) {
            removeItem(index);
            return;
        }
        
        // Update UI
        updateOrderSummary();
        
        // Save cart to cookie if cookies are enabled
        const consent = getCookie('cookieConsent');
        if (consent && consent.preferences) {
            setCookie('restaurantCart', cart, 1); // Save for 1 day
        }
        
        // If modal is open, update it as well
        if (isModal) {
            updateCartModal();
        } else if (cartModal.classList.contains('active')) {
            updateCartModal();
        }
    }
    
    // Remove item from cart
    function removeItem(index) {
        if (index < 0 || index >= cart.length) return;
        
        // Remove item from cart
        cart.splice(index, 1);
        
        // Update UI
        updateOrderSummary();
        
        // If modal is open, update it as well
        if (cartModal.classList.contains('active')) {
            updateCartModal();
        }
    }
    
    // Update total amount
    function updateTotal() {
        const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        totalAmount.textContent = `$${total.toFixed(2)}`;
    }
    
    // Update modal total amount
    function updateModalTotal() {
        const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        document.querySelector('.modal-total-amount').textContent = `$${total.toFixed(2)}`;
    }
    
    // Clear cart
    function clearCart() {
        if (cart.length === 0) return;
        
        if (confirm('Are you sure you want to clear your cart?')) {
            cart = [];
            updateOrderSummary();
            
            if (cartModal.classList.contains('active')) {
                updateCartModal();
            }
        }
    }
    
    // Open cart modal
    function openCartModal() {
        if (cart.length === 0) {
            alert('Your cart is empty. Add some items first!');
            return;
        }
        
        updateModalLocation();
        updateCartModal();
        cartModal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
    
    // Close modal
    function closeModal() {
        cartModal.classList.remove('active');
        document.body.style.overflow = '';
    }
    
    // Send order via WhatsApp
    function sendOrder() {
        const nameInput = document.getElementById('customer-name');
        const phoneInput = document.getElementById('customer-phone');
        const specialRequests = document.getElementById('special-requests').value;
        
        // Validate inputs
        if (!nameInput.value.trim()) {
            alert('Please enter your name');
            nameInput.focus();
            return;
        }
        
        if (!phoneInput.value.trim()) {
            alert('Please enter your phone number');
            phoneInput.focus();
            return;
        }
        
        // Get selected location
        const location = locations[selectedLocation];
        
        // Create order message
        let message = `*NEW ORDER*%0A%0A`;
        message += `*Customer Name:* ${nameInput.value.trim()}%0A`;
        message += `*Phone:* ${phoneInput.value.trim()}%0A`;
        message += `*Location:* ${location.name}%0A`;
        message += `%0A*Order Details:*%0A%0A`;
        
        // Add items to message
        cart.forEach(item => {
            const itemTotal = (item.price * item.quantity).toFixed(2);
            message += `${item.item} x${item.quantity} - $${itemTotal}%0A`;
        });
        
        // Add special requests if any
        if (specialRequests.trim()) {
            message += `%0A*Special Requests:*%0A${specialRequests.trim()}%0A`;
        }
        
        // Add total
        const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        message += `%0A*Total: $${total.toFixed(2)}*`;
        
        // Add timestamp
        const now = new Date();
        const dateTime = now.toLocaleString('en-US', {
            weekday: 'short',
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
        message += `%0A%0A_Order placed on ${dateTime}_`;
        
        // Open WhatsApp with order
        const whatsappUrl = `https://wa.me/${location.whatsapp}?text=${message}`;
        window.open(whatsappUrl, '_blank');
        
        // Clear cart and close modal
        cart = [];
        updateOrderSummary();
        closeModal();
        
        // Show thank you message
        alert('Thank you for your order! We will contact you shortly to confirm.');
    }
    
    // Initialize the application
    init();
    
    // Animate menu items on scroll
    function animateOnScroll() {
        const items = document.querySelectorAll('.menu-item');
        items.forEach(item => {
            const itemTop = item.getBoundingClientRect().top;
            const windowHeight = window.innerHeight;
            
            if (itemTop < windowHeight - 100) {
                item.style.opacity = '1';
                item.style.transform = 'translateY(0)';
            }
        });
    }
    
    // Add scroll event listener for animations
    window.addEventListener('scroll', animateOnScroll);
    
    // Initial animation check
    animateOnScroll();
    
    window.addEventListener('scroll', animateOnScroll);
    animateOnScroll(); // Initial check
});
