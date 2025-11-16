// ============================================
// RESTAURANT MANAGEMENT SYSTEM
// ============================================

// MENU DATA
const menuData = [
    { id: 1, name: 'Bruschetta', category: 'appetizers', price: 8.99, description: 'Toasted bread topped with tomatoes and basil', emoji: '🍝' },
    { id: 2, name: 'Calamari Fritti', category: 'appetizers', price: 12.99, description: 'Crispy fried squid with lemon aioli', emoji: '🦑' },
    { id: 3, name: 'Margherita Pizza', category: 'mains', price: 14.99, description: 'Fresh mozzarella, basil, and tomato sauce', emoji: '🍕' },
    { id: 4, name: 'Grilled Salmon', category: 'mains', price: 24.99, description: 'Atlantic salmon with seasonal vegetables', emoji: '🐟' },
    { id: 5, name: 'Ribeye Steak', category: 'mains', price: 34.99, description: 'Premium cut with garlic butter and herbs', emoji: '🥩' },
    { id: 6, name: 'Pasta Carbonara', category: 'mains', price: 16.99, description: 'Creamy Roman style with pancetta and parmesan', emoji: '🍝' },
    { id: 7, name: 'Tiramisu', category: 'desserts', price: 7.99, description: 'Traditional Italian dessert with mascarpone', emoji: '🍰' },
    { id: 8, name: 'Panna Cotta', category: 'desserts', price: 6.99, description: 'Silky smooth vanilla cream with berry coulis', emoji: '🍮' },
    { id: 9, name: 'Espresso', category: 'drinks', price: 3.99, description: 'Strong Italian espresso shot', emoji: '☕' },
    { id: 10, name: 'Wine Selection', category: 'drinks', price: 8.99, description: 'Premium red and white wines', emoji: '🍷' },
    { id: 11, name: 'Homemade Lemonade', category: 'drinks', price: 4.99, description: 'Refreshing fresh-squeezed lemonade', emoji: '🍋' },
    { id: 12, name: 'Chocolate Mousse', category: 'desserts', price: 7.99, description: 'Rich dark chocolate mousse with whipped cream', emoji: '🍫' }
];

// GLOBAL STATE
let cart = [];
let currentFilter = 'all';

// INITIALIZATION
document.addEventListener('DOMContentLoaded', () => {
    loadSavedLogo();
    setupEventListeners();
    loadCart();
    updateCartCount();
    
    if (document.getElementById('menu-items')) renderMenu('all');
    if (document.getElementById('item-image-uploads')) generateMenuItemUploadControls();
    if (document.getElementById('reservations-list')) displayReservations();
    
    addAnimationStyles();
});

// LOGO MANAGEMENT
function loadSavedLogo() {
    const logoElement = document.getElementById('restaurant-logo');
    if (!logoElement) return;
    const savedLogo = localStorage.getItem('restaurantLogo');
    if (savedLogo) {
        logoElement.src = savedLogo;
        logoElement.classList.add('show');
    }
}

function handleLogoUpload(event) {
    const file = event.target.files[0];
    const logoElement = document.getElementById('restaurant-logo');
    if (file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            logoElement.src = e.target.result;
            logoElement.classList.add('show');
        };
        reader.readAsDataURL(file);
    }
}

function saveLogo() {
    const logoElement = document.getElementById('restaurant-logo');
    if (logoElement.src && logoElement.src !== window.location.href) {
        localStorage.setItem('restaurantLogo', logoElement.src);
        showNotification('Logo saved successfully!');
    } else {
        alert('Please upload an image first!');
    }
}

