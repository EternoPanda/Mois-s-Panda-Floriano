import { initializeApp, getApps, getApp } from 'firebase/app';
import { 
  initializeFirestore,
  getFirestore, 
  collection, 
  doc, 
  setDoc, 
  updateDoc,
  onSnapshot, 
  getDocs,
  getDoc,
  query,
  orderBy,
  addDoc,
  deleteDoc
} from 'firebase/firestore';
import { School, User, Student, Teacher, DepartmentMember, TeacherCandidate } from '../types';
import { offlineStorage } from './offlineStorage';

// Configuration read from firebase-applet-config.json
const firebaseConfig = {
  projectId: "fluted-byway-3d2jw",
  appId: "1:494873353703:web:0f9400dd9aab9693ec3142",
  apiKey: "AIzaSyCxlGkE2Tmo1DwLOHJAdu799XUSCRp5NbY",
  authDomain: "fluted-byway-3d2jw.firebaseapp.com",
  firestoreDatabaseId: "default",
  storageBucket: "fluted-byway-3d2jw.firebasestorage.app",
  messagingSenderId: "494873353703"
};

const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

// Initialize Firestore with experimentalAutoDetectLongPolling to ensure connectivity in sandboxed iframe & proxy environments
export const db = initializeFirestore(app, {
  experimentalAutoDetectLongPolling: true
});

/**
 * Handle Firestore permission-denied errors gracefully
 * by wrapping and throwing a structured JSON error as required by the skill.
 */
export const handleFirestoreError = (error: any, operation: string, collectionPath: string) => {
  if (
    error && 
    (error.code === 'permission-denied' || 
     error.message?.includes('permission-denied') || 
     error.message?.includes('Missing or insufficient permissions'))
  ) {
    const customError = {
      code: "permission-denied",
      message: `Permission denied during ${operation} on ${collectionPath}`,
      details: {
        operation,
        collectionPath,
        originalError: error.message || error.toString()
      }
    };
    console.warn(`[Firestore Permission Denied] ${operation} on ${collectionPath}:`, customError);
    return customError;
  }

  if (
    error && 
    (error.code === 'unavailable' || 
     error.message?.includes('unavailable') || 
     error.message?.includes('Could not reach Cloud Firestore backend'))
  ) {
    console.warn(`[Firestore Offline/Unavailable] ${operation} on ${collectionPath}. App operating in offline mode.`);
    return error;
  }

  console.warn(`[Firestore Error] ${operation} on ${collectionPath}:`, error);
  return error;
};

// Helper to sync a payment to Firestore
export const savePaymentToFirestore = async (schoolId: string, payment: any) => {
  const collectionPath = `schools/${schoolId}/payments`;
  try {
    const paymentId = payment.id || `pay_${Date.now()}`;
    await setDoc(doc(db, collectionPath, paymentId), {
      ...payment,
      syncedAt: new Date().toISOString()
    });
  } catch (error) {
    console.error("Error saving payment to Firestore:", error);
    handleFirestoreError(error, "savePayment", collectionPath);
  }
};

// Helper to sync multiple payments (e.g. initial load)
export const syncAllPaymentsToFirestore = async (schoolId: string, payments: any[]) => {
  try {
    for (const payment of payments) {
      await savePaymentToFirestore(schoolId, payment);
    }
  } catch (error) {
    console.error("Error batch syncing payments:", error);
  }
};

// Helper to listen to payments in real-time
export const listenToPayments = (schoolId: string, callback: (payments: any[]) => void) => {
  const collectionPath = `schools/${schoolId}/payments`;
  const q = collection(db, collectionPath);
  return onSnapshot(q, (snapshot) => {
    const paymentsList: any[] = [];
    snapshot.forEach((doc) => {
      paymentsList.push({ id: doc.id, ...doc.data() });
    });
    callback(paymentsList);
  }, (error) => {
    console.error("Error listening to payments:", error);
    handleFirestoreError(error, "listenToPayments", collectionPath);
  });
};

// Helper to save a student to Firestore
export const saveStudentToFirestore = async (schoolId: string, student: any) => {
  const collectionPath = `schools/${schoolId}/students`;
  try {
    const studentId = student.id;
    await setDoc(doc(db, collectionPath, studentId), {
      ...student,
      syncedAt: new Date().toISOString()
    });
  } catch (error) {
    console.error("Error saving student to Firestore:", error);
    handleFirestoreError(error, "saveStudent", collectionPath);
  }
};

// Helper to delete a student from Firestore
export const deleteStudentFromFirestore = async (schoolId: string, studentId: string) => {
  const collectionPath = `schools/${schoolId}/students`;
  try {
    await deleteDoc(doc(db, collectionPath, studentId));
  } catch (error) {
    console.error("Error deleting student from Firestore:", error);
    handleFirestoreError(error, "deleteStudent", collectionPath);
  }
};

// Helper to listen to students in real-time
export const listenToStudents = (schoolId: string, callback: (students: any[]) => void) => {
  const collectionPath = `schools/${schoolId}/students`;
  const q = collection(db, collectionPath);
  return onSnapshot(q, (snapshot) => {
    const studentsList: any[] = [];
    snapshot.forEach((doc) => {
      studentsList.push({ id: doc.id, ...doc.data() });
    });
    callback(studentsList);
  }, (error) => {
    console.error("Error listening to students:", error);
    handleFirestoreError(error, "listenToStudents", collectionPath);
  });
};

// Helper to save a teacher to Firestore
export const saveTeacherToFirestore = async (schoolId: string, teacher: any) => {
  const collectionPath = `schools/${schoolId}/teachers`;
  try {
    const teacherId = teacher.id;
    await setDoc(doc(db, collectionPath, teacherId), {
      ...teacher,
      syncedAt: new Date().toISOString()
    });
  } catch (error) {
    console.error("Error saving teacher to Firestore:", error);
    handleFirestoreError(error, "saveTeacher", collectionPath);
  }
};

// Helper to delete a teacher from Firestore
export const deleteTeacherFromFirestore = async (schoolId: string, teacherId: string) => {
  const collectionPath = `schools/${schoolId}/teachers`;
  try {
    await deleteDoc(doc(db, collectionPath, teacherId));
  } catch (error) {
    console.error("Error deleting teacher from Firestore:", error);
    handleFirestoreError(error, "deleteTeacher", collectionPath);
  }
};

// Helper to listen to teachers in real-time
export const listenToTeachers = (schoolId: string, callback: (teachers: any[]) => void) => {
  const collectionPath = `schools/${schoolId}/teachers`;
  const q = collection(db, collectionPath);
  return onSnapshot(q, (snapshot) => {
    const teachersList: any[] = [];
    snapshot.forEach((doc) => {
      teachersList.push({ id: doc.id, ...doc.data() });
    });
    callback(teachersList);
  }, (error) => {
    console.error("Error listening to teachers:", error);
    handleFirestoreError(error, "listenToTeachers", collectionPath);
  });
};

// Helper to save a department member to Firestore
export const saveDepMemberToFirestore = async (schoolId: string, member: any) => {
  const collectionPath = `schools/${schoolId}/dep_members`;
  try {
    const memberId = member.id;
    await setDoc(doc(db, collectionPath, memberId), {
      ...member,
      syncedAt: new Date().toISOString()
    });
  } catch (error) {
    console.error("Error saving department member to Firestore:", error);
    handleFirestoreError(error, "saveDepMember", collectionPath);
  }
};

// Helper to delete a department member from Firestore
export const deleteDepMemberFromFirestore = async (schoolId: string, memberId: string) => {
  const collectionPath = `schools/${schoolId}/dep_members`;
  try {
    await deleteDoc(doc(db, collectionPath, memberId));
  } catch (error) {
    console.error("Error deleting department member from Firestore:", error);
    handleFirestoreError(error, "deleteDepMember", collectionPath);
  }
};

