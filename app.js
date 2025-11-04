// Storage keys
const CART_KEY = 'demo_cart_v1';

// Utils
function money(n){ return `$${n.toFixed(2)}`; }
function qs(sel, root=document){ return root.querySelector(sel); }
function qsa(sel, root=document){ return Array.from(root.querySelectorAll(sel)); }
function getParam(name){ return new URLSearchParams(location.search).get(name); }

// Toast
let toastTimer;
function showToast(msg){
  const el = qs('#toast');
  if(!el) return;
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(()=> el.classList.remove('show'), 1800);
}

// Cart API
function readCart(){
  try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; } catch { return []; }
}
function writeCart(items){ localStorage.setItem(CART_KEY, JSON.stringify(items)); }
function getCartCount(){ return readCart().reduce((s,i)=> s + i.qty, 0); }
function findProduct(id){ return PRODUCTS.find(p => p.id === id); }
function addToCart(id, qty=1){
  const cart = readCart();
  const item = cart.find(i => i.id === id);
  if(item) item.qty += qty; else cart.push({ id, qty });
  writeCart(cart);
  updateCartBadge();
  const p = findProduct(id);
  showToast(`${p?.title || 'Item'} added to cart`);
}
function setQty(id, qty){
  const cart = readCart().map(i => i.id === id ? { ...i, qty: Math.max(1, qty|0) } : i);
  writeCart(cart);
}
function removeFromCart(id){
  const cart = readCart().filter(i => i.id !== id);
  writeCart(cart);
  updateCartBadge();
}
function clearCart(){ writeCart([]); updateCartBadge(); }

// Badge
function initCartBadge(){ updateCartBadge(); }
function updateCartBadge(){ const el = qs('#cartCount'); if(el) el.textContent = getCartCount(); }

// Listing Page
function initListingPage(){
  const grid = qs('#productGrid');
  if(!grid) return;
  // Populate categories
  const catSel = qs('#categorySelect');
  if(catSel){
    const cats = getAllCategories();
    cats.forEach(c => { const o = document.createElement('option'); o.value = c.toLowerCase(); o.textContent = c; catSel.appendChild(o); });
  }
  const search = qs('#searchInput');
  const sortSel = qs('#sortSelect');

  function render(){
    const term = (search?.value || '').toLowerCase();
    const cat = (catSel?.value || 'all');
    const sort = (sortSel?.value || 'popular');
    let items = PRODUCTS.slice();
    if(cat && cat !== 'all') items = items.filter(p => p.category.toLowerCase() === cat);
    if(term) items = items.filter(p => p.title.toLowerCase().includes(term));
    if(sort === 'price-asc') items.sort((a,b)=> a.price - b.price);
    if(sort === 'price-desc') items.sort((a,b)=> b.price - a.price);
    if(sort === 'popular') items.sort((a,b)=> b.rating - a.rating);
    grid.innerHTML = items.map(p => cardHTML(p)).join('');
    qsa('[data-add]').forEach(btn => btn.addEventListener('click', () => addToCart(btn.dataset.add)));
  }

  function cardHTML(p){
    return `
    <article class="card product-card">
      <a href="product.html?id=${p.id}" aria-label="View ${p.title}">
        <img class="product-image" src="${p.image}" alt="${p.title}">
      </a>
      <div class="product-body">
        <div class="title">${p.title}</div>
        <div class="muted">${p.category} • ⭐ ${p.rating}</div>
        <div class="row">
          <div class="price">${money(p.price)}</div>
          <button class="btn primary" data-add="${p.id}">Add to Cart</button>
        </div>
      </div>
    </article>`;
  }

  search?.addEventListener('input', render);
  catSel?.addEventListener('change', render);
  sortSel?.addEventListener('change', render);
  render();
}