// MENU MANAGEMENT
function renderMenu(filter) {
    currentFilter = filter;
    const menuContainer = document.getElementById('menu-items');
    if (!menuContainer) return;
    menuContainer.innerHTML = '';
    const filteredItems = filter === 'all' ? menuData : menuData.filter(item => item.category === filter);
    
    filteredItems.forEach(item => {
        const savedImage = localStorage.getItem(`menuItem_${item.id}_image`);
        const imageContent = savedImage ? `<img src="${savedImage}" alt="${item.name}" style="width: 100%; height: 100%; object-fit: cover;">` : item.emoji;
        const menuItem = document.createElement('div');
        menuItem.className = 'menu-item';
        menuItem.innerHTML = `<div class="menu-item-image">${imageContent}</div><div class="menu-item-content"><div class="menu-item-category">${item.category.toUpperCase()}</div><div class="menu-item-name">${item.name}</div><div class="menu-item-description">${item.description}</div><div class="menu-item-footer"><div class="menu-item-price">$${item.price.toFixed(2)}</div><button class="add-to-cart-btn" onclick="addToCart(${item.id})">Add</button></div></div>`;
        menuContainer.appendChild(menuItem);
    });
}

function handleFilterClick(e) {
    document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
    e.target.classList.add('active');
    renderMenu(e.target.dataset.filter);
}

// CART MANAGEMENT
function addToCart(itemId) {
    const item = menuData.find(i => i.id === itemId);
    const existingItem = cart.find(i => i.id === itemId);
    if (existingItem) existingItem.quantity++;
    else cart.push({ ...item, quantity: 1 });
    saveCart();
    updateCartCount();
    updateCartDisplay();
    showNotification(`${item.name} added to cart!`);
}

function removeFromCart(itemId) {
    cart = cart.filter(item => item.id !== itemId);
    saveCart();
    updateCartCount();
    updateCartDisplay();
}

function updateCartDisplay() {
    const cartItemsContainer = document.getElementById('cart-items');
    if (!cartItemsContainer) return;
    if (cart.length === 0) {
        cartItemsContainer.innerHTML = '<p class="empty-cart">Your cart is empty</p>';
        updateTotals();
        return;
    }
    cartItemsContainer.innerHTML = cart.map(item => `<div class="cart-item"><div class="cart-item-info"><div class="cart-item-name">${item.name}</div><div class="cart-item-quantity">Qty: ${item.quantity}</div></div><div class="cart-item-price">$${(item.price * item.quantity).toFixed(2)}</div><button class="remove-btn" onclick="removeFromCart(${item.id})">Remove</button></div>`).join('');
    updateTotals();
}

function updateTotals() {
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const tax = subtotal * 0.08;
    const els = {sub: document.getElementById('subtotal'), tax: document.getElementById('tax'), tot: document.getElementById('total')};
    if (els.sub) els.sub.textContent = `$${subtotal.toFixed(2)}`;
    if (els.tax) els.tax.textContent = `$${tax.toFixed(2)}`;
    if (els.tot) els.tot.textContent = `$${(subtotal + tax).toFixed(2)}`;
}

function updateCartCount() {
    const count = cart.reduce((sum, item) => sum + item.quantity, 0);
    const cartCount = document.querySelector('.cart-count');
    if (cartCount) cartCount.textContent = count;
}

function saveCart() {
    localStorage.setItem('restaurantCart', JSON.stringify(cart));
}

function loadCart() {
    const saved = localStorage.getItem('restaurantCart');
    if (saved) {
        cart = JSON.parse(saved);
        updateCartDisplay();
    }
}

function checkoutOrder() {
    if (cart.length === 0) {
        alert('Your cart is empty!');
        return;
    }
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0) * 1.08;
    alert(`Thank you for your order! Total: $${total.toFixed(2)}\n\nYour order will be prepared soon.`);
    cart = [];
    saveCart();
    updateCartCount();
    updateCartDisplay();
}

// MENU ITEM IMAGES
function generateMenuItemUploadControls() {
    const container = document.getElementById('item-image-uploads');
    if (!container) return;
    container.innerHTML = menuData.map(item => {
        const savedImage = localStorage.getItem(`menuItem_${item.id}_image`);
        return `<div class="item-upload-card"><label class="item-upload-label">${item.name}</label><div class="item-image-display" onclick="document.getElementById('input_${item.id}').click()">${savedImage ? `<img src="${savedImage}" alt="${item.name}">` : item.emoji}</div><input type="file" id="input_${item.id}" class="item-image-input" accept="image/*" onchange="handleMenuItemImageUpload(${item.id}, event)"><button class="item-upload-btn" onclick="document.getElementById('input_${item.id}').click()">${savedImage ? 'Change Image' : 'Upload Image'}</button>${savedImage ? `<button class="item-clear-btn" onclick="clearMenuItemImage(${item.id})">Clear Image</button>` : ''}</div>`;
    }).join('');
}

