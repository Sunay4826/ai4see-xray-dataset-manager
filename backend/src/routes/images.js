import { Router } from 'express';
import path from 'node:path';
import { nanoid } from 'nanoid';
import { upload } from '../middleware/upload.js';
import { readStore, writeStore } from '../data/store.js';
import { safeDeleteFile } from '../utils/file.js';

const router = Router();

function toPublicUrl(filename) {
  return `/uploads/${filename}`;
}

router.get('/', async (req, res, next) => {
  try {
    const query = String(req.query.q || '').toLowerCase();
    const categoryId = String(req.query.categoryId || 'all');
    const sort = String(req.query.sort || 'newest');

    const store = await readStore();
    const categoryMap = new Map(store.categories.map((c) => [c.id, c.name]));

    let images = store.images.map((image) => ({
      ...image,
      categoryName: categoryMap.get(image.categoryId) || 'Uncategorized'
    }));

    if (query) {
      images = images.filter((image) => {
        const haystack = `${image.filename} ${image.categoryName} ${(image.tags || []).join(' ')}`.toLowerCase();
        return haystack.includes(query);
      });
    }

    if (categoryId !== 'all') {
      images = images.filter((image) => image.categoryId === categoryId);
    }

    const sorters = {
      newest: (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
      oldest: (a, b) => new Date(a.createdAt) - new Date(b.createdAt),
      name: (a, b) => a.filename.localeCompare(b.filename),
      category: (a, b) => a.categoryName.localeCompare(b.categoryName)
    };

    images.sort(sorters[sort] || sorters.newest);
    res.json(images);
  } catch (error) {
    next(error);
  }
});

router.post('/', upload.array('images', 30), async (req, res, next) => {
  try {
    const files = req.files || [];
    const categoryId = String(req.body.categoryId || '').trim();
    const tags = String(req.body.tags || '')
      .split(',')
      .map((tag) => tag.trim())
      .filter(Boolean);

    if (!categoryId) {
      for (const file of files) {
        await safeDeleteFile(file.path);
      }
      res.status(400).json({ message: 'categoryId is required.' });
      return;
    }

    const store = await readStore();
    const hasCategory = store.categories.some((category) => category.id === categoryId);
    if (!hasCategory) {
      for (const file of files) {
        await safeDeleteFile(file.path);
      }
      res.status(404).json({ message: 'Category not found.' });
      return;
    }

    const createdAt = new Date().toISOString();
    const newImages = files.map((file) => ({
      id: nanoid(10),
      filename: file.originalname,
      categoryId,
      tags,
      size: file.size,
      mimeType: file.mimetype,
      createdAt,
      filePath: file.path,
      publicUrl: toPublicUrl(path.basename(file.path))
    }));

    store.images.push(...newImages);
    await writeStore(store);
    res.status(201).json(newImages);
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const store = await readStore();
    const index = store.images.findIndex((image) => image.id === req.params.id);
    if (index === -1) {
      res.status(404).json({ message: 'Image not found.' });
      return;
    }

    const [removed] = store.images.splice(index, 1);
    await writeStore(store);
    await safeDeleteFile(removed.filePath);
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
});

router.post('/bulk-delete', async (req, res, next) => {
  try {
    const ids = Array.isArray(req.body?.ids) ? req.body.ids : [];
    if (!ids.length) {
      res.status(400).json({ message: 'ids array is required.' });
      return;
    }

    const idSet = new Set(ids);
    const store = await readStore();
    const removed = [];

    store.images = store.images.filter((image) => {
      if (idSet.has(image.id)) {
        removed.push(image);
        return false;
      }
      return true;
    });

    await writeStore(store);
    await Promise.all(removed.map((image) => safeDeleteFile(image.filePath)));

    res.json({ success: true, deleted: removed.length });
  } catch (error) {
    next(error);
  }
});

export default router;
