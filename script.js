// script.js
// Simple e-commerce front-end with cart in localStorage

// sample products (you can edit later via admin.html)
let products = JSON.parse(localStorage.getItem("products")) || [
  {
    id: "p1",
    name: "Instant Double Loop Hijab",
    price: 1099,
    category: "Hijabs",
    images: ["https://via.placeholder.com/600x600?text=Hijab+1"],
    stock: 10,
  },
  {
    id: "p2",
    name: "Khimar Hijab",
    price: 1600,
    category: "Hijabs",
    images: ["https://via.placeholder.com/600x600?text=Khimar+1"],
    stock: 8,
  },
  {
    id: "p3",
    name: "Winter Shawl",
    price: 799,
    category: "Scarves",
    images: ["https://via.placeholder.com/600x600?text=Shawl+1"],
    stock: 15,
  },
  {
    id: "p4",
    name: "3 Piece Suit",
    price: 2599,
    category: "Suits",
    images: ["https://via.placeholder.com/600x600?text=Suit+1"],
    stock: 5,
  },
];
localStorage.setItem("products", JSON.stringify(products));

// cart
let cart = JSON.parse(localStorage.getItem("cart") || "[]");

const productsGrid = document.getElementById("products-grid");
const cartCount = document.getElementById("cart-count");
const cartBtn = document.getElementById("cart-btn");
const cartModal = document.getElementById("cart-modal");
const closeCart = document.getElementById("close-cart");
const cartItemsDiv = document.getElementById("cart-items");
const subtotalSpan = document.getElementById("subtotal");
const totalSpan = document.getElementById("total");
const shippingFixed = 250;
const checkoutBtn = document.getElementById("checkout-btn");
const clearCartBtn = document.getElementById("clear-cart");

const checkoutModal = document.getElementById("checkout-modal");
const closeCheckout = document.getElementById("close-checkout");
const checkoutForm = document.getElementById("checkoutForm");
const checkoutSubtotal = document.getElementById("checkout-subtotal");
const checkoutTotal = document.getElementById("checkout-total");
const tyModal = document.getElementById("thankyou");
const tyClose = document.getElementById("ty-close");

const adminBtn = document.getElementById("admin-btn");

// render products
function renderProducts(filterCategory) {
  productsGrid.innerHTML = "";
  const list = filterCategory
    ? products.filter((p) => p.category === filterCategory)
    : products;
  list.forEach((p) => {
    const col = document.createElement("div");
    col.className = "col-md-3";
    col.innerHTML = `
      <div class="card h-100">
        <img src="${
          p.images?.[0] || "https://via.placeholder.com/600x600?text=No+Image"
        }" class="card-img-top" alt="${p.name}">
        <div class="card-body d-flex flex-column">
          <h5 class="card-title">${p.name}</h5>
          <p class="card-text text-muted">${p.category}</p>
          <div class="mt-auto">
            <div class="fw-bold mb-2">Rs ${p.price.toLocaleString()}</div>
            <div class="d-flex gap-2">
              <button class="btn btn-outline-primary w-100 add-cart" data-id="${
                p.id
              }">Add to Cart</button>
              <button class="btn btn-primary w-100 buy-now" data-id="${
                p.id
              }">Buy Now</button>
            </div>
          </div>
        </div>
      </div>
    `;
    productsGrid.appendChild(col);
  });
}
renderProducts();

// category filter clicks
document.querySelectorAll(".category-filter").forEach((btn) => {
  btn.addEventListener("click", () => {
    const cat = btn.dataset.cat;
    renderProducts(cat);
  });
});

// cart functions
function saveCart() {
  localStorage.setItem("cart", JSON.stringify(cart));
  updateCartUI();
}
function updateCartUI() {
  cartCount.innerText = cart.reduce((s, i) => s + i.qty, 0);
}
updateCartUI();

document.body.addEventListener("click", (e) => {
  if (e.target.classList.contains("add-cart")) {
    const id = e.target.dataset.id;
    addToCart(id);
  } else if (e.target.classList.contains("buy-now")) {
    const id = e.target.dataset.id;
    addToCart(id);
    openCart();
    openCheckout();
  }
});

function addToCart(id) {
  const prod = products.find((p) => p.id === id);
  if (!prod) return;
  const idx = cart.findIndex((i) => i.id === id);
  if (idx > -1) cart[idx].qty++;
  else
    cart.push({
      id: prod.id,
      name: prod.name,
      price: prod.price,
      image: prod.images?.[0],
      qty: 1,
    });
  saveCart();
  renderCartItems();
}

