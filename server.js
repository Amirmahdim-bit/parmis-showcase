
const express = require('express');
const session = require('express-session');
const multer = require('multer');
const helmet = require('helmet');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const app = express();
app.set('trust proxy', 1);

const PORT = process.env.PORT || 3000;
const DATA = path.join(__dirname, 'data', 'products.json');

fs.mkdirSync(path.dirname(DATA), { recursive: true });

if (!fs.existsSync(DATA)) {
  fs.writeFileSync(DATA, '[]');
}

app.use(helmet({ contentSecurityPolicy: false }));
app.use(express.json({ limit: '10mb' }));

app.use(session({
  secret: process.env.SESSION_SECRET || 'development-secret-change-me',
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 86400000
  }
}));

app.use(express.static(path.join(__dirname, 'public')));

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }
});

const read = () => JSON.parse(fs.readFileSync(DATA, 'utf8'));
const write = products =>
  fs.writeFileSync(DATA, JSON.stringify(products, null, 2));

const auth = (req, res, next) => {
  if (req.session.admin) return next();
  return res.status(401).json({ error: 'ابتدا وارد مدیریت شوید.' });
};

app.post('/api/login', (req, res) => {
  const pass = process.env.ADMIN_PASSWORD;

  if (!pass || pass === 'change-this-password') {
    return res.status(500).json({ error: 'رمز مدیریت در تنظیمات هاست تعیین نشده است.' });
  }

  if (req.body.password !== pass) {
    return res.status(401).json({ error: 'رمز اشتباه است.' });
  }

  req.session.admin = true;
  res.json({ ok: true });
});

app.post('/api/logout', (req, res) => {
  req.session.destroy(() => res.json({ ok: true }));
});

app.get('/api/products', (req, res) => {
  res.json(read());
});

app.post('/api/products', auth, (req, res) => {
  upload.single('image')(req, res, (err) => {
    if (err) {
      return res.status(400).json({
        error: err.code === 'LIMIT_FILE_SIZE'
          ? 'حجم عکس باید کمتر از ۵ مگابایت باشد.'
          : 'آپلود عکس ناموفق بود.'
      });
    }

    try {
      const products = read();

      const p = {
        id: Date.now().toString(),
        name: req.body.name || '',
        category: req.body.category || 'لباس',
        price: req.body.price || '',
        description: req.body.description || '',
        image: req.file
          ? `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`
          : ''
      };

      products.unshift(p);
      write(products);

      res.json(p);
    } catch (error) {
      console.error('PRODUCT ERROR:', error);
      res.status(500).json({ error: 'ذخیره محصول ناموفق بود.' });
    }
  });
});

app.delete('/api/products/:id', auth, (req, res) => {
  const products = read().filter(p => p.id !== req.params.id);
  write(products);
  res.json({ ok: true });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log('PARMIS running on ' + PORT);
});