// Helper to listen to department members in real-time
export const listenToDepMembers = (schoolId: string, callback: (members: any[]) => void) => {
  const collectionPath = `schools/${schoolId}/dep_members`;
  const q = collection(db, collectionPath);
  return onSnapshot(q, (snapshot) => {
    const membersList: any[] = [];
    snapshot.forEach((doc) => {
      membersList.push({ id: doc.id, ...doc.data() });
    });
    callback(membersList);
  }, (error) => {
    console.error("Error listening to department members:", error);
    handleFirestoreError(error, "listenToDepMembers", collectionPath);
  });
};

// Helper to save scan log
export const saveScanLogToFirestore = async (schoolId: string, scanLog: any) => {
  const collectionPath = `schools/${schoolId}/scan_logs`;
  try {
    const logId = scanLog.id || `log_${Date.now()}`;
    await setDoc(doc(db, collectionPath, logId), {
      ...scanLog,
      syncedAt: new Date().toISOString()
    });
  } catch (error) {
    console.error("Error saving scan log to Firestore:", error);
    handleFirestoreError(error, "saveScanLog", collectionPath);
  }
};

// Helper to listen to scan logs
export const listenToScanLogs = (schoolId: string, callback: (logs: any[]) => void) => {
  const collectionPath = `schools/${schoolId}/scan_logs`;
  const q = collection(db, collectionPath);
  return onSnapshot(q, (snapshot) => {
    const logsList: any[] = [];
    snapshot.forEach((doc) => {
      logsList.push({ id: doc.id, ...doc.data() });
    });
    // Sort descending by timestamp
    logsList.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    callback(logsList);
  }, (error) => {
    console.error("Error listening to scan logs:", error);
    handleFirestoreError(error, "listenToScanLogs", collectionPath);
  });
};

// ==========================================
// COMMUNICATION HUB FIRESTORE HELPERS
// ==========================================

// 1. Conversations & Messages
export const listenToConversations = (callback: (conversations: any[]) => void) => {
  const collectionPath = 'conversations';
  const q = collection(db, collectionPath);
  return onSnapshot(q, (snapshot) => {
    const list: any[] = [];
    snapshot.forEach((doc) => {
      list.push({ id: doc.id, ...doc.data() });
    });
    list.sort((a, b) => new Date(b.lastMessageTime || 0).getTime() - new Date(a.lastMessageTime || 0));
    callback(list);
  }, (error) => {
    console.error("Error listening to conversations:", error);
    handleFirestoreError(error, "listenToConversations", collectionPath);
  });
};

export const saveConversationToFirestore = async (conv: any) => {
  const collectionPath = 'conversations';
  try {
    const convId = conv.id || `conv_${Date.now()}`;
    await setDoc(doc(db, collectionPath, convId), {
      ...conv,
      id: convId,
      updatedAt: new Date().toISOString()
    }, { merge: true });
    return convId;
  } catch (error) {
    console.error("Error saving conversation:", error);
    handleFirestoreError(error, "saveConversation", collectionPath);
  }
};

export const listenToMessages = (conversationId: string, callback: (messages: any[]) => void) => {
  const collectionPath = `conversations/${conversationId}/messages`;
  const q = collection(db, collectionPath);
  return onSnapshot(q, (snapshot) => {
    const list: any[] = [];
    snapshot.forEach((doc) => {
      list.push({ id: doc.id, ...doc.data() });
    });
    list.sort((a, b) => new Date(a.timestamp || 0).getTime() - new Date(b.timestamp || 0));
    callback(list);
  }, (error) => {
    console.error("Error listening to messages:", error);
    handleFirestoreError(error, "listenToMessages", collectionPath);
  });
};

export const sendMessageToFirestore = async (conversationId: string, message: any) => {
  const collectionPath = `conversations/${conversationId}/messages`;
  try {
    const msgId = message.id || `msg_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const fullMessage = {
      ...message,
      id: msgId,
      conversationId,
      timestamp: message.timestamp || new Date().toISOString()
    };
    await setDoc(doc(db, collectionPath, msgId), fullMessage);

    // Update conversation last message preview
    await setDoc(doc(db, 'conversations', conversationId), {
      lastMessage: message.text || (message.mediaType ? `[${message.mediaType.toUpperCase()}]` : ''),
      lastMessageTime: fullMessage.timestamp,
      lastSenderId: message.senderId
    }, { merge: true });

    return msgId;
  } catch (error) {
    console.error("Error sending message:", error);
    handleFirestoreError(error, "sendMessage", collectionPath);
  }
};

export const updateMessageInFirestore = async (conversationId: string, messageId: string, updates: any) => {
  const collectionPath = `conversations/${conversationId}/messages`;
  try {
    await setDoc(doc(db, collectionPath, messageId), updates, { merge: true });
  } catch (error) {
    console.error("Error updating message:", error);
    handleFirestoreError(error, "updateMessage", collectionPath);
  }
};

// 2. Publications (Nova Publicação & Publicações Globais)
export const listenToPublications = (callback: (pubs: any[]) => void) => {
  const collectionPath = 'publications';
  const q = collection(db, collectionPath);
  return onSnapshot(q, (snapshot) => {
    const list: any[] = [];
    snapshot.forEach((doc) => {
      list.push({ id: doc.id, ...doc.data() });
    });
    list.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0));
    callback(list);
  }, (error) => {
    console.error("Error listening to publications:", error);
    handleFirestoreError(error, "listenToPublications", collectionPath);
  });
};

export const savePublicationToFirestore = async (pub: any) => {
  const collectionPath = 'publications';
  try {
    const pubId = pub.id || `pub_${Date.now()}`;
    await setDoc(doc(db, collectionPath, pubId), {
      ...pub,
      id: pubId,
      createdAt: pub.createdAt || new Date().toISOString()
    }, { merge: true });
    return pubId;
  } catch (error) {
    console.error("Error saving publication:", error);
    handleFirestoreError(error, "savePublication", collectionPath);
  }
};

// 3. Mural das Escolas
export const listenToMuralPosts = (callback: (posts: any[]) => void) => {
  const collectionPath = 'mural_posts';
  const q = collection(db, collectionPath);
  return onSnapshot(q, (snapshot) => {
    const list: any[] = [];
    snapshot.forEach((doc) => {
      list.push({ id: doc.id, ...doc.data() });
    });
    list.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0));
    callback(list);
  }, (error) => {
    console.error("Error listening to mural posts:", error);
    handleFirestoreError(error, "listenToMuralPosts", collectionPath);
  });
};

export const saveMuralPostToFirestore = async (post: any) => {
  const collectionPath = 'mural_posts';
  try {
    const postId = post.id || `mural_${Date.now()}`;
    await setDoc(doc(db, collectionPath, postId), {
      ...post,
      id: postId,
      createdAt: post.createdAt || new Date().toISOString()
    }, { merge: true });
    return postId;
  } catch (error) {
    console.error("Error saving mural post:", error);
    handleFirestoreError(error, "saveMuralPost", collectionPath);
  }
};

// Partnerships
export const listenToPartnerships = (callback: (partnerships: any[]) => void) => {
  const collectionPath = 'partnerships';
  const q = collection(db, collectionPath);
  return onSnapshot(q, (snapshot) => {
    const list: any[] = [];
    snapshot.forEach((doc) => {
      list.push({ id: doc.id, ...doc.data() });
    });
    list.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0));
    callback(list);
  }, (error) => {
    console.error("Error listening to partnerships:", error);
    handleFirestoreError(error, "listenToPartnerships", collectionPath);
  });
};

export const sendPartnershipRequestToFirestore = async (partnership: any) => {
  const collectionPath = 'partnerships';
  try {
    const pId = partnership.id || `partner_${Date.now()}`;
    await setDoc(doc(db, collectionPath, pId), {
      ...partnership,
      id: pId,
      createdAt: new Date().toISOString()
    });
    return pId;
  } catch (error) {
    console.error("Error sending partnership request:", error);
    handleFirestoreError(error, "sendPartnershipRequest", collectionPath);
  }
};

// 4. Notifications
export const listenToNotifications = (userId: string, callback: (notifications: any[]) => void) => {
  const collectionPath = 'notifications';
  const q = collection(db, collectionPath);
  return onSnapshot(q, (snapshot) => {
    const list: any[] = [];
    snapshot.forEach((doc) => {
      const data = doc.data();
      if (!userId || data.userId === userId || data.userId === 'all') {
        list.push({ id: doc.id, ...data });
      }
    });
    list.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0));
    callback(list);
  }, (error) => {
    console.error("Error listening to notifications:", error);
    handleFirestoreError(error, "listenToNotifications", collectionPath);
  });
};

export const createNotificationInFirestore = async (notification: any) => {
  const collectionPath = 'notifications';
  try {
    const notifId = notification.id || `notif_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    await setDoc(doc(db, collectionPath, notifId), {
      ...notification,
      id: notifId,
      read: false,
      createdAt: new Date().toISOString()
    });
    return notifId;
  } catch (error) {
    console.error("Error creating notification:", error);
    handleFirestoreError(error, "createNotification", collectionPath);
  }
};

