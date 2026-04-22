(function () {
  "use strict";

  const STORAGE_KEY = "boi_forte_cart_v1";
  const products = window.BOI_FORTE_PRODUCTS || [];
  const categories = window.BOI_FORTE_CATEGORIES || [];
  const cfg = window.BOI_FORTE_CONFIG || {};

  function $(sel, root) {
    return (root || document).querySelector(sel);
  }

  function formatMoney(n) {
    return n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  }

  function getProduct(id) {
    return products.find((p) => p.id === id);
  }

  function makeLineKey(productId, weightKg, extraIds) {
    const ex = [...extraIds].sort().join(",");
    return `${productId}::${weightKg}::${ex}`;
  }

  function lineUnitPrice(product, weightKg, extrasList) {
    let total =
      product.priceMode === "fixed" ? product.price : product.price * weightKg;
    extrasList.forEach((e) => {
      total += e.price;
    });
    return total;
  }

  function priceTagHtml(p) {
    if (p.priceMode === "fixed") {
      const u = p.unitLabel ? ` / ${p.unitLabel}` : "";
      return `${formatMoney(p.price)} <small>${u}</small>`;
    }
    return `${formatMoney(p.price)} <small>/ kg</small>`;
  }

  function weightLabel(p, weightKg) {
    if (p.priceMode === "fixed") return p.unitLabel || "unidade";
    return `${weightKg} kg`;
  }

  function getCart() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  function saveCart(lines) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
    updateCartBadge();
  }

  function updateCartBadge() {
    const badge = $("#cart-badge");
    if (!badge) return;
    const n = getCart().reduce((s, l) => s + l.qty, 0);
    if (n > 0) {
      badge.hidden = false;
      badge.textContent = "(" + n + ")";
    } else {
      badge.hidden = true;
    }
  }

  function addToCart(productId, weightKg, extraIds, qty) {
    const product = getProduct(productId);
    if (!product) return;
    const extras = (product.extras || []).filter((e) => extraIds.includes(e.id));
    const key = makeLineKey(productId, weightKg, extraIds);
    const lines = getCart();
    const existing = lines.find((l) => l.key === key);
    if (existing) existing.qty += qty;
    else
      lines.push({
        key,
        productId,
        weightKg,
        extraIds,
        qty,
      });
    saveCart(lines);
  }

  function setLineQty(key, qty) {
    let lines = getCart();
    if (qty <= 0) lines = lines.filter((l) => l.key !== key);
    else {
      const line = lines.find((l) => l.key === key);
      if (line) line.qty = qty;
    }
    saveCart(lines);
    if (location.hash.startsWith("#/carrinho")) renderCart();
    if (location.hash.startsWith("#/checkout")) renderCheckoutSummary();
  }

  function cartTotal() {
    let total = 0;
    getCart().forEach((line) => {
      const p = getProduct(line.productId);
      if (!p) return;
      const extras = (p.extras || []).filter((e) => line.extraIds.includes(e.id));
      total += lineUnitPrice(p, line.weightKg, extras) * line.qty;
    });
    return total;
  }

  let activeCategory = categories[0]?.id || "all";

  function renderCategoryTabs() {
    const wrap = $("#category-tabs");
    if (!wrap) return;
    const allBtn = document.createElement("button");
    allBtn.type = "button";
    allBtn.className = "tab" + (activeCategory === "all" ? " is-active" : "");
    allBtn.textContent = "Todos";
    allBtn.addEventListener("click", () => {
      activeCategory = "all";
      renderCategoryTabs();
      renderProductGrid();
    });
    wrap.innerHTML = "";
    wrap.appendChild(allBtn);
    categories.forEach((c) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "tab" + (activeCategory === c.id ? " is-active" : "");
      b.textContent = c.label;
      b.addEventListener("click", () => {
        activeCategory = c.id;
        renderCategoryTabs();
        renderProductGrid();
      });
      wrap.appendChild(b);
    });
  }

  function renderProductGrid() {
    const grid = $("#product-grid");
    if (!grid) return;
    const list =
      activeCategory === "all"
        ? products
        : products.filter((p) => p.category === activeCategory);
    grid.innerHTML = "";
    list.forEach((p) => {
      const card = document.createElement("article");
      card.className = "product-card";
      card.innerHTML = `
        <img class="product-card__img" src="${p.image}" alt="" loading="lazy" width="400" height="300" />
        <div class="product-card__body">
          <h3 class="product-card__name">${escapeHtml(p.name)}</h3>
          <p class="product-card__desc">${escapeHtml(p.shortDesc)}</p>
          <div class="product-card__row">
            <span class="price">${priceTagHtml(p)}</span>
            <a href="#/produto/${p.id}" class="btn btn--primary btn--sm">Ver detalhes</a>
          </div>
          <button type="button" class="btn btn--ghost btn--sm mt-1 btn-add-quick" data-id="${p.id}" style="width:100%;margin-top:0.75rem">
            Adicionar ao carrinho
          </button>
        </div>
      `;
      const quick = card.querySelector(".btn-add-quick");
      quick.addEventListener("click", () => {
        const w = p.priceMode === "fixed" ? 1 : p.weights[0] || 1;
        addToCart(p.id, w, [], 1);
        quick.textContent = "Adicionado!";
        setTimeout(() => {
          quick.textContent = "Adicionar ao carrinho";
        }, 1600);
        updateCartBadge();
      });
      grid.appendChild(card);
    });
  }

  function escapeHtml(s) {
    const d = document.createElement("div");
    d.textContent = s;
    return d.innerHTML;
  }

  function showView(name) {
    document.querySelectorAll(".view").forEach((v) => {
      v.classList.toggle("is-visible", v.dataset.view === name);
    });
    window.scrollTo(0, 0);
  }

  function parseHash() {
    const h = location.hash.replace(/^#\/?/, "") || "";
    if (h === "produtos") return { view: "home", scrollTo: "produtos" };
    if (h.startsWith("produto/")) {
      const id = h.slice("produto/".length).split("/")[0];
      return { view: "product", productId: id };
    }
    if (h === "carrinho") return { view: "cart" };
    if (h === "checkout") return { view: "checkout" };
    return { view: "home" };
  }

  function renderProductDetail(id) {
    const root = $("#product-detail");
    const p = getProduct(id);
    if (!root || !p) {
      if (root)
        root.innerHTML =
          "<p>Produto não encontrado. <a href='#/'>Voltar ao início</a></p>";
      return;
    }

    const weightOptions = (p.weights || [1])
      .map((w) => {
        const label = p.priceMode === "fixed" ? p.unitLabel || "Kit" : `${w} kg`;
        return `<option value="${w}">${label}</option>`;
      })
      .join("");

    const extrasHtml = (p.extras || [])
      .map(
        (ex) => `
      <label class="extra-item">
        <input type="checkbox" name="extra" value="${ex.id}" data-price="${ex.price}" />
        <span>${escapeHtml(ex.label)}</span>
        <span class="price">+ ${formatMoney(ex.price)}</span>
      </label>
    `
      )
      .join("");

    root.innerHTML = `
      <div class="product-page__grid">
        <div class="product-page__img">
          <img src="${p.image}" alt="${escapeHtml(p.name)}" width="800" height="600" />
        </div>
        <div>
          <h2>${escapeHtml(p.name)}</h2>
          <p class="price" style="font-size:1.5rem;margin:0.5rem 0 1rem">${priceTagHtml(p)}</p>
          <p style="color:var(--muted)">${escapeHtml(p.detail)}</p>
          <div class="option-group">
            <label for="sel-weight">${p.priceMode === "fixed" ? "Opção" : "Peso"}</label>
            <select id="sel-weight" class="select-like" ${p.weights && p.weights.length <= 1 ? "disabled" : ""}>${weightOptions}</select>
          </div>
          ${
            (p.extras || []).length
              ? `<div class="option-group"><label>Adicionais</label><div class="extras-list">${extrasHtml}</div></div>`
              : ""
          }
          <p class="mt-1"><strong id="product-line-total">${formatMoney(lineUnitPrice(p, p.weights[0] || 1, []))}</strong></p>
          <button type="button" class="btn btn--gold btn--block" id="btn-buy-product">Comprar</button>
        </div>
      </div>
    `;

    const sel = $("#sel-weight", root);
    const checkboxes = root.querySelectorAll('input[name="extra"]');
    const totalEl = $("#product-line-total", root);

    function recalc() {
      const w = parseFloat(sel.value, 10);
      const extraEls = root.querySelectorAll('input[name="extra"]:checked');
      const extras = [];
      extraEls.forEach((el) => {
        const def = (p.extras || []).find((e) => e.id === el.value);
        if (def) extras.push(def);
      });
      totalEl.textContent = formatMoney(lineUnitPrice(p, w, extras));
    }

    sel.addEventListener("change", recalc);
    checkboxes.forEach((cb) => cb.addEventListener("change", recalc));

    $("#btn-buy-product", root).addEventListener("click", () => {
      const w = parseFloat(sel.value, 10);
      const extraIds = [];
      root.querySelectorAll('input[name="extra"]:checked').forEach((el) => {
        extraIds.push(el.value);
      });
      addToCart(p.id, w, extraIds, 1);
      location.hash = "#/carrinho";
    });
  }

  function renderCart() {
    const wrap = $("#cart-content");
    if (!wrap) return;
    const lines = getCart();
    if (lines.length === 0) {
      wrap.innerHTML = `
        <div class="cart-empty">
          <p>Seu carrinho está vazio.</p>
          <a href="#/produtos" class="btn btn--primary">Explorar cortes</a>
        </div>
      `;
      return;
    }

    let rows = "";
    lines.forEach((line) => {
      const p = getProduct(line.productId);
      if (!p) return;
      const extras = (p.extras || []).filter((e) => line.extraIds.includes(e.id));
      const unit = lineUnitPrice(p, line.weightKg, extras);
      const sub = unit * line.qty;
      const extraLabel =
        extras.length > 0
          ? `<br><small style="color:var(--muted)">${extras.map((e) => e.label).join(", ")}</small>`
          : "";
      rows += `
        <tr>
          <td>
            <span class="cart-item__title">${escapeHtml(p.name)}</span>${extraLabel}<br>
            <small style="color:var(--muted)">${weightLabel(p, line.weightKg)} · ${formatMoney(unit)} / un.</small>
          </td>
          <td>
            <div class="cart-qty">
              <button type="button" data-act="-" data-key="${line.key}" aria-label="Menos">−</button>
              <span>${line.qty}</span>
              <button type="button" data-act="+" data-key="${line.key}" aria-label="Mais">+</button>
            </div>
          </td>
          <td>${formatMoney(sub)}</td>
        </tr>
      `;
    });

    wrap.innerHTML = `
      <div style="overflow-x:auto">
        <table class="cart-table">
          <thead>
            <tr>
              <th>Item</th>
              <th>Qtd</th>
              <th>Subtotal</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
      <div class="cart-summary">
        <div class="cart-summary__row">
          <span>Total</span>
          <span class="cart-summary__total">${formatMoney(cartTotal())}</span>
        </div>
        <a href="#/checkout" class="btn btn--gold btn--block">Finalizar pedido</a>
      </div>
    `;

    wrap.querySelectorAll("button[data-key]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.getAttribute("data-key");
        const line = getCart().find((l) => l.key === key);
        if (!line) return;
        const next = btn.getAttribute("data-act") === "+" ? line.qty + 1 : line.qty - 1;
        setLineQty(key, next);
        renderCart();
      });
    });
  }

  function renderCheckoutSummary() {
    const el = $("#checkout-summary");
    if (!el) return;
    const lines = getCart();
    if (lines.length === 0) {
      el.innerHTML = "<p>Carrinho vazio.</p>";
      return;
    }
    let items = "";
    lines.forEach((line) => {
      const p = getProduct(line.productId);
      if (!p) return;
      const extras = (p.extras || []).filter((e) => line.extraIds.includes(e.id));
      const unit = lineUnitPrice(p, line.weightKg, extras);
      const sub = unit * line.qty;
      items += `<li>${line.qty}× ${escapeHtml(p.name)} (${weightLabel(p, line.weightKg)}) — ${formatMoney(sub)}</li>`;
    });
    el.innerHTML = `
      <ul>${items}</ul>
      <p style="margin-top:1rem"><strong>Total: ${formatMoney(cartTotal())}</strong></p>
    `;
  }

  function buildWhatsAppMessage(name, phone, deliveryType, address) {
    const lines = getCart();
    let text = `*Pedido BOI FORTE*\n\n`;
    text += `*Cliente:* ${name}\n`;
    text += `*Telefone:* ${phone}\n`;
    text += `*Recebimento:* ${deliveryType === "entrega" ? "Entrega" : "Retirada na loja"}\n`;
    if (deliveryType === "entrega" && address.trim()) {
      text += `*Endereço:* ${address.trim()}\n`;
    }
    text += `\n*Itens:*\n`;
    lines.forEach((line) => {
      const p = getProduct(line.productId);
      if (!p) return;
      const extras = (p.extras || []).filter((e) => line.extraIds.includes(e.id));
      const unit = lineUnitPrice(p, line.weightKg, extras);
      const sub = unit * line.qty;
      const ex =
        extras.length > 0 ? ` (+ ${extras.map((e) => e.label).join(", ")})` : "";
      text += `• ${line.qty}× ${p.name} — ${weightLabel(p, line.weightKg)}${ex} → ${formatMoney(sub)}\n`;
    });
    text += `\n*Total:* ${formatMoney(cartTotal())}`;
    return text;
  }

  function route() {
    const { view, productId, scrollTo } = parseHash();
    if (view === "home") {
      showView("home");
      renderCategoryTabs();
      renderProductGrid();
      if (scrollTo) {
        requestAnimationFrame(() => {
          document.getElementById(scrollTo)?.scrollIntoView({ behavior: "smooth" });
        });
      }
    } else if (view === "product") {
      showView("product");
      renderProductDetail(productId);
    } else if (view === "cart") {
      showView("cart");
      renderCart();
    } else if (view === "checkout") {
      if (getCart().length === 0) {
        location.hash = "#/carrinho";
        return;
      }
      showView("checkout");
      renderCheckoutSummary();
      setupCheckoutForm();
    }
  }

  function setupCheckoutForm() {
    const form = $("#checkout-form");
    if (!form || form.dataset.bound) return;
    form.dataset.bound = "1";

    const deliveryInputs = form.querySelectorAll('input[name="delivery-type"]');
    const addressGroup = $("#address-group");
    const addressField = $("#cust-address");

    function syncAddress() {
      const entrega = form.querySelector('input[name="delivery-type"]:checked')?.value === "entrega";
      if (addressGroup && addressField) {
        addressGroup.style.display = entrega ? "block" : "none";
        addressField.required = entrega;
      }
    }

    deliveryInputs.forEach((i) => i.addEventListener("change", syncAddress));
    syncAddress();

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = $("#cust-name").value.trim();
      const phone = $("#cust-phone").value.trim();
      const deliveryType = form.querySelector('input[name="delivery-type"]:checked')?.value || "retirada";
      const address = $("#cust-address").value.trim();

      if (!name || !phone) {
        alert("Preencha nome e telefone.");
        return;
      }
      if (deliveryType === "entrega" && !address) {
        alert("Informe o endereço para entrega.");
        return;
      }

      const num = (cfg.whatsappNumber || "").replace(/\D/g, "");
      if (!num) {
        alert("Configure o WhatsApp em js/config.js");
        return;
      }

      const msg = buildWhatsAppMessage(name, phone, deliveryType, address);
      const url = `https://wa.me/${num}?text=${encodeURIComponent(msg)}`;
      window.open(url, "_blank", "noopener,noreferrer");
    });
  }

  function initFooter() {
    const tag = $("#footer-tagline");
    const copy = $("#footer-copy");
    const addr = $("#footer-address");
    const map = $("#map-iframe");
    if (tag) tag.textContent = cfg.tagline || "";
    if (copy)
      copy.textContent =
        "© " + new Date().getFullYear() + " " + (cfg.brandName || "BOI FORTE") + ". Todos os direitos reservados.";
    if (addr) addr.textContent = cfg.address || "";
    if (map && cfg.mapEmbedUrl) map.src = cfg.mapEmbedUrl;
  }

  function initFab() {
    const fab = $("#fab-whatsapp");
    if (!fab) return;
    const num = (cfg.whatsappNumber || "").replace(/\D/g, "");
    fab.href = num ? `https://wa.me/${num}?text=${encodeURIComponent("Olá! Vim pelo site BOI FORTE e quero fazer um pedido.")}` : "#";
    fab.addEventListener("click", (e) => {
      if (!num) e.preventDefault();
    });
  }

  document.querySelectorAll("[data-nav-home]").forEach((a) => {
    a.addEventListener("click", () => {
      if (a.getAttribute("href") === "#/") location.hash = "#/";
    });
  });

  window.addEventListener("hashchange", route);
  window.addEventListener("DOMContentLoaded", () => {
    initFooter();
    initFab();
    updateCartBadge();
    if (!location.hash || location.hash === "#") location.hash = "#/";
    route();
  });
})();
