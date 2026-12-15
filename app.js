const image = (id, width = 720) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=80`;
const demoBusinesses = [
  {
    id: "momo-house", name: "Momo House", category: "Food & Drinks", tagline: "Little parcels of happiness",
    rating: "4.8", time: "20–30 min", phone: "+919876543210", upi_id: "momohouse@upi",
    cover_url: image("photo-1563245339-ccf4e3b2b94c"), logo_url: "🥟",
    products: [
      { id: "steamed-momos", name: "Steamed Veg Momos", price: 100, image_url: image("photo-1563245339-ccf4e3b2b94c", 140), emoji: "🥟" },
      { id: "chilli-momos", name: "Chilli Paneer Momos", price: 140, emoji: "🌶️" },
      { id: "masala-chai", name: "Masala Chai", price: 35, emoji: "☕" }
    ]
  },
  {
    id: "arun-kirana", name: "Arun Kirana Store", category: "Grocery", tagline: "Everyday essentials, close by",
    rating: "4.7", time: "15–25 min", phone: "+919876543211", upi_id: "arunkirana@upi",
    cover_url: image("photo-1604719312566-8912e9c8a213"), logo_url: "🛒",
    products: [
      { id: "alphonso-mangoes", name: "Fresh Mangoes (1 kg)", price: 120, emoji: "🥭" },
      { id: "farm-eggs", name: "Farm Eggs (6 pcs)", price: 60, emoji: "🥚" },
      { id: "milk", name: "Fresh Milk (1 L)", price: 58, emoji: "🥛" }
    ]
  },
  {
    id: "the-daily-bread", name: "The Daily Bread", category: "Food & Drinks", tagline: "Baked fresh every morning",
    rating: "4.9", time: "20–35 min", phone: "+919876543212", upi_id: "dailybread@upi",
    cover_url: image("photo-1509440159596-0249088772ff"), logo_url: "🥐",
    products: [
      { id: "butter-croissant", name: "Butter Croissant", price: 85, emoji: "🥐" },
      { id: "sourdough", name: "Sourdough Loaf", price: 180, emoji: "🍞" },
      { id: "cinnamon-roll", name: "Cinnamon Roll", price: 95, emoji: "🍥" }
    ]
  },
  {
    id: "gulmohar-boutique", name: "Gulmohar Boutique", category: "Fashion", tagline: "Thoughtful finds, made local",
    rating: "4.6", time: "Pickup available", phone: "+919876543213", upi_id: "gulmohar@upi",
    cover_url: image("photo-1483985988355-763728e1935b"), logo_url: "🧵",
    products: [
      { id: "cotton-dupatta", name: "Handloom Cotton Dupatta", price: 650, emoji: "🧣" },
      { id: "tote-bag", name: "Printed Tote Bag", price: 320, emoji: "👜" },
      { id: "silver-jhumka", name: "Silver Jhumka", price: 450, emoji: "✨" }
    ]
  },
  {
    id: "green-thumb", name: "Green Thumb Nursery", category: "Home & Living", tagline: "A little more green at home",
    rating: "4.8", time: "Pickup available", phone: "+919876543214", upi_id: "greenthumb@upi",
    cover_url: image("photo-1416879595882-3373a0480b5b"), logo_url: "🪴",
    products: [
      { id: "money-plant", name: "Money Plant", price: 180, emoji: "🪴" },
      { id: "terracotta-pot", name: "Terracotta Planter", price: 140, emoji: "🏺" },
      { id: "seed-kit", name: "Kitchen Garden Seed Kit", price: 220, emoji: "🌱" }
    ]
  },
  {
    id: "sana-salon", name: "Sana's Beauty Studio", category: "Services", tagline: "A little time just for you",
    rating: "4.7", time: "Book a slot", phone: "+919876543215", upi_id: "sana.beauty@upi",
    cover_url: image("photo-1560066984-138dadb4c035"), logo_url: "✂️",
    products: [
      { id: "haircut", name: "Haircut & Styling", price: 350, emoji: "💇‍♀️" },
      { id: "manicure", name: "Classic Manicure", price: 280, emoji: "💅" },
      { id: "facial", name: "Express Facial", price: 550, emoji: "🧖‍♀️" }
    ]
  }
];

const categories = [
  { name: "All", label: "All shops", emoji: "▦", image: "" },
  { name: "Food", label: "Food", emoji: "🥟", image: image("photo-1563245339-ccf4e3b2b94c", 160) },
  { name: "Groceries", label: "Groceries", emoji: "🥬", image: image("photo-1542838132-92c53300491e", 160) },
  { name: "Bakery", label: "Bakery", emoji: "🍞", image: image("photo-1509440159596-0249088772ff", 160) },
  { name: "Fashion", label: "Fashion", emoji: "👟", image: image("photo-1483985988355-763728e1935b", 160) },
  { name: "Electronics", label: "Electronics", emoji: "🎧", image: image("photo-1505740420928-5e560c06d30e", 160) },
  { name: "Beauty", label: "Beauty", emoji: "💄", image: image("photo-1596462502278-27bfdc403348", 160) },
  { name: "Fruits", label: "Fruits", emoji: "🍎", image: image("photo-1610832958506-aa56368176cf", 160) },
  { name: "Services", label: "Services", emoji: "✂️", image: image("photo-1521737711867-e3b97375f902", 160) },
  { name: "Other", label: "Other", emoji: "🛍️", image: image("photo-1490312278390-ab64016e0aa9", 160) }
];
const CART_KEY = "bazaaro.cart.v2";
const FAVORITES_KEY = "bazaaro.favorites.v1";
const config = window.BAZAARO_SUPABASE_CONFIG || {};
const backendConfigured = Boolean(config.url && config.anonKey);
const supabaseClient = backendConfigured && window.supabase?.createClient
  ? window.supabase.createClient(config.url, config.anonKey, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
  })
  : null;

let businesses = backendConfigured ? [] : demoBusinesses.map(normalizeBusiness);
let cart = readStorage(CART_KEY, []);
let currentUser = null;
let ownBusiness = null;
let isAdmin = false;
let activeCategory = "";
let selectedArea = "";
let searchTerm = "";
let showFavoritesOnly = false;
let favorites = new Set(readStorage(FAVORITES_KEY, []));
let authMode = "login";
let toastTimer;

const byId = (id) => document.getElementById(id);
const escapeHTML = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
})[char]);
const money = (amount) => `₹${Number(amount).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

function readStorage(key, fallback) {
  try {
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : fallback;
  } catch {
    return fallback;
  }
}

function persistCart() {
  try {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  } catch {
    showToast("Couldn't save your basket in this browser.");
  }
}

function showToast(message) {
  const toast = byId("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 3200);
}

function safeImage(url, fallbackEmoji) {
  if (!url) return `<span class="manager-emoji" aria-hidden="true">${escapeHTML(fallbackEmoji || "🏪")}</span>`;
  return `<img src="${escapeHTML(url)}" alt="" loading="lazy" data-fallback="${escapeHTML(fallbackEmoji || "🏪")}">`;
}

document.addEventListener("error", (event) => {
  const target = event.target;
  if (!(target instanceof HTMLImageElement) || !target.dataset.fallback) return;
  const replacement = document.createElement("span");
  replacement.className = "manager-emoji";
  replacement.setAttribute("aria-hidden", "true");
  replacement.textContent = target.dataset.fallback;
  target.replaceWith(replacement);
}, true);

function normalizeBusiness(row) {
  const legacyCategories = { "Food & Drinks": "Food", Grocery: "Groceries", "Home & Living": "Other" };
  return {
    ...row,
    category: legacyCategories[row.category] || row.category,
    upi_id: row.upi_id || row.upi || "",
    cover_url: row.cover_url || row.image || "",
    logo_url: row.logo_url || row.logo || "",
    qr_url: row.qr_url || row.qr || "",
    products: (row.products || []).filter((product) => product.is_active !== false).map((product) => ({
      ...product,
      image_url: product.image_url || product.image || "",
      price: Number(product.price)
    }))
  };
}

async function loadBusinesses() {
  if (!supabaseClient) {
    businesses = demoBusinesses;
    return;
  }
  const { data, error } = await supabaseClient
    .from("businesses")
    .select("*, products(*)")
    .eq("is_active", true)
    .order("created_at", { ascending: false });
  if (error) throw error;
  businesses = (data || []).map(normalizeBusiness);
}

function filteredBusinesses() {
  const query = searchTerm.trim().toLocaleLowerCase();
  const filtered = businesses.filter((business) => {
    const categoryMatches = !activeCategory || business.category === activeCategory;
    const locationMatches = !selectedArea || business.area === selectedArea;
    const favoriteMatches = !showFavoritesOnly || favorites.has(String(business.id));
    const queryMatches = !query || [business.name, business.category, business.area, business.tagline, ...business.products.map((product) => product.name)]
      .some((value) => String(value || "").toLocaleLowerCase().includes(query));
    return categoryMatches && locationMatches && favoriteMatches && queryMatches;
  });
  const sort = byId("sort-select")?.value;
  if (sort === "name") filtered.sort((a, b) => a.name.localeCompare(b.name));
  if (sort === "newest") filtered.sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0));
  return filtered;
}

