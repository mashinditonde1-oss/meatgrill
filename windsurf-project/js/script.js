document.addEventListener('DOMContentLoaded', function() {
    // Smooth scrolling for navigation links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;
            
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                window.scrollTo({
                    top: targetElement.offsetTop - 80, // Account for fixed header
                    behavior: 'smooth'
                });
            }
        });
    });

    // Scroll animation for sections
    const animateOnScroll = () => {
        const sections = document.querySelectorAll('section');
        const scrollPosition = window.scrollY + (window.innerHeight * 0.8);

        sections.forEach(section => {
            if (scrollPosition > section.offsetTop) {
                section.classList.add('visible');
            }
        });
    };

    // Initial check for elements in viewport
    animateOnScroll();

    // Check for elements in viewport on scroll
    window.addEventListener('scroll', animateOnScroll);

    // Modal functionality
    const menuModal = document.getElementById('menuModal');
    const orderModal = document.getElementById('orderModal');
    const menuBtn = document.getElementById('menu-btn');
    const orderBtn = document.getElementById('order-now');
    const closeBtns = document.querySelectorAll('.modal-close');

    // Open menu modal
    if (menuBtn) {
        menuBtn.addEventListener('click', (e) => {
            e.preventDefault();
            menuModal.classList.add('show');
            document.body.style.overflow = 'hidden'; // Prevent background scrolling
        });
    }

    // Open order modal
    if (orderBtn) {
        orderBtn.addEventListener('click', (e) => {
            e.preventDefault();
            orderModal.classList.add('show');
            document.body.style.overflow = 'hidden';
        });
    }

    // Close modals
    closeBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.modal').forEach(modal => {
                modal.classList.remove('show');
            });
            document.body.style.overflow = ''; // Re-enable scrolling
        });
    });

    // Close modal when clicking outside content
    window.addEventListener('click', (e) => {
        if (e.target.classList.contains('modal')) {
            document.querySelectorAll('.modal').forEach(modal => {
                modal.classList.remove('show');
            });
            document.body.style.overflow = '';
        }
    });

    // Form submission
    const orderForm = document.getElementById('orderForm');
    if (orderForm) {
        orderForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            // Get form values
            const name = document.getElementById('name').value;
            const phone = document.getElementById('phone').value;
            const address = document.getElementById('address').value;
            const order = document.getElementById('order').value;
            
            // Format WhatsApp message
            const message = `*New Order*%0A%0A` +
                           `*Name:* ${name}%0A` +
                           `*Phone:* ${phone}%0A` +
                           `*Address:* ${address}%0A%0A` +
                           `*Order Details:*%0A${order}%0A%0A` +
                           `*Thank you for your order!*`;
            
            // Open WhatsApp with pre-filled message
            window.open(`https://wa.me/2637788811682?text=${message}`, '_blank');
            
            // Reset form
            orderForm.reset();
            
            // Close modal
            orderModal.classList.remove('show');
            document.body.style.overflow = '';
            
            // Show success message
            alert('Thank you! Your order has been placed. You will be redirected to WhatsApp to confirm.');
        });
    }

    // Add animation to menu items
    const menuItems = document.querySelectorAll('.menu-category li');
    menuItems.forEach((item, index) => {
        item.style.animationDelay = `${index * 0.1}s`;
        item.style.animation = 'fadeInUp 0.5s ease forwards';
        item.style.opacity = '0';
    });

    // Lazy loading for images
    if ('loading' in HTMLImageElement.prototype) {
        const images = document.querySelectorAll('img[loading="lazy"]');
        images.forEach(img => {
            img.src = img.dataset.src;
        });
    } else {
        // Fallback for browsers that don't support lazy loading
        const script = document.createElement('script');
        script.src = 'https://cdnjs.cloudflare.com/ajax/libs/lazysizes/5.3.2/lazysizes.min.js';
        document.body.appendChild(script);
    }

    // Add current year to footer
    const year = new Date().getFullYear();
    const yearElement = document.querySelector('footer p');
    if (yearElement) {
        yearElement.textContent = `© ${year} Meat Grill Bindura. All rights reserved.`;
    }
});

// Add loading class to body until page is fully loaded
window.addEventListener('load', function() {
    document.body.classList.add('loaded');
});
