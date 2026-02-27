import { Router } from 'express';
import { nanoid } from 'nanoid';
import { readStore, writeStore } from '../data/store.js';

const router = Router();

router.get('/', async (_req, res, next) => {
  try {
    const store = await readStore();
    res.json(store.categories);
  } catch (error) {
    next(error);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const name = String(req.body?.name || '').trim();
    if (!name) {
      res.status(400).json({ message: 'Category name is required.' });
      return;
    }

    const store = await readStore();
    const exists = store.categories.some((c) => c.name.toLowerCase() === name.toLowerCase());
    if (exists) {
      res.status(409).json({ message: 'Category already exists.' });
      return;
    }

    const category = { id: nanoid(8), name };
    store.categories.push(category);
    await writeStore(store);
    res.status(201).json(category);
  } catch (error) {
    next(error);
  }
});

router.patch('/:id', async (req, res, next) => {
  try {
    const name = String(req.body?.name || '').trim();
    if (!name) {
      res.status(400).json({ message: 'Category name is required.' });
      return;
    }

    const store = await readStore();
    const category = store.categories.find((c) => c.id === req.params.id);
    if (!category) {
      res.status(404).json({ message: 'Category not found.' });
      return;
    }

    category.name = name;
    await writeStore(store);
    res.json(category);
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const store = await readStore();
    if (store.categories.length <= 1) {
      res.status(400).json({ message: 'At least one category must remain.' });
      return;
    }

    const index = store.categories.findIndex((c) => c.id === req.params.id);
    if (index === -1) {
      res.status(404).json({ message: 'Category not found.' });
      return;
    }

    const [removed] = store.categories.splice(index, 1);
    const fallback = store.categories[0];
    if (fallback) {
      store.images = store.images.map((image) => {
        if (image.categoryId === removed.id) {
          return { ...image, categoryId: fallback.id };
        }
        return image;
      });
    }

    await writeStore(store);
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
});

export default router;
