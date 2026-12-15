const image = (id, width = 720) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=80`;

const demoBusinesses = [
  {
    id: "momo-house", name: "Momo House", category: "Food & Drinks", tagline: "Little parcels of happiness",
    rating: "4.8", time: "20–30 min", phone: "+919876543210", upi: "momohouse@upi",
    image: image("photo-1563245339-ccf4e3b2b94c"), logo: "🥟",
    products: [
      { id: "steamed-momos", name: "Steamed Veg Momos", price: 100, image: image("photo-1563245339-ccf4e3b2b94c", 140), emoji: "🥟" },
      { id: "chilli-momos", name: "Chilli Paneer Momos", price: 140, emoji: "🌶️" },
      { id: "masala-chai", name: "Masala Chai", price: 35, emoji: "☕" }
    ]
  },
  {
    id: "arun-kirana", name: "Arun Kirana Store", category: "Grocery", tagline: "Everyday essentials, close by",
    rating: "4.7", time: "15–25 min", phone: "+919876543211", upi: "arunkirana@upi",
    image: image("photo-1604719312566-8912e9c8a213"), logo: "🛒",
    products: [
      { id: "alphonso-mangoes", name: "Fresh Mangoes (1 kg)", price: 120, emoji: "🥭" },
      { id: "farm-eggs", name: "Farm Eggs (6 pcs)", price: 60, emoji: "🥚" },
      { id: "milk", name: "Fresh Milk (1 L)", price: 58, emoji: "🥛" }
    ]
  },
  {
    id: "the-daily-bread", name: "The Daily Bread", category: "Food & Drinks", tagline: "Baked fresh every morning",
    rating: "4.9", time: "20–35 min", phone: "+919876543212", upi: "dailybread@upi",
    image: image("photo-1509440159596-0249088772ff"), logo: "🥐",
    products: [
      { id: "butter-croissant", name: "Butter Croissant", price: 85, emoji: "🥐" },
      { id: "sourdough", name: "Sourdough Loaf", price: 180, emoji: "🍞" },
      { id: "cinnamon-roll", name: "Cinnamon Roll", price: 95, emoji: "🍥" }
    ]
  },
  {
    id: "gulmohar-boutique", name: "Gulmohar Boutique", category: "Fashion", tagline: "Thoughtful finds, made local",
    rating: "4.6", time: "Pickup available", phone: "+919876543213", upi: "gulmohar@upi",
    image: image("photo-1483985988355-763728e1935b"), logo: "🧵",
    products: [
      { id: "cotton-dupatta", name: "Handloom Cotton Dupatta", price: 650, emoji: "🧣" },
      { id: "tote-bag", name: "Printed Tote Bag", price: 320, emoji: "👜" },
      { id: "silver-jhumka", name: "Silver Jhumka", price: 450, emoji: "✨" }
    ]
  },
  {
    id: "green-thumb", name: "Green Thumb Nursery", category: "Home & Living", tagline: "A little more green at home",
    rating: "4.8", time: "Pickup available", phone: "+919876543214", upi: "greenthumb@upi",
    image: image("photo-1416879595882-3373a0480b5b"), logo: "🪴",
    products: [
      { id: "money-plant", name: "Money Plant", price: 180, emoji: "🪴" },
      { id: "terracotta-pot", name: "Terracotta Planter", price: 140, emoji: "🏺" },
      { id: "seed-kit", name: "Kitchen Garden Seed Kit", price: 220, emoji: "🌱" }
    ]
  },
  {
    id: "sana-salon", name: "Sana's Beauty Studio", category: "Services", tagline: "A little time just for you",
    rating: "4.7", time: "Book a slot", phone: "+919876543215", upi: "sana.beauty@upi",
    image: image("photo-1560066984-138dadb4c035"), logo: "✂️",
    products: [
      { id: "haircut", name: "Haircut & Styling", price: 350, emoji: "💇‍♀️" },
      { id: "manicure", name: "Classic Manicure", price: 280, emoji: "💅" },
      { id: "facial", name: "Express Facial", price: 550, emoji: "🧖‍♀️" }
    ]
  }
];

const categories = ["All", "Food & Drinks", "Grocery", "Fashion", "Services", "Home & Living"];
const STORAGE_KEY = "bazaaro.businesses.v1";
const CART_KEY = "bazaaro.cart.v1";
let businesses = readStorage(STORAGE_KEY, demoBusinesses);
let cart = readStorage(CART_KEY, []);
let activeCategory = "All";
let searchTerm = "";
let toastTimer;

const byId = (id) => document.getElementById(id);
const escapeHTML = (value) => String(value).replace(/[&<>"']/g, (char) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
})[char]);
const money = (amount) => `₹${Number(amount).toLocaleString("en-IN")}`;

function readStorage(key, fallback) {
  try {
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : fallback;
  } catch {
    return fallback;
  }
}

function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(businesses));
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  } catch {
    showToast("Couldn't save changes in this browser. Check available storage.");
  }
}

function safeImage(url, fallbackEmoji) {
  if (!url) return `<span aria-hidden="true">${escapeHTML(fallbackEmoji || "🏪")}</span>`;
  return `<img src="${escapeHTML(url)}" alt="" loading="lazy" onerror="this.remove();this.parentElement.textContent='${escapeHTML(fallbackEmoji || "🏪")}'">`;
}

function filteredBusinesses() {
  const query = searchTerm.trim().toLocaleLowerCase();
  return businesses.filter((business) => {
    const categoryMatches = activeCategory === "All" || business.category === activeCategory;
    const queryMatches = !query || [business.name, business.category, business.tagline, ...business.products.map((product) => product.name)]
      .some((value) => value.toLocaleLowerCase().includes(query));
    return categoryMatches && queryMatches;
  });
}

function renderCategories() {
  byId("category-row").innerHTML = categories.map((category) =>
    `<button class="category-chip${category === activeCategory ? " active" : ""}" type="button" aria-pressed="${category === activeCategory}" data-category="${escapeHTML(category)}">${escapeHTML(category === "All" ? "✳  All" : category)}</button>`
  ).join("");
}

function renderFeatures() {
  const features = [
    { title: "Fresh food, made nearby", subtitle: "Your next favourite bite is close.", category: "Food & Drinks", icon: "🥟" },
    { title: "Everyday, made easy", subtitle: "All your little essentials.", category: "Grocery", icon: "🥭" },
    { title: "Find your local gems", subtitle: "One-of-a-kind, just around the corner.", category: "Fashion", icon: "🧺" }
  ];
  byId("featured-grid").innerHTML = features.map((feature) => `
    <button class="feature-card" type="button" data-feature-category="${escapeHTML(feature.category)}">
      <span class="feature-icon" aria-hidden="true">${feature.icon}</span>
      <span class="feature-info"><span>${escapeHTML(feature.category)}</span><h3>${escapeHTML(feature.title)}</h3><p>${escapeHTML(feature.subtitle)}</p></span>
    </button>
  `).join("");
}

function businessCard(business) {
  return `
    <article class="business-card">
      <div class="business-cover">
        <img src="${escapeHTML(business.image || "")}" alt="${escapeHTML(business.name)} storefront" loading="lazy" onerror="this.style.display='none'">
        <span class="business-tag">${escapeHTML(business.category)}</span>
        <span class="business-logo">${business.logo?.startsWith("http") ? safeImage(business.logo, "🏪") : escapeHTML(business.logo || "🏪")}</span>
      </div>
      <div class="business-details">
        <div class="business-title-row"><h3>${escapeHTML(business.name)}</h3><span class="rating"><span>★</span> ${escapeHTML(business.rating || "New")}</span></div>
        <p class="business-meta">${escapeHTML(business.tagline || "Local business")} · ${escapeHTML(business.time || "Contact to enquire")}</p>
        <div class="product-list">${business.products.slice(0, 3).map((product) => `
          <div class="product-row">
            <div class="product-info"><span class="product-thumb">${product.image ? safeImage(product.image, product.emoji) : `<span aria-hidden="true">${escapeHTML(product.emoji || "🛍️")}</span>`}</span>
              <span><span class="product-name">${escapeHTML(product.name)}</span><span class="product-price">${money(product.price)}</span></span></div>
            <button class="add-button" type="button" aria-label="Add ${escapeHTML(product.name)} to basket" data-add="${escapeHTML(business.id)}:${escapeHTML(product.id)}">+</button>
          </div>`).join("")}</div>
      </div>
    </article>`;
}

function renderBusinesses() {
  const filtered = filteredBusinesses();
  byId("business-grid").innerHTML = filtered.map(businessCard).join("");
  byId("result-count").textContent = `${filtered.length} ${filtered.length === 1 ? "business" : "businesses"}`;
  byId("empty-state").hidden = filtered.length !== 0;
  byId("business-grid").hidden = filtered.length === 0;
}

function render() {
  renderCategories();
  renderFeatures();
  renderBusinesses();
  byId("cart-count").textContent = cart.reduce((total, item) => total + item.quantity, 0);
  byId("year").textContent = new Date().getFullYear();
}

function showToast(message) {
  const toast = byId("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
}

function openLayer(id) {
  byId("overlay").hidden = false;
  const panel = byId(id);
  if (id === "cart-drawer") {
    panel.classList.add("open");
    panel.setAttribute("aria-hidden", "false");
    renderCart();
  } else {
    panel.hidden = false;
  }
  document.body.style.overflow = "hidden";
  panel.querySelector("[data-close]")?.focus();
}

function closeLayers() {
  byId("overlay").hidden = true;
  byId("cart-drawer").classList.remove("open");
  byId("cart-drawer").setAttribute("aria-hidden", "true");
  byId("business-modal").hidden = true;
  byId("payment-modal").hidden = true;
  document.body.style.overflow = "";
}

function addToCart(businessId, productId) {
  const business = businesses.find((item) => item.id === businessId);
  const product = business?.products.find((item) => item.id === productId);
  if (!business || !product) return;
  const currentBusinessId = cart[0]?.businessId;
  if (currentBusinessId && currentBusinessId !== businessId) {
    const currentBusiness = businesses.find((item) => item.id === currentBusinessId);
    const confirmed = window.confirm(`Your basket has items from ${currentBusiness?.name || "another business"}. Clear it and add items from ${business.name}?`);
    if (!confirmed) return;
    cart = [];
  }
  const existing = cart.find((item) => item.productId === productId);
  if (existing) existing.quantity += 1;
  else cart.push({ businessId, productId, quantity: 1 });
  persist();
  render();
  showToast(`${product.name} added to your basket`);
}

function changeQuantity(productId, delta) {
  const item = cart.find((entry) => entry.productId === productId);
  if (!item) return;
  item.quantity += delta;
  if (item.quantity <= 0) cart = cart.filter((entry) => entry.productId !== productId);
  persist();
  render();
  renderCart();
}

function cartDetails() {
  const business = businesses.find((item) => item.id === cart[0]?.businessId);
  const items = cart.map((entry) => {
    const product = business?.products.find((item) => item.id === entry.productId);
    return product ? { ...product, quantity: entry.quantity } : null;
  }).filter(Boolean);
  return { business, items, total: items.reduce((sum, item) => sum + item.price * item.quantity, 0) };
}

function renderCart() {
  const { business, items, total } = cartDetails();
  const content = byId("cart-content");
  const footer = byId("cart-footer");
  if (!items.length) {
    content.innerHTML = `<div class="cart-empty"><span>🛍️</span>Your basket is waiting for something lovely.<br>Explore local businesses and add a few favourites.</div>`;
    footer.hidden = true;
    return;
  }
  content.innerHTML = `<p class="cart-shop-label">Ordering from ${escapeHTML(business.name)}</p>${items.map((item) => `
    <div class="cart-item"><span class="product-thumb">${item.image ? safeImage(item.image, item.emoji) : `<span>${escapeHTML(item.emoji || "🛍️")}</span>`}</span>
      <span class="cart-item-main"><strong>${escapeHTML(item.name)}</strong><small>${money(item.price)} each</small></span>
      <span class="quantity-control"><button type="button" aria-label="Remove one ${escapeHTML(item.name)}" data-qty="${escapeHTML(item.id)}:-1">−</button><span>${item.quantity}</span><button type="button" aria-label="Add one ${escapeHTML(item.name)}" data-qty="${escapeHTML(item.id)}:1">+</button></span>
    </div>`).join("")}`;
  footer.hidden = false;
  footer.innerHTML = `<div class="subtotal-row"><span>Subtotal</span><strong>${money(total)}</strong></div><button class="button button-dark" id="checkout-button">Continue to payment <span aria-hidden="true">→</span></button>`;
  byId("checkout-button").addEventListener("click", openPayment);
}

function validUpiId(upi) {
  return /^[a-zA-Z0-9._-]{2,256}@[a-zA-Z0-9.-]{2,64}$/.test(upi || "");
}

function openPayment() {
  const { business, items, total } = cartDetails();
  if (!business || !items.length) return;
  if (!validUpiId(business.upi)) {
    showToast("This business hasn't added a valid UPI ID yet.");
    return;
  }
  const paymentLink = new URL("upi://pay");
  paymentLink.searchParams.set("pa", business.upi);
  paymentLink.searchParams.set("pn", business.name);
  paymentLink.searchParams.set("am", total.toFixed(2));
  paymentLink.searchParams.set("cu", "INR");
  paymentLink.searchParams.set("tn", `Bazaaro order: ${items.map((item) => `${item.quantity} ${item.name}`).join(", ")}`.slice(0, 120));
  const orderMessage = `Hi ${business.name}! I'd like to order:\n${items.map((item) => `${item.quantity} × ${item.name} — ${money(item.price * item.quantity)}`).join("\n")}\nTotal: ${money(total)}`;
  const phone = (business.phone || "").replace(/\D/g, "");
  const paymentBody = byId("payment-body");
  byId("payment-store").textContent = business.name;
  paymentBody.innerHTML = `
    ${business.qr ? `<img class="payment-qr" src="${escapeHTML(business.qr)}" alt="UPI QR code for ${escapeHTML(business.name)}" onerror="this.hidden=true">` : ""}
    <p class="payment-caption">${business.qr ? "Scan the shop's QR with any UPI app, or" : "Pay securely through your UPI app."}</p>
    <div class="payment-total">${money(total)}</div>
    <p class="payment-caption">Payment goes directly to <strong>${escapeHTML(business.name)}</strong>. Confirm your order with the business after paying.</p>
    <div class="payment-actions">
      <a class="button button-dark" href="${escapeHTML(paymentLink.toString())}">Pay with UPI <span aria-hidden="true">↗</span></a>
      ${phone ? `<a class="button button-outline" target="_blank" rel="noopener noreferrer" href="https://wa.me/${escapeHTML(phone)}?text=${encodeURIComponent(orderMessage)}">Send order on WhatsApp</a>` : ""}
    </div>`;
  openLayer("payment-modal");
}

