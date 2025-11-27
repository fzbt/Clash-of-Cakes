// --- STATE MANAGEMENT ---
const state = {
    products: [
        // --- Kue Kering ---
        { id: 1, name: 'Kue Kering Nastar', category: 'Kue Kering', price: 95000, rating: 4.9, image: 'Nastar.jpeg', stock: 20, description: 'Kue kering klasik dengan selai nanas yang manis dan gurih.', pricePerGram: 380 },
        { id: 2, name: 'Kue Kering Putri Salju', category: 'Kue Kering', price: 85000, rating: 4.8, image: 'Putri Salju.jpg', stock: 25, description: 'Lembut dan manis, taburi dengan gula bubuk.', pricePerGram: 340 },
        { id: 3, name: 'Kue Kastengel', category: 'Kue Kering', price: 100000, rating: 4.7, image: 'Kastengels.jpg', stock: 15, description: 'Kue tradisional dengan lapisan berwarna-warni.', pricePerGram: 400 },
        { id: 4, name: 'Sagu Keju', category: 'Kue Kering', price: 120000, rating: 4.6, image: 'Sagu Keju.jpg', stock: 18, description: 'Padat dan gurih dengan isian keju lembut.', pricePerGram: 480 },
        { id: 5, name: 'Cookies Cokelat', category: 'Kue Kering', price: 120000, rating: 4.8, image: 'Cookies.jpg', stock: 30, description: 'Cookies cokelat yang renyah dan nikmat.', pricePerGram: 480 },
        
        // --- Cupcakes ---
        { id: 7, name: 'Cupcake Cokelat', category: 'Cupcakes', price: 24000, rating: 4.7, image: '2.png', stock: 50, description: 'Cupcake cokelat lembut dengan topping krim.', special: false },
        { id: 8, name: 'Cupcake Vanila', category: 'Cupcakes', price: 24000, rating: 4.6, image: '3.png', stock: 50, description: 'Klasik yang selalu disukai.', special: false },
        { id: 9, name: 'Cupcake Stroberi', category: 'Cupcakes', price: 24000, rating: 4.9, image: '5.png', stock: 45, description: 'Rasa stroberi manis dan segar.', special: false },
        { id: 10, name: 'Cupcake Banana', category: 'Cupcakes', price: 24000, rating: 4.5, image: '4.png', stock: 40, description: 'Perpaduan unik cokelat dan mint.', special: false },
        { id: 11, name: 'Cupcake Chocomint', category: 'Cupcakes', price: 24000, rating: 4.5, image: '6.png', stock: 40, description: 'Perpaduan unik cokelat dan mint.', special: false },
        { id: 12, name: 'Cupcake Pelangi Spesial', category: 'Cupcakes', price: 30000, rating: 5.0, image: '7.png', stock: 20, description: 'Kombinasi istimewa cokelat, vanila, stroberi, dan chocomint!', special: true, originalPrice: 35000 }
        
    ],
    cart: [],
    filters: { category: 'all', maxPrice: 120000, search: '' },
    user: null
};

// --- UTILITY FUNCTIONS ---
function formatIDR(amount) {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(amount);
}

function showToast(message) { alert(message); } // Sederhana untuk debugging

// --- CUSTOM CURSOR ---
const cursor = document.querySelector('.cursor');

if (cursor) {
    document.addEventListener('mousemove', (e) => {
        cursor.style.left = e.clientX + 'px';
        cursor.style.top = e.clientY + 'px';
    });

    const interactiveElements = document.querySelectorAll('a, button, input, .glass-card');
    interactiveElements.forEach(el => {
        el.addEventListener('mouseover', () => cursor.classList.add('hover'));
        el.addEventListener('mouseout', () => cursor.classList.remove('hover'));
    });
} else {
    console.error('Custom cursor element not found!');
}

// --- HEADER ON SCROLL ---
window.addEventListener('scroll', () => {
    const header = document.getElementById('main-header');
    if (window.scrollY > 50) {
        header.classList.add('header-solid');
    } else {
        header.classList.remove('header-solid');
    }
});

// --- PAGE NAVIGATION ---
function showPage(pageId) {
    const activePage = document.querySelector('.page.active');
    const targetPage = document.getElementById(pageId);

    if (activePage && activePage.id === pageId) return;

    if (activePage) {
        activePage.classList.remove('active');
        setTimeout(() => { activePage.style.display = 'none'; }, 500);
    }

    targetPage.style.display = 'block';
    setTimeout(() => { targetPage.classList.add('active'); }, 20);

    if (pageId === 'home') renderFeaturedProducts();
    if (pageId === 'products') renderAllProducts();
}

// --- PRODUCT RENDERING ---
function renderProducts(products, gridId) {
    const grid = document.getElementById(gridId);
    grid.innerHTML = '';
    if (products.length === 0) {
        grid.innerHTML = '<p class="col-span-full text-center text-gray-500">Produk tidak ditemukan.</p>';
        return;
    }
    products.forEach(product => {
        const productCard = `
            <div class="glass-card">
                <div class="product-card-container">
                    <img src="${product.image}" alt="${product.name}" class="w-full h-64 object-cover">
                </div>
                <div class="p-6">
                    <h3 class="font-semibold text-xl mb-2">${product.name}</h3>
                    ${product.special ? `<p class="text-sm text-green-600 font-semibold">Promo!</p>` : ''}
                    <p class="text-2xl font-bold mb-3" style="color: var(--accent);">
                        ${product.special ? `<span style="text-decoration: line-through; color: var(--text-secondary);">${formatIDR(product.originalPrice)}</span><br>` : ''}
                        ${formatIDR(product.price)}
                    </p>
                    <div class="flex justify-between items-center">
                        <button onclick="openQuickView(${product.id})" class="text-sm hover:underline">Lihat Detail</button>
                        <button onclick="addToCart(${product.id})" class="btn-accent text-sm py-2 px-4">+ Pesan</button>
                    </div>
                </div>
            </div>
        `;
        grid.innerHTML += productCard;
    });
}

