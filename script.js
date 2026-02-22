// ==================== GLOBAL STATE ====================
let allProducts = [];
let cart = JSON.parse(localStorage.getItem('swiftcart_cart')) || [];
let currentCategory = 'all';

// ==================== DOM ELEMENTS ====================
// Sections
const homeSection = document.getElementById('home-section');
const productsSection = document.getElementById('products-section');
const aboutSection = document.getElementById('about-section');
const contactSection = document.getElementById('contact-section');

// Navigation
const navHome = document.getElementById('nav-home');
const navProducts = document.getElementById('nav-products');
const navAbout = document.getElementById('nav-about');
const navContact = document.getElementById('nav-contact');
const logoHome = document.getElementById('logo-home');
const shopNowBtn = document.getElementById('shop-now-btn');

// Footer links
const footerHome = document.getElementById('footer-home');
const footerProducts = document.getElementById('footer-products');
const footerAbout = document.getElementById('footer-about');
const footerContact = document.getElementById('footer-contact');

// Other elements
const categoriesContainer = document.getElementById('categories');
const productGrid = document.getElementById('product-grid');
const trendingGrid = document.getElementById('trending-grid');
const cartCountSpan = document.getElementById('cart-count');
const modal = document.getElementById('product-modal');
const modalContent = document.getElementById('modal-content');
const closeModalBtn = document.getElementById('close-modal');
const contactForm = document.getElementById('contact-form');

// ==================== UTILITY FUNCTIONS ====================
const updateCartCount = () => {
  cartCountSpan.textContent = cart.reduce((sum, item) => sum + item.quantity, 0);
  localStorage.setItem('swiftcart_cart', JSON.stringify(cart));
};

const truncateText = (text, maxLength = 30) => {
  if (!text) return '';
  return text.length > maxLength ? text.slice(0, maxLength) + '...' : text;
};

const formatRating = (rating) => {
  const fullStars = '★'.repeat(Math.floor(rating));
  const halfStar = rating % 1 >= 0.5 ? '½' : '';
  return (fullStars + halfStar).padEnd(5, '☆');
};

const showSkeletonGrid = (container, count = 4) => {
  if (!container) return;
  container.innerHTML = Array(count).fill(`
    <div class="bg-gray-800/50 rounded-xl p-4 animate-pulse">
      <div class="w-full h-48 bg-gray-700 rounded-lg mb-4"></div>
      <div class="h-4 bg-gray-700 rounded w-3/4 mb-2"></div>
      <div class="h-4 bg-gray-700 rounded w-1/2 mb-4"></div>
      <div class="h-8 bg-gray-700 rounded w-full"></div>
    </div>
  `).join('');
};

// ==================== NAVIGATION FUNCTIONS ====================
const hideAllSections = () => {
  [homeSection, productsSection, aboutSection, contactSection].forEach(sec => sec.classList.add('hidden'));
};

const removeActiveClasses = () => {
  document.querySelectorAll('.nav-link').forEach(link => {
    link.classList.remove('font-medium', 'text-yellow-400');
    link.classList.add('text-gray-300');
  });
};

const showSection = (section, navLink) => {
  hideAllSections();
  section.classList.remove('hidden');
  removeActiveClasses();
  navLink.classList.remove('text-gray-300');
  navLink.classList.add('font-medium', 'text-yellow-400');
  window.scrollTo({ top: 0, behavior: 'smooth' });
};

const showHome = () => showSection(homeSection, navHome);
const showProducts = async () => {
  showSection(productsSection, navProducts);
  if (allProducts.length === 0) await fetchAllProducts();
  if (categoriesContainer.children.length === 0) await renderCategories();
};
const showAbout = () => showSection(aboutSection, navAbout);
const showContact = () => showSection(contactSection, navContact);

// ==================== API FUNCTIONS ====================
const fetchAllProducts = async () => {
  try {
    showSkeletonGrid(productGrid, 8);
    const res = await fetch('https://fakestoreapi.com/products');
    if (!res.ok) throw new Error('Failed to fetch products');
    allProducts = await res.json();
    renderProducts(allProducts);
    renderTrendingProducts(allProducts);
    return allProducts;
  } catch (err) {
    console.error(err);
    productGrid.innerHTML = '<div class="col-span-full text-center py-10 text-red-400">Failed to load products.</div>';
    return [];
  }
};

const fetchCategories = async () => {
  try {
    const res = await fetch('https://fakestoreapi.com/products/categories');
    if (!res.ok) throw new Error('Failed to fetch categories');
    return await res.json();
  } catch (err) {
    console.error(err);
    return [];
  }
};

