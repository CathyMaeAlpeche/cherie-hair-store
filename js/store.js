class CherieStore {
  constructor() {
    this.products = [];
    this.reviews = [];
    this.cart = JSON.parse(localStorage.getItem("cherie_cart")) || [];
    this.activeCategory = "All";
    this.searchQuery = "";
    this.init();
  }

  async init() {
    this.bindGlobalUI();
    this.renderGCashInfo();
    this.renderCart();
    await this.loadStoreData();
    this.renderFeaturedProducts();
    this.renderCatalog();
    this.renderReviews();
  }

  renderGCashInfo() {
    const qrImg = document.getElementById("gcash-qr-img");
    const accName = document.getElementById("gcash-acc-name");
    const accNum = document.getElementById("gcash-acc-number");
    if (qrImg) qrImg.src = CHERIE_CONFIG.GCASH_DETAILS.qrImageUrl;
    if (accName) accName.textContent = CHERIE_CONFIG.GCASH_DETAILS.accountName;
    if (accNum) accNum.textContent = CHERIE_CONFIG.GCASH_DETAILS.mobileNumber;
  }

  showToast(msg) {
    let toast = document.getElementById("toast");
    if (!toast) {
      toast = document.createElement("div");
      toast.id = "toast";
      toast.className = "toast";
      document.body.appendChild(toast);
    }
    toast.textContent = msg;
    toast.classList.add("show");
    setTimeout(() => toast.classList.remove("show"), 3500);
  }

  async loadStoreData() {
    if (!CHERIE_CONFIG.GAS_WEB_APP_URL || CHERIE_CONFIG.GAS_WEB_APP_URL.includes("YOUR_GOOGLE")) {
      this.products = FALLBACK_PRODUCTS;
      this.reviews = [
        { name: "Camille R.", rating: 5, product: "Étoile Pearl Claw Clip", comment: "Holds my thick waist-length hair all day without tugging!", date: "2026-10-12" },
        { name: "Sofia M.", rating: 5, product: "Velours Silk Scrunchie Trio", comment: "Zero creases even after sleeping with my hair tied up.", date: "2026-10-28" },
        { name: "Bianca L.", rating: 5, product: "Margaux Padded Velvet Headband", comment: "Super comfortable behind the ears. Pure luxury!", date: "2026-11-05" }
      ];
      return;
    }

    try {
      const res = await fetch(`${CHERIE_CONFIG.GAS_WEB_APP_URL}?action=all`);
      const json = await res.json();
      if (json.status === "success") {
        this.products = json.data.products || FALLBACK_PRODUCTS;
        this.reviews = json.data.reviews || [];
      }
    } catch (err) {
      console.warn("Using cached/fallback catalog:", err);
      this.products = FALLBACK_PRODUCTS;
    }
  }

  createProductCardHTML(product) {
    return `
      <article class="product-card">
        <div class="product-img-wrap">
          <span class="badge-cat">${product.category}</span>
          <img src="${product.image}" alt="${product.name} - CHÉRIE HAIR" loading="lazy">
        </div>
        <div class="product-body">
          <h3 class="product-title">${product.name}</h3>
          <p class="product-desc">${product.description}</p>
          <div class="product-footer">
            <span class="product-price">${CHERIE_CONFIG.CURRENCY}${Number(product.price).toLocaleString()}</span>
            <button class="btn btn-primary" style="padding:0.55rem 1.1rem;font-size:0.84rem;" onclick="store.addToCart('${product.id}')">
              Add to Bag
            </button>
          </div>
        </div>
      </article>
    `;
  }

  renderFeaturedProducts() {
    const container = document.getElementById("featured-products");
    if (!container) return;
    container.innerHTML = this.products.slice(0, 3).map(p => this.createProductCardHTML(p)).join("");
  }

  renderCatalog() {
    const container = document.getElementById("catalog-grid");
    if (!container) return;

    const filtered = this.products.filter(p => {
      const matchesCat = this.activeCategory === "All" || p.category === this.activeCategory;
      const matchesQuery = p.name.toLowerCase().includes(this.searchQuery) ||
                           p.description.toLowerCase().includes(this.searchQuery);
      return matchesCat && matchesQuery;
    });

    if (!filtered.length) {
      container.innerHTML = `<p style="grid-column:1/-1;text-align:center;color:var(--text-muted);">No hair accessories matched your filter.</p>`;
      return;
    }

    container.innerHTML = filtered.map(p => this.createProductCardHTML(p)).join("");
  }

  renderReviews() {
    const container = document.getElementById("reviews-grid");
    if (!container) return;

    container.innerHTML = this.reviews.slice(0, 6).map(r => `
      <div class="review-card">
        <div class="stars">${"★".repeat(r.rating || 5)}</div>
        <p>"${r.comment}"</p>
        <div class="review-meta">— ${r.name} • <em>${r.product}</em></div>
      </div>
    `).join("");
  }

  addToCart(productId) {
    const product = this.products.find(p => p.id === productId);
    if (!product) return;

    const existing = this.cart.find(item => item.id === productId);
    if (existing) {
      existing.qty += 1;
    } else {
      this.cart.push({ ...product, qty: 1 });
    }
    this.saveCart();
    this.openCart();
    this.showToast(`Added "${product.name}" to your bag.`);
  }

  updateQty(productId, delta) {
    const item = this.cart.find(i => i.id === productId);
    if (!item) return;
    item.qty += delta;
    if (item.qty <= 0) {
      this.cart = this.cart.filter(i => i.id !== productId);
    }
    this.saveCart();
  }

  saveCart() {
    localStorage.setItem("cherie_cart", JSON.stringify(this.cart));
    this.renderCart();
  }

  getOrderTotals() {
    const subtotal = this.cart.reduce((sum, i) => sum + i.price * i.qty, 0);
    const shipping = subtotal === 0 || subtotal >= CHERIE_CONFIG.FREE_SHIPPING_THRESHOLD
      ? 0
      : CHERIE_CONFIG.STANDARD_SHIPPING_FEE;
    return { subtotal, shipping, total: subtotal + shipping };
  }

  renderCart() {
    const countEl = document.getElementById("cart-count");
    const itemsEl = document.getElementById("cart-items-container");
    const totalEl = document.getElementById("cart-total-amount");
    const shipEl = document.getElementById("cart-shipping-amount");

    const totalQty = this.cart.reduce((sum, i) => sum + i.qty, 0);
    if (countEl) countEl.textContent = totalQty;

    if (!itemsEl || !totalEl) return;

    if (!this.cart.length) {
      itemsEl.innerHTML = `<p style="text-align:center;color:var(--text-muted);margin-top:2rem;">Your CHÉRIE HAIR bag is empty.</p>`;
      if (shipEl) shipEl.textContent = `${CHERIE_CONFIG.CURRENCY}0`;
      totalEl.textContent = `${CHERIE_CONFIG.CURRENCY}0`;
      return;
    }

    const { shipping, total } = this.getOrderTotals();
    if (shipEl) {
      shipEl.textContent = shipping === 0 ? "FREE" : `${CHERIE_CONFIG.CURRENCY}${shipping.toLocaleString()}`;
    }
    totalEl.textContent = `${CHERIE_CONFIG.CURRENCY}${total.toLocaleString()}`;

    itemsEl.innerHTML = this.cart.map(item => `
      <div class="cart-item">
        <img src="${item.image}" alt="${item.name}">
        <div style="flex:1;">
          <h4 style="font-size:1.05rem;">${item.name}</h4>
          <span style="font-size:0.88rem;color:var(--accent-rose-dark);font-weight:600;">
            ${CHERIE_CONFIG.CURRENCY}${(item.price * item.qty).toLocaleString()}
          </span>
          <div class="qty-controls">
            <button class="qty-btn" onclick="store.updateQty('${item.id}', -1)">-</button>
            <span>${item.qty}</span>
            <button class="qty-btn" onclick="store.updateQty('${item.id}', 1)">+</button>
          </div>
        </div>
      </div>
    `).join("");
  }

  openCart() {
    document.getElementById("cart-drawer")?.classList.add("open");
    document.getElementById("cart-backdrop")?.classList.add("open");
  }

  closeCart() {
    document.getElementById("cart-drawer")?.classList.remove("open");
    document.getElementById("cart-backdrop")?.classList.remove("open");
  }

  async submitGCashOrder(customer, gcashRef) {
    if (!this.cart.length) {
      this.showToast("Please add at least one item to checkout.");
      return;
    }

    const orderId = "CH-" + Date.now();
    const { total } = this.getOrderTotals();

    if (CHERIE_CONFIG.GAS_WEB_APP_URL && !CHERIE_CONFIG.GAS_WEB_APP_URL.includes("YOUR_GOOGLE")) {
      try {
        await fetch(CHERIE_CONFIG.GAS_WEB_APP_URL, {
          method: "POST",
          headers: { "Content-Type": "text/plain;charset=utf-8" },
          body: JSON.stringify({
            action: "createOrder",
            orderId,
            customer,
            items: this.cart,
            total,
            paymentMethod: "GCash QR",
            gcashRef,
            paymentStatus: "GCash Ref Submitted (Pending Verification)"
          })
        });
      } catch (err) {
        console.error("GDrive order log error:", err);
      }
    }

    this.cart = [];
    this.saveCart();
    document.getElementById("checkout-form")?.reset();
    this.closeCart();
    alert(`Order Confirmed!\n\nOrder ID: ${orderId}\nGCash Ref: ${gcashRef}\nTotal Paid: ${CHERIE_CONFIG.CURRENCY}${total.toLocaleString()}\n\nSave your Order ID to track your delivery on the Contact & Track page.`);
  }

  bindGlobalUI() {
    document.getElementById("mobile-toggle")?.addEventListener("click", () => {
      document.getElementById("nav-links")?.classList.toggle("open");
    });

    document.getElementById("open-cart-btn")?.addEventListener("click", () => this.openCart());
    document.getElementById("close-cart-btn")?.addEventListener("click", () => this.closeCart());
    document.getElementById("cart-backdrop")?.addEventListener("click", () => this.closeCart());

    document.querySelectorAll(".pill-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".pill-btn").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        this.activeCategory = btn.dataset.category;
        this.renderCatalog();
      });
    });

    document.getElementById("catalog-search")?.addEventListener("input", (e) => {
      this.searchQuery = e.target.value.toLowerCase();
      this.renderCatalog();
    });

    document.getElementById("checkout-form")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const btn = e.target.querySelector("button[type='submit']");
      btn.disabled = true;
      btn.textContent = "Submitting Order...";
      await this.submitGCashOrder(
        {
          name: document.getElementById("cust-name").value,
          email: document.getElementById("cust-email").value,
          phone: document.getElementById("cust-phone").value,
          address: document.getElementById("cust-address").value
        },
        document.getElementById("gcash-ref").value.trim()
      );
      btn.disabled = false;
      btn.textContent = "Confirm GCash Order";
    });

    document.getElementById("review-form")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const reviewPayload = {
        action: "addReview",
        name: document.getElementById("rev-name").value,
        product: document.getElementById("rev-product").value,
        rating: document.getElementById("rev-rating").value,
        comment: document.getElementById("rev-comment").value
      };

      this.reviews.unshift(reviewPayload);
      this.renderReviews();
      e.target.reset();
      this.showToast("Thank you! Your review has been published.");

      if (CHERIE_CONFIG.GAS_WEB_APP_URL && !CHERIE_CONFIG.GAS_WEB_APP_URL.includes("YOUR_GOOGLE")) {
        fetch(CHERIE_CONFIG.GAS_WEB_APP_URL, {
          method: "POST",
          headers: { "Content-Type": "text/plain;charset=utf-8" },
          body: JSON.stringify(reviewPayload)
        });
      }
    });

    document.getElementById("track-order-form")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const orderId = document.getElementById("track-order-id").value.trim();
      const resultEl = document.getElementById("track-order-result");
      resultEl.textContent = "Searching Google Drive order records...";

      if (!CHERIE_CONFIG.GAS_WEB_APP_URL || CHERIE_CONFIG.GAS_WEB_APP_URL.includes("YOUR_GOOGLE")) {
        resultEl.innerHTML = `<strong>Demo Status for ${orderId}:</strong> Processing & Preparing for Dispatch.`;
        return;
      }

      const res = await fetch(`${CHERIE_CONFIG.GAS_WEB_APP_URL}?action=trackOrder&orderId=${encodeURIComponent(orderId)}`);
      const json = await res.json();
      if (json.data?.order) {
        const o = json.data.order;
        resultEl.innerHTML = `<strong>Order ${o.orderId}</strong> • Status: <span style="color:var(--accent-rose-dark);font-weight:600;">${o.fulfillmentStatus}</span> (${o.paymentStatus})`;
      } else {
        resultEl.textContent = "Order ID not found. Please check your order confirmation.";
      }
    });
  }
}

const store = new CherieStore();