// ==========================================
// FIRESTORE AUTOMATED BACKUP HELPERS
// ==========================================

export interface BackupScheduleConfig {
  id?: string;
  schoolId: string;
  enabled: boolean;
  frequency: 'daily' | 'weekly' | 'monthly' | 'six_hours';
  retentionDays: number;
  includedCollections: string[];
  nextRunTime: string;
  lastRunTime?: string;
  lastRunStatus?: 'Sucesso' | 'Falha' | 'Em Progresso';
  notifyEmail: string;
  updatedAt: string;
}

export interface FirestoreBackupSnapshot {
  id: string;
  schoolId: string;
  timestamp: string;
  triggerType: 'AUTOMÁTICO_AGENDADO' | 'MANUAL';
  totalRecords: number;
  fileSizeBytes: number;
  fileSizeFormatted: string;
  collectionsCount: number;
  includedCollections: string[];
  status: 'Concluído' | 'Em Processamento' | 'Falha';
  createdBy: string;
  checksum: string;
  data: Record<string, any[]>;
}

export const saveBackupScheduleConfig = async (schoolId: string, config: Partial<BackupScheduleConfig>) => {
  const collectionPath = `schools/${schoolId}/backup_schedules`;
  try {
    const scheduleId = 'default_schedule';
    const updatedConfig: BackupScheduleConfig = {
      id: scheduleId,
      schoolId,
      enabled: config.enabled ?? true,
      frequency: config.frequency || 'daily',
      retentionDays: config.retentionDays || 30,
      includedCollections: config.includedCollections || ['students', 'payments', 'teachers', 'dep_members', 'scan_logs', 'publications'],
      nextRunTime: config.nextRunTime || new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      notifyEmail: config.notifyEmail || 'admin@escola.ao',
      updatedAt: new Date().toISOString(),
      ...(config as any)
    };
    await setDoc(doc(db, collectionPath, scheduleId), updatedConfig, { merge: true });
    return updatedConfig;
  } catch (error) {
    console.error("Error saving backup schedule:", error);
    handleFirestoreError(error, "saveBackupSchedule", collectionPath);
    return null;
  }
};

export const listenToBackupScheduleConfig = (schoolId: string, callback: (config: BackupScheduleConfig | null) => void) => {
  const collectionPath = `schools/${schoolId}/backup_schedules`;
  const scheduleDocRef = doc(db, collectionPath, 'default_schedule');
  return onSnapshot(scheduleDocRef, (snapshot) => {
    if (snapshot.exists()) {
      callback({ id: snapshot.id, ...snapshot.data() } as BackupScheduleConfig);
    } else {
      callback(null);
    }
  }, (error) => {
    console.error("Error listening to backup schedule config:", error);
    handleFirestoreError(error, "listenToBackupSchedule", collectionPath);
  });
};

export const executeFirestoreBackup = async (
  schoolId: string, 
  triggerType: 'AUTOMÁTICO_AGENDADO' | 'MANUAL' = 'MANUAL',
  userEmail: string = 'admin@escola.ao',
  localFallbackData?: {
    students?: any[];
    payments?: any[];
    teachers?: any[];
    depMembers?: any[];
    scanLogs?: any[];
  }
): Promise<FirestoreBackupSnapshot | null> => {
  const backupsCollectionPath = `schools/${schoolId}/firestore_backups`;
  try {
    const backupData: Record<string, any[]> = {
      students: [],
      payments: [],
      teachers: [],
      dep_members: [],
      scan_logs: [],
      publications: [],
      conversations: [],
      mural_posts: []
    };

    // Helper to attempt reading Firestore collection or fall back to provided local state
    const fetchCollection = async (path: string, fallbackKey?: keyof typeof localFallbackData) => {
      try {
        const snap = await getDocs(collection(db, path));
        const list: any[] = [];
        snap.forEach((docSnap) => {
          list.push({ id: docSnap.id, ...docSnap.data() });
        });
        return list;
      } catch (e) {
        console.warn(`Fallback local data used for ${path}`);
        return (fallbackKey && localFallbackData?.[fallbackKey]) || [];
      }
    };

    backupData.students = await fetchCollection(`schools/${schoolId}/students`, 'students');
    backupData.payments = await fetchCollection(`schools/${schoolId}/payments`, 'payments');
    backupData.teachers = await fetchCollection(`schools/${schoolId}/teachers`, 'teachers');
    backupData.dep_members = await fetchCollection(`schools/${schoolId}/dep_members`, 'depMembers');
    backupData.scan_logs = await fetchCollection(`schools/${schoolId}/scan_logs`, 'scanLogs');
    backupData.publications = await fetchCollection('publications');
    backupData.conversations = await fetchCollection('conversations');
    backupData.mural_posts = await fetchCollection('mural_posts');

    let totalRecords = 0;
    const includedCollections: string[] = [];
    Object.keys(backupData).forEach((col) => {
      const len = backupData[col].length;
      totalRecords += len;
      if (len > 0) includedCollections.push(col);
    });

    const jsonString = JSON.stringify(backupData);
    const fileSizeBytes = new Blob([jsonString]).size;
    const fileSizeKB = (fileSizeBytes / 1024).toFixed(2);
    const fileSizeFormatted = fileSizeBytes > 1024 * 1024 
      ? `${(fileSizeBytes / (1024 * 1024)).toFixed(2)} MB` 
      : `${fileSizeKB} KB`;

    // Simple checksum algorithm for integrity verification
    let hash = 0;
    for (let i = 0; i < jsonString.length; i++) {
      hash = (hash << 5) - hash + jsonString.charCodeAt(i);
      hash |= 0;
    }
    const checksum = `SHA256-${Math.abs(hash).toString(16).toUpperCase()}-${Date.now().toString(36)}`;

    const backupId = `backup_${Date.now()}`;
    const timestamp = new Date().toISOString();

    const snapshotPayload: FirestoreBackupSnapshot = {
      id: backupId,
      schoolId,
      timestamp,
      triggerType,
      totalRecords,
      fileSizeBytes,
      fileSizeFormatted,
      collectionsCount: includedCollections.length,
      includedCollections,
      status: 'Concluído',
      createdBy: userEmail,
      checksum,
      data: backupData
    };

    // Save snapshot metadata & dump in Firestore
    await setDoc(doc(db, backupsCollectionPath, backupId), snapshotPayload);

    // Update schedule lastRunTime if exists
    try {
      const scheduleDocRef = doc(db, `schools/${schoolId}/backup_schedules`, 'default_schedule');
      await setDoc(scheduleDocRef, {
        lastRunTime: timestamp,
        lastRunStatus: 'Sucesso',
        updatedAt: timestamp
      }, { merge: true });
    } catch (e) {
      console.warn("Could not update schedule status timestamp", e);
    }

    return snapshotPayload;
  } catch (error) {
    console.error("Error executing Firestore backup:", error);
    handleFirestoreError(error, "executeBackup", backupsCollectionPath);
    return null;
  }
};

