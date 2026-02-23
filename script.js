const PRODUCTS = [
  { id: 1, name: 'Cricket Bat', category: 'Cricket', price: 2499 },
  { id: 2, name: 'Football Match Ball', category: 'Football', price: 1299 },
  { id: 3, name: 'Badminton Racket', category: 'Badminton', price: 1599 },
  { id: 4, name: 'Hockey Stick', category: 'Hockey', price: 1899 },
  { id: 5, name: 'Carrom Board Set', category: 'Carrom', price: 2199 }
];

const storageKey = 'sportsShopCart';

function getCart() {
  try {
    return JSON.parse(localStorage.getItem(storageKey)) || [];
  } catch {
    return [];
  }
}

function saveCart(cart) {
  localStorage.setItem(storageKey, JSON.stringify(cart));
}

function cartTotal(cart) {
  return cart.reduce((sum, item) => sum + item.price * item.qty, 0);
}

function renderProducts() {
  const productGrid = document.getElementById('product-grid');
  if (!productGrid) return;

  productGrid.innerHTML = PRODUCTS.map((p) => `
    <article class="card">
      <h3>${p.name}</h3>
      <p>${p.category}</p>
      <p class="price">₹${p.price}</p>
      <button class="btn btn-primary add-btn" data-id="${p.id}" type="button">Add to Cart</button>
    </article>
  `).join('');

  productGrid.querySelectorAll('.add-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = Number(btn.dataset.id);
      const product = PRODUCTS.find((p) => p.id === id);
      if (!product) return;

      const cart = getCart();
      const exists = cart.find((item) => item.id === id);
      if (exists) {
        exists.qty += 1;
      } else {
        cart.push({ ...product, qty: 1 });
      }

      saveCart(cart);
      renderCart();
    });
  });
}

function renderCart() {
  const cartItems = document.getElementById('cart-items');
  const cartTotalEl = document.getElementById('cart-total');
  if (!cartItems || !cartTotalEl) return;

  const cart = getCart();
  if (!cart.length) {
    cartItems.innerHTML = '<p>Your cart is empty. Add products to continue.</p>';
    cartTotalEl.textContent = '₹0';
    return;
  }

  cartItems.innerHTML = cart.map((item) => `<p>${item.name} x ${item.qty} — ₹${item.price * item.qty}</p>`).join('');
  cartTotalEl.textContent = `₹${cartTotal(cart)}`;
}

function renderCheckout() {
  const itemsEl = document.getElementById('checkout-items');
  const totalEl = document.getElementById('checkout-total');
  if (!itemsEl || !totalEl) return;

  const cart = getCart();
  if (!cart.length) {
    itemsEl.innerHTML = '<p>No items in cart. Please add products from the store.</p>';
    totalEl.textContent = '₹0';
    return;
  }

  itemsEl.innerHTML = cart.map((item) => `<p>${item.name} x ${item.qty} — ₹${item.price * item.qty}</p>`).join('');
  totalEl.textContent = `₹${cartTotal(cart)}`;
}

function setupMenu() {
  const menuButton = document.querySelector('.menu-toggle');
  const navLinks = document.querySelector('.nav-links');
  if (menuButton && navLinks) {
    menuButton.addEventListener('click', () => navLinks.classList.toggle('open'));
  }
}

function setupClearCart() {
  const clearBtn = document.getElementById('clear-cart');
  if (!clearBtn) return;

  clearBtn.addEventListener('click', () => {
    saveCart([]);
    renderCart();
  });
}

function setupPayment() {
  const paymentForm = document.getElementById('payment-form');
  const paymentMessage = document.getElementById('payment-message');
  if (!paymentForm || !paymentMessage) return;

  paymentForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const cart = getCart();
    if (!cart.length) {
      paymentMessage.textContent = 'Your cart is empty. Please add products before payment.';
      return;
    }

    const formData = new FormData(paymentForm);
    const name = formData.get('fullName');
    const method = formData.get('paymentMethod');
    const amount = cartTotal(cart);
    const orderId = `CSH${Date.now().toString().slice(-6)}`;

    paymentMessage.textContent = `Thank you, ${name}. Payment of ₹${amount} via ${method} successful. Order ID: ${orderId}.`;
    saveCart([]);
    renderCheckout();
    paymentForm.reset();
  });
}

setupMenu();
renderProducts();
renderCart();
renderCheckout();
setupClearCart();
setupPayment();
