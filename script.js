const API_URL = 'https://fakestoreapi.com/products';

// Utility function to create a product card
function createCard(product) {
  const productJson = encodeURIComponent(JSON.stringify(product)).replace(/'/g, "%27");
  return `
    <div class="card">
      <div class="card-img-container">
        <img src="${product.image}" alt="${product.title}">
      </div>
      <h3 class="card-title">${product.title}</h3>
      <p class="card-price">₹${(product.price * 83).toFixed(2)}</p>
      <button class="btn-primary" onclick="addToCart('${productJson}')">Add to Cart</button>
    </div>
  `;
}

// Logic for Home Page (index.html)
async function initHome() {
  const carouselContainer = document.getElementById('carousel');
  
  if (!carouselContainer) return; // Not on home page

  try {
    const res = await fetch(`${API_URL}?limit=4`);
    const products = await res.json();
    
    // Initialize Carousel with the fetched products
    initCarousel(products);
  } catch (error) {
    console.error('Error fetching products for carousel:', error);
  }
}

function initCarousel(products) {
  const carousel = document.getElementById('carousel');
  // Remove existing slides (keep buttons)
  const existingSlides = carousel.querySelectorAll('.carousel-slide');
  existingSlides.forEach(slide => slide.remove());

  // Add slides
  products.forEach((product, index) => {
    const slide = document.createElement('div');
    slide.className = `carousel-slide ${index === 0 ? 'active' : ''}`;
    slide.innerHTML = `
      <div class="carousel-content">
        <img src="${product.image}" alt="${product.title}">
        <div class="carousel-text">
          <h2>${product.title}</h2>
          <p>${product.description}</p>
        </div>
      </div>
    `;
    carousel.insertBefore(slide, carousel.querySelector('.prev-btn'));
  });

  let currentSlide = 0;
  const slides = document.querySelectorAll('.carousel-slide');
  
  function showSlide(index) {
    slides[currentSlide].classList.remove('active');
    currentSlide = (index + slides.length) % slides.length;
    slides[currentSlide].classList.add('active');
  }

  document.getElementById('prevBtn').addEventListener('click', () => showSlide(currentSlide - 1));
  document.getElementById('nextBtn').addEventListener('click', () => showSlide(currentSlide + 1));

  // Auto rotate
  setInterval(() => {
    showSlide(currentSlide + 1);
  }, 5000);
}

// Logic for Products Page (products.html)
async function initProducts() {
  const allProductsContainer = document.getElementById('all-products');
  if (!allProductsContainer) return; // Not on products page

  try {
    const res = await fetch(API_URL);
    const products = await res.json();
    
    allProductsContainer.innerHTML = products.map(createCard).join('');
  } catch (error) {
    allProductsContainer.innerHTML = '<p style="color: red; text-align: center;">Failed to load products. Please try again later.</p>';
    console.error('Error fetching products:', error);
  }
}

// Initialize based on current page
document.addEventListener('DOMContentLoaded', () => {
  initHome();
  initProducts();
  initCart();
  updateCartBadge();
});

// --- Cart Logic ---

function getCart() {
  const cart = localStorage.getItem('lumiere_cart');
  return cart ? JSON.parse(cart) : [];
}

function saveCart(cart) {
  localStorage.setItem('lumiere_cart', JSON.stringify(cart));
}

function updateCartBadge() {
  const cart = getCart();
  const cartLinks = document.querySelectorAll('a[href="cart.html"]');
  cartLinks.forEach(link => {
    link.innerHTML = `My Cart <span style="background: var(--accent-color); color: #000; padding: 2px 6px; border-radius: 10px; font-size: 0.8rem; margin-left: 5px;">${cart.length}</span>`;
  });
}

function addToCart(productJson) {
  const product = JSON.parse(decodeURIComponent(productJson));
  const cart = getCart();
  cart.push(product);
  saveCart(cart);
  updateCartBadge();
  // Optional: You can keep the alert, or remove it for a smoother experience
  // alert(`${product.title} has been added to your cart!`);
}

function clearCart() {
  if (confirm('Are you sure you want to clear your cart?')) {
    saveCart([]);
    initCart();
  }
}

function initCart() {
  const cartItemsContainer = document.getElementById('cart-items');
  const cartSummary = document.getElementById('cart-summary');
  const cartTotal = document.getElementById('cart-total');
  
  if (!cartItemsContainer) return; // Not on cart page

  const cart = getCart();
  
  if (cart.length === 0) {
    cartItemsContainer.innerHTML = '<p style="text-align:center; font-size: 1.2rem;">Your cart is empty. <a href="products.html" style="color:var(--accent-color);">Continue shopping</a></p>';
    if (cartSummary) cartSummary.style.display = 'none';
    return;
  }

  if (cartSummary) cartSummary.style.display = 'block';

  let total = 0;
  cartItemsContainer.innerHTML = cart.map(item => {
    const priceINR = item.price * 83;
    total += priceINR;
    return `
      <div class="cart-item">
        <img src="${item.image}" alt="${item.title}">
        <div class="cart-item-details">
          <div class="cart-item-title">${item.title}</div>
          <div class="cart-item-price">₹${priceINR.toFixed(2)}</div>
        </div>
      </div>
    `;
  }).join('');

  if (cartTotal) {
    cartTotal.textContent = `₹${total.toFixed(2)}`;
  }
}
