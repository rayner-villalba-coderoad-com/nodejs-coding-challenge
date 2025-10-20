import express, { Request, Response, NextFunction, Application } from 'express';
import fs from 'fs/promises';
import path from 'path';

interface Item {
  id: number;
  title?: string;
  description?: string;
  [key: string]: any;
}

interface Database {
  items: Item[];
}

const app: Application = express();
const PORT: number = parseInt(process.env.PORT || '4000', 10);
const DB_PATH: string = path.join(__dirname, '..', 'db.json');

app.use(express.json());

// Very small cors for dev
app.use((req: Request, res: Response, next: NextFunction): void => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') {
    res.sendStatus(200);
    return;
  }
  next();
});

// helper: read DB
async function readDB(): Promise<Database> {
  try {
    const txt: string = await fs.readFile(DB_PATH, 'utf8');
    return JSON.parse(txt);
  } catch (err: any) {
    if (err.code === 'ENOENT') return { items: [] };
    throw err;
  }
}

// helper: write DB
async function writeDB(data: Database): Promise<void> {
  await fs.writeFile(DB_PATH, JSON.stringify(data, null, 2), 'utf8');
}

// list items
app.get('/api/items', async (req: Request, res: Response): Promise<void> => {
  try {
    const db: Database = await readDB();
    res.json(db.items || []);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'failed to read db' });
  }
});

// get item
app.get('/api/items/:id', async (req: Request, res: Response): Promise<void> => {
  const id: string = req.params.id;
  try {
    const db: Database = await readDB();
    const item: Item | undefined = (db.items || []).find(i => String(i.id) === String(id));
    if (!item) {
      res.status(404).json({ error: 'not found' });
      return;
    }
    res.json(item);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'failed' });
  }
});

// create item
app.post('/api/items', async (req: Request, res: Response): Promise<void> => {
  try {
    const db: Database = await readDB();
    const items: Item[] = db.items || [];
    const payload: Partial<Item> = req.body;
    const id: number = Date.now();
    const newItem: Item = { id, ...payload };
    items.push(newItem);
    await writeDB({ items });
    res.status(201).json(newItem);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'failed to create' });
  }
});

// update item
app.put('/api/items/:id', async (req: Request, res: Response): Promise<void> => {
  const id: string = req.params.id;
  const payload: Partial<Item> = req.body;
  try {
    const db: Database = await readDB();
    const items: Item[] = db.items || [];
    const idx: number = items.findIndex(i => String(i.id) === String(id));
    if (idx === -1) {
      res.status(404).json({ error: 'not found' });
      return;
    }
    items[idx] = { ...items[idx], ...payload };
    await writeDB({ items });
    res.json(items[idx]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'failed to update' });
  }
});

// delete item
app.delete('/api/items/:id', async (req: Request, res: Response): Promise<void> => {
  const id: string = req.params.id;
  try {
    const db: Database = await readDB();
    const items: Item[] = db.items || [];
    const filtered: Item[] = items.filter(i => String(i.id) !== String(id));
    if (filtered.length === items.length) {
      res.status(404).json({ error: 'not found' });
      return;
    }
    await writeDB({ items: filtered });
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'failed to delete' });
  }
});

app.listen(PORT, (): void => {
  console.log(`Server listening on http://localhost:${PORT}`);
});

