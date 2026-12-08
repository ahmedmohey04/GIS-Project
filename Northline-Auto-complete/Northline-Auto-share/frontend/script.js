/*
  Northline Auto demo and API-ready frontend.
  Edit sampleCars for demo content, or set apiBaseUrl in config.js
  to load a JSON array from GET {apiBaseUrl}/cars.
  Sample prices are EGP equivalents of the earlier USD demo prices, converted
  at EGP 55.332570 per USD on 3 November 2026 and rounded to EGP 1,000.
*/
const defaultConfig = { locale: 'en-EG', currency: 'EGP', apiBaseUrl: '' };
const config = { ...defaultConfig, ...(window.NORTHLINE_CONFIG || {}) };
const fallbackImage = 'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=1000&q=82';

const sampleCars = [
{"id": "porsche-911-burgundy", "make": "Porsche", "model": "911 Carrera", "year": 2023, "price": 8500000, "mileage": "12,000 km", "body": "Coupe", "fuel": "Gasoline", "transmission": "Automatic", "tag": "Sample listing", "color": "Burgundy", "image": "https://cdn.dealrimages.com/2R/CQ/6M/TDAWU5IQRLYKDI.jpg?h=1000", "alt": "Representative photo of a deep red Porsche 911 Carrera", "description": "Burgundy Porsche 911 Carrera. Representative photo, not the actual vehicle. Sample listing: price, year and mileage are illustrative; confirm the vehicle details with the store."},
{"id": "range-rover-sport", "make": "Land Rover", "model": "Range Rover Sport", "year": 2023, "price": 7200000, "mileage": "18,000 km", "body": "SUV", "fuel": "Gasoline", "transmission": "Automatic", "tag": "Sample listing", "color": "Santorini black", "image": "https://vehicle-images.carscommerce.inc/stock-images/chrome/c9c133d7dad0cbd19507897e60494902.png", "alt": "Representative photo of a black Range Rover Sport", "description": "Range Rover Sport in black. Representative photo, not the actual vehicle. Sample listing: price, year and mileage are illustrative; confirm the vehicle details with the store."},
  {
    id: 'rav4-hybrid', make: 'Toyota', model: 'RAV4 Hybrid XLE', year: 2022, price: 1765000,
    mileage: '28,400 mi', body: 'SUV', fuel: 'Hybrid', transmission: 'Automatic', tag: 'Just arrived',
    color: 'Pearl white', image: 'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=1000&q=82',
    alt: 'White SUV parked outdoors',
    description: 'A practical, comfortable hybrid with plenty of room for the everyday and the occasional detour. Clean, confident, and ready for its next chapter.'
  },
  {
    id: 'bmw-330i', make: 'BMW', model: '330i Sport', year: 2021, price: 1599000,
    mileage: '31,200 mi', body: 'Sedan', fuel: 'Gasoline', transmission: 'Automatic', tag: 'A favorite',
    color: 'Deep blue', image: 'https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=1000&q=82',
    alt: 'Blue luxury sedan on the road',
    description: 'A sharp-looking sedan that makes the weekday commute feel like a weekend drive. Nicely equipped, well cared for, and a pleasure behind the wheel.'
  },
  {
    id: 'ford-bronco', make: 'Ford', model: 'Bronco Big Bend', year: 2022, price: 1931000,
    mileage: '24,800 mi', body: 'SUV', fuel: 'Gasoline', transmission: 'Automatic', tag: 'Adventure ready',
    color: 'Forest green', image: 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=1000&q=82',
    alt: 'Green four-wheel-drive SUV in the countryside',
    description: 'Built for the scenic route. This capable SUV has the room and spirit for a spontaneous weekend away, with a comfortable ride back home.'
  },
  {
    id: 'tesla-model-3', make: 'Tesla', model: 'Model 3 Long Range', year: 2022, price: 1820000,
    mileage: '22,650 mi', body: 'Sedan', fuel: 'Electric', transmission: 'Automatic', tag: 'Easy electric',
    color: 'Silver', image: 'https://images.unsplash.com/photo-1560958089-b8a1929cea89?auto=format&fit=crop&w=1000&q=82',
    alt: 'Modern electric sedan in a bright setting',
    description: 'A smooth, quiet electric drive with a clean, modern cabin. A smart pick for anyone ready to make the switch without overcomplicating things.'
  },
  {
    id: 'honda-civic', make: 'Honda', model: 'Civic Hatchback EX-L', year: 2023, price: 1433000,
    mileage: '16,900 mi', body: 'Hatchback', fuel: 'Gasoline', transmission: 'Automatic', tag: 'Low miles',
    color: 'Sonic gray', image: 'https://images.unsplash.com/photo-1502877338535-766e1452684a?auto=format&fit=crop&w=1000&q=82',
    alt: 'Gray hatchback parked on a city street',
    description: 'Dependable, easy to park, and surprisingly roomy. This low-mileage hatchback is the kind of car that quietly makes every day simpler.'
  },
  {
    id: 'volvo-xc60', make: 'Volvo', model: 'XC60 Momentum', year: 2021, price: 1876000,
    mileage: '34,100 mi', body: 'SUV', fuel: 'Gasoline', transmission: 'Automatic', tag: 'Comfy miles',
    color: 'Midnight blue', image: 'https://images.unsplash.com/photo-1511919884226-fd3cad34687c?auto=format&fit=crop&w=1000&q=82',
    alt: 'Dark SUV on a quiet road',
    description: 'Understated comfort with room for family, friends, and all the bags. A thoughtful, easygoing SUV for long weekends and daily errands alike.'
  }
];

