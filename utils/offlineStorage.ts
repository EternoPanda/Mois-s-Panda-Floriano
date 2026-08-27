// Offline Storage Engine using IndexedDB & LocalStorage Fallback for "Teu Futuro"
// Enables offline viewing and offline submission of activities, tasks, grades, attendance, and lessons.

const DB_NAME = 'TeuFuturoOfflineDB';
const DB_VERSION = 2;

export interface OfflineStores {
  users: 'users';
  schools: 'schools';
  students: 'students';
  teachers: 'teachers';
  payments: 'payments';
  activities: 'activities';
  submissions: 'submissions';
  sync_queue: 'sync_queue';
  grades: 'grades';
  attendance: 'attendance';
  meta: 'meta';
}

export type OfflineActionType = 
  | 'SUBMIT_ACTIVITY' 
  | 'CREATE_TASK' 
  | 'CREATE_LESSON' 
  | 'CREATE_EVALUATION' 
  | 'SAVE_GRADES' 
  | 'RECORD_ATTENDANCE' 
  | 'SEND_CHAT_MESSAGE'
  | 'UPDATE_STUDENT_STATUS'
  | 'UPDATE_PROFILE'
  | 'SCAN_DOCUMENT'
  | 'UPLOAD_DOCUMENT';

export interface OfflineQueueItem {
  id: string;
  type: OfflineActionType;
  timestamp: number;
  status: 'pending' | 'syncing' | 'synced' | 'failed';
  retryCount: number;
  error?: string;
  userId: string;
  userName?: string;
  userRole?: string;
  schoolId: string;
  title?: string;
  payload: any;
}

export interface ActivitySubmission {
  id: string;
  taskId: string;
  taskTitle: string;
  studentId: string;
  studentName: string;
  studentGrade: string;
  schoolId: string;
  subjectName: string;
  submittedAt: string;
  content: string;
  attachmentUrl?: string;
  attachmentName?: string;
  status: 'submitted' | 'graded' | 'pending_sync';
  grade?: number;
  feedback?: string;
  synced: boolean;
}

type SyncListener = (status: { isOnline: boolean; pendingCount: number; isSyncing: boolean }) => void;

class OfflineStorageEngine {
  private db: IDBDatabase | null = null;
  private isSupported: boolean = typeof window !== 'undefined' && 'indexedDB' in window;
  private listeners: Set<SyncListener> = new Set();
  private isSyncing: boolean = false;

  constructor() {
    if (typeof window !== 'undefined') {
      window.addEventListener('online', () => {
        console.log('[OfflineStorage] Conexão à Internet restabelecida. A processar fila de sincronização...');
        this.notifyListeners();
        this.processSyncQueue();
      });

      window.addEventListener('offline', () => {
        console.log('[OfflineStorage] Dispositivo Offline. Ações serão enfileiradas localmente.');
        this.notifyListeners();
      });
    }
  }

  public subscribe(listener: SyncListener): () => void {
    this.listeners.add(listener);
    // Initial notification
    this.getPendingQueueCount().then(count => {
      listener({
        isOnline: typeof navigator !== 'undefined' ? navigator.onLine : true,
        pendingCount: count,
        isSyncing: this.isSyncing
      });
    });
    return () => this.listeners.delete(listener);
  }

  private async notifyListeners(): Promise<void> {
    const count = await this.getPendingQueueCount();
    const state = {
      isOnline: typeof navigator !== 'undefined' ? navigator.onLine : true,
      pendingCount: count,
      isSyncing: this.isSyncing
    };
    this.listeners.forEach(fn => {
      try {
        fn(state);
      } catch (e) {
        console.error('[OfflineStorage] Error in sync listener', e);
      }
    });
  }

