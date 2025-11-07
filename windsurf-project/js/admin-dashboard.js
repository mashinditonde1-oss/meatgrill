// Admin Dashboard Functionality
class AdminDashboard {
    constructor() {
        // Initialize DataTables
        this.menuItemsTable = null;
        this.promotionsTable = null;
        this.ordersTable = null;
        
        // Sample data (in a real app, this would come from an API)
        this.menuItems = [
            { id: 1, name: 'Grilled Chicken', category: 'meals', price: 12.99, status: 'active', image: 'images/meals/grilled-chicken.jpg' },
            { id: 2, name: 'Beef Burger', category: 'meals', price: 9.99, status: 'active', image: 'images/meals/beef-burger.jpg' },
            { id: 3, name: 'French Fries', category: 'sides', price: 4.99, status: 'active', image: 'images/sides/french-fries.jpg' },
            { id: 4, name: 'Soda', category: 'drinks', price: 2.49, status: 'active', image: 'images/drinks/soda.jpg' },
            { id: 5, name: 'Chocolate Cake', category: 'desserts', price: 6.99, status: 'active', image: 'images/desserts/chocolate-cake.jpg' }
        ];
        
        this.promotions = [
            { id: 1, title: 'Weekend Special', code: 'WEEKEND20', discount: '20%', startDate: '2025-11-08', endDate: '2025-11-10', status: 'active' },
            { id: 2, title: 'Happy Hour', code: 'HAPPYHOUR', discount: '15%', startDate: '2025-11-07', endDate: '2025-12-31', status: 'active' }
        ];
        
        this.orders = [
            { id: 1001, customer: 'John Doe', items: '2x Grilled Chicken, 1x Fries', total: 30.97, status: 'completed' },
            { id: 1002, customer: 'Jane Smith', items: '1x Beef Burger, 1x Soda', total: 12.48, status: 'pending' },
            { id: 1003, customer: 'Mike Johnson', items: '1x Chocolate Cake', total: 6.99, status: 'processing' }
        ];
        
        this.init();
    }
    
    init() {
        // Initialize DataTables
        this.initMenuItemsTable();
        this.initPromotionsTable();
        this.initOrdersTable();
        
        // Set up event listeners
        this.setupEventListeners();
        
        // Show dashboard by default
        this.showSection('dashboard');
    }
    
    initMenuItemsTable() {
        this.menuItemsTable = $('#menuItemsTable').DataTable({
            data: this.menuItems,
            columns: [
                { data: 'id' },
                { 
                    data: 'image',
                    render: function(data) {
                        return `<img src="${data}" alt="Menu Item" class="table-image">`;
                    }
                },
                { data: 'name' },
                { 
                    data: 'category',
                    render: function(data) {
                        return data.charAt(0).toUpperCase() + data.slice(1);
                    }
                },
                { 
                    data: 'price',
                    render: function(data) {
                        return `$${parseFloat(data).toFixed(2)}`;
                    }
                },
                { 
                    data: 'status',
                    render: function(data) {
                        const statusClass = data === 'active' ? 'status-active' : 'status-inactive';
                        return `<span class="status-badge ${statusClass}">${data}</span>`;
                    }
                },
                {
                    data: null,
                    orderable: false,
                    render: function() {
                        return `
                            <div class="table-actions">
                                <button class="btn-action btn-edit" title="Edit"><i class="fas fa-edit"></i></button>
                                <button class="btn-action btn-delete" title="Delete"><i class="fas fa-trash"></i></button>
                            </div>
                        `;
                    }
                }
            ],
            responsive: true,
            order: [[0, 'desc']]
        });
    }
    
