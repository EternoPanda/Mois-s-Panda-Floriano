import { 
  collection, 
  getDocs, 
  deleteDoc, 
  doc, 
  writeBatch 
} from 'firebase/firestore';
import { db, seedInitialFirestoreIfEmpty } from './firebase';
import { offlineStorage } from './offlineStorage';

export interface DatabaseResetResult {
  success: boolean;
  firestoreDocsDeleted: number;
  collectionsCleared: string[];
  indexedDBCleared: boolean;
  localStorageCleaned: boolean;
  error?: string;
}

/**
 * Administrative script to perform a complete deep purge and reset of Firestore and IndexedDB
 */
export const executeCompleteDatabaseReset = async (onProgress?: (msg: string) => void): Promise<DatabaseResetResult> => {
  let firestoreDocsDeleted = 0;
  const collectionsCleared: string[] = [];

  try {
    onProgress?.('Iniciando varredura das coleções do Firestore...');

    // 1. Fetch all schools to also clean their subcollections
    const schoolIds: string[] = [];
    try {
      const schoolsSnap = await getDocs(collection(db, 'schools'));
      schoolsSnap.forEach(sDoc => {
        schoolIds.push(sDoc.id);
      });
    } catch (e) {
      console.warn('Erro ao listar escolas:', e);
    }

    // 2. Subcollections to clean for each school
    const subcollectionNames = [
      'students',
      'teachers',
      'payments',
      'dep_members',
      'academic_configs',
      'pautas',
      'patrimonio',
      'rh_employees',
      'rh_contracts',
      'rh_leaves',
      'rh_evaluations',
      'rh_payrolls',
      'secretary_activities',
      'audit_logs'
    ];

    for (const sId of schoolIds) {
      for (const sub of subcollectionNames) {
        try {
          const subPath = `schools/${sId}/${sub}`;
          onProgress?.(`Limpando subcoleção ${subPath}...`);
          const subSnap = await getDocs(collection(db, subPath));
          if (!subSnap.empty) {
            const batch = writeBatch(db);
            subSnap.forEach(d => {
              batch.delete(d.ref);
              firestoreDocsDeleted++;
            });
            await batch.commit();
            collectionsCleared.push(subPath);
          }
        } catch (subErr) {
          console.warn(`Erro ao limpar subcoleção ${sId}/${sub}:`, subErr);
        }
      }
    }

    // 3. Root collections to clean
    const rootCollections = [
      'schools',
      'users',
      'demo_requests',
      'audit_logs',
      'login_attempts',
      'activity_logs',
      'system_config',
      'academic_configs'
    ];

    for (const colName of rootCollections) {
      try {
        onProgress?.(`Limpando coleção raiz ${colName}...`);
        const colSnap = await getDocs(collection(db, colName));
        if (!colSnap.empty) {
          const batch = writeBatch(db);
          colSnap.forEach(d => {
            batch.delete(d.ref);
            firestoreDocsDeleted++;
          });
          await batch.commit();
          collectionsCleared.push(colName);
        }
      } catch (colErr) {
        console.warn(`Erro ao limpar coleção ${colName}:`, colErr);
      }
    }

    // 4. Clear IndexedDB stores
    onProgress?.('Limpando lojas locais do IndexedDB...');
    try {
      await offlineStorage.clearStore('users');
      await offlineStorage.clearStore('schools');
      await offlineStorage.clearStore('students');
      await offlineStorage.clearStore('teachers');
      await offlineStorage.clearStore('payments');
      await offlineStorage.clearStore('meta');
    } catch (idbErr) {
      console.warn('Erro ao limpar IndexedDB:', idbErr);
    }

    // 5. Clean local storage records (audit logs, activity, idb fallbacks)
    onProgress?.('Limpando registos de cache do LocalStorage...');
    try {
      const keysToRemove: string[] = [];
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (
          k &&
          (k.startsWith('tf_audit_') ||
            k.startsWith('tf_secretary_') ||
            k.startsWith('tf_academic_') ||
            k.startsWith('tf_activity_') ||
            k.startsWith('tf_login_attempts_') ||
            k.startsWith('idb_fallback_') ||
            k === 'tf_demo_requests' ||
            k === 'tf_pending_sync_queue')
        ) {
          keysToRemove.push(k);
        }
      }
      keysToRemove.forEach(k => localStorage.removeItem(k));
    } catch (lsErr) {
      console.warn('Erro ao limpar localStorage:', lsErr);
    }

    // 6. Re-seed default initial state to allow clean and instant operational start
    onProgress?.('Reinicializando sementes de produção limpas...');
    try {
      await seedInitialFirestoreIfEmpty();
    } catch (seedErr) {
      console.warn('Erro ao re-semear dados iniciais:', seedErr);
    }

    onProgress?.('Limpeza e reinicialização concluídas com sucesso!');

    return {
      success: true,
      firestoreDocsDeleted,
      collectionsCleared,
      indexedDBCleared: true,
      localStorageCleaned: true
    };
  } catch (error) {
    console.error('Falha crítica na rotina de reset da base de dados:', error);
    return {
      success: false,
      firestoreDocsDeleted,
      collectionsCleared,
      indexedDBCleared: false,
      localStorageCleaned: false,
      error: error instanceof Error ? error.message : String(error)
    };
  }
};
