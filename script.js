// script.js - final user-friendly version
// Replace MERCHANT_PHONE and SHEET_WEBHOOK below

const MERCHANT_PHONE = "03283595259"; // e.g. "92300xxxxxxx"  <-- your WhatsApp number, no +
const SHEET_WEBHOOK = "https://script.google.com/macros/s/AKfycbwSzVlU4lPVw2Dv-Ekg9ADUBtQ3rP7S5ypHbH4wo3-E7uKHrQqHdlAs0Izy6QOrjuq6/exec";  // e.g. "https://script.google.com/macros/s/AAA/exec" or leave empty

/* storage keys */
const STORAGE_PRODUCTS = "fs_products_v4";
const STORAGE_CART = "fs_cart_v4";
const STORAGE_ORDERS = "fs_orders_v4";
const STORAGE_SETTINGS = "fs_settings_v4";

/* sample products */
const sampleProducts = [
  { id: "p1", title: "Classic Printed Suit", category: "Suit", price: 2499, qty: 20, img: "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?q=80&w=1200&auto=format&fit=crop", desc: "Premium printed suit for everyday elegance." },
  { id: "p2", title: "Winter Woolen Dress", category: "Winter Dress", price: 3999, qty: 10, img: "https://images.unsplash.com/photo-1548247416-2a5d5a8d4f12?q=80&w=1200&auto=format&fit=crop", desc: "Warm & stylish winter collection." },
  { id: "p3", title: "Soft Cotton Hijab", category: "Hijab", price: 699, qty: 50, img: "https://images.unsplash.com/photo-1520975910395-9e29376fa6e4?q=80&w=1200&auto=format&fit=crop", desc: "Lightweight cotton hijab." }
];

let products = [];
let cart = {};
let orders = [];
let settings = { merchantPhone: MERCHANT_PHONE || "", adminPass: "admin123" };
let categories = new Set();

const $ = id => document.getElementById(id);
const fmt = n => "₨" + Number(n).toLocaleString();

/* Storage load/save */
function loadSettings(){
  try{ const raw = localStorage.getItem(STORAGE_SETTINGS); if(raw) settings = Object.assign(settings, JSON.parse(raw)); }catch(e){}
  if($("merchantPhone")) $("merchantPhone").value = settings.merchantPhone || "";
  if($("adminPassSet")) $("adminPassSet").value = settings.adminPass || "admin123";
}
function saveSettings(){
  settings.merchantPhone = $("merchantPhone").value.trim();
  const newPass = $("adminPassSet").value.trim();
  if(newPass) settings.adminPass = newPass;
  localStorage.setItem(STORAGE_SETTINGS, JSON.stringify(settings));
  alert("Settings saved.");
}

function loadProducts(){ try{ const r = localStorage.getItem(STORAGE_PRODUCTS); products = r ? JSON.parse(r) : sampleProducts.map(p=>Object.assign({},p)); }catch(e){ products = sampleProducts.map(p=>Object.assign({},p)); } rebuildCategories(); saveProducts(); }
function saveProducts(){ localStorage.setItem(STORAGE_PRODUCTS, JSON.stringify(products)); }
function loadCart(){ try{ const r = localStorage.getItem(STORAGE_CART); cart = r ? JSON.parse(r) : {}; }catch(e){ cart = {}; } renderCartUI(); }
function saveCart(){ localStorage.setItem(STORAGE_CART, JSON.stringify(cart)); }
function loadOrders(){ try{ const r = localStorage.getItem(STORAGE_ORDERS); orders = r ? JSON.parse(r) : []; }catch(e){ orders = []; } }
function saveOrders(){ localStorage.setItem(STORAGE_ORDERS, JSON.stringify(orders)); }

function rebuildCategories(){ categories = new Set(["All"]); products.forEach(p=> categories.add(p.category || "Uncategorized")); }

