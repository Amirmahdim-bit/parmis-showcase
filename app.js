
async function load() {
  const list = document.querySelector('#list');

  try {
    const response = await fetch('/api/products');
    const products = await response.json();

    list.innerHTML = products.length
      ? products.map(product => `
          <article class="product">
            ${product.image
              ? `<img src="${product.image}" alt="${escapeHTML(product.name)}">`
              : ''}
            <div>
              <h3>${escapeHTML(product.name)}</h3>
              <p>${escapeHTML(product.description)}</p>
              <b>${escapeHTML(product.price)}</b>
              <p>${escapeHTML(product.category)}</p>
              <a class="btn"
                 href="https://wa.me/?text=${encodeURIComponent('سلام، این مدل رو می‌خواستم: ' + product.name)}"
                 target="_blank">
                سفارش در واتساپ
              </a>
            </div>
          </article>
        `).join('')
      : '<p style="text-align:center">به‌زودی مدل‌های جدید اضافه می‌شوند.</p>';

  } catch (error) {
    list.innerHTML = '<p>خطا در دریافت محصولات</p>';
  }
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

load();
