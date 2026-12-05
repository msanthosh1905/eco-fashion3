/* =========================================
   ECO FASHION - COMPLETE SHOPPING SYSTEM
   Cart, Wishlist, Login, Checkout, Orders
   ========================================= */

(() => {
  "use strict";

  const $ = (selector, root = document) =>
    root.querySelector(selector);

  const $$ = (selector, root = document) =>
    [...root.querySelectorAll(selector)];

  function read(key, fallback) {
    try {
      return JSON.parse(localStorage.getItem(key)) ?? fallback;
    } catch {
      return fallback;
    }
  }

  function write(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  let cart = read("ecoCart", []);
  let wishlist = read("ecoWishlist", []);
  let orders = read("ecoOrders", []);
  let user = read("ecoUser", null);

  let category = "All";
  let page = 1;
  let selectedProduct = null;
  let selectedSize = "";

  const perPage = 12;

  function money(value) {
    return "₹" + Number(value).toLocaleString("en-IN");
  }

  function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[char]);
  }

  function toast(message) {
    const element = $("#toast");
    element.textContent = message;
    element.classList.add("show");

    setTimeout(() => {
      element.classList.remove("show");
    }, 2300);
  }

  function updateCounts() {
    $("#cartCount").textContent =
      cart.reduce((total, item) => total + item.qty, 0);

    $("#wishlistCount").textContent = wishlist.length;
  }

  function persist() {
    write("ecoCart", cart);
    write("ecoWishlist", wishlist);
    write("ecoOrders", orders);
    updateCounts();
  }

  /* PRODUCT FILTERS */

  function filteredProducts() {
    let list = products.filter(product =>
      category === "All" || product.category === category
    );

    const search = $("#searchInput").value.trim().toLowerCase();

    if (search) {
      list = list.filter(product =>
        (product.name + " " + product.category + " " + product.brand)
          .toLowerCase()
          .includes(search)
      );
    }

    const price = $("#priceFilter").value;

    if (price !== "all") {
      const [min, max] = price.split("-").map(Number);

      list = list.filter(product =>
        product.price >= min && product.price <= max
      );
    }

    const size = $("#sizeFilter").value;

    if (size !== "all") {
      list = list.filter(product => product.sizes.includes(size));
    }

    const sort = $("#sortSelect").value;

    if (sort === "low") {
      list.sort((a, b) => a.price - b.price);
    }

    if (sort === "high") {
      list.sort((a, b) => b.price - a.price);
    }

    if (sort === "rating") {
      list.sort((a, b) => b.rating - a.rating);
    }

    return list;
  }

  /* SHOW PRODUCTS */

  function renderProducts() {
    const list = filteredProducts();

    const pages = Math.max(1, Math.ceil(list.length / perPage));

    if (page > pages) page = pages;

    const visible = list.slice(
      (page - 1) * perPage,
      page * perPage
    );

    $("#resultCount").textContent = `${list.length} PRODUCTS`;
    $("#pageInfo").textContent = `PAGE ${page} / ${pages}`;

    $("#prevPage").disabled = page === 1;
    $("#nextPage").disabled = page === pages;

    $("#productGrid").innerHTML = visible.length
      ? visible.map(product => `
        <article class="product-card">

          <div class="product-image"
               data-open-product="${product.id}">

            <img
              src="${product.image}"
              alt="${product.name}"
              loading="lazy"
              onerror="this.onerror=null;this.src='https://placehold.co/600x750/222/eee?text=ECO+FASHION'"
            >

            ${product.badge
              ? `<span class="product-badge">${product.badge}</span>`
              : ""
            }

            <button
              class="wish-btn ${wishlist.includes(product.id) ? "saved" : ""}"
              data-wish="${product.id}"
              aria-label="Add to wishlist"
            >
              ${wishlist.includes(product.id) ? "♥" : "♡"}
            </button>

            <button
              class="quick-add"
              data-quick-add="${product.id}"
            >
              QUICK ADD +
            </button>

          </div>

          <div class="product-info"
               data-open-product="${product.id}">

            <div class="product-category">
              ${product.category.toUpperCase()} / ${product.brand}
            </div>

            <div class="product-name">
              ${product.name}
            </div>

            <div class="product-rating">
              ★ ${product.rating}
              <span>(${product.reviews} reviews)</span>
            </div>

            <div class="product-price">
              ${money(product.price)}
              <span class="old-price">${money(product.oldPrice)}</span>
              <span class="discount">${product.discount}% OFF</span>
            </div>

          </div>
        </article>
      `).join("")
      : `<div class="empty-state">
          No products found. Try another search.
        </div>`;
  }

  function setCategory(value) {
    category = value;
    page = 1;

    $$(".filter-tab").forEach(button => {
      button.classList.toggle(
        "active",
        button.dataset.filter === value
      );
    });

    renderProducts();

    $("#shop").scrollIntoView({ behavior: "smooth" });
  }

  /* DRAWER */

  function openDrawer(title, content) {
    $("#drawerTitle").textContent = title;
    $("#drawerContent").innerHTML = content;

    $("#overlay").classList.add("show");
    $("#drawer").classList.add("open");
  }

  function closePanels() {
    $("#overlay").classList.remove("show");
    $("#drawer").classList.remove("open");
    $("#modalWrap").classList.remove("show");
  }

  /* CART */

  function addToCart(id, size = "") {
    const found = cart.find(item =>
      item.id === id && item.size === size
    );

    if (found) {
      found.qty++;
    } else {
      cart.push({ id, size, qty: 1 });
    }

    persist();
    toast("Added to your bag");

    if ($("#drawer").classList.contains("open")) {
      openCart();
    }
  }

  function cartHTML() {
    if (!cart.length) {
      return `
        <div class="empty-state">
          <div style="font-size:35px">◇</div>
          <h3>Your bag is waiting</h3>
          <p>Add a few favourites to get started.</p>
        </div>
      `;
    }

    const rows = cart.map(item => {
      const product = products.find(p => p.id === item.id);

      if (!product) return "";

      return `
        <div class="cart-item">

          <img src="${product.image}" alt="${product.name}">

          <div>
            <h4>${product.name}</h4>
            <p>${item.size || "Standard"} · ${money(product.price)}</p>

            <div class="qty-control">
              <button
                data-qty="${product.id}"
                data-size="${item.size || ""}"
                data-change="-1">−</button>

              <span>${item.qty}</span>

              <button
                data-qty="${product.id}"
                data-size="${item.size || ""}"
                data-change="1">+</button>
            </div>
          </div>

          <button
            class="remove-item"
            data-remove="${product.id}"
            data-size="${item.size || ""}">
            REMOVE
          </button>

        </div>
      `;
    }).join("");

    const subtotal = cart.reduce((sum, item) => {
      const product = products.find(p => p.id === item.id);
      return sum + (product ? product.price * item.qty : 0);
    }, 0);

    const delivery = subtotal >= 1999 ? 0 : 79;

    return `
      ${rows}

      <div class="cart-summary">

        <div class="summary-line">
          <span>Subtotal</span>
          <b>${money(subtotal)}</b>
        </div>

        <div class="summary-line">
          <span>Delivery</span>
          <span>${delivery === 0 ? "FREE" : money(delivery)}</span>
        </div>

        <div class="summary-line">
          <strong>Total</strong>
          <strong>${money(subtotal + delivery)}</strong>
        </div>

        <button class="full-btn" id="goCheckout">
          CONTINUE TO CHECKOUT ↗
        </button>

        <p style="font-size:10px;color:var(--muted)">
          Demo checkout only. No real payment is collected.
        </p>

      </div>
    `;
  }

  function openCart() {
    openDrawer("YOUR BAG", cartHTML());
  }

  /* WISHLIST */

  function toggleWish(id) {
    if (wishlist.includes(id)) {
      wishlist = wishlist.filter(item => item !== id);
    } else {
      wishlist.push(id);
    }

    persist();
    renderProducts();

    toast(
      wishlist.includes(id)
        ? "Added to wishlist"
        : "Removed from wishlist"
    );
  }

  function openWishlist() {
    const items = wishlist
      .map(id => products.find(product => product.id === id))
      .filter(Boolean);

    const content = items.length
      ? items.map(product => `
          <div class="cart-item">
            <img src="${product.image}" alt="${product.name}">

            <div>
              <h4>${product.name}</h4>
              <p>${money(product.price)}</p>

              <button
                class="remove-item"
                data-wish="${product.id}">
                REMOVE
              </button>

              <button
                class="remove-item"
                data-open-product="${product.id}">
                VIEW DETAILS ↗
              </button>
            </div>
          </div>
        `).join("")
      : `<div class="empty-state">Your wishlist is empty.</div>`;

    openDrawer("YOUR WISHLIST", content);
  }

  /* PRODUCT DETAILS */

  function openProduct(id) {
    const product = products.find(p => p.id === id);

    if (!product) return;

    selectedProduct = product;
    selectedSize = "";

    $("#modalContent").innerHTML = `
      <div class="product-detail">

        <img
          src="${product.image}"
          alt="${product.name}"
          onerror="this.onerror=null;this.src='https://placehold.co/600x750/222/eee?text=ECO+FASHION'"
        >

        <div class="detail-copy">

          <div class="product-category">
            ${product.category.toUpperCase()} / ${product.brand}
          </div>

          <h2>${product.name}</h2>

          <div class="product-rating">
            ★ ${product.rating} · ${product.reviews} customer reviews
          </div>

          <div class="detail-price">
            ${money(product.price)}
            <span class="old-price">${money(product.oldPrice)}</span>
            <span class="discount">${product.discount}% OFF</span>
          </div>

          <p>${product.description}</p>

          <p>
            <b>Material:</b> ${product.material}<br>
            <b>Colour options:</b> ${product.colors.join(", ")}<br>
            <b>Delivery:</b> Usually 3–7 business days (demo estimate)
          </p>

          <div class="detail-options">
            <label>SELECT SIZE</label>

            <div class="size-options">
              ${product.sizes.map(size => `
                <button
                  class="size-option"
                  data-size-choice="${size}">
                  ${size}
                </button>
              `).join("")}
            </div>
          </div>

          <div class="detail-actions">
            <button class="detail-add" id="detailAdd">
              ADD TO BAG
            </button>

            <button class="detail-wish" id="detailWish">
              ${wishlist.includes(product.id) ? "♥ SAVED" : "♡ WISHLIST"}
            </button>
          </div>

        </div>
      </div>
    `;

    $("#modalWrap").classList.add("show");
  }

  /* LOGIN */

  function openAccount() {
    if (user) {
      openDrawer("MY ACCOUNT", `
        <div class="form-stack">
          <h2>Hello, ${escapeHTML(user.name)}</h2>
          <p>${escapeHTML(user.email)}</p>

          <button class="full-btn" id="myOrdersBtn">
            VIEW MY ORDERS
          </button>

          <button class="full-btn" id="logoutBtn">
            LOG OUT
          </button>
        </div>
      `);

      return;
    }

    openDrawer("LOGIN / REGISTER", `
      <form class="form-stack" id="loginForm">

        <h2>Welcome to ECO.</h2>

        <p>
          Demo account details are saved only in this browser.
        </p>

        <input name="name" placeholder="Your name" required>

        <input
          name="email"
          type="email"
          placeholder="Email address"
          required>

        <input
          name="phone"
          type="tel"
          placeholder="Phone number (optional)">

        <button class="full-btn">CONTINUE</button>

      </form>
    `);
  }

  /* CHECKOUT */

  function openCheckout() {
    if (!cart.length) {
      toast("Your bag is empty");
      return;
    }

    if (!user) {
      toast("Please enter your details to continue");
      openAccount();
      return;
    }

    const subtotal = cart.reduce((sum, item) => {
      const product = products.find(p => p.id === item.id);
      return sum + (product ? product.price * item.qty : 0);
    }, 0);

    const total = subtotal + (subtotal >= 1999 ? 0 : 79);

    openDrawer("CHECKOUT", `
      <form class="form-stack" id="checkoutForm">

        <h2>Delivery details</h2>

        <p>Signed in as ${escapeHTML(user.email)}</p>

        <input
          name="fullName"
          placeholder="Full name"
          value="${escapeHTML(user.name)}"
          required>

        <input
          name="phone"
          placeholder="Mobile number"
          required
          pattern="[0-9]{10}">

        <textarea
          name="address"
          placeholder="House / street / area"
          required></textarea>

        <input name="city" placeholder="City" required>

        <input
          name="pincode"
          placeholder="PIN code"
          required
          pattern="[0-9]{6}">

        <label style="font-size:10px;color:var(--muted)">
          PAYMENT METHOD
        </label>

        <select name="payment">
          <option>Cash on delivery (demo)</option>
          <option>Pay on delivery (demo)</option>
        </select>

        <div class="cart-summary">
          <div class="summary-line">
            <span>Order total</span>
            <b>${money(total)}</b>
          </div>
        </div>

        <button class="full-btn">
          PLACE DEMO ORDER ↗
        </button>

        <p>
          This demo does not collect payment or send an actual order.
        </p>

      </form>
    `);
  }

  /* ORDER HISTORY */

  function openOrders() {
    const content = orders.length
      ? orders.slice().reverse().map(order => `
          <div class="order-card">

            <strong>ORDER ${order.id}</strong>

            <p>
              ${order.date}<br>
              ${order.items.length} product line(s)<br>
              Total: ${money(order.total)}<br>
              Status: ${order.status}
            </p>

            ${order.items.map(item => `
              <div style="font-size:10px;margin:5px 0">
                ${escapeHTML(item.name)} × ${item.qty}
              </div>
            `).join("")}

          </div>
        `).join("")
      : `<div class="empty-state">No orders yet.</div>`;

    openDrawer("MY ORDERS", content);
  }

  /* CATEGORY FILTER BUTTONS */

  $("#filterTabs").addEventListener("click", event => {
    const button = event.target.closest("[data-filter]");

    if (button) {
      setCategory(button.dataset.filter);
    }
  });

  /* ALL CLICK ACTIONS */

  document.addEventListener("click", event => {

    const wishButton = event.target.closest("[data-wish]");

    if (wishButton) {
      const id = wishButton.dataset.wish;
      toggleWish(id);

      if (
        $("#drawer").classList.contains("open") &&
        $("#drawerTitle").textContent === "YOUR WISHLIST"
      ) {
        openWishlist();
      }

      return;
    }

    const quickButton = event.target.closest("[data-quick-add]");

    if (quickButton) {
      const product = products.find(
        p => p.id === quickButton.dataset.quickAdd
      );

      if (product) addToCart(product.id, product.sizes[0]);

      return;
    }

    const categoryButton = event.target.closest(
      "[data-category-link],[data-category-tile]"
    );

    if (categoryButton) {
      event.preventDefault();

      setCategory(
        categoryButton.dataset.categoryLink ||
        categoryButton.dataset.categoryTile
      );

      return;
    }

    const quantityButton = event.target.closest("[data-qty]");

    if (quantityButton) {
      const item = cart.find(x =>
        x.id === quantityButton.dataset.qty &&
        (x.size || "") === quantityButton.dataset.size
      );

      if (item) {
        item.qty += Number(quantityButton.dataset.change);

        if (item.qty <= 0) {
          cart = cart.filter(x => x !== item);
        }

        persist();
        openCart();
      }

      return;
    }

    const removeButton = event.target.closest("[data-remove]");

    if (removeButton) {
      cart = cart.filter(item =>
        !(item.id === removeButton.dataset.remove &&
          (item.size || "") === removeButton.dataset.size)
      );

      persist();
      openCart();

      return;
    }

    const productButton = event.target.closest("[data-open-product]");

    if (productButton) {
      openProduct(productButton.dataset.openProduct);
      return;
    }

    if (event.target.closest("[data-close]")) {
      closePanels();
    }
  });

  /* SEARCH AND FILTERS */

  $("#searchInput").addEventListener("input", () => {
    page = 1;
    renderProducts();
  });

  ["sortSelect", "priceFilter", "sizeFilter"].forEach(id => {
    $("#" + id).addEventListener("change", () => {
      page = 1;
      renderProducts();
    });
  });

  $("#clearFilters").addEventListener("click", () => {
    $("#searchInput").value = "";
    $("#priceFilter").value = "all";
    $("#sizeFilter").value = "all";
    $("#sortSelect").value = "featured";

    setCategory("All");
  });

  $("#prevPage").addEventListener("click", () => {
    page--;
    renderProducts();
    $("#shop").scrollIntoView({ behavior: "smooth" });
  });

  $("#nextPage").addEventListener("click", () => {
    page++;
    renderProducts();
    $("#shop").scrollIntoView({ behavior: "smooth" });
  });

  /* HEADER BUTTONS */

  $("#cartBtn").addEventListener("click", openCart);
  $("#wishlistBtn").addEventListener("click", openWishlist);
  $("#accountBtn").addEventListener("click", openAccount);

  $("#footerAccount").addEventListener("click", openAccount);
  $("#footerOrders").addEventListener("click", openOrders);
  $("#footerWishlist").addEventListener("click", openWishlist);

  $("#overlay").addEventListener("click", closePanels);

  $("#menuToggle").addEventListener("click", () => {
    $(".main-nav").classList.toggle("open");
  });

  $$(".main-nav a").forEach(link => {
    link.addEventListener("click", () => {
      $(".main-nav").classList.remove("open");
    });
  });

  /* LIGHT AND DARK MODE */

  $("#themeToggle").addEventListener("click", () => {
    document.body.classList.toggle("light");

    localStorage.setItem(
      "ecoTheme",
      document.body.classList.contains("light") ? "light" : "dark"
    );
  });

  if (localStorage.getItem("ecoTheme") === "light") {
    document.body.classList.add("light");
  }

  /* PRODUCT MODAL */

  $("#modalWrap").addEventListener("click", event => {
    if (event.target === $("#modalWrap")) {
      closePanels();
    }
  });

  $("#modalContent").addEventListener("click", event => {

    const sizeButton = event.target.closest("[data-size-choice]");

    if (sizeButton) {
      selectedSize = sizeButton.dataset.sizeChoice;

      $$(".size-option").forEach(button => {
        button.classList.toggle("selected", button === sizeButton);
      });

      return;
    }

    if (event.target.id === "detailAdd") {

      if (!selectedSize) {
        toast("Please select a size");
        return;
      }

      addToCart(selectedProduct.id, selectedSize);
      closePanels();
    }

    if (event.target.id === "detailWish") {
      toggleWish(selectedProduct.id);

      event.target.textContent =
        wishlist.includes(selectedProduct.id)
          ? "♥ SAVED"
          : "♡ WISHLIST";
    }
  });

  /* DRAWER ACTIONS */

  $("#drawerContent").addEventListener("click", event => {

    if (event.target.id === "goCheckout") {
      openCheckout();
      return;
    }

    if (event.target.id === "myOrdersBtn") {
      openOrders();
      return;
    }

    if (event.target.id === "logoutBtn") {
      user = null;
      localStorage.removeItem("ecoUser");

      toast("Logged out");
      closePanels();
      openAccount();
    }
  });

  /* LOGIN AND CHECKOUT FORMS */

  $("#drawerContent").addEventListener("submit", event => {
    event.preventDefault();

    if (event.target.id === "loginForm") {
      const form = new FormData(event.target);

      user = {
        name: form.get("name").trim(),
        email: form.get("email").trim(),
        phone: form.get("phone").trim()
      };

      write("ecoUser", user);

      toast("Welcome to ECO FASHION");
      openAccount();
    }

    if (event.target.id === "checkoutForm") {
      const form = new FormData(event.target);

      const subtotal = cart.reduce((sum, item) => {
        const product = products.find(p => p.id === item.id);
        return sum + (product ? product.price * item.qty : 0);
      }, 0);

      const total = subtotal + (subtotal >= 1999 ? 0 : 79);

      const items = cart.map(item => ({
        name: products.find(p => p.id === item.id)?.name || item.id,
        qty: item.qty,
        size: item.size
      }));

      orders.push({
        id: "ECO" + Date.now().toString().slice(-7),
        date: new Date().toLocaleString("en-IN"),
        items,
        total,
        status: "Demo order placed",
        address: {
          name: form.get("fullName"),
          phone: form.get("phone"),
          address: form.get("address"),
          city: form.get("city"),
          pincode: form.get("pincode")
        },
        payment: form.get("payment")
      });

      cart = [];
      persist();

      toast("Demo order placed successfully");
      openOrders();
    }
  });

  /* NEWSLETTER */

  $("#newsletterForm").addEventListener("submit", event => {
    event.preventDefault();

    $("#newsletterMsg").textContent =
      "Thanks for subscribing! (Demo only)";

    event.target.reset();
  });

  /* ESCAPE KEY */

  document.addEventListener("keydown", event => {
    if (event.key === "Escape") closePanels();
  });

  /* 2-SECOND CHROME INTRO */

  const intro = $("#eco-intro");

  if (intro) {
    setTimeout(() => {
      intro.classList.add("intro-exit");

      setTimeout(() => {
        intro.remove();
      }, 650);

    }, 2000);
  }

  /* START WEBSITE */

  updateCounts();
  renderProducts();

})();