    initPromotionsTable() {
        this.promotionsTable = $('#promotionsTable').DataTable({
            data: this.promotions,
            columns: [
                { data: 'title' },
                { data: 'code' },
                { data: 'discount' },
                { data: 'startDate' },
                { data: 'endDate' },
                { 
                    data: 'status',
                    render: function(data) {
                        const statusClass = data === 'active' ? 'status-active' : 'status-inactive';
                        return `<span class="status-badge ${statusClass}">${data}</span>`;
                    }
                },
                {
                    data: null,
                    orderable: false,
                    render: function() {
                        return `
                            <div class="table-actions">
                                <button class="btn-action btn-edit" title="Edit"><i class="fas fa-edit"></i></button>
                                <button class="btn-action btn-delete" title="Delete"><i class="fas fa-trash"></i></button>
                            </div>
                        `;
                    }
                }
            ],
            responsive: true,
            order: [[3, 'desc']]
        });
    }
    
    initOrdersTable() {
        this.ordersTable = $('#recentOrders').DataTable({
            data: this.orders,
            columns: [
                { data: 'id' },
                { data: 'customer' },
                { data: 'items' },
                { 
                    data: 'total',
                    render: function(data) {
                        return `$${parseFloat(data).toFixed(2)}`;
                    }
                },
                { 
                    data: 'status',
                    render: function(data) {
                        const statusMap = {
                            'pending': 'warning',
                            'processing': 'info',
                            'completed': 'success',
                            'cancelled': 'danger'
                        };
                        return `<span class="status-badge status-${statusMap[data] || 'secondary'}">${data}</span>`;
                    }
                },
                {
                    data: null,
                    orderable: false,
                    render: function() {
                        return `
                            <div class="table-actions">
                                <button class="btn-action btn-view" title="View"><i class="fas fa-eye"></i></button>
                                <button class="btn-action btn-print" title="Print"><i class="fas fa-print"></i></button>
                            </div>
                        `;
                    }
                }
            ],
            responsive: true,
            order: [[0, 'desc']]
        });
    }
    
