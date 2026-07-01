import { openDB } from 'idb';

const DB_NAME = 'health_journal_photos';
const STORE_NAME = 'photos';
const DB_VERSION = 1;

function getDB() {
  return openDB(DB_NAME, DB_VERSION, {
    upgrade(db) {
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    },
  });
}

export async function savePhoto(id, file) {
  const db = await getDB();
  await db.put(STORE_NAME, file, id);
}

export async function getPhotoURL(id) {
  if (!id) return null;
  try {
    const db = await getDB();
    const blob = await db.get(STORE_NAME, id);
    if (!blob) return null;
    return URL.createObjectURL(blob);
  } catch {
    return null;
  }
}

export async function deletePhoto(id) {
  if (!id) return;
  try {
    const db = await getDB();
    await db.delete(STORE_NAME, id);
  } catch { /* silent */ }
}

export async function getPhotoCount() {
  try {
    const db = await getDB();
    const keys = await db.getAllKeys(STORE_NAME);
    return keys.length;
  } catch {
    return 0;
  }
}
