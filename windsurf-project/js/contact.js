document.addEventListener('DOMContentLoaded', function() {
    // Location Tabs Functionality
    const locationTabs = document.querySelectorAll('.location-tab');
    const locationContents = document.querySelectorAll('.location-content');
    
    locationTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            // Remove active class from all tabs and contents
            locationTabs.forEach(t => t.classList.remove('active'));
            locationContents.forEach(c => c.classList.remove('active'));
            
            // Add active class to clicked tab and corresponding content
            tab.classList.add('active');
            const locationId = tab.getAttribute('data-location');
            document.getElementById(`${locationId}-location`).classList.add('active');
            
            // Trigger animation for the active content
            const activeContent = document.getElementById(`${locationId}-location`);
            activeContent.style.animation = 'none';
            void activeContent.offsetWidth; // Trigger reflow
            activeContent.style.animation = 'fadeIn 0.5s ease';
        });
    });
    
    // Contact Form Submission
    const contactForms = document.querySelectorAll('form[id$="ContactForm"]');
    
    contactForms.forEach(form => {
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            
            // Get form data
            const formData = new FormData(this);
            const formObject = {};
            formData.forEach((value, key) => {
                formObject[key] = value;
            });
            
            // Here you would typically send the form data to a server
            console.log('Form submitted:', formObject);
            
            // Show success message
            const submitButton = this.querySelector('button[type="submit"]');
            const originalText = submitButton.innerHTML;
            
            submitButton.disabled = true;
            submitButton.innerHTML = '<i class="fas fa-check"></i> Message Sent!';
            
            // Reset form
            this.reset();
            
            // Reset button after delay
            setTimeout(() => {
                submitButton.innerHTML = originalText;
                submitButton.disabled = false;
            }, 3000);
        });
    });
    
    // Add animation to elements when they come into view
    const animateOnScroll = () => {
        const elements = document.querySelectorAll('.info-box, .contact-form, .social-media-section');
        
        elements.forEach(element => {
            const elementTop = element.getBoundingClientRect().top;
            const windowHeight = window.innerHeight;
            
            if (elementTop < windowHeight - 100) {
                element.style.opacity = '1';
                element.style.transform = 'translateY(0)';
            }
        });
    };
    
    // Initialize animations
    window.addEventListener('scroll', animateOnScroll);
    animateOnScroll(); // Initial check
    
    // Initialize tooltips
    const socialIcons = document.querySelectorAll('.social-icon');
    
    socialIcons.forEach(icon => {
        icon.addEventListener('mouseenter', function() {
            const tooltip = this.querySelector('.social-tooltip');
            if (tooltip) {
                tooltip.style.opacity = '1';
                tooltip.style.visibility = 'visible';
                tooltip.style.bottom = '-35px';
            }
        });
        
        icon.addEventListener('mouseleave', function() {
            const tooltip = this.querySelector('.social-tooltip');
            if (tooltip) {
                tooltip.style.opacity = '0';
                tooltip.style.visibility = 'hidden';
                tooltip.style.bottom = '-30px';
            }
        });
    });
});