function renderCategories() {
  byId("category-row").innerHTML = categories.map((category) => `
    <button class="category-card${(category.name === "All" ? !activeCategory : category.name === activeCategory) ? " active" : ""}" type="button" aria-pressed="${category.name === "All" ? !activeCategory : category.name === activeCategory}" data-category="${escapeHTML(category.name)}">
      <span class="category-image">${category.image ? `<img src="${escapeHTML(category.image)}" alt="" loading="lazy">` : `<span aria-hidden="true">${category.emoji}</span>`}</span>
      <span>${escapeHTML(category.label)}</span>
    </button>`).join("");
  const locations = [...new Set(businesses.map((business) => business.area).filter(Boolean))].sort((a, b) => a.localeCompare(b));
  const select = byId("location-filter");
  const previous = selectedArea;
  select.innerHTML = `<option value="">All locations</option>${locations.map((area) => `<option value="${escapeHTML(area)}">${escapeHTML(area)}</option>`).join("")}`;
  if (locations.includes(previous)) select.value = previous;
  else selectedArea = "";
}

function renderFeatures() {
  const features = [
    { title: "Fresh food, made nearby", subtitle: "Your next favourite bite is close.", category: "Food", icon: "🥟" },
    { title: "Everyday, made easy", subtitle: "All your little essentials.", category: "Groceries", icon: "🥭" },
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
  const isFavorite = favorites.has(String(business.id));
  const cover = business.cover_url
    ? `<img src="${escapeHTML(business.cover_url)}" alt="${escapeHTML(business.name)} storefront" loading="lazy" data-fallback="🏪">`
    : `<div class="business-cover-fallback" aria-hidden="true">🏪</div>`;
  const logo = business.logo_url?.startsWith("http")
    ? safeImage(business.logo_url, "🏪")
    : escapeHTML(business.logo_url || "🏪");
  return `
    <article class="business-card">
      <div class="business-cover">${cover}
        <span class="business-tag">${escapeHTML(business.category)}</span>
        <span class="business-logo">${logo}</span>
        <button class="favorite-button${isFavorite ? " saved" : ""}" type="button" aria-label="${isFavorite ? "Remove" : "Save"} ${escapeHTML(business.name)}" aria-pressed="${isFavorite}" data-favorite="${escapeHTML(business.id)}">${isFavorite ? "♥" : "♡"}</button>
      </div>
      <div class="business-details">
        <div class="business-title-row"><h3>${escapeHTML(business.name)}</h3><span class="rating"><span>★</span> ${escapeHTML(business.rating || "New")}</span></div>
        <p class="business-meta">${business.area ? `${escapeHTML(business.area)} · ` : ""}${escapeHTML(business.tagline || "Local business")} · ${escapeHTML(business.time || "Contact to enquire")}</p>
        <div class="product-list">${business.products.slice(0, 3).map((product) => `
          <div class="product-row">
            <div class="product-info"><span class="product-thumb">${product.image_url ? safeImage(product.image_url, "🛍️") : `<span aria-hidden="true">${escapeHTML(product.emoji || "🛍️")}</span>`}</span>
              <span><span class="product-name">${escapeHTML(product.name)}</span><span class="product-price">${money(product.price)}</span></span></div>
            <button class="add-button" type="button" aria-label="Add ${escapeHTML(product.name)} to basket" data-add="${escapeHTML(business.id)}:${escapeHTML(product.id)}">+</button>
          </div>`).join("")}</div>
      </div>
    </article>`;
}

function renderBusinesses() {
  const filtered = filteredBusinesses();
  byId("business-grid").innerHTML = filtered.map(businessCard).join("");
  byId("result-count").textContent = `${filtered.length} ${filtered.length === 1 ? "shop" : "shops"}`;
  byId("empty-state").hidden = filtered.length !== 0;
  byId("business-grid").hidden = filtered.length === 0;
  byId("favorite-filter").classList.toggle("active", showFavoritesOnly);
  byId("favorite-filter").setAttribute("aria-pressed", String(showFavoritesOnly));
}

function render() {
  renderCategories();
  renderFeatures();
  renderBusinesses();
  renderCategories();
  byId("cart-count").textContent = cart.reduce((total, item) => total + item.quantity, 0);
  byId("year").textContent = new Date().getFullYear();
  updateMerchantButton();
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
  ["auth-modal", "manager-modal", "checkout-modal", "payment-modal"].forEach((id) => { byId(id).hidden = true; });
  document.body.style.overflow = "";
}

function addToCart(businessId, productId) {
  const business = businesses.find((item) => item.id === businessId);
  const product = business?.products.find((item) => item.id === productId);
  if (!business || !product) return;
  const existingBusinessId = cart[0]?.businessId;
  if (existingBusinessId && existingBusinessId !== businessId) {
    const existingBusiness = businesses.find((item) => item.id === existingBusinessId);
    if (!window.confirm(`Your basket has items from ${existingBusiness?.name || "another business"}. Clear it and add items from ${business.name}?`)) return;
    cart = [];
  }
  const existing = cart.find((item) => item.productId === productId);
  if (existing) existing.quantity += 1;
  else cart.push({ businessId, productId, quantity: 1 });
  persistCart();
  render();
  showToast(`${product.name} added to your basket`);
}

function getCartDetails() {
  const business = businesses.find((item) => item.id === cart[0]?.businessId);
  const items = cart.map((entry) => {
    const product = business?.products.find((item) => item.id === entry.productId);
    return product ? { ...product, quantity: entry.quantity } : null;
  }).filter(Boolean);
  return { business, items, total: items.reduce((sum, item) => sum + item.price * item.quantity, 0) };
}

function renderCart() {
  const { business, items, total } = getCartDetails();
  const content = byId("cart-content");
  const footer = byId("cart-footer");
  if (!items.length || !business) {
    content.innerHTML = `<div class="cart-empty"><span>🛍️</span>Your basket is waiting for something lovely.<br>Explore local businesses and add a few favourites.</div>`;
    footer.hidden = true;
    return;
  }
  content.innerHTML = `<p class="cart-shop-label">Ordering from ${escapeHTML(business.name)}</p>${items.map((item) => `
    <div class="cart-item"><span class="product-thumb">${item.image_url ? safeImage(item.image_url, "🛍️") : `<span>${escapeHTML(item.emoji || "🛍️")}</span>`}</span>
      <span class="cart-item-main"><strong>${escapeHTML(item.name)}</strong><small>${money(item.price)} each</small></span>
      <span class="quantity-control"><button type="button" aria-label="Remove one ${escapeHTML(item.name)}" data-qty="${escapeHTML(item.id)}:-1">−</button><span>${item.quantity}</span><button type="button" aria-label="Add one ${escapeHTML(item.name)}" data-qty="${escapeHTML(item.id)}:1">+</button></span>
    </div>`).join("")}`;
  footer.hidden = false;
  footer.innerHTML = `<div class="subtotal-row"><span>Subtotal</span><strong>${money(total)}</strong></div><button class="button button-dark" id="checkout-button">Continue to checkout <span aria-hidden="true">→</span></button>`;
  byId("checkout-button").addEventListener("click", openCheckout);
}

function changeQuantity(productId, delta) {
  const item = cart.find((entry) => entry.productId === productId);
  if (!item) return;
  item.quantity += delta;
  if (item.quantity <= 0) cart = cart.filter((entry) => entry.productId !== productId);
  persistCart();
  render();
  renderCart();
}

function validUpiId(upi) {
  return /^[a-zA-Z0-9._-]{2,256}@[a-zA-Z0-9.-]{2,64}$/.test(upi || "");
}

function openCheckout() {
  const { business, items, total } = getCartDetails();
  if (!business || !items.length) return;
  if (!validUpiId(business.upi_id)) {
    showToast("This business hasn't added a valid UPI ID yet.");
    return;
  }
  byId("checkout-store").textContent = `${business.name} · Basket total ${money(total)}`;
  closeLayers();
  openLayer("checkout-modal");
}

function showPayment(business, total, items, orderId) {
  const paymentLink = new URL("upi://pay");
  paymentLink.searchParams.set("pa", business.upi_id);
  paymentLink.searchParams.set("pn", business.name);
  paymentLink.searchParams.set("am", Number(total).toFixed(2));
  paymentLink.searchParams.set("cu", "INR");
  paymentLink.searchParams.set("tn", `Bazaaro order ${orderId || ""}`.slice(0, 120));
  const phone = (business.phone || "").replace(/\D/g, "");
  const orderMessage = `Hi ${business.name}! I placed Bazaaro order ${orderId ? `#${orderId.slice(0, 8)}` : ""}:\n${items.map((item) => `${item.quantity} × ${item.name} — ${money(item.price * item.quantity)}`).join("\n")}\nTotal: ${money(total)}\nPlease confirm the order and payment.`;
  byId("payment-store").textContent = `${business.name}${orderId ? ` · Order #${orderId.slice(0, 8)}` : ""}`;
  byId("payment-body").innerHTML = `
    ${business.qr_url ? `<img class="payment-qr" src="${escapeHTML(business.qr_url)}" alt="UPI QR code for ${escapeHTML(business.name)}" data-fallback="QR unavailable">` : ""}
    ${orderId ? `<p class="payment-confirmation">Order saved. The business will see it in its Bazaaro dashboard. Payment confirmation happens directly with the merchant.</p>` : ""}
    <p class="payment-caption">${business.qr_url ? "Scan the shop's QR with any UPI app, or" : "Pay directly to the merchant through your UPI app."}</p>
    <div class="payment-total">${money(total)}</div>
    <p class="payment-caption">Bazaaro does not collect or verify UPI payments. Confirm payment with the business.</p>
    <div class="payment-actions">
      <a class="button button-dark" href="${escapeHTML(paymentLink.toString())}">Pay with UPI <span aria-hidden="true">↗</span></a>
      ${phone ? `<a class="button button-outline" target="_blank" rel="noopener noreferrer" href="https://wa.me/${escapeHTML(phone)}?text=${encodeURIComponent(orderMessage)}">Send order on WhatsApp</a>` : ""}
    </div>`;
  openLayer("payment-modal");
}

async function placeOrder(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const errorNode = byId("checkout-error");
  errorNode.textContent = "";
  const { business, items, total } = getCartDetails();
  if (!business || !items.length) return;
  if (!supabaseClient) {
    errorNode.textContent = "This is preview mode. Connect Supabase before accepting real orders or payments.";
    return;
  }
  const data = new FormData(form);
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const { data: result, error } = await supabaseClient.rpc("place_order", {
      p_business_id: business.id,
      p_customer_name: String(data.get("customer_name")).trim(),
      p_customer_phone: String(data.get("customer_phone")).trim(),
      p_delivery_address: String(data.get("delivery_address")).trim(),
      p_notes: String(data.get("notes") || "").trim(),
      p_items: items.map((item) => ({ product_id: item.id, quantity: item.quantity }))
    });
    if (error) throw error;
    const order = Array.isArray(result) ? result[0] : result;
    if (!order?.order_id || !Number.isFinite(Number(order.order_total))) throw new Error("Order was saved but the server didn't return its payment total.");
    cart = [];
    persistCart();
    render();
    form.reset();
    closeLayers();
    showPayment(business, Number(order.order_total), items, order.order_id);
  } catch (error) {
    errorNode.textContent = `Couldn't place the order: ${error.message}`;
  } finally {
    button.disabled = false;
  }
}