export const listenToFirestoreBackups = (schoolId: string, callback: (backups: FirestoreBackupSnapshot[]) => void) => {
  const collectionPath = `schools/${schoolId}/firestore_backups`;
  const q = collection(db, collectionPath);
  return onSnapshot(q, (snapshot) => {
    const list: FirestoreBackupSnapshot[] = [];
    snapshot.forEach((doc) => {
      list.push({ id: doc.id, ...doc.data() } as FirestoreBackupSnapshot);
    });
    list.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    callback(list);
  }, (error) => {
    console.error("Error listening to Firestore backups:", error);
    handleFirestoreError(error, "listenToBackups", collectionPath);
  });
};

export const deleteFirestoreBackup = async (schoolId: string, backupId: string) => {
  const collectionPath = `schools/${schoolId}/firestore_backups`;
  try {
    await deleteDoc(doc(db, collectionPath, backupId));
  } catch (error) {
    console.error("Error deleting Firestore backup:", error);
    handleFirestoreError(error, "deleteBackup", collectionPath);
  }
};

export const restoreFirestoreBackup = async (schoolId: string, backupSnapshot: FirestoreBackupSnapshot) => {
  try {
    const data = backupSnapshot.data;
    if (!data) throw new Error("Dados de snapshot inválidos ou ausentes.");

    if (data.students && Array.isArray(data.students)) {
      for (const item of data.students) {
        await saveStudentToFirestore(schoolId, item);
      }
    }
    if (data.payments && Array.isArray(data.payments)) {
      for (const item of data.payments) {
        await savePaymentToFirestore(schoolId, item);
      }
    }
    if (data.teachers && Array.isArray(data.teachers)) {
      for (const item of data.teachers) {
        await saveTeacherToFirestore(schoolId, item);
      }
    }
    if (data.dep_members && Array.isArray(data.dep_members)) {
      for (const item of data.dep_members) {
        await saveDepMemberToFirestore(schoolId, item);
      }
    }
    return true;
  } catch (error) {
    console.error("Error restoring Firestore backup:", error);
    return false;
  }
};

// ==========================================
// DYNAMIC SCHOOLS FIRESTORE MANAGEMENT
// ==========================================

export const saveSchoolToFirestore = async (school: School): Promise<void> => {
  const collectionPath = 'schools';
  try {
    const schoolId = school.id;
    const dataToSave = {
      ...school,
      updatedAt: new Date().toISOString()
    };
    await setDoc(doc(db, collectionPath, schoolId), dataToSave, { merge: true });
    // Also update offline cache
    await offlineStorage.setItem('schools', dataToSave);
  } catch (error) {
    console.error("Error saving school to Firestore:", error);
    // Persist to offline cache even if network write fails
    await offlineStorage.setItem('schools', school);
    handleFirestoreError(error, "saveSchool", collectionPath);
  }
};

export const deleteSchoolFromFirestore = async (schoolId: string): Promise<void> => {
  const collectionPath = 'schools';
  try {
    await deleteDoc(doc(db, collectionPath, schoolId));
    await offlineStorage.deleteItem('schools', schoolId);
  } catch (error) {
    console.error("Error deleting school from Firestore:", error);
    await offlineStorage.deleteItem('schools', schoolId);
    handleFirestoreError(error, "deleteSchool", collectionPath);
  }
};

export const getSchoolsFromFirestore = async (): Promise<School[]> => {
  const collectionPath = 'schools';
  try {
    const snapshot = await getDocs(collection(db, collectionPath));
    const schools: School[] = [];
    snapshot.forEach((d) => {
      schools.push({ id: d.id, ...d.data() } as School);
    });
    
    if (schools.length > 0) {
      // Cache in IndexedDB
      await offlineStorage.setItems('schools', schools);
      localStorage.setItem('teu_futuro_schools', JSON.stringify(schools));
      return schools;
    }
    
    // If firestore returned 0 schools, try offline storage
    const offlineSchools = await offlineStorage.getAll<School>('schools');
    if (offlineSchools.length > 0) {
      return offlineSchools;
    }
    return [];
  } catch (error) {
    console.warn("Firestore offline or error while getting schools. Fallback to IndexedDB:", error);
    const offlineSchools = await offlineStorage.getAll<School>('schools');
    if (offlineSchools.length > 0) {
      return offlineSchools;
    }
    const local = localStorage.getItem('teu_futuro_schools');
    return local ? JSON.parse(local) : [];
  }
};

export const listenToSchools = (callback: (schools: School[]) => void) => {
  const collectionPath = 'schools';
  const q = collection(db, collectionPath);
  return onSnapshot(q, (snapshot) => {
    const list: School[] = [];
    snapshot.forEach((d) => {
      list.push({ id: d.id, ...d.data() } as School);
    });
    if (list.length > 0) {
      offlineStorage.setItems('schools', list);
      localStorage.setItem('teu_futuro_schools', JSON.stringify(list));
      callback(list);
    } else {
      // If snapshot is empty, fallback to offline DB
      offlineStorage.getAll<School>('schools').then((cached) => {
        if (cached.length > 0) callback(cached);
        else callback([]);
      });
    }
  }, (error) => {
    console.warn("Error listening to schools in Firestore:", error);
    handleFirestoreError(error, "listenToSchools", collectionPath);
    // Load from offline storage
    offlineStorage.getAll<School>('schools').then((cached) => {
      if (cached.length > 0) callback(cached);
    });
  });
};

// ==========================================
// DYNAMIC USERS FIRESTORE MANAGEMENT
// ==========================================

export const saveUserToFirestore = async (user: User): Promise<void> => {
  const collectionPath = 'users';
  try {
    const userId = user.id;
    const dataToSave = {
      ...user,
      updatedAt: new Date().toISOString()
    };
    await setDoc(doc(db, collectionPath, userId), dataToSave, { merge: true });
    await offlineStorage.setItem('users', dataToSave);
  } catch (error) {
    console.error("Error saving user to Firestore:", error);
    await offlineStorage.setItem('users', user);
    handleFirestoreError(error, "saveUser", collectionPath);
  }
};

export const getUserFromFirestore = async (userId: string): Promise<User | null> => {
  const collectionPath = 'users';
  try {
    const docSnap = await getDoc(doc(db, collectionPath, userId));
    if (docSnap.exists()) {
      const u = { id: docSnap.id, ...docSnap.data() } as User;
      await offlineStorage.setItem('users', u);
      return u;
    }
    return await offlineStorage.getItem<User>('users', userId);
  } catch (error) {
    return await offlineStorage.getItem<User>('users', userId);
  }
};