function renderFeaturedProducts() {
    const featured = state.products.slice(0, 4);
    renderProducts(featured, 'featured-products-grid');
}

function renderAllProducts() {
    let filtered = state.products;
    if (state.filters.category !== 'all') {
        filtered = filtered.filter(p => p.category === state.filters.category);
    }
    filtered = filtered.filter(p => p.price <= state.filters.maxPrice);
    renderProducts(filtered, 'all-products-grid');
}

function applyFilters() {
    state.filters.category = document.getElementById('category-filter').value;
    state.filters.maxPrice = parseInt(document.getElementById('price-filter').value, 10);
    document.getElementById('price-value').textContent = formatIDR(state.filters.maxPrice);
    renderAllProducts();
}

// --- QUICK VIEW MODAL ---
function openQuickView(productId) {
    const product = state.products.find(p => p.id === productId);
    const modal = document.getElementById('quick-view-modal');
    const content = document.getElementById('quick-view-content');
    content.innerHTML = `
        <div><img src="${product.image}" alt="${product.name}" class="w-full rounded-lg"></div>
        <div>
            <h1 class="text-3xl font-bold mb-2">${product.name}</h1>
            <p class="text-gray-400 text-sm mb-4">Kategori: ${product.category}</p>
            <p class="text-3xl font-bold mb-4" style="color: var(--accent);">${formatIDR(product.price)}</p>
            <p class="mb-4">${product.description}</p>
            <p class="mb-6"><strong>Stok:</strong> ${product.stock > 0 ? `${product.stock} tersedia` : 'Habis'}</p>
            <button onclick="addToCart(${product.id}); closeQuickView();" class="btn-accent w-full">Tambah ke Pesanan</button>
        </div>
    `;
    modal.style.display = 'flex';
}

function closeQuickView() {
    document.getElementById('quick-view-modal').style.display = 'none';
}

// --- CART FUNCTIONALITY ---
function toggleCart() {
    const sidebar = document.getElementById('cart-sidebar');
    sidebar.classList.toggle('open');
    renderCartItems();
}

function addToCart(productId) {
    const product = state.products.find(p => p.id === productId);
    if (!product || product.stock === 0) return;
    const existingItem = state.cart.find(item => item.id === productId);
    if (existingItem) {
        if (existingItem.quantity < product.stock) existingItem.quantity++;
        else { showToast('Stok tidak mencukupi.'); return; }
    } else {
        state.cart.push({ ...product, quantity: 1 });
    }
    updateCartUI();
    showToast(`${product.name} ditambahkan!`);
}

function removeFromCart(productId) {
    state.cart = state.cart.filter(item => item.id !== productId);
    updateCartUI();
    renderCartItems();
}

function updateQuantity(productId, change) {
    const item = state.cart.find(item => item.id === productId);
    const product = state.products.find(p => p.id === productId);
    if (!item) return;
    const newQuantity = item.quantity + change;
    if (newQuantity > 0 && newQuantity <= product.stock) item.quantity = newQuantity;
    else if (newQuantity > product.stock) showToast('Stok tidak mencukupi.');
    updateCartUI();
    renderCartItems();
}

function updateCartUI() {
    const cartCount = document.getElementById('cart-count');
    let totalItems = 0;
    state.cart.forEach(item => totalItems += item.quantity);
    cartCount.textContent = totalItems;
}

function renderCartItems() {
    const container = document.getElementById('cart-items-container');
    const totalEl = document.getElementById('cart-total');
    container.innerHTML = '';
    let total = 0;
    if (state.cart.length === 0) {
        container.innerHTML = '<p>Pesanan kosong.</p>';
    } else {
        state.cart.forEach(item => {
            const itemTotal = item.price * item.quantity;
            total += itemTotal;
            container.innerHTML += `
                <div class="flex items-center justify-between mb-4 p-3 bg-black bg-opacity-30 rounded-lg">
                    <img src="${item.image}" alt="${item.name}" class="w-16 h-16 object-cover rounded mr-4">
                    <div class="flex-grow">
                        <h4 class="font-semibold">${item.name}</h4>
                        <p class="text-sm text-gray-400">${formatIDR(item.price)} x ${item.quantity}</p>
                    </div>
                    <button onclick="removeFromCart(${item.id})" class="text-red-400"><i class="fas fa-trash"></i></button>
                </div>
            `;
        });
    }
    totalEl.textContent = formatIDR(total);
}

// --- CHECKOUT & ORDER ---
function processCheckout(event) {
    event.preventDefault();
    if (state.cart.length === 0) { showToast('Pesanan kosong!'); return; }
    document.getElementById('order-number').textContent = Math.floor(Math.random() * 100000);
    state.cart = [];
    updateCartUI();
    showPage('order-confirmation');
}

// --- ACCOUNT MANAGEMENT ---
function handleLogin(event) {
    event.preventDefault();
    state.user = { name: 'Pelanggan Setia' };
    document.getElementById('account-logged-out').classList.add('hidden');
    document.getElementById('account-logged-in').classList.remove('hidden');
    document.getElementById('user-name').textContent = state.user.name;
    showToast('Login berhasil!');
    showPage('home');
}

function handleLogout() {
    state.user = null;
    document.getElementById('account-logged-in').classList.add('hidden');
    document.getElementById('account-logged-out').classList.remove('hidden');
    showToast('Anda telah keluar.');
    showPage('home');
}

// --- INITIAL LOAD ---
document.addEventListener('DOMContentLoaded', () => {
    showPage('home');
    updateCartUI();
});