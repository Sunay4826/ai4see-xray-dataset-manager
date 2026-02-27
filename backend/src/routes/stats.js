import { Router } from 'express';
import { readStore } from '../data/store.js';

const router = Router();

router.get('/', async (_req, res, next) => {
  try {
    const store = await readStore();
    const counts = store.categories.map((category) => {
      const total = store.images.filter((image) => image.categoryId === category.id).length;
      return {
        categoryId: category.id,
        categoryName: category.name,
        total
      };
    });

    const recentlyAdded = [...store.images]
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 5);

    res.json({
      totalImages: store.images.length,
      totalCategories: store.categories.length,
      counts,
      recentlyAdded
    });
  } catch (error) {
    next(error);
  }
});

export default router;
