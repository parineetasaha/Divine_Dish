const $ = sel => document.querySelector(sel);
const $$ = sel => document.querySelectorAll(sel);

async function fetchProducts() {
  const products = [], ids = new Set();
  while (products.length < 50) {
    const res = await fetch('https://www.themealdb.com/api/json/v1/1/random.php');
    const meal = (await res.json()).meals[0];
    if (ids.has(meal.idMeal)) continue;
    ids.add(meal.idMeal);
    products.push({
      id: meal.idMeal,
      title: meal.strMeal,
      desc: meal.strCategory + " | " + (meal.strArea || "World Cuisine"),
      price: Math.floor(Math.random() * 300) + 100,
      img: meal.strMealThumb
    });
  }
  return products;
}

let cart = JSON.parse(localStorage.getItem('cart') || '[]');
function updateCartCount() {
  $('#cart-count').textContent = cart.reduce((a, b) => a + b.qty, 0);
}
function saveCart() {
  localStorage.setItem('cart', JSON.stringify(cart));
  updateCartCount();
}
function addToCart(product) {
  const found = cart.find(item => item.id === product.id);
  found ? found.qty++ : cart.push({...product, qty: 1});
  saveCart();
  $('#cart-count').classList.remove('cart-anim');
  void $('#cart-count').offsetWidth;
  $('#cart-count').classList.add('cart-anim');
  showPopup(`Added <b>${product.title}</b> to cart!`);
}
function removeFromCart(id) {
  cart = cart.filter(item => String(item.id) !== String(id));
  saveCart();
  renderCartPage();
}

// --- Popups ---
let popupTimeout, sliderPopupTimeout;
function showPopup(msg) {
  $('#popup-msg').innerHTML = msg;
  $('#popup-slide').classList.add('show');
  clearTimeout(popupTimeout);
  popupTimeout = setTimeout(hidePopup, 3000);
}
function hidePopup() { $('#popup-slide').classList.remove('show'); }
function showSliderPopup(msg) {
  $('#slider-popup-msg').innerHTML = msg;
  $('#slider-popup').classList.add('show');
  clearTimeout(sliderPopupTimeout);
  sliderPopupTimeout = setTimeout(hideSliderPopup, 2000);
}
function hideSliderPopup() { $('#slider-popup').classList.remove('show'); }

// --- Navigation ---
function setActiveNav(hash) {
  $$('.navbar-links a').forEach(a => a.classList.remove('active'));
  const nav = $(`.navbar-links a[href="#${hash}"]`);
  if (nav) nav.classList.add('active');
}

// --- Renderers ---
function renderProducts(products, containerId) {
  const container = $(`#${containerId}`);
  container.innerHTML = products.map((p, i) => `
    <div class="product-card" style="animation-delay:${i*0.07}s">
      <img class="product-img" src="${p.img}" alt="${p.title}">
      <div class="product-info">
        <div class="product-title">${p.title}</div>
        <div class="product-desc">${p.desc}</div>
        <div class="product-price">₹${p.price}</div>
        <button class="add-cart-btn" data-id="${p.id}">Add to Cart</button>
      </div>
    </div>
  `).join('');
}
function setupAddToCart(products) {
  $$('.add-cart-btn').forEach(btn => {
    btn.onclick = () => {
      const product = products.find(p => p.id == btn.dataset.id);
      addToCart(product);
    };
  });
}
function renderCartPage() {
  setActiveNav('cart');
  $('#main-content').innerHTML = `
    <h2 style="text-align:center;margin-top:2rem;">Your Cart</h2>
    <div class="cart-page" id="cart-page"></div>
  `;
  const cartPage = $('#cart-page');
  if (!cart.length) {
    cartPage.innerHTML = `<div class="empty-cart">Your cart is empty.</div>`;
    return;
  }
  cartPage.innerHTML = cart.map(item => `
    <div class="cart-item">
      <img src="${item.img}" alt="${item.title}">
      <div class="cart-item-title">${item.title} <br><small>Qty: ${item.qty}</small></div>
      <div class="cart-item-price">₹${item.price * item.qty}</div>
      <button class="cart-remove" data-id="${item.id}">Remove</button>
    </div>
  `).join('') + `<hr><div style="text-align:right;font-weight:bold;">Total: ₹${cart.reduce((a,b)=>a+b.price*b.qty,0)}</div>`;
  $$('.cart-remove').forEach(btn => btn.onclick = () => removeFromCart(btn.dataset.id));
}