function parseProducts(input) {
  return input.split("\n").map((line) => line.trim()).filter(Boolean).map((line, index) => {
    const [name, rawPrice, imageUrl = ""] = line.split("|").map((part) => part.trim());
    const price = Number(rawPrice);
    if (!name || !Number.isFinite(price) || price <= 0) throw new Error(`Line ${index + 1}: enter a product name and a price greater than zero.`);
    if (imageUrl && !isValidHttpUrl(imageUrl)) throw new Error(`Line ${index + 1}: product image must be a valid https:// or http:// URL.`);
    return { id: `product-${Date.now()}-${index}`, name, price, image: imageUrl, emoji: "🛍️" };
  });
}

function isValidHttpUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

byId("search-input").addEventListener("input", (event) => {
  searchTerm = event.target.value;
  renderBusinesses();
});
byId("category-row").addEventListener("click", (event) => {
  const button = event.target.closest("[data-category]");
  if (!button) return;
  activeCategory = button.dataset.category;
  renderCategories();
  renderBusinesses();
});
byId("featured-grid").addEventListener("click", (event) => {
  const button = event.target.closest("[data-feature-category]");
  if (!button) return;
  activeCategory = button.dataset.featureCategory;
  renderCategories();
  renderBusinesses();
  byId("businesses").scrollIntoView({ behavior: "smooth" });
});
byId("business-grid").addEventListener("click", (event) => {
  const button = event.target.closest("[data-add]");
  if (!button) return;
  const [businessId, productId] = button.dataset.add.split(":");
  addToCart(businessId, productId);
});
byId("cart-content").addEventListener("click", (event) => {
  const button = event.target.closest("[data-qty]");
  if (!button) return;
  const [productId, delta] = button.dataset.qty.split(":");
  changeQuantity(productId, Number(delta));
});
byId("clear-filters").addEventListener("click", () => {
  searchTerm = "";
  activeCategory = "All";
  byId("search-input").value = "";
  render();
});
byId("open-cart").addEventListener("click", () => openLayer("cart-drawer"));
byId("list-business-top").addEventListener("click", () => openLayer("business-modal"));
byId("list-business-bottom").addEventListener("click", () => openLayer("business-modal"));
document.querySelectorAll("[data-close]").forEach((button) => button.addEventListener("click", closeLayers));
byId("overlay").addEventListener("click", closeLayers);
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeLayers();
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    byId("search-input").focus();
  }
});
byId("business-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const data = new FormData(form);
  const error = byId("form-error");
  error.textContent = "";
  try {
    const name = String(data.get("name")).trim();
    const category = String(data.get("category")).trim();
    const phone = String(data.get("phone")).trim();
    const upi = String(data.get("upi")).trim();
    const logo = String(data.get("logo")).trim();
    const qr = String(data.get("qr")).trim();
    if (!validUpiId(upi)) throw new Error("Enter a valid UPI ID (for example: name@upi).");
    if (logo && !isValidHttpUrl(logo)) throw new Error("Logo image must be a valid https:// or http:// URL.");
    if (qr && !isValidHttpUrl(qr)) throw new Error("UPI QR must be a valid https:// or http:// URL.");
    const products = parseProducts(String(data.get("products")));
    const id = `local-${Date.now()}`;
    businesses.unshift({
      id, name, category, phone, upi, qr, logo, rating: "New", time: "Contact to enquire",
      tagline: "New in your neighbourhood",
      image: logo || "",
      products
    });
    persist();
    activeCategory = "All";
    searchTerm = "";
    byId("search-input").value = "";
    form.reset();
    closeLayers();
    render();
    byId("businesses").scrollIntoView({ behavior: "smooth" });
    showToast(`${name} is now listed in this browser`);
  } catch (validationError) {
    error.textContent = validationError.message;
  }
});

render();