function handleMenuItemImageUpload(itemId, event) {
    const file = event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
        localStorage.setItem(`menuItem_${itemId}_image`, e.target.result);
        showNotification('Image uploaded!');
        renderMenu(currentFilter);
        generateMenuItemUploadControls();
    };
    reader.readAsDataURL(file);
}

function clearMenuItemImage(itemId) {
    localStorage.removeItem(`menuItem_${itemId}_image`);
    showNotification('Image cleared!');
    renderMenu(currentFilter);
    generateMenuItemUploadControls();
}

// RESERVATIONS
function handleReservation(e) {
    e.preventDefault();
    const formData = {
        name: document.getElementById('name').value,
        email: document.getElementById('email').value,
        date: document.getElementById('date').value,
        time: document.getElementById('time').value,
        guests: document.getElementById('guests').value,
        notes: document.getElementById('notes').value,
        id: Date.now()
    };
    if (!formData.name || !formData.email || !formData.date || !formData.time || !formData.guests) {
        showError('Please fill in all required fields');
        return;
    }
    const reservations = JSON.parse(localStorage.getItem('reservations')) || [];
    reservations.push(formData);
    localStorage.setItem('reservations', JSON.stringify(reservations));
    showSuccess(`Reservation confirmed for ${formData.name} on ${formData.date} at ${formData.time}`);
    document.getElementById('reservation-form').reset();
}

function displayReservations() {
    const reservationsList = document.getElementById('reservations-list');
    if (!reservationsList) return;
    const reservations = JSON.parse(localStorage.getItem('reservations')) || [];
    if (reservations.length === 0) {
        reservationsList.innerHTML = '<p class="no-reservations">No reservations yet</p>';
        return;
    }
    reservationsList.innerHTML = reservations.map(r => `<div class="reservation-item"><div class="reservation-header"><span class="reservation-name">${r.name}</span><button class="reservation-delete-btn" onclick="deleteReservation(${r.id})">Delete</button></div><div class="reservation-details"><div class="reservation-detail"><span class="reservation-detail-label">📧 Email</span><span class="reservation-detail-value">${r.email}</span></div><div class="reservation-detail"><span class="reservation-detail-label">📅 Date</span><span class="reservation-detail-value">${r.date}</span></div><div class="reservation-detail"><span class="reservation-detail-label">⏰ Time</span><span class="reservation-detail-value">${r.time}</span></div><div class="reservation-detail"><span class="reservation-detail-label">👥 Guests</span><span class="reservation-detail-value">${r.guests} ${r.guests == 1 ? 'person' : 'people'}</span></div></div>${r.notes ? `<div class="reservation-notes"><strong>Notes:</strong> ${r.notes}</div>` : ''}</div>`).join('');
}

function deleteReservation(reservationId) {
    if (!confirm('Delete this reservation?')) return;
    let reservations = JSON.parse(localStorage.getItem('reservations')) || [];
    reservations = reservations.filter(r => r.id !== reservationId);
    localStorage.setItem('reservations', JSON.stringify(reservations));
    showNotification('Reservation deleted!');
    displayReservations();
}

function clearAllReservations() {
    if (!confirm('Delete ALL reservations? This cannot be undone.')) return;
    localStorage.removeItem('reservations');
    showNotification('All reservations cleared!');
    displayReservations();
}

// ADMIN PANEL & AUTHENTICATION
function toggleAdminPanel() {
    const adminLogin = document.getElementById('admin-login');
    const adminPanel = document.getElementById('admin-panel');
    if (!adminLogin || !adminPanel) return;
    const isAuthenticated = sessionStorage.getItem('adminAuthenticated') === 'true';
    if (isAuthenticated) adminPanel.classList.toggle('show');
    else adminLogin.classList.toggle('show');
}

