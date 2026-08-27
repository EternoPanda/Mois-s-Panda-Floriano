import { collection, addDoc, getDocs, query, orderBy, limit, where } from 'firebase/firestore';
import { db } from './firebase';
import { User, UserRole } from '../types';

export interface AuditLogEntry {
  id?: string;
  timestamp: string;
  userId: string;
  userName: string;
  userRole: UserRole | string;
  schoolId?: string;
  schoolName?: string;
  action: string;
  category: 'Autenticação' | 'Propinas' | 'Documentos' | 'Registos Académicos' | 'Recrutamento' | 'Configurações' | 'Segurança' | 'Comunicação' | 'Geral';
  description: string;
  metadata?: Record<string, any>;
}

/**
 * Centralized activity logging service that records major user interactions in Firestore
 * for audit, compliance, and telemetry purposes.
 */
export const logActivity = async (entry: Omit<AuditLogEntry, 'timestamp'>): Promise<string> => {
  const timestamp = new Date().toISOString();
  const logData: AuditLogEntry = {
    ...entry,
    timestamp,
    schoolId: entry.schoolId || 'global'
  };

  const logId = `act-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`;
  const fullLog = { id: logId, ...logData };

  // 1. Local Storage persistence for instant UI & offline fallback
  try {
    const globalKey = 'tf_global_audit_logs';
    const existingGlobal = JSON.parse(localStorage.getItem(globalKey) || '[]');
    const updatedGlobal = [fullLog, ...existingGlobal].slice(0, 500); // keep last 500
    localStorage.setItem(globalKey, JSON.stringify(updatedGlobal));

    if (entry.schoolId && entry.schoolId !== 'global') {
      const schoolKey = `tf_audit_logs_${entry.schoolId}`;
      const existingSchool = JSON.parse(localStorage.getItem(schoolKey) || '[]');
      const updatedSchool = [fullLog, ...existingSchool].slice(0, 500);
      localStorage.setItem(schoolKey, JSON.stringify(updatedSchool));
    }

    // Broadcast custom event for live dashboard listeners
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('tf_activity_logged', { detail: fullLog }));
    }
  } catch (err) {
    console.warn('Could not cache activity log to localStorage:', err);
  }

  // 2. Persistent Firestore storage
  try {
    const logsCol = collection(db, 'audit_logs');
    await addDoc(logsCol, {
      ...logData,
      logId,
      createdAt: timestamp
    });
  } catch (firestoreErr) {
    // Firestore might be unavailable in offline mode, silently handled
    console.warn('Audit log queued locally (Firestore sync error):', firestoreErr);
  }

  return logId;
};

/**
 * Log activity helper using the current authenticated user context
 */
export const logUserActivity = async (
  user: User | null | undefined,
  action: string,
  category: AuditLogEntry['category'],
  description: string,
  metadata?: Record<string, any>
) => {
  return logActivity({
    userId: user?.id || 'anonymous',
    userName: user?.name || 'Utilizador Anónimo',
    userRole: user?.role || 'Visitante',
    schoolId: user?.schoolId || 'global',
    schoolName: user?.schoolName || undefined,
    action,
    category,
    description,
    metadata
  });
};

/**
 * Fetch recent activity logs from Firestore or LocalStorage
 */
export const fetchRecentAuditLogs = async (schoolId?: string, maxItems: number = 100): Promise<AuditLogEntry[]> => {
  try {
    const logsCol = collection(db, 'audit_logs');
    let q = query(logsCol, orderBy('timestamp', 'desc'), limit(maxItems));
    
    if (schoolId && schoolId !== 'global' && schoolId !== 'all') {
      q = query(logsCol, where('schoolId', '==', schoolId), orderBy('timestamp', 'desc'), limit(maxItems));
    }

    const snap = await getDocs(q);
    if (!snap.empty) {
      return snap.docs.map(doc => ({
        id: doc.id,
        ...(doc.data() as AuditLogEntry)
      }));
    }
  } catch (err) {
    console.warn('Reading audit logs from local cache:', err);
  }

  // Fallback to local storage
  try {
    const key = schoolId && schoolId !== 'all' ? `tf_audit_logs_${schoolId}` : 'tf_global_audit_logs';
    const local = localStorage.getItem(key);
    if (local) {
      return JSON.parse(local);
    }
  } catch {}

  return [];
};