/* Render */
function renderCategories(){
  const wrap = $("categoryList"); wrap.innerHTML = "";
  Array.from(categories).forEach(cat=>{
    const btn = document.createElement("button");
    btn.className = "cat-btn";
    btn.textContent = cat;
    btn.onclick = ()=>{ document.querySelectorAll(".cat-btn").forEach(n=>n.classList.remove("active")); btn.classList.add("active"); renderProducts(); };
    if(cat === "All") btn.classList.add("active");
    wrap.appendChild(btn);
  });
}

function renderProducts(){
  const grid = $("productsGrid"); grid.innerHTML = "";
  const q = $("searchInput").value.trim().toLowerCase();
  const active = document.querySelector(".cat-btn.active");
  const cat = active ? active.textContent : "All";
  let items = products.slice();
  if(q) items = items.filter(p => (p.title + " " + (p.desc||"")).toLowerCase().includes(q));
  if(cat && cat !== "All") items = items.filter(p => (p.category||"") === cat);
  const sort = $("sortSel").value;
  if(sort === "price_asc") items.sort((a,b)=>a.price-b.price);
  else if(sort === "price_desc") items.sort((a,b)=>b.price-a.price);
  else items.reverse();
  $("productCount").textContent = items.length + " products";
  items.forEach(p=>{
    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = `
      <img src="${p.img||''}" alt="${p.title}" onerror="this.style.opacity=.6">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
        <div>
          <div class="title">${p.title}</div>
          <div class="small">${p.category||''}</div>
        </div>
        <div style="text-align:left">
          <div class="price">${fmt(p.price)}</div>
          <div class="small">Stock: ${p.qty}</div>
        </div>
      </div>
      <div class="desc">${p.desc||''}</div>
      <div class="actions">
        <button class="btn secondary" onclick='openProduct("${p.id}")'>Details</button>
        <button class="btn primary" onclick='addToCart("${p.id}")'>Add</button>
        <button class="btn secondary" onclick='buyNow("${p.id}")'>Buy Now</button>
      </div>
    `;
    grid.appendChild(card);
  });
}

/* Cart operations & UI */
function updateCartUI(){
  const badge = $("cartBadge");
  const cnt = Object.values(cart).reduce((s,i)=>s+i.qty,0);
  badge.textContent = cnt;
  const total = Object.values(cart).reduce((sum,i)=>sum + (i.product.price * i.qty), 0);
  $("cartTotal").textContent = fmt(total);
  saveCart();
  renderCartItems();
}

function renderCartUI(){ updateCartUI(); renderCartItems(); }

function renderCartItems(){
  const wrap = $("cartItemsWrap"); wrap.innerHTML = "";
  const items = Object.values(cart);
  if(items.length === 0){ wrap.innerHTML = '<div class="small">Cart is empty</div>'; return; }
  items.forEach(it=>{
    const p = it.product;
    const node = document.createElement("div");
    node.className = "cart-item";
    node.innerHTML = `
      <img src="${p.img||''}" alt="${p.title}">
      <div style="flex:1">
        <div style="font-weight:700">${p.title}</div>
        <div class="small">${fmt(p.price)} × ${it.qty} = ${fmt(p.price * it.qty)}</div>
        <div style="margin-top:6px;display:flex;gap:6px;align-items:center">
          <button class="btn secondary" onclick='changeQty("${p.id}", -1)'>-</button>
          <div class="small">${it.qty}</div>
          <button class="btn secondary" onclick='changeQty("${p.id}", 1)'>+</button>
          <button class="btn secondary" onclick='removeFromCart("${p.id}")'>Remove</button>
        </div>
      </div>
    `;
    wrap.appendChild(node);
  });
}

function addToCart(id){
  const p = products.find(x=>x.id===id); if(!p) return;
  if(!cart[id]) cart[id] = { product: p, qty: 0 };
  cart[id].qty += 1;
  if(cart[id].qty > p.qty){ alert("Stock not available"); cart[id].qty = p.qty; }
  updateCartUI();
  $("cartDrawer").classList.add("open");
}
function changeQty(id, delta){
  if(!cart[id]) return;
  cart[id].qty += delta;
  if(cart[id].qty <= 0) delete cart[id];
  updateCartUI();
}
function removeFromCart(id){ delete cart[id]; updateCartUI(); }
function clearCart(){ if(confirm("Clear entire cart?")){ cart = {}; updateCartUI(); } }