function setAuthMode(mode) {
  authMode = mode;
  const signup = mode === "signup";
  byId("auth-title").textContent = signup ? "Create merchant account" : "Merchant login";
  byId("auth-subtitle").textContent = signup ? "Create an account to list and manage your business." : "Manage your storefront and orders.";
  byId("auth-submit").textContent = signup ? "Create account" : "Log in";
  byId("auth-switch").innerHTML = signup
    ? `Already have an account? <button type="button" class="inline-button" id="auth-toggle">Log in</button>`
    : `New to Bazaaro? <button type="button" class="inline-button" id="auth-toggle">Create a merchant account</button>`;
  byId("auth-form").elements.password.autocomplete = signup ? "new-password" : "current-password";
  byId("auth-error").textContent = "";
}

function showAuth(mode = "login") {
  if (!supabaseClient) {
    showToast("Connect your Supabase project first. See the setup guide below.");
    byId("setup-notice").hidden = false;
    byId("setup-notice").scrollIntoView({ behavior: "smooth" });
    return;
  }
  setAuthMode(mode);
  openLayer("auth-modal");
}

function updateMerchantButton() {
  byId("merchant-button").innerHTML = currentUser
    ? `<span aria-hidden="true">♙</span> ${isAdmin ? "Admin panel" : "My shop"}`
    : `<span aria-hidden="true">♙</span> Sign in`;
  byId("admin-panel-button").hidden = !currentUser || !isAdmin;
}

