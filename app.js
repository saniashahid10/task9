// 1. DATA LAYER - Product Array of Objects
const PRODUCTS = [
    {
        id: 1,
        name: "MODERN BLACK STANDING METAL LIGHT",
        category: "lamp",
        price: 232.41,
        rating: 5,
        image: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=400&q=80",
        description: "Elegant, minimalist structural layout premium iron floor lamp perfect for contemporary lounge settings."
    },
    {
        id: 2,
        name: "MODERN BLACK HANGING LIGHT",
        category: "lamp",
        price: 85.73,
        rating: 5,
        image: "https://images.unsplash.com/photo-1565814329452-e1efa11c5b89?auto=format&fit=crop&w=400&q=80",
        description: "Industrial geometric mesh wire architecture hanging drops down statement execution piece."
    },
    {
        id: 3,
        name: "MODERN ROUND WALL CLOCK",
        category: "clock",
        price: 32.11,
        rating: 5,
        image: "https://images.unsplash.com/photo-1563861826100-9cb868fdad1c?auto=format&fit=crop&w=400&q=80",
        description: "Monochrome accurate Scandinavian dial clock for workspace productivity styling alignments."
    },
    {
        id: 4,
        name: "URBAN ERGONOMIC CHAIR",
        category: "chair",
        price: 260.45,
        rating: 5,
        image: "https://images.unsplash.com/photo-1503602642458-232111445657?auto=format&fit=crop&w=400&q=80",
        description: "Classic Mid-Century configuration organic contoured support balance resting base design."
    },
    {
        id: 5,
        name: "RADIANCE MODERN SOFA",
        category: "sofa",
        price: 1125.00,
        rating: 5,
        image: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=400&q=80",
        description: "Luxury deep forest emerald velvet cushioning featuring robust polished oak leg foundations."
    },
    {
        id: 6,
        name: "MINIMALIST WOODEN TABLE",
        category: "table",
        price: 220.00,
        rating: 5,
        image: "https://images.unsplash.com/photo-1530018607912-eff2daa1bac4?auto=format&fit=crop&w=400&q=80",
        description: "Solid matte finish dark timber construct serving utility and architectural harmony perfectly."
    }
];

// STATE MANAGEMENT
let cart = JSON.parse(localStorage.getItem('FURNITUR_CART')) || [];
let activeCategory = 'all';
let searchQuery = '';
let currentSort = 'default';

// DOM ELEMENTS
const productsGrid = document.getElementById('products-grid');
const resultsCountText = document.getElementById('results-count');
const searchInput = document.getElementById('search-input');
const sortSelect = document.getElementById('sort-select');
const cartCountBadge = document.getElementById('cart-count');
const categoriesListItems = document.querySelectorAll('.category-list li');

// VIEW SECTIONS
const views = {
    shop: document.getElementById('view-shop'),
    detail: document.getElementById('view-detail'),
    cart: document.getElementById('view-cart'),
    login: document.getElementById('view-login')
};

// NAV LINKS
const navLinks = {
    logo: document.getElementById('nav-logo'),
    home: document.getElementById('link-home'),
    shop: document.getElementById('link-shop'),
    login: document.getElementById('link-login'),
    cart: document.getElementById('link-cart')
};

// 2. RUNTIME INITIALIZATION
document.addEventListener('DOMContentLoaded', () => {
    renderProducts();
    updateCartNavbarDisplay();
    setupNavigationRouting();
    setupFiltersAndControls();
});

// 3. CORE RENDERING ENGINE
function renderProducts() {
    if (!productsGrid) return;
    
    // Filtering Logic
    let filtered = PRODUCTS.filter(product => {
        const matchesCategory = (activeCategory === 'all' || product.category === activeCategory);
        const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesCategory && matchesSearch;
    });

    // Sorting Logic
    if (currentSort === 'low-high') {
        filtered.sort((a, b) => a.price - b.price);
    } else if (currentSort === 'high-low') {
        filtered.sort((a, b) => b.price - a.price);
    }

    // Update Counter text
    resultsCountText.textContent = `SHOWING ${filtered.length} OF ${PRODUCTS.length} RESULTS`;

    // Inner UI template assembly
    productsGrid.innerHTML = filtered.map(product => `
        <div class="product-card">
            <div class="product-img-wrapper" onclick="navigateToDetail(${product.id})">
                <img src="${product.image}" alt="${product.name}">
            </div>
            <div class="product-info">
                <h4>${product.name}</h4>
                <div class="rating-stars">
                    ${'<i class="fa-solid fa-star"></i>'.repeat(product.rating)}
                </div>
                <div class="product-price">$${product.price.toFixed(2)}</div>
                <button class="btn-add-cart" onclick="handleAddToCart(${product.id})">ADD TO CART</button>
            </div>
        </div>
    `).join('');
}

// 4. ACTION HANDLERS
window.handleAddToCart = function(productId) {
    const targetProduct = PRODUCTS.find(p => p.id === productId);
    const existingIndex = cart.findIndex(item => item.id === productId);

    if (existingIndex > -1) {
        cart[existingIndex].quantity += 1;
    } else {
        cart.push({ ...targetProduct, quantity: 1 });
    }

    saveCartState();
    updateCartNavbarDisplay();
};