let cars = [...sampleCars];
let backendConnected = false;
const carGrid = document.querySelector('#car-grid');
const searchInput = document.querySelector('#search-input');
const bodyFilter = document.querySelector('#body-filter');
const priceFilter = document.querySelector('#price-filter');
const sortFilter = document.querySelector('#sort-filter');
const resultsCount = document.querySelector('#results-count');
const emptyState = document.querySelector('#empty-state');
const inventoryNote = document.querySelector('#inventory-note');
const favoritesToggle = document.querySelector('#favorites-toggle');
const savedCount = document.querySelector('#saved-count');
const carDialog = document.querySelector('#car-dialog');
const dialogContent = document.querySelector('#dialog-content');
const dialogClose = document.querySelector('#dialog-close');
const cartDialog = document.querySelector('#cart-dialog');
const cartToggle = document.querySelector('#cart-toggle');
const cartCount = document.querySelector('#cart-count');
const cartItemsList = document.querySelector('#cart-items');
const cartEmpty = document.querySelector('#cart-empty');
const cartTotalRow = document.querySelector('#cart-total-row');
const cartTotal = document.querySelector('#cart-total');
const cartMain = document.querySelector('#cart-main');
const cartSuccess = document.querySelector('#cart-success');
const cartSuccessText = document.querySelector('#cart-success-text');
const checkoutForm = document.querySelector('#checkout-form');
const checkoutError = document.querySelector('#checkout-error');
const checkoutSubmit = document.querySelector('#checkout-submit');
const menuToggle = document.querySelector('.menu-toggle');
const mainNav = document.querySelector('#main-nav');
const currency = new Intl.NumberFormat(config.locale, {
  style: 'currency', currency: config.currency, maximumFractionDigits: 0
});

function escapeHTML(value) {
  return String(value ?? '').replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[character]);
}

function safeImageURL(value) {
  const image = String(value ?? '');
  if (/^https?:\/\//i.test(image) || (image.startsWith('/') && !image.startsWith('//'))) {
    return escapeHTML(image);
  }
  return fallbackImage;
}

function normalizeCar(car) {
  if (!car || car.id === undefined || !car.make || !car.model || !Number.isFinite(Number(car.price))) return null;
  const make = String(car.make);
  const model = String(car.model);
  return {
    id: String(car.id), make, model,
    year: Number(car.year) || '', price: Number(car.price),
    mileage: String(car.mileage ?? 'Ask for mileage'),
    body: String(car.body ?? 'Other'), fuel: String(car.fuel ?? '—'),
    transmission: String(car.transmission ?? '—'), tag: String(car.tag ?? 'Available'),
    color: String(car.color ?? '—'), image: String(car.image ?? ''),
    alt: String(car.alt ?? `${make} ${model}`), description: String(car.description ?? '')
  };
}