function renderCartItems() {
  cartItemsDiv.innerHTML = "";
  if (!cart.length) cartItemsDiv.innerHTML = "<p>Your cart is empty</p>";
  cart.forEach((item) => {
    const div = document.createElement("div");
    div.className = "cart-item";
    div.innerHTML = `
      <img src="${item.image || "https://via.placeholder.com/80"}" alt="" />
      <div style="flex:1">
        <div class="fw-bold">${item.name}</div>
        <div>Rs ${item.price} x ${item.qty}</div>
      </div>
      <div style="display:flex;flex-direction:column;gap:6px">
        <button class="btn btn-sm btn-outline-secondary inc" data-id="${
          item.id
        }">+</button>
        <button class="btn btn-sm btn-outline-secondary dec" data-id="${
          item.id
        }">-</button>
        <button class="btn btn-sm btn-outline-danger rem" data-id="${
          item.id
        }">Remove</button>
      </div>
    `;
    cartItemsDiv.appendChild(div);
  });

  // attach actions
  cartItemsDiv.querySelectorAll(".inc").forEach((b) =>
    b.addEventListener("click", (e) => {
      const id = e.target.dataset.id;
      const i = cart.find((x) => x.id === id);
      if (i) i.qty++;
      saveCart();
      renderCartItems();
    })
  );
  cartItemsDiv.querySelectorAll(".dec").forEach((b) =>
    b.addEventListener("click", (e) => {
      const id = e.target.dataset.id;
      const i = cart.find((x) => x.id === id);
      if (i) {
        i.qty = Math.max(1, i.qty - 1);
        saveCart();
        renderCartItems();
      }
    })
  );
  cartItemsDiv.querySelectorAll(".rem").forEach((b) =>
    b.addEventListener("click", (e) => {
      const id = e.target.dataset.id;
      cart = cart.filter((x) => x.id !== id);
      saveCart();
      renderCartItems();
    })
  );

  const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
  subtotalSpan.innerText = subtotal;
  const shipping = cart.length ? shippingFixed : 0;
  const total = subtotal + shipping;
  totalSpan.innerText = total;
}

// cart modal open/close
cartBtn.addEventListener("click", openCart);
closeCart.addEventListener("click", () => cartModal.classList.add("hidden"));
function openCart() {
  renderCartItems();
  cartModal.classList.remove("hidden");
}
clearCartBtn.addEventListener("click", () => {
  if (confirm("Clear cart?")) {
    cart = [];
    saveCart();
    renderCartItems();
  }
});

// checkout modal
checkoutBtn.addEventListener("click", () => {
  if (!cart.length) {
    alert("Cart is empty");
    return;
  }
  openCheckout();
});
function openCheckout() {
  const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
  checkoutSubtotal.innerText = subtotal;
  checkoutTotal.innerText = subtotal + shippingFixed;
  checkoutModal.classList.remove("hidden");
  cartModal.classList.add("hidden");
}
closeCheckout.addEventListener("click", () =>
  checkoutModal.classList.add("hidden")
);
document
  .getElementById("cancel-checkout")
  .addEventListener("click", () => checkoutModal.classList.add("hidden"));

// checkout form submit -> POST to Google Apps Script
const scriptURL = "https://script.google.com/macros/s/AKfycbwmuSGo8mWLLbSPqHgwEkmyXW1Wssxj2njZ3mQYtBWoNl774cvNeItw2PL5AeQmPKTM/exec"; // <-- replace with your Apps Script Web App URL

checkoutForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!cart.length) {
    alert("Cart empty");
    return;
  }
  const f = e.target;
  const order = {
    name: f.name.value,
    email: f.email.value,
    phone: f.phone.value,
    altphone: f.altphone.value || "",
    city: f.city.value,
    address: f.address.value,
    postcode: f.postcode.value || "",
    items: cart,
    subtotal: Number(checkoutSubtotal.innerText),
    shipping: shippingFixed,
    total: Number(checkoutTotal.innerText),
  };

  try {
    const res = await fetch(scriptURL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(order),
    });
    const data = await res.json();
    // clear cart, show thank you
    cart = [];
    saveCart();
    renderCartItems();
    checkoutModal.classList.add("hidden");
    showThankYou();

    // open wa.me prefilled message so admin is notified by the user device (no server)
    const adminNumber = "ADMIN_WHATSAPP"; // <-- replace e.g. 923001234567
    const waText = encodeURIComponent(
      `New order (row: ${data.row || "n/a"}) from ${order.name}. Total: Rs ${
        order.total
      }.`
    );
    window.open(`https://wa.me/${adminNumber}?text=${waText}`, "_blank");
  } catch (err) {
    console.error(err);
    alert("Error placing order. Try again.");
  }
});

function showThankYou() {
  tyModal.classList.remove("hidden");
}
tyClose.addEventListener("click", () => tyModal.classList.add("hidden"));

// admin button -> open admin.html
adminBtn.addEventListener("click", () => (window.location.href = "admin.html"));

// carousel auto
let slideIndex = 0;
const slidesWrap = document.getElementById("carousel-inner");
const slides = document.querySelectorAll(".carousel-slide");
function showSlide(n) {
  slidesWrap.style.transform = `translateX(-${n * 100}%)`;
}
document.getElementById("prev").addEventListener("click", () => {
  slideIndex = (slideIndex - 1 + slides.length) % slides.length;
  showSlide(slideIndex);
});
document.getElementById("next").addEventListener("click", () => {
  slideIndex = (slideIndex + 1) % slides.length;
  showSlide(slideIndex);
});
setInterval(() => {
  slideIndex = (slideIndex + 1) % slides.length;
  showSlide(slideIndex);
}, 5000);

// close modal if clicking outside content
document.addEventListener("click", (e) => {
  if (e.target.classList.contains("modal-overlay"))
    e.target.classList.add("hidden");
});
