const config = window.BAZAARO_SUPABASE_CONFIG || {};
const supabaseClient = config.url && config.anonKey && window.supabase?.createClient
  ? window.supabase.createClient(config.url, config.anonKey, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
  })
  : null;

const byId = (id) => document.getElementById(id);
const escapeHTML = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
})[char]);
const money = (amount) => `₹${Number(amount).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
const statuses = ["pending", "accepted", "preparing", "ready", "completed", "cancelled"];
let currentUser = null;
let toastTimer;

function showToast(message) {
  const toast = byId("admin-toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 3500);
}

function showLogin(message = "") {
  byId("admin-workspace").hidden = true;
  byId("admin-login").hidden = false;
  byId("admin-auth-message").textContent = message;
}

function isMissingAdminSetup(error) {
  return error.code === "42P01" || error.code === "PGRST205";
}

async function openDashboard(user) {
  if (!supabaseClient || !user) return showLogin("Connect Supabase and sign in with your admin account.");
  const { data, error } = await supabaseClient.from("admin_users")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();
  if (error) {
    showLogin(isMissingAdminSetup(error)
      ? "Admin database setup is missing. In Supabase Dashboard → SQL Editor, run admin-panel-upgrade.sql, then run bootstrap-admin.sql with your confirmed login email."
      : `Couldn't verify admin access: ${error.message}`);
    return;
  }
  if (!data) {
    showLogin("This account doesn't have admin access. Sign in with the account configured in bootstrap-admin.sql.");
    return;
  }
  currentUser = user;
  byId("admin-login").hidden = true;
  byId("admin-workspace").hidden = false;
  byId("admin-current-email").textContent = user.email || "";
  await refreshDashboard();
}

function shopCard(shop, pending = false) {
  const review = shop.review_status || "approved";
  const image = shop.logo_url?.startsWith("http")
    ? `<img src="${escapeHTML(shop.logo_url)}" alt="" loading="lazy">`
    : `<span class="manager-emoji">${escapeHTML(shop.logo_url || "🏪")}</span>`;
  return `<article class="manager-row admin-shop-row">
    ${image}
    <span class="manager-row-main">
      <strong>${escapeHTML(shop.name)} · ${escapeHTML(shop.category)}</strong>
      <small>${escapeHTML(shop.area || "Area not set")}${shop.district ? `, ${escapeHTML(shop.district)}` : ""} · ${escapeHTML(shop.phone || "")} · ${escapeHTML(shop.upi_id || "")}</small>
      <small>${escapeHTML(shop.tagline || "No description")} · ${shop.is_active ? "Open" : "Paused"} · ${escapeHTML(review)}</small>
    </span>
    <span class="manager-row-actions">
      ${pending ? `<button class="small-button admin-approve" type="button" data-review-shop="${escapeHTML(shop.id)}" data-review-status="approved">Approve</button><button class="small-button danger" type="button" data-review-shop="${escapeHTML(shop.id)}" data-review-status="rejected">Reject</button>` : ""}
      ${!pending && review === "approved" ? `<button class="small-button" type="button" data-toggle-shop="${escapeHTML(shop.id)}" data-next-active="${!shop.is_active}">${shop.is_active ? "Pause" : "Resume"}</button>` : ""}
      ${!pending && review === "rejected" ? `<button class="small-button" type="button" data-review-shop="${escapeHTML(shop.id)}" data-review-status="approved">Approve</button>` : ""}
    </span>
  </article>`;
}

async function loadDashboard() {
  if (!currentUser) return;
  const targets = ["admin-pending", "admin-shops", "admin-orders"];
  targets.forEach((id) => { byId(id).innerHTML = `<p class="manager-empty">Loading…</p>`; });
  const [shopsResult, ordersResult, shopCountResult, orderCountResult] = await Promise.all([
    supabaseClient.from("businesses").select("*").order("created_at", { ascending: false }),
    supabaseClient.from("orders").select("*, order_items(*), businesses(name)").order("created_at", { ascending: false }).limit(200),
    supabaseClient.from("businesses").select("*", { count: "exact", head: true }),
    supabaseClient.from("orders").select("*", { count: "exact", head: true })
  ]);
  const error = shopsResult.error || ordersResult.error || shopCountResult.error || orderCountResult.error;
  if (error) throw new Error(`Couldn't load admin data: ${error.message}`);
  const shops = shopsResult.data || [];
  const orders = ordersResult.data || [];
  const pending = shops.filter((shop) => (shop.review_status || "approved") === "pending");
  byId("admin-metrics").innerHTML = `
    <div class="admin-metric"><span>All shops</span><strong>${shopCountResult.count || 0}</strong></div>
    <div class="admin-metric"><span>Need review</span><strong>${pending.length}</strong></div>
    <div class="admin-metric"><span>All orders</span><strong>${orderCountResult.count || 0}</strong></div>
    <div class="admin-metric"><span>Completed sales · latest ${orders.length}</span><strong>${money(orders.filter((order) => order.status === "completed").reduce((sum, order) => sum + Number(order.total), 0))}</strong></div>`;
  byId("admin-pending-count").textContent = pending.length ? `(${pending.length})` : "";
  byId("admin-pending").innerHTML = pending.length
    ? pending.map((shop) => shopCard(shop, true)).join("")
    : `<p class="manager-empty">No shops waiting for approval.</p>`;
  byId("admin-shops").innerHTML = shops.length
    ? shops.map((shop) => shopCard(shop)).join("")
    : `<p class="manager-empty">No shops have been listed yet.</p>`;
  byId("admin-orders").innerHTML = orders.length ? orders.map((order) => `
    <article class="manager-row order-row">
      <span class="manager-row-main">
        <strong>${money(order.total)} · ${escapeHTML(order.customer_name)}</strong>
        <small>${escapeHTML(order.businesses?.name || "Shop")} · ${(order.order_items || []).map((item) => `${item.quantity} × ${escapeHTML(item.product_name)}`).join(", ")}</small>
        <small>${escapeHTML(order.customer_phone)} · ${escapeHTML(order.delivery_address)}</small>
        <small>${escapeHTML(new Date(order.created_at).toLocaleString())} · UPI: ${order.payment_status === "merchant_confirmed" ? "merchant confirmed" : "not confirmed"}</small>
      </span>
      <span class="manager-row-actions"><select class="order-status" aria-label="Order status" data-admin-order-status="${escapeHTML(order.id)}">${statuses.map((status) => `<option value="${status}"${status === order.status ? " selected" : ""}>${status}</option>`).join("")}</select></span>
    </article>`).join("") : `<p class="manager-empty">No customer orders yet.</p>`;
}

