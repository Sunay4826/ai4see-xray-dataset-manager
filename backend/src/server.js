import express from 'express';
import cors from 'cors';
import path from 'node:path';
import categoriesRouter from './routes/categories.js';
import imagesRouter from './routes/images.js';
import statsRouter from './routes/stats.js';
import { ensureDataFile } from './data/store.js';

const app = express();
const PORT = process.env.PORT || 4000;

await ensureDataFile();

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.resolve(process.cwd(), 'src/uploads')));

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

app.use('/api/categories', categoriesRouter);
app.use('/api/images', imagesRouter);
app.use('/api/stats', statsRouter);

app.use((error, _req, res, _next) => {
  const status = error.status || 500;
  res.status(status).json({ message: error.message || 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`);
});
