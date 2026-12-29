
const list = document.querySelector('#list');
const filters = document.querySelectorAll('.filter');

let products = [];

function escapeHTML(value) {
  return String(value || '').replace(/[&<>"']/g, char => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[char]);
}

function showProducts(category = 'all') {
  const filtered = category === 'all'
    ? products
    : products.filter(p => p.category === category);

  if (!filtered.length) {
    list.innerHTML = '<div class="empty">هنوز مدلی در این دسته ثبت نشده است.</div>';
    return;
  }

  list.innerHTML = filtered.map(p => {
    const name = escapeHTML(p.name);
    const description = escapeHTML(p.description);
    const price = escapeHTML(p.price);
    const categoryName = escapeHTML(p.category);
    const image = p.image
      ? `<img src="${p.image}" alt="${name}" loading="lazy">`
      : '';

    const message = encodeURIComponent(
      `سلام، درباره مدل ${p.name} از پارمیس سوال دارم.`
    );

    return `
      <article class="product">
        ${image}
        <h3>${name}</h3>
        <p>${description || categoryName}</p>
        ${price ? `<b>${price}</b>` : ''}
        <a href="https://wa.me/989122521933?text=${message}"
           target="_blank" rel="noopener">
          جزئیات و استعلام ↗
        </a>
      </article>
    `;
  }).join('');
}

filters.forEach(button => {
  button.addEventListener('click', () => {
    filters.forEach(item => item.classList.remove('active'));
    button.classList.add('active');
    showProducts(button.dataset.cat);
  });
});

async function load() {
  try {
    const response = await fetch('/api/products');

    if (!response.ok) throw new Error('خطا');

    products = await response.json();
    showProducts();

  } catch (error) {
    list.innerHTML = '<div class="empty">دریافت مدل‌ها ناموفق بود. دوباره تلاش کن.</div>';
  }
}

load();
