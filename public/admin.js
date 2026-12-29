const msg = document.querySelector('#msg');

async function login() {
  try {
    const r = await fetch('/api/login', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({
        password: document.querySelector('#pass').value
      })
    });

    const d = await r.json();

    if (r.ok) {
      document.querySelector('#login').hidden = true;
      document.querySelector('#panel').hidden = false;
      refresh();
    } else {
      msg.textContent = d.error || 'خطا در ورود';
    }
  } catch (e) {
    msg.textContent = 'ارتباط با سرور برقرار نشد.';
  }
}

document.querySelector('#form').addEventListener('submit', async e => {
  e.preventDefault();

  const button = e.target.querySelector('button');
  button.disabled = true;
  button.textContent = 'در حال ثبت...';

  try {
    const r = await fetch('/api/products', {
      method: 'POST',
      body: new FormData(e.target)
    });

    if (!r.ok) {
      const d = await r.json();
      alert(d.error || 'ثبت محصول ناموفق بود.');
      return;
    }

    alert('لباس با موفقیت ثبت شد ❤️');
    e.target.reset();
    await refresh();

  } catch (e) {
    alert('ارتباط با سرور برقرار نشد.');
  } finally {
    button.disabled = false;
    button.textContent = 'ثبت مدل';
  }
});

async function refresh() {
  const r = await fetch('/api/products');
  const ps = await r.json();

  document.querySelector('#items').innerHTML =
    ps.map(p => `
      <p>
        ${p.name}
        <button onclick="del('${p.id}')">حذف</button>
      </p>
    `).join('') || 'هنوز مدلی ثبت نشده است.';
}

async function del(id) {
  if (confirm('این مدل حذف شود؟')) {
    await fetch('/api/products/' + id, {method: 'DELETE'});
    refresh();
  }
}