// --- Pages ---
function renderHomePage(products) {
  const sliderImages = products.slice(0,3).map(p=>p.img);
  const sliderMsgs = products.slice(0,3).map((p,i)=>["Try our","Don't miss","Order"][i]+" <b>"+p.title+"</b>!");
  setActiveNav('home');
  $('#main-content').innerHTML = `
    <div class="slider">
      ${sliderImages.map((img, i) => `<img src="${img}" class="slide-img${i===0?' active':''}" alt="slide${i+1}">`).join('')}
      <button class="slider-btn left">&#8592;</button>
      <button class="slider-btn right">&#8594;</button>
    </div>
    <h2 style="text-align:center;margin-top:2rem;">Popular Foods</h2>
    <div id="product-list"></div>
  `;
  renderProducts(products.slice(0, 10), 'product-list');
  setupAddToCart(products.slice(0, 10));
  // Slider logic
  let idx = 0, slides = $$('.slide-img');
  function showSlide(i) {
    slides.forEach((img, j) => img.classList.toggle('active', j === i));
    showSliderPopup(sliderMsgs[i]);
  }
  $('.slider-btn.left').onclick = () => { idx = (idx - 1 + slides.length) % slides.length; showSlide(idx); };
  $('.slider-btn.right').onclick = () => { idx = (idx + 1) % slides.length; showSlide(idx); };
  setInterval(() => { idx = (idx + 1) % slides.length; showSlide(idx); }, 4000);
  showSliderPopup(sliderMsgs[0]);
}
function renderMenuPage(products) {
  setActiveNav('menu');
  $('#main-content').innerHTML = `<h2 style="text-align:center;margin-top:2rem;">Menu</h2><div id="menu-list"></div>`;
  renderProducts(products, 'menu-list');
  setupAddToCart(products);
}
function renderCartPage() {
  setActiveNav('cart');
  $('#main-content').innerHTML = `
    <h2 style="text-align:center;margin-top:2rem;">Your Cart</h2>
    <div class="cart-page" id="cart-page"></div>
  `;
  const cartPage = $('#cart-page');
  if (!cart.length) {
    cartPage.innerHTML = `<div class="empty-cart">Your cart is empty.</div>`;
    return;
  }
  cartPage.innerHTML = cart.map(item => `
    <div class="cart-item">
      <img src="${item.img}" alt="${item.title}">
      <div class="cart-item-title">${item.title} <br><small>Qty: ${item.qty}</small></div>
      <div class="cart-item-price">₹${item.price * item.qty}</div>
      <button class="cart-remove" data-id="${item.id}">Remove</button>
    </div>
  `).join('') +
  `<hr>
    <div style="text-align:right;font-weight:bold;">Total: ₹${cart.reduce((a,b)=>a+b.price*b.qty,0)}</div>
    <div style="text-align:right;margin-top:1.5rem;">
      <button id="place-order-btn" class="place-order-btn">Place Order</button>
    </div>
  `;
  $$('.cart-remove').forEach(btn => btn.onclick = () => removeFromCart(btn.dataset.id));
  // Place order button handler
  const placeOrderBtn = $('#place-order-btn');
  if (placeOrderBtn) {
    placeOrderBtn.onclick = () => {
      showPopup('Order placed successfully! 🎉');
      cart = [];
      saveCart();
      renderCartPage();
    };
  }
}
function renderOffersPage() {
  setActiveNav('offers');
  $('#main-content').innerHTML = `
    <div class="offers-page">
      <h2>Today's Offers</h2>
      <ul class="offers-list">
        <li>🔥 20% OFF on all Pizzas! Use code <b>PIZZA20</b></li>
        <li>🍔 Buy 1 Get 1 Free on Burgers every Friday!</li>
        <li>🍝 Free Garlic Bread with Pasta orders above ₹400</li>
        <li>🍨 10% Cashback on Desserts</li>
      </ul>
    </div>
  `;
}
function renderAboutPage() {
  setActiveNav('about');
  $('#main-content').innerHTML = `
    <div class="about-page">
      <h2>About Us</h2>
      <p>Welcome to <b>FoodEcom</b>! We deliver delicious food to your doorstep, fast and fresh. Our menu features a wide variety of cuisines, and we pride ourselves on quality and service. Try us today!</p>
      <p>Contact us for franchise and partnership opportunities.</p>
    </div>
  `;
}
function renderProfilePage() {
  setActiveNav('profile');
  $('#main-content').innerHTML = `
    <div class="profile-page">
      <h2>Your Profile</h2>
      <img src="Profile.jpg" alt="Profile" style="width:100px;height:100px;border-radius:50%;margin-bottom:1rem;object-fit:cover;">
      <p><b>Name:</b> Rachit Rahaman</p>
      <p><b>Email:</b> rachitrahaman0@gmail.com</p>
      <p><b>Phone:</b> +91-9007362446</p>
      <p><b>Address:</b> Shyamnagar,Paltapara,West Bengal, India</p>
      <p><b>Member Since:</b> Jan 2024</p>
      <button style="background:#ff7043;color:#fff;border:none;padding:0.6rem 1.2rem;border-radius:8px;cursor:pointer;" ">Edit Profile</button>
    </div>
  `;
}
function renderOrdersPage() {
  setActiveNav('orders');
  const orders = JSON.parse(localStorage.getItem('orders') || '[]');
  if (!orders.length) {
    $('#main-content').innerHTML = `
      <div class="orders-page">
        <h2>Your Orders</h2>
        <p>No orders yet. Start ordering your favorite food!</p>
      </div>
    `;
    return;
  }
  const lastOrder = orders[orders.length - 1];
  $('#main-content').innerHTML = `
    <div class="orders-page">
      <h2>Your Latest Order</h2>
      <div><b>Date:</b> ${lastOrder.date}</div>
      <div style="margin:1rem 0;">
        ${lastOrder.items.map(item => `
          <div style="display:flex;align-items:center;gap:1rem;margin-bottom:0.5rem;">
            <img src="${item.img}" alt="${item.title}" style="width:50px;height:50px;object-fit:cover;border-radius:6px;">
            <div>${item.title} <small>x${item.qty}</small></div>
            <div style="margin-left:auto;">₹${item.price * item.qty}</div>
          </div>
        `).join('')}
      </div>
      <hr>
      <div style="text-align:right;">
        <div>Subtotal: ₹${lastOrder.subtotal}</div>
        <div>GST (5%): ₹${lastOrder.gst}</div>
        <div style="font-weight:bold;">Total: ₹${lastOrder.total}</div>
      </div>
    </div>
  `;
}
function renderHelpPage() {
  setActiveNav('help');
  $('#main-content').innerHTML = `
    <div class="about-page">
      <h2>Help & Support</h2>
      <p>Need assistance? We're here to help you 24/7!</p>
      <ul>
        <li><b>Customer Care:</b> 1800-FOOD-HELP</li>
        <li><b>Email:</b> <a href="mailto:support@foodecom.com">support@foodecom.com</a></li>
        <li><b>Live Chat:</b> <button style="background:#ff7043;color:#fff;border:none;padding:0.4rem 1rem;border-radius:8px;cursor:pointer;">Start Chat</button></li>
      </ul>
      <h3>Common Issues</h3>
      <ul>
        <li>Order not delivered? <a href="#orders">Check your orders</a></li>
        <li>Payment failed? Try another payment method or contact support.</li>
        <li>Want to cancel? Go to <a href="#orders">Orders</a> and click Cancel.</li>
      </ul>
    </div>
  `;
}
function renderFAQPage() {
  setActiveNav('faq');
  $('#main-content').innerHTML = `
    <div class="about-page">
      <h2>Frequently Asked Questions</h2>
      <p><b>Q:</b> How do I order?<br><b>A:</b> Browse the menu, add items to cart, and checkout!</p>
      <p><b>Q:</b> What are the payment options?<br><b>A:</b> We accept UPI, cards, and cash on delivery.</p>
    </div>
  `;
}
function renderFeedbackPage() {
  setActiveNav('feedback');
  $('#main-content').innerHTML = `
    <div class="about-page">
      <h2>Feedback</h2>
      <form id="feedback-form">
        <label for="rating"><b>Rate your experience:</b></label><br>
        <span id="stars">
          <span style="font-size:1.5rem;cursor:pointer;" data-star="1">&#9733;</span>
          <span style="font-size:1.5rem;cursor:pointer;" data-star="2">&#9733;</span>
          <span style="font-size:1.5rem;cursor:pointer;" data-star="3">&#9733;</span>
          <span style="font-size:1.5rem;cursor:pointer;" data-star="4">&#9733;</span>
          <span style="font-size:1.5rem;cursor:pointer;" data-star="5">&#9733;</span>
        </span>
        <input type="hidden" id="star-value" name="rating" value="5">
        <br><br>
        <textarea placeholder="Your feedback..." rows="4" required></textarea>
        <button type="submit">Submit</button>
      </form>
    </div>
  `;
  $$('#stars span').forEach(star => {
    star.onclick = () => {
      $('#star-value').value = star.dataset.star;
      $$('#stars span').forEach(s => s.style.color = (+s.dataset.star <= +star.dataset.star) ? '#ff7043' : '#ccc');
    };
  });
  $$('#stars span').forEach(s => s.style.color = '#ff7043');
  $('#feedback-form').onsubmit = e => {
    e.preventDefault();
    showPopup('Thank you for your feedback!');
    e.target.reset();
    $$('#stars span').forEach(s => s.style.color = '#ff7043');
  };
}
function renderContactPage() {
  setActiveNav('contact');
  $('#main-content').innerHTML = `
    <h2 style="text-align:center;margin-top:2rem;">Contact Us</h2>
    <form class="contact-page" id="contact-form">
      <input type="text" placeholder="Your Name" required>
      <input type="email" placeholder="Your Email" required>
      <textarea placeholder="Your Message" rows="4" required></textarea>
      <button type="submit" >Send</button>
    </form>
  `;
  $('#contact-form').onsubmit = e => {
    e.preventDefault();
    showPopup('Thank you for contacting us!');
    e.target.reset();
  };
}