  public async getDB(): Promise<IDBDatabase | null> {
    if (!this.isSupported) return null;
    if (this.db) return this.db;

    return new Promise((resolve) => {
      try {
        const request = window.indexedDB.open(DB_NAME, DB_VERSION);

        request.onupgradeneeded = (event) => {
          const db = (event.target as IDBOpenDBRequest).result;
          
          const stores: (keyof OfflineStores)[] = [
            'users', 'schools', 'students', 'teachers', 'payments', 
            'activities', 'submissions', 'sync_queue', 'grades', 'attendance', 'meta'
          ];

          stores.forEach(storeName => {
            if (!db.objectStoreNames.contains(storeName)) {
              if (storeName === 'meta') {
                db.createObjectStore(storeName, { keyPath: 'key' });
              } else {
                db.createObjectStore(storeName, { keyPath: 'id' });
              }
            }
          });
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

  // ==========================================
  // OFFLINE QUEUE & ACTIVITY WORKFLOW ENGINE
  // ==========================================

  /**
   * Enfileira uma ação para sincronização futura quando sem internet
   */
  public async enqueueAction(action: {
    type: OfflineActionType;
    userId: string;
    userName?: string;
    userRole?: string;
    schoolId: string;
    title?: string;
    payload: any;
  }): Promise<OfflineQueueItem> {
    const queueItem: OfflineQueueItem = {
      id: `queue-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      type: action.type,
      timestamp: Date.now(),
      status: 'pending',
      retryCount: 0,
      userId: action.userId,
      userName: action.userName || 'Utilizador',
      userRole: action.userRole || 'UNKNOWN',
      schoolId: action.schoolId,
      title: action.title || `Ação ${action.type}`,
      payload: action.payload
    };

    // Store in IndexedDB sync_queue
    await this.setItem('sync_queue', queueItem);

    // Also maintain a backup in localStorage for guaranteed safety across reloads
    const localQueue: OfflineQueueItem[] = JSON.parse(localStorage.getItem('tf_sync_queue') || '[]');
    localQueue.push(queueItem);
    localStorage.setItem('tf_sync_queue', JSON.stringify(localQueue));

    console.log(`[OfflineStorage] Ação ${queueItem.type} enfileirada com sucesso (ID: ${queueItem.id})`);

    // Notify all UI listeners that pending items count changed
    this.notifyListeners();

    // If online, automatically trigger a background sync attempt
    if (typeof navigator !== 'undefined' && navigator.onLine) {
      setTimeout(() => this.processSyncQueue(), 500);
    }

    return queueItem;
  }

  public async getPendingQueue(filter?: { schoolId?: string; userId?: string }): Promise<OfflineQueueItem[]> {
    let items = await this.getAll<OfflineQueueItem>('sync_queue');
    if (!items || items.length === 0) {
      items = JSON.parse(localStorage.getItem('tf_sync_queue') || '[]');
    }

    if (filter?.schoolId) {
      items = items.filter(i => i.schoolId === filter.schoolId);
    }
    if (filter?.userId) {
      items = items.filter(i => i.userId === filter.userId);
    }

    return items.sort((a, b) => a.timestamp - b.timestamp);
  }

  public async getPendingQueueCount(): Promise<number> {
    const items = await this.getPendingQueue();
    return items.filter(i => i.status === 'pending' || i.status === 'failed').length;
  }

  public async markQueueItemStatus(id: string, status: OfflineQueueItem['status'], error?: string): Promise<void> {
    const item = await this.getItem<OfflineQueueItem>('sync_queue', id);
    if (item) {
      item.status = status;
      if (error) item.error = error;
      if (status === 'failed') item.retryCount = (item.retryCount || 0) + 1;
      await this.setItem('sync_queue', item);
    }

    // Update localStorage
    const localQueue: OfflineQueueItem[] = JSON.parse(localStorage.getItem('tf_sync_queue') || '[]');
    const updated = localQueue.map(i => i.id === id ? { ...i, status, error, retryCount: (i.retryCount || 0) + (status === 'failed' ? 1 : 0) } : i);
    localStorage.setItem('tf_sync_queue', JSON.stringify(updated));

    this.notifyListeners();
  }

  public async removeQueueItem(id: string): Promise<void> {
    await this.deleteItem('sync_queue', id);

    const localQueue: OfflineQueueItem[] = JSON.parse(localStorage.getItem('tf_sync_queue') || '[]');
    const filtered = localQueue.filter(i => i.id !== id);
    localStorage.setItem('tf_sync_queue', JSON.stringify(filtered));

    this.notifyListeners();
  }

  public async clearQueue(): Promise<void> {
    await this.clearStore('sync_queue');
    localStorage.removeItem('tf_sync_queue');
    this.notifyListeners();
  }

  // ==========================================
  // ACTIVITY & SUBMISSIONS STORAGE HELPERS
  // ==========================================

  public async saveOfflineSubmission(submission: ActivitySubmission): Promise<void> {
    await this.setItem('submissions', submission);

    // Save in school and student specific local storage collections
    const sId = submission.schoolId;
    const allSubs: ActivitySubmission[] = JSON.parse(localStorage.getItem(`tf_submissions_${sId}`) || '[]');
    const existingIndex = allSubs.findIndex(s => s.id === submission.id);
    if (existingIndex >= 0) {
      allSubs[existingIndex] = submission;
    } else {
      allSubs.push(submission);
    }
    localStorage.setItem(`tf_submissions_${sId}`, JSON.stringify(allSubs));
  }

  public async getOfflineSubmissions(filter?: { taskId?: string; studentId?: string; schoolId?: string }): Promise<ActivitySubmission[]> {
    let subs = await this.getAll<ActivitySubmission>('submissions');
    if (!subs || subs.length === 0) {
      const sId = filter?.schoolId || 'demo';
      subs = JSON.parse(localStorage.getItem(`tf_submissions_${sId}`) || '[]');
    }

    if (filter?.taskId) {
      subs = subs.filter(s => s.taskId === filter.taskId);
    }
    if (filter?.studentId) {
      subs = subs.filter(s => s.studentId === filter.studentId);
    }
    if (filter?.schoolId) {
      subs = subs.filter(s => s.schoolId === filter.schoolId);
    }

    return subs;
  }

  /**
   * Processa toda a fila de sincronização quando a internet estiver ativa
   */
  public async processSyncQueue(): Promise<{ total: number; synced: number; failed: number }> {
    if (this.isSyncing) {
      return { total: 0, synced: 0, failed: 0 };
    }

    const isOnline = typeof navigator !== 'undefined' ? navigator.onLine : true;
    if (!isOnline) {
      console.log('[OfflineStorage] Não é possível sincronizar: dispositivo sem ligação à internet.');
      return { total: 0, synced: 0, failed: 0 };
    }

    const pendingItems = await this.getPendingQueue();
    const toProcess = pendingItems.filter(item => item.status === 'pending' || item.status === 'failed');

    if (toProcess.length === 0) {
      return { total: 0, synced: 0, failed: 0 };
    }

    this.isSyncing = true;
    this.notifyListeners();

    let synced = 0;
    let failed = 0;

    console.log(`[OfflineStorage] A sincronizar ${toProcess.length} ação(ões) pendente(s)...`);

    for (const item of toProcess) {
      try {
        await this.markQueueItemStatus(item.id, 'syncing');

        // Apply corresponding synchronization logic according to action type
        const sId = item.schoolId || 'demo';

        switch (item.type) {
          case 'SUBMIT_ACTIVITY': {
            // Student submitted homework/activity
            const sub: ActivitySubmission = item.payload;
            const subs: ActivitySubmission[] = JSON.parse(localStorage.getItem(`tf_submissions_${sId}`) || '[]');
            const idx = subs.findIndex(s => s.id === sub.id);
            const updatedSub = { ...sub, synced: true, status: sub.status === 'pending_sync' ? 'submitted' : sub.status };
            if (idx >= 0) {
              subs[idx] = updatedSub;
            } else {
              subs.push(updatedSub);
            }
            localStorage.setItem(`tf_submissions_${sId}`, JSON.stringify(subs));
            await this.setItem('submissions', updatedSub);
            break;
          }

          case 'CREATE_TASK': {
            // Teacher created a new homework/task
            const task = item.payload;
            const tasks = JSON.parse(localStorage.getItem(`tf_tasks_${sId}`) || '[]');
            if (!tasks.some((t: any) => t.id === task.id)) {
              tasks.push(task);
              localStorage.setItem(`tf_tasks_${sId}`, JSON.stringify(tasks));
            }
            break;
          }

          case 'CREATE_LESSON': {
            // Teacher published a lesson material
            const lesson = item.payload;
            const lessons = JSON.parse(localStorage.getItem(`tf_p_lessons_${sId}`) || '[]');
            if (!lessons.some((l: any) => l.id === lesson.id)) {
              lessons.push(lesson);
              localStorage.setItem(`tf_p_lessons_${sId}`, JSON.stringify(lessons));
            }
            break;
          }

          case 'CREATE_EVALUATION': {
            // Teacher registered an evaluation
            const evalItem = item.payload;
            const evals = JSON.parse(localStorage.getItem(`tf_evaluations_${sId}`) || '[]');
            if (!evals.some((e: any) => e.id === evalItem.id)) {
              evals.push(evalItem);
              localStorage.setItem(`tf_evaluations_${sId}`, JSON.stringify(evals));
            }
            break;
          }

          case 'SAVE_GRADES': {
            // Teacher recorded grades for class
            const updatedGrades = item.payload;
            localStorage.setItem(`tf_grades_${sId}`, JSON.stringify(updatedGrades));
            break;
          }

          case 'RECORD_ATTENDANCE': {
            // Teacher recorded daily attendance
            const updatedAttendance = item.payload;
            localStorage.setItem(`tf_attendance_${sId}`, JSON.stringify(updatedAttendance));
            break;
          }

          case 'SEND_CHAT_MESSAGE': {
            // Message sent in class/school forum
            const msg = item.payload;
            const chat = JSON.parse(localStorage.getItem(`tf_chat_${sId}`) || '[]');
            if (!chat.some((m: any) => m.id === msg.id)) {
              chat.push(msg);
              localStorage.setItem(`tf_chat_${sId}`, JSON.stringify(chat));
            }
            break;
          }

          case 'SCAN_DOCUMENT':
          case 'UPLOAD_DOCUMENT': {
            // Document scanned/uploaded
            const doc = item.payload;
            const key = `tf_school_documents_${sId}`;
            const existingDocs = JSON.parse(localStorage.getItem(key) || '[]');
            const idx = existingDocs.findIndex((d: any) => d.id === doc.id);
            if (idx >= 0) {
              existingDocs[idx] = { ...doc, syncStatus: 'synced' };
            } else {
              existingDocs.unshift({ ...doc, syncStatus: 'synced' });
            }
            localStorage.setItem(key, JSON.stringify(existingDocs));
            break;
          }

          default:
            console.log(`[OfflineStorage] Ação genérica sincronizada: ${item.type}`);
            break;
        }

        // Successfully synced -> Remove from queue
        await this.removeQueueItem(item.id);
        synced++;
      } catch (err: any) {
        console.error(`[OfflineStorage] Erro ao sincronizar item ${item.id}:`, err);
        await this.markQueueItemStatus(item.id, 'failed', err.message || 'Erro desconhecido');
        failed++;
      }
    }

    this.isSyncing = false;
    this.notifyListeners();
    console.log(`[OfflineStorage] Ciclo de sincronização concluído: ${synced} sincronizados com sucesso, ${failed} falhas.`);

    return { total: toProcess.length, synced, failed };
  }

  // Document management helpers
  public async saveScannedDocument(doc: any): Promise<void> {
    const sId = doc.schoolId || 'demo';
    const key = `tf_school_documents_${sId}`;
    try {
      const docs = JSON.parse(localStorage.getItem(key) || '[]');
      const existingIdx = docs.findIndex((d: any) => d.id === doc.id);
      if (existingIdx >= 0) {
        docs[existingIdx] = doc;
      } else {
        docs.unshift(doc);
      }
      localStorage.setItem(key, JSON.stringify(docs));
    } catch (e) {
      console.error('[OfflineStorage] Erro ao guardar documento localmente:', e);
    }
  }

  public async getScannedDocuments(schoolId: string, studentId?: string): Promise<any[]> {
    const key = `tf_school_documents_${schoolId}`;
    try {
      const docs = JSON.parse(localStorage.getItem(key) || '[]');
      if (studentId) {
        return docs.filter((d: any) => d.studentId === studentId || d.uploaderId === studentId);
      }
      return docs;
    } catch (e) {
      console.error('[OfflineStorage] Erro ao carregar documentos:', e);
      return [];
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