function readSavedCars() {
  try {
    const saved = JSON.parse(localStorage.getItem('northline-saved-cars') || '[]');
    return new Set(Array.isArray(saved) ? saved.map(String) : []);
  } catch (error) {
    return new Set();
  }
}

const savedCars = readSavedCars();

function readCart() {
  try {
    const saved = JSON.parse(localStorage.getItem('northline-cart') || '[]');
    return new Set(Array.isArray(saved) ? saved.map(String) : []);
  } catch (error) {
    return new Set();
  }
}

const cartIds = readCart();

function saveCart() {
  try {
    localStorage.setItem('northline-cart', JSON.stringify([...cartIds]));
  } catch (error) {
    // The cart still works for this visit without local storage.
  }
}

function getApiBase() {
  return String(config.apiBaseUrl || '').trim().replace(/\/+$/, '');
}

function getCartCars() {
  return [...cartIds].map(id => cars.find(car => car.id === id)).filter(Boolean);
}

function updateCartCount() {
  const count = cartIds.size;
  cartCount.textContent = count;
  cartToggle.setAttribute('aria-label', `Open cart, ${count} ${count === 1 ? 'car' : 'cars'}`);
}

function saveFavorites() {
  try {
    localStorage.setItem('northline-saved-cars', JSON.stringify([...savedCars]));
  } catch (error) {
    // Browsing still works when local storage is unavailable.
  }
}

function updateSavedCount() {
  savedCount.textContent = savedCars.size;
  savedCount.setAttribute('aria-label', `${savedCars.size} saved ${savedCars.size === 1 ? 'car' : 'cars'}`);
}

function setBodyOptions() {
  const selected = bodyFilter.value;
  bodyFilter.querySelectorAll('option:not([value="all"])').forEach(option => option.remove());
  [...new Set(cars.map(car => car.body))].sort().forEach(body => {
    const option = document.createElement('option');
    option.value = body;
    option.textContent = body;
    bodyFilter.append(option);
  });
  bodyFilter.value = [...bodyFilter.options].some(option => option.value === selected) ? selected : 'all';
}

function getVisibleCars() {
  const query = searchInput.value.trim().toLowerCase();
  const body = bodyFilter.value;
  const maxPrice = priceFilter.value === 'all' ? Infinity : Number(priceFilter.value);
  const favoritesOnly = favoritesToggle.getAttribute('aria-pressed') === 'true';
  const visible = cars.filter(car => {
    const searchable = `${car.make} ${car.model} ${car.body} ${car.fuel} ${car.year}`.toLowerCase();
    return (!query || searchable.includes(query)) &&
      (body === 'all' || car.body === body) &&
      car.price <= maxPrice &&
      (!favoritesOnly || savedCars.has(car.id));
  });
  const sort = sortFilter.value;
  if (sort === 'price-low') visible.sort((a, b) => a.price - b.price);
  if (sort === 'price-high') visible.sort((a, b) => b.price - a.price);
  if (sort === 'year-new') visible.sort((a, b) => b.year - a.year || a.price - b.price);
  return visible;
}

