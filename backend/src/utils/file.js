import fs from 'node:fs/promises';

export async function safeDeleteFile(filePath) {
  if (!filePath) return;
  try {
    await fs.unlink(filePath);
  } catch {
    // Ignore if file was already removed.
  }
}
