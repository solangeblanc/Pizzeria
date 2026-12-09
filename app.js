"use strict";

const PRODUCTS = [
  {
    id: "cherry-basilico",
    name: "Cherry & Basilico",
    desc: "Tomates cherry amarillos y rojos asados, mozzarella fior di latte y hojas de albahaca fresca.",
    price: 12900,
    category: "veggie",
    badge: "Vegetariana",
    img: "./assets/albahaca.jpeg"
  },
  {
    id: "aceitunas-negras",
    name: "Oliva Nera & Albahaca",
    desc: "Masa dorada con aceitunas negras, tomate, queso fundido y albahaca fresca en cada porción.",
    price: 12400,
    category: "clasicas",
    badge: "Clásica",
    img: "./assets/aceitunasNegra.jpg"
  },
  {
    id: "tropical-anana",
    name: "Tropicale con Ananá",
    desc: "Base de tomate y mozzarella con trozos de ananá dorados al horno y toque especiado.",
    price: 13200,
    category: "especiales",
    badge: "Especial",
    img: "./assets/anana.jpg"
  },
  {
    id: "margherita-verace",
    name: "Margherita Verace",
    desc: "Salsa de tomate natural, mozzarella fundida, albahaca y aceite de oliva extra virgen.",
    price: 11500,
    category: "clasicas",
    badge: "Clásica",
    img: "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=700&q=80"
  },
  {
    id: "quattro-formaggi",
    name: "Quattro Formaggi",
    desc: "Fior di latte, gorgonzola, provolone y queso estacionado con masa madurada 48 horas.",
    price: 14200,
    category: "veggie",
    badge: "Vegetariana",
    img: "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=700&q=80"
  },
  {
    id: "burrata-prosciutto",
    name: "Burrata & Prosciutto",
    desc: "Burrata fresca, jamón crudo, rúcula y toque de oliva sobre base crocante al horno.",
    price: 16400,
    category: "especiales",
    badge: "Gourmet",
    img: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=700&q=80"
  },
  {
    id: "volcan-chocolate",
    name: "Volcán de Chocolate",
    desc: "Bizcocho tibio de chocolate con centro fundido, frutillas frescas y salsa de cacao.",
    price: 7500,
    category: "postres",
    badge: "Tibio",
    img: "./assets/volcan.jpg"
  },
  {
    id: "copa-dulce-cerezas",
    name: "Copa Dulce & Cerezas",
    desc: "Capas cremosas con galletitas de cacao, dulce y cerezas frescas servidas en copa.",
    price: 6800,
    category: "postres",
    badge: "Postre",
    img: "./assets/copa.jpg"
  }
];

const STORAGE_KEYS = {
  CART: "tuttipizzas_cart_v2",
  COUPON: "tuttipizzas_coupon_v2",
  USERS: "tuttipizzas_users_v2",
  SESSION: "tuttipizzas_session_v2",
  ORDERS: "tuttipizzas_orders_v2"
};

const VALID_COUPONS = {
  TUTTI10: 0.1,
  BIENVENIDO15: 0.15
};

const FREE_SHIPPING_THRESHOLD = 25000;
const SHIPPING_COST = 2200;

let state = {
  category: "all",
  search: "",
  sort: "featured",
  cart: [],
  coupon: null,
  users: [],
  sessionUser: null,
  orders: []
};

function escapeHTML(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function formatARS(amount) {
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0
  }).format(amount);
}

function safeReadStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function safeWriteStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.warn("No se pudo guardar en localStorage:", err);
  }
}