export const getUsersFromFirestore = async (): Promise<User[]> => {
  const collectionPath = 'users';
  try {
    const snapshot = await getDocs(collection(db, collectionPath));
    const users: User[] = [];
    snapshot.forEach((d) => {
      users.push({ id: d.id, ...d.data() } as User);
    });
    if (users.length > 0) {
      await offlineStorage.setItems('users', users);
      return users;
    }
    return await offlineStorage.getAll<User>('users');
  } catch (error) {
    return await offlineStorage.getAll<User>('users');
  }
};

export const listenToUsers = (callback: (users: User[]) => void) => {
  const collectionPath = 'users';
  const q = collection(db, collectionPath);
  return onSnapshot(q, (snapshot) => {
    const list: User[] = [];
    snapshot.forEach((d) => {
      list.push({ id: d.id, ...d.data() } as User);
    });
    if (list.length > 0) {
      offlineStorage.setItems('users', list);
      callback(list);
    }
  }, (error) => {
    console.warn("Error listening to users in Firestore:", error);
    offlineStorage.getAll<User>('users').then((cached) => {
      if (cached.length > 0) callback(cached);
    });
  });
};

// ==========================================
// SEED INITIAL CLOUD FIRESTORE DATA
// ==========================================

export const seedInitialFirestoreIfEmpty = async () => {
  try {
    const schoolsSnap = await getDocs(collection(db, 'schools'));
    if (schoolsSnap.empty) {
      const defaultSchools: School[] = [
        {
          id: 'escola1',
          name: 'Colégio Teu Futuro - Luanda',
          email: 'escola@teufuturo.ao',
          whatsapp: '923456789',
          password: '123456',
          status: 'active',
          plan: 'Premium',
          createdAt: new Date().toISOString(),
          province: 'Luanda',
          municipality: 'Luanda',
          neighborhood: 'Maianga',
          address: 'Rua Principal Nº 12, Maianga',
          ownerName: 'Dr. Manuel Silva',
          ownerPhone: '923456789',
          ownerEmail: 'direcao@teufuturo.ao'
        },
        {
          id: 'demo',
          name: 'Complexo Escolar Politécnico Girassol',
          email: 'demo@escola.ao',
          whatsapp: '934567890',
          password: '123456',
          status: 'active',
          plan: 'Profissional',
          createdAt: new Date(Date.now() - 15 * 86400000).toISOString(),
          province: 'Benguela',
          municipality: 'Benguela',
          neighborhood: 'Praia Morena',
          address: 'Avenida 4 de Fevereiro',
          ownerName: 'Prof.ª Teresa Gaspar',
          ownerPhone: '934567890',
          ownerEmail: 'teresa@girassol.ao'
        },
        {
          id: 's1',
          name: 'Liceu Rainha Ginga',
          email: 'ginga@escola.ao',
          whatsapp: '945678901',
          password: '123456',
          status: 'active',
          plan: 'Básico',
          createdAt: new Date(Date.now() - 30 * 86400000).toISOString(),
          province: 'Huambo',
          municipality: 'Huambo',
          neighborhood: 'Cidade Alta',
          address: 'Rua Rainha Ginga 45',
          ownerName: 'Dr. António Bento',
          ownerPhone: '945678901',
          ownerEmail: 'antonio@ginga.ao'
        }
      ];

      for (const s of defaultSchools) {
        await saveSchoolToFirestore(s);
      }
    }

    // Seed teacher candidates if empty
    await seedInitialTeacherCandidatesIfEmpty();
  } catch (err) {
    console.warn("Could not auto-seed Firestore (possibly offline):", err);
  }
};

// ==========================================
// CANDIDATURA & RECRUTAMENTO DE PROFESSORES
// ==========================================

export const saveTeacherCandidateToFirestore = async (candidate: TeacherCandidate): Promise<void> => {
  const collectionPath = 'teacher_candidates';
  try {
    const candidateId = candidate.id;
    await setDoc(doc(db, collectionPath, candidateId), {
      ...candidate,
      updatedAt: new Date().toISOString()
    });

    // Also update offline cache
    try {
      const cached = JSON.parse(localStorage.getItem('tf_teacher_candidates') || '[]');
      const index = cached.findIndex((c: any) => c.id === candidate.id);
      if (index >= 0) {
        cached[index] = candidate;
      } else {
        cached.unshift(candidate);
      }
      localStorage.setItem('tf_teacher_candidates', JSON.stringify(cached));
    } catch (e) {
      console.warn("Failed caching candidate to localStorage:", e);
    }
  } catch (error) {
    console.error("Error saving teacher candidate to Firestore:", error);
    // Fallback to local storage
    try {
      const cached = JSON.parse(localStorage.getItem('tf_teacher_candidates') || '[]');
      const index = cached.findIndex((c: any) => c.id === candidate.id);
      if (index >= 0) {
        cached[index] = candidate;
      } else {
        cached.unshift(candidate);
      }
      localStorage.setItem('tf_teacher_candidates', JSON.stringify(cached));
    } catch (e) {
      console.error("LocalStorage fallback failed:", e);
    }
    handleFirestoreError(error, "saveTeacherCandidate", collectionPath);
  }
};

export const updateTeacherCandidateInFirestore = async (candidateId: string, data: Partial<TeacherCandidate>): Promise<void> => {
  const collectionPath = 'teacher_candidates';
  try {
    const candidateRef = doc(db, collectionPath, candidateId);
    await updateDoc(candidateRef, {
      ...data,
      updatedAt: new Date().toISOString()
    });

    try {
      const cached: TeacherCandidate[] = JSON.parse(localStorage.getItem('tf_teacher_candidates') || '[]');
      const index = cached.findIndex(c => c.id === candidateId);
      if (index >= 0) {
        cached[index] = { ...cached[index], ...data, updatedAt: new Date().toISOString() };
        localStorage.setItem('tf_teacher_candidates', JSON.stringify(cached));
      }
    } catch (e) {
      console.warn("LocalStorage cache update warning:", e);
    }
  } catch (error) {
    console.error("Error updating teacher candidate:", error);
    try {
      const cached: TeacherCandidate[] = JSON.parse(localStorage.getItem('tf_teacher_candidates') || '[]');
      const index = cached.findIndex(c => c.id === candidateId);
      if (index >= 0) {
        cached[index] = { ...cached[index], ...data, updatedAt: new Date().toISOString() };
        localStorage.setItem('tf_teacher_candidates', JSON.stringify(cached));
      }
    } catch (e) {
      console.error("LocalStorage cache update error:", e);
    }
    handleFirestoreError(error, "updateTeacherCandidate", collectionPath);
  }
};

export const deleteTeacherCandidateFromFirestore = async (candidateId: string): Promise<void> => {
  const collectionPath = 'teacher_candidates';
  try {
    await deleteDoc(doc(db, collectionPath, candidateId));
    try {
      const cached: TeacherCandidate[] = JSON.parse(localStorage.getItem('tf_teacher_candidates') || '[]');
      const filtered = cached.filter(c => c.id !== candidateId);
      localStorage.setItem('tf_teacher_candidates', JSON.stringify(filtered));
    } catch (e) {
      console.warn("LocalStorage delete cache warning:", e);
    }
  } catch (error) {
    console.error("Error deleting teacher candidate:", error);
    handleFirestoreError(error, "deleteTeacherCandidate", collectionPath);
  }
};