window.changeCartQuantity = function(productId, delta) {
    const index = cart.findIndex(item => item.id === productId);
    if (index === -1) return;

    cart[index].quantity += delta;
    if (cart[index].quantity <= 0) {
        cart.splice(index, 1);
    }
    
    saveCartState();
    updateCartNavbarDisplay();
    renderCartPage();
};

window.removeCartItem = function(productId) {
    cart = cart.filter(item => item.id !== productId);
    saveCartState();
    updateCartNavbarDisplay();
    renderCartPage();
};

function saveCartState() {
    localStorage.setItem('FURNITUR_CART', JSON.stringify(cart));
}

function updateCartNavbarDisplay() {
    const totalCount = cart.reduce((acc, item) => acc + item.quantity, 0);
    cartCountBadge.textContent = totalCount;
}

// 5. ROUTING & SWITCHING LOGIC
function switchView(targetKey) {
    Object.keys(views).forEach(key => {
        if (key === targetKey) {
            views[key].classList.remove('hidden');
        } else {
            views[key].classList.add('hidden');
        }
    });
    
    // Reset active nav indicators
    document.querySelectorAll('.nav-links a').forEach(a => a.classList.remove('active-link'));
    if(targetKey === 'shop') navLinks.shop.classList.add('active-link');
}

function setupNavigationRouting() {
    navLinks.logo.addEventListener('click', () => switchView('shop'));
    navLinks.home.addEventListener('click', () => switchView('shop'));
    navLinks.shop.addEventListener('click', () => switchView('shop'));
    navLinks.login.addEventListener('click', () => switchView('login'));
    navLinks.cart.addEventListener('click', (e) => {
        e.preventDefault();
        renderCartPage();
        switchView('cart');
    });
}

window.navigateToDetail = function(productId) {
    const product = PRODUCTS.find(p => p.id === productId);
    const detailContainer = document.getElementById('detail-container');
    
    detailContainer.innerHTML = `
        <div class="detail-main-layout">
            <div class="detail-img-holder">
                <img src="${product.image}" alt="${product.name}">
            </div>
            <div class="detail-info-holder">
                <h2>${product.name}</h2>
                <div class="rating-stars"><i class="fa-solid fa-star"></i><i class="fa-solid fa-star"></i><i class="fa-solid fa-star"></i><i class="fa-solid fa-star"></i><i class="fa-solid fa-star"></i></div>
                <div class="detail-price">$${product.price.toFixed(2)}</div>
                <p class="detail-desc">${product.description}</p>
                <div class="detail-actions">
                    <button class="btn-add-cart" style="width: auto; padding: 12px 40px;" onclick="handleAddToCart(${product.id})">ADD TO CART</button>
                </div>
            </div>
        </div>
    `;
    switchView('detail');
};

// 6. SUB-PAGE LAYOUT ENGINE (CART GENERATOR)
function renderCartPage() {
    const listContainer = document.getElementById('cart-items-list');
    const subtotalEl = document.getElementById('summary-subtotal');
    const totalEl = document.getElementById('summary-total');

    if (cart.length === 0) {
        listContainer.innerHTML = `<p style="padding: 40px text-align: center; color: var(--text-muted);">Your shopping cart is currently empty.</p>`;
        subtotalEl.textContent = "$0.00";
        totalEl.textContent = "$0.00";
        return;
    }

    listContainer.innerHTML = cart.map(item => `
        <div class="cart-item">
            <div class="cart-item-img">
                <img src="${item.image}" alt="${item.name}">
            </div>
            <div class="cart-item-details">
                <h4>${item.name}</h4>
                <div class="qty-counter">
                    <button onclick="changeCartQuantity(${item.id}, -1)">-</button>
                    <span>${item.quantity}</span>
                    <button onclick="changeCartQuantity(${item.id}, 1)">+</button>
                </div>
            </div>
            <div class="cart-item-price">$${(item.price * item.quantity).toFixed(2)}</div>
            <button class="btn-remove-item" onclick="removeCartItem(${item.id})"><i class="fa-regular fa-trash-can"></i></button>
        </div>
    `).join('');

    const calculatedSubtotal = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
    subtotalEl.textContent = `$${calculatedSubtotal.toFixed(2)}`;
    totalEl.textContent = `$${calculatedSubtotal.toFixed(2)}`;
}

// 7. INPUT FILTERS AND EVENT BINDINGS
function setupFiltersAndControls() {
    // Search Handler (Realtime)
    searchInput.addEventListener('input', (e) => {
        searchQuery = e.target.value;
        switchView('shop');
        renderProducts();
    });

    // Sort Selection Handler
    sortSelect.addEventListener('change', (e) => {
        currentSort = e.target.value;
        renderProducts();
    });

    // Category Sidebar Selector Click Handler
    categoriesListItems.forEach(item => {
        item.addEventListener('click', () => {
            categoriesListItems.forEach(li => li.classList.remove('active-cat'));
            item.classList.add('active-cat');
            activeCategory = item.getAttribute('data-category');
            switchView('shop');
            renderProducts();
        });
    });
}