async function hashPasswordSHA256(plainText) {
  const encoder = new TextEncoder();
  const data = encoder.encode(plainText);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function showToast(message) {
  const toastEl = document.getElementById("appToast");
  const bodyEl = document.getElementById("appToastBody");
  if (!toastEl || !bodyEl || !window.bootstrap) return;
  bodyEl.textContent = message;
  const toast = window.bootstrap.Toast.getOrCreateInstance(toastEl, { delay: 2500 });
  toast.show();
}

function getFilteredProducts() {
  let list = [...PRODUCTS];

  if (state.category !== "all") {
    list = list.filter((p) => p.category === state.category);
  }

  if (state.search.trim() !== "") {
    const term = state.search.trim().toLowerCase();
    list = list.filter(
      (p) => p.name.toLowerCase().includes(term) || p.desc.toLowerCase().includes(term)
    );
  }

  if (state.sort === "price-asc") {
    list.sort((a, b) => a.price - b.price);
  } else if (state.sort === "price-desc") {
    list.sort((a, b) => b.price - a.price);
  }

  return list;
}

function renderProducts() {
  const grid = document.getElementById("menuGrid");
  if (!grid) return;

  const items = getFilteredProducts();

  if (items.length === 0) {
    grid.innerHTML = `
      <div class="col-12 text-center py-5">
        <p class="tp-muted mb-2">No encontramos productos con ese filtro.</p>
        <button type="button" id="resetFiltersBtn" class="btn btn-outline-dark btn-sm rounded-pill">
          Ver toda la carta
        </button>
      </div>
    `;
    document.getElementById("resetFiltersBtn")?.addEventListener("click", () => {
      state.category = "all";
      state.search = "";
      state.sort = "featured";
      document.getElementById("searchInput").value = "";
      document.getElementById("sortSelect").value = "featured";
      document.querySelectorAll(".tp-filter-btn").forEach((b) => {
        b.classList.toggle("active", b.dataset.category === "all");
      });
      renderProducts();
    });
    return;
  }

  grid.innerHTML = items
    .map(
      (item) => `
      <div class="col-sm-6 col-lg-3">
        <article class="card h-100 border-0 shadow-sm rounded-4 overflow-hidden tp-pizza-card">
          <img src="${escapeHTML(item.img)}" alt="${escapeHTML(item.name)}" class="tp-pizza-img" loading="lazy" />
          <div class="card-body d-flex flex-column">
            <div class="mb-2">
              <span class="badge tp-badge-basil">${escapeHTML(item.badge)}</span>
            </div>
            <h3 class="h6 fw-bold mb-1">${escapeHTML(item.name)}</h3>
            <p class="tp-muted small mb-2">${escapeHTML(item.desc)}</p>

            <input
              type="text"
              class="form-control form-control-sm mb-3 tp-item-note"
              maxlength="60"
              placeholder="Nota opcional (ej. sin cebolla)"
              aria-label="Nota para ${escapeHTML(item.name)}"
            />

            <div class="d-flex justify-content-between align-items-center pt-2 border-top mt-auto">
              <span class="fw-bold text-danger">${formatARS(item.price)}</span>
              <button
                type="button"
                class="btn tp-btn-primary btn-sm rounded-pill px-3 add-to-cart-btn"
                data-id="${escapeHTML(item.id)}"
              >
                + Agregar
              </button>
            </div>
          </div>
        </article>
      </div>
    `
    )
    .join("");
}

function calculateTotals() {
  const subtotal = state.cart.reduce((acc, entry) => {
    const prod = PRODUCTS.find((p) => p.id === entry.id);
    return prod ? acc + prod.price * entry.qty : acc;
  }, 0);

  const discountRate = state.coupon && VALID_COUPONS[state.coupon] ? VALID_COUPONS[state.coupon] : 0;
  const discount = Math.round(subtotal * discountRate);
  const afterDiscount = Math.max(0, subtotal - discount);
  const shipping = afterDiscount === 0 || afterDiscount >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_COST;
  const total = afterDiscount + shipping;

  return { subtotal, discount, shipping, total };
}

function addToCart(productId, note = "") {
  const product = PRODUCTS.find((p) => p.id === productId);
  if (!product) return;

  const cleanNote = note.trim().slice(0, 60);
  const existing = state.cart.find((item) => item.id === productId && (item.note || "") === cleanNote);

  if (existing) {
    existing.qty = Math.min(20, existing.qty + 1);
  } else {
    state.cart.push({ id: productId, qty: 1, note: cleanNote });
  }

  safeWriteStorage(STORAGE_KEYS.CART, state.cart);
  renderCart();
  showToast(`Agregaste ${product.name} al pedido`);
}

function updateCartIndexQty(index, delta) {
  const entry = state.cart[index];
  if (!entry) return;

  const nextQty = entry.qty + delta;
  if (nextQty <= 0) {
    state.cart.splice(index, 1);
  } else {
    entry.qty = Math.min(20, nextQty);
  }

  safeWriteStorage(STORAGE_KEYS.CART, state.cart);
  renderCart();
}

function renderCart() {
  const container = document.getElementById("cartItemsContainer");
  const badge = document.getElementById("cartBadge");
  const fabBadge = document.getElementById("fabCartBadge");
  const checkoutBtn = document.getElementById("checkoutBtn");

  const totalCount = state.cart.reduce((sum, item) => sum + item.qty, 0);
  if (badge) badge.textContent = String(totalCount);
  if (fabBadge) fabBadge.textContent = String(totalCount);
  if (checkoutBtn) checkoutBtn.disabled = totalCount === 0;

  if (container) {
    if (state.cart.length === 0) {
      container.innerHTML = `
        <div class="text-center py-5 text-muted">
          <p class="mb-1 fw-semibold">Tu carrito está vacío</p>
          <small>Agregá pizzas o postres desde la carta para empezar.</small>
        </div>
      `;
    } else {
      container.innerHTML = state.cart
        .map((entry, idx) => {
          const prod = PRODUCTS.find((p) => p.id === entry.id);
          if (!prod) return "";
          return `
            <div class="d-flex align-items-center gap-3 py-2 border-bottom">
              <img src="${escapeHTML(prod.img)}" alt="${escapeHTML(prod.name)}" width="54" height="54" class="rounded-3 object-fit-cover" />
              <div class="flex-grow-1 min-w-0">
                <div class="fw-semibold small text-truncate">${escapeHTML(prod.name)}</div>
                ${
                  entry.note
                    ? `<div class="text-danger fst-italic text-truncate" style="font-size:0.75rem;">Nota: ${escapeHTML(entry.note)}</div>`
                    : ""
                }
                <div class="text-muted small">${formatARS(prod.price * entry.qty)}</div>
              </div>
              <div class="btn-group btn-group-sm" role="group" aria-label="Cantidad">
                <button type="button" class="btn btn-outline-secondary cart-qty-btn" data-index="${idx}" data-delta="-1">-</button>
                <span class="btn btn-light disabled fw-bold text-dark">${entry.qty}</span>
                <button type="button" class="btn btn-outline-secondary cart-qty-btn" data-index="${idx}" data-delta="1">+</button>
              </div>
            </div>
          `;
        })
        .join("");
    }
  }

  const { subtotal, discount, shipping, total } = calculateTotals();
  document.getElementById("cartSubtotal").textContent = formatARS(subtotal);
  document.getElementById("cartDiscount").textContent = `-${formatARS(discount)}`;
  document.getElementById("cartShipping").textContent = shipping === 0 ? "Gratis" : formatARS(shipping);
  document.getElementById("cartTotal").textContent = formatARS(total);
}

function showAuthAlert(message, type = "danger") {
  const alertEl = document.getElementById("authAlert");
  if (!alertEl) return;
  alertEl.className = `alert alert-${type} small py-2`;
  alertEl.textContent = message;
  alertEl.classList.remove("d-none");
}

function hideAuthAlert() {
  document.getElementById("authAlert")?.classList.add("d-none");
}

function updateAccountUI() {
  const navLabel = document.getElementById("accountNavLabel");
  const guestView = document.getElementById("guestAuthView");
  const profileView = document.getElementById("userProfileView");
  const editForm = document.getElementById("editProfileForm");

  editForm?.classList.add("d-none");

  if (!state.sessionUser) {
    if (navLabel) navLabel.textContent = "Ingresar";
    guestView?.classList.remove("d-none");
    profileView?.classList.add("d-none");
    return;
  }

  const firstName = state.sessionUser.name.split(" ")[0];
  if (navLabel) navLabel.textContent = firstName;
  guestView?.classList.add("d-none");
  profileView?.classList.remove("d-none");

  document.getElementById("profileName").textContent = state.sessionUser.name;
  document.getElementById("profileEmail").textContent = state.sessionUser.email;
  document.getElementById("profileAddress").textContent = `Dirección: ${state.sessionUser.address}`;

  const historyList = document.getElementById("orderHistoryList");
  const userOrders = state.orders.filter((o) => o.userEmail === state.sessionUser.email);

  if (userOrders.length === 0) {
    historyList.innerHTML = `<p class="small text-muted mb-0">Todavía no realizaste pedidos con esta cuenta.</p>`;
  } else {
    historyList.innerHTML = userOrders
      .map(
        (order) => `
        <div class="p-2.5 border rounded-3 mb-2 small bg-white">
          <div class="d-flex justify-content-between fw-bold">
            <span>Pedido #${escapeHTML(order.id)}</span>
            <span class="text-danger">${formatARS(order.total)}</span>
          </div>
          <div class="text-muted">${escapeHTML(order.date)} · ${escapeHTML(order.payment)}</div>
          <div class="text-truncate mt-1">${escapeHTML(order.summary)}</div>
          ${
            Array.isArray(order.items) && order.items.length > 0
              ? `<button type="button" class="btn btn-outline-dark btn-sm rounded-pill py-0 px-2 mt-2 reorder-btn" data-order-id="${escapeHTML(order.id)}">
                  Volver a pedir
                </button>`
              : ""
          }
        </div>
      `
      )
      .join("");
  }
}

document.addEventListener("DOMContentLoaded", () => {
  state.cart = safeReadStorage(STORAGE_KEYS.CART, []);
  state.users = safeReadStorage(STORAGE_KEYS.USERS, []);
  state.orders = safeReadStorage(STORAGE_KEYS.ORDERS, []);

  const savedCoupon = safeReadStorage(STORAGE_KEYS.COUPON, null);
  if (savedCoupon && VALID_COUPONS[savedCoupon]) {
    state.coupon = savedCoupon;
    const couponInput = document.getElementById("couponInput");
    const feedback = document.getElementById("couponFeedback");
    if (couponInput) couponInput.value = savedCoupon;
    if (feedback) {
      feedback.className = "small text-success";
      feedback.textContent = `Cupón ${savedCoupon} activo (${VALID_COUPONS[savedCoupon] * 100}% OFF).`;
    }
  }

  const savedEmail = safeReadStorage(STORAGE_KEYS.SESSION, null);
  if (savedEmail) {
    state.sessionUser = state.users.find((u) => u.email === savedEmail) || null;
  }

  if (window.lucide?.createIcons) {
    window.lucide.createIcons();
  }

  renderProducts();
  renderCart();
  updateAccountUI();

  // Filtros, búsqueda y ordenamiento
  document.querySelectorAll(".tp-filter-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".tp-filter-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      state.category = btn.dataset.category;
      renderProducts();
    });
  });

  document.getElementById("searchInput")?.addEventListener("input", (e) => {
    state.search = e.target.value;
    renderProducts();
  });

  document.getElementById("sortSelect")?.addEventListener("change", (e) => {
    state.sort = e.target.value;
    renderProducts();
  });

  // Agregar al carrito leyendo nota opcional de la tarjeta
  document.getElementById("menuGrid")?.addEventListener("click", (e) => {
    const btn = e.target.closest(".add-to-cart-btn");
    if (!btn) return;
    const card = btn.closest(".card");
    const noteInput = card?.querySelector(".tp-item-note");
    const noteValue = noteInput ? noteInput.value : "";
    addToCart(btn.dataset.id, noteValue);
    if (noteInput) noteInput.value = "";
  });

  // Modificar cantidad en carrito
  document.getElementById("cartItemsContainer")?.addEventListener("click", (e) => {
    const btn = e.target.closest(".cart-qty-btn");
    if (btn) updateCartIndexQty(Number(btn.dataset.index), Number(btn.dataset.delta));
  });

  // Vaciar carrito y cupón
  document.getElementById("clearCartBtn")?.addEventListener("click", () => {
    state.cart = [];
    state.coupon = null;
    safeWriteStorage(STORAGE_KEYS.CART, state.cart);
    localStorage.removeItem(STORAGE_KEYS.COUPON);
    const couponInput = document.getElementById("couponInput");
    const feedback = document.getElementById("couponFeedback");
    if (couponInput) couponInput.value = "";
    if (feedback) feedback.textContent = "";
    renderCart();
    showToast("Carrito vaciado");
  });

  // Aplicar cupón persistente
  document.getElementById("applyCouponBtn")?.addEventListener("click", () => {
    const code = document.getElementById("couponInput").value.trim().toUpperCase();
    const feedback = document.getElementById("couponFeedback");

    if (VALID_COUPONS[code]) {
      state.coupon = code;
      safeWriteStorage(STORAGE_KEYS.COUPON, code);
      feedback.className = "small text-success";
      feedback.textContent = `Cupón ${code} aplicado (${VALID_COUPONS[code] * 100}% OFF).`;
      renderCart();
    } else {
      state.coupon = null;
      localStorage.removeItem(STORAGE_KEYS.COUPON);
      feedback.className = "small text-danger";
      feedback.textContent = "Cupón inválido. Probá con TUTTI10.";
      renderCart();
    }
  });

  // Consulta de eventos
  document.getElementById("eventInquiryForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("eventName").value.trim();
    const guests = Number(document.getElementById("eventGuests").value);
    const eventType = document.getElementById("eventType").value;
    const feedback = document.getElementById("eventFeedback");

    if (name.length < 2 || !Number.isFinite(guests) || guests < 5) {
      feedback.className = "small mt-2 text-danger";
      feedback.textContent = "Ingresá tu nombre y una cantidad de invitados desde 5 personas.";
      return;
    }

    feedback.className = "small mt-2 text-success fw-semibold";
    feedback.textContent = `¡Listo, ${name}! Registramos tu consulta de ${escapeHTML(eventType)} para ${guests} invitados.`;
    e.target.reset();
  });

  // Registro con hash SHA-256
  document.getElementById("registerForm")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    hideAuthAlert();

    const form = e.target;
    const name = form.name.value.trim();
    const email = form.email.value.trim().toLowerCase();
    const address = form.address.value.trim();
    const password = form.password.value;

    if (name.length < 2 || !email.includes("@") || address.length < 5 || password.length < 6) {
      showAuthAlert("Completá todos los campos correctamente (clave de al menos 6 caracteres).");
      return;
    }

    if (state.users.some((u) => u.email === email)) {
      showAuthAlert("Ya existe una cuenta registrada con ese email.");
      return;
    }

    const passwordHash = await hashPasswordSHA256(password);
    const newUser = { name, email, address, passwordHash };

    state.users.push(newUser);
    state.sessionUser = newUser;
    safeWriteStorage(STORAGE_KEYS.USERS, state.users);
    safeWriteStorage(STORAGE_KEYS.SESSION, email);

    form.reset();
    updateAccountUI();
    showToast(`¡Bienvenido/a, ${name}!`);
  });

  // Login verificando hash SHA-256
  document.getElementById("loginForm")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    hideAuthAlert();

    const form = e.target;
    const email = form.email.value.trim().toLowerCase();
    const password = form.password.value;
    const passwordHash = await hashPasswordSHA256(password);

    const user = state.users.find((u) => u.email === email && u.passwordHash === passwordHash);
    if (!user) {
      showAuthAlert("Email o contraseña incorrectos.");
      return;
    }

    state.sessionUser = user;
    safeWriteStorage(STORAGE_KEYS.SESSION, user.email);
    form.reset();
    updateAccountUI();
    showToast(`Hola de nuevo, ${user.name.split(" ")[0]}`);
  });

  // Editar perfil
  document.getElementById("toggleEditProfileBtn")?.addEventListener("click", () => {
    if (!state.sessionUser) return;
    document.getElementById("editProfileName").value = state.sessionUser.name;
    document.getElementById("editProfileAddress").value = state.sessionUser.address;
    document.getElementById("editProfileForm")?.classList.remove("d-none");
  });

  document.getElementById("cancelEditProfileBtn")?.addEventListener("click", () => {
    document.getElementById("editProfileForm")?.classList.add("d-none");
  });

  document.getElementById("editProfileForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!state.sessionUser) return;

    const newName = document.getElementById("editProfileName").value.trim();
    const newAddress = document.getElementById("editProfileAddress").value.trim();

    if (newName.length < 2 || newAddress.length < 5) {
      showToast("Completá un nombre y dirección válidos");
      return;
    }

    state.sessionUser.name = newName;
    state.sessionUser.address = newAddress;
    state.users = state.users.map((u) =>
      u.email === state.sessionUser.email ? { ...u, name: newName, address: newAddress } : u
    );

    safeWriteStorage(STORAGE_KEYS.USERS, state.users);
    updateAccountUI();
    showToast("Datos de perfil actualizados");
  });

  // Volver a pedir desde historial
  document.getElementById("orderHistoryList")?.addEventListener("click", (e) => {
    const btn = e.target.closest(".reorder-btn");
    if (!btn) return;

    const order = state.orders.find((o) => o.id === btn.dataset.orderId);
    if (!order || !Array.isArray(order.items)) return;

    order.items.forEach((item) => {
      const prod = PRODUCTS.find((p) => p.id === item.id);
      if (!prod) return;
      const existing = state.cart.find((c) => c.id === item.id && (c.note || "") === (item.note || ""));
      if (existing) {
        existing.qty = Math.min(20, existing.qty + item.qty);
      } else {
        state.cart.push({ id: item.id, qty: item.qty, note: item.note || "" });
      }
    });

    safeWriteStorage(STORAGE_KEYS.CART, state.cart);
    renderCart();

    const authModal = window.bootstrap.Modal.getInstance(document.getElementById("authModal"));
    authModal?.hide();
    const cartCanvas = window.bootstrap.Offcanvas.getOrCreateInstance(document.getElementById("cartOffcanvas"));
    cartCanvas.show();
    showToast(`Productos del pedido #${order.id} cargados al carrito`);
  });

  document.getElementById("logoutBtn")?.addEventListener("click", () => {
    state.sessionUser = null;
    localStorage.removeItem(STORAGE_KEYS.SESSION);
    updateAccountUI();
    showToast("Sesión cerrada");
  });

  // Checkout
  document.getElementById("checkoutBtn")?.addEventListener("click", () => {
    if (state.sessionUser) {
      document.getElementById("checkoutName").value = state.sessionUser.name;
      document.getElementById("checkoutAddress").value = state.sessionUser.address;
    }
    const cartCanvas = window.bootstrap.Offcanvas.getInstance(document.getElementById("cartOffcanvas"));
    cartCanvas?.hide();

    const checkoutModal = window.bootstrap.Modal.getOrCreateInstance(document.getElementById("checkoutModal"));
    checkoutModal.show();
  });

  document.getElementById("checkoutForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("checkoutName").value.trim();
    const address = document.getElementById("checkoutAddress").value.trim();
    const payment = document.getElementById("checkoutPayment").value;

    if (name.length < 2 || address.length < 5) {
      showToast("Revisá el nombre y la dirección de entrega");
      return;
    }

    const { total } = calculateTotals();
    const summary = state.cart
      .map((entry) => {
        const prod = PRODUCTS.find((p) => p.id === entry.id);
        if (!prod) return "";
        return entry.note ? `${entry.qty}x ${prod.name} (${entry.note})` : `${entry.qty}x ${prod.name}`;
      })
      .filter(Boolean)
      .join(", ");

    const newOrder = {
      id: Math.random().toString(36).substring(2, 7).toUpperCase(),
      userEmail: state.sessionUser ? state.sessionUser.email : "invitado",
      customerName: name,
      address,
      payment,
      summary,
      items: state.cart.map((c) => ({ ...c })),
      total,
      date: new Date().toLocaleDateString("es-AR")
    };

    state.orders.unshift(newOrder);
    safeWriteStorage(STORAGE_KEYS.ORDERS, state.orders);

    state.cart = [];
    state.coupon = null;
    safeWriteStorage(STORAGE_KEYS.CART, state.cart);
    localStorage.removeItem(STORAGE_KEYS.COUPON);

    const couponInput = document.getElementById("couponInput");
    const couponFeedback = document.getElementById("couponFeedback");
    if (couponInput) couponInput.value = "";
    if (couponFeedback) couponFeedback.textContent = "";

    renderCart();
    updateAccountUI();

    const checkoutModal = window.bootstrap.Modal.getInstance(document.getElementById("checkoutModal"));
    checkoutModal?.hide();
    e.target.reset();

    document.getElementById("successOrderId").textContent = newOrder.id;
    document.getElementById("successOrderSummary").textContent = newOrder.summary;
    document.getElementById("successOrderAddress").textContent = newOrder.address;
    document.getElementById("successOrderPayment").textContent = newOrder.payment;
    document.getElementById("successOrderTotal").textContent = formatARS(newOrder.total);

    const successModal = window.bootstrap.Modal.getOrCreateInstance(document.getElementById("orderSuccessModal"));
    successModal.show();
  });
});