function carCard(car) {
  const saved = savedCars.has(car.id);
  const inCart = cartIds.has(car.id);
  const id = escapeHTML(car.id);
  const title = `${car.year} ${car.make} ${car.model}`;
  return `
    <article class="car-card">
      <div class="car-photo">
        <img src="${safeImageURL(car.image)}" alt="${escapeHTML(car.alt)}" loading="lazy" decoding="async">
        <span class="car-tag">${escapeHTML(car.tag)}</span>
        <button class="favorite-button" type="button" data-favorite="${id}" aria-label="${saved ? 'Remove' : 'Save'} ${escapeHTML(title)}" aria-pressed="${saved}">${saved ? '♥' : '♡'}</button>
      </div>
      <div class="car-info">
        <div class="car-meta"><span>${escapeHTML(car.year)}</span><span>${escapeHTML(car.make)}</span><span>${escapeHTML(car.body)}</span></div>
        <h3>${escapeHTML(car.model)}</h3>
        <div class="car-specs"><span>${escapeHTML(car.mileage)}</span><span>${escapeHTML(car.fuel)}</span><span>${escapeHTML(car.transmission)}</span></div>
        <div class="car-bottom">
          <div><span class="price-label">Listed price · EGP</span><span class="car-price">${currency.format(car.price)}</span></div>
          <div class="car-actions">
            <button class="cart-add" type="button" data-cart-add="${id}" aria-pressed="${inCart}" aria-label="${inCart ? 'Remove' : 'Add'} ${escapeHTML(title)} ${inCart ? 'from' : 'to'} cart">${inCart ? 'In cart ✓' : 'Add to cart'}</button>
            <button class="detail-button" type="button" data-details="${id}" aria-label="View details for ${escapeHTML(title)}">See details ↗</button>
          </div>
        </div>
      </div>
    </article>`;
}

function renderCars() {
  const visibleCars = getVisibleCars();
  carGrid.innerHTML = visibleCars.map(carCard).join('');
  const shown = visibleCars.length;
  resultsCount.innerHTML = `<strong>${shown}</strong> ${shown === 1 ? 'car' : 'cars'} to take a look at`;
  emptyState.hidden = shown > 0;
  carGrid.hidden = shown === 0;
  updateSavedCount();
  updateCartCount();
}

function toggleFavorite(id) {
  if (savedCars.has(id)) savedCars.delete(id);
  else savedCars.add(id);
  saveFavorites();
  renderCars();
}

function showDetails(id) {
  const car = cars.find(item => item.id === id);
  if (!car) return;
  const title = `${car.year} ${car.make} ${car.model}`;
  const demoNote = backendConnected
    ? 'Confirm availability and final price with the dealership.'
    : 'Sample listing and converted EGP price; replace with verified local details.';
  dialogContent.innerHTML = `
    <div class="dialog-photo"><img src="${safeImageURL(car.image)}" alt="${escapeHTML(car.alt)}"></div>
    <div class="dialog-details">
      <p class="eyebrow"><span class="eyebrow-dot"></span> ${escapeHTML(car.tag)}</p>
      <h2 id="dialog-title">${escapeHTML(title)}</h2>
      <p class="dialog-price">${currency.format(car.price)} <small>Egyptian pounds</small></p>
      <div class="dialog-specs">
        <span>Mileage<strong>${escapeHTML(car.mileage)}</strong></span>
        <span>Body style<strong>${escapeHTML(car.body)}</strong></span>
        <span>Fuel<strong>${escapeHTML(car.fuel)}</strong></span>
        <span>Transmission<strong>${escapeHTML(car.transmission)}</strong></span>
        <span>Color<strong>${escapeHTML(car.color)}</strong></span>
        <span>Model year<strong>${escapeHTML(car.year)}</strong></span>
      </div>
      <p class="dialog-copy">${escapeHTML(car.description)}</p>
      <div class="dialog-actions">
        <button class="button button-dark" type="button" data-cart-add="${escapeHTML(car.id)}">${cartButtonLabel(car.id)}</button>
        <a class="text-link" href="#inventory" data-close-dialog>Back to browsing <span aria-hidden="true">↗</span></a>
      </div>
      <p class="dialog-demo-note">${demoNote}</p>
    </div>`;
  carDialog.showModal();
  document.body.classList.add('dialog-open');
}

function cartButtonLabel(id) {
  return cartIds.has(id) ? 'Remove from cart <span aria-hidden="true">✓</span>' : 'Add to cart <span aria-hidden="true">+</span>';
}

function toggleCart(id) {
  if (cartIds.has(id)) cartIds.delete(id);
  else cartIds.add(id);
  saveCart();
  renderCars();
  dialogContent.querySelectorAll('[data-cart-add]').forEach(button => {
    button.innerHTML = cartButtonLabel(button.dataset.cartAdd);
  });
  if (cartDialog.open) renderCart();
}

