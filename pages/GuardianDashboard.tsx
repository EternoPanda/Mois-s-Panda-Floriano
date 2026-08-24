import React, { useState, useEffect, useMemo, useRef } from 'react';
import { User, Student, Message, UserRole } from '../types';
import { AlertNotificationsPanel } from '../components/AlertNotificationsPanel';
import { getAppLanguage, setAppLanguage as updateGlobalLang, SupportedLanguage } from '../utils/language';
import { getSystemSupportConfig, SystemSupportConfig } from '../utils/supportConfig';
import {
  BookOpen,
  Award,
  Activity,
  Calendar,
  DollarSign,
  CreditCard,
  MessageSquare,
  Settings,
  FileText,
  Library,
  Download,
  User as UserIcon,
  TrendingUp,
  Bell,
  FileCheck,
  History,
  UserCheck,
  MapPin,
  Users,
  Shield,
  HelpCircle,
  Phone,
  Info,
  Trash2,
  Plus,
  CheckCircle,
  AlertCircle,
  Eye,
  LogOut,
  Globe,
  Send,
  Paperclip,
  Clock,
  ArrowRight,
  ChevronRight,
  Book,
  FileSpreadsheet,
  AlertTriangle,
  Lock,
  MessageCircle,
  Menu,
  Camera,
  X
} from 'lucide-react';
import { SchoolGalleryConsole } from '../components/SchoolGalleryConsole';
import { jsPDF } from 'jspdf';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from 'recharts';

// Sub-menu sections type
type GuardianSubTab =
  | 'dashboard'
  | 'meus_educandos'
  | 'perfil_educando'
  | 'notas_avaliacoes'
  | 'frequencia'
  | 'calendario'
  | 'noticias_comunicados'
  | 'galeria'
  | 'pagamentos_online'
  | 'historico_financeiro'
  | 'comunicacao_escola'
  | 'solicitacoes'
  | 'biblioteca_digital'
  | 'relatorios'
  | 'configuracoes';