// --- Routing ---
function router(products) {
  const hash = location.hash.replace('#','') || 'home';
  if (hash === 'home') renderHomePage(products);
  else if (hash === 'menu') renderMenuPage(products);
  else if (hash === 'offers') renderOffersPage();
  else if (hash === 'about') renderAboutPage();
  else if (hash === 'profile') renderProfilePage();
  else if (hash === 'orders') renderOrdersPage();
  else if (hash === 'help') renderHelpPage();
  else if (hash === 'faq') renderFAQPage();
  else if (hash === 'feedback') renderFeedbackPage();
  else if (hash === 'cart') renderCartPage();
  else if (hash === 'contact') renderContactPage();
  else renderHomePage(products);
}
$('#cart').onclick = () => { location.hash = '#cart'; };

// --- Init ---
(async () => {
  $('#main-content').innerHTML = `<div style="text-align:center;padding:3rem;font-size:1.5rem;color:#ff7043;">Loading menu...</div>`;
  const products = await fetchProducts();
  window.products = products;
  window.onhashchange = () => router(products);
  router(products);
  updateCartCount();
})();
document.addEventListener('DOMContentLoaded', () => {
  const btn = document.getElementById('dark-mode-toggle');
  if (!btn) return;
  // Load preference
  if (localStorage.getItem('darkMode') === 'true') {
    document.body.classList.add('dark-mode');
    btn.textContent = '☀️ Light Mode';
  }
  btn.onclick = () => {
    document.body.classList.toggle('dark-mode');
    const isDark = document.body.classList.contains('dark-mode');
    btn.textContent = isDark ? '☀️ Light Mode' : '🌙 Dark Mode';
    localStorage.setItem('darkMode', isDark);
  };
});
// Navbar toggle for mobile
document.addEventListener("DOMContentLoaded", () => {
  const toggle = document.querySelector(".menu-toggle");
  const navLinks = document.querySelector(".navbar-links");

  if (toggle && navLinks) {
    toggle.addEventListener("click", () => {
      navLinks.classList.toggle("show");
    });
  }
});
