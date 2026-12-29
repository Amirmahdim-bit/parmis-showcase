const msg = document.querySelector('#msg');
const form = document.querySelector('#form');

async function login() {
  try {
    const response = await fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        password: document.querySelector('#pass').value
      })
    });

    const data = await response.json();

    if (!response.ok) {
      msg.textContent = data.error || 'ورود ناموفق بود';
      return;
    }

    document.querySelector('#login').hidden = true;
    document.querySelector('#panel').hidden = false;
    await refresh();

  } catch {
    msg.textContent = 'ارتباط با سرور برقرار نشد';
  }
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();

  const button = form.querySelector('#submitBtn');
  button.disabled = true;
  button.textContent = 'در حال ثبت...';

  try {
    const response = await fetch('/api/products', {
      method: 'POST',
      body: new FormData(form)
    });

    const data = await response.json();

    if (!response.ok) {
      alert(data.error || 'ثبت محصول ناموفق بود');
      return;
    }

    alert('لباس با موفقیت اضافه شد ❤️');
    form.reset();
    document.querySelector('#preview').style.display = 'none';
    await refresh();

  } catch {
    alert('ارتباط با سرور برقرار نشد');
  } finally {
    button.disabled = false;
    button.textContent = 'ثبت لباس جدید';
  }
});

async function refresh() {
  const response = await fetch('/api/products');
  const products = await response.json();

  document.querySelector('#items').innerHTML =
    products.map(product => `
      <div class="product-row">
        ${product.image ? `<img src="${product.image}" alt="">` : ''}
        <div class="product-info">
          <strong>${escapeHTML(product.name)}</strong>
          <small>${escapeHTML(product.price)}</small>
        </div>
        <button class="delete" onclick="del('${product.id}')">حذف</button>
      </div>
    `).join('') || 'هنوز مدلی ثبت نشده است.';
}

async function del(id) {
  if (!confirm('این مدل حذف شود؟')) return;

  const response = await fetch('/api/products/' + encodeURIComponent(id), {
    method: 'DELETE'
  });

  if (response.ok) {
    await refresh();
  } else {
    alert('حذف ناموفق بود');
  }
}

async function logout() {
  await fetch('/api/logout', { method: 'POST' });
  location.reload();
}

function escapeHTML(value) {
  return String(value || '').replace(/[&<>"']/g, char => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[char]);
}