/* ECO BUDDY - FOLLOW YOUR EYES */
(() => {
  const robot = document.getElementById("cornerRobot");
  const wrapper = document.getElementById("ecoCornerRobot");
  const eyes = document.querySelectorAll(".corner-eye i");
  const speech = document.getElementById("cornerSpeech");
  const arm = document.getElementById("cornerArm");

  if (!robot || !wrapper) return;

  document.addEventListener("mousemove", (e) => {
    const rect = robot.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + 55;

    const dx = e.clientX - centerX;
    const dy = e.clientY - centerY;

    const angle = Math.atan2(dy, dx);
    const distance = Math.min(4, Math.hypot(dx, dy) / 100);

    eyes.forEach((eye) => {
      eye.style.transform =
        `translate(${Math.cos(angle) * distance}px,
                   ${Math.sin(angle) * distance}px)`;
    });

    const rotateY = Math.max(-15, Math.min(15, dx / 25));
    const rotateX = Math.max(-10, Math.min(10, -dy / 30));

    robot.style.transform =
      `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
  });

  // Funny messages
  const messages = [
    "Hey! I'm watching you! 😎",
    "Brooo! Nice scrolling! 😂",
    "Where are you going? 👀",
    "Welcome to ECO FASHION! 💚",
    "Your style is loading... ⚡"
  ];

  let index = 0;

  // Click the robot to make it speak and wave
  wrapper.style.pointerEvents = "auto";
  wrapper.style.cursor = "pointer";

  wrapper.addEventListener("click", () => {
    index = (index + 1) % messages.length;
    speech.textContent = messages[index];

    arm.classList.remove("wave");
    void arm.offsetWidth;
    arm.classList.add("wave");
  });

  // Random blinking
  setInterval(() => {
    eyes.forEach((eye) => {
      eye.parentElement.style.height = "3px";

      setTimeout(() => {
        eye.parentElement.style.height = "19px";
      }, 160);
    });
  }, 3500);
})();

/* =========================================
   ECO BUDDY - SMART SHOPPING REACTIONS
========================================= */

(() => {
  if (window.ecoBuddyReactionsLoaded) return;
  window.ecoBuddyReactionsLoaded = true;

  const robot =
    document.getElementById("ecoCornerRobot") ||
    document.getElementById("ecoAvatar");

  if (!robot) return;

  let bubbleTimer;

  // Create speech bubble automatically
  const bubble = document.createElement("div");
  bubble.className = "buddy-reaction-bubble";
  bubble.textContent = "Hey! Let's go shopping! 😎";
  document.body.appendChild(bubble);

  function speak(message) {
    bubble.textContent = message;
    bubble.style.display = "block";

    clearTimeout(bubbleTimer);

    bubbleTimer = setTimeout(() => {
      bubble.style.display = "none";
    }, 2600);
  }

  function celebrate() {
    robot.classList.remove("robot-happy");
    void robot.offsetWidth;
    robot.classList.add("robot-happy");

    setTimeout(() => {
      robot.classList.remove("robot-happy");
    }, 700);
  }

  function floatHeart() {
    for (let i = 0; i < 3; i++) {
      const heart = document.createElement("span");
      heart.className = "buddy-floating-heart";
      heart.textContent = "♥";

      heart.style.setProperty(
        "--heart-x",
        `${(i - 1) * 55}px`
      );

      document.body.appendChild(heart);
      setTimeout(() => heart.remove(), 1600);
    }

    celebrate();
  }

  function shoppingStars() {
    const stars = document.createElement("span");
    stars.className = "buddy-shopping-stars";
    stars.textContent = "✦ ✨ ✦";

    document.body.appendChild(stars);
    setTimeout(() => stars.remove(), 1000);

    celebrate();
  }

  // Watch clicks on product cards and shopping buttons
  document.addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;

    // Ignore clicks on the robot itself
    if (target.closest("#ecoCornerRobot, #ecoAvatar")) return;

    const button = target.closest("button, a");
    const buttonText = button
      ? button.innerText.trim().toLowerCase()
      : "";

    const buttonData = button
      ? [
          button.getAttribute("aria-label"),
          button.getAttribute("title"),
          button.dataset.action,
          button.className
        ].join(" ").toLowerCase()
      : "";

    const productArea = target.closest(
      ".product-card, .product-item, .product, [data-product-id]"
    );

    // Wishlist / heart
    if (
      button &&
      (
        /wishlist|favourite|favorite|heart/.test(buttonData) ||
        buttonText.includes("♡") ||
        buttonText.includes("♥")
      )
    ) {
      speak("Awww! Another favourite! ❤️");
      floatHeart();
      return;
    }

    // Add to cart / bag
    if (
      button &&
      (
        /add-to-cart|addtocart|quick-add|add-to-bag/.test(buttonData) ||
        buttonText.includes("add to bag") ||
        buttonText.includes("add to cart") ||
        buttonText.includes("quick add")
      )
    ) {
      speak("Yesss! Shopping time! 🛍️");
      shoppingStars();
      return;
    }

    // Category selection
    const category = target.closest(
      "[data-filter], [data-category-tile], [data-category-link]"
    );

    if (category) {
      const name =
        category.dataset.filter ||
        category.dataset.categoryTile ||
        category.dataset.categoryLink ||
        "collection";

      speak(`Let's explore ${name}! 😍`);
      celebrate();
      return;
    }

    // Search field
    if (target.closest("#searchInput")) {
      speak("What style are we looking for? 🔍");
      return;
    }

    // Cart button
    if (target.closest("#cartBtn")) {
      speak("Show me what's in your bag! 🛍️");
      return;
    }

    // Product card selection
    if (productArea) {
      speak("Nice choice! That looks stylish! 😎");
      celebrate();
      return;
    }

    // Sort / filter controls
    if (target.closest("#sortSelect, #priceFilter, #sizeFilter")) {
      speak("Finding the perfect fit! 👀");
    }
  }, true);

  // React when someone starts typing in search
  const search = document.getElementById("searchInput");

  if (search) {
    let searchTimer;

    search.addEventListener("input", () => {
      clearTimeout(searchTimer);

      if (search.value.trim()) {
        speak("Searching your style... 🔍");
        searchTimer = setTimeout(() => {
          speak("Look what I found! 😎");
        }, 1200);
      }
    });
  }

  // Robot's own funny interaction
  robot.addEventListener("click", () => {
    const jokes = [
      "Bro! Don't forget to add to bag! 😂",
      "I love fashion more than charging! ⚡",
      "One more product? My heart is full! ❤️",
      "Hey! Give me a stylish outfit too! 🤖",
      "Shopping makes my circuits happy! 😍"
    ];

    speak(jokes[Math.floor(Math.random() * jokes.length)]);
    celebrate();
  });

  // Welcome reaction
  setTimeout(() => {
    speak("Welcome to ECO FASHION! Let's shop! 💚");
  }, 2500);

})();