    setupEventListeners() {
        // Navigation links
        document.querySelectorAll('.sidebar-nav a').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const target = link.getAttribute('href').substring(1);
                this.showSection(target);
                
                // Update active state
                document.querySelectorAll('.sidebar-nav li').forEach(item => {
                    item.classList.remove('active');
                });
                link.parentElement.classList.add('active');
            });
        });
        
        // Add Menu Item button
        const addMenuItemBtn = document.getElementById('addMenuItem');
        if (addMenuItemBtn) {
            addMenuItemBtn.addEventListener('click', () => {
                this.openMenuItemModal();
            });
        }
        
        // Add Promotion button
        const addPromotionBtn = document.getElementById('addPromotion');
        if (addPromotionBtn) {
            addPromotionBtn.addEventListener('click', () => {
                this.openPromotionModal();
            });
        }
        
        // Close modal buttons
        document.querySelectorAll('.close-modal').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                this.closeModal(btn.closest('.modal'));
            });
        });
        
        // Close modal when clicking outside
        window.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                this.closeModal(e.target);
            }
        });
        
        // Form submissions
        const menuItemForm = document.getElementById('menuItemForm');
        if (menuItemForm) {
            menuItemForm.addEventListener('submit', (e) => this.handleMenuItemSubmit(e));
        }
        
        // File upload preview
        const fileInput = document.getElementById('itemImage');
        if (fileInput) {
            fileInput.addEventListener('change', (e) => {
                const fileName = e.target.files[0]?.name || 'No file chosen';
                document.querySelector('.file-name').textContent = fileName;
            });
        }
    }
    
    showSection(sectionId) {
        // Hide all sections
        document.querySelectorAll('.content-section').forEach(section => {
            section.classList.remove('active');
        });
        
        // Show the selected section
        const section = document.getElementById(sectionId);
        if (section) {
            section.classList.add('active');
            
            // Refresh DataTables when switching to their respective sections
            if (sectionId === 'menu' && this.menuItemsTable) {
                this.menuItemsTable.columns.adjust().responsive.recalc();
            } else if (sectionId === 'promotions' && this.promotionsTable) {
                this.promotionsTable.columns.adjust().responsive.recalc();
            } else if (sectionId === 'orders' && this.ordersTable) {
                this.ordersTable.columns.adjust().responsive.recalc();
            }
        }
    }
    
    openMenuItemModal(item = null) {
        const modal = document.getElementById('menuItemModal');
        const form = document.getElementById('menuItemForm');
        
        if (item) {
            // Edit mode
            form.dataset.id = item.id;
            form.querySelector('[name="itemName"]').value = item.name || '';
            form.querySelector('[name="category"]').value = item.category || '';
            form.querySelector('[name="price"]').value = item.price || '';
            form.querySelector('[name="description"]').value = item.description || '';
            
            // Update modal title
            modal.querySelector('h3').textContent = 'Edit Menu Item';
            form.querySelector('button[type="submit"]').textContent = 'Update Item';
        } else {
            // Add mode
            form.reset();
            form.dataset.id = '';
            document.querySelector('.file-name').textContent = 'No file chosen';
            
            // Update modal title
            modal.querySelector('h3').textContent = 'Add Menu Item';
            form.querySelector('button[type="submit"]').textContent = 'Add Item';
        }
        
        this.openModal(modal);
    }
    
    openPromotionModal() {
        // Similar to openMenuItemModal but for promotions
        // Implementation would go here
        alert('Open promotion modal - to be implemented');
    }
    
    openModal(modal) {
        if (modal) {
            modal.classList.add('active');
            document.body.style.overflow = 'hidden';
            
            // Focus first input
            const firstInput = modal.querySelector('input, select, textarea');
            if (firstInput) {
                setTimeout(() => firstInput.focus(), 100);
            }
        }
    }
    
    closeModal(modal) {
        if (modal) {
            modal.classList.remove('active');
            document.body.style.overflow = '';
            
            // Reset form if exists
            const form = modal.querySelector('form');
            if (form) {
                form.reset();
            }
        }
    }
    
    handleMenuItemSubmit(e) {
        e.preventDefault();
        
        const form = e.target;
        const formData = new FormData(form);
        const itemId = form.dataset.id;
        
        // Get values from form
        const itemData = {
            name: formData.get('itemName'),
            category: formData.get('category'),
            price: parseFloat(formData.get('price')),
            description: formData.get('description'),
            status: 'active'
        };
        
        // Handle file upload (in a real app, you would upload this to a server)
        const fileInput = document.getElementById('itemImage');
        if (fileInput.files.length > 0) {
            const file = fileInput.files[0];
            // In a real app, you would upload the file and get a URL
            itemData.image = `images/meals/${file.name}`;
        } else if (!itemId) {
            // Set default image if no file is selected for new items
            itemData.image = 'images/default-food.jpg';
        }
        
        // Simulate API call
        setTimeout(() => {
            if (itemId) {
                // Update existing item
                const index = this.menuItems.findIndex(item => item.id === parseInt(itemId));
                if (index !== -1) {
                    this.menuItems[index] = { ...this.menuItems[index], ...itemData };
                    this.menuItemsTable.row(index).data(this.menuItems[index]).draw();
                }
            } else {
                // Add new item
                const newId = Math.max(0, ...this.menuItems.map(item => item.id)) + 1;
                const newItem = { id: newId, ...itemData };
                this.menuItems.unshift(newItem);
                this.menuItemsTable.row.add(newItem).draw();
            }
            
            // Close modal and show success message
            this.closeModal(document.getElementById('menuItemModal'));
            this.showNotification('Menu item saved successfully!', 'success');
        }, 800);
    }
    
    showNotification(message, type = 'info') {
        // In a real app, you might use a more sophisticated notification system
        alert(`${type.toUpperCase()}: ${message}`);
    }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    // Check if user is authenticated
    if (!document.cookie.includes('admin_token') && !window.location.pathname.includes('login.html')) {
        window.location.href = 'login.html';
        return;
    }
    
    // Initialize dashboard if on dashboard page
    if (window.location.pathname.includes('dashboard.html')) {
        window.dashboard = new AdminDashboard();
    }
});