async function refreshAdminAccess() {
  isAdmin = false;
  if (!supabaseClient || !currentUser) {
    updateMerchantButton();
    return false;
  }
  const { data, error } = await supabaseClient.from("admin_users")
    .select("user_id")
    .eq("user_id", currentUser.id)
    .maybeSingle();
  if (error) {
    updateMerchantButton();
    if (error.code !== "42P01" && error.code !== "PGRST205") {
      showToast("Admin access check failed. Run the admin database setup if needed.");
    }
    return false;
  }
  isAdmin = Boolean(data);
  updateMerchantButton();
  return isAdmin;
}

async function handleAuth(event) {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  const email = String(data.get("email")).trim();
  const password = String(data.get("password"));
  const button = byId("auth-submit");
  byId("auth-error").textContent = "";
  button.disabled = true;
  try {
    const result = authMode === "signup"
      ? await supabaseClient.auth.signUp({ email, password, options: { emailRedirectTo: window.location.href.split(/[?#]/)[0] } })
      : await supabaseClient.auth.signInWithPassword({ email, password });
    if (result.error) throw result.error;
    if (authMode === "signup" && !result.data.session) {
      setAuthMode("login");
      byId("auth-error").textContent = "Account created. Check your email to confirm it, then log in to create your storefront.";
      return;
    }
    if (result.data.session) {
      currentUser = result.data.session.user;
      await refreshAdminAccess();
      updateMerchantButton();
      closeLayers();
      await openManager();
    }
  } catch (error) {
    byId("auth-error").textContent = error.message || "Couldn't authenticate this account.";
  } finally {
    button.disabled = false;
  }
}

function setManagerTab(tab) {
  document.querySelectorAll(".manager-tab").forEach((button) => {
    const selected = button.dataset.managerTab === tab;
    button.classList.toggle("active", selected);
    button.setAttribute("aria-selected", String(selected));
  });
  ["store", "products", "orders"].forEach((name) => {
    byId(`manager-${name}`).hidden = name !== tab;
  });
}

async function openManager() {
  if (!currentUser) return showAuth("login");
  byId("manager-subtitle").textContent = currentUser.email || "Merchant account";
  byId("merchant-email").textContent = currentUser.email || "";
  openLayer("manager-modal");
  setManagerTab("store");
  await loadOwnBusiness();
}

function setAdminTab(tab) {
  document.querySelectorAll("[data-admin-tab]").forEach((button) => {
    const selected = button.dataset.adminTab === tab;
    button.classList.toggle("active", selected);
    button.setAttribute("aria-selected", String(selected));
  });
  ["pending", "shops", "orders"].forEach((name) => {
    byId(`admin-${name}`).hidden = name !== tab;
  });
}

async function openAdmin() {
  if (!currentUser || !(await refreshAdminAccess())) {
    showToast("Admin access is restricted to the marketplace administrator.");
    return;
  }
  byId("admin-email").textContent = currentUser.email || "";
  openLayer("admin-modal");
  setAdminTab("pending");
  await loadAdminDashboard();
}

function adminShopCard(shop, pending = false) {
  const review = shop.review_status || "approved";
  return `<article class="manager-row admin-shop-row">
    ${shop.logo_url?.startsWith("http") ? safeImage(shop.logo_url, "🏪") : `<span class="manager-emoji">${escapeHTML(shop.logo_url || "🏪")}</span>`}
    <span class="manager-row-main">
      <strong>${escapeHTML(shop.name)} · ${escapeHTML(shop.category)}</strong>
      <small>${escapeHTML(shop.area || "Area not set")} · ${escapeHTML(shop.phone || "")} · ${escapeHTML(shop.upi_id || "")}</small>
      <small>${escapeHTML(shop.tagline || "No description")} · ${shop.is_active ? "Shop open" : "Paused"} · ${escapeHTML(review)}</small>
    </span>
    <span class="manager-row-actions">
      ${pending ? `<button class="small-button admin-approve" type="button" data-review-shop="${escapeHTML(shop.id)}:approved">Approve</button><button class="small-button danger" type="button" data-review-shop="${escapeHTML(shop.id)}:rejected">Reject</button>` : ""}
      ${!pending && review === "approved" ? `<button class="small-button" type="button" data-toggle-shop="${escapeHTML(shop.id)}:${shop.is_active ? "off" : "on"}">${shop.is_active ? "Pause" : "Resume"}</button>` : ""}
      ${!pending && review === "rejected" ? `<button class="small-button" type="button" data-review-shop="${escapeHTML(shop.id)}:approved">Approve</button>` : ""}
    </span>
  </article>`;
}

async function loadAdminDashboard() {
  if (!currentUser || !isAdmin) return;
  const targets = ["admin-pending", "admin-shops", "admin-orders"];
  targets.forEach((id) => { byId(id).innerHTML = `<p class="manager-empty">Loading…</p>`; });
  const [shopsResult, ordersResult] = await Promise.all([
    supabaseClient.from("businesses").select("*").order("created_at", { ascending: false }),
    supabaseClient.from("orders").select("*, order_items(*), businesses(name)").order("created_at", { ascending: false }).limit(200)
  ]);
  if (shopsResult.error || ordersResult.error) {
    const error = shopsResult.error || ordersResult.error;
    const message = `<p class="manager-empty">Couldn't load admin data: ${escapeHTML(error.message)}. Confirm the admin SQL setup has been run.</p>`;
    targets.forEach((id) => { byId(id).innerHTML = message; });
    byId("admin-metrics").innerHTML = "";
    return;
  }
  const shops = shopsResult.data || [];
  const orders = ordersResult.data || [];
  const pending = shops.filter((shop) => (shop.review_status || "approved") === "pending");
  byId("admin-metrics").innerHTML = `
    <div class="admin-metric"><span>All shops</span><strong>${shops.length}</strong></div>
    <div class="admin-metric"><span>Need review</span><strong>${pending.length}</strong></div>
    <div class="admin-metric"><span>Orders shown</span><strong>${orders.length}</strong></div>
    <div class="admin-metric"><span>Completed sales shown</span><strong>${money(orders.filter((order) => order.status === "completed").reduce((sum, order) => sum + Number(order.total), 0))}</strong></div>`;
  byId("admin-pending-count").textContent = pending.length ? `(${pending.length})` : "";
  byId("admin-pending").innerHTML = pending.length
    ? pending.map((shop) => adminShopCard(shop, true)).join("")
    : `<p class="manager-empty">No shops waiting for approval.</p>`;
  byId("admin-shops").innerHTML = shops.length
    ? shops.map((shop) => adminShopCard(shop)).join("")
    : `<p class="manager-empty">No shops have been listed yet.</p>`;
  byId("admin-orders").innerHTML = orders.length ? orders.map((order) => `
    <article class="manager-row order-row">
      <span class="manager-row-main"><strong>${money(order.total)} · ${escapeHTML(order.customer_name)}</strong>
        <small>${escapeHTML(order.businesses?.name || "Shop")} · ${(order.order_items || []).map((item) => `${item.quantity} × ${escapeHTML(item.product_name)}`).join(", ")}</small>
        <small>${escapeHTML(order.customer_phone)} · ${escapeHTML(order.delivery_address)}</small>
        <small>${escapeHTML(new Date(order.created_at).toLocaleString())} · UPI: ${order.payment_status === "merchant_confirmed" ? "merchant confirmed" : "not confirmed"}</small>
      </span>
      <span class="manager-row-actions"><select class="order-status" aria-label="Order status" data-admin-order-status="${escapeHTML(order.id)}">${["pending", "accepted", "preparing", "ready", "completed", "cancelled"].map((status) => `<option value="${status}"${status === order.status ? " selected" : ""}>${status}</option>`).join("")}</select></span>
    </article>`).join("") : `<p class="manager-empty">No customer orders yet.</p>`;
}

async function moderateShop(event) {
  const reviewButton = event.target.closest("[data-review-shop]");
  const toggleButton = event.target.closest("[data-toggle-shop]");
  if (reviewButton) {
    const [businessId, reviewStatus] = reviewButton.dataset.reviewShop.split(":");
    const result = await supabaseClient.rpc("admin_review_business", {
      p_business_id: businessId,
      p_review_status: reviewStatus
    });
    if (result.error) {
      showToast(`Couldn't review shop: ${result.error.message}`);
      return;
    }
    showToast(reviewStatus === "approved" ? "Shop approved and listed." : `Shop ${reviewStatus}.`);
    await Promise.all([loadAdminDashboard(), loadBusinesses()]);
    render();
  }
  if (toggleButton) {
    const [businessId, state] = toggleButton.dataset.toggleShop.split(":");
    const { error } = await supabaseClient.from("businesses")
      .update({ is_active: state === "on" }).eq("id", businessId);
    if (error) {
      showToast(`Couldn't update shop: ${error.message}`);
      return;
    }
    showToast(state === "on" ? "Shop is visible again." : "Shop paused.");
    await Promise.all([loadAdminDashboard(), loadBusinesses()]);
    render();
  }
}

async function updateAdminOrder(event) {
  const select = event.target.closest("[data-admin-order-status]");
  if (!select || event.type !== "change") return;
  const { error } = await supabaseClient.from("orders")
    .update({ status: select.value }).eq("id", select.dataset.adminOrderStatus);
  if (error) showToast(`Couldn't update order: ${error.message}`);
  else showToast("Order status updated.");
  await loadAdminDashboard();
}

async function loadOwnBusiness() {
  ownBusiness = null;
  if (!supabaseClient || !currentUser) return;
  const { data, error } = await supabaseClient.from("businesses").select("*").eq("owner_id", currentUser.id).maybeSingle();
  if (error) {
    byId("store-error").textContent = `Couldn't load your storefront: ${error.message}`;
    return;
  }
  ownBusiness = data;
  fillStoreForm();
  byId("manager-products").classList.toggle("needs-store", !ownBusiness);
  byId("manager-orders").classList.toggle("needs-store", !ownBusiness);
  if (ownBusiness) {
    await Promise.all([loadManagerProducts(), loadManagerOrders()]);
  } else {
    byId("manager-product-list").innerHTML = `<p class="manager-empty">Create your storefront first, then add products here.</p>`;
    byId("manager-order-list").innerHTML = `<p class="manager-empty">Your orders will appear here after you publish your storefront.</p>`;
  }
}

function fillStoreForm() {
  const form = byId("store-form");
  if (!form) return;
  if (!ownBusiness) {
    form.reset();
    form.elements.is_active.checked = true;
    return;
  }
  for (const key of ["name", "category", "phone", "upi_id", "area", "tagline"]) form.elements[key].value = ownBusiness[key] || "";
  form.elements.is_active.checked = ownBusiness.is_active;
}

async function uploadImage(file, kind) {
  if (!file || file.size === 0) return null;
  if (!file.type.startsWith("image/") || !["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
    throw new Error("Use a JPG, PNG or WebP image.");
  }
  if (file.size > 5 * 1024 * 1024) throw new Error("Images must be 5 MB or smaller.");
  const safeName = file.name.toLowerCase().replace(/[^a-z0-9.-]+/g, "-").slice(-80);
  const path = `${currentUser.id}/${ownBusiness?.id || "new"}/${kind}-${crypto.randomUUID()}-${safeName}`;
  const { error } = await supabaseClient.storage.from("business-media").upload(path, file, {
    cacheControl: "3600", upsert: false, contentType: file.type
  });
  if (error) throw error;
  const { data } = supabaseClient.storage.from("business-media").getPublicUrl(path);
  return data.publicUrl;
}

async function saveStore(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const errorNode = byId("store-error");
  errorNode.textContent = "";
  const data = new FormData(form);
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const name = String(data.get("name")).trim();
    const phone = String(data.get("phone")).trim();
    const upiId = String(data.get("upi_id")).trim();
    if (!validUpiId(upiId)) throw new Error("Enter a valid UPI ID, for example name@upi.");
    const logoUrl = await uploadImage(data.get("logo_file"), "logo");
    const coverUrl = await uploadImage(data.get("cover_file"), "cover");
    const qrUrl = await uploadImage(data.get("qr_file"), "qr");
    const record = {
      owner_id: currentUser.id,
      name,
      category: String(data.get("category")),
      phone,
      upi_id: upiId,
      area: String(data.get("area")).trim(),
      tagline: String(data.get("tagline") || "").trim(),
      logo_url: logoUrl || ownBusiness?.logo_url || null,
      cover_url: coverUrl || ownBusiness?.cover_url || null,
      qr_url: qrUrl || ownBusiness?.qr_url || null,
      is_active: data.get("is_active") === "on"
    };
    const query = ownBusiness
      ? supabaseClient.from("businesses").update(record).eq("id", ownBusiness.id)
      : supabaseClient.from("businesses").insert(record);
    const { data: saved, error } = await query.select().single();
    if (error) throw error;
    ownBusiness = saved;
    await loadBusinesses();
    render();
    await Promise.all([loadManagerProducts(), loadManagerOrders()]);
    showToast(ownBusiness.review_status === "approved"
      ? "Storefront saved and visible to customers."
      : "Storefront saved. It will appear after admin approval.");
  } catch (error) {
    errorNode.textContent = error.message || "Couldn't save the storefront.";
  } finally {
    button.disabled = false;
  }
}

async function loadManagerProducts() {
  if (!ownBusiness) return;
  const list = byId("manager-product-list");
  list.innerHTML = `<p class="manager-empty">Loading products…</p>`;
  const { data, error } = await supabaseClient.from("products").select("*").eq("business_id", ownBusiness.id).order("created_at", { ascending: false });
  if (error) {
    list.innerHTML = `<p class="form-error">Couldn't load products: ${escapeHTML(error.message)}</p>`;
    return;
  }
  const products = data || [];
  list.dataset.products = JSON.stringify(products);
  if (!products.length) {
    list.innerHTML = `<p class="manager-empty">No products yet. Add your first product above.</p>`;
    return;
  }
  list.innerHTML = products.map((product) => `
    <div class="manager-row">
      ${product.image_url ? safeImage(product.image_url, "🛍️") : `<span class="manager-emoji">🛍️</span>`}
      <span class="manager-row-main"><strong>${escapeHTML(product.name)} · ${money(product.price)}</strong><small>${escapeHTML(product.description || (product.is_active ? "Available" : "Hidden"))}${product.is_active ? "" : " · Hidden"}</small></span>
      <span class="manager-row-actions">
        <button class="small-button" type="button" data-edit-product="${escapeHTML(product.id)}">Edit</button>
        <button class="small-button" type="button" data-toggle-product="${escapeHTML(product.id)}:${product.is_active ? "off" : "on"}">${product.is_active ? "Hide" : "Publish"}</button>
      </span>
    </div>`).join("");
}

async function loadManagerOrders() {
  if (!ownBusiness) return;
  const list = byId("manager-order-list");
  list.innerHTML = `<p class="manager-empty">Loading orders…</p>`;
  const { data, error } = await supabaseClient.from("orders")
    .select("*, order_items(*)")
    .eq("business_id", ownBusiness.id)
    .order("created_at", { ascending: false })
    .limit(100);
  if (error) {
    list.innerHTML = `<p class="form-error">Couldn't load orders: ${escapeHTML(error.message)}</p>`;
    return;
  }
  const orders = data || [];
  byId("order-count").textContent = orders.length ? `(${orders.filter((order) => order.status === "pending").length} new)` : "";
  if (!orders.length) {
    list.innerHTML = `<p class="manager-empty">No orders yet. New customer orders will show here.</p>`;
    return;
  }
  const statuses = ["pending", "accepted", "preparing", "ready", "completed", "cancelled"];
  list.innerHTML = orders.map((order) => {
    const itemText = (order.order_items || []).map((item) => `${item.quantity} × ${escapeHTML(item.product_name)}`).join(", ");
    const date = new Date(order.created_at).toLocaleString();
    return `<article class="manager-row order-row">
      <span class="manager-row-main"><strong>${money(order.total)} · ${escapeHTML(order.customer_name)}</strong>
        <small>${escapeHTML(itemText)} · ${escapeHTML(order.customer_phone)} · ${escapeHTML(date)}</small>
        <small>${escapeHTML(order.delivery_address)}${order.notes ? ` · Note: ${escapeHTML(order.notes)}` : ""}</small>
        <small>UPI payment: ${order.payment_status === "merchant_confirmed" ? "confirmed by merchant" : "not confirmed"}</small>
      </span>
      <span class="manager-row-actions">
        <select class="order-status" aria-label="Order status" data-order-status="${escapeHTML(order.id)}">${statuses.map((status) => `<option value="${status}"${status === order.status ? " selected" : ""}>${status}</option>`).join("")}</select>
        ${order.payment_status === "pending" ? `<button class="small-button" type="button" data-mark-paid="${escapeHTML(order.id)}">Mark paid</button>` : ""}
      </span>
    </article>`;
  }).join("");
}

async function saveProduct(event) {
  event.preventDefault();
  if (!ownBusiness) {
    setManagerTab("store");
    showToast("Save your storefront before adding products.");
    return;
  }
  const form = event.currentTarget;
  const data = new FormData(form);
  const errorNode = byId("product-error");
  errorNode.textContent = "";
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const productId = String(data.get("product_id") || "");
    const oldProducts = JSON.parse(byId("manager-product-list").dataset.products || "[]");
    const oldProduct = oldProducts.find((item) => item.id === productId);
    const imageUrl = await uploadImage(data.get("image_file"), "product");
    const record = {
      business_id: ownBusiness.id,
      name: String(data.get("name")).trim(),
      description: String(data.get("description") || "").trim(),
      price: Number(data.get("price")),
      image_url: imageUrl || oldProduct?.image_url || null,
      is_active: data.get("is_active") === "on"
    };
    const query = productId
      ? supabaseClient.from("products").update(record).eq("id", productId).eq("business_id", ownBusiness.id)
      : supabaseClient.from("products").insert(record);
    const { error } = await query;
    if (error) throw error;
    form.reset();
    form.elements.product_id.value = "";
    form.elements.is_active.checked = true;
    byId("cancel-product-edit").hidden = true;
    await Promise.all([loadManagerProducts(), loadBusinesses()]);
    render();
    showToast("Product saved.");
  } catch (error) {
    errorNode.textContent = error.message || "Couldn't save the product.";
  } finally {
    button.disabled = false;
  }
}

async function handleProductAction(event) {
  const editButton = event.target.closest("[data-edit-product]");
  const toggleButton = event.target.closest("[data-toggle-product]");
  const products = JSON.parse(byId("manager-product-list").dataset.products || "[]");
  if (editButton) {
    const product = products.find((item) => item.id === editButton.dataset.editProduct);
    if (!product) return;
    const form = byId("product-form");
    for (const key of ["name", "description", "price"]) form.elements[key].value = product[key] ?? "";
    form.elements.product_id.value = product.id;
    form.elements.is_active.checked = product.is_active;
    byId("cancel-product-edit").hidden = false;
    form.scrollIntoView({ behavior: "smooth", block: "start" });
    return;
  }
  if (toggleButton) {
    const [productId, state] = toggleButton.dataset.toggleProduct.split(":");
    const { error } = await supabaseClient.from("products")
      .update({ is_active: state === "on" }).eq("id", productId).eq("business_id", ownBusiness.id);
    if (error) {
      showToast(`Couldn't update product: ${error.message}`);
      return;
    }
    await Promise.all([loadManagerProducts(), loadBusinesses()]);
    render();
  }
}

async function updateOrder(event) {
  const select = event.target.closest("[data-order-status]");
  const paidButton = event.target.closest("[data-mark-paid]");
  if (select && event.type === "change") {
    const { error } = await supabaseClient.from("orders").update({ status: select.value }).eq("id", select.dataset.orderStatus);
    if (error) showToast(`Couldn't update order: ${error.message}`);
    else showToast("Order status updated.");
  }
  if (paidButton) {
    const { error } = await supabaseClient.from("orders").update({ payment_status: "merchant_confirmed" }).eq("id", paidButton.dataset.markPaid);
    if (error) showToast(`Couldn't update payment status: ${error.message}`);
    else showToast("Payment marked as confirmed by you.");
    await loadManagerOrders();
  }
}

function start() {
  render();
  byId("setup-notice").hidden = backendConfigured && Boolean(supabaseClient);
  if (backendConfigured && !supabaseClient) {
    byId("setup-notice").hidden = false;
    byId("setup-notice").innerHTML = `<strong>Configuration issue:</strong> Supabase client didn't load. Check your internet connection and reload.`;
    return;
  }
  if (!supabaseClient) return;
  supabaseClient.auth.getSession().then(async ({ data, error }) => {
    if (error) showToast(`Couldn't restore merchant session: ${error.message}`);
    currentUser = data?.session?.user || null;
    await refreshAdminAccess();
    updateMerchantButton();
    try {
      await loadBusinesses();
      render();
      const availableIds = new Set(businesses.flatMap((business) => business.products.map((product) => product.id)));
      cart = cart.filter((item) => availableIds.has(item.productId));
      persistCart();
      render();
    } catch (loadError) {
      byId("setup-notice").hidden = false;
      byId("setup-notice").innerHTML = `<strong>Can't load the marketplace:</strong> ${escapeHTML(loadError.message)} <a href="README.md#connect-your-supabase-project">Check setup →</a>`;
      showToast("Couldn't load shared businesses. Check your Supabase setup.");
    }
  });
  supabaseClient.auth.onAuthStateChange((_event, session) => {
    currentUser = session?.user || null;
    isAdmin = false;
    updateMerchantButton();
    window.setTimeout(() => refreshAdminAccess(), 0);
  });
}

byId("search-input").addEventListener("input", (event) => {
  searchTerm = event.target.value;
  renderBusinesses();
});
byId("category-row").addEventListener("click", (event) => {
  const button = event.target.closest("[data-category]");
  if (!button) return;
  activeCategory = button.dataset.category === "All" ? "" : button.dataset.category;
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
  activeCategory = "";
  selectedArea = "";
  showFavoritesOnly = false;
  byId("search-input").value = "";
  byId("location-filter").value = "";
  render();
});
byId("search-button").addEventListener("click", () => byId("businesses").scrollIntoView({ behavior: "smooth" }));
byId("location-filter").addEventListener("change", (event) => {
  selectedArea = event.target.value;
  renderBusinesses();
});
byId("sort-select").addEventListener("change", renderBusinesses);
byId("favorite-filter").addEventListener("click", () => {
  showFavoritesOnly = !showFavoritesOnly;
  renderBusinesses();
});
byId("business-grid").addEventListener("click", (event) => {
  const button = event.target.closest("[data-favorite]");
  if (!button) return;
  const id = button.dataset.favorite;
  if (favorites.has(id)) favorites.delete(id);
  else favorites.add(id);
  try {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify([...favorites]));
  } catch {
    showToast("Couldn't save favourites in this browser.");
  }
  renderBusinesses();
});
byId("open-cart").addEventListener("click", () => openLayer("cart-drawer"));
byId("list-business-top").addEventListener("click", () => currentUser ? openManager() : showAuth("signup"));
byId("list-business-bottom").addEventListener("click", () => currentUser ? openManager() : showAuth("signup"));
document.querySelectorAll("[data-close]").forEach((button) => button.addEventListener("click", closeLayers));
byId("overlay").addEventListener("click", closeLayers);
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeLayers();
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    byId("search-input").focus();
  }
});
byId("auth-form").addEventListener("submit", handleAuth);
byId("merchant-button").addEventListener("click", () => currentUser ? (isAdmin ? openAdmin() : openManager()) : showAuth("login"));
byId("admin-panel-button").addEventListener("click", openAdmin);
byId("store-form").addEventListener("submit", saveStore);
byId("product-form").addEventListener("submit", saveProduct);
byId("manager-product-list").addEventListener("click", handleProductAction);
byId("manager-order-list").addEventListener("change", updateOrder);
byId("manager-order-list").addEventListener("click", updateOrder);
byId("admin-pending").addEventListener("click", moderateShop);
byId("admin-shops").addEventListener("click", moderateShop);
byId("admin-orders").addEventListener("change", updateAdminOrder);
byId("admin-refresh").addEventListener("click", loadAdminDashboard);
byId("checkout-form").addEventListener("submit", placeOrder);
byId("sign-out").addEventListener("click", async () => {
  const { error } = await supabaseClient.auth.signOut();
  if (error) {
    showToast(`Couldn't sign out: ${error.message}`);
    return;
  }
  currentUser = null;
  isAdmin = false;
  ownBusiness = null;
  closeLayers();
  updateMerchantButton();
  showToast("Signed out.");
});
byId("cancel-product-edit").addEventListener("click", () => {
  byId("product-form").reset();
  byId("product-form").elements.product_id.value = "";
  byId("product-form").elements.is_active.checked = true;
  byId("cancel-product-edit").hidden = true;
});
document.querySelector(".manager-tabs").addEventListener("click", (event) => {
  const button = event.target.closest("[data-manager-tab]");
  if (!button) return;
  if (!ownBusiness && button.dataset.managerTab !== "store") {
    showToast("Create your storefront first.");
    return;
  }
  setManagerTab(button.dataset.managerTab);
});
document.querySelector("#admin-modal .manager-tabs").addEventListener("click", (event) => {
  const button = event.target.closest("[data-admin-tab]");
  if (!button) return;
  setAdminTab(button.dataset.adminTab);
});
byId("auth-switch").addEventListener("click", (event) => {
  if (event.target.closest("#auth-toggle")) setAuthMode(authMode === "login" ? "signup" : "login");
});

start();
