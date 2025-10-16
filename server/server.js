const express = require('express');
const fs = require('fs').promises;
const path = require('path');

const app = express();
const PORT = process.env.PORT || 4000;
const DB_PATH = path.join(__dirname, 'db.json');

app.use(express.json());

// Very small cors for dev
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.sendStatus(200);
  next();
});

// helper: read DB
async function readDB() {
  try {
    const txt = await fs.readFile(DB_PATH, 'utf8');
    return JSON.parse(txt);
  } catch (err) {
    if (err.code === 'ENOENT') return { items: [] };
    throw err;
  }
}

// helper: write DB
async function writeDB(data) {
  await fs.writeFile(DB_PATH, JSON.stringify(data, null, 2), 'utf8');
}

// list items
app.get('/api/items', async (req, res) => {
  try {
    const db = await readDB();
    res.json(db.items || []);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'failed to read db' });
  }
});

// get item
app.get('/api/items/:id', async (req, res) => {
  const id = req.params.id;
  try {
    const db = await readDB();
    const item = (db.items || []).find(i => String(i.id) === String(id));
    if (!item) return res.status(404).json({ error: 'not found' });
    res.json(item);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'failed' });
  }
});

// create item
app.post('/api/items', async (req, res) => {
  try {
    const db = await readDB();
    const items = db.items || [];
    const payload = req.body;
    const id = Date.now();
    const newItem = { id, ...payload };
    items.push(newItem);
    await writeDB({ items });
    res.status(201).json(newItem);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'failed to create' });
  }
});

// update item
app.put('/api/items/:id', async (req, res) => {
  const id = req.params.id;
  const payload = req.body;
  try {
    const db = await readDB();
    const items = db.items || [];
    const idx = items.findIndex(i => String(i.id) === String(id));
    if (idx === -1) return res.status(404).json({ error: 'not found' });
    items[idx] = { ...items[idx], ...payload };
    await writeDB({ items });
    res.json(items[idx]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'failed to update' });
  }
});

// delete item
app.delete('/api/items/:id', async (req, res) => {
  const id = req.params.id;
  try {
    const db = await readDB();
    const items = db.items || [];
    const filtered = items.filter(i => String(i.id) !== String(id));
    if (filtered.length === items.length) return res.status(404).json({ error: 'not found' });
    await writeDB({ items: filtered });
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'failed to delete' });
  }
});

app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});