function buyNow(id){
  const p = products.find(x=>x.id===id); if(!p) return;
  cart = {}; cart[id] = { product: p, qty: 1 };
  updateCartUI();
  openCheckout();
}

/* Product modal */
function openProduct(id){
  const p = products.find(x=>x.id===id); if(!p) return;
  $("pTitle").textContent = p.title;
  $("pBody").innerHTML = `
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
      <div><img src="${p.img||''}" style="width:100%;height:340px;object-fit:cover;border-radius:8px" onerror="this.style.opacity=.6"></div>
      <div>
        <div style="font-weight:800;font-size:20px">${fmt(p.price)}</div>
        <div class="small" style="margin-top:6px">Stock: ${p.qty}</div>
        <div style="margin-top:12px">${p.desc||''}</div>
        <div style="margin-top:12px;display:flex;gap:8px">
          <button class="btn primary" onclick='addToCart("${p.id}")'>Add to Cart</button>
          <button class="btn secondary" onclick='buyNow("${p.id}")'>Buy Now</button>
        </div>
      </div>
    </div>
  `;
  $("productModal").classList.add("open");
}

/* Checkout & submit (opens wa.me from user's device) */
function openCheckout(){
  $("checkoutModal").classList.add("open");
  try{
    const last = JSON.parse(localStorage.getItem("fs_last_customer")||"{}");
    if(last.name) $("custName").value = last.name;
    if(last.phone) $("custPhone").value = last.phone;
    if(last.city) $("custCity").value = last.city;
    if(last.email) $("custEmail").value = last.email;
  }catch(e){}
}

async function submitCheckout(e){
  e.preventDefault();
  const items = Object.values(cart);
  if(items.length === 0){ alert("Cart is empty"); return; }
  const name = $("custName").value.trim();
  const phone = $("custPhone").value.trim();
  const alt = $("custAlt").value.trim();
  const email = $("custEmail").value.trim();
  const city = $("custCity").value.trim();
  const address = $("custAddress").value.trim();
  const notes = $("custNotes").value.trim();
  if(!name || !phone || !city || !address){ alert("Name, Phone, City and Address are required"); return; }

  // Build items summary
  let total = 0;
  const itemSummary = items.map(it=>{
    const p = it.product;
    const sub = p.price * it.qty;
    total += sub;
    return { title: p.title, qty: it.qty, price: p.price, subtotal: sub, img: p.img || "" };
  });

  // Build message lines
  let lines = [];
  lines.push("New Order - 4Teen Stars Collection");
  lines.push("------------------------------");
  itemSummary.forEach(it => {
    lines.push(`${it.title} × ${it.qty} = ${fmt(it.subtotal)}`);
    if(it.img) lines.push(`Image: ${it.img}`);
  });
  lines.push("------------------------------");
  lines.push(`Total: ${fmt(total)}`);
  lines.push("");
  lines.push("Customer Details:");
  lines.push(`Name: ${name}`);
  lines.push(`Phone: ${phone}`);
  if(alt) lines.push(`Alt: ${alt}`);
  if(email) lines.push(`Email: ${email}`);
  lines.push(`City: ${city}`);
  lines.push(`Address: ${address}`);
  if(notes) lines.push(`Notes: ${notes}`);
  lines.push("");
  lines.push("Thank you");

  const message = lines.join("\n");

  // Save order locally
  const order = {
    id: "ORD" + Date.now(),
    timestamp: new Date().toISOString(),
    customer: { name, phone, alt, email, city, address },
    items: itemSummary,
    total
  };
  orders.push(order); saveOrders();

  // Save last customer
  localStorage.setItem("fs_last_customer", JSON.stringify({ name, phone, email, city }));

  // Send to Google Sheet webhook if set (non-blocking)
  if(SHEET_WEBHOOK && SHEET_WEBHOOK.trim() !== ""){
    const payload = {
      name, phone, altPhone: alt, email, city, address, notes,
      cart: itemSummary.map(it=>`${it.title} × ${it.qty} = ${fmt(it.subtotal)}`).join(" | "),
      total: total
    };
    fetch(SHEET_WEBHOOK, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    }).catch(err => console.warn("Sheet webhook error", err));
  }

  // Determine merchant phone (prefer admin settings)
  loadSettings();
  const merchant = (settings.merchantPhone && settings.merchantPhone.length) ? settings.merchantPhone : (MERCHANT_PHONE || "");

  if(!merchant || merchant.length < 8){
    alert("Merchant WhatsApp number not set. Open Admin → Settings and set your WhatsApp number (e.g. 92300xxxxxxx).");
    return;
  }

  // Open WhatsApp chat (this opens on the user's device so message will be sent FROM the user)
  const waLink = `https://wa.me/${merchant}?text=${encodeURIComponent(message)}`;
  window.open(waLink, "_blank");

  // Show animated thank-you popup with user's name
  showThankYouPopup(name);

  // Clear cart
  cart = {}; saveCart(); updateCartUI();
  $("checkoutModal").classList.remove("open");
}