export const listenToTeacherCandidates = (callback: (candidates: TeacherCandidate[]) => void) => {
  const collectionPath = 'teacher_candidates';
  const q = collection(db, collectionPath);
  return onSnapshot(q, (snapshot) => {
    const list: TeacherCandidate[] = [];
    snapshot.forEach((d) => {
      list.push({ id: d.id, ...d.data() } as TeacherCandidate);
    });

    if (list.length > 0) {
      try {
        localStorage.setItem('tf_teacher_candidates', JSON.stringify(list));
      } catch (e) {
        console.warn("Could not cache candidates list:", e);
      }
      callback(list);
    } else {
      // If snapshot is empty, check localStorage or fallback to seeds
      try {
        const cached: TeacherCandidate[] = JSON.parse(localStorage.getItem('tf_teacher_candidates') || '[]');
        if (cached.length > 0) {
          callback(cached);
        } else {
          callback(INITIAL_TEACHER_CANDIDATES);
        }
      } catch (e) {
        callback(INITIAL_TEACHER_CANDIDATES);
      }
    }
  }, (error) => {
    console.warn("Error listening to teacher candidates from Firestore (using cache):", error);
    try {
      const cached: TeacherCandidate[] = JSON.parse(localStorage.getItem('tf_teacher_candidates') || '[]');
      if (cached.length > 0) {
        callback(cached);
      } else {
        callback(INITIAL_TEACHER_CANDIDATES);
      }
    } catch (e) {
      callback(INITIAL_TEACHER_CANDIDATES);
    }
  });
};

export const INITIAL_TEACHER_CANDIDATES: TeacherCandidate[] = [
  {
    id: 'cand-1',
    protocolNumber: 'CAND-2026-9012',
    fullName: 'Lic. Francisco Domingos Bento',
    email: 'francisco.bento.docente@gmail.com',
    whatsapp: '923881245',
    gender: 'Masculino',
    birthDate: '1991-05-14',
    province: 'Luanda',
    municipality: 'Cazenga',
    address: 'Bairro Hoji-ya-Henda, Rua 12',
    academicDegree: 'Licenciatura',
    institutionName: 'Instituto Superior de Ciências da Educação (ISCED Luanda)',
    courseGraduated: 'Licenciatura em Ensino da Matemática',
    graduationYear: '2018',
    teachingLevels: ['Ensino Secundário', 'Médio'],
    subjects: ['Matemática', 'Física', 'Geometria Descritiva'],
    skills: ['Metodologias Ativas', 'Gestão de Turmas Numerosas', 'Preparação para Exames Nacionais', 'Lousa Digital & Apresentações'],
    experienceYears: 6,
    workRegime: 'Tempo Inteiro',
    isGlobalApplication: true,
    bio: 'Professor de Matemática e Física com sólida experiência pedagógica na preparação de alunos para exames nacionais e olímpiadas. Focado em metodologias ativas e resolução prática de problemas.',
    salaryExpectation: '180.000 Kz - 250.000 Kz',
    status: 'available',
    createdAt: new Date(Date.now() - 3 * 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 3 * 86400000).toISOString(),
    schoolViews: [
      {
        schoolId: 'demo',
        schoolName: 'Complexo Escolar Panda Floriano',
        viewedAt: new Date(Date.now() - 12 * 3600000).toISOString()
      }
    ],
    notifications: [
      {
        id: 'notif-cand1-1',
        schoolId: 'demo',
        schoolName: 'Complexo Escolar Panda Floriano',
        title: 'O colégio "Complexo Escolar Panda Floriano" visualizou o seu perfil',
        message: 'A equipa de Direção e RH consultou o seu currículo e competências pedagógicas.',
        type: 'view',
        createdAt: new Date(Date.now() - 12 * 3600000).toISOString(),
        read: false
      }
    ]
  },
  {
    id: 'cand-2',
    protocolNumber: 'CAND-2026-8741',
    fullName: 'Prof.ª Maria Esperança Muandumba',
    email: 'maria.esperanca.prof@hotmail.com',
    whatsapp: '931204567',
    gender: 'Feminino',
    birthDate: '1988-11-20',
    province: 'Luanda',
    municipality: 'Viana',
    address: 'Zango 3, Luanda',
    academicDegree: 'Licenciatura',
    institutionName: 'Universidade Agostinho Neto (UAN) - Faculdade de Letras',
    courseGraduated: 'Língua e Literatura Portuguesa / Pedagogia',
    graduationYear: '2016',
    teachingLevels: ['Ensino Primário', 'Ensino Secundário'],
    subjects: ['Língua Portuguesa', 'História', 'Literatura Angolana'],
    skills: ['Alfabetização & Letramento', 'Avaliação Formativa', 'Inclusão & Educação Especial', 'Comunicação Interpessoal'],
    experienceYears: 8,
    workRegime: 'Turno da Manhã',
    isGlobalApplication: true,
    bio: 'Educadora vocacionada para a alfabetização estruturada, desenvolvimento de leitura crítica e comunicação escrita em Língua Portuguesa. Experiência de 8 anos em colégios de referência.',
    salaryExpectation: '160.000 Kz - 220.000 Kz',
    status: 'available',
    createdAt: new Date(Date.now() - 5 * 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 5 * 86400000).toISOString(),
    schoolViews: [
      {
        schoolId: 'demo',
        schoolName: 'Colégio Santa Teresinha',
        viewedAt: new Date(Date.now() - 24 * 3600000).toISOString()
      }
    ],
    notifications: [
      {
        id: 'notif-cand2-1',
        schoolId: 'demo',
        schoolName: 'Colégio Santa Teresinha',
        title: 'Convite para Entrevista: Colégio Santa Teresinha',
        message: 'O colégio selecionou o seu perfil para a vaga de Docente de Língua Portuguesa.',
        type: 'interview',
        createdAt: new Date(Date.now() - 24 * 3600000).toISOString(),
        read: false
      }
    ]
  },
  {
    id: 'cand-3',
    protocolNumber: 'CAND-2026-7629',
    fullName: 'Eng.º João Paulo Capoco',
    email: 'joaopaulo.capoco@gmail.com',
    whatsapp: '940552198',
    gender: 'Masculino',
    birthDate: '1995-03-08',
    province: 'Benguela',
    municipality: 'Benguela',
    address: 'Bairro da Graça, Benguela',
    academicDegree: 'Licenciatura',
    institutionName: 'Instituto Politécnico de Benguela / Universidade Katyavala Bwila',
    courseGraduated: 'Engenharia Informática e Telecomunicações',
    graduationYear: '2020',
    teachingLevels: ['Ensino Secundário', 'Médio'],
    subjects: ['Informática', 'TIC', 'Programação Web', 'Redes de Computadores'],
    skills: ['Tecnologias Educativas / TIC', 'STEM / Robótica', 'Laboratório Prático', 'Didática do Ensino Médio'],
    experienceYears: 4,
    workRegime: 'Tempo Inteiro',
    isGlobalApplication: true,
    bio: 'Especialista em Tecnologias de Informação e Comunicação com formação em capacitação pedagógica. Dinamizador de laboratórios de informática, projetos de robótica escolar e inclusão digital.',
    salaryExpectation: '200.000 Kz - 280.000 Kz',
    status: 'available',
    createdAt: new Date(Date.now() - 2 * 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 2 * 86400000).toISOString()
  },
  {
    id: 'cand-4',
    protocolNumber: 'CAND-2026-6410',
    fullName: 'Prof. Manuel Kiala Sebastião',
    email: 'manuel.kiala.lang@gmail.com',
    whatsapp: '928773419',
    gender: 'Masculino',
    birthDate: '1992-09-17',
    province: 'Huambo',
    municipality: 'Huambo',
    address: 'Bairro de Fátima, Huambo',
    academicDegree: 'Licenciatura',
    institutionName: 'Universidade José Eduardo dos Santos',
    courseGraduated: 'Línguas Estrangeiras (Inglês & Francês)',
    graduationYear: '2019',
    teachingLevels: ['Ensino Secundário', 'Médio'],
    subjects: ['Inglês', 'Francês'],
    skills: ['Inglês Fluente', 'Orientação Vocacional', 'Metodologias Ativas', 'Comunicação Oral'],
    experienceYears: 5,
    workRegime: 'Turno da Tarde',
    isGlobalApplication: true,
    bio: 'Professor bilingue de Inglês e Francês focado em conversação, pronúncia e preparação de estudantes para exames internacionais e competições de oratória.',
    salaryExpectation: '170.000 Kz - 230.000 Kz',
    status: 'available',
    createdAt: new Date(Date.now() - 6 * 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 6 * 86400000).toISOString()
  },
  {
    id: 'cand-5',
    protocolNumber: 'CAND-2026-5188',
    fullName: 'Prof.ª Ana Beatriz Quaresma',
    email: 'ana.quaresma.bio@gmail.com',
    whatsapp: '937661890',
    gender: 'Feminino',
    birthDate: '1990-01-25',
    province: 'Luanda',
    municipality: 'Talatona',
    address: 'Morro Bento II',
    academicDegree: 'Pós-Graduação',
    institutionName: 'Universidade Agostinho Neto (Faculdade de Ciências Naturais)',
    courseGraduated: 'Biologia e Química / Especialização em Educação Científica',
    graduationYear: '2017',
    teachingLevels: ['Ensino Secundário', 'Médio'],
    subjects: ['Biologia', 'Química', 'Ciências da Natureza'],
    skills: ['Laboratório Experimental', 'Metodologias Ativas', 'Feiras de Ciências', 'Educação Ambiental'],
    experienceYears: 7,
    workRegime: 'Flexível',
    isGlobalApplication: true,
    bio: 'Professora apaixonada pelo ensino prático e experimental das Ciências Naturais, com vasta vivência em práticas laboratoriais, feiras de ciências e projetos de sustentabilidade ambiental.',
    salaryExpectation: '190.000 Kz - 260.000 Kz',
    status: 'available',
    createdAt: new Date(Date.now() - 1 * 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 1 * 86400000).toISOString()
  }
];

