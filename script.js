/* Feed Me Chutney — shared website JavaScript */

document.addEventListener("DOMContentLoaded", function () {
  // Mobile navigation
  const menuButton = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".nav-links");

  if (menuButton && nav) {
    menuButton.addEventListener("click", function () {
      const isOpen = nav.classList.toggle("active");
      menuButton.setAttribute("aria-expanded", String(isOpen));
    });

    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        nav.classList.remove("active");
        menuButton.setAttribute("aria-expanded", "false");
      });
    });
  }

  // Highlight the current page in the navigation
  const currentPage = window.location.pathname.split("/").pop() || "index.html";

  document.querySelectorAll(".nav-links a").forEach(function (link) {
    const linkPage = link.getAttribute("href");

    if (linkPage === currentPage) {
      link.classList.add("active");
      link.setAttribute("aria-current", "page");
    }
  });

  // Image fallback: replace unavailable images with emoji
  window.fb = function (image) {
    image.style.display = "none";

    const fallback = document.createElement("div");
    fallback.className = "image-fallback";
    fallback.textContent = "🌿";
    fallback.setAttribute("role", "img");
    fallback.setAttribute("aria-label", "Feed Me Chutney");

    image.parentNode.insertBefore(fallback, image.nextSibling);
  };

  // Mark local image paths for easy replacement later
  document.querySelectorAll("img[data-local]").forEach(function (image) {
    const localPath = image.getAttribute("data-local");

    if (localPath && !image.getAttribute("src")) {
      image.setAttribute("src", localPath);
    }
  });

  // Shop cart and order builder
  const cartItems = {};
  const cartContainer = document.querySelector("#cart-items");
  const cartTotal = document.querySelector("#cart-total");
  const cartCount = document.querySelector("#cart-count");
  const orderButton = document.querySelector("#order-button");

  const FREE_SHIPPING_THRESHOLD = 69;

  function updateCart() {
    if (!cartContainer) return;

    cartContainer.innerHTML = "";

    let subtotal = 0;
    let itemCount = 0;

    Object.keys(cartItems).forEach(function (productId) {
      const item = cartItems[productId];

      if (item.quantity <= 0) return;

      const itemTotal = item.price * item.quantity;
      subtotal += itemTotal;
      itemCount += item.quantity;

      const row = document.createElement("div");
      row.className = "cart-item";

      row.innerHTML = `
        <span class="cart-item-name"></span>
        <span class="cart-item-quantity"></span>
        <span class="cart-item-price"></span>
      `;

      row.querySelector(".cart-item-name").textContent = item.name;
      row.querySelector(".cart-item-quantity").textContent =
        "× " + item.quantity;
      row.querySelector(".cart-item-price").textContent =
        "$" + itemTotal.toFixed(2);

      cartContainer.appendChild(row);
    });

    if (cartTotal) {
      cartTotal.textContent = "$" + subtotal.toFixed(2);
    }

    if (cartCount) {
      cartCount.textContent = String(itemCount);
    }

    const shippingMessage = document.querySelector("#shipping-message");

    if (shippingMessage) {
      if (subtotal === 0) {
        shippingMessage.textContent = "Add items to begin your order.";
      } else if (subtotal >= FREE_SHIPPING_THRESHOLD) {
        shippingMessage.textContent = "Your order qualifies for free shipping!";
      } else {
        const remaining = FREE_SHIPPING_THRESHOLD - subtotal;
        shippingMessage.textContent =
          "$" + remaining.toFixed(2) + " away from free shipping.";
      }
    }

    if (orderButton) {
      orderButton.disabled = itemCount === 0;
    }
  }

  // Product quantity controls
  document.querySelectorAll("[data-product]").forEach(function (product) {
    const productId = product.getAttribute("data-product");
    const productName =
      product.getAttribute("data-name") || "Chutney";
    const productPrice = parseFloat(
      product.getAttribute("data-price") || "0"
    );

    const quantityInput = product.querySelector(
      'input[type="number"]'
    );

    const addButton = product.querySelector(
      "[data-add-to-cart]"
    );

    if (!cartItems[productId]) {
      cartItems[productId] = {
        name: productName,
        price: productPrice,
        quantity: 0
      };
    }

    if (addButton) {
      addButton.addEventListener("click", function () {
        const quantity = quantityInput
          ? Math.max(1, parseInt(quantityInput.value || "1", 10))
          : 1;

        cartItems[productId].quantity += quantity;
        updateCart();
      });
    }
  });

  // Email order request
  if (orderButton) {
    orderButton.addEventListener("click", function () {
      const orderLines = [];
      let subtotal = 0;

      Object.keys(cartItems).forEach(function (productId) {
        const item = cartItems[productId];

        if (item.quantity > 0) {
          const itemTotal = item.price * item.quantity;
          subtotal += itemTotal;

          orderLines.push(
            item.name +
              " × " +
              item.quantity +
              " — $" +
              itemTotal.toFixed(2)
          );
        }
      });

      if (orderLines.length === 0) {
        alert("Please add at least one chutney to your order.");
        return;
      }

      const shipping =
        subtotal >= FREE_SHIPPING_THRESHOLD
          ? "Free shipping"
          : "Shipping to be confirmed";

      const subject = encodeURIComponent(
        "Feed Me Chutney Order Request"
      );

      const body = encodeURIComponent(
        "Hello Feed Me Chutney!\n\n" +
          "I would like to place the following order:\n\n" +
          orderLines.join("\n") +
          "\n\nSubtotal: $" +
          subtotal.toFixed(2) +
          "\nShipping: " +
          shipping +
          "\n\nName:\nShipping Address:\nPhone:\n\nThank you!"
      );

      window.location.href =
        "mailto:Chutneyforsale@gmail.com?subject=" +
        subject +
        "&body=" +
        body;
    });
  }

  updateCart();

  // Recipe and video category tabs
  document.querySelectorAll("[data-tab-button]").forEach(function (button) {
    button.addEventListener("click", function () {
      const tabName = button.getAttribute("data-tab-button");

      document.querySelectorAll("[data-tab-button]").forEach(function (tab) {
        tab.classList.remove("active");
      });

      document.querySelectorAll("[data-tab-content]").forEach(function (panel) {
        panel.classList.remove("active");
      });

      button.classList.add("active");

      const target = document.querySelector(
        '[data-tab-content="' + tabName + '"]'
      );

      if (target) {
        target.classList.add("active");
      }
    });
  });

  // Contact form fallback to email
  const contactForm = document.querySelector("#contact-form");

  if (contactForm && !contactForm.getAttribute("action")) {
    contactForm.addEventListener("submit", function (event) {
      event.preventDefault();

      const formData = new FormData(contactForm);
      const lines = [];

      formData.forEach(function (value, key) {
        lines.push(key + ": " + value);
      });

      const subject = encodeURIComponent("Feed Me Chutney Website Inquiry");
      const body = encodeURIComponent(lines.join("\n"));

      window.location.href =
        "mailto:feedmechutney@gmail.com?subject=" +
        subject +
        "&body=" +
        body;
    });
  }
});
