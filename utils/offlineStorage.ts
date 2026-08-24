// Offline Storage Engine using IndexedDB for "Teu Futuro"
// Enables offline viewing of basic user profiles, schools, students, teachers, and finance records.

const DB_NAME = 'TeuFuturoOfflineDB';
const DB_VERSION = 1;

export interface OfflineStores {
  users: 'users';
  schools: 'schools';
  students: 'students';
  teachers: 'teachers';
  payments: 'payments';
  meta: 'meta';
}

class OfflineStorageEngine {
  private db: IDBDatabase | null = null;
  private isSupported: boolean = typeof window !== 'undefined' && 'indexedDB' in window;

  public async getDB(): Promise<IDBDatabase | null> {
    if (!this.isSupported) return null;
    if (this.db) return this.db;

    return new Promise((resolve) => {
      try {
        const request = window.indexedDB.open(DB_NAME, DB_VERSION);

        request.onupgradeneeded = (event) => {
          const db = (event.target as IDBOpenDBRequest).result;
          
          if (!db.objectStoreNames.contains('users')) {
            db.createObjectStore('users', { keyPath: 'id' });
          }
          if (!db.objectStoreNames.contains('schools')) {
            db.createObjectStore('schools', { keyPath: 'id' });
          }
          if (!db.objectStoreNames.contains('students')) {
            db.createObjectStore('students', { keyPath: 'id' });
          }
          if (!db.objectStoreNames.contains('teachers')) {
            db.createObjectStore('teachers', { keyPath: 'id' });
          }
          if (!db.objectStoreNames.contains('payments')) {
            db.createObjectStore('payments', { keyPath: 'id' });
          }
          if (!db.objectStoreNames.contains('meta')) {
            db.createObjectStore('meta', { keyPath: 'key' });
          }
        };

        request.onsuccess = (event) => {
          this.db = (event.target as IDBOpenDBRequest).result;
          resolve(this.db);
        };

        request.onerror = (e) => {
          console.warn('[IndexedDB] Failed to open offline database:', e);
          resolve(null);
        };
      } catch (err) {
        console.warn('[IndexedDB] Initialization exception:', err);
        resolve(null);
      }
    });
  }

  public async setItem<T extends { id?: string; key?: string }>(storeName: keyof OfflineStores, item: T): Promise<void> {
    try {
      const db = await this.getDB();
      if (!db) {
        // Fallback to localStorage
        localStorage.setItem(`idb_fallback_${storeName}_${item.id || item.key || 'item'}`, JSON.stringify(item));
        return;
      }

      return new Promise((resolve, reject) => {
        try {
          const tx = db.transaction(storeName, 'readwrite');
          const store = tx.objectStore(storeName);
          store.put(item);
          tx.oncomplete = () => resolve();
          tx.onerror = () => reject(tx.error);
        } catch (e) {
          console.warn(`[IndexedDB] Error putting item in ${storeName}`, e);
          resolve();
        }
      });
    } catch (e) {
      console.warn(`[IndexedDB] setItem caught error`, e);
    }
  }

  public async setItems<T extends { id?: string; key?: string }>(storeName: keyof OfflineStores, items: T[]): Promise<void> {
    try {
      const db = await this.getDB();
      if (!db) {
        localStorage.setItem(`idb_fallback_${storeName}_all`, JSON.stringify(items));
        return;
      }

      return new Promise((resolve) => {
        try {
          const tx = db.transaction(storeName, 'readwrite');
          const store = tx.objectStore(storeName);
          items.forEach(item => {
            if (item) store.put(item);
          });
          tx.oncomplete = () => resolve();
          tx.onerror = () => {
            console.warn(`[IndexedDB] Batch put failed on ${storeName}`);
            resolve();
          };
        } catch (e) {
          console.warn(`[IndexedDB] Error batch setting items in ${storeName}`, e);
          resolve();
        }
      });
    } catch (e) {
      console.warn(`[IndexedDB] setItems caught error`, e);
    }
  }

  public async getItem<T>(storeName: keyof OfflineStores, id: string): Promise<T | null> {
    try {
      const db = await this.getDB();
      if (!db) {
        const item = localStorage.getItem(`idb_fallback_${storeName}_${id}`);
        return item ? JSON.parse(item) : null;
      }

      return new Promise((resolve) => {
        try {
          const tx = db.transaction(storeName, 'readonly');
          const store = tx.objectStore(storeName);
          const request = store.get(id);
          request.onsuccess = () => resolve(request.result || null);
          request.onerror = () => resolve(null);
        } catch (e) {
          resolve(null);
        }
      });
    } catch (e) {
      return null;
    }
  }

  public async getAll<T>(storeName: keyof OfflineStores): Promise<T[]> {
    try {
      const db = await this.getDB();
      if (!db) {
        const fallback = localStorage.getItem(`idb_fallback_${storeName}_all`);
        return fallback ? JSON.parse(fallback) : [];
      }

      return new Promise((resolve) => {
        try {
          const tx = db.transaction(storeName, 'readonly');
          const store = tx.objectStore(storeName);
          const request = store.getAll();
          request.onsuccess = () => resolve(request.result || []);
          request.onerror = () => resolve([]);
        } catch (e) {
          resolve([]);
        }
      });
    } catch (e) {
      return [];
    }
  }

  public async deleteItem(storeName: keyof OfflineStores, id: string): Promise<void> {
    try {
      const db = await this.getDB();
      if (!db) {
        localStorage.removeItem(`idb_fallback_${storeName}_${id}`);
        return;
      }

      return new Promise((resolve) => {
        try {
          const tx = db.transaction(storeName, 'readwrite');
          const store = tx.objectStore(storeName);
          store.delete(id);
          tx.oncomplete = () => resolve();
          tx.onerror = () => resolve();
        } catch (e) {
          resolve();
        }
      });
    } catch (e) {
      console.warn(`[IndexedDB] deleteItem caught error`, e);
    }
  }

  public async clearStore(storeName: keyof OfflineStores): Promise<void> {
    try {
      const db = await this.getDB();
      if (!db) return;

      return new Promise((resolve) => {
        try {
          const tx = db.transaction(storeName, 'readwrite');
          const store = tx.objectStore(storeName);
          store.clear();
          tx.oncomplete = () => resolve();
          tx.onerror = () => resolve();
        } catch (e) {
          resolve();
        }
      });
    } catch (e) {
      console.warn(`[IndexedDB] clearStore error`, e);
    }
  }
}

export const offlineStorage = new OfflineStorageEngine();

// Service Worker Registration Helper
export const registerServiceWorker = () => {
  if (typeof window !== 'undefined' && 'serviceWorker' in navigator && process.env.NODE_ENV === 'production') {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js')
        .then((reg) => {
          console.log('[SW] Service Worker registrado com sucesso:', reg.scope);
        })
        .catch((err) => {
          console.warn('[SW] Falha ao registrar Service Worker:', err);
        });
    });
  }
};