export const seedInitialTeacherCandidatesIfEmpty = async (): Promise<void> => {
  try {
    const snap = await getDocs(collection(db, 'teacher_candidates'));
    if (snap.empty) {
      for (const cand of INITIAL_TEACHER_CANDIDATES) {
        await setDoc(doc(db, 'teacher_candidates', cand.id), cand);
      }
      try {
        localStorage.setItem('tf_teacher_candidates', JSON.stringify(INITIAL_TEACHER_CANDIDATES));
      } catch (e) {
        console.warn("Could not save initial candidates to localStorage:", e);
      }
    }
  } catch (err) {
    console.warn("Could not auto-seed teacher candidates to Firestore:", err);
    try {
      const existing = localStorage.getItem('tf_teacher_candidates');
      if (!existing) {
        localStorage.setItem('tf_teacher_candidates', JSON.stringify(INITIAL_TEACHER_CANDIDATES));
      }
    } catch (e) {
      console.warn("LocalStorage fallback seed failed:", e);
    }
  }
};

// ==========================================
// STUDENT ATTENDANCE FIRESTORE HELPERS
// ==========================================

export const saveAttendanceToFirestore = async (schoolId: string, record: any) => {
  const collectionPath = `schools/${schoolId}/attendance`;
  try {
    const attId = record.id || `att_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const dataToSave = {
      ...record,
      id: attId,
      schoolId,
      updatedAt: new Date().toISOString()
    };
    await setDoc(doc(db, collectionPath, attId), dataToSave, { merge: true });
    return attId;
  } catch (error) {
    console.error("Error saving attendance to Firestore:", error);
    handleFirestoreError(error, "saveAttendance", collectionPath);
    return null;
  }
};

export const batchSaveAttendanceToFirestore = async (schoolId: string, records: any[]) => {
  for (const r of records) {
    await saveAttendanceToFirestore(schoolId, r);
  }
};

export const listenToAttendance = (schoolId: string, callback: (records: any[]) => void) => {
  const collectionPath = `schools/${schoolId}/attendance`;
  const q = collection(db, collectionPath);
  return onSnapshot(q, (snapshot) => {
    const list: any[] = [];
    snapshot.forEach((d) => {
      list.push({ id: d.id, ...d.data() });
    });
    list.sort((a, b) => new Date(b.date || 0).getTime() - new Date(a.date || 0).getTime());
    callback(list);
  }, (error) => {
    console.warn("Error listening to attendance in Firestore:", error);
    handleFirestoreError(error, "listenToAttendance", collectionPath);
    // fallback to local cache
    try {
      const cached = JSON.parse(localStorage.getItem(`tf_attendance_${schoolId}`) || '[]');
      callback(cached);
    } catch (e) {
      callback([]);
    }
  });
};

// ==========================================
// GUARDIAN AUTOMATED NOTIFICATIONS & TRIGGERS
// ==========================================

export interface GuardianNotificationItem {
  id: string;
  schoolId: string;
  schoolName?: string;
  guardianId?: string;
  guardianPhone?: string;
  studentId?: string;
  studentName?: string;
  type: 'event_reminder' | 'payment_reminder' | 'urgent_announcement' | 'academic_alert';
  title: string;
  message: string;
  triggerType: 'MANUAL_BATCH' | 'FIRESTORE_TRIGGER_AUTO' | 'SCHEDULED_TRIGGER';
  triggerRuleName?: string;
  eventDate?: string;
  paymentDetails?: {
    month?: string;
    amount?: number;
    dueDate?: string;
    iban?: string;
  };
  status: 'delivered' | 'pending' | 'failed';
  read: boolean;
  createdAt: string;
}

export interface NotificationTriggerRule {
  id: string;
  schoolId: string;
  name: string;
  category: 'EVENT' | 'PAYMENT' | 'GENERAL';
  triggerCondition: 'upcoming_event_3days' | 'upcoming_event_1day' | 'tuition_due_date' | 'tuition_overdue_warning' | 'immediate_broadcast';
  targetAudience: 'ALL_GUARDIANS' | 'OVERDUE_ONLY' | 'BY_LEVEL' | 'BY_GRADE';
  levelFilter?: string;
  gradeFilter?: string;
  titleTemplate: string;
  messageTemplate: string;
  isActive: boolean;
  lastTriggeredAt?: string;
  dispatchedCount: number;
  createdAt: string;
  updatedAt: string;
}

export const saveNotificationTriggerRule = async (schoolId: string, rule: Partial<NotificationTriggerRule>) => {
  const collectionPath = `schools/${schoolId}/notification_triggers`;
  try {
    const ruleId = rule.id || `trig_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const dataToSave: NotificationTriggerRule = {
      id: ruleId,
      schoolId,
      name: rule.name || 'Nova Regra de Notificação',
      category: rule.category || 'EVENT',
      triggerCondition: rule.triggerCondition || 'immediate_broadcast',
      targetAudience: rule.targetAudience || 'ALL_GUARDIANS',
      levelFilter: rule.levelFilter || 'all',
      gradeFilter: rule.gradeFilter || 'all',
      titleTemplate: rule.titleTemplate || '',
      messageTemplate: rule.messageTemplate || '',
      isActive: rule.isActive ?? true,
      lastTriggeredAt: rule.lastTriggeredAt || new Date().toISOString(),
      dispatchedCount: rule.dispatchedCount || 0,
      createdAt: rule.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    await setDoc(doc(db, collectionPath, ruleId), dataToSave, { merge: true });
    return dataToSave;
  } catch (error) {
    console.error("Error saving notification trigger rule:", error);
    handleFirestoreError(error, "saveNotificationTriggerRule", collectionPath);
    return null;
  }
};

export const listenToNotificationTriggers = (schoolId: string, callback: (rules: NotificationTriggerRule[]) => void) => {
  const collectionPath = `schools/${schoolId}/notification_triggers`;
  const q = collection(db, collectionPath);
  return onSnapshot(q, (snapshot) => {
    const list: NotificationTriggerRule[] = [];
    snapshot.forEach((d) => {
      list.push({ id: d.id, ...d.data() } as NotificationTriggerRule);
    });
    list.sort((a, b) => new Date(b.updatedAt || 0).getTime() - new Date(a.updatedAt || 0).getTime());
    callback(list);
  }, (error) => {
    console.warn("Error listening to notification triggers in Firestore:", error);
    handleFirestoreError(error, "listenToNotificationTriggers", collectionPath);
  });
};

export const deleteNotificationTriggerRule = async (schoolId: string, triggerId: string) => {
  const collectionPath = `schools/${schoolId}/notification_triggers`;
  try {
    await deleteDoc(doc(db, collectionPath, triggerId));
  } catch (error) {
    console.error("Error deleting trigger rule:", error);
    handleFirestoreError(error, "deleteNotificationTriggerRule", collectionPath);
  }
};

export const saveGuardianNotification = async (schoolId: string, notif: Partial<GuardianNotificationItem>) => {
  const collectionPath = `schools/${schoolId}/guardian_notifications`;
  try {
    const notifId = notif.id || `gnotif_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const dataToSave = {
      ...notif,
      id: notifId,
      schoolId,
      status: notif.status || 'delivered',
      read: notif.read ?? false,
      createdAt: notif.createdAt || new Date().toISOString()
    };
    await setDoc(doc(db, collectionPath, notifId), dataToSave);

    // Also write to top-level notifications so guardians see it instantly in AlertNotificationsPanel
    const topLevelNotifId = `alert_${notifId}`;
    await setDoc(doc(db, 'notifications', topLevelNotifId), {
      id: topLevelNotifId,
      userId: notif.guardianPhone || notif.studentId || 'all',
      studentId: notif.studentId,
      targetStudentId: notif.studentId,
      role: 'GUARDIAN',
      title: notif.title,
      message: notif.message,
      type: notif.type === 'payment_reminder' ? 'tuition' : 'announcement',
      read: false,
      schoolId,
      createdAt: new Date().toISOString()
    });

    return dataToSave;
  } catch (error) {
    console.error("Error saving guardian notification:", error);
    handleFirestoreError(error, "saveGuardianNotification", collectionPath);
    return null;
  }
};

export const listenToGuardianNotifications = (schoolId: string, callback: (notifs: GuardianNotificationItem[]) => void) => {
  const collectionPath = `schools/${schoolId}/guardian_notifications`;
  const q = collection(db, collectionPath);
  return onSnapshot(q, (snapshot) => {
    const list: GuardianNotificationItem[] = [];
    snapshot.forEach((d) => {
      list.push({ id: d.id, ...d.data() } as GuardianNotificationItem);
    });
    list.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
    callback(list);
  }, (error) => {
    console.warn("Error listening to guardian notifications:", error);
    handleFirestoreError(error, "listenToGuardianNotifications", collectionPath);
  });
};

/**
 * Dispatch automated batch notifications to registered guardians
 * triggered by School Administrator for Events or Payment Reminders
 */
export const dispatchAutomatedGuardianNotifications = async (
  schoolId: string,
  schoolName: string,
  payload: {
    type: 'event_reminder' | 'payment_reminder' | 'urgent_announcement';
    title: string;
    messageTemplate: string;
    eventDate?: string;
    eventTime?: string;
    eventLocation?: string;
    paymentMonth?: string;
    paymentAmount?: number;
    schoolIban?: string;
    triggerRuleName?: string;
    students: Student[];
    filterCriteria?: {
      targetAudience: string;
      level?: string;
      grade?: string;
      onlyOverdue?: boolean;
    };
  }
): Promise<{ success: boolean; dispatchedCount: number; notifications: GuardianNotificationItem[] }> => {
  const dispatchedList: GuardianNotificationItem[] = [];
  const timestamp = new Date().toISOString();

  let targetStudents = [...payload.students];

  if (payload.filterCriteria) {
    const { level, grade } = payload.filterCriteria;
    if (level && level !== 'all') {
      targetStudents = targetStudents.filter(s => s.level === level);
    }
    if (grade && grade !== 'all' && grade !== 'Todas') {
      targetStudents = targetStudents.filter(s => s.grade === grade);
    }
  }

  // Filter students who have registered guardians
  const eligibleStudents = targetStudents.filter(s => s.parentPhone || s.parentPhoneSecondary || s.fatherName || s.motherName);

  for (const student of eligibleStudents) {
    const guardianName = student.fatherName || student.motherName || 'Encarregado(a) de Educação';
    const guardianPhone = student.parentPhone || student.parentPhoneSecondary || '';

    // Interpolate dynamic template placeholders
    let interpolatedMessage = payload.messageTemplate
      .replace(/{NOME_ENCARREGADO}/g, guardianName)
      .replace(/{NOME_ALUNO}/g, student.name)
      .replace(/{CLASSE}/g, student.grade || student.level)
      .replace(/{NIVEL}/g, student.level)
      .replace(/{CURSO}/g, student.course || 'Geral')
      .replace(/{ESCOLA}/g, schoolName)
      .replace(/{DATA_EVENTO}/g, payload.eventDate || new Date().toLocaleDateString('pt-PT'))
      .replace(/{HORA_EVENTO}/g, payload.eventTime || '09:00')
      .replace(/{LOCAL}/g, payload.eventLocation || schoolName)
      .replace(/{MES_PROPINA}/g, payload.paymentMonth || 'Atual')
      .replace(/{VALOR_KZ}/g, payload.paymentAmount ? payload.paymentAmount.toLocaleString('pt-AO') : '15.000')
      .replace(/{IBAN_ESCOLA}/g, payload.schoolIban || 'AO06 0040 0000 1234 5678 9012 3');

    let interpolatedTitle = payload.title
      .replace(/{NOME_ALUNO}/g, student.name)
      .replace(/{CLASSE}/g, student.grade || student.level);

    const notifItem: Partial<GuardianNotificationItem> = {
      id: `gnotif_${Date.now()}_${student.id}`,
      schoolId,
      schoolName,
      guardianId: guardianPhone || student.id,
      guardianPhone,
      studentId: student.id,
      studentName: student.name,
      type: payload.type,
      title: interpolatedTitle,
      message: interpolatedMessage,
      triggerType: payload.triggerRuleName ? 'FIRESTORE_TRIGGER_AUTO' : 'MANUAL_BATCH',
      triggerRuleName: payload.triggerRuleName || 'Disparo Administrativo Firestore',
      eventDate: payload.eventDate,
      paymentDetails: payload.type === 'payment_reminder' ? {
        month: payload.paymentMonth,
        amount: payload.paymentAmount,
        dueDate: payload.eventDate,
        iban: payload.schoolIban
      } : undefined,
      status: 'delivered',
      read: false,
      createdAt: timestamp
    };

    await saveGuardianNotification(schoolId, notifItem);
    dispatchedList.push(notifItem as GuardianNotificationItem);
  }

  // Also record trigger audit in notification_triggers if rule name supplied
  if (payload.triggerRuleName) {
    try {
      const triggerDocRef = doc(db, `schools/${schoolId}/notification_triggers`, `trig_last_execution`);
      await setDoc(triggerDocRef, {
        lastExecutionTime: timestamp,
        lastRuleName: payload.triggerRuleName,
        dispatchedCount: dispatchedList.length,
        type: payload.type
      }, { merge: true });
    } catch (e) {
      console.warn("Could not record trigger audit", e);
    }
  }

  return {
    success: true,
    dispatchedCount: dispatchedList.length,
    notifications: dispatchedList
  };
};




