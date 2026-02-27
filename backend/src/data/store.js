import fs from 'node:fs/promises';
import path from 'node:path';

const dataPath = path.resolve(process.cwd(), 'src/data/db.json');

const defaultCategories = [
  'Lung X-Ray Image',
  'Fracture',
  'Dental',
  'Spine Xray',
  'Brain',
  'Chest'
];

const defaultState = {
  categories: defaultCategories.map((name) => ({ id: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'), name })),
  images: []
};

export async function ensureDataFile() {
  try {
    await fs.access(dataPath);
  } catch {
    await fs.mkdir(path.dirname(dataPath), { recursive: true });
    await fs.writeFile(dataPath, JSON.stringify(defaultState, null, 2));
  }
}

export async function readStore() {
  await ensureDataFile();
  const raw = await fs.readFile(dataPath, 'utf-8');
  return JSON.parse(raw);
}

export async function writeStore(nextState) {
  await fs.writeFile(dataPath, JSON.stringify(nextState, null, 2));
  return nextState;
}