/* Thank-you popup */
function showThankYouPopup(name){
  const popup = $("thankyouPopup");
  $("thankName").textContent = `Thanks, ${name}!`;
  $("thankMsg").textContent = `Your order is almost ready — please send it via WhatsApp.`;
  popup.classList.add("open");
  // show for 6 seconds then hide
  setTimeout(()=>{ popup.classList.remove("open"); }, 6000);
}
$("thankClose")?.addEventListener?.("click", ()=> $("thankyouPopup").classList.remove("open"));

/* Admin: product CRUD */
let editingProductId = null;

function productFormSubmit(e){
  e.preventDefault();
  const title = $("prodTitle").value.trim();
  const category = $("prodCategory").value;
  const price = Number($("prodPrice").value) || 0;
  const qty = Number($("prodQty").value) || 0;
  const desc = $("prodDesc").value.trim();
  const url = $("prodImgUrl").value.trim();
  const file = $("prodImgFile").files[0];

  function finalize(imgData){
    if(editingProductId){
      const idx = products.findIndex(x=>x.id===editingProductId);
      if(idx >= 0) products[idx] = Object.assign(products[idx], { title, category, price, qty, desc, img: imgData });
      editingProductId = null;
    } else {
      const id = "p" + Date.now();
      products.push({ id, title, category, price, qty, desc, img: imgData });
    }
    saveProducts(); rebuildCategories(); renderCategories(); renderProducts(); renderAdminProducts();
    $("productForm").reset();
    alert("Product saved.");
  }

  if(file){
    const reader = new FileReader();
    reader.onload = function(ev){ finalize(ev.target.result); };
    reader.readAsDataURL(file);
  } else finalize(url || "");
}