function showCheckoutError(message) {
  checkoutError.textContent = message;
  checkoutError.hidden = !message;
}

function renderCart() {
  const items = getCartCars();
  cartItemsList.innerHTML = items.map(car => `
    <li class="cart-item">
      <img src="${safeImageURL(car.image)}" alt="${escapeHTML(car.alt)}">
      <div><strong>${escapeHTML(`${car.year} ${car.make} ${car.model}`)}</strong><small>${currency.format(car.price)}</small></div>
      <button class="cart-remove" type="button" data-cart-remove="${escapeHTML(car.id)}">Remove</button>
    </li>`).join('');
  const hasItems = items.length > 0;
  cartEmpty.hidden = hasItems;
  cartTotalRow.hidden = !hasItems;
  checkoutForm.hidden = !hasItems;
  cartTotal.textContent = currency.format(items.reduce((sum, car) => sum + car.price, 0));
}

function openCart() {
  cartMain.hidden = false;
  cartSuccess.hidden = true;
  showCheckoutError('');
  renderCart();
  if (!cartDialog.open) cartDialog.showModal();
  document.body.classList.add('dialog-open');
}

function formatDeliveryEstimate(estimate) {
  if (!estimate) return 'Delivery time will be confirmed by our team.';
  if (estimate.overdue) return 'The estimated delivery window has passed. Please contact the store for an updated time.';
  const format = new Intl.DateTimeFormat(config.locale, {month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit'});
  return 'Estimated delivery: ' + format.format(new Date(estimate.earliest)) + ' – ' + format.format(new Date(estimate.latest)) + '. Approximate, including preparation; excludes live traffic and staff availability.';
}

function errorMessageFrom(body) {
  if (body && typeof body === 'object') {
    const messages = Object.values(body).flat().filter(item => typeof item === 'string');
    if (messages.length) return messages.join(' ');
  }
  return 'We could not place your order. Please try again.';
}

async function submitOrder(event) {
  event.preventDefault();
  showCheckoutError('');
  const items = getCartCars();
  if (!items.length) return showCheckoutError('Your cart is empty.');
  if (!backendConnected) await loadBackendInventory();
  if (!backendConnected) return showCheckoutError('Could not connect to Django. Start the backend and open http://127.0.0.1:8000/ to place your order.');
  const form = new FormData(checkoutForm);
  const payload = {
    customer_name: String(form.get('customer_name') || '').trim(),
    phone: String(form.get('phone') || '').trim(),
    email: String(form.get('email') || '').trim(),
    notes: String(form.get('notes') || '').trim(),
    items: items.map(car => car.id)
  };
  payload.delivery_address = String(form.get('delivery_address') || '').trim();
  const lat = String(form.get('delivery_latitude') || '').trim();
  const lng = String(form.get('delivery_longitude') || '').trim();
  if (Boolean(lat) !== Boolean(lng)) return showCheckoutError('Enter both latitude and longitude.');
  if (lat) {
    payload.delivery_latitude = Number(lat);
    payload.delivery_longitude = Number(lng);
    if (!Number.isFinite(payload.delivery_latitude) || Math.abs(payload.delivery_latitude) > 90 || !Number.isFinite(payload.delivery_longitude) || Math.abs(payload.delivery_longitude) > 180) return showCheckoutError('Enter valid delivery coordinates.');
  }
  if (!payload.customer_name || !payload.phone) return showCheckoutError('Please enter your name and phone number.');
  checkoutSubmit.disabled = true;
  const label = checkoutSubmit.innerHTML;
  checkoutSubmit.textContent = 'Sending…';
  try {
    const response = await fetch(`${getApiBase()}/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(payload)
    });
    const body = await response.json().catch(() => null);
    if (!response.ok) {
      showCheckoutError(response.status === 429 ? 'Too many orders from this connection. Please try again later.' : errorMessageFrom(body));
      return;
    }
    cartIds.clear();
    saveCart();
    renderCars();
    checkoutForm.reset();
    document.querySelector('#clear-location').click();
    document.querySelector('#order-tracking-confirmation').textContent = 'Your private tracking code: ' + body.tracking_code;
    document.querySelector('#tracking-code').value = body.tracking_code;
    document.querySelector('#cart-success a[href^="#tracking"]').href = '#tracking?code=' + encodeURIComponent(body.tracking_code);
    cartSuccessText.textContent = `Your order number is ${body.order_number} (${currency.format(body.total)}). Our team will call you on ${payload.phone} to confirm availability and arrange payment.`;
    cartSuccessText.textContent += ' ' + formatDeliveryEstimate(body.delivery_estimate);
    cartMain.hidden = true;
    cartSuccess.hidden = false;
  } catch (error) {
    showCheckoutError('Could not reach the server. Check your connection and try again.');
    console.warn('Order failed:', error);
  } finally {
    checkoutSubmit.disabled = false;
    checkoutSubmit.innerHTML = label;
  }
}

async function loadBackendInventory() {
  const apiBaseUrl = getApiBase();
  if (!apiBaseUrl) return;
  try {
    const response = await fetch(`${apiBaseUrl}/cars`, { headers: { Accept: 'application/json' } });
    if (!response.ok) throw new Error(`Inventory API returned ${response.status}`);
    const payload = await response.json();
    if (!Array.isArray(payload)) throw new Error('Inventory API must return a JSON array');
    const loadedCars = payload.map(normalizeCar);
    if (loadedCars.some(car => car === null)) throw new Error('One or more API car records are missing an id, make, model, or numeric price');
    cars = loadedCars;
    [...savedCars].forEach(id => { if (!cars.some(car => car.id === id)) savedCars.delete(id); });
    [...cartIds].forEach(id => { if (!cars.some(car => car.id === id)) cartIds.delete(id); });
    saveFavorites();
    saveCart();
    setBodyOptions();
    renderCars();
    inventoryNote.dataset.mode = 'backend';
    inventoryNote.textContent = 'Live inventory loaded from the backend. Prices are shown in EGP.';
    backendConnected = true;
  } catch (error) {
    cars = [...sampleCars];
    setBodyOptions();
    renderCars();
    inventoryNote.textContent = 'Backend unavailable; showing the sample EGP inventory. Check config.js and backend CORS settings.';
    console.warn('Could not load Northline inventory:', error);
  }
}

setBodyOptions();
renderCars();
document.querySelector('#current-year').textContent = new Date().getFullYear();
loadBackendInventory();

[searchInput, bodyFilter, priceFilter, sortFilter].forEach(control => {
  control.addEventListener(control === searchInput ? 'input' : 'change', renderCars);
});
favoritesToggle.addEventListener('click', () => {
  const active = favoritesToggle.getAttribute('aria-pressed') !== 'true';
  favoritesToggle.setAttribute('aria-pressed', String(active));
  favoritesToggle.querySelector('span').textContent = active ? '♥' : '♡';
  renderCars();
});
carGrid.addEventListener('click', event => {
  const favoriteButton = event.target.closest('[data-favorite]');
  const detailsButton = event.target.closest('[data-details]');
  const cartButton = event.target.closest('[data-cart-add]');
  if (favoriteButton) toggleFavorite(favoriteButton.dataset.favorite);
  if (detailsButton) showDetails(detailsButton.dataset.details);
  if (cartButton) toggleCart(cartButton.dataset.cartAdd);
});
document.querySelector('#clear-filters').addEventListener('click', () => {
  searchInput.value = '';
  bodyFilter.value = 'all';
  priceFilter.value = 'all';
  sortFilter.value = 'featured';
  favoritesToggle.setAttribute('aria-pressed', 'false');
  favoritesToggle.querySelector('span').textContent = '♡';
  renderCars();
  searchInput.focus();
});
dialogClose.addEventListener('click', () => carDialog.close());
carDialog.addEventListener('click', event => {
  const cartButton = event.target.closest('[data-cart-add]');
  if (cartButton) toggleCart(cartButton.dataset.cartAdd);
  if (event.target === carDialog) carDialog.close();
  if (event.target.closest('[data-close-dialog]')) carDialog.close();
});
carDialog.addEventListener('close', () => document.body.classList.remove('dialog-open'));
cartToggle.addEventListener('click', openCart);
document.querySelector('#cart-close').addEventListener('click', () => cartDialog.close());
cartDialog.addEventListener('click', event => {
  if (event.target === cartDialog || event.target.closest('[data-close-cart]')) cartDialog.close();
  const removeButton = event.target.closest('[data-cart-remove]');
  if (removeButton) toggleCart(removeButton.dataset.cartRemove);
});
cartDialog.addEventListener('close', () => document.body.classList.remove('dialog-open'));
checkoutForm.addEventListener('submit', submitOrder);
menuToggle.addEventListener('click', () => {
  const open = menuToggle.getAttribute('aria-expanded') !== 'true';
  menuToggle.setAttribute('aria-expanded', String(open));
  menuToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  mainNav.classList.toggle('is-open', open);
});
mainNav.addEventListener('click', event => {
  if (event.target.closest('a')) {
    mainNav.classList.remove('is-open');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Open menu');
  }
});

const heroCarousel = document.querySelector('#hero-carousel');
const heroSlides = [...heroCarousel.querySelectorAll('[data-hero-slide]')];
const heroDots = [...heroCarousel.querySelectorAll('[data-hero-go]')];
const carouselToggle = document.querySelector('#hero-carousel-toggle');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let activeSlide = 0;
let carouselTimer = null;
let userPausedCarousel = reducedMotion.matches;
let pointerInsideCarousel = false;
let focusInsideCarousel = false;

function updateCarouselToggle() {
  carouselToggle.setAttribute('aria-pressed', String(userPausedCarousel));
  carouselToggle.setAttribute('aria-label', userPausedCarousel ? 'Resume photo slideshow' : 'Pause photo slideshow');
  carouselToggle.querySelector('span').textContent = userPausedCarousel ? '▶' : 'Ⅱ';
}

function stopCarousel() {
  if (carouselTimer !== null) window.clearInterval(carouselTimer);
  carouselTimer = null;
}

function startCarousel() {
  stopCarousel();
  if (userPausedCarousel || pointerInsideCarousel || focusInsideCarousel || document.hidden || heroSlides.length < 2) return;
  carouselTimer = window.setInterval(() => showSlide(activeSlide + 1), 6500);
}

function showSlide(index) {
  activeSlide = (index + heroSlides.length) % heroSlides.length;
  heroSlides.forEach((slide, i) => {
    const active = i === activeSlide;
    slide.classList.toggle('is-active', active);
    slide.setAttribute('aria-hidden', String(!active));
  });
  heroDots.forEach((dot, i) => {
    const active = i === activeSlide;
    dot.classList.toggle('is-active', active);
    dot.setAttribute('aria-pressed', String(active));
  });
  startCarousel();
}

heroCarousel.addEventListener('click', event => {
  if (event.target.closest('[data-hero-prev]')) showSlide(activeSlide - 1);
  if (event.target.closest('[data-hero-next]')) showSlide(activeSlide + 1);
  const dot = event.target.closest('[data-hero-go]');
  if (dot) showSlide(Number(dot.dataset.heroGo));
});
carouselToggle.addEventListener('click', () => {
  userPausedCarousel = !userPausedCarousel;
  updateCarouselToggle();
  if (userPausedCarousel) stopCarousel();
  else startCarousel();
});
heroCarousel.addEventListener('mouseenter', () => { pointerInsideCarousel = true; stopCarousel(); });
heroCarousel.addEventListener('mouseleave', () => { pointerInsideCarousel = false; startCarousel(); });
heroCarousel.addEventListener('focusin', () => { focusInsideCarousel = true; stopCarousel(); });
heroCarousel.addEventListener('focusout', event => {
  if (!heroCarousel.contains(event.relatedTarget)) {
    focusInsideCarousel = false;
    startCarousel();
  }
});
document.addEventListener('visibilitychange', () => document.hidden ? stopCarousel() : startCarousel());
updateCarouselToggle();
showSlide(0);
