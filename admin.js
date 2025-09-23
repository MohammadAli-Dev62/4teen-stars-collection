// admin.js
const ADMIN_PASS = 'pass123'; // <-- replace with your password
const adminLogin = document.getElementById('adminLogin');
const loginSection = document.getElementById('login-section');
const panelSection = document.getElementById('panel-section');
const productForm = document.getElementById('productForm');
const adminProducts = document.getElementById('admin-products');
const openSheet = document.getElementById('openSheet');

let products = JSON.parse(localStorage.getItem('products') || '[]');
let editId = null;

adminLogin.addEventListener('submit', (e)=>{
  e.preventDefault();
  const p = document.getElementById('adminPassword').value;
  if(p === ADMIN_PASS){
    loginSection.classList.add('hidden');
    panelSection.classList.remove('hidden');
    renderAdminProducts();
    // set orders sheet link (replace YOUR_SHEET_LINK if you want)
    // openSheet.href = 'https://docs.google.com/spreadsheets/d/YOUR_SHEET_ID/edit';
  } else alert('Wrong password');
});

productForm.addEventListener('submit', (e)=>{
  e.preventDefault();
  const f = e.target;
  const obj = {
    id: editId || 'p' + Date.now(),
    name: f.name.value,
    price: Number(f.price.value),
    stock: Number(f.stock.value) || 0,
    category: f.category.value || '',
    images: [ f.image.value || 'https://via.placeholder.com/600x600?text=No+Image' ],
    description: f.description.value || ''
  };
  if(editId){
    products = products.map(p => p.id === editId ? obj : p);
  } else {
    products.unshift(obj);
  }
  localStorage.setItem('products', JSON.stringify(products));
  f.reset(); editId = null;
  renderAdminProducts();
  // also update store view
  localStorage.setItem('products', JSON.stringify(products));
  // refresh index products if open in same browser
  alert('Product saved');
});

document.getElementById('clearForm').addEventListener('click', ()=>{ productForm.reset(); editId = null; });

function renderAdminProducts(){
  adminProducts.innerHTML = '';
  products.forEach(p=>{
    const col = document.createElement('div');
    col.className = 'col-12';
    col.innerHTML = `
      <div class="card p-2 d-flex flex-row gap-3 align-items-center">
        <img src="${p.images[0]}" style="width:80px;height:80px;object-fit:cover;border-radius:6px">
        <div style="flex:1">
          <div class="fw-bold">${p.name}</div>
          <div>Rs ${p.price} • Stock: ${p.stock}</div>
        </div>
        <div style="display:flex;gap:6px">
          <button class="btn btn-sm btn-outline-primary edit" data-id="${p.id}">Edit</button>
          <button class="btn btn-sm btn-outline-danger del" data-id="${p.id}">Delete</button>
        </div>
      </div>
    `;
    adminProducts.appendChild(col);
  });

  adminProducts.querySelectorAll('.edit').forEach(b=> b.addEventListener('click', e=>{
    const id = e.target.dataset.id; const p = products.find(x=>x.id===id); if(!p) return;
    productForm.name.value = p.name; productForm.price.value = p.price; productForm.stock.value = p.stock;
    productForm.category.value = p.category; productForm.image.value = p.images[0]; productForm.description.value = p.description;
    editId = id;
  }));
  adminProducts.querySelectorAll('.del').forEach(b=> b.addEventListener('click', e=>{
    const id = e.target.dataset.id;
    if(confirm('Delete product?')){ products = products.filter(x=>x.id!==id); localStorage.setItem('products', JSON.stringify(products)); renderAdminProducts(); }
  }));
}