function editProduct(id){
  const p = products.find(x=>x.id===id); if(!p) return;
  editingProductId = id;
  $("prodTitle").value = p.title;
  $("prodCategory").value = p.category || "Suit";
  $("prodPrice").value = p.price;
  $("prodQty").value = p.qty;
  $("prodDesc").value = p.desc || "";
  $("prodImgUrl").value = p.img || "";
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function deleteProduct(id){
  if(!confirm("Delete this product?")) return;
  products = products.filter(x=>x.id !== id);
  saveProducts(); rebuildCategories(); renderCategories(); renderProducts(); renderAdminProducts();
}

function renderAdminProducts(){
  const wrap = $("adminProducts"); wrap.innerHTML = "";
  if(products.length === 0){ wrap.innerHTML = "<div class='small'>No products</div>"; return; }
  products.forEach(p=>{
    const node = document.createElement("div");
    node.className = "admin-product";
    node.innerHTML = `
      <img src="${p.img||''}" style="width:72px;height:72px;object-fit:cover;border-radius:8px">
      <div style="flex:1">
        <div style="font-weight:800">${p.title}</div>
        <div class="small">${p.category} • ${fmt(p.price)} • stock ${p.qty}</div>
      </div>
      <div style="display:flex;flex-direction:column;gap:6px">
        <button class="btn secondary" onclick='editProduct("${p.id}")'>Edit</button>
        <button class="btn secondary" onclick='deleteProduct("${p.id}")'>Delete</button>
      </div>
    `;
    wrap.appendChild(node);
  });
}

/* Orders lookup */
function lookupOrders(){
  const phone = $("ordersPhone").value.trim();
  if(!phone){ alert("Enter phone"); return; }
  const found = orders.filter(o => o.customer && o.customer.phone && (o.customer.phone.includes(phone) || o.customer.phone.replace(/^0/,'92').includes(phone.replace(/^0/,'92')) ) );
  const wrap = $("ordersList"); wrap.innerHTML = "";
  if(found.length === 0){ wrap.innerHTML = "<div class='small'>No orders found for this number on this browser.</div>"; return; }
  found.forEach(o=>{
    const node = document.createElement("div");
    node.style = "padding:10px;border-radius:8px;background:#fff;margin-bottom:8px";
    node.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center">
      <div><strong>Order ${o.id}</strong><div class="small">${new Date(o.timestamp).toLocaleString()}</div></div>
      <div style="font-weight:800">${fmt(o.total)}</div>
    </div>
    <div style="margin-top:8px">${o.items.map(it=>`<div style="display:flex;gap:8px;align-items:center;margin-bottom:6px"><img src="${it.img||''}" style="width:46px;height:46px;object-fit:cover;border-radius:6px"><div><div style="font-weight:700">${it.title}</div><div class="small">${it.qty} × ${fmt(it.price)}</div></div></div>`).join("")}</div>
    <div class="small">Ship to: ${o.customer.name}, ${o.customer.city}, ${o.customer.address}</div>`;
    wrap.appendChild(node);
  });
}

/* Admin login & modal controls */
function adminLogin(){
  const v = $("adminPassInput").value;
  loadSettings();
  if(v === settings.adminPass){
    $("adminPanel").style.display = "block";
    $("adminLoginWrap").style.display = "none";
    renderAdminProducts();
  } else alert("Wrong password");
}
function openAdmin(){ $("adminModal").classList.add("open"); }
function closeAdmin(){ $("adminModal").classList.remove("open"); $("adminPanel").style.display="none"; $("adminLoginWrap").style.display="block"; }

/* Init */
function init(){
  loadSettings(); loadProducts(); loadCart(); loadOrders();
  renderCategories(); renderProducts(); updateCartUI();

  $("searchInput").addEventListener("input", renderProducts);
  $("sortSel").addEventListener("change", renderProducts);

  $("cartFab").addEventListener("click", ()=> $("cartDrawer").classList.toggle("open"));
  $("clearCart").addEventListener("click", clearCart);
  $("openCheckout").addEventListener("click", openCheckout);

  $("checkoutClose").addEventListener("click", ()=> $("checkoutModal").classList.remove("open"));
  $("checkoutBack").addEventListener("click", ()=> $("checkoutModal").classList.remove("open"));
  $("checkoutForm").addEventListener("submit", submitCheckout);

  $("pClose").addEventListener("click", ()=> $("productModal").classList.remove("open"));

  $("adminOpen").addEventListener("click", openAdmin);
  $("adminClose").addEventListener("click", closeAdmin);
  $("adminLoginBtn").addEventListener("click", adminLogin);
  $("productForm").addEventListener("submit", productFormSubmit);
  $("prodClear").addEventListener("click", ()=> $("productForm").reset());
  $("saveSettings").addEventListener("click", saveSettings);

  $("ordersOpen").addEventListener("click", ()=> $("ordersModal").classList.add("open"));
  $("ordersClose").addEventListener("click", ()=> $("ordersModal").classList.remove("open"));
  $("ordersLookup").addEventListener("click", lookupOrders);
}
document.addEventListener("DOMContentLoaded", init);

/* expose for inline onclick */
window.addToCart = addToCart;
window.buyNow = buyNow;
window.openProduct = openProduct;
window.changeQty = changeQty;
window.removeFromCart = removeFromCart;
window.editProduct = editProduct;
window.deleteProduct = deleteProduct;