function authenticateAdmin(event) {
    event.preventDefault();
    const passwordInput = document.getElementById('admin-password');
    const enteredPassword = passwordInput.value;
    const storedPassword = localStorage.getItem('adminPassword') || 'admin123';
    const loginError = document.getElementById('login-error');
    if (enteredPassword === storedPassword) {
        sessionStorage.setItem('adminAuthenticated', 'true');
        document.getElementById('admin-login').classList.remove('show');
        document.getElementById('admin-panel').classList.add('show');
        passwordInput.value = '';
        loginError.classList.remove('show');
        showNotification('Admin login successful!');
        displayReservations();
    } else {
        loginError.textContent = 'Incorrect password!';
        loginError.classList.add('show');
        passwordInput.value = '';
    }
}

function logoutAdmin() {
    sessionStorage.removeItem('adminAuthenticated');
    document.getElementById('admin-panel').classList.remove('show');
    document.getElementById('admin-login').classList.remove('show');
    const passwordInput = document.getElementById('admin-password');
    if (passwordInput) passwordInput.value = '';
    showNotification('Logged out from admin panel');
}

function changeAdminPassword() {
    const newPassword = document.getElementById('change-password').value;
    if (!newPassword) { alert('Please enter a new password'); return; }
    if (newPassword.length < 4) { alert('Password must be at least 4 characters'); return; }
    localStorage.setItem('adminPassword', newPassword);
    document.getElementById('change-password').value = '';
    showNotification('Admin password updated!');
}

// EVENT LISTENERS
function setupEventListeners() {
    const els = {
        logoUpload: document.getElementById('logo-upload'),
        saveLogo: document.getElementById('save-logo'),
        toggleAdmin: document.getElementById('toggle-admin'),
        reservationForm: document.getElementById('reservation-form')
    };
    if (els.logoUpload) els.logoUpload.addEventListener('change', handleLogoUpload);
    if (els.saveLogo) els.saveLogo.addEventListener('click', saveLogo);
    if (els.toggleAdmin) els.toggleAdmin.addEventListener('click', toggleAdminPanel);
    if (els.reservationForm) els.reservationForm.addEventListener('submit', handleReservation);
    document.querySelectorAll('.filter-btn').forEach(btn => btn.addEventListener('click', handleFilterClick));
}

// NOTIFICATIONS
function showNotification(message) {
    const notification = document.createElement('div');
    notification.style.cssText = `position: fixed; bottom: 20px; right: 20px; background-color: #4caf50; color: white; padding: 1rem 1.5rem; border-radius: 5px; z-index: 10000; animation: slideIn 0.3s ease;`;
    notification.textContent = message;
    document.body.appendChild(notification);
    setTimeout(() => { notification.style.animation = 'slideOut 0.3s ease'; setTimeout(() => notification.remove(), 300); }, 3000);
}

function showSuccess(message) {
    const messageDiv = document.getElementById('reservation-message');
    if (!messageDiv) return;
    messageDiv.textContent = message;
    messageDiv.className = 'success';
    setTimeout(() => { messageDiv.className = ''; messageDiv.textContent = ''; }, 4000);
}

function showError(message) {
    const messageDiv = document.getElementById('reservation-message');
    if (!messageDiv) return;
    messageDiv.textContent = message;
    messageDiv.className = 'error';
    setTimeout(() => { messageDiv.className = ''; messageDiv.textContent = ''; }, 4000);
}

// UTILITIES
function addAnimationStyles() {
    const style = document.createElement('style');
    style.textContent = `@keyframes slideIn {from {transform: translateX(400px); opacity: 0;} to {transform: translateX(0); opacity: 1;}} @keyframes slideOut {from {transform: translateX(0); opacity: 1;} to {transform: translateX(400px); opacity: 0;}}`;
    document.head.appendChild(style);
}