async function refreshDashboard() {
  try {
    await loadDashboard();
  } catch (error) {
    ["admin-pending", "admin-shops", "admin-orders"].forEach((id) => {
      byId(id).innerHTML = `<p class="manager-empty">${escapeHTML(error.message)}</p>`;
    });
    showToast(error.message);
  }
}

function selectAdminTab(tab) {
  document.querySelectorAll("[data-admin-tab]").forEach((button) => {
    const selected = button.dataset.adminTab === tab;
    button.classList.toggle("active", selected);
    button.setAttribute("aria-selected", String(selected));
  });
  ["pending", "shops", "orders"].forEach((name) => {
    byId(`admin-${name}`).hidden = name !== tab;
  });
}

async function handleAdminAction(event) {
  const reviewButton = event.target.closest("[data-review-shop]");
  const toggleButton = event.target.closest("[data-toggle-shop]");
  const orderSelect = event.target.closest("[data-admin-order-status]");
  try {
    if (reviewButton) {
      reviewButton.disabled = true;
      const { error } = await supabaseClient.rpc("admin_review_business", {
        p_business_id: reviewButton.dataset.reviewShop,
        p_review_status: reviewButton.dataset.reviewStatus
      });
      if (error) throw error;
      showToast(reviewButton.dataset.reviewStatus === "approved" ? "Shop approved." : "Shop rejected.");
      await refreshDashboard();
    } else if (toggleButton) {
      toggleButton.disabled = true;
      const { error } = await supabaseClient.from("businesses")
        .update({ is_active: toggleButton.dataset.nextActive === "true" })
        .eq("id", toggleButton.dataset.toggleShop);
      if (error) throw error;
      showToast(toggleButton.dataset.nextActive === "true" ? "Shop resumed." : "Shop paused.");
      await refreshDashboard();
    } else if (orderSelect) {
      const { error } = await supabaseClient.from("orders")
        .update({ status: orderSelect.value }).eq("id", orderSelect.dataset.adminOrderStatus);
      if (error) throw error;
      showToast("Order status updated.");
      await refreshDashboard();
    }
  } catch (error) {
    showToast(`Action failed: ${error.message}`);
    await refreshDashboard();
  }
}

byId("admin-login-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const values = new FormData(form);
  button.disabled = true;
  byId("admin-auth-message").textContent = "";
  try {
    if (!supabaseClient) throw new Error("Supabase isn't configured. Check supabase-config.js.");
    const { data, error } = await supabaseClient.auth.signInWithPassword({
      email: String(values.get("email")).trim(),
      password: String(values.get("password"))
    });
    if (error) throw error;
    await openDashboard(data.user);
    if (byId("admin-workspace").hidden && !byId("admin-auth-message").textContent) {
      byId("admin-auth-message").textContent = "This account doesn't have admin access.";
    }
  } catch (error) {
    byId("admin-auth-message").textContent = error.message || "Couldn't sign in.";
  } finally {
    button.disabled = false;
  }
});

document.querySelector(".admin-page-tabs").addEventListener("click", (event) => {
  const button = event.target.closest("[data-admin-tab]");
  if (button) selectAdminTab(button.dataset.adminTab);
});
byId("admin-pending").addEventListener("click", handleAdminAction);
byId("admin-shops").addEventListener("click", handleAdminAction);
byId("admin-orders").addEventListener("change", handleAdminAction);
byId("admin-refresh").addEventListener("click", refreshDashboard);
byId("admin-sign-out").addEventListener("click", async () => {
  const { error } = await supabaseClient.auth.signOut();
  if (error) {
    showToast(`Couldn't sign out: ${error.message}`);
    return;
  }
  currentUser = null;
  showLogin();
});

supabaseClient?.auth.onAuthStateChange((event) => {
  if (event !== "SIGNED_OUT") return;
  currentUser = null;
  showLogin("Your session ended. Sign in again to continue.");
});

async function start() {
  if (!supabaseClient) {
    showLogin("Supabase isn't configured. Check supabase-config.js.");
    return;
  }
  const { data, error } = await supabaseClient.auth.getSession();
  if (error) {
    showLogin(`Couldn't restore your session: ${error.message}`);
    return;
  }
  if (data.session?.user) await openDashboard(data.session.user);
}

start();