// Product Page
function initProductPage(){
  const wrap = qs('#productDetail');
  if(!wrap) return;
  const id = getParam('id');
  const p = findProduct(id);
  if(!p){ wrap.innerHTML = `<p>Product not found.</p>`; return; }
  wrap.innerHTML = `
    <img class="product-hero" src="${p.image}" alt="${p.title}">
    <div class="card" style="padding:16px">
      <h1 style="margin-bottom:6px">${p.title}</h1>
      <div class="muted" style="margin-bottom:10px">${p.category} • ⭐ ${p.rating}</div>
      <p class="muted" style="margin-bottom:14px">${p.description}</p>
      <div class="row">
        <div class="price">${money(p.price)}</div>
        <div>
          <button class="btn primary" id="addBtn">Add to Cart</button>
        </div>
      </div>
    </div>`;
  qs('#addBtn')?.addEventListener('click', ()=> addToCart(p.id));
}

// Cart Page
function initCartPage(){
  const list = qs('#cartItems');
  if(!list) return;
  function render(){
    const cart = readCart();
    if(cart.length === 0){
      list.innerHTML = `<p>Your cart is empty.</p>`;
      qs('#subtotal').textContent = money(0);
      qs('#shipping').textContent = money(0);
      qs('#total').textContent = money(0);
      return;
    }
    const rows = cart.map(({id, qty}) => {
      const p = findProduct(id);
      const line = (p?.price || 0) * qty;
      return `
        <div class="cart-item" data-id="${id}">
          <img class="cart-thumb" src="${p?.image}" alt="${p?.title}">
          <div>
            <div class="title">${p?.title}</div>
            <div class="muted">${money(p?.price || 0)} • ${p?.category}</div>
          </div>
          <div style="display:flex;align-items:center;gap:10px">
            <div class="qty">
              <button data-dec aria-label="Decrease">−</button>
              <input data-qty type="number" min="1" value="${qty}">
              <button data-inc aria-label="Increase">＋</button>
            </div>
            <div style="width:90px;text-align:right">${money(line)}</div>
            <button class="btn" data-remove>Remove</button>
          </div>
        </div>`;
    }).join('');
    list.innerHTML = rows;

    // Totals
    const subtotal = cart.reduce((s,{id,qty}) => s + (findProduct(id)?.price || 0) * qty, 0);
    const shipping = subtotal > 0 ? 0 : 0;
    const total = subtotal + shipping;
    qs('#subtotal').textContent = money(subtotal);
    qs('#shipping').textContent = money(shipping);
    qs('#total').textContent = money(total);

    // Events
    qsa('.cart-item').forEach(row => {
      const id = row.dataset.id;
      row.querySelector('[data-inc]')?.addEventListener('click', ()=> { const v = row.querySelector('[data-qty]'); v.value = (parseInt(v.value||'1')+1); setQty(id, parseInt(v.value)); render(); });
      row.querySelector('[data-dec]')?.addEventListener('click', ()=> { const v = row.querySelector('[data-qty]'); v.value = Math.max(1, parseInt(v.value||'1')-1); setQty(id, parseInt(v.value)); render(); });
      row.querySelector('[data-qty]')?.addEventListener('change', e=> { setQty(id, parseInt(e.target.value||'1')); render(); });
      row.querySelector('[data-remove]')?.addEventListener('click', ()=> { removeFromCart(id); render(); });
    });
  }
  render();
}

// Checkout Page
function initCheckoutPage(){
  const itemsWrap = qs('#orderItems');
  if(!itemsWrap) return;
  const cart = readCart();
  if(cart.length === 0){ itemsWrap.innerHTML = '<p>Your cart is empty.</p>'; }
  else {
    itemsWrap.innerHTML = cart.map(({id,qty}) => {
      const p = findProduct(id);
      return `<div class="row"><span>${p?.title} × ${qty}</span><span>${money((p?.price||0)*qty)}</span></div>`;
    }).join('');
  }
  const subtotal = cart.reduce((s,{id,qty}) => s + (findProduct(id)?.price || 0) * qty, 0);
  qs('#subtotal').textContent = money(subtotal);
  qs('#shipping').textContent = money(0);
  qs('#total').textContent = money(subtotal);
}

function submitOrder(){
  // Mock submit
  showToast('Processing order…');
  setTimeout(()=>{
    clearCart();
    qs('.checkout-grid')?.classList.add('hidden');
    qs('#orderSuccess')?.classList.remove('hidden');
  }, 900);
}


