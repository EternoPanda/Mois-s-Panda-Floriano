import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  Bell, X, Megaphone, GraduationCap, Award, Calendar, CheckCheck, 
  ChevronRight, Filter, AlertCircle, FileText, Check, Sparkles, 
  Volume2, VolumeX, Eye, BookOpen, Trash2, ArrowUpRight, Clock
} from 'lucide-react';
import { User, Student, Message, UserRole } from '../types';

export interface AlertItem {
  id: string;
  type: 'grade' | 'announcement' | 'evaluation' | 'chat' | 'tuition';
  title: string;
  senderName: string;
  subjectName?: string;
  content: string;
  date: string;
  gradeData?: {
    ac?: number;
    trabalho?: number;
    teste?: number;
    prova?: number;
    media?: number | string;
    situacao?: string;
    term?: string;
  };
  tuitionData?: {
    month?: string;
    amount?: number;
    status?: string;
    studentName?: string;
  };
  read: boolean;
  schoolId?: string;
  targetStudentId?: string;
}

interface AlertNotificationsPanelProps {
  user: User | null;
  studentData?: Student | null;
  embedded?: boolean; // If true, displays as inline dashboard section
  onNavigateToTab?: (tab: string) => void;
}

export const AlertNotificationsPanel: React.FC<AlertNotificationsPanelProps> = ({
  user,
  studentData,
  embedded = false,
  onNavigateToTab
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'all' | 'grades' | 'announcements' | 'evaluations' | 'tuitions'>('all');
  const [filterSubject, setFilterSubject] = useState<string>('all');
  const [readAlertIds, setReadAlertIds] = useState<string[]>([]);
  const [toasts, setToasts] = useState<AlertItem[]>([]);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const seenKeysRef = useRef<Set<string>>(new Set());

  const currentSchoolId = user?.schoolId || studentData?.schoolId || 'demo';
  const currentStudentId = studentData?.id || user?.studentId || user?.id || 's-1';
  const currentStudentName = studentData?.name || user?.name || 'Estudante';
  const currentUserId = user?.id || user?.email || studentData?.id || 'default_user';

  // Load read alerts from localStorage & sessionStorage across all sync keys
  useEffect(() => {
    if (!currentUserId) return;
    try {
      const savedRead = JSON.parse(localStorage.getItem(`tf_read_alerts_${currentUserId}`) || '[]');
      const savedAnnouncements = JSON.parse(localStorage.getItem(`tf_read_announcements_${currentUserId}`) || '[]');
      const savedDismissed = JSON.parse(localStorage.getItem(`tf_dismissed_notifications_${currentUserId}`) || '[]');
      const savedSessionSeen = JSON.parse(sessionStorage.getItem(`tf_seen_session_toasts_${currentUserId}`) || '[]');

      const combinedRead = Array.from(new Set([...savedRead, ...savedAnnouncements, ...savedDismissed]));
      setReadAlertIds(combinedRead);

      const allSeenSet = new Set<string>([...combinedRead, ...savedSessionSeen]);
      seenKeysRef.current = allSeenSet;
    } catch (e) {
      console.error(e);
    }
  }, [currentUserId]);

  // Aggregate alerts dynamically from localStorage sources (grades, pautas, messages, tasks)
  const allAlerts = useMemo(() => {
    const alertsList: AlertItem[] = [];

    // 1. Gather Grades from `tf_grades_${schoolId}`
    try {
      const rawGrades: any[] = JSON.parse(localStorage.getItem(`tf_grades_${currentSchoolId}`) || '[]');
      rawGrades.forEach((g) => {
        // Filter for current student or guardian's student
        if (g.studentId === currentStudentId || g.studentName?.toLowerCase() === currentStudentName.toLowerCase()) {
          const alertId = `grade-alert-${g.id || `${g.studentId}-${g.subjectName}-${g.term}`}`;
          alertsList.push({
            id: alertId,
            type: 'grade',
            title: `Nova Nota Lançada: ${g.subjectName || 'Disciplina'} (${g.term || 'Trimestre'})`,
            senderName: g.teacherName || 'Professor Responsável',
            subjectName: g.subjectName,
            content: `Foi lançada a sua nota em ${g.subjectName || 'Disciplina'}. Prova: ${g.prova ?? '-'}v | Média: ${g.media ?? '-'}v (${g.situacao || 'Publicado'}).`,
            date: g.updatedAt || g.date || new Date().toISOString(),
            gradeData: {
              ac: g.ac,
              trabalho: g.trabalho,
              teste: g.teste,
              prova: g.prova,
              media: g.media,
              situacao: g.situacao,
              term: g.term
            },
            read: readAlertIds.includes(alertId),
            schoolId: currentSchoolId,
            targetStudentId: currentStudentId
          });
        }
      });
    } catch (e) {
      console.error("Error reading grades for alerts:", e);
    }

    // 2. Gather Electronic Pautas from `teu_futuro_pautas` & `tf_pauta_data_*`
    try {
      const pautaTemplates: any[] = JSON.parse(localStorage.getItem('teu_futuro_pautas') || '[]');
      pautaTemplates.forEach((pauta) => {
        const pautaDataKey = `tf_pauta_data_${pauta.id}_${currentSchoolId}`;
        const pautaData = JSON.parse(localStorage.getItem(pautaDataKey) || 'null');
        if (pautaData && pautaData.rows) {
          pautaData.rows.forEach((row: any) => {
            const studentMatch = row['Nome do Aluno']?.toLowerCase() === currentStudentName.toLowerCase() ||
                                 row['Nº Processo'] === studentData?.processNumber;
            if (studentMatch) {
              const alertId = `pauta-alert-${pauta.id}-${row['Nº'] || row['Nome do Aluno']}`;
              const mediaVal = row['Média'] || row['MAC'] || '-';
              const resultadoVal = row['Resultado'] || 'Atualizado';
              alertsList.push({
                id: alertId,
                type: 'grade',
                title: `Pauta Oficial Atualizada: ${pauta.title}`,
                senderName: 'Secretaria Pedagogica / Professor',
                subjectName: pauta.title,
                content: `Registo oficial atualizado na pauta de ${pauta.grade} (${pauta.course}). Média Final: ${mediaVal}v (${resultadoVal}).`,
                date: pautaData.updatedAt || new Date().toISOString(),
                gradeData: {
                  media: mediaVal,
                  situacao: resultadoVal,
                  term: pauta.academicYear
                },
                read: readAlertIds.includes(alertId),
                schoolId: currentSchoolId,
                targetStudentId: currentStudentId
              });
            }
          });
        }
      });
    } catch (e) {
      console.error("Error reading pautas for alerts:", e);
    }

    // 3. Gather Announcements & Comunicados from `teu_futuro_messages`
    try {
      const messages: Message[] = JSON.parse(localStorage.getItem('teu_futuro_messages') || '[]');
      messages.forEach((msg) => {
        if (msg.type === 'announcement' || msg.type === 'event') {
          const matchesSchool = msg.schoolId === currentSchoolId || msg.isGlobal;
          if (!matchesSchool) return;

          let matchesAudience = true;
          if (user?.role === UserRole.STUDENT && msg.targetAudience === 'Parents') matchesAudience = false;
          if (user?.role === UserRole.GUARDIAN && msg.targetAudience === 'Students') matchesAudience = false;

          if (matchesAudience) {
            alertsList.push({
              id: msg.id,
              type: 'announcement',
              title: msg.type === 'event' ? `📅 Evento Escolar: Comunicado` : `📢 Comunicado Oficial da Escola`,
              senderName: msg.senderName || 'Direção Escolar / Docente',
              content: msg.content,
              date: msg.date,
              read: readAlertIds.includes(msg.id),
              schoolId: msg.schoolId
            });
          }
        }
      });
    } catch (e) {
      console.error("Error reading announcements for alerts:", e);
    }

    // 4. Gather Scheduled Evaluations & Tasks from `tf_evaluations_${schoolId}` & `tf_tasks_${schoolId}`
    try {
      const rawTasks: any[] = JSON.parse(localStorage.getItem(`tf_tasks_${currentSchoolId}`) || '[]');
      rawTasks.forEach((t) => {
        const alertId = `task-alert-${t.id || t.title}`;
        alertsList.push({
          id: alertId,
          type: 'evaluation',
          title: `📝 Nova Tarefa / Trabalho: ${t.subjectName || t.title}`,
          senderName: t.teacherName || 'Professor',
          subjectName: t.subjectName,
          content: `${t.title} - Prazo de entrega: ${t.dueDate || 'A anunciar'}. ${t.description || ''}`,
          date: t.createdAt || new Date().toISOString(),
          read: readAlertIds.includes(alertId),
          schoolId: currentSchoolId
        });
      });
    } catch (e) {
      console.error("Error reading tasks for alerts:", e);
    }

    // 5. Gather Pending / Overdue Tuitions from `tf_fin_${currentSchoolId}_tuitions`
    try {
      const rawTuitions: any[] = JSON.parse(localStorage.getItem(`tf_fin_${currentSchoolId}_tuitions`) || '[]');
      rawTuitions.forEach((t) => {
        if (t.studentId === currentStudentId && (t.status === 'Pendente' || t.status === 'Em atraso')) {
          const alertId = `tuition-alert-${t.id || `${t.studentId}-${t.month}`}`;
          const isOverdue = t.status === 'Em atraso' || (t.month === 'Maio' || t.month === 'Junho');
          alertsList.push({
            id: alertId,
            type: 'tuition',
            title: isOverdue ? `🚨 ALERTA: Propina Vencida (${t.month})` : `💳 Lembrete: Propina Pendente (${t.month})`,
            senderName: 'Tesouraria Escolar - Teu Futuro',
            subjectName: 'Propinas & Tesouraria',
            content: `A mensalidade de ${t.month} do educando ${currentStudentName} no valor de ${(t.amount || 25000).toLocaleString('pt-AO')} Kz encontra-se ${isOverdue ? 'VENCIDA (Em atraso). Por favor, regularize via Multicaixa ou IBAN para evitar juros.' : 'PENDENTE. A data limite de liquidação aproxima-se.'}`,
            date: t.dueDate || new Date().toISOString(),
            tuitionData: {
              month: t.month,
              amount: t.amount || 25000,
              status: isOverdue ? 'Vencida' : 'Pendente',
              studentName: currentStudentName
            },
            read: readAlertIds.includes(alertId),
            schoolId: currentSchoolId,
            targetStudentId: currentStudentId
          });
        }
      });
    } catch (e) {
      console.error("Error reading tuitions for alerts:", e);
    }

    // Sort descending by date
    return alertsList.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [currentSchoolId, currentStudentId, currentStudentName, readAlertIds, currentUserId]);

  // Toast polling detector for live notifications
  useEffect(() => {
    const checkNewAlerts = () => {
      if (!currentUserId || allAlerts.length === 0) return;

      const sessionInitKey = `tf_session_initialized_${currentUserId}`;
      const isSessionInitialized = sessionStorage.getItem(sessionInitKey) === 'true';

      if (!isSessionInitialized) {
        // First access in user session: mark historical unread items as seen for this session
        allAlerts.forEach((a) => seenKeysRef.current.add(a.id));
        
        // Show at most 1 toast for the latest unread alert on first load of session
        const unreadHistorical = allAlerts.filter((a) => !a.read);
        if (unreadHistorical.length > 0) {
          setToasts([unreadHistorical[0]]);
        }
        
        sessionStorage.setItem(sessionInitKey, 'true');
        sessionStorage.setItem(`tf_seen_session_toasts_${currentUserId}`, JSON.stringify(Array.from(seenKeysRef.current)));
        return;
      }

      // Subsequent polling in session: show toast only for genuinely new unseen alerts
      const unseenToasts: AlertItem[] = [];
      allAlerts.forEach((alert) => {
        if (!alert.read && !seenKeysRef.current.has(alert.id)) {
          unseenToasts.push(alert);
        }
      });

      if (unseenToasts.length > 0) {
        const latestNewToasts = unseenToasts.slice(0, 2);
        setToasts((prev) => {
          const combined = [...latestNewToasts, ...prev];
          return combined.slice(0, 3);
        });

        unseenToasts.forEach((t) => seenKeysRef.current.add(t.id));
        sessionStorage.setItem(`tf_seen_session_toasts_${currentUserId}`, JSON.stringify(Array.from(seenKeysRef.current)));
      }
    };

    checkNewAlerts();
    const interval = setInterval(checkNewAlerts, 5000);
    return () => clearInterval(interval);
  }, [allAlerts, currentUserId]);

  // Unique subjects for filter dropdown
  const uniqueSubjects = useMemo(() => {
    const list = new Set<string>();
    allAlerts.forEach((a) => {
      if (a.subjectName) list.add(a.subjectName);
    });
    return Array.from(list);
  }, [allAlerts]);

  // Filtered alerts for the panel view
  const filteredAlerts = useMemo(() => {
    return allAlerts.filter((item) => {
      // Tab filter
      if (activeTab === 'grades' && item.type !== 'grade') return false;
      if (activeTab === 'announcements' && item.type !== 'announcement') return false;
      if (activeTab === 'evaluations' && item.type !== 'evaluation') return false;
      if (activeTab === 'tuitions' && item.type !== 'tuition') return false;

      // Subject filter
      if (filterSubject !== 'all' && item.subjectName !== filterSubject) return false;

      return true;
    });
  }, [allAlerts, activeTab, filterSubject]);

  const unreadCount = useMemo(() => {
    return allAlerts.filter((a) => !a.read).length;
  }, [allAlerts]);

  // Calculate student average from grade alerts
  const averageOverall = useMemo(() => {
    const gradeAlerts = allAlerts.filter((a) => a.type === 'grade' && a.gradeData?.media);
    if (gradeAlerts.length === 0) return null;
    let sum = 0;
    let validCount = 0;
    gradeAlerts.forEach((a) => {
      const num = parseFloat(String(a.gradeData?.media));
      if (!isNaN(num)) {
        sum += num;
        validCount++;
      }
    });
    return validCount > 0 ? (sum / validCount).toFixed(1) : null;
  }, [allAlerts]);

  const handleMarkAsRead = (alertId: string) => {
    if (!currentUserId) return;
    const updated = Array.from(new Set([...readAlertIds, alertId]));
    setReadAlertIds(updated);
    localStorage.setItem(`tf_read_alerts_${currentUserId}`, JSON.stringify(updated));
    localStorage.setItem(`tf_read_announcements_${currentUserId}`, JSON.stringify(updated));
    localStorage.setItem(`tf_dismissed_notifications_${currentUserId}`, JSON.stringify(updated));

    seenKeysRef.current.add(alertId);
    sessionStorage.setItem(`tf_seen_session_toasts_${currentUserId}`, JSON.stringify(Array.from(seenKeysRef.current)));

    try {
      const messages = JSON.parse(localStorage.getItem('teu_futuro_messages') || '[]');
      const updatedMessages = messages.map((m: any) => m.id === alertId ? { ...m, read: true } : m);
      localStorage.setItem('teu_futuro_messages', JSON.stringify(updatedMessages));
    } catch (e) {
      console.error(e);
    }

    // Remove from toasts if present
    setToasts((prev) => prev.filter((t) => t.id !== alertId));
  };

  const handleMarkAllAsRead = () => {
    if (!currentUserId) return;
    const allIds = allAlerts.map((a) => a.id);
    const updated = Array.from(new Set([...readAlertIds, ...allIds]));
    setReadAlertIds(updated);
    localStorage.setItem(`tf_read_alerts_${currentUserId}`, JSON.stringify(updated));
    localStorage.setItem(`tf_read_announcements_${currentUserId}`, JSON.stringify(updated));
    localStorage.setItem(`tf_dismissed_notifications_${currentUserId}`, JSON.stringify(updated));

    allIds.forEach(id => seenKeysRef.current.add(id));
    sessionStorage.setItem(`tf_seen_session_toasts_${currentUserId}`, JSON.stringify(Array.from(seenKeysRef.current)));

    try {
      const messages = JSON.parse(localStorage.getItem('teu_futuro_messages') || '[]');
      const updatedMessages = messages.map((m: any) => allIds.includes(m.id) ? { ...m, read: true } : m);
      localStorage.setItem('teu_futuro_messages', JSON.stringify(updatedMessages));
    } catch (e) {
      console.error(e);
    }

    setToasts([]);
  };

  const dismissToast = (id: string) => {
    handleMarkAsRead(id);
  };

  const formatTime = (isoString: string) => {
    try {
      const d = new Date(isoString);
      return (
        d.toLocaleDateString('pt-AO', { day: '2-digit', month: '2-digit' }) +
        ' às ' +
        d.toLocaleTimeString('pt-AO', { hour: '2-digit', minute: '2-digit' })
      );
    } catch {
      return '';
    }
  };

  // If embedded section inside student or guardian dashboard
  if (embedded) {
    return (
      <div className="bg-white rounded-[2.5rem] p-6 md:p-8 border border-slate-100 shadow-sm space-y-6">
        {/* PANEL HEADER */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-100 pb-5">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-gradient-to-tr from-blue-600 to-indigo-600 rounded-2xl text-white shadow-lg shadow-blue-500/20">
              <Bell className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-black text-lg text-slate-900 tracking-tight">Painel de Alertas e Notificações</h3>
                {unreadCount > 0 && (
                  <span className="bg-red-500 text-white font-black text-[10px] px-2.5 py-0.5 rounded-full animate-bounce">
                    {unreadCount} Novas
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400 font-medium">
                Acompanhe o lançamento de notas, pautas e comunicados emitidos pelos professores.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-auto">
            {unreadCount > 0 && (
              <button
                onClick={handleMarkAllAsRead}
                className="text-xs font-black text-blue-600 hover:text-blue-800 bg-blue-50 hover:bg-blue-100 px-4 py-2.5 rounded-xl transition flex items-center gap-1.5 cursor-pointer"
              >
                <CheckCheck className="w-4 h-4" /> Marcar tudo como lido
              </button>
            )}
          </div>
        </div>

        {/* METRICS QUICK STRIP */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="bg-blue-50/60 border border-blue-100 p-4 rounded-2xl flex flex-col justify-between">
            <span className="text-[10px] font-black uppercase text-blue-500 tracking-wider">Total Notificações</span>
            <span className="text-2xl font-black text-blue-900 mt-1">{allAlerts.length}</span>
          </div>

          <div className="bg-amber-50/60 border border-amber-100 p-4 rounded-2xl flex flex-col justify-between">
            <span className="text-[10px] font-black uppercase text-amber-600 tracking-wider">Notas Lançadas</span>
            <span className="text-2xl font-black text-amber-900 mt-1">
              {allAlerts.filter((a) => a.type === 'grade').length}
            </span>
          </div>

          <div className="bg-emerald-50/60 border border-emerald-100 p-4 rounded-2xl flex flex-col justify-between">
            <span className="text-[10px] font-black uppercase text-emerald-600 tracking-wider">Comunicados</span>
            <span className="text-2xl font-black text-emerald-900 mt-1">
              {allAlerts.filter((a) => a.type === 'announcement').length}
            </span>
          </div>

          <div className="bg-purple-50/60 border border-purple-100 p-4 rounded-2xl flex flex-col justify-between">
            <span className="text-[10px] font-black uppercase text-purple-600 tracking-wider">Média Global Notificada</span>
            <span className="text-2xl font-black text-purple-900 mt-1">
              {averageOverall ? `${averageOverall}v` : 'N/A'}
            </span>
          </div>
        </div>

        {/* TABS & SUBJECT FILTER */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-slate-50 p-2 rounded-2xl border border-slate-100">
          <div className="flex flex-wrap gap-1 w-full md:w-auto">
            <button
              onClick={() => setActiveTab('all')}
              className={`px-4 py-2.5 rounded-xl font-black text-xs uppercase tracking-wider transition-all cursor-pointer ${
                activeTab === 'all'
                  ? 'bg-white text-slate-900 shadow-sm border border-slate-200'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Todas ({allAlerts.length})
            </button>

            <button
              onClick={() => setActiveTab('grades')}
              className={`px-4 py-2.5 rounded-xl font-black text-xs uppercase tracking-wider transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'grades'
                  ? 'bg-white text-blue-700 shadow-sm border border-slate-200'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <GraduationCap className="w-3.5 h-3.5" /> Notas & Pautas ({allAlerts.filter((a) => a.type === 'grade').length})
            </button>

            <button
              onClick={() => setActiveTab('announcements')}
              className={`px-4 py-2.5 rounded-xl font-black text-xs uppercase tracking-wider transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'announcements'
                  ? 'bg-white text-emerald-700 shadow-sm border border-slate-200'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Megaphone className="w-3.5 h-3.5" /> Comunicados ({allAlerts.filter((a) => a.type === 'announcement').length})
            </button>

            <button
              onClick={() => setActiveTab('evaluations')}
              className={`px-4 py-2.5 rounded-xl font-black text-xs uppercase tracking-wider transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'evaluations'
                  ? 'bg-white text-purple-700 shadow-sm border border-slate-200'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Calendar className="w-3.5 h-3.5" /> Tarefas ({allAlerts.filter((a) => a.type === 'evaluation').length})
            </button>

            <button
              onClick={() => setActiveTab('tuitions')}
              className={`px-4 py-2.5 rounded-xl font-black text-xs uppercase tracking-wider transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'tuitions'
                  ? 'bg-rose-600 text-white shadow-sm'
                  : 'text-rose-600 hover:text-rose-800 bg-rose-50 hover:bg-rose-100'
              }`}
            >
              <AlertCircle className="w-3.5 h-3.5" /> Propinas ({allAlerts.filter((a) => a.type === 'tuition').length})
            </button>
          </div>

          {uniqueSubjects.length > 0 && (
            <div className="flex items-center gap-2 w-full md:w-auto">
              <Filter className="w-3.5 h-3.5 text-slate-400" />
              <select
                value={filterSubject}
                onChange={(e) => setFilterSubject(e.target.value)}
                className="bg-white border border-slate-200 px-3 py-2 rounded-xl text-xs font-bold text-slate-700 outline-none w-full md:w-auto cursor-pointer"
              >
                <option value="all">Todas Disciplinas</option>
                {uniqueSubjects.map((sb) => (
                  <option key={sb} value={sb}>
                    {sb}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* ALERTS FEED LIST */}
        <div className="space-y-3.5 max-h-[500px] overflow-y-auto pr-1">
          {filteredAlerts.length === 0 ? (
            <div className="py-12 text-center text-slate-400 space-y-2 bg-slate-50/50 rounded-3xl border border-dashed border-slate-200">
              <Sparkles className="w-8 h-8 mx-auto text-slate-300 animate-spin" />
              <p className="font-bold text-sm text-slate-600">Nenhum alerta encontrado nesta categoria.</p>
              <p className="text-xs text-slate-400">Assim que os professores lançarem notas ou avisos, surgirão aqui em tempo real.</p>
            </div>
          ) : (
            filteredAlerts.map((item) => (
              <div
                key={item.id}
                onClick={() => {
                  if (!item.read) handleMarkAsRead(item.id);
                }}
                className={`p-5 rounded-3xl border transition-all cursor-pointer ${
                  item.read
                    ? 'bg-white border-slate-100 hover:border-slate-200 opacity-80'
                    : 'bg-blue-50/40 border-blue-200/90 shadow-sm hover:border-blue-300'
                }`}
              >
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                  <div className="flex items-start gap-3.5">
                    <div
                      className={`p-3 rounded-2xl shrink-0 mt-0.5 ${
                        item.type === 'grade'
                          ? 'bg-blue-100 text-blue-700'
                          : item.type === 'announcement'
                          ? 'bg-emerald-100 text-emerald-700'
                          : item.type === 'tuition'
                          ? 'bg-rose-100 text-rose-700'
                          : 'bg-purple-100 text-purple-700'
                      }`}
                    >
                      {item.type === 'grade' ? (
                        <GraduationCap className="w-5 h-5" />
                      ) : item.type === 'announcement' ? (
                        <Megaphone className="w-5 h-5" />
                      ) : item.type === 'tuition' ? (
                        <AlertCircle className="w-5 h-5" />
                      ) : (
                        <Calendar className="w-5 h-5" />
                      )}
                    </div>

                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span
                          className={`text-[9px] font-black uppercase px-2.5 py-0.5 rounded-full ${
                            item.type === 'grade'
                              ? 'bg-blue-100 text-blue-800'
                              : item.type === 'announcement'
                              ? 'bg-emerald-100 text-emerald-800'
                              : item.type === 'tuition'
                              ? 'bg-rose-100 text-rose-800'
                              : 'bg-purple-100 text-purple-800'
                          }`}
                        >
                          {item.type === 'grade'
                            ? 'Nota & Pauta'
                            : item.type === 'announcement'
                            ? 'Comunicado'
                            : item.type === 'tuition'
                            ? 'Propina & Tesouraria'
                            : 'Tarefa'}
                        </span>

                        {item.subjectName && (
                          <span className="text-[9px] font-black bg-slate-100 text-slate-700 px-2 py-0.5 rounded-full">
                            {item.subjectName}
                          </span>
                        )}

                        <span className="text-[10px] font-bold text-slate-400">
                          Emitido por: <strong className="text-slate-700">{item.senderName}</strong>
                        </span>

                        {!item.read && (
                          <span className="w-2 h-2 rounded-full bg-blue-600 animate-pulse"></span>
                        )}
                      </div>

                      <h4 className="font-black text-sm text-slate-900 mt-1.5 leading-snug">
                        {item.title}
                      </h4>

                      <p className="text-xs text-slate-600 mt-1 leading-relaxed font-medium">
                        {item.content}
                      </p>

                      {/* TUITION DETAILS & DIRECT PAYMENT ACTION */}
                      {item.type === 'tuition' && item.tuitionData && (
                        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 bg-rose-50/80 border border-rose-200/80 p-3 rounded-2xl">
                          <div className="space-y-0.5">
                            <span className="text-[10px] font-bold text-rose-800 block">
                              Mês: <strong>{item.tuitionData.month}</strong> • Valor: <strong className="font-mono text-xs">{item.tuitionData.amount?.toLocaleString('pt-AO')} Kz</strong>
                            </span>
                            <span className="text-[9px] font-black uppercase text-rose-600 block">
                              Estado: {item.tuitionData.status}
                            </span>
                          </div>
                          {onNavigateToTab && (
                            <button
                              type="button"
                              onClick={() => {
                                handleMarkAsRead(item.id);
                                onNavigateToTab('pagamentos_online');
                              }}
                              className="px-3.5 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-[10px] font-black uppercase shadow-xs transition-all cursor-pointer flex items-center gap-1"
                            >
                              💳 Regularizar / Pagar Agora
                            </button>
                          )}
                        </div>
                      )}

                      {/* GRADE BREAKDOWN IF AVAILABLE */}
                      {item.type === 'grade' && item.gradeData && (
                        <div className="mt-3 inline-flex flex-wrap items-center gap-2 bg-slate-50 border border-slate-200/60 p-2.5 rounded-2xl">
                          {item.gradeData.ac !== undefined && (
                            <span className="text-[10px] font-bold text-slate-600">
                              AC: <strong className="text-slate-900">{item.gradeData.ac}v</strong>
                            </span>
                          )}
                          {item.gradeData.trabalho !== undefined && (
                            <span className="text-[10px] font-bold text-slate-600">
                              Trabalho: <strong className="text-slate-900">{item.gradeData.trabalho}v</strong>
                            </span>
                          )}
                          {item.gradeData.teste !== undefined && (
                            <span className="text-[10px] font-bold text-slate-600">
                              Teste: <strong className="text-slate-900">{item.gradeData.teste}v</strong>
                            </span>
                          )}
                          {item.gradeData.prova !== undefined && (
                            <span className="text-[10px] font-bold text-slate-600">
                              Prova: <strong className="text-slate-900">{item.gradeData.prova}v</strong>
                            </span>
                          )}
                          {item.gradeData.media !== undefined && (
                            <span className="text-[11px] font-black text-blue-700 bg-blue-100/60 px-2.5 py-0.5 rounded-lg">
                              Média: {item.gradeData.media}v
                            </span>
                          )}
                          {item.gradeData.situacao && (
                            <span
                              className={`text-[9px] font-black px-2 py-0.5 rounded-lg uppercase ${
                                String(item.gradeData.situacao).toLowerCase().includes('aprovado') ||
                                parseFloat(String(item.gradeData.media || '0')) >= 10
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-red-100 text-red-800'
                              }`}
                            >
                              {item.gradeData.situacao}
                            </span>
                          )}
                        </div>
                      )}

                      <span className="text-[9px] font-bold text-slate-400 block mt-2">
                        <Clock className="w-3 h-3 inline mr-1 text-slate-300" />
                        {formatTime(item.date)}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                    {!item.read && (
                      <button
                        onClick={() => handleMarkAsRead(item.id)}
                        className="text-[10px] font-bold text-slate-500 hover:text-slate-800 bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-xl transition cursor-pointer"
                      >
                        Marcar Lido
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    );
  }

  // Floating Toast + Header Trigger Overlay Version
  return (
    <>
      {/* FLOATING HEADER TRIGGER BUTTON */}
      <button
        onClick={() => setIsOpen(true)}
        className="relative p-3 bg-white hover:bg-slate-50 rounded-2xl border border-slate-200 shadow-sm transition active:scale-95 text-slate-700 hover:text-blue-600 cursor-pointer flex items-center justify-center"
        title="Painel de Alertas e Notas"
        id="btn-alerts-toggle"
      >
        <Bell className="w-5 h-5" />
        {unreadCount > 0 && (
          <span className="absolute -top-1.5 -right-1.5 bg-red-500 text-white font-black text-[9px] w-5 h-5 rounded-full flex items-center justify-center animate-bounce shadow-md border-2 border-white">
            {unreadCount}
          </span>
        )}
      </button>

      {/* REAL-TIME OVERLAY TOAST POPUPS (Bottom-Right) */}
      <div className="fixed bottom-5 right-5 z-50 space-y-3 max-w-sm w-full px-4 pointer-events-none">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className="pointer-events-auto bg-slate-900 text-white p-4 rounded-2xl shadow-2xl border border-slate-800 flex items-start justify-between gap-3 animate-in slide-in-from-bottom-5 duration-300 hover:border-blue-500 transition-all"
          >
            <div className="flex items-start gap-3">
              <div
                className={`p-2 rounded-xl shrink-0 ${
                  toast.type === 'grade'
                    ? 'bg-blue-600 text-white'
                    : toast.type === 'announcement'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-purple-600 text-white'
                }`}
              >
                {toast.type === 'grade' ? (
                  <GraduationCap className="w-4 h-4" />
                ) : toast.type === 'announcement' ? (
                  <Megaphone className="w-4 h-4" />
                ) : (
                  <Calendar className="w-4 h-4" />
                )}
              </div>

              <div>
                <span className="text-[9px] font-black uppercase text-blue-400 tracking-wider block">
                  {toast.type === 'grade' ? '⚡ Nova Nota Lançada' : '📢 Novo Comunicado'}
                </span>
                <p className="font-bold text-xs text-white mt-0.5 leading-snug">
                  {toast.title}
                </p>
                <p className="text-[10px] text-slate-300 mt-1 line-clamp-2">
                  {toast.content}
                </p>

                <div className="mt-2.5 flex items-center gap-2">
                  <button
                    onClick={() => {
                      handleMarkAsRead(toast.id);
                      setIsOpen(true);
                    }}
                    className="text-[9px] font-black bg-blue-600 hover:bg-blue-500 text-white px-2.5 py-1 rounded-lg transition cursor-pointer"
                  >
                    Abrir Painel
                  </button>
                  <button
                    onClick={() => handleMarkAsRead(toast.id)}
                    className="text-[9px] font-bold text-slate-400 hover:text-white transition cursor-pointer"
                  >
                    Dispensar
                  </button>
                </div>
              </div>
            </div>

            <button
              onClick={() => dismissToast(toast.id)}
              className="text-slate-500 hover:text-slate-300 p-1"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>

      {/* MODAL / DRAWER PANEL OVERLAY */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-[2.5rem] shadow-2xl border border-slate-100 max-w-2xl w-full p-6 md:p-8 max-h-[90vh] overflow-hidden flex flex-col">
            {/* MODAL HEADER */}
            <div className="flex justify-between items-center pb-4 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-blue-600 text-white rounded-2xl">
                  <Bell className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-black text-base text-slate-900">Painel de Alertas de Notas & Avisos</h3>
                  <p className="text-xs text-slate-400 font-medium">
                    Notificações em tempo real para {currentStudentName}
                  </p>
                </div>
              </div>

              <button
                onClick={() => setIsOpen(false)}
                className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-500 rounded-full transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* EMBEDDED CONTENT INSIDE MODAL */}
            <div className="flex-1 overflow-y-auto mt-4 pr-1">
              <AlertNotificationsPanel
                user={user}
                studentData={studentData}
                embedded={true}
                onNavigateToTab={onNavigateToTab}
              />
            </div>

            <div className="pt-4 border-t border-slate-100 flex justify-between items-center text-[10px] text-slate-400 font-bold uppercase tracking-widest">
              <span>Teu Futuro • Sistema Notificações</span>
              <button
                onClick={() => setIsOpen(false)}
                className="bg-slate-900 text-white px-5 py-2 rounded-xl text-xs font-black uppercase hover:bg-slate-800 transition"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