const fetchProductsByCategory = async (category) => {
  try {
    showSkeletonGrid(productGrid, 8);
    const url = category === 'all' ? 'https://fakestoreapi.com/products' : `https://fakestoreapi.com/products/category/${category}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error('Failed to fetch products');
    const products = await res.json();
    renderProducts(products);
    return products;
  } catch (err) {
    console.error(err);
    productGrid.innerHTML = '<div class="col-span-full text-center py-10 text-red-400">Failed to load products.</div>';
    return [];
  }
};

// ==================== RENDER FUNCTIONS ====================
const renderProducts = (products) => {
  if (!productGrid) return;
  if (!products || products.length === 0) {
    productGrid.innerHTML = '<div class="col-span-full text-center py-10 text-gray-400">No products found.</div>';
    return;
  }
  productGrid.innerHTML = products.map(product => `
    <div class="bg-gray-800/50 border border-gray-700 rounded-xl p-4 hover:border-yellow-500/60 transition-all flex flex-col h-full">
      <div class="relative pt-[100%] mb-3 bg-gray-700 rounded-lg overflow-hidden">
        <img src="${product.image}" alt="${product.title}" class="absolute inset-0 w-full h-full object-contain p-2 transition-transform group-hover:scale-105" onerror="this.src='https://via.placeholder.com/200?text=No+Image'">
      </div>
      <h3 class="font-semibold text-sm md:text-base line-clamp-2 mb-1 flex-grow" title="${product.title}">${truncateText(product.title, 40)}</h3>
      <div class="flex items-center gap-2 text-sm text-gray-400 mb-2">
        <span class="bg-yellow-400/10 text-yellow-400 px-2 py-0.5 rounded-full text-xs">${product.category}</span>
        <span class="flex items-center gap-1"><span class="text-yellow-400">${formatRating(product.rating.rate)}</span> <span>(${product.rating.count})</span></span>
      </div>
      <div class="flex items-center justify-between mt-2">
        <span class="text-xl font-bold text-yellow-400">$${product.price.toFixed(2)}</span>
        <div class="flex gap-2">
          <button onclick="handleDetailsClick(${product.id})" class="px-3 py-1.5 text-sm bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors">Details</button>
          <button onclick="handleAddToCart(${product.id})" class="px-3 py-1.5 text-sm bg-yellow-500 hover:bg-yellow-400 text-gray-900 font-medium rounded-lg transition-colors">Add</button>
        </div>
      </div>
    </div>
  `).join('');
};

const renderTrendingProducts = (products) => {
  if (!trendingGrid || !products) return;
  const trending = [...products].sort((a,b) => (b.rating?.rate || 0) - (a.rating?.rate || 0)).slice(0,3);
  trendingGrid.innerHTML = trending.map(product => `
    <div class="bg-gray-800/50 border border-gray-700 rounded-xl p-4 hover:border-yellow-500/60 transition-all flex gap-4 items-start">
      <div class="w-24 h-24 bg-gray-700 rounded-lg overflow-hidden flex-shrink-0">
        <img src="${product.image}" alt="${product.title}" class="w-full h-full object-contain" onerror="this.src='https://via.placeholder.com/100?text=No+Image'">
      </div>
      <div class="flex-1">
        <h3 class="font-semibold line-clamp-2 mb-1">${truncateText(product.title,35)}</h3>
        <div class="flex items-center gap-1 text-yellow-400 text-sm mb-1">
          <span>${formatRating(product.rating?.rate || 0)}</span>
          <span class="text-gray-400">(${product.rating?.count || 0})</span>
        </div>
        <div class="text-lg font-bold text-yellow-400">$${product.price.toFixed(2)}</div>
        <button onclick="handleDetailsClick(${product.id})" class="mt-2 text-sm text-yellow-400 hover:underline">Details →</button>
      </div>
    </div>
  `).join('');
};

const renderCategories = async () => {
  if (!categoriesContainer) return;
  categoriesContainer.innerHTML = '';
  const categories = await fetchCategories();

  const createCategoryButton = (name) => {
    const btn = document.createElement('button');
    btn.className = `px-4 py-2 rounded-full text-sm font-medium transition-colors ${currentCategory===name?'bg-yellow-500 text-gray-900':'bg-gray-800 text-gray-300 hover:bg-gray-700'}`;
    btn.textContent = name === 'all' ? 'All Products' : name.charAt(0).toUpperCase() + name.slice(1);
    btn.setAttribute('data-category', name);
    btn.onclick = () => filterByCategory(name);
    return btn;
  };

  categoriesContainer.appendChild(createCategoryButton('all'));
  categories.forEach(cat => categoriesContainer.appendChild(createCategoryButton(cat)));
};

// ==================== EVENT HANDLERS ====================
const filterByCategory = async (category) => {
  currentCategory = category;
  document.querySelectorAll('#categories button').forEach(btn => {
    btn.className = `px-4 py-2 rounded-full text-sm font-medium transition-colors ${btn.getAttribute('data-category')===category?'bg-yellow-500 text-gray-900':'bg-gray-800 text-gray-300 hover:bg-gray-700'}`;
  });
  await fetchProductsByCategory(category);
};

const handleDetailsClick = async (productId) => {
  const product = allProducts.find(p=>p.id===productId);
  if (!product) return;
  modalContent.innerHTML = `
    <div class="flex flex-col md:flex-row gap-6">
      <div class="md:w-1/2 bg-gray-800 rounded-lg p-4 flex items-center justify-center">
        <img src="${product.image}" alt="${product.title}" class="max-h-64 object-contain" onerror="this.src='https://via.placeholder.com/200?text=No+Image'">
      </div>
      <div class="md:w-1/2">
        <h2 class="text-2xl font-bold mb-3">${product.title}</h2>
        <p class="text-gray-400 mb-4">${product.description}</p>
        <div class="flex items-center gap-4 mb-4">
          <span class="text-3xl font-bold text-yellow-400">$${product.price.toFixed(2)}</span>
          <span class="flex items-center gap-1 bg-gray-800 px-3 py-1 rounded-full">
            <span class="text-yellow-400">${formatRating(product.rating.rate)}</span>
            <span class="text-gray-400">(${product.rating.count} reviews)</span>
          </span>
        </div>
        <span class="inline-block bg-yellow-400/10 text-yellow-400 px-3 py-1 rounded-full text-sm mb-4">${product.category}</span>
        <button onclick="handleAddToCart(${product.id}); closeModal();" class="w-full py-3 bg-yellow-500 hover:bg-yellow-400 text-gray-900 font-semibold rounded-xl transition-colors">Add to Cart</button>
      </div>
    </div>`;
  modal.classList.remove('hidden'); modal.classList.add('flex');
};

const closeModal = () => { modal.classList.add('hidden'); modal.classList.remove('flex'); };

const handleAddToCart = (productId) => {
  const product = allProducts.find(p=>p.id===productId); if(!product) return;
  const existing = cart.find(i=>i.id===productId);
  if(existing) existing.quantity+=1; else cart.push({id:product.id,title:product.title,price:product.price,image:product.image,quantity:1});
  updateCartCount();
  alert(`${truncateText(product.title,30)}... added to cart!`);
};

const showCartSummary = () => {
  if(cart.length===0){ alert('Your cart is empty'); return;}
  const total = cart.reduce((sum,item)=>sum+(item.price*item.quantity),0);
  let msg = '🛒 CART SUMMARY\n\n';
  cart.forEach(i=>msg+=`${truncateText(i.title,30)} x${i.quantity} - $${(i.price*i.quantity).toFixed(2)}\n`);
  msg+=`\nTOTAL: $${total.toFixed(2)}`; alert(msg);
};

// ==================== INITIALIZATION ====================
const init = async () => { showHome(); await fetchAllProducts(); updateCartCount(); };

// ==================== EVENT LISTENERS ====================
// Navigation
navHome.addEventListener('click', e=>{ e.preventDefault(); showHome(); });
navProducts.addEventListener('click', e=>{ e.preventDefault(); showProducts(); });
navAbout.addEventListener('click', e=>{ e.preventDefault(); showAbout(); });
navContact.addEventListener('click', e=>{ e.preventDefault(); showContact(); });

// Logo & Shop Now
logoHome.addEventListener('click', e=>{ e.preventDefault(); showHome(); });
shopNowBtn.addEventListener('click', e=>{ e.preventDefault(); showProducts(); });

// Footer
footerHome.addEventListener('click', e=>{ e.preventDefault(); showHome(); });
footerProducts.addEventListener('click', e=>{ e.preventDefault(); showProducts(); });
footerAbout.addEventListener('click', e=>{ e.preventDefault(); showAbout(); });
footerContact.addEventListener('click', e=>{ e.preventDefault(); showContact(); });

// Cart & Modal
document.getElementById('cart-button').addEventListener('click', e=>{ e.preventDefault(); showCartSummary(); });
closeModalBtn.addEventListener('click', closeModal);
modal.addEventListener('click', e=>{ if(e.target===modal) closeModal(); });

// Contact Form
if(contactForm) contactForm.addEventListener('submit', e=>{ e.preventDefault(); alert('Thank you for your message! We\'ll get back to you soon.'); e.target.reset(); });

// Global functions
window.handleDetailsClick = handleDetailsClick;
window.handleAddToCart = handleAddToCart;
window.closeModal = closeModal;

// Start
document.addEventListener('DOMContentLoaded', init);