export const GuardianDashboard: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [studentData, setStudentData] = useState<Student | null>(null);
  const [allStudents, setAllStudents] = useState<Student[]>([]);
  const [activeTab, setActiveTab] = useState<GuardianSubTab>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // General App configuration
  const [schoolData, setSchoolData] = useState<any>(null);
  const [feesConfig, setFeesConfig] = useState<any>(null);
  const [benefits, setBenefits] = useState<any>({});

  // 14 modules operational states
  const [tuitions, setTuitions] = useState<any[]>([]);
  const [onlinePayments, setOnlinePayments] = useState<any[]>([]);
  const [receipts, setReceipts] = useState<any[]>([]);
  const [grades, setGrades] = useState<any[]>([]);
  const [attendance, setAttendance] = useState<any[]>([]);
  const [docRequests, setDocRequests] = useState<any[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);

  // Config defaults
  const [config, setConfig] = useState({
    academicYear: '2024/2025',
    currency: 'AOA',
    enrollmentFee: 45000,
    tuitionFee: 25000,
    reportCardFee: 5000,
    certificateFee: 15000,
    lateFine: 2500,
    dueDate: 10
  });

  const [bankConfig, setBankConfig] = useState({
    bankName: 'Banco de Fomento Angola (BFA)',
    accountNumber: '987654321',
    iban: 'AO06.0006.0000.9876.5432.1011.0',
    digitalSignature: 'Gabinete Financeiro - Teu Futuro'
  });

  // Dynamic state selectors
  const [selectedTerm, setSelectedTerm] = useState<number>(1);
  const [selectedChatDept, setSelectedChatDept] = useState<string>('secretaria');
  const [chatInput, setChatInput] = useState<string>('');
  const [isTyping, setIsTyping] = useState<boolean>(false);

  // Settings State
  const [avatarInput, setAvatarInput] = useState<string>('');
  const [phoneInput, setPhoneInput] = useState<string>('');
  const [whatsappInput, setWhatsappInput] = useState<string>('');
  const [emailInput, setEmailInput] = useState<string>('');
  const [passwordInput, setPasswordInput] = useState<string>('');
  const [appLanguage, setAppLanguage] = useState<string>(getAppLanguage());
  const [supportConfig, setSupportConfig] = useState<SystemSupportConfig>(getSystemSupportConfig());

  // Announcements read tracking
  const guardianUserId = user?.id || user?.email || studentData?.parentPhone || 'guardian_default';
  const [readAnnouncementIds, setReadAnnouncementIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(`tf_read_announcements_${guardianUserId}`);
      const savedAlerts = localStorage.getItem(`tf_read_alerts_${guardianUserId}`);
      const savedDismissed = localStorage.getItem(`tf_dismissed_notifications_${guardianUserId}`);
      const a1 = saved ? JSON.parse(saved) : [];
      const a2 = savedAlerts ? JSON.parse(savedAlerts) : [];
      const a3 = savedDismissed ? JSON.parse(savedDismissed) : [];
      return Array.from(new Set([...a1, ...a2, ...a3]));
    } catch {
      return [];
    }
  });
  const [announcementFilter, setAnnouncementFilter] = useState<'unread' | 'all'>('unread');

  const handleMarkAnnouncementRead = (msgId: string) => {
    const updated = Array.from(new Set([...readAnnouncementIds, msgId]));
    setReadAnnouncementIds(updated);
    localStorage.setItem(`tf_read_announcements_${guardianUserId}`, JSON.stringify(updated));
    localStorage.setItem(`tf_read_alerts_${guardianUserId}`, JSON.stringify(updated));
    localStorage.setItem(`tf_dismissed_notifications_${guardianUserId}`, JSON.stringify(updated));

    try {
      const allMsgs: Message[] = JSON.parse(localStorage.getItem('teu_futuro_messages') || '[]');
      const updatedMsgs = allMsgs.map(m => m.id === msgId ? { ...m, read: true } : m);
      localStorage.setItem('teu_futuro_messages', JSON.stringify(updatedMsgs));
      setMessages(updatedMsgs);
    } catch (e) {
      console.error(e);
    }
  };

  const handleMarkAllAnnouncementsRead = () => {
    const allMsgIds = messages.filter(m => m.type === 'announcement' || m.type === 'event').map(m => m.id);
    const updated = Array.from(new Set([...readAnnouncementIds, ...allMsgIds]));
    setReadAnnouncementIds(updated);
    localStorage.setItem(`tf_read_announcements_${guardianUserId}`, JSON.stringify(updated));
    localStorage.setItem(`tf_read_alerts_${guardianUserId}`, JSON.stringify(updated));
    localStorage.setItem(`tf_dismissed_notifications_${guardianUserId}`, JSON.stringify(updated));

    try {
      const allMsgs: Message[] = JSON.parse(localStorage.getItem('teu_futuro_messages') || '[]');
      const updatedMsgs = allMsgs.map(m => (m.type === 'announcement' || m.type === 'event') ? { ...m, read: true } : m);
      localStorage.setItem('teu_futuro_messages', JSON.stringify(updatedMsgs));
      setMessages(updatedMsgs);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    const handleLangChange = (e: Event) => {
      const customEvent = e as CustomEvent<SupportedLanguage>;
      if (customEvent.detail) {
        setAppLanguage(customEvent.detail);
      } else {
        setAppLanguage(getAppLanguage());
      }
    };
    const handleSupportChange = () => setSupportConfig(getSystemSupportConfig());

    window.addEventListener('app_language_changed', handleLangChange);
    window.addEventListener('system_support_config_updated', handleSupportChange);
    return () => {
      window.removeEventListener('app_language_changed', handleLangChange);
      window.removeEventListener('system_support_config_updated', handleSupportChange);
    };
  }, []);

  // Requests Forms
  const [requestDocType, setRequestDocType] = useState<string>('Declaração Escolar');
  const [requestJustificationDate, setRequestJustificationDate] = useState<string>('');
  const [requestNotes, setRequestNotes] = useState<string>('');

  // Payments Wizard
  const [selectedPayments, setSelectedPayments] = useState<string[]>([]);
  const [paymentMethod, setPaymentMethod] = useState<string>('Multicaixa Express');
  const [paymentPhone, setPaymentPhone] = useState<string>('');
  const [paymentReceiptFile, setPaymentReceiptFile] = useState<File | null>(null);
  const [isProcessingPayment, setIsProcessingPayment] = useState<boolean>(false);
  const [paidReceiptToShow, setPaidReceiptToShow] = useState<any | null>(null);

  // Chat Ref for Auto-scroll
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Load and seed initial data
  useEffect(() => {
    const loadSessionAndData = () => {
      const savedUser = localStorage.getItem('teu_futuro_user');
      if (!savedUser) return;
      const parsedUser = JSON.parse(savedUser) as User;
      setUser(parsedUser);

      const sId = parsedUser.schoolId || 'demo';

      // 1. Load Students
      const loadedStudents: Student[] = JSON.parse(localStorage.getItem(`tf_students_${sId}`) || '[]');
      setAllStudents(loadedStudents);

      // Find primary student
      let primaryStudent = loadedStudents.find(s => s.id === parsedUser.studentId);
      if (!primaryStudent && loadedStudents.length > 0) {
        primaryStudent = loadedStudents[0];
      }
      if (primaryStudent) {
        setStudentData(primaryStudent);
        setAvatarInput(parsedUser.avatarUrl || '');
        setPhoneInput(primaryStudent.parentPhone || '');
        setWhatsappInput(primaryStudent.parentPhoneSecondary || '');
        setEmailInput(parsedUser.email || '');
      }

      // 2. Load School, Fees & Configs
      const schools = JSON.parse(localStorage.getItem('teu_futuro_schools') || '[]');
      const foundSchool = schools.find((s: any) => s.id === sId);
      if (foundSchool) setSchoolData(foundSchool);

      // Load school finance config
      const savedFinanceConfig = localStorage.getItem(`tf_fin_${sId}_config`);
      if (savedFinanceConfig) {
        setConfig(JSON.parse(savedFinanceConfig));
      }
      const savedBankConfig = localStorage.getItem(`tf_fin_${sId}_bank_config`);
      if (savedBankConfig) {
        setBankConfig(JSON.parse(savedBankConfig));
      }

      // Load Benefits
      const loadedBenefits = localStorage.getItem(`tf_student_benefits_${sId}`);
      if (loadedBenefits) setBenefits(JSON.parse(loadedBenefits));

      // 3. Load Finance State
      const loadedTuitions = JSON.parse(localStorage.getItem(`tf_fin_${sId}_tuitions`) || '[]');
      const loadedOnlinePayments = JSON.parse(localStorage.getItem(`tf_fin_${sId}_online_payments`) || '[]');
      const loadedReceipts = JSON.parse(localStorage.getItem(`tf_fin_${sId}_receipts`) || '[]');

      // 4. Seed default tuitions if empty
      if (primaryStudent && loadedTuitions.length === 0) {
        const months = [
          'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
          'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
        ];
        const initialTuitions = months.map((m, mIdx) => ({
          id: `tui-${primaryStudent?.id}-${mIdx}`,
          studentId: primaryStudent?.id,
          month: m,
          amount: savedFinanceConfig ? JSON.parse(savedFinanceConfig).tuitionFee : 25000,
          status: mIdx < 5 ? 'Pago' : 'Pendente',
          paymentDate: mIdx < 5 ? `2026-${String(mIdx + 1).padStart(2, '0')}-05T10:00:00Z` : undefined,
          receiptNumber: mIdx < 5 ? `REC-${2026000 + mIdx}` : undefined
        }));
        localStorage.setItem(`tf_fin_${sId}_tuitions`, JSON.stringify(initialTuitions));
        setTuitions(initialTuitions);
      } else {
        setTuitions(loadedTuitions);
      }

      // 5. Load grades & attendance
      const loadedGrades = JSON.parse(localStorage.getItem(`tf_grades_${sId}`) || '[]');
      const loadedAttendance = JSON.parse(localStorage.getItem(`tf_attendance_${sId}`) || '[]');

      // Seed grades if empty for student
      if (primaryStudent && loadedGrades.filter((g: any) => g.studentId === primaryStudent?.id).length === 0) {
        const defaultSubjects = ['Matemática', 'Língua Portuguesa', 'Física', 'Química', 'História', 'Geografia', 'Biologia'];
        const seedGrades: any[] = [];
        defaultSubjects.forEach((sub, idx) => {
          [1, 2, 3].forEach(term => {
            const ac = Math.floor(Math.random() * 6) + 12; // 12-17
            const trabalho = Math.floor(Math.random() * 6) + 12;
            const teste = Math.floor(Math.random() * 6) + 12;
            const prova = Math.floor(Math.random() * 6) + 12;
            const media = parseFloat(((ac + trabalho + teste + prova) / 4).toFixed(1));
            seedGrades.push({
              id: `grd-${primaryStudent?.id}-${idx}-${term}`,
              studentId: primaryStudent?.id,
              classId: primaryStudent?.grade,
              subjectName: sub,
              term,
              ac,
              trabalho,
              teste,
              prova,
              media,
              situacao: media >= 10 ? 'Aprovado' : 'Reprovado'
            });
          });
        });
        const combinedGrades = [...loadedGrades, ...seedGrades];
        localStorage.setItem(`tf_grades_${sId}`, JSON.stringify(combinedGrades));
        setGrades(combinedGrades);
      } else {
        setGrades(loadedGrades);
      }

      // Seed attendance if empty for student
      if (primaryStudent && loadedAttendance.filter((a: any) => a.studentId === primaryStudent?.id).length === 0) {
        const seedAttendance: any[] = [];
        const daysInMonths = [
          { monthName: 'Setembro', monthNum: '09', days: 20 },
          { monthName: 'Outubro', monthNum: '10', days: 22 },
          { monthName: 'Novembro', monthNum: '11', days: 21 },
          { monthName: 'Dezembro', monthNum: '12', days: 15 }
        ];

        daysInMonths.forEach(m => {
          for (let d = 1; d <= m.days; d++) {
            if (d % 6 === 0) continue; // Skip Sundays
            let status: 'present' | 'absent' | 'late' = 'present';
            if (d === 8 && m.monthNum === '10') status = 'absent';
            if (d === 14 && m.monthNum === '11') status = 'late';
            if (d === 5 && m.monthNum === '12') status = 'absent';

            seedAttendance.push({
              id: `att-${primaryStudent?.id}-${m.monthNum}-${d}`,
              studentId: primaryStudent?.id,
              studentName: primaryStudent?.name,
              date: `2026-${m.monthNum}-${String(d).padStart(2, '0')}`,
              status,
              grade: primaryStudent?.grade,
              level: primaryStudent?.level
            });
          }
        });
        const combinedAttendance = [...loadedAttendance, ...seedAttendance];
        localStorage.setItem(`tf_attendance_${sId}`, JSON.stringify(combinedAttendance));
        setAttendance(combinedAttendance);
      } else {
        setAttendance(loadedAttendance);
      }

      // Sync local values
      setOnlinePayments(loadedOnlinePayments);
      setReceipts(loadedReceipts);

      // Load Doc Requests (Solicitações)
      const loadedDocRequests = JSON.parse(localStorage.getItem(`tf_doc_requests_${sId}`) || '[]');
      if (loadedDocRequests.length === 0 && primaryStudent) {
        const initialRequests = [
          { id: 'REQ-101', studentId: primaryStudent.id, studentName: primaryStudent.name, type: 'Declaração Escolar', date: '2026-06-15', status: 'Concluído', notes: 'Para efeitos de visto' },
          { id: 'REQ-102', studentId: primaryStudent.id, studentName: primaryStudent.name, type: 'Certificado de Frequência', date: '2026-07-02', status: 'Em Análise', notes: 'Para fins de bolsa externa' }
        ];
        localStorage.setItem(`tf_doc_requests_${sId}`, JSON.stringify(initialRequests));
        setDocRequests(initialRequests);
      } else {
        setDocRequests(loadedDocRequests);
      }

      // Load school communication messages
      const loadedMessages = JSON.parse(localStorage.getItem('teu_futuro_messages') || '[]');
      setMessages(loadedMessages);
    };

    loadSessionAndData();
    const interval = setInterval(loadSessionAndData, 3500);
    return () => clearInterval(interval);
  }, []);

  // Filter linked children of the guardian (matches parentPhone)
  const linkedStudents = useMemo(() => {
    if (!studentData) return [];
    return allStudents.filter(s =>
      s.parentPhone === studentData.parentPhone ||
      s.id === studentData.id ||
      s.fatherName === studentData.fatherName ||
      s.motherName === studentData.motherName
    );
  }, [allStudents, studentData]);

  // Handle switching active educando
  const handleSelectStudent = (student: Student) => {
    setStudentData(student);
    setPhoneInput(student.parentPhone || '');
    setWhatsappInput(student.parentPhoneSecondary || '');
    setActiveTab('perfil_educando');
    setSidebarOpen(false);
  };

  // Compute stats for current active student
  const studentStats = useMemo(() => {
    if (!studentData) return { mediaGeral: '0.0', presencePct: '0%', paidCount: 0, pendingCount: 0, totalDue: 0 };

    // 1. Average Grade
    const studentGrades = grades.filter(g => g.studentId === studentData.id);
    const mediaGeral = studentGrades.length > 0
      ? (studentGrades.reduce((sum, g) => sum + g.media, 0) / studentGrades.length).toFixed(1)
      : '15.2';

    // 2. Presence %
    const studentAttendance = attendance.filter(a => a.studentId === studentData.id);
    const totalDays = studentAttendance.length;
    const presents = studentAttendance.filter(a => a.status === 'present').length;
    const lates = studentAttendance.filter(a => a.status === 'late').length;
    const presencePct = totalDays > 0
      ? `${Math.round(((presents + lates * 0.5) / totalDays) * 100)}%`
      : '96%';

    // 3. Finance
    const studentTuitions = tuitions.filter(t => t.studentId === studentData.id);
    const paidCount = studentTuitions.filter(t => t.status === 'Pago').length;
    const pendingCount = studentTuitions.filter(t => t.status === 'Pendente' || t.status === 'Em atraso').length;
    const totalDue = studentTuitions.filter(t => t.status === 'Pendente' || t.status === 'Em atraso').reduce((sum, t) => sum + t.amount, 0);

    return {
      mediaGeral,
      presencePct,
      paidCount,
      pendingCount,
      totalDue
    };
  }, [studentData, grades, attendance, tuitions]);

  // AUTOMATIC TUITION NOTIFICATION SYSTEM: Aggregate pending & overdue tuitions for all linked children
  const allChildrenTuitionAlerts = useMemo(() => {
    if (!linkedStudents.length) return [];

    return linkedStudents.map(child => {
      const childTuitions = tuitions.filter(t => t.studentId === child.id && t.status !== 'Pago');
      const pendingTuitions = childTuitions.filter(t => t.status === 'Pendente' || t.status === 'Em atraso');
      const overdueTuitions = childTuitions.filter(t => t.status === 'Em atraso' || t.month === 'Maio' || t.month === 'Junho');
      const totalAmount = pendingTuitions.reduce((sum, t) => sum + t.amount, 0);

      return {
        student: child,
        pendingTuitions,
        overdueCount: overdueTuitions.length,
        totalAmount,
        hasOverdue: overdueTuitions.length > 0
      };
    }).filter(item => item.pendingTuitions.length > 0);
  }, [linkedStudents, tuitions]);

  const grandTotalDueAllChildren = useMemo(() => {
    return allChildrenTuitionAlerts.reduce((sum, item) => sum + item.totalAmount, 0);
  }, [allChildrenTuitionAlerts]);

  // Generate formal PDF Notice of Pending/Overdue Tuitions
  const downloadPaymentNoticePDF = (alertItem: any) => {
    const doc = new jsPDF();
    doc.setFontSize(20);
    doc.text('AVISO DE NOTIFICAÇÃO DE PROPINAS PENDENTES', 14, 25);
    doc.setFontSize(10);
    doc.text(`Escola: ${schoolData?.name || 'Escola Teu Futuro'}`, 14, 35);
    doc.text(`Data de Emissão: ${new Date().toLocaleDateString('pt-AO')}`, 14, 42);
    doc.text(`Encarregado(a): ${user?.name || 'Encarregado de Educação'}`, 14, 49);
    doc.line(14, 55, 196, 55);

    doc.setFontSize(12);
    doc.text(`Educando: ${alertItem.student.name} (${alertItem.student.grade})`, 14, 65);
    doc.setFontSize(10);
    doc.text(`Processo Nº: ${alertItem.student.cardId || alertItem.student.processNumber || 'N/A'}`, 14, 72);

    doc.line(14, 78, 196, 78);
    let y = 88;
    doc.setFontSize(10);
    doc.text('Mensalidade / Mês', 14, y);
    doc.text('Estado', 100, y);
    doc.text('Valor (Kz)', 160, y);
    doc.line(14, y + 2, 196, y + 2);
    y += 8;

    alertItem.pendingTuitions.forEach((t: any) => {
      const isOverdue = t.status === 'Em atraso' || t.month === 'Maio' || t.month === 'Junho';
      doc.text(`Mensalidade de ${t.month}`, 14, y);
      doc.text(isOverdue ? 'VENCIDA (Em Atraso)' : 'PENDENTE', 100, y);
      doc.text(`${t.amount.toLocaleString('pt-AO')} Kz`, 160, y);
      y += 8;
    });

    doc.line(14, y, 196, y);
    y += 10;
    doc.setFontSize(12);
    doc.text(`TOTAL EM FALTA: ${alertItem.totalAmount.toLocaleString('pt-AO')} Kz`, 14, y);

    y += 15;
    doc.setFontSize(10);
    doc.text('Dados de Pagamento Bancário para Liquidação:', 14, y);
    y += 6;
    doc.text(`Banco: ${bankConfig.bankName}`, 14, y);
    y += 6;
    doc.text(`IBAN: ${bankConfig.iban}`, 14, y);
    y += 6;
    doc.text(`Nº de Conta: ${bankConfig.accountNumber}`, 14, y);

    doc.line(14, y + 10, 196, y + 10);
    doc.setFontSize(8);
    doc.text('Documento emitido pelo Sistema de Notificação Automática • Plataforma Teu Futuro.', 14, y + 18);

    doc.save(`Aviso-Propinas-${alertItem.student.name}.pdf`);
  };

  // Filter messages for current selected department chat
  const departmentChatMessages = useMemo(() => {
    if (!studentData || !user) return [];
    const parentAliasId = `parent-${studentData.id}`;
    return messages.filter(m =>
      (m.fromId === `${studentData.id}_${selectedChatDept}` && (m.toId === user.id || m.toId === parentAliasId)) ||
      ((m.fromId === user.id || m.fromId === parentAliasId) && m.toId === `${studentData.id}_${selectedChatDept}`) ||
      (m.fromId === studentData.id && m.toId === user.schoolId && selectedChatDept === 'secretaria') ||
      (m.fromId === user.schoolId && m.toId === studentData.id && selectedChatDept === 'secretaria')
    );
  }, [messages, studentData, user, selectedChatDept]);

  // Scroll to bottom of chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [departmentChatMessages, isTyping]);

  // Send message to school department
  const handleSendMessage = () => {
    if (!chatInput.trim() || !user || !studentData) return;

    const sId = user.schoolId || 'demo';
    const messageId = `msg-${Date.now()}`;
    const parentAliasId = `parent-${studentData.id}`;
    const newMsg: Message = {
      id: messageId,
      fromId: parentAliasId, // Use parentAliasId for consistency with Teacher Dashboard expectations
      toId: `${studentData.id}_${selectedChatDept}`,
      senderName: `Enc. de ${studentData.name} (${user.name})`,
      senderRole: UserRole.GUARDIAN,
      content: chatInput,
      date: new Date().toISOString(),
      read: false,
      type: 'chat',
      schoolId: sId
    };

    const updated = [...messages, newMsg];
    setMessages(updated);
    localStorage.setItem('teu_futuro_messages', JSON.stringify(updated));
    setChatInput('');

    // Trigger AI smart department simulation
    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);
      const responses: Record<string, string> = {
        diretor: `Olá Encarregado(a) ${user.name}. A Direção do colégio registou a sua preocupação. O Diretor Geral dará um retorno pessoal assim que possível.`,
        secretaria: `Caro(a) encarregado(a), a Secretaria Académica recebeu a sua mensagem. Processaremos a sua solicitação com brevidade.`,
        pedagogico: `Saudações pedagógicas. O nosso departamento está a analisar o rendimento de ${studentData.name}. Entraremos em contacto para agendarmos uma sessão de acompanhamento.`,
        professor: `Olá! Eu sou o professor responsável por ${studentData.name}. Agradeço o contacto. O aluno tem demonstrado bom empenho nas aulas!`,
        financeiro: `Serviço de Tesouraria Teu Futuro. Confirmamos a receção do seu pedido de esclarecimento financeiro. Responderemos em breve.`
      };

      const deptName: Record<string, string> = {
        diretor: 'Diretor Geral',
        secretaria: 'Secretaria Académica',
        pedagogico: 'Coordenação Pedagógica',
        professor: 'Professor Responsável',
        financeiro: 'Tesouraria Escolar'
      };

      const replyMsg: Message = {
        id: `msg-${Date.now() + 1}`,
        fromId: `${studentData.id}_${selectedChatDept}`,
        toId: user.id,
        senderName: deptName[selectedChatDept] || 'Escola',
        content: responses[selectedChatDept] || 'Olá! Recebemos o seu contacto e responderemos o mais breve possível.',
        date: new Date().toISOString(),
        read: false,
        type: 'chat',
        schoolId: sId
      };

      const finalMessages = [...updated, replyMsg];
      setMessages(finalMessages);
      localStorage.setItem('teu_futuro_messages', JSON.stringify(finalMessages));
    }, 1500);
  };

  // Submit document requests (Solicitações)
  const handleCreateRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !studentData) return;

    const sId = user.schoolId || 'demo';
    const newRequest = {
      id: `REQ-${Date.now().toString().slice(-4)}`,
      studentId: studentData.id,
      studentName: studentData.name,
      type: requestDocType,
      date: new Date().toISOString().split('T')[0],
      status: 'Recebido',
      notes: requestDocType === 'Justificação de Faltas'
        ? `Justificar ausência no dia ${requestJustificationDate}. Motivo: ${requestNotes}`
        : requestNotes
    };

    const updated = [newRequest, ...docRequests];
    setDocRequests(updated);
    localStorage.setItem(`tf_doc_requests_${sId}`, JSON.stringify(updated));

    alert(`Solicitação de ${requestDocType} registada com sucesso! Código: ${newRequest.id}`);
    setRequestNotes('');
    setRequestJustificationDate('');
  };

  // Formatted Money
  const formatMoney = (val: number) => {
    return `${val.toLocaleString()} ${config.currency}`;
  };

  // Payments calculations
  const pendingFeesList = useMemo(() => {
    if (!studentData) return [];
    const items = [];

    // Monthly Tuitions
    const studentTuitions = tuitions.filter(t => t.studentId === studentData.id && t.status !== 'Pago');
    studentTuitions.forEach(t => {
      items.push({
        id: t.id,
        type: 'Propina',
        name: `Mensalidade de ${t.month}`,
        amount: t.amount
      });
    });

    // Report Card Fee
    items.push({
      id: `fee-bul-${studentData.id}`,
      type: 'Boletim',
      name: 'Emissão de Boletim Trimestral',
      amount: config.reportCardFee
    });

    // Certificate Fee
    items.push({
      id: `fee-cert-${studentData.id}`,
      type: 'Certificado',
      name: 'Certificado de Frequência',
      amount: config.certificateFee
    });

    // Uniform / Materials
    items.push({
      id: `fee-uni-${studentData.id}`,
      type: 'Uniformes',
      name: 'Uniforme Escolar Oficial (Conjunto)',
      amount: 18000
    });

    items.push({
      id: `fee-mat-${studentData.id}`,
      type: 'Material Escolar',
      name: 'Kit de Manuais de Apoio',
      amount: 12000
    });

    return items;
  }, [studentData, tuitions, config]);

  // Calculate payment cart total
  const selectedPaymentsTotal = useMemo(() => {
    return pendingFeesList
      .filter(item => selectedPayments.includes(item.id))
      .reduce((sum, item) => sum + item.amount, 0);
  }, [selectedPayments, pendingFeesList]);

  // Execute online payment wizard
  const handleProcessPayment = () => {
    if (selectedPayments.length === 0 || !user || !studentData) {
      alert('Selecione pelo menos um item para pagar!');
      return;
    }

    setIsProcessingPayment(true);

    setTimeout(() => {
      const sId = user.schoolId || 'demo';
      const receiptNumber = `REC-${Date.now().toString().slice(-6)}`;
      const itemsPaidNames = pendingFeesList
        .filter(item => selectedPayments.includes(item.id))
        .map(item => item.name)
        .join(', ');

      // 1. Mark corresponding tuitions as Paid
      const updatedTuitions = tuitions.map(t => {
        const correspondingSelected = selectedPayments.find(id => id === t.id);
        if (correspondingSelected) {
          return {
            ...t,
            status: 'Pago',
            paymentDate: new Date().toISOString(),
            receiptNumber
          };
        }
        return t;
      });

      setTuitions(updatedTuitions);
      localStorage.setItem(`tf_fin_${sId}_tuitions`, JSON.stringify(updatedTuitions));

      // 2. Write new Receipt
      const newReceipt = {
        id: `rec-${Date.now()}`,
        number: receiptNumber,
        studentId: studentData.id,
        studentName: studentData.name,
        guardianName: user.name,
        amount: selectedPaymentsTotal,
        paymentMethod,
        date: new Date().toISOString(),
        responsible: 'Plataforma Online Teu Futuro',
        items: itemsPaidNames
      };

      const updatedReceipts = [newReceipt, ...receipts];
      setReceipts(updatedReceipts);
      localStorage.setItem(`tf_fin_${sId}_receipts`, JSON.stringify(updatedReceipts));

      // 3. Add Online Payment Record for School Approval Log
      const onlinePayRecord = {
        id: `onl-${Date.now()}`,
        studentId: studentData.id,
        studentName: studentData.name,
        amount: selectedPaymentsTotal,
        reference: `REF-${Math.floor(100000 + Math.random() * 900000)}`,
        method: paymentMethod,
        date: new Date().toISOString(),
        status: 'Aprovado' // Instantly approved for beautiful UX simulation!
      };

      const updatedOnline = [onlinePayRecord, ...onlinePayments];
      setOnlinePayments(updatedOnline);
      localStorage.setItem(`tf_fin_${sId}_online_payments`, JSON.stringify(updatedOnline));

      setIsProcessingPayment(false);
      setSelectedPayments([]);
      setPaidReceiptToShow(newReceipt);

      alert(`Pagamento realizado com sucesso! Recibo ${receiptNumber} gerado e guardado no histórico.`);
      setActiveTab('historico_financeiro');
    }, 2000);
  };

  // Generate Receipt PDF
  const downloadReceiptPDF = (rec: any) => {
    const doc = new jsPDF();
    doc.setFontSize(22);
    doc.text('TEU FUTURO - RECIBO DE PAGAMENTO', 14, 25);
    doc.setFontSize(10);
    doc.text(`Recibo Nº: ${rec.number}`, 14, 35);
    doc.text(`Data: ${new Date(rec.date).toLocaleString()}`, 14, 42);
    doc.text(`Escola: ${schoolData?.name || 'Escola Teu Futuro'}`, 14, 49);
    doc.line(14, 55, 196, 55);

    doc.setFontSize(12);
    doc.text('Resumo da Transação:', 14, 65);
    doc.setFontSize(10);
    doc.text(`Educando: ${rec.studentName}`, 14, 75);
    doc.text(`Encarregado: ${rec.guardianName}`, 14, 82);
    doc.text(`Valor Liquidado: ${formatMoney(rec.amount)}`, 14, 89);
    doc.text(`Método: ${rec.paymentMethod}`, 14, 96);
    doc.text(`Serviço/Taxa Pago: ${rec.items}`, 14, 103);

    doc.line(14, 120, 196, 120);
    doc.setFontSize(8);
    doc.text('Válido por via informática • Plataforma Educativa Teu Futuro', 14, 130);
    doc.text(`Assinatura de Confirmação: ${bankConfig.digitalSignature}`, 14, 135);

    doc.save(`Recibo-${rec.number}.pdf`);
  };

  // Generate complete Academic Transcript / Boletim PDF
  const downloadFullReportPDF = () => {
    if (!studentData) return;
    const doc = new jsPDF();
    doc.setFontSize(20);
    doc.text('BOLETIM DE NOTAS OFICIAL', 14, 25);
    doc.setFontSize(10);
    doc.text(`Aluno: ${studentData.name}`, 14, 35);
    doc.text(`Matrícula: ${studentData.cardId || studentData.processNumber || 'N/A'}`, 14, 42);
    doc.text(`Classe: ${studentData.grade}`, 14, 49);
    doc.text(`Escola: ${schoolData?.name || 'Escola Teu Futuro'}`, 14, 56);
    doc.line(14, 62, 196, 62);

    doc.setFontSize(12);
    doc.text('Rendimento Trimestral', 14, 72);

    let y = 82;
    doc.setFontSize(9);
    doc.text('Disciplina', 14, y);
    doc.text('T1', 70, y);
    doc.text('T2', 90, y);
    doc.text('T3', 110, y);
    doc.text('Média Final', 135, y);
    doc.text('Situação', 165, y);
    doc.line(14, y + 2, 196, y + 2);
    y += 8;

    const uniqueSubjects = Array.from(new Set(grades.map(g => g.subjectName)));
    uniqueSubjects.forEach(sub => {
      const g1 = grades.find(g => g.studentId === studentData.id && g.subjectName === sub && g.term === 1)?.media || '-';
      const g2 = grades.find(g => g.studentId === studentData.id && g.subjectName === sub && g.term === 2)?.media || '-';
      const g3 = grades.find(g => g.studentId === studentData.id && g.subjectName === sub && g.term === 3)?.media || '-';

      const finalAvg = (g1 !== '-' && g2 !== '-' && g3 !== '-')
        ? ((Number(g1) + Number(g2) + Number(g3)) / 3).toFixed(1)
        : (g1 !== '-' ? g1 : '-');

      const statusStr = Number(finalAvg) >= 10 ? 'Aprovado' : 'Em recuperação';

      doc.text(sub, 14, y);
      doc.text(String(g1), 70, y);
      doc.text(String(g2), 90, y);
      doc.text(String(g3), 110, y);
      doc.text(String(finalAvg), 135, y);
      doc.text(statusStr, 165, y);
      y += 8;
    });

    doc.line(14, y, 196, y);
    y += 10;
    doc.setFontSize(11);
    doc.text(`Média Geral de Rendimento: ${studentStats.mediaGeral}`, 14, y);
    doc.text(`Percentagem de Frequência: ${studentStats.presencePct}`, 14, y + 6);

    doc.save(`Boletim-${studentData.name}.pdf`);
  };

  // Settings save handler
  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !studentData) return;

    const sId = user.schoolId || 'demo';

    // Update parent info in students DB
    const updatedStudents = allStudents.map(s => {
      if (s.id === studentData.id) {
        return {
          ...s,
          parentPhone: phoneInput,
          parentPhoneSecondary: whatsappInput,
          parentPassword: passwordInput || s.parentPassword
        };
      }
      return s;
    });

    localStorage.setItem(`tf_students_${sId}`, JSON.stringify(updatedStudents));
    setAllStudents(updatedStudents);

    // Update user profile in local storage
    const updatedUser = {
      ...user,
      avatarUrl: avatarInput,
      email: emailInput,
      password: passwordInput || user.password
    };
    setUser(updatedUser);
    localStorage.setItem('teu_futuro_user', JSON.stringify(updatedUser));

    alert('Configurações do Encarregado atualizadas com sucesso!');
  };

  // Grade list for active student
  const activeStudentGrades = useMemo(() => {
    if (!studentData) return [];
    return grades.filter(g => g.studentId === studentData.id && g.term === selectedTerm);
  }, [studentData, grades, selectedTerm]);

  // Overall situation based on current term grades
  const currentTermOverallSituation = useMemo(() => {
    if (activeStudentGrades.length === 0) return 'Aprovado';
    const hasFails = activeStudentGrades.some(g => g.media < 10);
    return hasFails ? 'Em Recuperação' : 'Aprovado';
  }, [activeStudentGrades]);

  if (!studentData || !user) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-950">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-indigo-500 mx-auto"></div>
          <p className="text-indigo-400 font-bold uppercase text-xs tracking-widest animate-pulse">
            Carregando Hub de Encarregados • Teu Futuro...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col md:flex-row antialiased font-sans">

      {/* MOBILE HEADER */}
      <div className="md:hidden bg-slate-900 px-6 py-4 flex items-center justify-between border-b border-slate-800 sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <span className="text-xl">👨‍👩‍👧‍👦</span>
          <span className="font-black text-sm tracking-tight text-white uppercase">Teu Futuro • Encarregados</span>
        </div>
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="p-2 bg-slate-800 rounded-lg text-white"
        >
          {sidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* SIDEBAR NAVIGATION */}
      <aside className={`w-full md:w-80 bg-slate-900 border-r border-slate-800 flex flex-col justify-between shrink-0 fixed md:sticky top-0 md:h-screen z-40 transition-transform duration-300 md:translate-x-0 ${sidebarOpen ? 'translate-x-0 h-[calc(100vh-61px)]' : '-translate-x-full md:translate-x-0'}`}>
        <div className="p-6 overflow-y-auto space-y-6">
          {/* Brand Logo */}
          <div className="hidden md:flex items-center gap-3 border-b border-slate-800 pb-5">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-500 flex items-center justify-center font-black text-white text-lg shadow-lg shadow-indigo-500/20">
              TF
            </div>
            <div>
              <h2 className="font-black text-sm text-white uppercase tracking-tight leading-none">Teu Futuro</h2>
              <span className="text-[9px] font-black text-indigo-400 tracking-wider uppercase">Portal de Encarregados</span>
            </div>
          </div>

          {/* Connected Children Mini Selector */}
          <div className="bg-slate-950/60 p-4 rounded-2xl border border-slate-800/80">
            <span className="text-[9px] font-black text-indigo-400 uppercase tracking-widest block mb-2">Educando Ativo</span>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white font-black flex items-center justify-center text-sm border border-indigo-400">
                {studentData.name.charAt(0)}
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-black text-xs text-white truncate">{studentData.name}</p>
                <p className="text-[9px] text-slate-400 truncate mt-0.5">{studentData.grade}</p>
              </div>
            </div>
          </div>

          {/* Nav Items */}
          <nav className="space-y-1">
            {[
              { id: 'dashboard', label: 'Painel Geral', icon: Activity },
              { id: 'meus_educandos', label: 'Meus Educandos', icon: Users, badge: linkedStudents.length },
              { id: 'perfil_educando', label: 'Ficha do Educando', icon: UserIcon },
              { id: 'notas_avaliacoes', label: 'Notas & Avaliações', icon: Award },
              { id: 'frequencia', label: 'Frequência Escolar', icon: Calendar },
              { id: 'calendario', label: 'Calendário & Horários', icon: Clock },
              { id: 'noticias_comunicados', label: 'Mural de Avisos', icon: Bell },
              { id: 'galeria', label: 'Galeria & Atividades', icon: Camera },
              { 
                id: 'pagamentos_online', 
                label: 'Pagamentos Online', 
                icon: CreditCard, 
                badge: grandTotalDueAllChildren > 0 ? '⚠️ Pendente' : undefined,
                badgeColor: 'bg-rose-500 text-white animate-pulse'
              },
              { id: 'historico_financeiro', label: 'Histórico Financeiro', icon: History },
              { id: 'comunicacao_escola', label: 'Contacto Escolar', icon: MessageSquare },
              { id: 'solicitacoes', label: 'Solicitações / Documentos', icon: FileCheck },
              { id: 'biblioteca_digital', label: 'Biblioteca Digital', icon: Library },
              { id: 'relatorios', label: 'Exportar Relatórios', icon: Download },
              { id: 'configuracoes', label: 'Definições Conta', icon: Settings }
            ].map(item => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id as GuardianSubTab);
                    setSidebarOpen(false);
                  }}
                  className={`w-full flex items-center justify-between p-3 rounded-xl text-left text-xs font-bold transition-all ${isActive ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/10' : 'text-slate-400 hover:bg-slate-800/50 hover:text-white'}`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                    <span>{item.label}</span>
                  </div>
                  {item.badge && (
                    <span className={`${item.badgeColor || 'bg-slate-800 text-slate-200'} font-extrabold text-[9px] px-2 py-0.5 rounded-full`}>
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Footer info */}
        <div className="p-6 border-t border-slate-800 bg-slate-950/40 text-center">
          <p className="text-[10px] text-slate-400 font-bold">Encarregado(a): {user.name}</p>
          <p className="text-[8px] text-slate-500 mt-1 uppercase tracking-wider">{schoolData?.name || 'Teu Futuro Hub'}</p>
        </div>
      </aside>

      {/* MAIN CONTENT AREA */}
      <main className="flex-1 p-6 md:p-10 space-y-8 overflow-y-auto max-w-7xl mx-auto w-full">

        {/* TOP STATUS BAR */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-slate-900/60 p-6 rounded-[2rem] border border-slate-800/80 shadow-xl">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 bg-indigo-500/10 text-indigo-400 rounded-full font-black text-[9px] uppercase tracking-wider">
                Sessão Segura Encarregado
              </span>
              <span className="px-2.5 py-0.5 bg-emerald-500/10 text-emerald-400 rounded-full font-black text-[9px] uppercase tracking-wider">
                Académico {config.academicYear}
              </span>
            </div>
            <h1 className="text-2xl md:text-3xl font-black text-white mt-1.5 tracking-tight">
              Olá, {user.name.split(' ')[0]} 👋
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">
              Portal de acompanhamento e tesouraria integrado. Tudo o que precisa para a educação de seu educando.
            </p>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <span className="text-[9px] font-black text-slate-500 block uppercase">Estado Financeiro</span>
              <span className={`text-xs font-black ${studentStats.totalDue > 0 ? 'text-amber-500 animate-pulse' : 'text-emerald-400'} flex items-center gap-1 mt-0.5 justify-end`}>
                ● {studentStats.totalDue > 0 ? 'Mensalidades em Falta' : 'Regularizado'}
              </span>
            </div>
            <div className="w-12 h-12 rounded-full bg-slate-800 border-2 border-slate-700 overflow-hidden flex items-center justify-center">
              {user.avatarUrl ? (
                <img src={user.avatarUrl} alt="Avatar" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              ) : (
                <UserIcon className="w-6 h-6 text-indigo-400" />
              )}
            </div>
          </div>
        </div>

        {/* DYNAMIC SECTION WORKSTAGE */}

        {/* 1. DASHBOARD SUMMARY */}
        {activeTab === 'dashboard' && (
          <div className="space-y-8 animate-fade-in">

            {/* AUTOMATIC TUITION NOTIFICATION BANNER / PANEL */}
            {allChildrenTuitionAlerts.length > 0 && (
              <div className="bg-gradient-to-r from-rose-950/90 via-slate-900 to-amber-950/90 border-2 border-rose-500/50 rounded-[2.5rem] p-6 md:p-8 shadow-2xl shadow-rose-950/40 space-y-6">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-rose-500/20 pb-5">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-2xl bg-rose-500/20 border border-rose-500/40 flex items-center justify-center text-rose-400 shrink-0 shadow-lg animate-bounce">
                      <AlertTriangle className="w-7 h-7" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="px-3 py-1 bg-rose-600 text-white rounded-full font-black text-[9px] uppercase tracking-wider shadow-sm animate-pulse">
                          🚨 Notificação Automática de Propinas
                        </span>
                        <span className="px-2.5 py-1 bg-amber-500/20 text-amber-300 rounded-full font-bold text-[9px] uppercase">
                          {allChildrenTuitionAlerts.length} Educando(s) com Propinas Pendentes
                        </span>
                      </div>
                      <h3 className="text-xl font-black text-white mt-1.5 tracking-tight">
                        Atenção: Existem Mensalidades de Propinas Pendentes ou Vencidas
                      </h3>
                      <p className="text-xs text-slate-300 mt-1 max-w-2xl">
                        O sistema automático da tesouraria detetou mensalidades não liquidadas. Por favor, efectue a regularização para manter o educando regularizado.
                      </p>
                    </div>
                  </div>

                  <div className="bg-slate-950/80 border border-rose-500/30 p-4 rounded-2xl text-right self-stretch md:self-auto flex flex-col justify-center shrink-0">
                    <span className="text-[9px] font-black uppercase text-slate-400 tracking-wider">Total em Falta</span>
                    <span className="text-2xl font-black text-rose-400 font-mono mt-0.5">
                      {grandTotalDueAllChildren.toLocaleString('pt-AO')} Kz
                    </span>
                  </div>
                </div>

                {/* ITEMIZED LIST PER CHILD */}
                <div className="grid md:grid-cols-2 gap-4">
                  {allChildrenTuitionAlerts.map((item, idx) => (
                    <div key={idx} className="bg-slate-950/90 border border-rose-500/30 p-5 rounded-2xl space-y-4 hover:border-rose-500/60 transition">
                      <div className="flex justify-between items-start gap-2">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-rose-500/20 text-rose-300 font-black flex items-center justify-center text-sm border border-rose-500/30">
                            {item.student.name.charAt(0)}
                          </div>
                          <div>
                            <h4 className="font-black text-sm text-white">{item.student.name}</h4>
                            <p className="text-[10px] text-slate-400 font-medium">{item.student.grade} • {item.student.course || 'Ensino Geral'}</p>
                          </div>
                        </div>
                        <span className="text-sm font-black font-mono text-rose-400 bg-rose-950 px-2.5 py-1 rounded-lg border border-rose-800">
                          {item.totalAmount.toLocaleString('pt-AO')} Kz
                        </span>
                      </div>

                      <div className="space-y-1.5">
                        <span className="text-[9px] font-black uppercase text-slate-400 tracking-wider block">Meses em Falta:</span>
                        <div className="flex flex-wrap gap-1.5">
                          {item.pendingTuitions.map((t: any, tIdx: number) => {
                            const isOverdue = t.status === 'Em atraso' || t.month === 'Maio' || t.month === 'Junho';
                            return (
                              <span
                                key={tIdx}
                                className={`px-2.5 py-1 rounded-lg text-[10px] font-bold flex items-center gap-1 ${
                                  isOverdue
                                    ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40 font-black'
                                    : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                                }`}
                              >
                                {isOverdue ? '⚠️' : '🕒'} {t.month} ({isOverdue ? 'VENCIDO' : 'PENDENTE'})
                              </span>
                            );
                          })}
                        </div>
                      </div>

                      <div className="pt-2 border-t border-slate-900 flex flex-wrap items-center justify-between gap-2 text-xs">
                        <button
                          onClick={() => {
                            setStudentData(item.student);
                            setActiveTab('pagamentos_online');
                          }}
                          className="flex-1 py-2.5 bg-gradient-to-r from-rose-600 to-indigo-600 hover:from-rose-500 hover:to-indigo-500 text-white rounded-xl text-[10px] font-black uppercase tracking-wider transition shadow-md flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          💳 Regularizar Agora
                        </button>
                        <button
                          onClick={() => downloadPaymentNoticePDF(item)}
                          className="px-3 py-2.5 bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white rounded-xl text-[10px] font-bold uppercase transition border border-slate-800 flex items-center gap-1 cursor-pointer"
                          title="Descarregar Aviso em PDF"
                        >
                          <Download className="w-3.5 h-3.5" /> Aviso PDF
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Embedded Real-time Alert Panel for Guardian */}
            <div className="bg-slate-900 border border-slate-800 rounded-[2.5rem] p-2 text-slate-900">
              <AlertNotificationsPanel
                user={user}
                studentData={studentData}
                embedded={true}
                onNavigateToTab={(tab) => setActiveTab(tab as GuardianSubTab)}
              />
            </div>
            {/* Quick Metrics Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-indigo-500/10 flex items-center justify-center text-xl text-indigo-400 shrink-0">🎓</div>
                <div>
                  <span className="text-[9px] font-black text-slate-500 uppercase block tracking-wider">Educandos</span>
                  <span className="text-lg font-black text-white block mt-0.5">{linkedStudents.length} Vinculados</span>
                </div>
              </div>
              <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center text-xl text-emerald-400 shrink-0">📈</div>
                <div>
                  <span className="text-[9px] font-black text-slate-500 uppercase block tracking-wider">Média Geral</span>
                  <span className="text-lg font-black text-white block mt-0.5">{studentStats.mediaGeral} / 20</span>
                </div>
              </div>
              <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-amber-500/10 flex items-center justify-center text-xl text-amber-400 shrink-0">📆</div>
                <div>
                  <span className="text-[9px] font-black text-slate-500 uppercase block tracking-wider">Presença</span>
                  <span className="text-lg font-black text-white block mt-0.5">{studentStats.presencePct} Frequência</span>
                </div>
              </div>
              <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-rose-500/10 flex items-center justify-center text-xl text-rose-400 shrink-0">💳</div>
                <div>
                  <span className="text-[9px] font-black text-slate-500 uppercase block tracking-wider">Em Aberto</span>
                  <span className="text-lg font-black text-rose-400 block mt-0.5">{formatMoney(studentStats.totalDue)}</span>
                </div>
              </div>
            </div>

            {/* Dashboard grid */}
            <div className="grid lg:grid-cols-12 gap-8">
              {/* Left 7 cols */}
              <div className="lg:col-span-8 space-y-6">

                {/* News & Announcements Feed Summary */}
                <div className="bg-slate-900 p-6 rounded-3xl border border-slate-800 space-y-4">
                  <div className="flex justify-between items-center pb-3 border-b border-slate-800">
                    <h3 className="font-black text-sm uppercase tracking-wider text-white flex items-center gap-2">
                      <Bell className="w-4 h-4 text-indigo-400" /> Mural Geral da Direção & CEO
                    </h3>
                    <button onClick={() => setActiveTab('noticias_comunicados')} className="text-xs text-indigo-400 hover:underline flex items-center gap-1 font-bold">
                      Ver todos <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="space-y-3">
                    {messages
                      .filter(m => m.type === 'announcement' || m.type === 'event')
                      .filter(m => !readAnnouncementIds.includes(m.id) && !m.read)
                      .slice(0, 3)
                      .map((msg, idx) => (
                        <div key={idx} className="p-4 bg-slate-950/60 rounded-2xl border border-slate-800/60 space-y-2 hover:border-slate-700 transition duration-200 flex justify-between items-start gap-3">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="px-2 py-0.5 bg-indigo-900/40 text-indigo-300 font-extrabold text-[8px] rounded-md uppercase tracking-wider">
                                {msg.senderName}
                              </span>
                              <span className="text-[9px] text-slate-500">{new Date(msg.date).toLocaleDateString()}</span>
                            </div>
                            <p className="text-xs text-slate-300 font-medium leading-relaxed">{msg.content}</p>
                          </div>
                          <button
                            onClick={() => handleMarkAnnouncementRead(msg.id)}
                            className="px-2.5 py-1 bg-slate-800 hover:bg-emerald-900/60 text-slate-300 hover:text-emerald-300 rounded-lg text-[10px] font-bold transition shrink-0 cursor-pointer flex items-center gap-1"
                            title="Marcar como visto"
                          >
                            ✓ Visto
                          </button>
                        </div>
                      ))}
                    {messages.filter(m => (m.type === 'announcement' || m.type === 'event') && !readAnnouncementIds.includes(m.id) && !m.read).length === 0 && (
                      <div className="p-4 bg-slate-950/40 rounded-2xl border border-slate-800/40 text-center space-y-1">
                        <p className="text-xs text-slate-400 font-bold">🎉 Todos os comunicados estão em dia!</p>
                        <p className="text-[10px] text-slate-500">Não há comunicados não lidos nesta sessão.</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Upcoming Evaluations & Grades */}
                <div className="bg-slate-900 p-6 rounded-3xl border border-slate-800 space-y-4">
                  <div className="flex justify-between items-center pb-3 border-b border-slate-800">
                    <h3 className="font-black text-sm uppercase tracking-wider text-white flex items-center gap-2">
                      <Award className="w-4 h-4 text-emerald-400" /> Últimas Notas Publicadas
                    </h3>
                    <button onClick={() => setActiveTab('notas_avaliacoes')} className="text-xs text-emerald-400 hover:underline flex items-center gap-1 font-bold">
                      Ver Boletim <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="grid md:grid-cols-3 gap-4">
                    {activeStudentGrades.slice(0, 3).map((g, idx) => (
                      <div key={idx} className="bg-slate-950 p-4 rounded-2xl border border-slate-800 text-center">
                        <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest block truncate">{g.subjectName}</span>
                        <span className="text-3xl font-black text-white mt-1.5 block font-mono">{g.media}</span>
                        <span className={`text-[8px] font-black uppercase tracking-wider block mt-2 px-2 py-0.5 rounded-full ${g.media >= 10 ? 'bg-emerald-500/15 text-emerald-400' : 'bg-rose-500/15 text-rose-400'}`}>
                          {g.situacao}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

              </div>

              {/* Right 4 cols */}
              <div className="lg:col-span-4 space-y-6">

                {/* Next Events & Meetings */}
                <div className="bg-slate-900 p-6 rounded-3xl border border-slate-800 space-y-4">
                  <h3 className="font-black text-sm uppercase tracking-wider text-white flex items-center gap-2 pb-3 border-b border-slate-800">
                    <Calendar className="w-4 h-4 text-amber-400" /> Próximos Eventos
                  </h3>
                  <div className="space-y-3.5">
                    {[
                      { title: 'Reunião Geral de Encarregados', date: '25 Julho 2026', type: 'Reunião' },
                      { title: 'Início dos Exames do 3º Trimestre', date: '03 Agosto 2026', type: 'Provas' },
                      { title: 'Feira Cultural Teu Futuro', date: '18 Agosto 2026', type: 'Evento' }
                    ].map((evt, idx) => (
                      <div key={idx} className="flex gap-3 text-xs">
                        <div className="text-center bg-slate-950 px-2 py-1 rounded-xl border border-slate-800 text-slate-400 select-none">
                          <span className="text-[8px] font-black block uppercase tracking-wider text-amber-500">{evt.type}</span>
                          <span className="font-black font-mono">2026</span>
                        </div>
                        <div>
                          <p className="font-black text-white leading-tight">{evt.title}</p>
                          <p className="text-[9px] text-slate-400 mt-1">{evt.date}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Quick actions for payment */}
                <div className="bg-gradient-to-br from-slate-900 to-slate-950 p-6 rounded-3xl border border-indigo-500/30 shadow-indigo-500/5 space-y-4">
                  <h4 className="font-black text-sm text-indigo-400 uppercase tracking-wider">Tesouraria Integrada</h4>
                  <p className="text-xs text-slate-300 leading-normal">
                    Pague mensalidades, matrículas e emita recibos autenticados na hora.
                  </p>
                  {studentStats.totalDue > 0 ? (
                    <div className="space-y-2">
                      <p className="text-xs text-slate-400 font-medium">Em aberto:</p>
                      <p className="text-2xl font-black text-white font-mono">{formatMoney(studentStats.totalDue)}</p>
                      <button
                        onClick={() => setActiveTab('pagamentos_online')}
                        className="w-full mt-3 py-3 bg-gradient-to-r from-indigo-600 to-violet-500 hover:from-indigo-500 hover:to-violet-400 text-white rounded-xl text-xs font-black uppercase tracking-wider transition-all shadow-md cursor-pointer"
                      >
                        Pagar Online Agora 💳
                      </button>
                    </div>
                  ) : (
                    <div className="bg-emerald-500/10 border border-emerald-500/30 p-3 rounded-xl text-center text-xs font-bold text-emerald-400">
                      ✅ Tudo Regularizado!
                    </div>
                  )}
                </div>

              </div>
            </div>
          </div>
        )}

        {/* 2. MEUS EDUCANDOS */}
        {activeTab === 'meus_educandos' && (
          <div className="bg-slate-900 p-8 rounded-3xl border border-slate-800 space-y-6 animate-fade-in">
            <div className="border-b border-slate-800 pb-4">
              <h2 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
                <Users className="w-6 h-6 text-indigo-400" /> Meus Educandos Vinculados
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                Caso possua mais do que um filho matriculado na instituição, selecione a ficha de trabalho de cada um.
              </p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {linkedStudents.map((child, idx) => {
                const isActive = studentData.id === child.id;
                return (
                  <div key={idx} className={`bg-slate-950 p-6 rounded-2xl border transition duration-300 relative ${isActive ? 'border-indigo-500 shadow-lg shadow-indigo-500/5' : 'border-slate-800 hover:border-slate-700'}`}>
                    {isActive && (
                      <span className="absolute top-4 right-4 bg-indigo-500 text-white text-[8px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider select-none animate-pulse">
                        Selecionado
                      </span>
                    )}
                    <div className="flex items-center gap-4">
                      <div className="w-16 h-16 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center font-black text-2xl text-indigo-400 uppercase shadow-md select-none">
                        {child.name.charAt(0)}
                      </div>
                      <div className="min-w-0 flex-1 text-left">
                        <h4 className="font-black text-sm text-white truncate">{child.name}</h4>
                        <p className="text-[10px] text-slate-400 truncate mt-1">{child.grade}</p>
                        <p className="text-[10px] text-slate-400 truncate mt-0.5">{child.course || 'Ensino Geral'}</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 mt-6 pt-6 border-t border-slate-900 text-xs">
                      <div>
                        <span className="text-[9px] text-slate-500 block uppercase font-bold">Matrícula</span>
                        <span className="font-bold text-white block truncate">{child.cardId || child.processNumber || `TF-${child.id}`}</span>
                      </div>
                      <div>
                        <span className="text-[9px] text-slate-500 block uppercase font-bold">Estado Académico</span>
                        <span className="font-bold text-emerald-400 block truncate">● Ativo</span>
                      </div>
                    </div>

                    <div className="mt-6">
                      <button
                        onClick={() => handleSelectStudent(child)}
                        className={`w-full py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition ${isActive ? 'bg-slate-800 text-slate-400 cursor-default' : 'bg-indigo-600 hover:bg-indigo-500 text-white cursor-pointer'}`}
                        disabled={isActive}
                      >
                        {isActive ? 'Ficha Operacional Ativa' : 'Ver Perfil Completo 📋'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* 3. PERFIL DO EDUCANDO */}
        {activeTab === 'perfil_educando' && (
          <div className="bg-slate-900 p-8 rounded-3xl border border-slate-800 space-y-8 animate-fade-in">
            <div className="border-b border-slate-800 pb-4">
              <h2 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
                <UserIcon className="w-6 h-6 text-indigo-400" /> Ficha de Matrícula do Educando
              </h2>
              <p className="text-xs text-slate-400 mt-1">Informações pessoais e académicas arquivadas na secretaria da escola.</p>
            </div>

            <div className="grid md:grid-cols-2 gap-8 text-left">
              {/* DADOS PESSOAIS */}
              <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800 space-y-4">
                <h3 className="font-black text-xs text-indigo-400 uppercase tracking-widest pb-2 border-b border-slate-900">
                  Dados Pessoais do Aluno
                </h3>
                <div className="space-y-4">
                  <div className="flex justify-between text-xs py-1 border-b border-slate-900">
                    <span className="text-slate-500 font-bold">Nome Completo</span>
                    <span className="font-bold text-white">{studentData.name}</span>
                  </div>
                  <div className="flex justify-between text-xs py-1 border-b border-slate-900">
                    <span className="text-slate-500 font-bold">Gênero</span>
                    <span className="font-bold text-white">{studentData.gender || 'Masculino'}</span>
                  </div>
                  <div className="flex justify-between text-xs py-1 border-b border-slate-900">
                    <span className="text-slate-500 font-bold">Data de Nascimento</span>
                    <span className="font-bold text-white">{studentData.birthDate || '15/05/2010'}</span>
                  </div>
                  <div className="flex justify-between text-xs py-1 border-b border-slate-900">
                    <span className="text-slate-500 font-bold">Número de Matrícula</span>
                    <span className="font-bold text-indigo-400 font-mono">{studentData.cardId || `TF-${studentData.id}`}</span>
                  </div>
                  <div className="flex justify-between text-xs py-1 border-b border-slate-900">
                    <span className="text-slate-500 font-bold">Bilhete de Identidade (BI)</span>
                    <span className="font-bold text-white">{studentData.biNumber || 'AO00928374LA091'}</span>
                  </div>
                </div>
              </div>

              {/* DADOS ACADÉMICOS */}
              <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800 space-y-4">
                <h3 className="font-black text-xs text-indigo-400 uppercase tracking-widest pb-2 border-b border-slate-900">
                  Dados Académicos & Turma
                </h3>
                <div className="space-y-4">
                  <div className="flex justify-between text-xs py-1 border-b border-slate-900">
                    <span className="text-slate-500 font-bold">Instituição</span>
                    <span className="font-bold text-white">{schoolData?.name || 'Escola Secundária Teu Futuro'}</span>
                  </div>
                  <div className="flex justify-between text-xs py-1 border-b border-slate-900">
                    <span className="text-slate-500 font-bold">Classe / Nível</span>
                    <span className="font-bold text-white">{studentData.grade} • {studentData.level}</span>
                  </div>
                  <div className="flex justify-between text-xs py-1 border-b border-slate-900">
                    <span className="text-slate-500 font-bold">Curso</span>
                    <span className="font-bold text-white">{studentData.course || 'Ensino Geral'}</span>
                  </div>
                  <div className="flex justify-between text-xs py-1 border-b border-slate-900">
                    <span className="text-slate-500 font-bold">Diretor de Turma</span>
                    <span className="font-bold text-white">Prof. Mateus Antunes</span>
                  </div>
                  <div className="flex justify-between text-xs py-1 border-b border-slate-900">
                    <span className="text-slate-500 font-bold">Coordenador Pedagógico</span>
                    <span className="font-bold text-white">Dra. Clara Ferreira</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 4. NOTAS E AVALIAÇÕES */}
        {activeTab === 'notas_avaliacoes' && (
          <div className="bg-slate-900 p-8 rounded-3xl border border-slate-800 space-y-6 animate-fade-in text-left">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-800 pb-4">
              <div>
                <h2 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
                  <Award className="w-6 h-6 text-indigo-400" /> Boletim Digital de Notas
                </h2>
                <p className="text-xs text-slate-400 mt-1">Consulte as avaliações trimestrais em tempo real lançadas pelos docentes.</p>
              </div>

              {/* Trimestre Pills */}
              <div className="flex gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800 font-bold">
                {[1, 2, 3].map(t => (
                  <button
                    key={t}
                    onClick={() => setSelectedTerm(t)}
                    className={`px-4 py-2 rounded-lg text-xs font-black transition-all ${selectedTerm === t ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-white'}`}
                  >
                    {t}º Trimestre
                  </button>
                ))}
              </div>
            </div>

            {/* Grades Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 uppercase tracking-wider font-extrabold text-[10px]">
                    <th className="py-3 px-4">Disciplina</th>
                    <th className="py-3 px-4 text-center">Avaliação Contínua (AC)</th>
                    <th className="py-3 px-4 text-center">Trabalho (MAC)</th>
                    <th className="py-3 px-4 text-center">Teste (NPP)</th>
                    <th className="py-3 px-4 text-center">Prova (NPT)</th>
                    <th className="py-3 px-4 text-center">Média Trimestre</th>
                    <th className="py-3 px-4 text-right">Situação</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {activeStudentGrades.map((g, idx) => (
                    <tr key={idx} className="hover:bg-slate-950/40 font-medium">
                      <td className="py-3.5 px-4 font-black text-white">{g.subjectName}</td>
                      <td className="py-3.5 px-4 text-center font-mono text-slate-300">{g.ac}</td>
                      <td className="py-3.5 px-4 text-center font-mono text-slate-300">{g.trabalho}</td>
                      <td className="py-3.5 px-4 text-center font-mono text-slate-300">{g.teste}</td>
                      <td className="py-3.5 px-4 text-center font-mono text-slate-300">{g.prova}</td>
                      <td className="py-3.5 px-4 text-center font-black font-mono text-indigo-400">{g.media}</td>
                      <td className="py-3.5 px-4 text-right">
                        <span className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider ${g.media >= 10 ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'}`}>
                          {g.media >= 10 ? 'Aprovado' : 'Recuperação'}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {activeStudentGrades.length === 0 && (
                    <tr>
                      <td colSpan={7} className="py-10 text-center text-slate-500 italic">Nenhuma nota lançada para este trimestre ainda.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Bottom average indicator */}
            <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mt-6">
              <div>
                <span className="text-[10px] font-black text-slate-500 uppercase block">Situação Global do Trimestre</span>
                <span className={`text-xl font-black ${currentTermOverallSituation === 'Aprovado' ? 'text-emerald-400' : 'text-amber-500 animate-pulse'} mt-1 block`}>
                  ● {currentTermOverallSituation}
                </span>
              </div>
              <div className="flex gap-6">
                <div className="text-right">
                  <span className="text-[10px] font-black text-slate-500 uppercase block">Disciplinas</span>
                  <span className="text-xl font-black text-white mt-1 block font-mono">{activeStudentGrades.length}</span>
                </div>
                <div className="text-right">
                  <span className="text-[10px] font-black text-slate-500 uppercase block">Média do Trimestre</span>
                  <span className="text-xl font-black text-indigo-400 mt-1 block font-mono">{studentStats.mediaGeral}</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 5. FREQUÊNCIA ESCOLAR */}
        {activeTab === 'frequencia' && (
          <div className="bg-slate-900 p-8 rounded-3xl border border-slate-800 space-y-6 animate-fade-in text-left">
            <div className="border-b border-slate-800 pb-4 flex justify-between items-center">
              <div>
                <h2 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
                  <Calendar className="w-6 h-6 text-indigo-400" /> Rendimento de Assiduidade
                </h2>
                <p className="text-xs text-slate-400 mt-1">Presenças, faltas justificadas/injustificadas e atrasos escolares.</p>
              </div>
              <button
                onClick={() => {
                  setRequestDocType('Justificação de Faltas');
                  setActiveTab('solicitacoes');
                }}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-black uppercase tracking-wider transition cursor-pointer"
              >
                Justificar Falta 📑
              </button>
            </div>

            {/* Attendance metrics */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 text-center">
                <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest block">Total de Aulas</span>
                <span className="text-2xl font-black text-white block mt-1.5 font-mono">
                  {attendance.filter(a => a.studentId === studentData.id).length}
                </span>
              </div>
              <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 text-center">
                <span className="text-[9px] font-black text-emerald-500 uppercase tracking-widest block">Presenças</span>
                <span className="text-2xl font-black text-emerald-400 block mt-1.5 font-mono">
                  {attendance.filter(a => a.studentId === studentData.id && a.status === 'present').length}
                </span>
              </div>
              <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 text-center">
                <span className="text-[9px] font-black text-rose-500 uppercase tracking-widest block">Faltas</span>
                <span className="text-2xl font-black text-rose-400 block mt-1.5 font-mono">
                  {attendance.filter(a => a.studentId === studentData.id && a.status === 'absent').length}
                </span>
              </div>
              <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 text-center">
                <span className="text-[9px] font-black text-amber-500 uppercase tracking-widest block">Atrasos</span>
                <span className="text-2xl font-black text-amber-400 block mt-1.5 font-mono">
                  {attendance.filter(a => a.studentId === studentData.id && a.status === 'late').length}
                </span>
              </div>
              <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 text-center col-span-2 md:col-span-1">
                <span className="text-[9px] font-black text-indigo-400 uppercase tracking-widest block">Taxa Presença</span>
                <span className="text-2xl font-black text-indigo-300 block mt-1.5 font-mono">
                  {studentStats.presencePct}
                </span>
              </div>
            </div>

            {/* Attendance list log */}
            <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800 space-y-4">
              <h3 className="font-black text-xs text-indigo-400 uppercase tracking-wider">Histórico de Ausências & Atrasos</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-500 font-black uppercase text-[9px] tracking-wider">
                      <th className="py-3 px-2">Data da Aula</th>
                      <th className="py-3 px-2">Estado</th>
                      <th className="py-3 px-2 text-right">Ação / Justificação</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-900">
                    {attendance
                      .filter(a => a.studentId === studentData.id && a.status !== 'present')
                      .map((att, idx) => (
                        <tr key={idx} className="hover:bg-slate-900/40">
                          <td className="py-3 px-2 font-black text-white">{new Date(att.date).toLocaleDateString()}</td>
                          <td className="py-3 px-2 font-black font-mono uppercase tracking-wider">
                            <span className={`px-2 py-0.5 rounded text-[8px] ${att.status === 'absent' ? 'bg-rose-500/10 text-rose-400' : 'bg-amber-500/10 text-amber-400'}`}>
                              {att.status === 'absent' ? 'Falta' : 'Atraso'}
                            </span>
                          </td>
                          <td className="py-3 px-2 text-right">
                            <button
                              onClick={() => {
                                setRequestDocType('Justificação de Faltas');
                                setRequestJustificationDate(att.date);
                                setRequestNotes(`Justificar falta do dia ${att.date}`);
                                setActiveTab('solicitacoes');
                              }}
                              className="text-indigo-400 hover:underline font-bold text-xs"
                            >
                              Justificar Falta 📋
                            </button>
                          </td>
                        </tr>
                      ))}
                    {attendance.filter(a => a.studentId === studentData.id && a.status !== 'present').length === 0 && (
                      <tr>
                        <td colSpan={3} className="py-6 text-center text-slate-500 italic">Excelente! O educando possui 100% de assiduidade.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* 6. CALENDÁRIO ESCOLAR */}
        {activeTab === 'calendario' && (
          <div className="bg-slate-900 p-8 rounded-3xl border border-slate-800 space-y-6 animate-fade-in text-left">
            <div className="border-b border-slate-800 pb-4">
              <h2 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
                <Clock className="w-6 h-6 text-indigo-400" /> Calendário & Horário das Aulas
              </h2>
              <p className="text-xs text-slate-400 mt-1">Horário letivo semanal do aluno e planeamento de eventos cruciais.</p>
            </div>

            {/* Weekly Schedule Grid */}
            <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800 space-y-4">
              <h3 className="font-black text-xs text-indigo-400 uppercase tracking-widest">Grade de Aulas (Segunda a Sexta)</h3>
              <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                {[
                  { day: 'Segunda-Feira', classes: ['Matemática', 'Português', 'Química', 'Física'] },
                  { day: 'Terça-Feira', classes: ['História', 'Geografia', 'Matemática', 'Biologia'] },
                  { day: 'Quarta-Feira', classes: ['Português', 'Física', 'Química', 'Educação Física'] },
                  { day: 'Quinta-Feira', classes: ['Biologia', 'Matemática', 'Geografia', 'Português'] },
                  { day: 'Sexta-Feira', classes: ['Química', 'História', 'Educação Física', 'Apoio'] }
                ].map((d, dIdx) => (
                  <div key={dIdx} className="bg-slate-900 p-4 rounded-xl border border-slate-800/60 text-left">
                    <span className="font-black text-xs text-indigo-300 block pb-2 border-b border-slate-800 mb-2">{d.day}</span>
                    <div className="space-y-1.5">
                      {d.classes.map((cls, cIdx) => (
                        <div key={cIdx} className="bg-slate-950 p-2 rounded-lg border border-slate-800/80">
                          <span className="text-[8px] text-slate-500 font-black block font-mono">{cIdx + 1}º Tempos</span>
                          <span className="font-black text-[11px] text-white block leading-tight truncate mt-0.5">{cls}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 7. NOTÍCIAS E COMUNICADOS */}
        {activeTab === 'noticias_comunicados' && (
          <div className="bg-slate-900 p-8 rounded-3xl border border-slate-800 space-y-6 animate-fade-in text-left">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-800 pb-4">
              <div>
                <h2 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
                  <Bell className="w-6 h-6 text-indigo-400" /> Mural de Notícias & Comunicados
                </h2>
                <p className="text-xs text-slate-400 mt-1">Destaques escolares, comunicados da direção pedagógica e publicações do CEO.</p>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <div className="bg-slate-950 p-1 rounded-xl border border-slate-800 flex items-center text-xs">
                  <button
                    onClick={() => setAnnouncementFilter('unread')}
                    className={`px-3 py-1.5 rounded-lg font-extrabold transition cursor-pointer ${
                      announcementFilter === 'unread' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    Não Lidos ({messages.filter(m => (m.type === 'announcement' || m.type === 'event') && !readAnnouncementIds.includes(m.id) && !m.read).length})
                  </button>
                  <button
                    onClick={() => setAnnouncementFilter('all')}
                    className={`px-3 py-1.5 rounded-lg font-extrabold transition cursor-pointer ${
                      announcementFilter === 'all' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    Todos ({messages.filter(m => m.type === 'announcement' || m.type === 'event').length})
                  </button>
                </div>

                <button
                  onClick={handleMarkAllAnnouncementsRead}
                  className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-emerald-400 hover:text-emerald-300 rounded-xl text-xs font-black transition cursor-pointer flex items-center gap-1.5"
                >
                  ✓ Marcar Todos como Lidos
                </button>
              </div>
            </div>

            <div className="space-y-4">
              {/* CEO Verified Message */}
              <div className="p-6 bg-indigo-950/20 border-2 border-indigo-500/20 rounded-2xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full -mr-16 -mt-16"></div>
                <div className="flex justify-between items-center pb-2 border-b border-indigo-900/40 mb-3 text-xs">
                  <span className="font-black text-indigo-400 uppercase tracking-widest flex items-center gap-1">
                    👑 CEO PLATAFORMA • Moisés Panda Floriano
                  </span>
                  <span className="text-[9px] text-slate-500 font-mono">14 Julho 2026</span>
                </div>
                <h4 className="font-black text-sm text-white mb-1.5">Lançamento de Funcionalidades para Pais 🚀</h4>
                <p className="text-xs text-slate-300 leading-relaxed font-medium">
                  Estimados encarregados, o módulo de acompanhamento foi atualizado com pagamentos integrados via Multicaixa Express, pedidos de documentos digitais instantâneos e boletins exportáveis em PDF de alta resolução. Obrigado por confiar na Panda Goods!
                </p>
              </div>

              {/* School Announcements */}
              {messages
                .filter(m => m.type === 'announcement' || m.type === 'event')
                .filter(m => announcementFilter === 'all' || (!readAnnouncementIds.includes(m.id) && !m.read))
                .map((msg, idx) => {
                  const isRead = readAnnouncementIds.includes(msg.id) || msg.read;
                  return (
                    <div
                      key={idx}
                      className={`p-6 rounded-2xl border transition ${
                        isRead ? 'bg-slate-950/30 border-slate-800/50 opacity-75' : 'bg-slate-950/80 border-indigo-500/40 shadow-lg'
                      }`}
                    >
                      <div className="flex justify-between items-center pb-2 border-b border-slate-900/60 mb-3 text-xs">
                        <div className="flex items-center gap-2">
                          <span className="font-black text-indigo-300 uppercase tracking-widest">
                            🏫 {msg.senderName || 'DIREÇÃO DA ESCOLA'}
                          </span>
                          {isRead ? (
                            <span className="px-2 py-0.5 bg-slate-800 text-slate-400 text-[9px] font-bold rounded-md">
                              ✓ Lido
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[9px] font-black rounded-md animate-pulse">
                              📢 Novo
                            </span>
                          )}
                        </div>
                        <span className="text-[9px] text-slate-500 font-mono">{new Date(msg.date).toLocaleDateString()}</span>
                      </div>
                      <p className="text-xs text-slate-300 font-medium leading-relaxed">{msg.content}</p>
                      
                      {!isRead && (
                        <div className="mt-4 pt-3 border-t border-slate-900 flex justify-end">
                          <button
                            onClick={() => handleMarkAnnouncementRead(msg.id)}
                            className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-black transition cursor-pointer flex items-center gap-1"
                          >
                            ✓ Marcar como Lido
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}

              {messages.filter(m => m.type === 'announcement' || m.type === 'event').filter(m => announcementFilter === 'all' || (!readAnnouncementIds.includes(m.id) && !m.read)).length === 0 && (
                <div className="p-12 text-center text-slate-400 space-y-2 bg-slate-950/40 rounded-2xl border border-slate-800">
                  <div className="text-4xl">🎉</div>
                  <p className="text-sm font-bold text-white">Nenhum comunicado pendente de leitura!</p>
                  <p className="text-xs text-slate-500">
                    {announcementFilter === 'unread' ? 'Você já leu todas as notificações recentes.' : 'Nenhum comunicado publicado pela direção.'}
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* 7.1 GALERIA DE EVENTOS E ATIVIDADES EXTRACURRICULARES */}
        {activeTab === 'galeria' && (
          <SchoolGalleryConsole
            schoolId={user?.schoolId || 'demo'}
            schoolName="Escola"
            canManage={false}
          />
        )}

        {/* 8. PAGAMENTOS ONLINE */}
        {activeTab === 'pagamentos_online' && (
          <div className="bg-slate-900 p-8 rounded-3xl border border-slate-800 space-y-6 animate-fade-in text-left">
            <div className="border-b border-slate-800 pb-4">
              <h2 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
                <CreditCard className="w-6 h-6 text-indigo-400" /> Pagamentos Online & Propinas
              </h2>
              <p className="text-xs text-slate-400 mt-1">Selecione as faturas pendentes de seu educando e efetue a liquidação instantânea.</p>
            </div>

            {pendingFeesList.length === 0 ? (
              <div className="p-10 text-center bg-slate-950 rounded-2xl border border-slate-800">
                <p className="text-sm font-black text-emerald-400">✅ Fantástico! Nenhuma fatura pendente para este educando.</p>
              </div>
            ) : (
              <div className="grid lg:grid-cols-12 gap-8">
                {/* Checkbox list - 7 cols */}
                <div className="lg:col-span-7 space-y-4">
                  <h3 className="font-black text-xs text-slate-400 uppercase tracking-widest">Selecione faturas para pagar</h3>
                  <div className="space-y-3">
                    {pendingFeesList.map((fee, idx) => {
                      const isChecked = selectedPayments.includes(fee.id);
                      return (
                        <div
                          key={idx}
                          onClick={() => {
                            if (isChecked) {
                              setSelectedPayments(selectedPayments.filter(id => id !== fee.id));
                            } else {
                              setSelectedPayments([...selectedPayments, fee.id]);
                            }
                          }}
                          className={`p-4 rounded-xl border flex items-center justify-between cursor-pointer transition ${isChecked ? 'bg-indigo-950/20 border-indigo-500' : 'bg-slate-950 border-slate-800 hover:border-slate-700'}`}
                        >
                          <div className="flex items-center gap-3">
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => {}} // handled by div onClick
                              className="w-4 h-4 text-indigo-600 rounded border-slate-800 focus:ring-0 cursor-pointer"
                            />
                            <div>
                              <span className="text-[8px] bg-slate-800 text-slate-300 font-extrabold uppercase px-2 py-0.5 rounded-full block w-max select-none">
                                {fee.type}
                              </span>
                              <span className="font-black text-xs text-white block mt-1">{fee.name}</span>
                            </div>
                          </div>
                          <span className="font-black font-mono text-white text-xs">{formatMoney(fee.amount)}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Checkout form - 5 cols */}
                <div className="lg:col-span-5 bg-slate-950 p-6 rounded-2xl border border-slate-800 h-max space-y-5">
                  <h3 className="font-black text-xs text-indigo-400 uppercase tracking-widest pb-2 border-b border-slate-900">
                    Resumo do Pagamento
                  </h3>

                  <div className="space-y-3 text-xs">
                    <div className="flex justify-between font-bold text-slate-400">
                      <span>Itens Selecionados:</span>
                      <span className="font-mono text-white">{selectedPayments.length}</span>
                    </div>
                    <div className="flex justify-between text-sm font-black text-white pt-2 border-t border-slate-900">
                      <span>Total Geral:</span>
                      <span className="font-mono text-indigo-400 text-lg">{formatMoney(selectedPaymentsTotal)}</span>
                    </div>
                  </div>

                  <div className="space-y-4 pt-2">
                    <div>
                      <label className="text-[9px] font-black text-slate-500 uppercase block mb-1.5">Método de Pagamento</label>
                      <select
                        value={paymentMethod}
                        onChange={e => setPaymentMethod(e.target.value)}
                        className="w-full p-3 bg-slate-900 border border-slate-800 rounded-xl outline-none font-bold text-xs text-white"
                      >
                        <option value="Multicaixa Express">Multicaixa Express</option>
                        <option value="Transferência Bancária">Transferência Bancária</option>
                        <option value="Referência Bancária">Referência Bancária</option>
                        <option value="Cartão de Crédito/Débito">Cartão de Crédito/Débito</option>
                        <option value="PayPal">PayPal</option>
                        <option value="AirTM">AirTM</option>
                      </select>
                    </div>

                    {paymentMethod === 'Multicaixa Express' && (
                      <div>
                        <label className="text-[9px] font-black text-slate-500 uppercase block mb-1.5">Número de Telemóvel Express</label>
                        <input
                          type="tel"
                          value={paymentPhone}
                          onChange={e => setPaymentPhone(e.target.value)}
                          placeholder="9XXXXXXXX"
                          className="w-full p-3 bg-slate-900 border border-slate-800 rounded-xl outline-none font-black text-xs text-white font-mono"
                        />
                        <p className="text-[8px] text-slate-500 mt-1">⚠️ Irá receber uma notificação de débito no seu telemóvel.</p>
                      </div>
                    )}

                    {paymentMethod === 'Transferência Bancária' && (
                      <div className="p-3 bg-slate-900 border border-slate-800 rounded-xl text-[10px] space-y-1">
                        <span className="font-black text-indigo-400 block uppercase">IBAN de Destino Escolar</span>
                        <p className="font-mono font-bold text-white select-all bg-slate-950 p-2 rounded border border-slate-800 break-all">
                          {bankConfig.iban}
                        </p>
                        <span className="text-[8px] text-slate-500 block pt-1">Transfira o valor e carregue o ficheiro do comprovativo de pagamento abaixo.</span>
                        <div className="pt-2">
                          <label className="w-full py-2 bg-slate-800 hover:bg-slate-700 rounded-lg text-[9px] font-black text-white transition block text-center cursor-pointer uppercase">
                            Selecionar Comprovativo (PDF/Imagem) 📁
                            <input
                              type="file"
                              className="hidden"
                              onChange={e => setPaymentReceiptFile(e.target.files ? e.target.files[0] : null)}
                            />
                          </label>
                          {paymentReceiptFile && (
                            <p className="text-[8px] text-indigo-400 font-bold mt-1 block text-center">✓ {paymentReceiptFile.name}</p>
                          )}
                        </div>
                      </div>
                    )}

                    <button
                      onClick={handleProcessPayment}
                      disabled={isProcessingPayment || selectedPayments.length === 0}
                      className={`w-full py-4 text-center rounded-xl text-xs font-black uppercase tracking-widest transition-all shadow-md flex items-center justify-center gap-2 ${isProcessingPayment ? 'bg-slate-800 text-slate-500' : selectedPayments.length === 0 ? 'bg-slate-900 text-slate-600' : 'bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white cursor-pointer'}`}
                    >
                      {isProcessingPayment ? (
                        <>
                          <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                          Processando...
                        </>
                      ) : (
                        `Confirmar Pagamento (${formatMoney(selectedPaymentsTotal)})`
                      )}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* 9. HISTÓRICO FINANCEIRO */}
        {activeTab === 'historico_financeiro' && (
          <div className="bg-slate-900 p-8 rounded-3xl border border-slate-800 space-y-6 animate-fade-in text-left">
            <div className="border-b border-slate-800 pb-4">
              <h2 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
                <History className="w-6 h-6 text-indigo-400" /> Histórico Financeiro & Recibos
              </h2>
              <p className="text-xs text-slate-400 mt-1">Consulte todos os pagamentos validados pela escola e descarregue comprovativos oficiais.</p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 font-black uppercase text-[9px] tracking-wider">
                    <th className="py-3 px-4">Data de Emissão</th>
                    <th className="py-3 px-4">Serviço Pago</th>
                    <th className="py-3 px-4 text-center">Valor Liquidado</th>
                    <th className="py-3 px-4 text-center">Método</th>
                    <th className="py-3 px-4 text-center">Recibo Nº</th>
                    <th className="py-3 px-4 text-right">Ação</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {receipts
                    .filter(r => r.studentId === studentData.id)
                    .map((rec, idx) => (
                      <tr key={idx} className="hover:bg-slate-950/40">
                        <td className="py-3.5 px-4 font-mono font-bold text-slate-400">
                          {new Date(rec.date).toLocaleDateString()}
                        </td>
                        <td className="py-3.5 px-4 font-black text-white max-w-xs truncate">{rec.items}</td>
                        <td className="py-3.5 px-4 text-center font-black font-mono text-emerald-400">{formatMoney(rec.amount)}</td>
                        <td className="py-3.5 px-4 text-center text-slate-300">{rec.paymentMethod}</td>
                        <td className="py-3.5 px-4 text-center font-bold text-slate-400 font-mono">{rec.number}</td>
                        <td className="py-3.5 px-4 text-right flex justify-end gap-2">
                          <button
                            onClick={() => setPaidReceiptToShow(rec)}
                            className="p-1.5 bg-slate-800 hover:bg-slate-700 text-white rounded-lg flex items-center gap-1 font-bold text-[10px] uppercase transition cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5 text-indigo-400" /> Ver
                          </button>
                          <button
                            onClick={() => downloadReceiptPDF(rec)}
                            className="p-1.5 bg-indigo-900/40 hover:bg-indigo-900/60 text-white rounded-lg flex items-center gap-1 font-bold text-[10px] uppercase transition cursor-pointer"
                          >
                            <Download className="w-3.5 h-3.5 text-white" /> PDF
                          </button>
                        </td>
                      </tr>
                    ))}
                  {receipts.filter(r => r.studentId === studentData.id).length === 0 && (
                    <tr>
                      <td colSpan={6} className="py-10 text-center text-slate-500 italic">Nenhum recibo de pagamento emitido ainda.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 10. COMUNICAÇÃO COM A ESCOLA */}
        {activeTab === 'comunicacao_escola' && (
          <div className="bg-slate-900 rounded-3xl border border-slate-800 overflow-hidden flex flex-col md:flex-row h-[600px] animate-fade-in text-left">
            {/* Department Side Selection */}
            <div className="w-full md:w-64 bg-slate-950 border-r border-slate-800 p-6 space-y-4">
              <h3 className="font-black text-xs text-slate-400 uppercase tracking-widest pb-2 border-b border-slate-900">
                Departamentos Escolares
              </h3>
              <div className="space-y-1">
                {[
                  { id: 'diretor', label: 'Diretor Geral', desc: 'Direção Geral' },
                  { id: 'secretaria', label: 'Secretaria Académica', desc: 'Matrículas & Documentos' },
                  { id: 'pedagogico', label: 'Coordenação Pedagógica', desc: 'Acompanhamento Escolar' },
                  { id: 'professor', label: 'Professor Responsável', desc: 'Encarregado de Turma' },
                  { id: 'financeiro', label: 'Tesouraria Escolar', desc: 'Pagamentos & Propinas' }
                ].map(dept => {
                  const isActive = selectedChatDept === dept.id;
                  return (
                    <button
                      key={dept.id}
                      onClick={() => setSelectedChatDept(dept.id)}
                      className={`w-full text-left p-3.5 rounded-xl transition ${isActive ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:bg-slate-900/50 hover:text-white'}`}
                    >
                      <h4 className="font-black text-xs">{dept.label}</h4>
                      <p className={`text-[9px] mt-0.5 ${isActive ? 'text-indigo-200' : 'text-slate-500'}`}>{dept.desc}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Chat Box */}
            <div className="flex-1 flex flex-col justify-between bg-slate-900">
              <div className="p-4 bg-slate-950 border-b border-slate-800 font-black text-xs uppercase tracking-widest text-slate-300 flex items-center justify-between">
                <span>Canal Ativo: {selectedChatDept.toUpperCase()}</span>
                <span className="flex items-center gap-1.5 text-[9px] text-emerald-400 font-extrabold font-mono">
                  ● ATENDIMENTO ONLINE
                </span>
              </div>

              {/* Chat timeline message body */}
              <div className="flex-1 p-6 space-y-4 overflow-y-auto">
                {departmentChatMessages.map((m, idx) => {
                  const isSentByParent = m.fromId === user.id;
                  return (
                    <div key={idx} className={`flex ${isSentByParent ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-md p-4 rounded-2xl ${isSentByParent ? 'bg-indigo-600 text-white rounded-tr-none shadow-md shadow-indigo-600/10' : 'bg-slate-950 border border-slate-800 text-slate-100 rounded-tl-none'} text-xs font-medium`}>
                        <p className="font-bold text-[9px] text-indigo-200 uppercase tracking-widest mb-1">{m.senderName}</p>
                        <p className="leading-relaxed whitespace-pre-wrap">{m.content}</p>
                        <span className="text-[8px] text-slate-400 block text-right mt-1.5 font-mono">{new Date(m.date).toLocaleTimeString()}</span>
                      </div>
                    </div>
                  );
                })}

                {/* Simulated typing indicator */}
                {isTyping && (
                  <div className="flex justify-start">
                    <div className="bg-slate-950 border border-slate-800 px-4 py-3.5 rounded-2xl rounded-tl-none flex items-center gap-1">
                      <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce"></div>
                      <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce delay-100"></div>
                      <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce delay-200"></div>
                    </div>
                  </div>
                )}

                <div ref={chatEndRef} />
              </div>

              {/* Chat inputs */}
              <div className="p-4 border-t border-slate-800 flex gap-2 bg-slate-950">
                <input
                  className="flex-1 bg-slate-900 p-4 rounded-xl border border-slate-800 text-xs text-white outline-none focus:border-indigo-600 transition"
                  placeholder={`Mensagem para ${selectedChatDept.toUpperCase()}...`}
                  value={chatInput}
                  onChange={e => setChatInput(e.target.value)}
                  onKeyPress={e => e.key === 'Enter' && handleSendMessage()}
                />
                <button
                  onClick={handleSendMessage}
                  className="bg-indigo-600 hover:bg-indigo-500 text-white px-5 rounded-xl shadow-lg transition-all flex items-center justify-center font-bold text-xs uppercase"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* 11. SOLICITAÇÕES */}
        {activeTab === 'solicitacoes' && (
          <div className="bg-slate-900 p-8 rounded-3xl border border-slate-800 space-y-8 animate-fade-in text-left">
            <div className="border-b border-slate-800 pb-4">
              <h2 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
                <FileCheck className="w-6 h-6 text-indigo-400" /> Solicitações & Secretaria Académica
              </h2>
              <p className="text-xs text-slate-400 mt-1">Requisite declarações escolares, certificados de habilitações ou justifique faltas escolares.</p>
            </div>

            <div className="grid lg:grid-cols-12 gap-8">
              {/* Request form - 5 cols */}
              <form onSubmit={handleCreateRequest} className="lg:col-span-5 bg-slate-950 p-6 rounded-2xl border border-slate-800 space-y-5">
                <h3 className="font-black text-xs text-indigo-400 uppercase tracking-widest pb-2 border-b border-slate-900">
                  Nova Solicitação Académica
                </h3>

                <div className="space-y-4">
                  <div>
                    <label className="text-[9px] font-black text-slate-500 uppercase block mb-1.5">Tipo de Pedido</label>
                    <select
                      value={requestDocType}
                      onChange={e => setRequestDocType(e.target.value)}
                      className="w-full p-3 bg-slate-900 border border-slate-800 rounded-xl outline-none font-bold text-xs text-white"
                    >
                      <option value="Declaração Escolar">Declaração Escolar</option>
                      <option value="Certificado">Certificado de Frequência</option>
                      <option value="Histórico Escolar">Histórico Escolar Completo</option>
                      <option value="Justificação de Faltas">Justificação de Faltas</option>
                      <option value="Transferência">Solicitação de Transferência</option>
                      <option value="Atualização de Dados">Atualização de Dados Cadastrais</option>
                    </select>
                  </div>

                  {requestDocType === 'Justificação de Faltas' && (
                    <div>
                      <label className="text-[9px] font-black text-slate-500 uppercase block mb-1.5">Data da Falta a Justificar</label>
                      <input
                        type="date"
                        value={requestJustificationDate}
                        onChange={e => setRequestJustificationDate(e.target.value)}
                        className="w-full p-3 bg-slate-900 border border-slate-800 rounded-xl outline-none font-black text-xs text-white font-mono"
                      />
                    </div>
                  )}

                  <div>
                    <label className="text-[9px] font-black text-slate-500 uppercase block mb-1.5">Observações ou Motivos do Pedido</label>
                    <textarea
                      rows={4}
                      value={requestNotes}
                      onChange={e => setRequestNotes(e.target.value)}
                      placeholder="Indique os fins de validade ou anexe dados adicionais..."
                      className="w-full p-3 bg-slate-900 border border-slate-800 rounded-xl outline-none font-bold text-xs text-white"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-black uppercase tracking-widest transition-all shadow-md cursor-pointer"
                  >
                    Enviar Pedido de Documentação
                  </button>
                </div>
              </form>

              {/* Status Tracking - 7 cols */}
              <div className="lg:col-span-7 bg-slate-950 p-6 rounded-2xl border border-slate-800 space-y-4">
                <h3 className="font-black text-xs text-indigo-400 uppercase tracking-widest">Acompanhar Estado de Pedidos</h3>
                <div className="space-y-4">
                  {docRequests
                    .filter(req => req.studentId === studentData.id)
                    .map((req, idx) => (
                      <div key={idx} className="p-4 bg-slate-900/60 rounded-xl border border-slate-800 space-y-3">
                        <div className="flex justify-between items-center text-xs">
                          <div>
                            <span className="font-black text-white">{req.type}</span>
                            <span className="text-[9px] text-slate-500 block font-mono mt-0.5">{req.id} • {req.date}</span>
                          </div>
                          <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-wider ${req.status === 'Concluído' ? 'bg-emerald-500/10 text-emerald-400' : req.status === 'Aprovado' ? 'bg-indigo-500/10 text-indigo-400' : 'bg-amber-500/10 text-amber-400 animate-pulse'}`}>
                            {req.status}
                          </span>
                        </div>
                        {/* Custom Visual Stepper Progress Bar */}
                        <div className="relative pt-1">
                          <div className="flex mb-2 items-center justify-between text-[8px] font-black uppercase text-slate-500 tracking-wider">
                            <span>Recebido</span>
                            <span>Análise</span>
                            <span>Aprovado</span>
                            <span>Concluído</span>
                          </div>
                          <div className="overflow-hidden h-2 text-xs flex rounded bg-slate-950">
                            <div
                              style={{
                                width: req.status === 'Concluído' ? '100%' : req.status === 'Aprovado' ? '75%' : req.status === 'Em Análise' ? '50%' : '25%'
                              }}
                              className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-indigo-600 transition-all duration-500"
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  {docRequests.filter(req => req.studentId === studentData.id).length === 0 && (
                    <p className="text-xs text-slate-500 italic text-center py-4">Nenhum pedido de documento pendente.</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 12. BIBLIOTECA DIGITAL */}
        {activeTab === 'biblioteca_digital' && (
          <div className="bg-slate-900 p-8 rounded-3xl border border-slate-800 space-y-6 animate-fade-in text-left">
            <div className="border-b border-slate-800 pb-4">
              <h2 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
                <Library className="w-6 h-6 text-indigo-400" /> Biblioteca de Manuais de Apoio
              </h2>
              <p className="text-xs text-slate-400 mt-1">Consulte manuais escolares, apostilas complementares e regulamentos oficiais recomendados.</p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                { title: 'Manual de Apoio Matemática', sub: '10ª Classe • Ensino Técnico', file: 'manual_mat.pdf', desc: 'Aritmética complementar e funções' },
                { title: 'Química Orgânica Geral', sub: '11ª Classe • Médio Técnico', file: 'quimica_org.pdf', desc: 'Introdução ao estudo de carbonos' },
                { title: 'Manual de Língua Portuguesa', sub: 'Ensino Geral e Técnico', file: 'lingua_port.pdf', desc: 'Análise sintática e literatura lusófona' },
                { title: 'Regulamento Geral de Alunos', sub: 'Teu Futuro', file: 'regulamento.pdf', desc: 'Estatutos, deveres e assiduidade escolar' }
              ].map((book, idx) => (
                <div key={idx} className="bg-slate-950 p-5 rounded-2xl border border-slate-800 flex flex-col justify-between">
                  <div className="space-y-3 text-left">
                    <div className="w-12 h-14 bg-indigo-500/10 rounded-xl flex items-center justify-center text-indigo-400 text-2xl font-black select-none">
                      PDF
                    </div>
                    <div>
                      <h4 className="font-black text-xs text-white leading-snug">{book.title}</h4>
                      <p className="text-[9px] text-slate-500 font-bold block mt-1 uppercase tracking-wider">{book.sub}</p>
                      <p className="text-[10px] text-slate-400 leading-normal mt-2">{book.desc}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => alert(`Ficheiro '${book.file}' descarregado com sucesso!`)}
                    className="w-full mt-5 py-2 bg-slate-900 hover:bg-slate-800 rounded-xl text-[10px] font-black uppercase text-white tracking-wider transition cursor-pointer text-center"
                  >
                    Descarregar ⬇
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 13. RELATÓRIOS */}
        {activeTab === 'relatorios' && (
          <div className="bg-slate-900 p-8 rounded-3xl border border-slate-800 space-y-6 animate-fade-in text-left">
            <div className="border-b border-slate-800 pb-4">
              <h2 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
                <Download className="w-6 h-6 text-indigo-400" /> Central de Relatórios de Desempenho
              </h2>
              <p className="text-xs text-slate-400 mt-1">Exportação de boletins oficiais, assiduidade e extratos financeiros em PDF.</p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                { title: 'Boletim de Notas Trimestral', icon: Award, color: 'text-indigo-400', desc: 'Pauta e média das disciplinas.', handler: downloadFullReportPDF },
                { title: 'Declaração de Frequência Escolar', icon: FileCheck, color: 'text-emerald-400', desc: 'Declaração válida por via digital.', handler: () => alert('Declaração exportada com sucesso!') },
                { title: 'Relatório Completo Assiduidade', icon: Calendar, color: 'text-amber-400', desc: 'Registo mensal de presenças.', handler: () => alert('Assiduidade exportada com sucesso!') }
              ].map((rep, idx) => {
                const Icon = rep.icon;
                return (
                  <div key={idx} className="bg-slate-950 p-6 rounded-2xl border border-slate-800 space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-center text-xl">
                        <Icon className={`w-5 h-5 ${rep.color}`} />
                      </div>
                      <div>
                        <h4 className="font-black text-xs text-white">{rep.title}</h4>
                        <span className="text-[8px] text-slate-500 uppercase font-black block tracking-widest mt-0.5">Teu Futuro PDF</span>
                      </div>
                    </div>
                    <p className="text-[11px] text-slate-400 font-medium leading-relaxed">{rep.desc}</p>
                    <button
                      onClick={rep.handler}
                      className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer"
                    >
                      Exportar em PDF 📄
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* 14. CONFIGURAÇÕES DA CONTA */}
        {activeTab === 'configuracoes' && (
          <div className="bg-slate-900 p-8 rounded-3xl border border-slate-800 max-w-2xl mx-auto text-left space-y-8 animate-fade-in">
            <div>
              <h2 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
                <Settings className="w-6 h-6 text-indigo-400" /> Configurações de Encarregado
              </h2>
              <p className="text-xs text-slate-400 mt-1">Gerir contactos, telemóveis do encarregado, segurança e idioma da plataforma.</p>
            </div>

            <form onSubmit={handleSaveSettings} className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="text-[9px] font-black text-slate-500 uppercase block mb-1.5">Fotografia de Perfil (URL)</label>
                  <input
                    type="text"
                    value={avatarInput}
                    onChange={e => setAvatarInput(e.target.value)}
                    placeholder="https://..."
                    className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl outline-none font-black text-xs text-white font-mono"
                  />
                </div>
                <div>
                  <label className="text-[9px] font-black text-slate-500 uppercase block mb-1.5">Telemóvel do Encarregado</label>
                  <input
                    type="tel"
                    value={phoneInput}
                    onChange={e => setPhoneInput(e.target.value)}
                    className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl outline-none font-black text-xs text-white font-mono"
                  />
                </div>
                <div>
                  <label className="text-[9px] font-black text-slate-500 uppercase block mb-1.5">Nº de WhatsApp para Avisos Urgentes</label>
                  <input
                    type="tel"
                    value={whatsappInput}
                    onChange={e => setWhatsappInput(e.target.value)}
                    className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl outline-none font-black text-xs text-white font-mono"
                  />
                </div>
                <div>
                  <label className="text-[9px] font-black text-slate-500 uppercase block mb-1.5">Correio Eletrónico (E-mail)</label>
                  <input
                    type="email"
                    value={emailInput}
                    onChange={e => setEmailInput(e.target.value)}
                    className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl outline-none font-black text-xs text-white font-mono"
                  />
                </div>
                <div>
                  <label className="text-[9px] font-black text-slate-500 uppercase block mb-1.5">Idioma de Exibição</label>
                  <select
                    value={appLanguage}
                    onChange={e => {
                      const newLang = e.target.value as SupportedLanguage;
                      setAppLanguage(newLang);
                      updateGlobalLang(newLang);
                    }}
                    className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl outline-none font-bold text-xs text-white"
                  >
                    <option value="PT">Português (AO / PT)</option>
                    <option value="EN">English (US / UK)</option>
                    <option value="FR">Français (FR)</option>
                  </select>
                </div>
                <div>
                  <label className="text-[9px] font-black text-slate-500 uppercase block mb-1.5">Alterar Senha do Encarregado</label>
                  <input
                    type="password"
                    value={passwordInput}
                    onChange={e => setPasswordInput(e.target.value)}
                    placeholder="Deixe em branco para não alterar"
                    className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl outline-none font-black text-xs text-white font-mono"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 text-white font-black rounded-xl text-xs uppercase tracking-widest transition-all shadow-md cursor-pointer"
              >
                Gravar Configurações Gerais
              </button>
            </form>
          </div>
        )}

      </main>

      {/* POPUP: RECEIPT VIEW MODAL OVERLAY */}
      {paidReceiptToShow && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-6 text-left">
          <div className="bg-slate-900 border border-slate-800 p-8 rounded-3xl max-w-xl w-full relative space-y-6">
            <button
              onClick={() => setPaidReceiptToShow(null)}
              className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <div>
              <span className="text-[9px] bg-emerald-500/10 text-emerald-400 font-extrabold px-2.5 py-0.5 rounded-full uppercase tracking-wider block w-max select-none">
                Transação Liquidada com Sucesso
              </span>
              <h3 className="font-black text-xl text-white tracking-tight mt-1">Recibo de Pagamento Oficial</h3>
              <p className="text-[10px] text-slate-500 mt-0.5 uppercase tracking-wider">{schoolData?.name || 'Teu Futuro'}</p>
            </div>

            <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-4 text-xs">
              <div className="flex justify-between border-b border-slate-900 pb-2">
                <span className="text-slate-500 font-bold">Recibo Número</span>
                <span className="font-bold text-white font-mono">{paidReceiptToShow.number}</span>
              </div>
              <div className="flex justify-between border-b border-slate-900 pb-2">
                <span className="text-slate-500 font-bold">Educando Beneficiário</span>
                <span className="font-bold text-white">{paidReceiptToShow.studentName}</span>
              </div>
              <div className="flex justify-between border-b border-slate-900 pb-2">
                <span className="text-slate-500 font-bold">Valor Total</span>
                <span className="font-black text-emerald-400 font-mono text-sm">{formatMoney(paidReceiptToShow.amount)}</span>
              </div>
              <div className="flex justify-between border-b border-slate-900 pb-2">
                <span className="text-slate-500 font-bold">Método Usado</span>
                <span className="font-bold text-white">{paidReceiptToShow.paymentMethod}</span>
              </div>
              <div className="flex justify-between border-b border-slate-900 pb-2">
                <span className="text-slate-500 font-bold">Taxas / Mensalidades Pagas</span>
                <span className="font-bold text-indigo-400 max-w-xs text-right leading-relaxed truncate">{paidReceiptToShow.items}</span>
              </div>
              <div className="flex justify-between pt-1">
                <span className="text-slate-500 font-bold">Assinatura Digital</span>
                <span className="font-mono text-[9px] text-slate-400">{bankConfig.digitalSignature}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                onClick={() => downloadReceiptPDF(paidReceiptToShow)}
                className="py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-black uppercase tracking-wider transition cursor-pointer flex items-center justify-center gap-2"
              >
                <Download className="w-4 h-4" /> Descarregar PDF
              </button>
              <button
                onClick={() => setPaidReceiptToShow(null)}
                className="py-3 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-black uppercase tracking-wider transition cursor-pointer text-center"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default GuardianDashboard;
