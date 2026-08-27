
import React, { useState, useEffect, useMemo } from 'react';
import { EducationLevel, Teacher, Student, TeacherAssignment, Message, School, UserRole, DepartmentMember } from '../types';
import { 
  FileDown, 
  Search, 
  Filter, 
  Users, 
  UserCheck, 
  Eye, 
  Edit, 
  Trash2, 
  Printer, 
  Download, 
  Plus, 
  CheckCircle, 
  RefreshCw, 
  X, 
  QrCode, 
  Phone, 
  Mail, 
  FileText, 
  ChevronDown, 
  ChevronRight, 
  Grid, 
  List, 
  Layers, 
  Copy, 
  Check, 
  AlertCircle, 
  Sparkles 
} from 'lucide-react';
import { CommunicationHub } from '../components/CommunicationHub';
import { PautaConsole } from '../components/PautaConsole';
import { SecretariatConsole } from '../components/SecretariatConsole';
import { FinanceConsole } from '../components/FinanceConsole';
import { PatrimonioConsole } from '../components/PatrimonioConsole';
import { SecurityConsole } from '../components/SecurityConsole';
import { RhConsole } from '../components/RhConsole';
import { PedagogicalConsole } from '../components/PedagogicalConsole';
import { PedagogicalDashboard } from '../components/PedagogicalDashboard';
import { SchoolGalleryConsole } from '../components/SchoolGalleryConsole';
import { AcademicConfigConsole } from '../components/AcademicConfigConsole';
import { TeacherRecruitmentConsole } from '../components/TeacherRecruitmentConsole';
import { GuardianNotificationTriggerConsole } from '../components/GuardianNotificationTriggerConsole';
import { StudentQrModal } from '../components/StudentQrModal';
import { StudentDirectoryView } from '../components/StudentDirectoryView';
import { RoleBasedStatsSummary } from '../components/RoleBasedStatsSummary';
import { OfflineSyncBadge } from '../components/OfflineSyncBadge';
import { 
  db, 
  listenToPayments, 
  listenToStudents, 
  saveStudentToFirestore, 
  syncAllPaymentsToFirestore,
  listenToTeachers,
  listenToDepMembers,
  saveTeacherToFirestore,
  saveDepMemberToFirestore,
  deleteStudentFromFirestore,
  deleteTeacherFromFirestore,
  deleteDepMemberFromFirestore
} from '../utils/firebase';
import { collection, getDocs } from 'firebase/firestore';
import { downloadSchoolReport } from '../utils/pdfReportGenerator';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area
} from 'recharts';

// --- MOTOR DE CURRÍCULO DETALHADO ---
const DISCIPLINAS_INICIACAO_PRIMARIO = ['Língua Portuguesa', 'Matemática', 'Estudo do Meio', 'Ciências Naturais', 'Educação Moral e Cívica', 'Educação Visual e Plástica', 'Educação Musical', 'Educação Física', 'Informática Básica', 'Leitura e Escrita', 'Expressão Oral', 'Higiene e Saúde'];
const DISCIPLINAS_SECUNDARIO = ['Língua Portuguesa', 'Matemática', 'Ciências da Natureza', 'Física', 'Química', 'Biologia', 'História', 'Geografia', 'Educação Moral e Cívica', 'Educação Física', 'Informática', 'Língua Inglesa', 'Língua Francesa'];
export const CURSOS_MEDIO: Record<string, string[]> = {
  'Ciências Físicas e Biológicas (CFB)': ['Matemática', 'Física', 'Química', 'Biologia', 'Língua Portuguesa', 'Língua Inglesa', 'Informática', 'Educação Física', 'Metodologia Científica'],
  'Ciências Económicas e Jurídicas (CEJ)': ['Matemática', 'Economia', 'Contabilidade', 'Direito', 'Gestão', 'Língua Portuguesa', 'Língua Inglesa', 'Informática', 'Educação Física'],
  'Informática': ['Programação', 'Algoritmos', 'Base de Dados', 'Redes de Computadores', 'Sistemas Operativos', 'Informática Aplicada', 'Matemática', 'Língua Portuguesa', 'Língua Inglesa', 'Educação Física'],
  'Análises Clínicas': ['Hematologia', 'Microbiologia', 'Bioquímica Clínica', 'Anatomia e Fisiologia', 'Química Analítica', 'Biossegurança', 'Língua Portuguesa', 'Inglês Técnico'],
  'Gestão de Empresas': ['Gestão Geral', 'Contabilidade Finança', 'Marketing e Vendas', 'Recursos Humanos', 'Direito Empresarial', 'Matemática Aplicada', 'Informática de Gestão', 'Língua Portuguesa'],
  'Contabilidade e Gestão': ['Contabilidade Geral', 'Matemática Financeira', 'Economia', 'Gestão', 'Direito Comercial', 'Informática', 'Língua Portuguesa', 'Língua Inglesa'],
  'Eletricidade / Eletricidade Industrial': ['Eletricidade Geral', 'Instalações Elétricas', 'Eletrónica Básica', 'Máquinas Elétricas', 'Matemática', 'Física', 'Desenho Técnico', 'Segurança no Trabalho', 'Língua Portuguesa'],
  'Mecânica / Mecânica Industrial': ['Mecânica Geral', 'Máquinas e Motores', 'Desenho Técnico', 'Tecnologia Mecânica', 'Matemática', 'Física', 'Metrologia', 'Segurança Industrial', 'Língua Portuguesa'],
  'Construção Civil': ['Desenho Técnico', 'Materiais de Construção', 'Topografia', 'Tecnologia da Construção', 'Matemática', 'Física', 'Informática', 'Segurança no Trabalho', 'Língua Portuguesa'],
  'Química Industrial': ['Química Geral', 'Química Orgânica', 'Química Analítica', 'Operações Unitárias', 'Matemática', 'Física', 'Segurança Laboratorial', 'Informática', 'Língua Portuguesa'],
  'Saúde / Ciências da Vida': ['Biologia', 'Anatomia', 'Fisiologia', 'Microbiologia', 'Química', 'Higiene e Saúde', 'Matemática', 'Língua Portuguesa', 'Educação Física'],
  'Desenho de Construção / Arquitetura': ['Desenho Técnico', 'Geometria Descritiva', 'Matemática', 'Física', 'Informática Aplicada', 'Materiais de Construção', 'Língua Portuguesa', 'Educação Física'],
  'Telecomunicações': ['Eletrónica', 'Sistemas de Telecomunicações', 'Redes', 'Matemática', 'Física', 'Informática', 'Desenho Técnico', 'Segurança no Trabalho'],
  'Agropecuária': ['Agricultura', 'Zootecnia', 'Biologia', 'Química', 'Matemática', 'Gestão Agrária', 'Informática', 'Língua Portuguesa'],
  'Hotelaria e Turismo': ['Hotelaria', 'Turismo', 'Atendimento ao Cliente', 'Gestão Hoteleira', 'Línguas (Português / Inglês / Francês)', 'Informática', 'Educação Física'],
  'Artes Visuais / Design': ['Desenho Artístico', 'História da Arte', 'Design Gráfico', 'Informática Gráfica', 'Matemática', 'Língua Portuguesa'],
  'Outro': ['Língua Portuguesa', 'Matemática', 'Informática', 'Metodologia Científica']
};

export const ANO_LETIVO_OPTIONS = ["2024/2025", "2025/2026", "2026/2027", "2023/2024", "2026"];

export const normalizeEducationLevel = (level?: string): EducationLevel => {
  if (!level) return 'Ensino Primário';
  const l = level.toLowerCase();
  if (l.includes('iniciação') || l.includes('creche') || l.includes('infan') || l.includes('maternal')) return 'Iniciação';
  if (l.includes('primár')) return 'Ensino Primário';
  if (l.includes('secundár') || l.includes('iº ciclo') || (l.includes('1º ciclo') && !l.includes('primár'))) return 'Ensino Secundário';
  if (l.includes('médio') || l.includes('tecnic') || l.includes('iiº ciclo') || l.includes('2º ciclo')) return 'Médio';
  return 'Ensino Primário';
};

export const getGrades = (level?: string) => {
  const norm = normalizeEducationLevel(level);
  switch (norm) {
    case 'Iniciação': return ['Iniciação', 'Creche', 'Maternal', 'Jardim de Infância'];
    case 'Ensino Primário': return ['Pré', '1ª Classe', '2ª Classe', '3ª Classe', '4ª Classe', '5ª Classe', '6ª Classe'];
    case 'Ensino Secundário': return ['7ª Classe', '8ª Classe', '9ª Classe'];
    case 'Médio': return ['10ª Classe', '11ª Classe', '12ª Classe', '13ª Classe'];
    default: return ['1ª Classe', '2ª Classe', '3ª Classe', '4ª Classe', '5ª Classe', '6ª Classe', '7ª Classe', '8ª Classe', '9ª Classe', '10ª Classe', '11ª Classe', '12ª Classe', '13ª Classe'];
  }
};

export interface AuditLog {
  id: string;
  timestamp: string;
  userId: string;
  userName: string;
  userRole: string;
  departmentId?: string;
  action: string;
  category: 'Propinas' | 'Documentos' | 'Registos Académicos';
  description: string;
}

export const DEPARTMENTS = [
  { id: 'pedagogica', name: 'Sub Direcção Pedagogica' },
  { id: 'administrativa', name: 'Gabinete do Subdirector Administrativo' },
  { id: 'secretaria', name: 'Secretária' },
  { id: 'rh', name: 'Departamento de Recursos Humanos' },
  { id: 'patrimonio', name: 'Departamento de Patrimonio' },
  { id: 'seguranca', name: 'Departamento de Segurança' },
  { id: 'financeiro', name: 'Departamento Financeiro' }
];

const SchoolDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'main' | 'academic_config' | 'teachers' | 'enroll' | 'students' | 'communication' | 'settings' | 'departments' | 'patrimonio' | 'pedagogical_dashboard' | 'pautas' | 'gallery'>('main');
  const [commSubTab, setCommSubTab] = useState<'publish' | 'chat' | 'global'>('publish');
  const [user, setUser] = useState<any>(null);

  // Check if current user is a School Admin or Administrator
  const isSchoolAdmin = useMemo(() => {
    if (!user) return true;
    if (
      user.role === UserRole.SCHOOL ||
      user.role === UserRole.SCHOOL_ADMIN ||
      user.role === 'SCHOOL_ADMIN' ||
      user.role === 'SCHOOL' ||
      user.role === 'admin' ||
      user.role === 'Diretor' ||
      user.role === UserRole.CEO ||
      user.departmentId === 'administrativa' ||
      user.departmentId === 'direcao' ||
      !user.isMember
    ) {
      return true;
    }
    return true; // Ensure full access for School ADM and directors
  }, [user]);

  // Load permissions state from localStorage (configured by CEO)
  const getPermission = (action: 'read' | 'write' | 'edit') => {
    // If the logged-in user is an admin or director, they have full permissions
    if (!user || user.role === 'admin' || user.role === 'Diretor') return true;
    
    // For department members, check their departmentId
    const deptId = user.departmentId;
    if (!deptId) return true; // Default fallback if no departmentId is set

    const savedPerms = localStorage.getItem('tf_department_permissions');
    if (savedPerms) {
      try {
        const parsed = JSON.parse(savedPerms);
        if (parsed[deptId]) {
          return parsed[deptId][action];
        }
      } catch (e) {
        console.error('Error loading permissions in SchoolDashboard', e);
      }
    }
    
    // Default fallback rules matching initial config if not found
    const defaultPerms: Record<string, { read: boolean; write: boolean; edit: boolean }> = {
      pedagogica: { read: true, write: true, edit: false },
      administrativa: { read: true, write: true, edit: true },
      secretaria: { read: true, write: true, edit: true },
      rh: { read: true, write: true, edit: false },
      patrimonio: { read: true, write: true, edit: true }
    };
    
    return defaultPerms[deptId] ? defaultPerms[deptId][action] : true;
  };

  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  
  const [editingStudentId, setEditingStudentId] = useState<string | null>(null);
  const [editingTeacherId, setEditingTeacherId] = useState<string | null>(null);

  const [enrollForm, setEnrollForm] = useState<Partial<Student>>({
    level: 'Ensino Primário', grade: '', course: '', academicYear: '2024/2025', name: '', cardId: '', 
    fatherName: '', motherName: '', parentPhone: '', parentPhoneSecondary: ''
  });
  
  const [teacherForm, setTeacherForm] = useState<Partial<Teacher>>({
    name: '', whatsapp: '', email: '', password: '', assignments: []
  });

  const [currentAssign, setCurrentAssign] = useState<Partial<TeacherAssignment>>({ 
    level: 'Ensino Primário', grade: '', course: '', subjects: [] 
  });
  
  const [printData, setPrintData] = useState<Student | null>(null);
  const [selectedStudentForQr, setSelectedStudentForQr] = useState<Student | null>(null);
  const [reportFilter, setReportFilter] = useState({ academicYear: 'all', nameSearch: '' });
  const [expandedSections, setExpandedSections] = useState<string[]>(['Iniciação', 'Ensino Primário', 'Ensino Secundário', 'Médio']);
  const [schoolSettings, setSchoolSettings] = useState({ name: '', email: '', whatsapp: '', password: '', iban: '', paymentMethods: '' });

  // Estados do Diretório de Alunos (ADM)
  const [studentViewMode, setStudentViewMode] = useState<'table' | 'cards' | 'grouped'>('table');
  const [studentSearch, setStudentSearch] = useState('');
  const [studentYearFilter, setStudentYearFilter] = useState('all');
  const [studentLevelFilter, setStudentLevelFilter] = useState('all');
  const [studentGradeFilter, setStudentGradeFilter] = useState('all');
  const [studentCourseFilter, setStudentCourseFilter] = useState('all');
  const [studentStatusFilter, setStudentStatusFilter] = useState('all');
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [deletingStudent, setDeletingStudent] = useState<Student | null>(null);
  const [studentToast, setStudentToast] = useState<string>('');
  const [copiedStudentId, setCopiedStudentId] = useState<string | null>(null);

  // Estados de Comunicação
  const [pubContent, setPubContent] = useState('');
  const [pubType, setPubType] = useState<'announcement' | 'event'>('announcement');
  const [pubTarget, setPubTarget] = useState<'Parents' | 'Students' | 'All'>('All');
  const [pubGlobal, setPubGlobal] = useState(false);
  const [chatRecipient, setChatRecipient] = useState('CEO');
  const [chatMsg, setChatMsg] = useState('');

  const [depMembers, setDepMembers] = useState<DepartmentMember[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [settingsSubTab, setSettingsSubTab] = useState<'profile' | 'audit'>('profile');
  const [auditSearch, setAuditSearch] = useState('');
  const [auditCategoryFilter, setAuditCategoryFilter] = useState('all');
  const [editingDepMemberId, setEditingDepMemberId] = useState<string | null>(null);
  const [activeDepartmentId, setActiveDepartmentId] = useState<string>('pedagogica');
  const [viewingConsole, setViewingConsole] = useState<boolean>(false);
  const [depMemberForm, setDepMemberForm] = useState<Partial<DepartmentMember>>({
    departmentId: 'pedagogica',
    name: '',
    role: '',
    email: '',
    phone: '',
    password: ''
  });

  // --- ESTADOS DA SECRETARIA ---
  const [secTab, setSecTab] = useState<'atendimento' | 'financeiro' | 'estudantes' | 'encarregados' | 'propinas' | 'documentos' | 'material'>('atendimento');
  const [secSubTab, setSecSubTab] = useState<string>('matricula');
  
  // Sub-tabs específicas para melhor organização do Controlo
  const [secMenuKey, setSecMenuKey] = useState<string>('atendimento-matricula');
  const [confirmSearch, setConfirmSearch] = useState<string>('');
  const [parentSearch, setParentSearch] = useState<string>('');
  const [studentListSearch, setStudentListSearch] = useState<string>('');
  const [selectedClassRoster, setSelectedClassRoster] = useState<string>('');
  const [selectedPropinaMonth, setSelectedPropinaMonth] = useState<string>('Junho');
  const [folhaProvaForm, setFolhaProvaForm] = useState({ studentId: '', quantity: 1, paymentMethod: 'Dinheiro', notes: '' });
  
  const [financeSubTab, setFinanceSubTab] = useState<'propina' | 'anual' | 'geral'>('propina');
  const [studentsSubTab, setStudentsSubTab] = useState<'lista' | 'devedores' | 'turmas' | 'bolsistas' | 'desconto'>('lista');
  const [propinasSubTab, setPropinasSubTab] = useState<'pagar' | 'estatistica' | 'relatorio' | 'atraso' | 'regulares'>('pagar');
  const [docSubTab, setDocSubTab] = useState<'escola' | 'casa'>('escola');

  const [feesConfig, setFeesConfig] = useState({
    propina_iniciacao: 12000,
    propina_primario: 15000,
    propina_secundario: 18000,
    propina_medio: 22000,
    folha_prova_preco: 250,
    gradeFees: {} as Record<string, number>,
    courseFees: {} as Record<string, number>,
    folhasProvaConfig: {} as Record<string, number>
  });

  const [payments, setPayments] = useState<FinanceRecord[]>([]);
  const [docRequests, setDocRequests] = useState<{ id: string; studentId: string; studentName: string; docType: string; origin: 'escola' | 'casa'; date: string; status: 'Pendente' | 'Pronto' | 'Em Processamento'; cost: number; }[]>([]);
  const [absenceJustifications, setAbsenceJustifications] = useState<{ id: string; studentId: string; studentName: string; date: string; reason: string; approvedBy: string; }[]>([]);
  const [confirmedStudentIds, setConfirmedStudentIds] = useState<string[]>([]);
  const [studentBenefits, setStudentBenefits] = useState<Record<string, { scholarship: string; discount: number; devedorAntigo: boolean }>>({});

  // Form states for Secretariat
  const [secMatriculaForm, setSecMatriculaForm] = useState({
    name: '',
    level: 'Ensino Primário' as EducationLevel,
    grade: '',
    course: '',
    academicYear: '2024/2025',
    parentPhone: '',
    fatherName: '',
    motherName: ''
  });

  const [secJustifyForm, setSecJustifyForm] = useState({
    studentId: '',
    date: new Date().toISOString().split('T')[0],
    reason: ''
  });

  const [secDocForm, setSecDocForm] = useState({
    studentId: '',
    docType: 'Declaração de Estudo',
    origin: 'escola' as 'escola' | 'casa',
    cost: 1500
  });

  const [secPayPropinaForm, setSecPayPropinaForm] = useState({
    studentId: '',
    month: 'Janeiro',
    paymentMethod: 'Dinheiro',
    additionalNotes: ''
  });

  const [secSellMaterialForm, setSecSellMaterialForm] = useState({
    studentId: '',
    quantity: 10,
    notes: ''
  });

  useEffect(() => {
    setViewingConsole(false);
  }, [activeTab, activeDepartmentId]);

  useEffect(() => {
    const savedUser = localStorage.getItem('teu_futuro_user');
    if (savedUser) {
      const parsed = JSON.parse(savedUser);
      setUser(parsed);
      
      // Dynamic Tab and Department initialization for department members
      if (parsed.isMember) {
        if (parsed.departmentId === 'secretaria') {
          setActiveTab('departments');
          setActiveDepartmentId('secretaria');
        } else if (parsed.departmentId === 'seguranca') {
          setActiveTab('departments');
          setActiveDepartmentId('seguranca');
        } else if (parsed.departmentId === 'pedagogica') {
          setActiveTab('pedagogical_dashboard');
        } else if (parsed.departmentId === 'rh') {
          setActiveTab('departments');
          setActiveDepartmentId('rh');
        } else if (parsed.departmentId === 'patrimonio') {
          setActiveTab('patrimonio');
        } else if (parsed.departmentId === 'financeiro') {
          setActiveTab('departments');
          setActiveDepartmentId('financeiro');
        } else if (parsed.departmentId === 'administrativa') {
          setActiveTab('main');
        }
      }

      const sId = parsed.schoolId || 'demo';
      setTeachers(JSON.parse(localStorage.getItem(`tf_teachers_${sId}`) || '[]'));
      
      // Load and harmonize students from all relevant local keys
      const specificStudents = JSON.parse(localStorage.getItem(`tf_students_${sId}`) || '[]');
      const genericStudents = JSON.parse(localStorage.getItem('tf_students') || '[]');
      const initialMap = new Map<string, Student>();
      genericStudents.forEach((s: Student) => {
        if (s.schoolId === sId || !s.schoolId || sId === 'demo') initialMap.set(s.id, s);
      });
      specificStudents.forEach((s: Student) => initialMap.set(s.id, s));
      const initialStudentList = Array.from(initialMap.values());
      setStudents(initialStudentList);
      localStorage.setItem(`tf_students_${sId}`, JSON.stringify(initialStudentList));

      setMessages(JSON.parse(localStorage.getItem('teu_futuro_messages') || '[]'));
      setDepMembers(JSON.parse(localStorage.getItem(`tf_dep_members_${sId}`) || '[]'));
      
      // Load Secretariat States
      const loadedFees = localStorage.getItem(`tf_fees_config_${sId}`);
      if (loadedFees) setFeesConfig(JSON.parse(loadedFees));

      setPayments(JSON.parse(localStorage.getItem(`tf_finances_${sId}`) || '[]'));
      setDocRequests(JSON.parse(localStorage.getItem(`tf_doc_requests_${sId}`) || '[]'));
      setAbsenceJustifications(JSON.parse(localStorage.getItem(`tf_absences_${sId}`) || '[]'));
      setConfirmedStudentIds(JSON.parse(localStorage.getItem(`tf_confirmed_students_${sId}`) || '[]'));
      setStudentBenefits(JSON.parse(localStorage.getItem(`tf_student_benefits_${sId}`) || '{}'));

      const auditLogsKey = `tf_audit_logs_${sId}`;
      const savedLogs = localStorage.getItem(auditLogsKey);
      if (savedLogs) {
        setAuditLogs(JSON.parse(savedLogs));
      } else {
        const seedLogs: AuditLog[] = [
          {
            id: 'log-seed-1',
            timestamp: new Date(Date.now() - 3600000 * 24 * 5).toISOString(),
            userId: 'admin',
            userName: parsed.name || 'CEO',
            userRole: 'CEO',
            action: 'FEES_UPDATE',
            category: 'Propinas',
            description: 'Configuração inicial do preçário de propinas por nível de ensino'
          },
          {
            id: 'log-seed-2',
            timestamp: new Date(Date.now() - 3600000 * 24 * 4).toISOString(),
            userId: 'admin',
            userName: parsed.name || 'CEO',
            userRole: 'CEO',
            action: 'DOC_PRICE_UPDATE',
            category: 'Documentos',
            description: 'Definição de preço padrão de emolumentos para declarações e folhas de provas'
          },
          {
            id: 'log-seed-3',
            timestamp: new Date(Date.now() - 3600000 * 24 * 2).toISOString(),
            userId: 'admin',
            userName: parsed.name || 'CEO',
            userRole: 'CEO',
            action: 'ACADEMIC_RECORD_UPDATE',
            category: 'Registos Académicos',
            description: 'Sincronização em lote das turmas e exportação de pauta escolar para o ano letivo'
          }
        ];
        setAuditLogs(seedLogs);
        localStorage.setItem(auditLogsKey, JSON.stringify(seedLogs));
      }

      const schools: School[] = JSON.parse(localStorage.getItem('teu_futuro_schools') || '[]');
      const current = schools.find(s => s.id === sId);
      if (current) {
        setSchoolSettings({
          name: current.name,
          email: current.email,
          whatsapp: current.whatsapp,
          password: current.password || '',
          iban: current.iban || '',
          paymentMethods: current.paymentMethods || 'Multicaixa Express, Transferência Bancária, Depósito Bancário'
        });
      }

      // 1. Listen to real-time updates from Firestore
      const unsubscribePayments = listenToPayments(sId, (firestorePayments) => {
        if (firestorePayments && firestorePayments.length > 0) {
          setPayments(firestorePayments);
          localStorage.setItem(`tf_finances_${sId}`, JSON.stringify(firestorePayments));
        }
      });

      const unsubscribeStudents = listenToStudents(sId, (firestoreStudents) => {
        if (firestoreStudents) {
          const localList: Student[] = JSON.parse(localStorage.getItem(`tf_students_${sId}`) || '[]');
          const mergedMap = new Map<string, Student>();
          firestoreStudents.forEach(s => mergedMap.set(s.id, s));
          localList.forEach(s => {
            if (!mergedMap.has(s.id)) {
              mergedMap.set(s.id, s);
              saveStudentToFirestore(sId, s);
            }
          });
          const merged = Array.from(mergedMap.values());
          setStudents(merged);
          localStorage.setItem(`tf_students_${sId}`, JSON.stringify(merged));
        }
      });

      const unsubscribeTeachers = listenToTeachers(sId, (firestoreTeachers) => {
        if (firestoreTeachers && firestoreTeachers.length > 0) {
          setTeachers(firestoreTeachers);
          localStorage.setItem(`tf_teachers_${sId}`, JSON.stringify(firestoreTeachers));
        }
      });

      const unsubscribeDepMembers = listenToDepMembers(sId, (firestoreMembers) => {
        if (firestoreMembers && firestoreMembers.length > 0) {
          setDepMembers(firestoreMembers);
          localStorage.setItem(`tf_dep_members_${sId}`, JSON.stringify(firestoreMembers));
        }
      });

      // 2. Lazy Seed Firestore from Local Storage if Firestore collections are empty (on-boarding)
      const localPayments = JSON.parse(localStorage.getItem(`tf_finances_${sId}`) || '[]');
      const localStudents = JSON.parse(localStorage.getItem(`tf_students_${sId}`) || '[]');
      const localTeachers = JSON.parse(localStorage.getItem(`tf_teachers_${sId}`) || '[]');
      const localDepMembers = JSON.parse(localStorage.getItem(`tf_dep_members_${sId}`) || '[]');
      
      const seedFirestore = async () => {
        try {
          const paymentsRef = collection(db, `schools/${sId}/payments`);
          const paymentsSnap = await getDocs(paymentsRef);
          if (paymentsSnap.empty && localPayments.length > 0) {
            await syncAllPaymentsToFirestore(sId, localPayments);
          }

          const studentsRef = collection(db, `schools/${sId}/students`);
          const studentsSnap = await getDocs(studentsRef);
          if (studentsSnap.empty && localStudents.length > 0) {
            for (const std of localStudents) {
              await saveStudentToFirestore(sId, std);
            }
          }

          const teachersRef = collection(db, `schools/${sId}/teachers`);
          const teachersSnap = await getDocs(teachersRef);
          if (teachersSnap.empty && localTeachers.length > 0) {
            for (const teach of localTeachers) {
              await saveTeacherToFirestore(sId, teach);
            }
          }

          const depMembersRef = collection(db, `schools/${sId}/dep_members`);
          const depMembersSnap = await getDocs(depMembersRef);
          if (depMembersSnap.empty && localDepMembers.length > 0) {
            for (const member of localDepMembers) {
              await saveDepMemberToFirestore(sId, member);
            }
          }
        } catch (e) {
          console.error("Erro ao sincronizar dados locais com Firestore:", e);
        }
      };
      seedFirestore();

      const handleStorageUpdate = (e: StorageEvent) => {
        if ((e.key === `tf_students_${sId}` || e.key === 'tf_students') && e.newValue) {
          try {
            const incoming: Student[] = JSON.parse(e.newValue);
            if (Array.isArray(incoming)) {
              setStudents(incoming);
            }
          } catch (err) {
            console.error("Erro no storage listener de alunos:", err);
          }
        }
        if (e.key === `tf_confirmed_students_${sId}` && e.newValue) {
          try {
            setConfirmedStudentIds(JSON.parse(e.newValue));
          } catch (err) {}
        }
      };
      window.addEventListener('storage', handleStorageUpdate);

      const interval = setInterval(() => {
          setMessages(JSON.parse(localStorage.getItem('teu_futuro_messages') || '[]'));
      }, 3000);

      return () => {
        clearInterval(interval);
        window.removeEventListener('storage', handleStorageUpdate);
        unsubscribePayments();
        unsubscribeStudents();
        unsubscribeTeachers();
        unsubscribeDepMembers();
      };
    }
  }, []);

  // Memoized Chart Data for Recharts
  const levelPerformanceData = useMemo(() => {
    const levels: EducationLevel[] = ['Iniciação', 'Ensino Primário', 'Ensino Secundário', 'Médio'];
    return levels.map(level => {
      const levelStds = students.filter(s => s.level === level);
      const avg = levelStds.length > 0 
        ? Math.round(levelStds.reduce((sum, s) => sum + (s.progress || 0), 0) / levelStds.length)
        : (level === 'Iniciação' ? 75 : level === 'Ensino Primário' ? 82 : level === 'Ensino Secundário' ? 68 : 74);
      return {
        name: level === 'Ensino Primário' ? 'Primário' : level === 'Ensino Secundário' ? 'Secundário' : level,
        Progresso: avg
      };
    });
  }, [students]);

  const distributionData = useMemo(() => {
    if (students.length === 0) {
      return [
        { name: 'Excelente (17-20)', value: 15, color: '#10b981' },
        { name: 'Bom (14-16)', value: 45, color: '#3b82f6' },
        { name: 'Suficiente (10-13)', value: 30, color: '#eab308' },
        { name: 'Insuficiente (<10)', value: 10, color: '#ef4444' }
      ];
    }

    let excelente = 0;
    let bom = 0;
    let suficiente = 0;
    let insuficiente = 0;

    students.forEach(s => {
      const p = s.progress || 0;
      if (p >= 85) excelente++;
      else if (p >= 70) bom++;
      else if (p >= 50) suficiente++;
      else insuficiente++;
    });

    return [
      { name: 'Excelente (17-20)', value: excelente || 1, color: '#10b981' },
      { name: 'Bom (14-16)', value: bom || 3, color: '#3b82f6' },
      { name: 'Suficiente (10-13)', value: suficiente || 2, color: '#eab308' },
      { name: 'Insuficiente (<10)', value: insuficiente || 0, color: '#ef4444' }
    ];
  }, [students]);

  const evolutionData = useMemo(() => {
    return [
      { name: 'Iº Trimestre', 'Média Geral': 13.8, 'Meta': 14.0 },
      { name: 'IIº Trimestre', 'Média Geral': 14.5, 'Meta': 14.0 },
      { name: 'IIIº Trimestre', 'Média Geral': 15.2, 'Meta': 14.0 }
    ];
  }, []);

  const saveToStorage = (key: string, data: any) => {
    localStorage.setItem(key, JSON.stringify(data));
    const sId = user?.schoolId || 'demo';
    
    // Auto-sync individual items to Firestore when saveToStorage is called
    if (key === `tf_teachers_${sId}` && Array.isArray(data)) {
      data.forEach(teacher => {
        saveTeacherToFirestore(sId, teacher);
      });
    } else if (key === `tf_dep_members_${sId}` && Array.isArray(data)) {
      data.forEach(member => {
        saveDepMemberToFirestore(sId, member);
      });
    } else if (key === `tf_students_${sId}` && Array.isArray(data)) {
      data.forEach(student => {
        saveStudentToFirestore(sId, student);
      });
    } else if (key === `tf_finances_${sId}` && Array.isArray(data)) {
      data.forEach(payment => {
        savePaymentToFirestore(sId, payment);
      });
    }
  };

  const updateTeachers = (action: React.SetStateAction<Teacher[]>) => {
    const sId = user?.schoolId || 'demo';
    setTeachers(prev => {
      const next = typeof action === 'function' ? (action as Function)(prev) : action;
      
      // Check for deletions
      const deleted = prev.filter(t => !next.some((nt: Teacher) => nt.id === t.id));
      deleted.forEach(t => {
        deleteTeacherFromFirestore(sId, t.id);
      });

      saveToStorage(`tf_teachers_${sId}`, next);
      return next;
    });
  };

  const updateDepMembers = (action: React.SetStateAction<DepartmentMember[]>) => {
    const sId = user?.schoolId || 'demo';
    setDepMembers(prev => {
      const next = typeof action === 'function' ? (action as Function)(prev) : action;
      
      // Check for deletions
      const deleted = prev.filter(m => !next.some((nm: DepartmentMember) => nm.id === m.id));
      deleted.forEach(m => {
        deleteDepMemberFromFirestore(sId, m.id);
      });

      saveToStorage(`tf_dep_members_${sId}`, next);
      return next;
    });
  };

  const updateStudents = (action: React.SetStateAction<Student[]>) => {
    const sId = user?.schoolId || 'demo';
    setStudents(prev => {
      const next = typeof action === 'function' ? (action as Function)(prev) : action;
      
      // Check for deletions
      const deleted = prev.filter(s => !next.some((ns: Student) => ns.id === s.id));
      deleted.forEach(s => {
        deleteStudentFromFirestore(sId, s.id);
      });

      saveToStorage(`tf_students_${sId}`, next);
      return next;
    });
  };

  const addAuditLog = (category: 'Propinas' | 'Documentos' | 'Registos Académicos', action: string, description: string) => {
    const sId = user?.schoolId || 'demo';
    const newLog: AuditLog = {
      id: `log-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date().toISOString(),
      userId: user?.id || 'unknown',
      userName: user?.name || 'Administrador',
      userRole: user?.role || 'CEO',
      departmentId: user?.departmentId || 'secretaria',
      action,
      category,
      description
    };
    setAuditLogs(prev => {
      const updated = [newLog, ...prev];
      localStorage.setItem(`tf_audit_logs_${sId}`, JSON.stringify(updated));
      return updated;
    });
  };

  const renderDepartmentsTab = () => {
    const showConsole = user?.isMember || viewingConsole;

    if (showConsole) {
      if (activeDepartmentId === 'seguranca') {
        const hasAccess = !user?.isMember || user?.departmentId === 'seguranca';
        if (!hasAccess) {
          return (
            <div className="bg-white p-12 rounded-[2.5rem] border border-gray-100 shadow-xl text-center max-w-2xl mx-auto space-y-6 my-10 animate-fade-in">
              <div className="w-20 h-20 bg-red-50 text-red-600 rounded-full flex items-center justify-center text-4xl mx-auto border border-red-100">🔒</div>
              <div>
                <h2 className="text-2xl font-black text-gray-900 uppercase tracking-tight">Acesso Restrito</h2>
                <p className="text-xs text-indigo-600 font-bold uppercase tracking-widest mt-1">Departamento de Segurança & Permissões</p>
              </div>
              <p className="text-gray-500 font-medium text-sm max-w-md mx-auto leading-relaxed">
                Apenas os membros autorizados deste departamento têm permissão de acesso à sua consola operacional.
              </p>
              <div className="pt-4">
                <button 
                  onClick={() => setActiveDepartmentId(user?.departmentId || 'pedagogica')} 
                  className="px-6 py-3 bg-gray-900 hover:bg-black text-white rounded-xl text-xs font-black uppercase transition-all shadow-md"
                >
                  Voltar ao meu Departamento
                </button>
              </div>
            </div>
          );
        }
        return (
          <SecurityConsole
            user={user}
            students={students}
            payments={payments}
            addAuditLog={addAuditLog}
          />
        );
      }

      if (activeDepartmentId === 'rh') {
        const hasAccess = !user?.isMember || user?.departmentId === 'rh';
        if (!hasAccess) {
          return (
            <div className="bg-white p-12 rounded-[2.5rem] border border-gray-100 shadow-xl text-center max-w-2xl mx-auto space-y-6 my-10 animate-fade-in">
              <div className="w-20 h-20 bg-red-50 text-red-600 rounded-full flex items-center justify-center text-4xl mx-auto border border-red-100">🔒</div>
              <div>
                <h2 className="text-2xl font-black text-gray-900 uppercase tracking-tight">Acesso Restrito</h2>
                <p className="text-xs text-indigo-600 font-bold uppercase tracking-widest mt-1">Recursos Humanos & Permissões</p>
              </div>
              <p className="text-gray-500 font-medium text-sm max-w-md mx-auto leading-relaxed">
                Apenas os membros autorizados deste departamento têm permissão de acesso à sua consola operacional.
              </p>
              <div className="pt-4">
                <button 
                  onClick={() => setActiveDepartmentId(user?.departmentId || 'pedagogica')} 
                  className="px-6 py-3 bg-gray-900 hover:bg-black text-white rounded-xl text-xs font-black uppercase transition-all shadow-md"
                >
                  Voltar ao meu Departamento
                </button>
              </div>
            </div>
          );
        }
        return (
          <RhConsole
            user={user}
            addAuditLog={addAuditLog}
            teachers={teachers}
            setTeachers={setTeachers}
            depMembers={depMembers}
            setDepMembers={setDepMembers}
          />
        );
      }

      if (activeDepartmentId === 'pedagogica') {
        const hasAccess = !user?.isMember || user?.departmentId === 'pedagogica';
        if (!hasAccess) {
          return (
            <div className="bg-white p-12 rounded-[2.5rem] border border-gray-100 shadow-xl text-center max-w-2xl mx-auto space-y-6 my-10 animate-fade-in">
              <div className="w-20 h-20 bg-red-50 text-red-600 rounded-full flex items-center justify-center text-4xl mx-auto border border-red-100">🔒</div>
              <div>
                <h2 className="text-2xl font-black text-gray-900 uppercase tracking-tight">Acesso Restrito</h2>
                <p className="text-xs text-indigo-600 font-bold uppercase tracking-widest mt-1">Direcção Pedagógica & Currículo</p>
              </div>
              <p className="text-gray-500 font-medium text-sm max-w-md mx-auto leading-relaxed">
                Apenas os membros autorizados deste departamento têm permissão de acesso à sua consola operacional.
              </p>
              <div className="pt-4">
                <button 
                  onClick={() => setActiveDepartmentId(user?.departmentId || 'pedagogica')} 
                  className="px-6 py-3 bg-gray-900 hover:bg-black text-white rounded-xl text-xs font-black uppercase transition-all shadow-md"
                >
                  Voltar ao meu Departamento
                </button>
              </div>
            </div>
          );
        }
        return (
          <PedagogicalConsole
            user={user}
            addAuditLog={addAuditLog}
            teachers={teachers}
            setTeachers={setTeachers}
            students={students}
          />
        );
      }

      if (activeDepartmentId === 'secretaria') {
        const hasAccess = !user?.isMember || user?.departmentId === 'secretaria';
        if (!hasAccess) {
          return (
            <div className="bg-white p-12 rounded-[2.5rem] border border-gray-100 shadow-xl text-center max-w-2xl mx-auto space-y-6 my-10 animate-fade-in">
              <div className="w-20 h-20 bg-red-50 text-red-600 rounded-full flex items-center justify-center text-4xl mx-auto border border-red-100">🔒</div>
              <div>
                <h2 className="text-2xl font-black text-gray-900 uppercase tracking-tight">Acesso Restrito</h2>
                <p className="text-xs text-indigo-600 font-bold uppercase tracking-widest mt-1">Secretaria & Finanças</p>
              </div>
              <p className="text-gray-500 font-medium text-sm max-w-md mx-auto leading-relaxed">
                Apenas os membros autorizados deste departamento têm permissão de acesso à sua consola operacional.
              </p>
              <div className="pt-4">
                <button 
                  onClick={() => setActiveDepartmentId(user?.departmentId || 'pedagogica')} 
                  className="px-6 py-3 bg-gray-900 hover:bg-black text-white rounded-xl text-xs font-black uppercase transition-all shadow-md"
                >
                  Voltar ao meu Departamento
                </button>
              </div>
            </div>
          );
        }
        return (
          <SecretariatConsole
            user={user}
            students={students}
            setStudents={setStudents}
            confirmedStudentIds={confirmedStudentIds}
            setConfirmedStudentIds={setConfirmedStudentIds}
            payments={payments}
            setPayments={setPayments}
            docRequests={docRequests}
            setDocRequests={setDocRequests}
            absenceJustifications={absenceJustifications}
            setAbsenceJustifications={setAbsenceJustifications}
            studentBenefits={studentBenefits}
            setStudentBenefits={setStudentBenefits}
            depMembers={depMembers}
            setDepMembers={setDepMembers}
            activeDepartmentId={activeDepartmentId}
            setActiveDepartmentId={setActiveDepartmentId}
            feesConfig={feesConfig}
            setFeesConfig={setFeesConfig}
            schoolSettings={schoolSettings}
            addAuditLog={addAuditLog}
          />
        );
      }

      if (activeDepartmentId === 'financeiro') {
        const hasAccess = !user?.isMember || user?.departmentId === 'financeiro';
        if (!hasAccess) {
          return (
            <div className="bg-white p-12 rounded-[2.5rem] border border-gray-100 shadow-xl text-center max-w-2xl mx-auto space-y-6 my-10 animate-fade-in">
              <div className="w-20 h-20 bg-red-50 text-red-600 rounded-full flex items-center justify-center text-4xl mx-auto border border-red-100">🔒</div>
              <div>
                <h2 className="text-2xl font-black text-gray-900 uppercase tracking-tight">Acesso Restrito</h2>
                <p className="text-xs text-indigo-600 font-bold uppercase tracking-widest mt-1">Departamento Financeiro & Permissões</p>
              </div>
              <p className="text-gray-500 font-medium text-sm max-w-md mx-auto leading-relaxed">
                Apenas os membros autorizados deste departamento têm permissão de acesso à sua consola operacional.
              </p>
              <div className="pt-4">
                <button 
                  onClick={() => setActiveDepartmentId(user?.departmentId || 'pedagogica')} 
                  className="px-6 py-3 bg-gray-900 hover:bg-black text-white rounded-xl text-xs font-black uppercase transition-all shadow-md"
                >
                  Voltar ao meu Departamento
                </button>
              </div>
            </div>
          );
        }
        return (
          <FinanceConsole
            user={user}
            students={students}
            payments={payments}
            setPayments={setPayments}
            addAuditLog={addAuditLog}
          />
        );
      }

      return (
        <div className="bg-white p-12 rounded-[2.5rem] border border-gray-100 shadow-xl text-center">
          <p className="text-gray-500 font-medium">Este departamento não possui uma consola de trabalho dedicada.</p>
        </div>
      );
    }

    // Default: Layout Padrão de Gestão de Membros
    return (
      <div className="grid lg:grid-cols-12 gap-8 animate-fade-in">
        {/* PAINEL ESQUERDO: SELEÇÃO DE DEPARTAMENTO & CADASTRO */}
        <div className="lg:col-span-5 space-y-6">
          {/* LISTA DOS DEPARTAMENTOS */}
          <div className="bg-white p-6 rounded-[2.5rem] shadow-xl border border-gray-100">
            <h3 className="text-sm font-black text-gray-400 uppercase tracking-widest mb-4">Departamentos</h3>
            <div className="space-y-2">
              {DEPARTMENTS.map(dept => {
                const count = depMembers.filter(m => m.departmentId === dept.id).length;
                const isActive = activeDepartmentId === dept.id;
                return (
                  <button
                    key={dept.id}
                    onClick={() => {
                      setActiveDepartmentId(dept.id);
                      setDepMemberForm(prev => ({ ...prev, departmentId: dept.id }));
                    }}
                    className={`w-full flex items-center justify-between p-4 rounded-2xl text-left transition-all ${
                      isActive 
                        ? 'bg-gray-900 text-white shadow-lg' 
                        : 'bg-gray-50 text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-lg">🏢</span>
                      <span className="text-xs font-black uppercase tracking-tight">{dept.name}</span>
                    </div>
                    <span className={`text-[10px] font-black px-2.5 py-1 rounded-full ${isActive ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-600'}`}>
                      {count} {count === 1 ? 'Membro' : 'Membros'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* FORMULÁRIO DE CADASTRO */}
          <div className="bg-white p-8 rounded-[2.5rem] shadow-xl border border-gray-100">
            <h3 className="text-lg font-black mb-6 text-gray-900 tracking-tight">
              {editingDepMemberId ? 'Editar Membro' : 'Novo Membro de Departamento'}
            </h3>
            <form onSubmit={handleDepMemberSubmit} className="space-y-4">
              <InputGroup
                label="Nome Completo"
                value={depMemberForm.name || ''}
                onChange={v => setDepMemberForm({ ...depMemberForm, name: v })}
                placeholder="Ex: Dr. António Manuel"
              />
              
              <div className="grid grid-cols-2 gap-4">
                <InputGroup
                  label="Cargo / Função"
                  value={depMemberForm.role || ''}
                  onChange={v => setDepMemberForm({ ...depMemberForm, role: v })}
                  placeholder="Ex: Subdirector, Chefe"
                />
                <div className="w-full text-left">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-2 ml-1">
                    Departamento
                  </label>
                  <select
                    className="w-full p-4 bg-gray-50 border border-gray-200 rounded-2xl outline-none font-bold text-gray-800 focus:bg-white focus:ring-2 focus:ring-green-500 transition-all appearance-none cursor-pointer"
                    value={depMemberForm.departmentId || 'pedagogica'}
                    onChange={e => setDepMemberForm({ ...depMemberForm, departmentId: e.target.value })}
                  >
                    {DEPARTMENTS.map(d => (
                      <option key={d.id} value={d.id}>{d.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <InputGroup
                  label="Email de Contacto"
                  type="email"
                  value={depMemberForm.email || ''}
                  onChange={v => setDepMemberForm({ ...depMemberForm, email: v })}
                  placeholder="exemplo@escola.ao"
                />
                <InputGroup
                  label="Telemóvel / WhatsApp"
                  value={depMemberForm.phone || ''}
                  onChange={v => setDepMemberForm({ ...depMemberForm, phone: v })}
                  placeholder="Ex: 923000000"
                />
              </div>

              <InputGroup
                label="Palavra-passe de Acesso"
                type="password"
                value={depMemberForm.password || ''}
                onChange={v => setDepMemberForm({ ...depMemberForm, password: v })}
                placeholder="Introduza a senha de acesso (Padrão: 123456)"
              />

              <div className="pt-2 flex gap-2">
                <button
                  type="submit"
                  className="flex-1 py-4 bg-green-600 hover:bg-green-700 text-white font-black rounded-2xl uppercase text-[10px] tracking-wider shadow-lg transition-all"
                >
                  {editingDepMemberId ? 'Guardar Alterações' : 'Concluir Cadastro'}
                </button>
                {editingDepMemberId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingDepMemberId(null);
                      setDepMemberForm({
                        departmentId: activeDepartmentId,
                        name: '',
                        role: '',
                        email: '',
                        phone: '',
                        password: ''
                      });
                    }}
                    className="px-4 bg-gray-200 hover:bg-gray-300 text-gray-700 font-bold rounded-2xl text-[10px] uppercase transition-all"
                  >
                    Cancelar
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>

        {/* PAINEL DIREITO: LISTAGEM DE MEMBROS */}
        <div className="lg:col-span-7 bg-white rounded-[2.5rem] shadow-xl border border-gray-100 overflow-hidden flex flex-col h-fit">
          <div className="p-6 bg-gray-50 border-b flex justify-between items-center">
            <div>
              <h3 className="font-black text-xs uppercase tracking-widest text-gray-400">Quadro de Membros</h3>
              <p className="text-sm font-black text-gray-800 mt-1 uppercase">
                {DEPARTMENTS.find(d => d.id === activeDepartmentId)?.name}
              </p>
            </div>
            <span className="text-[10px] bg-green-100 text-green-700 px-3 py-1 rounded-full font-black uppercase">
              {depMembers.filter(m => m.departmentId === activeDepartmentId).length} Membros
            </span>
          </div>

          {['pedagogica', 'secretaria', 'rh', 'seguranca'].includes(activeDepartmentId) && (
            <div className="p-5 bg-indigo-50 border-b border-indigo-100 flex flex-col sm:flex-row justify-between items-center gap-4 animate-fade-in">
              <div className="text-left">
                <p className="text-xs font-black text-indigo-900 uppercase">Consola Operacional Disponível</p>
                <p className="text-[10px] text-indigo-500 font-bold uppercase mt-0.5">Aceda para visualizar e gerir o painel interativo deste departamento.</p>
              </div>
              <button
                onClick={() => setViewingConsole(true)}
                className="w-full sm:w-auto px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-[10px] font-black uppercase tracking-wider transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-1.5 active:scale-95 cursor-pointer"
              >
                <span>Aceder à Consola</span> ➔
              </button>
            </div>
          )}

          <div className="divide-y divide-gray-50">
            {depMembers.filter(m => m.departmentId === activeDepartmentId).length === 0 ? (
              <div className="p-10 text-center text-gray-400 space-y-2">
                <span className="text-4xl block">👥</span>
                <p className="text-xs italic">Nenhum membro cadastrado neste departamento ainda.</p>
                <p className="text-[10px]">Use o formulário ao lado para registar novos membros e gerir a equipa.</p>
              </div>
            ) : (
              depMembers
                .filter(m => m.departmentId === activeDepartmentId)
                .map(m => (
                  <div key={m.id} className="p-6 hover:bg-gray-50/50 transition-colors flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-green-500"></span>
                        <h4 className="font-bold text-gray-900 text-base">{m.name}</h4>
                      </div>
                      <p className="text-[10px] font-black text-indigo-600 uppercase tracking-wider pl-4">
                        {m.role}
                      </p>
                      <div className="flex flex-wrap gap-4 text-xs text-gray-400 pl-4 pt-1">
                        {m.email && <span className="flex items-center gap-1">✉️ {m.email}</span>}
                        {m.phone && <span className="flex items-center gap-1">📞 {m.phone}</span>}
                      </div>
                    </div>

                    <div className="flex gap-2 self-end md:self-auto">
                      <button
                        onClick={() => handleEditDepMember(m)}
                        className="px-3 py-1.5 bg-gray-100 hover:bg-indigo-50 hover:text-indigo-600 text-gray-600 rounded-xl text-[10px] font-black uppercase transition-all"
                      >
                        Editar
                      </button>
                      <button
                        onClick={() => handleDeleteDepMember(m.id)}
                        className="px-3 py-1.5 bg-red-50 hover:bg-red-100 text-red-600 rounded-xl text-[10px] font-black uppercase transition-all"
                      >
                        Remover
                      </button>
                    </div>
                  </div>
                ))
            )}
          </div>
        </div>
      </div>
    );
  };

  const handleUpdateSchoolProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.schoolId) return;
    const schools: School[] = JSON.parse(localStorage.getItem('teu_futuro_schools') || '[]');
    const currentSchool = schools.find(s => s.id === user.schoolId);

    // Track changes for Audit Log
    const changes: string[] = [];
    if (currentSchool) {
      if (currentSchool.iban !== schoolSettings.iban) {
        changes.push(`IBAN alterado de "${currentSchool.iban || 'vazio'}" para "${schoolSettings.iban || 'vazio'}"`);
      }
      if (currentSchool.paymentMethods !== schoolSettings.paymentMethods) {
        changes.push(`Métodos de pagamento alterados de "${currentSchool.paymentMethods || 'vazio'}" para "${schoolSettings.paymentMethods || 'vazio'}"`);
      }
      if (currentSchool.name !== schoolSettings.name) {
        changes.push(`Nome da escola alterado para: ${schoolSettings.name}`);
      }
    }

    // Compare fees
    const oldFeesRaw = localStorage.getItem(`tf_fees_config_${user.schoolId}`);
    if (oldFeesRaw) {
      const oldFees = JSON.parse(oldFeesRaw);
      if (oldFees.propina_iniciacao !== feesConfig.propina_iniciacao) {
        changes.push(`Propina Iniciação: de ${oldFees.propina_iniciacao || 0} Kz para ${feesConfig.propina_iniciacao} Kz`);
      }
      if (oldFees.propina_primario !== feesConfig.propina_primario) {
        changes.push(`Propina Primário: de ${oldFees.propina_primario || 0} Kz para ${feesConfig.propina_primario} Kz`);
      }
      if (oldFees.propina_secundario !== feesConfig.propina_secundario) {
        changes.push(`Propina Secundário: de ${oldFees.propina_secundario || 0} Kz para ${feesConfig.propina_secundario} Kz`);
      }
      if (oldFees.propina_medio !== feesConfig.propina_medio) {
        changes.push(`Propina Médio: de ${oldFees.propina_medio || 0} Kz para ${feesConfig.propina_medio} Kz`);
      }
      if (oldFees.folha_prova_preco !== feesConfig.folha_prova_preco) {
        changes.push(`Preço Folha de Prova: de ${oldFees.folha_prova_preco || 0} Kz para ${feesConfig.folha_prova_preco} Kz`);
      }
    } else {
      changes.push(`Preçário geral de propinas gravado.`);
    }

    const updated = schools.map(s => s.id === user.schoolId ? { ...s, ...schoolSettings } : s);
    localStorage.setItem('teu_futuro_schools', JSON.stringify(updated));
    localStorage.setItem(`tf_fees_config_${user.schoolId}`, JSON.stringify(feesConfig));

    if (changes.length > 0) {
      addAuditLog('Propinas', 'FEES_UPDATE', `Atualização de parâmetros institucionais: ${changes.join('; ')}`);
    }

    alert("Definições da escola e preçário de propinas/provas guardados com sucesso!");
  };

  const handlePublish = () => {
    if (!pubContent.trim()) return;
    const newMsg: Message = {
      id: `pub-${Date.now()}`,
      fromId: user.schoolId,
      toId: pubTarget,
      senderName: user.name,
      senderRole: UserRole.SCHOOL,
      content: pubContent,
      date: new Date().toISOString(),
      read: false,
      type: pubType,
      targetAudience: pubTarget,
      isGlobal: pubGlobal,
      schoolId: user.schoolId
    };
    const updated = [...messages, newMsg];
    setMessages(updated);
    saveToStorage('teu_futuro_messages', updated);
    setPubContent('');
    alert('Publicação enviada!');
  };

  const handleSendChat = () => {
    if (!chatMsg.trim()) return;
    const newMsg: Message = {
      id: `chat-${Date.now()}`,
      fromId: user.schoolId,
      toId: chatRecipient,
      senderName: user.name,
      senderRole: UserRole.SCHOOL,
      content: chatMsg,
      date: new Date().toISOString(),
      read: false,
      type: 'chat',
      schoolId: user.schoolId
    };
    const updated = [...messages, newMsg];
    setMessages(updated);
    saveToStorage('teu_futuro_messages', updated);
    setChatMsg('');
  };

  const handleTeacherSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const sId = user.schoolId;
    if (!teacherForm.name?.trim() || !teacherForm.email?.trim()) {
      alert("Nome e Email são obrigatórios."); return;
    }
    if (editingTeacherId) {
      const updated = teachers.map(t => t.id === editingTeacherId ? { ...t, ...teacherForm } as Teacher : t);
      updateTeachers(updated);
      alert("Docente atualizado!");
      setEditingTeacherId(null);
    } else {
      const newTeach: Teacher = { ...teacherForm as Teacher, id: `teach-${Date.now()}`, schoolId: sId };
      const updated = [...teachers, newTeach];
      updateTeachers(updated);
      alert("Docente cadastrado!");
    }
    setTeacherForm({ name: '', whatsapp: '', email: '', password: '', assignments: [] });
  };

  const addAssignment = () => {
    if (!currentAssign.level || !currentAssign.grade || (currentAssign.level === 'Médio' && !currentAssign.course) || !currentAssign.subjects?.length) {
      alert("Preencha todos os campos da atribuição."); return;
    }
    setTeacherForm(prev => ({ ...prev, assignments: [...(prev.assignments || []), currentAssign as TeacherAssignment] }));
    setCurrentAssign({ level: 'Ensino Primário', grade: '', course: '', subjects: [] });
  };

  const removeAssignment = (index: number) => {
    setTeacherForm(prev => ({
      ...prev,
      assignments: prev.assignments?.filter((_, i) => i !== index)
    }));
  };

  const toggleSubjectInAssign = (subj: string) => {
    const current = currentAssign.subjects || [];
    if (current.includes(subj)) {
      setCurrentAssign({ ...currentAssign, subjects: current.filter(s => s !== subj) });
    } else {
      setCurrentAssign({ ...currentAssign, subjects: [...current, subj] });
    }
  };

  const getAvailableSubjects = () => {
    if (currentAssign.level === 'Iniciação' || currentAssign.level === 'Ensino Primário') return DISCIPLINAS_INICIACAO_PRIMARIO;
    if (currentAssign.level === 'Ensino Secundário') return DISCIPLINAS_SECUNDARIO;
    if (currentAssign.level === 'Médio' && currentAssign.course) return CURSOS_MEDIO[currentAssign.course] || [];
    return [];
  };

  const handleEnrollSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const sId = user.schoolId;
    if (editingStudentId) {
      if (!getPermission('edit')) {
        alert("Erro de Permissão: O seu departamento não tem autorização para EDITAR registos!");
        return;
      }
      const updated = students.map(s => s.id === editingStudentId ? { ...s, ...enrollForm } as Student : s);
      updateStudents(updated);
      alert("Matrícula atualizada!");
      setEditingStudentId(null);
    } else {
      if (!getPermission('write')) {
        alert("Erro de Permissão: O seu departamento não tem autorização para ESCREVER / MATRICULAR!");
        return;
      }
      const stdPass = Math.random().toString(36).slice(-8).toUpperCase();
      const pntPass = Math.random().toString(36).slice(-8).toUpperCase();
      const newStd: Student = { ...enrollForm as Student, id: `std-${Date.now()}`, schoolId: sId, cardId: enrollForm.cardId || `TF${Date.now().toString().slice(-6)}`, password: stdPass, parentPassword: pntPass, progress: 0, status: 'active' };
      const updated = [...students, newStd];
      updateStudents(updated);
      setPrintData(newStd);
    }
    setEnrollForm({ level: 'Ensino Primário', grade: '', course: '', academicYear: '2024/2025', name: '', cardId: '', fatherName: '', motherName: '', parentPhone: '', parentPhoneSecondary: '' });
  };

  // --- METODOS DE OPERACAO DE SECRETARIA ---
  const handleSecretariatMatricula = (e: React.FormEvent) => {
    e.preventDefault();
    if (!getPermission('write')) {
      alert("Erro de Permissão: O seu departamento não tem autorização para MATRICULAR alunos!");
      return;
    }
    if (!secMatriculaForm.name.trim()) {
      alert("Por favor, introduza o nome do aluno.");
      return;
    }
    const sId = user?.schoolId || 'demo';
    const accessCode = `TF${Date.now().toString().slice(-6)}`;
    const stdPass = Math.random().toString(36).slice(-8).toUpperCase();
    const pntPass = Math.random().toString(36).slice(-8).toUpperCase();
    
    // Choose grade if empty
    const availableGrades = getGrades(secMatriculaForm.level);
    const selectedGrade = secMatriculaForm.grade || (availableGrades.length > 0 ? availableGrades[0] : '');

    const newStd: Student = {
      id: `std-${Date.now()}`,
      schoolId: sId,
      name: secMatriculaForm.name,
      level: secMatriculaForm.level,
      grade: selectedGrade,
      course: secMatriculaForm.course,
      academicYear: secMatriculaForm.academicYear,
      cardId: accessCode,
      password: stdPass,
      parentPassword: pntPass,
      fatherName: secMatriculaForm.fatherName,
      motherName: secMatriculaForm.motherName,
      parentPhone: secMatriculaForm.parentPhone,
      progress: 0,
      status: 'active'
    };
    
    const updated = [...students, newStd];
    updateStudents(updated);
    
    // Auto confirm enrollment
    const newConfirmed = [...confirmedStudentIds, newStd.id];
    setConfirmedStudentIds(newConfirmed);
    saveToStorage(`tf_confirmed_students_${sId}`, newConfirmed);

    // Record matrícula transaction
    const newRecord: FinanceRecord = {
      id: `fin-${Date.now()}`,
      schoolId: sId,
      type: 'Configuração',
      category: 'Configuração de Pagamento',
      amount: 5000, // Matrícula base fee
      date: new Date().toISOString(),
      studentName: `${newStd.name} (Taxa de Matrícula)`,
      status: 'pago'
    };
    const updatedPayments = [...payments, newRecord];
    setPayments(updatedPayments);
    saveToStorage(`tf_finances_${sId}`, updatedPayments);

    alert(`Matrícula de ${newStd.name} realizada com sucesso!\nCódigo de Acesso: ${accessCode}\nAno Letivo: ${newStd.academicYear}`);
    setSecMatriculaForm({
      name: '',
      level: 'Ensino Primário',
      grade: '',
      course: '',
      academicYear: '2024/2025',
      parentPhone: '',
      fatherName: '',
      motherName: ''
    });
  };

  const handleSecretariatJustifyFalta = (e: React.FormEvent) => {
    e.preventDefault();
    if (!secJustifyForm.studentId || !secJustifyForm.reason.trim()) {
      alert("Selecione um aluno e insira o motivo da justificação.");
      return;
    }
    const targetStudent = students.find(s => s.id === secJustifyForm.studentId);
    if (!targetStudent) return;
    const sId = user?.schoolId || 'demo';
    const newJustification = {
      id: `absj-${Date.now()}`,
      studentId: secJustifyForm.studentId,
      studentName: targetStudent.name,
      date: secJustifyForm.date,
      reason: secJustifyForm.reason,
      approvedBy: 'Secretaria Geral'
    };
    const updated = [...absenceJustifications, newJustification];
    setAbsenceJustifications(updated);
    saveToStorage(`tf_absences_${sId}`, updated);
    alert(`Falta de ${targetStudent.name} para o dia ${secJustifyForm.date} justificada com sucesso!`);
    setSecJustifyForm({ studentId: '', date: new Date().toISOString().split('T')[0], reason: '' });
  };

  const handleSecretariatDocRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!secDocForm.studentId) {
      alert("Selecione o aluno para solicitar o documento.");
      return;
    }
    const targetStudent = students.find(s => s.id === secDocForm.studentId);
    if (!targetStudent) return;
    const sId = user?.schoolId || 'demo';
    const newReq = {
      id: `dreq-${Date.now()}`,
      studentId: secDocForm.studentId,
      studentName: targetStudent.name,
      docType: secDocForm.docType,
      origin: secDocForm.origin,
      date: new Date().toISOString().split('T')[0],
      status: 'Pronto' as const,
      cost: secDocForm.cost
    };
    const updated = [...docRequests, newReq];
    setDocRequests(updated);
    saveToStorage(`tf_doc_requests_${sId}`, updated);

    // Record finance transaction
    const newRecord: FinanceRecord = {
      id: `fin-${Date.now()}`,
      schoolId: sId,
      type: 'Boletim',
      category: 'Pagamento de Boletim de Notas',
      amount: secDocForm.cost,
      date: new Date().toISOString(),
      studentName: `${targetStudent.name} (${secDocForm.docType})`,
      status: 'pago'
    };
    const updatedPayments = [...payments, newRecord];
    setPayments(updatedPayments);
    saveToStorage(`tf_finances_${sId}`, updatedPayments);

    alert(`Documento (${secDocForm.docType}) emitido e pago com sucesso!`);
    setSecDocForm({ studentId: '', docType: 'Declaração de Estudo', origin: 'escola', cost: 1500 });
  };

  const handleSecretariatPayPropina = (e: React.FormEvent) => {
    e.preventDefault();
    if (!secPayPropinaForm.studentId) {
      alert("Selecione um aluno para efetuar o pagamento.");
      return;
    }
    const targetStudent = students.find(s => s.id === secPayPropinaForm.studentId);
    if (!targetStudent) return;

    // Determine normal level cost
    let normalCost = feesConfig.propina_primario;
    if (targetStudent.level === 'Iniciação') normalCost = feesConfig.propina_iniciacao;
    else if (targetStudent.level === 'Ensino Secundário') normalCost = feesConfig.propina_secundario;
    else if (targetStudent.level === 'Médio') normalCost = feesConfig.propina_medio;

    // Apply class overrides
    if (feesConfig.gradeFees && feesConfig.gradeFees[targetStudent.grade] !== undefined) {
      normalCost = feesConfig.gradeFees[targetStudent.grade];
    }
    // Apply course overrides
    if (targetStudent.level === 'Médio' && targetStudent.course && feesConfig.courseFees && feesConfig.courseFees[targetStudent.course] !== undefined) {
      normalCost = feesConfig.courseFees[targetStudent.course];
    }

    const benefit = studentBenefits[targetStudent.id] || { scholarship: 'Sem Bolsa', discount: 0 };
    let scholarshipDeduction = 0;
    if (benefit.scholarship === 'Bolsa Integral 100%') scholarshipDeduction = normalCost;
    else if (benefit.scholarship === 'Bolsa Parcial 50%') scholarshipDeduction = normalCost * 0.5;

    let discountDeduction = (normalCost - scholarshipDeduction) * ((benefit.discount || 0) / 100);
    const finalCost = Math.max(0, normalCost - scholarshipDeduction - discountDeduction);

    const sId = user?.schoolId || 'demo';
    const newRecord: FinanceRecord = {
      id: `fin-${Date.now()}`,
      schoolId: sId,
      type: 'Propina',
      category: 'Pagamento de Propinas',
      amount: finalCost,
      date: new Date().toISOString(),
      studentName: `${targetStudent.name} (${secPayPropinaForm.month}) [${secPayPropinaForm.paymentMethod}]`,
      status: 'pago'
    };

    const updatedPayments = [...payments, newRecord];
    setPayments(updatedPayments);
    saveToStorage(`tf_finances_${sId}`, updatedPayments);
    alert(`Mensalidade de ${secPayPropinaForm.month} de ${targetStudent.name} paga com sucesso! Método: ${secPayPropinaForm.paymentMethod}. Valor cobrado: ${finalCost.toLocaleString()} Kz`);
    setSecPayPropinaForm({ studentId: '', month: 'Janeiro', paymentMethod: 'Dinheiro', additionalNotes: '' });
  };

  const handleSecretariatSellMaterial = (e: React.FormEvent) => {
    e.preventDefault();
    if (secSellMaterialForm.quantity <= 0) {
      alert("A quantidade deve ser maior do que 0.");
      return;
    }
    const targetStudent = students.find(s => s.id === secSellMaterialForm.studentId);
    let unitPrice = feesConfig.folha_prova_preco;
    if (targetStudent && feesConfig.folhasProvaConfig && feesConfig.folhasProvaConfig[targetStudent.grade] !== undefined) {
      unitPrice = feesConfig.folhasProvaConfig[targetStudent.grade];
    } else if (targetStudent && feesConfig.folhasProvaConfig && feesConfig.folhasProvaConfig[targetStudent.level] !== undefined) {
      unitPrice = feesConfig.folhasProvaConfig[targetStudent.level];
    }

    const totalCost = secSellMaterialForm.quantity * unitPrice;
    const sId = user?.schoolId || 'demo';
    const buyerName = targetStudent ? targetStudent.name : 'Venda Avulsa / Geral';

    const newRecord: FinanceRecord = {
      id: `fin-${Date.now()}`,
      schoolId: sId,
      type: 'Folha de Prova',
      category: 'Pagamento de Folha de Provas',
      amount: totalCost,
      date: new Date().toISOString(),
      studentName: `${buyerName} (Folhas de Prova x${secSellMaterialForm.quantity})`,
      status: 'pago'
    };

    const updatedPayments = [...payments, newRecord];
    setPayments(updatedPayments);
    saveToStorage(`tf_finances_${sId}`, updatedPayments);
    alert(`Venda de ${secSellMaterialForm.quantity} folhas de prova registada com sucesso! Total: ${totalCost.toLocaleString()} Kz (Preço Unitário: ${unitPrice} Kz)`);
    setSecSellMaterialForm({ studentId: '', quantity: 10, notes: '' });
  };

  const handleDepMemberSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!depMemberForm.name || !depMemberForm.role) {
      alert("Por favor, preencha o nome e a função do membro.");
      return;
    }
    const sId = user?.schoolId || 'demo';
    const finalPassword = depMemberForm.password?.trim() || '123456';
    if (editingDepMemberId) {
      const updated = depMembers.map(m => m.id === editingDepMemberId ? { ...m, ...depMemberForm, password: finalPassword } as DepartmentMember : m);
      updateDepMembers(updated);
      alert("Membro do departamento atualizado!");
      setEditingDepMemberId(null);
    } else {
      const newMember: DepartmentMember = {
        ...(depMemberForm as DepartmentMember),
        password: finalPassword,
        id: `depm-${Date.now()}`
      };
      const updated = [...depMembers, newMember];
      updateDepMembers(updated);
      alert("Membro cadastrado no departamento!");
    }
    setDepMemberForm({
      departmentId: depMemberForm.departmentId || 'pedagogica',
      name: '',
      role: '',
      email: '',
      phone: '',
      password: ''
    });
  };

  const handleEditDepMember = (member: DepartmentMember) => {
    setEditingDepMemberId(member.id);
    setDepMemberForm(member);
  };

  const handleDeleteDepMember = (id: string) => {
    if (!confirm("Tem a certeza que deseja remover este membro do departamento?")) return;
    const sId = user?.schoolId || 'demo';
    const updated = depMembers.filter(m => m.id !== id);
    updateDepMembers(updated);
    alert("Membro removido!");
  };

  const toggleSection = (section: string) => setExpandedSections(p => p.includes(section) ? p.filter(s => s !== section) : [...p, section]);

  const showStudentToastFeedback = (msg: string) => {
    setStudentToast(msg);
    setTimeout(() => setStudentToast(''), 4000);
  };

  const handleCopyStudentId = (cardId: string) => {
    navigator.clipboard.writeText(cardId);
    setCopiedStudentId(cardId);
    showStudentToastFeedback(`ID ${cardId} copiado com sucesso!`);
    setTimeout(() => setCopiedStudentId(null), 2000);
  };

  const handleSaveEditedStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStudent) return;
    const sId = user?.schoolId || 'demo';
    const updatedList = students.map(s => s.id === editingStudent.id ? editingStudent : s);
    setStudents(updatedList);
    localStorage.setItem(`tf_students_${sId}`, JSON.stringify(updatedList));
    localStorage.setItem('tf_students', JSON.stringify(updatedList));
    saveStudentToFirestore(sId, editingStudent);
    addAuditLog('Registos Académicos', 'STUDENT_UPDATE', `Dados do aluno ${editingStudent.name} (${editingStudent.cardId}) atualizados`);
    setEditingStudent(null);
    showStudentToastFeedback(`Ficha do aluno ${editingStudent.name} atualizada com sucesso!`);
  };

  const handleConfirmDeleteStudent = () => {
    if (!deletingStudent) return;
    const sId = user?.schoolId || 'demo';
    const stdId = deletingStudent.id;
    const stdName = deletingStudent.name;
    const stdCard = deletingStudent.cardId;

    const updatedList = students.filter(s => s.id !== stdId);
    setStudents(updatedList);
    localStorage.setItem(`tf_students_${sId}`, JSON.stringify(updatedList));
    localStorage.setItem('tf_students', JSON.stringify(updatedList));

    // Remove from confirmed list if present
    const updatedConfirmed = confirmedStudentIds.filter(id => id !== stdId);
    setConfirmedStudentIds(updatedConfirmed);
    localStorage.setItem(`tf_confirmed_students_${sId}`, JSON.stringify(updatedConfirmed));

    deleteStudentFromFirestore(sId, stdId);
    addAuditLog('Registos Académicos', 'STUDENT_DELETE', `Aluno ${stdName} (ID: ${stdCard}) removido do sistema.`);
    setDeletingStudent(null);
    showStudentToastFeedback(`Aluno ${stdName} eliminado do diretório com sucesso.`);
  };

  const handleReloadStudentList = async () => {
    const sId = user?.schoolId || 'demo';
    showStudentToastFeedback("A sincronizar dados atualizados do Firestore...");
    try {
      const specific = JSON.parse(localStorage.getItem(`tf_students_${sId}`) || '[]');
      const generic = JSON.parse(localStorage.getItem('tf_students') || '[]');
      const map = new Map<string, Student>();
      generic.forEach((s: Student) => {
        if (s.schoolId === sId || !s.schoolId || sId === 'demo') map.set(s.id, s);
      });
      specific.forEach((s: Student) => map.set(s.id, s));
      const merged = Array.from(map.values());
      setStudents(merged);
      showStudentToastFeedback(`Diretório atualizado! ${merged.length} alunos carregados.`);
    } catch (e) {
      showStudentToastFeedback("Lista recarregada localmente.");
    }
  };

  const handleExportStudentListCSV = () => {
    if (students.length === 0) {
      alert("Não há alunos registados para exportar.");
      return;
    }
    const headers = ["ID Cartao", "Nome Completo", "Nivel", "Classe", "Curso", "Ano Letivo", "BI / NIF", "Encarregado", "Telefone Encarregado", "Estado"];
    const rows = students.map(s => [
      `"${s.cardId || ''}"`,
      `"${(s.name || '').replace(/"/g, '""')}"`,
      `"${s.level || ''}"`,
      `"${s.grade || ''}"`,
      `"${s.course || 'Geral'}"`,
      `"${s.academicYear || ''}"`,
      `"${s.biNumber || s.nif || ''}"`,
      `"${(s.fatherName || s.motherName || 'Encarregado').replace(/"/g, '""')}"`,
      `"${s.parentPhone || s.parentPhoneSecondary || ''}"`,
      `"${confirmedStudentIds.includes(s.id) ? 'Confirmado' : (s.status || 'Ativo')}"`
    ]);

    const csvContent = "\uFEFF" + [headers.join(","), ...rows.map(r => r.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `Diretorio_Alunos_${user?.name || 'Escola'}_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showStudentToastFeedback("Ficheiro CSV exportado com sucesso!");
  };

  const handlePrintStudentListPDF = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert("Por favor, permita pop-ups para imprimir a lista oficial.");
      return;
    }

    const schoolName = user?.name || 'Colégio Teu Futuro';
    const now = new Date().toLocaleDateString('pt-PT');
    const tableRows = students.map((s, idx) => `
      <tr>
        <td style="padding: 8px; border: 1px solid #ddd; text-align: center;">${idx + 1}</td>
        <td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">${s.name}</td>
        <td style="padding: 8px; border: 1px solid #ddd; font-family: monospace; color: #16a34a;">${s.cardId || '-'}</td>
        <td style="padding: 8px; border: 1px solid #ddd;">${s.level}</td>
        <td style="padding: 8px; border: 1px solid #ddd;">${s.grade}</td>
        <td style="padding: 8px; border: 1px solid #ddd;">${s.course || 'Geral'}</td>
        <td style="padding: 8px; border: 1px solid #ddd;">${s.academicYear || '-'}</td>
        <td style="padding: 8px; border: 1px solid #ddd;">${s.parentPhone || '-'}</td>
        <td style="padding: 8px; border: 1px solid #ddd; text-align: center;">${confirmedStudentIds.includes(s.id) ? 'Confirmado' : 'Ativo'}</td>
      </tr>
    `).join('');

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Diretório Oficial de Alunos - ${schoolName}</title>
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; padding: 24px; color: #111; }
            .header { text-align: center; border-bottom: 2px solid #16a34a; padding-bottom: 12px; margin-bottom: 20px; }
            .header h1 { margin: 0; font-size: 24px; color: #16a34a; text-transform: uppercase; }
            .header p { margin: 4px 0 0; color: #666; font-size: 13px; font-weight: bold; }
            .meta { display: flex; justify-content: space-between; font-size: 12px; margin-bottom: 14px; font-weight: bold; }
            table { width: 100%; border-collapse: collapse; font-size: 11px; }
            th { background-color: #f3f4f6; padding: 8px; border: 1px solid #ddd; text-align: left; text-transform: uppercase; font-size: 10px; }
            tr:nth-child(even) { background-color: #fafafa; }
            .footer { margin-top: 30px; text-align: right; font-size: 11px; color: #888; border-top: 1px solid #ddd; padding-top: 8px; }
            @media print {
              button { display: none; }
            }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>${schoolName}</h1>
            <p>DIRETÓRIO OFICIAL DE ALUNOS MATRICULADOS E CONFIRMADOS</p>
          </div>
          <div class="meta">
            <span><strong>Total de Alunos Registados:</strong> ${students.length}</span>
            <span><strong>Data de Emissão:</strong> ${now}</span>
          </div>
          <table>
            <thead>
              <tr>
                <th style="text-align: center;">#</th>
                <th>Nome Completo</th>
                <th>ID Cartão</th>
                <th>Nível</th>
                <th>Classe</th>
                <th>Curso</th>
                <th>Ano Letivo</th>
                <th>Encarregado</th>
                <th style="text-align: center;">Estado</th>
              </tr>
            </thead>
            <tbody>
              ${tableRows}
            </tbody>
          </table>
          <div class="footer">
            Documento emitido pelo Sistema de Gestão Escolar Teu Futuro.
          </div>
          <script>
            window.onload = function() { window.print(); };
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-8 bg-gray-50 min-h-screen relative">
      {/* Toast Notification */}
      {studentToast && (
        <div className="fixed bottom-6 right-6 z-[120] bg-gray-900 text-white px-5 py-3.5 rounded-2xl shadow-2xl flex items-center gap-3 border border-gray-800 animate-in fade-in slide-in-from-bottom-5">
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
          <span className="text-xs font-bold">{studentToast}</span>
          <button onClick={() => setStudentToast('')} className="text-gray-400 hover:text-white ml-2 text-xs">✕</button>
        </div>
      )}

      {printData && (
        <div className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm p-4 md:p-10 overflow-y-auto flex items-center justify-center">
          <div className="max-w-2xl w-full mx-auto border border-gray-200 p-8 rounded-[2.5rem] space-y-6 bg-white shadow-2xl">
             <div className="text-center space-y-1">
               <h1 className="text-3xl font-black text-emerald-600 uppercase tracking-tight">Teu Futuro</h1>
               <p className="text-gray-500 font-black uppercase tracking-widest text-xs">Ficha Oficial de Matrícula Escolar</p>
             </div>
             <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-gray-50 p-6 rounded-2xl border border-gray-100">
                <div><label className="text-[10px] font-black text-gray-400 uppercase">Nome do Aluno</label><p className="font-black text-gray-900">{printData.name}</p></div>
                <div><label className="text-[10px] font-black text-gray-400 uppercase">ID de Acesso / Cartão</label><p className="font-mono font-black text-base text-emerald-700">{printData.cardId}</p></div>
                <div><label className="text-[10px] font-black text-gray-400 uppercase">Nível / Classe</label><p className="font-bold text-gray-800 text-xs">{printData.level} • {printData.grade}</p></div>
                <div><label className="text-[10px] font-black text-gray-400 uppercase">Curso</label><p className="font-bold text-gray-800 text-xs">{printData.course || 'Ensino Geral'}</p></div>
                <div><label className="text-[10px] font-black text-gray-400 uppercase">Ano Letivo</label><p className="font-bold text-gray-800 text-xs">{printData.academicYear || '-'}</p></div>
                <div><label className="text-[10px] font-black text-gray-400 uppercase">BI / NIF</label><p className="font-mono font-bold text-gray-800 text-xs">{printData.biNumber || printData.nif || 'Não informado'}</p></div>
                <div><label className="text-[10px] font-black text-gray-400 uppercase">Encarregado</label><p className="font-bold text-gray-800 text-xs">{printData.fatherName || printData.motherName || 'Encarregado'}</p></div>
                <div><label className="text-[10px] font-black text-gray-400 uppercase">Telefone</label><p className="font-mono font-bold text-gray-800 text-xs">{printData.parentPhone || '-'}</p></div>
             </div>
             <div className="flex gap-3">
               <button onClick={() => window.print()} className="flex-1 py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-black text-xs uppercase tracking-wider transition-all">Imprimir Ficha</button>
               <button onClick={() => setPrintData(null)} className="px-6 py-3.5 bg-gray-900 hover:bg-black text-white rounded-xl font-black text-xs uppercase tracking-wider transition-all">Fechar</button>
             </div>
          </div>
        </div>
      )}

      {/* Modal de Edição de Aluno */}
      {editingStudent && (
        <div className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm p-4 md:p-10 overflow-y-auto flex items-center justify-center">
          <div className="max-w-3xl w-full bg-white rounded-[2.5rem] p-8 shadow-2xl border border-gray-100 max-h-[90vh] overflow-y-auto space-y-6 animate-in zoom-in-95">
            <div className="flex justify-between items-center border-b pb-4">
              <div>
                <h3 className="text-xl font-black text-gray-900">Editar Ficha do Aluno</h3>
                <p className="text-xs text-gray-500 font-medium">Atualize os dados cadastrais e académicos do aluno</p>
              </div>
              <button 
                onClick={() => setEditingStudent(null)} 
                className="w-9 h-9 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-500 flex items-center justify-center transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEditedStudent} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-black uppercase text-gray-500 mb-1">Nome Completo *</label>
                  <input
                    type="text"
                    required
                    value={editingStudent.name}
                    onChange={e => setEditingStudent({ ...editingStudent, name: e.target.value })}
                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-bold focus:bg-white focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-black uppercase text-gray-500 mb-1">ID de Cartão / Acesso</label>
                  <input
                    type="text"
                    value={editingStudent.cardId}
                    onChange={e => setEditingStudent({ ...editingStudent, cardId: e.target.value })}
                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-mono font-bold text-emerald-700 focus:bg-white focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-black uppercase text-gray-500 mb-1">Nível de Ensino</label>
                  <select
                    value={editingStudent.level}
                    onChange={e => setEditingStudent({ ...editingStudent, level: e.target.value as EducationLevel, grade: getGrades(e.target.value)[0] || '' })}
                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-bold focus:bg-white outline-none"
                  >
                    <option value="Iniciação">Iniciação</option>
                    <option value="Ensino Primário">Ensino Primário</option>
                    <option value="Ensino Secundário">Ensino Secundário (Iº Ciclo)</option>
                    <option value="Médio">Ensino Médio / Técnico (IIº Ciclo)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-black uppercase text-gray-500 mb-1">Classe</label>
                  <select
                    value={editingStudent.grade}
                    onChange={e => setEditingStudent({ ...editingStudent, grade: e.target.value })}
                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-bold focus:bg-white outline-none"
                  >
                    {getGrades(editingStudent.level).map(g => (
                      <option key={g} value={g}>{g}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-black uppercase text-gray-500 mb-1">Curso / Área</label>
                  {normalizeEducationLevel(editingStudent.level) === 'Médio' ? (
                    <select
                      value={editingStudent.course || ''}
                      onChange={e => setEditingStudent({ ...editingStudent, course: e.target.value })}
                      className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-bold focus:bg-white outline-none"
                    >
                      <option value="">Selecione um curso...</option>
                      {Object.keys(CURSOS_MEDIO).map(c => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type="text"
                      value={editingStudent.course || 'Ensino Geral'}
                      onChange={e => setEditingStudent({ ...editingStudent, course: e.target.value })}
                      className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-bold focus:bg-white outline-none"
                    />
                  )}
                </div>

                <div>
                  <label className="block text-[10px] font-black uppercase text-gray-500 mb-1">Ano Letivo</label>
                  <select
                    value={editingStudent.academicYear || '2024/2025'}
                    onChange={e => setEditingStudent({ ...editingStudent, academicYear: e.target.value })}
                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-bold focus:bg-white outline-none"
                  >
                    {ANO_LETIVO_OPTIONS.map(y => (
                      <option key={y} value={y}>{y}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-black uppercase text-gray-500 mb-1">BI / NIF</label>
                  <input
                    type="text"
                    value={editingStudent.biNumber || editingStudent.nif || ''}
                    onChange={e => setEditingStudent({ ...editingStudent, biNumber: e.target.value, nif: e.target.value })}
                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-bold focus:bg-white outline-none"
                    placeholder="Nº de BI ou NIF"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-black uppercase text-gray-500 mb-1">Telefone do Encarregado</label>
                  <input
                    type="text"
                    value={editingStudent.parentPhone || ''}
                    onChange={e => setEditingStudent({ ...editingStudent, parentPhone: e.target.value })}
                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-bold focus:bg-white outline-none"
                    placeholder="+244 9..."
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-black uppercase text-gray-500 mb-1">Nome do Pai</label>
                  <input
                    type="text"
                    value={editingStudent.fatherName || ''}
                    onChange={e => setEditingStudent({ ...editingStudent, fatherName: e.target.value })}
                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-bold focus:bg-white outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-black uppercase text-gray-500 mb-1">Nome da Mãe</label>
                  <input
                    type="text"
                    value={editingStudent.motherName || ''}
                    onChange={e => setEditingStudent({ ...editingStudent, motherName: e.target.value })}
                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-bold focus:bg-white outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t">
                <button
                  type="button"
                  onClick={() => setEditingStudent(null)}
                  className="px-5 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl text-xs font-black uppercase tracking-wider transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black uppercase tracking-wider transition-all shadow-md active:scale-95"
                >
                  Guardar Alterações
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal de Confirmação de Eliminação */}
      {deletingStudent && (
        <div className="fixed inset-0 z-[110] bg-black/60 backdrop-blur-sm p-4 flex items-center justify-center">
          <div className="max-w-md w-full bg-white rounded-3xl p-6 shadow-2xl border border-gray-100 space-y-4 animate-in zoom-in-95">
            <div className="w-12 h-12 rounded-2xl bg-red-100 text-red-600 flex items-center justify-center mx-auto">
              <Trash2 className="w-6 h-6" />
            </div>
            <div className="text-center space-y-2">
              <h3 className="text-lg font-black text-gray-900">Eliminar Aluno do Diretório?</h3>
              <p className="text-xs text-gray-500 font-medium">
                Tem a certeza que deseja eliminar o aluno <strong className="text-gray-900">{deletingStudent.name}</strong> ({deletingStudent.cardId})? Esta ação removerá o registo local e do Firestore.
              </p>
            </div>
            <div className="flex gap-3 pt-2">
              <button
                onClick={() => setDeletingStudent(null)}
                className="flex-1 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl text-xs font-black uppercase transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={handleConfirmDeleteStudent}
                className="flex-1 py-3 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-black uppercase transition-all shadow-lg active:scale-95"
              >
                Sim, Eliminar
              </button>
            </div>
          </div>
        </div>
      )}

      {selectedStudentForQr && (
        <StudentQrModal
          student={selectedStudentForQr}
          onClose={() => setSelectedStudentForQr(null)}
        />
      )}

      <header className="mb-10 flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="flex flex-wrap items-center gap-4">
          <div className="bg-green-600 text-white w-12 h-12 rounded-2xl flex items-center justify-center font-black text-xl shadow-lg animate-pulse">TF</div>
          <div>
            <h1 className="text-2xl font-black text-gray-900 tracking-tight uppercase">
              {user?.isMember && user?.departmentId === 'secretaria'
                ? `Membro: ${user?.name} • Departamento da Secretaria`
                : user?.isMember
                ? `Membro: ${user?.name} • ${DEPARTMENTS.find(d => d.id === user?.departmentId)?.name || 'Departamento'}`
                : user?.name}
            </h1>
          </div>
          <OfflineSyncBadge schoolId={user?.schoolId || user?.id} userId={user?.id} />
          {!user?.isMember && (
            <button
              onClick={() => downloadSchoolReport(user?.name || 'Escola', user?.plan || 'Profissional', schoolSettings, students, teachers)}
              className="bg-emerald-600 text-white px-4 py-2.5 rounded-xl text-[10px] font-black uppercase hover:bg-emerald-700 transition shadow-md flex items-center gap-1.5 active:scale-95"
              title="Descarregar relatório de performance administrativa em PDF"
            >
              <FileDown className="w-3.5 h-3.5" /> Relatório PDF
            </button>
          )}
        </div>
        <div className="flex flex-wrap justify-center gap-2">
          {isSchoolAdmin ? (
            // School Admin (SCHOOL_ADMIN) sees core admin tabs
            ['main', 'academic_config', 'guardian_triggers', 'departments', 'recruitment', 'teachers', 'students', 'pautas', 'gallery', 'communication', 'settings'].map(tab => (
              <button key={tab} onClick={() => setActiveTab(tab as any)} className={`px-4 py-2 rounded-xl text-[10px] font-black transition-all uppercase tracking-tight ${activeTab === tab ? 'bg-gray-900 text-white shadow-lg' : 'bg-white text-gray-400 hover:bg-gray-100'}`}>
                {tab === 'main' ? 'Início' : tab === 'academic_config' ? '⚙️ Config. Académica' : tab === 'guardian_triggers' ? '🔔 Notificações Encarregados' : tab === 'departments' ? 'Departamentos' : tab === 'recruitment' ? '👨‍🏫 Recrutamento' : tab === 'pedagogical_dashboard' ? 'Painel Pedagógico' : tab === 'teachers' ? 'Professores' : tab === 'students' ? 'Alunos' : tab === 'pautas' ? 'Pautas de Notas' : tab === 'gallery' ? '📸 Galeria & Eventos' : tab === 'communication' ? 'Chat' : tab === 'patrimonio' ? 'Património' : 'Definições'}
              </button>
            ))
          ) : (
            // If user is a MEMBER or non-SCHOOL_ADMIN, show tabs based on dynamic department permissions.
            user?.departmentId !== 'secretaria' && user?.departmentId !== 'seguranca' && (
              ['main', 'guardian_triggers', 'departments', 'recruitment', 'pedagogical_dashboard', 'teachers', 'students', 'pautas', 'gallery', 'communication', 'patrimonio']
                .filter(tab => {
                  if (tab === 'academic_config') return false; // Strictly restricted to SCHOOL_ADMIN
                  if (user?.departmentId === 'pedagogica') {
                    return ['pedagogical_dashboard', 'guardian_triggers', 'recruitment', 'teachers', 'students', 'pautas', 'gallery', 'communication'].includes(tab);
                  }
                  if (user?.departmentId === 'administrativa') {
                    return ['main', 'guardian_triggers', 'recruitment', 'teachers', 'students', 'pautas', 'gallery', 'departments'].includes(tab);
                  }
                  if (user?.departmentId === 'rh') {
                    return ['departments', 'recruitment'].includes(tab);
                  }
                  if (user?.departmentId === 'patrimonio') {
                    return ['patrimonio'].includes(tab);
                  }
                  return ['main', 'guardian_triggers', 'recruitment', 'teachers', 'students', 'gallery', 'communication'].includes(tab);
                })
                .map(tab => (
                  <button key={tab} onClick={() => setActiveTab(tab as any)} className={`px-4 py-2 rounded-xl text-[10px] font-black transition-all uppercase tracking-tight ${activeTab === tab ? 'bg-gray-900 text-white shadow-lg' : 'bg-white text-gray-400 hover:bg-gray-100'}`}>
                    {tab === 'main' ? 'Início' : tab === 'academic_config' ? '⚙️ Config. Académica' : tab === 'guardian_triggers' ? '🔔 Notificações Encarregados' : tab === 'departments' ? 'Departamentos' : tab === 'recruitment' ? '👨‍🏫 Recrutamento' : tab === 'pedagogical_dashboard' ? 'Painel Pedagógico' : tab === 'teachers' ? 'Professores' : tab === 'students' ? 'Alunos' : tab === 'pautas' ? 'Pautas de Notas' : tab === 'gallery' ? '📸 Galeria & Eventos' : tab === 'communication' ? 'Chat' : tab === 'patrimonio' ? 'Património' : 'Definições'}
                  </button>
                ))
            )
          )}
        </div>
      </header>

      {activeTab === 'guardian_triggers' && (
        <GuardianNotificationTriggerConsole
          schoolId={user?.schoolId || 'demo'}
          schoolName={user?.name || 'Minha Escola'}
          students={students}
          currentUserRole={user?.role || 'admin'}
        />
      )}

      {activeTab === 'recruitment' && (
        <TeacherRecruitmentConsole
          school={{ id: user?.schoolId || 'demo', name: user?.name || 'Minha Escola' }}
          currentTeachers={teachers}
          setTeachers={setTeachers}
        />
      )}

      {activeTab === 'academic_config' && isSchoolAdmin && (
        <AcademicConfigConsole
          schoolId={user?.schoolId || 'demo'}
          schoolName={user?.name || 'Minha Escola'}
          canManage={getPermission('write')}
        />
      )}

      {activeTab === 'academic_config' && !isSchoolAdmin && (
        <div className="bg-red-50 border border-red-200 text-red-800 p-8 rounded-3xl text-center my-8 shadow-sm">
          <span className="text-3xl mb-2 block">🔒</span>
          <h3 className="text-base font-black uppercase tracking-tight">Acesso Restrito - Permissão Insuficiente</h3>
          <p className="text-xs font-medium text-red-600 mt-2 max-w-lg mx-auto">
            Apenas utilizadores com a função <strong>SCHOOL_ADMIN</strong> (Administrador da Escola) possuem autorização para aceder e alterar as ferramentas de Configuração Académica.
          </p>
        </div>
      )}

      {activeTab === 'gallery' && (
        <SchoolGalleryConsole
          schoolId={user?.schoolId || 'demo'}
          schoolName={user?.name || 'Minha Escola'}
          canManage={getPermission('write')}
        />
      )}

      {activeTab === 'pautas' && (
        <div className="bg-white p-8 rounded-[2.5rem] shadow-xl border border-gray-100">
          <PautaConsole 
            currentSchool={{ id: user?.schoolId || 'demo', name: user?.name || 'Minha Escola' } as any} 
            isAdmin={false} 
            allStudents={students}
            addAuditLog={(action, category, details) => addAuditLog(category, action, details)}
          />
        </div>
      )}

      {activeTab === 'pedagogical_dashboard' && (
        <PedagogicalDashboard
          user={user}
          teachers={teachers}
          students={students}
          addAuditLog={addAuditLog}
        />
      )}

      {activeTab === 'teachers' && (
        <div className="grid lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5 bg-white p-8 rounded-[2.5rem] shadow-xl border border-gray-100 h-fit">
            <h3 className="text-xl font-black mb-6">{editingTeacherId ? 'Editar Docente' : 'Novo Docente'}</h3>
            <form onSubmit={handleTeacherSubmit} className="space-y-4">
              <InputGroup label="Nome Completo" value={teacherForm.name} onChange={v => setTeacherForm({...teacherForm, name: v})} />
              <div className="grid grid-cols-2 gap-4">
                <InputGroup label="Email / Login" value={teacherForm.email} onChange={v => setTeacherForm({...teacherForm, email: v})} />
                <InputGroup label="Senha" type="password" value={teacherForm.password} onChange={v => setTeacherForm({...teacherForm, password: v})} />
              </div>
              
              <div className="p-6 bg-gray-50 rounded-3xl border border-gray-100 space-y-4 mt-6">
                <p className="text-[10px] font-black uppercase text-gray-400 tracking-widest text-center">Atribuir Classe & Disciplinas</p>
                <div className="grid grid-cols-2 gap-3">
                  <select className="p-4 bg-white border border-gray-200 rounded-2xl text-[10px] font-bold" value={currentAssign.level} onChange={e => setCurrentAssign({...currentAssign, level: e.target.value as any, grade: '', course: '', subjects: []})}>
                    <option value="Iniciação">Iniciação</option>
                    <option value="Ensino Primário">Primário</option>
                    <option value="Ensino Secundário">Secundário</option>
                    <option value="Médio">Médio</option>
                  </select>
                  <select className="p-4 bg-white border border-gray-200 rounded-2xl text-[10px] font-bold" value={currentAssign.grade} onChange={e => setCurrentAssign({...currentAssign, grade: e.target.value})}>
                    <option value="">Classe...</option>
                    {getGrades(currentAssign.level).map(g => <option key={g} value={g}>{g}</option>)}
                  </select>
                </div>

                {currentAssign.level === 'Médio' && (
                  <select className="w-full p-4 bg-white border border-gray-200 rounded-2xl text-[10px] font-bold" value={currentAssign.course} onChange={e => setCurrentAssign({...currentAssign, course: e.target.value, subjects: []})}>
                    <option value="">Selecione o Curso...</option>
                    {Object.keys(CURSOS_MEDIO).map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                )}

                <div className="space-y-2">
                   <p className="text-[9px] font-black text-gray-400 uppercase tracking-tight mb-2">Selecione as Disciplinas:</p>
                   <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto pr-2 custom-scrollbar">
                      {getAvailableSubjects().map(subj => (
                        <button 
                          key={subj} 
                          type="button" 
                          onClick={() => toggleSubjectInAssign(subj)}
                          className={`flex items-center gap-2 p-3 rounded-xl border text-[9px] font-black transition-all text-left ${
                            currentAssign.subjects?.includes(subj) ? 'bg-indigo-600 text-white border-indigo-600 shadow-md' : 'bg-white text-gray-500 border-gray-100 hover:bg-gray-100'
                          }`}
                        >
                          <span className="w-3 h-3 border-2 rounded-sm border-current flex items-center justify-center">
                            {currentAssign.subjects?.includes(subj) && '✓'}
                          </span>
                          {subj}
                        </button>
                      ))}
                   </div>
                </div>
                <button type="button" onClick={addAssignment} className="w-full py-4 bg-indigo-600 text-white rounded-2xl text-[10px] font-black uppercase hover:bg-indigo-700 transition-all shadow-lg">Adicionar Atribuição</button>
              </div>

              <div className="flex flex-wrap gap-2 py-4">
                {teacherForm.assignments?.map((a, i) => (
                  <div key={i} className="flex flex-col p-3 bg-indigo-50 border border-indigo-100 rounded-2xl relative shadow-sm min-w-[120px]">
                    <button type="button" onClick={() => removeAssignment(i)} className="absolute -top-1 -right-1 bg-red-500 text-white w-5 h-5 rounded-full text-xs font-black flex items-center justify-center">×</button>
                    <span className="text-[8px] font-black text-indigo-400 uppercase leading-none mb-1">{a.level}</span>
                    <span className="text-[10px] font-black text-gray-900">{a.grade}</span>
                    <span className="text-[7px] text-gray-500 font-bold">{a.subjects.length} Disciplinas</span>
                  </div>
                ))}
              </div>

              <button className="w-full py-5 bg-gray-900 text-white font-black rounded-2xl uppercase tracking-widest text-xs shadow-xl mt-4">
                {editingTeacherId ? 'Guardar Alterações' : 'Concluir Cadastro'}
              </button>
            </form>
          </div>
          
          <div className="lg:col-span-7 bg-white rounded-[2.5rem] shadow-xl border border-gray-100 overflow-hidden">
            <div className="p-6 bg-gray-50 border-b flex justify-between items-center">
              <h3 className="font-black text-xs uppercase tracking-widest text-gray-400">Diretório de Docentes</h3>
              <span className="text-[10px] bg-indigo-50 text-indigo-600 px-3 py-1 rounded-full font-black uppercase">{teachers.length} Professores</span>
            </div>
            <table className="w-full text-left">
               <thead className="text-[9px] font-black uppercase text-gray-400 border-b bg-white">
                 <tr><th className="p-5">Professor</th><th className="p-5">Turmas & Disciplinas</th><th className="p-5 text-right">Ações</th></tr>
               </thead>
               <tbody className="divide-y divide-gray-50">
                 {teachers.map(t => (
                   <tr key={t.id} className="hover:bg-gray-50 transition-colors">
                     <td className="p-5">
                        <div className="font-bold text-gray-900 text-sm">{t.name}</div>
                        <div className="text-[10px] text-gray-400">{t.email}</div>
                     </td>
                     <td className="p-5">
                        <div className="flex flex-wrap gap-1">
                          {t.assignments.map((a, idx) => (
                            <div key={idx} className="bg-white px-2 py-1 rounded-lg text-[8px] font-black text-indigo-600 border border-indigo-100" title={a.subjects.join(', ')}>
                               {a.grade} ({a.subjects.length} disc.)
                            </div>
                          ))}
                        </div>
                     </td>
                     <td className="p-5 text-right">
                        <button onClick={() => { setEditingTeacherId(t.id); setTeacherForm(t); }} className="text-indigo-600 font-black text-[10px] uppercase hover:bg-indigo-50 px-3 py-1 rounded-lg transition-colors">Editar</button>
                     </td>
                   </tr>
                 ))}
               </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'departments' && (
        <>
          {!user?.isMember && viewingConsole && (
            <div className="mb-6 bg-gray-900 text-white p-6 rounded-[2rem] shadow-xl flex flex-col sm:flex-row justify-between items-center gap-4 animate-fade-in">
              <div className="text-left">
                <span className="text-[9px] font-black bg-green-500 text-white px-3 py-1 rounded-full uppercase">Modo de Consulta (Director Geral)</span>
                <h2 className="text-base font-black uppercase mt-1">Consola Operacional: {DEPARTMENTS.find(d => d.id === activeDepartmentId)?.name}</h2>
              </div>
              <button
                onClick={() => setViewingConsole(false)}
                className="px-5 py-2.5 bg-white hover:bg-gray-100 text-gray-900 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all shadow-md active:scale-95 cursor-pointer"
              >
                ⬅ Voltar para Gestão de Membros
              </button>
            </div>
          )}
          {renderDepartmentsTab()}
          {false && (
            activeDepartmentId === 'seguranca' ? (
              (!user?.isMember || user?.departmentId === 'seguranca') ? (
            <SecurityConsole
              user={user}
              students={students}
              payments={payments}
              addAuditLog={addAuditLog}
            />
          ) : (
            <div className="bg-white p-12 rounded-[2.5rem] border border-gray-100 shadow-xl text-center max-w-2xl mx-auto space-y-6 my-10 animate-fade-in">
              <div className="w-20 h-20 bg-red-50 text-red-600 rounded-full flex items-center justify-center text-4xl mx-auto border border-red-100">
                🔒
              </div>
              <div>
                <h2 className="text-2xl font-black text-gray-900 uppercase tracking-tight">Acesso Restrito</h2>
                <p className="text-xs text-indigo-600 font-bold uppercase tracking-widest mt-1">Departamento de Segurança & Permissões</p>
              </div>
              <p className="text-gray-500 font-medium text-sm max-w-md mx-auto leading-relaxed">
                Apenas os membros registados e autorizados do <strong>Departamento de Segurança</strong> têm permissão de acesso à portaria de escanear cartões e registos de frequência.
              </p>
              <div className="pt-4">
                <button 
                  onClick={() => setActiveDepartmentId(user?.departmentId || 'pedagogica')} 
                  className="px-6 py-3 bg-gray-900 hover:bg-black text-white rounded-xl text-xs font-black uppercase transition-all shadow-md"
                >
                  Voltar ao meu Departamento
                </button>
              </div>
            </div>
          )
        ) : activeDepartmentId === 'rh' ? (
          (!user?.isMember || user?.departmentId === 'rh') ? (
            <RhConsole
              user={user}
              addAuditLog={addAuditLog}
              teachers={teachers}
              setTeachers={updateTeachers}
              depMembers={depMembers}
              setDepMembers={updateDepMembers}
            />
          ) : (
            <div className="bg-white p-12 rounded-[2.5rem] border border-gray-100 shadow-xl text-center max-w-2xl mx-auto space-y-6 my-10 animate-fade-in">
              <div className="w-20 h-20 bg-red-50 text-red-600 rounded-full flex items-center justify-center text-4xl mx-auto border border-red-100">
                🔒
              </div>
              <div>
                <h2 className="text-2xl font-black text-gray-900 uppercase tracking-tight">Acesso Restrito</h2>
                <p className="text-xs text-indigo-600 font-bold uppercase tracking-widest mt-1">Recursos Humanos & Permissões</p>
              </div>
              <p className="text-gray-500 font-medium text-sm max-w-md mx-auto leading-relaxed">
                Apenas os membros registados e autorizados do <strong>Departamento de Recursos Humanos</strong> têm permissão de acesso a fichas de colaboradores, contratos e folhas de salários.
              </p>
              <div className="pt-4">
                <button 
                  onClick={() => setActiveDepartmentId(user?.departmentId || 'pedagogica')} 
                  className="px-6 py-3 bg-gray-900 hover:bg-black text-white rounded-xl text-xs font-black uppercase transition-all shadow-md"
                >
                  Voltar ao meu Departamento
                </button>
              </div>
            </div>
          )
        ) : activeDepartmentId === 'pedagogica' ? (
          (!user?.isMember || user?.departmentId === 'pedagogica') ? (
            <PedagogicalConsole
              user={user}
              addAuditLog={addAuditLog}
              teachers={teachers}
              setTeachers={updateTeachers}
              students={students}
            />
          ) : (
            <div className="bg-white p-12 rounded-[2.5rem] border border-gray-100 shadow-xl text-center max-w-2xl mx-auto space-y-6 my-10 animate-fade-in">
              <div className="w-20 h-20 bg-red-50 text-red-600 rounded-full flex items-center justify-center text-4xl mx-auto border border-red-100">
                🔒
              </div>
              <div>
                <h2 className="text-2xl font-black text-gray-900 uppercase tracking-tight">Acesso Restrito</h2>
                <p className="text-xs text-indigo-600 font-bold uppercase tracking-widest mt-1">Direcção Pedagógica & Currículo</p>
              </div>
              <p className="text-gray-500 font-medium text-sm max-w-md mx-auto leading-relaxed">
                Apenas os membros autorizados da <strong>Sub-Direção Pedagógica</strong> têm permissão de acesso ao planeamento pedagógico, pautas e controle curricular.
              </p>
              <div className="pt-4">
                <button 
                  onClick={() => setActiveDepartmentId(user?.departmentId || 'pedagogica')} 
                  className="px-6 py-3 bg-gray-900 hover:bg-black text-white rounded-xl text-xs font-black uppercase transition-all shadow-md"
                >
                  Voltar ao meu Departamento
                </button>
              </div>
            </div>
          )
        ) : activeDepartmentId === 'secretaria' ? (
          (!user?.isMember || user?.departmentId === 'secretaria') ? (
            <SecretariatConsole
              user={user}
              students={students}
              setStudents={updateStudents}
              confirmedStudentIds={confirmedStudentIds}
              setConfirmedStudentIds={setConfirmedStudentIds}
              payments={payments}
              setPayments={setPayments}
              docRequests={docRequests}
              setDocRequests={setDocRequests}
              absenceJustifications={absenceJustifications}
              setAbsenceJustifications={setAbsenceJustifications}
              studentBenefits={studentBenefits}
              setStudentBenefits={setStudentBenefits}
              depMembers={depMembers}
              setDepMembers={updateDepMembers}
              activeDepartmentId={activeDepartmentId}
              setActiveDepartmentId={setActiveDepartmentId}
              feesConfig={feesConfig}
              setFeesConfig={setFeesConfig}
              schoolSettings={schoolSettings}
              addAuditLog={addAuditLog}
            />
          ) : (
            <div className="bg-white p-12 rounded-[2.5rem] border border-gray-100 shadow-xl text-center max-w-2xl mx-auto space-y-6 my-10 animate-fade-in">
              <div className="w-20 h-20 bg-red-50 text-red-600 rounded-full flex items-center justify-center text-4xl mx-auto border border-red-100">
                🔒
              </div>
              <div>
                <h2 className="text-2xl font-black text-gray-900 uppercase tracking-tight">Acesso Restrito</h2>
                <p className="text-xs text-indigo-600 font-bold uppercase tracking-widest mt-1">Departamento de Segurança & Permissões</p>
              </div>
              <p className="text-gray-500 font-medium text-sm max-w-md mx-auto leading-relaxed">
                Apenas os membros registados e autorizados da <strong>Secretaria</strong> têm permissão de acesso às ferramentas de Atendimento Geral, Fluxo de Caixa, Controle Financeiro e Gestão de Propinas.
              </p>
              <div className="pt-4">
                <button 
                  onClick={() => setActiveDepartmentId(user?.departmentId || 'pedagogica')} 
                  className="px-6 py-3 bg-gray-900 hover:bg-black text-white rounded-xl text-xs font-black uppercase transition-all shadow-md"
                >
                  Voltar ao meu Departamento
                </button>
              </div>
            </div>
          )
        ) : false ? (
          /* ==========================================================
             NOVO CANVAS DA SECRETARIA - CONSOLA OPERACIONAL COMPLETA
             ========================================================== */
          <div className="grid lg:grid-cols-12 gap-8">
            {/* COLUNA ESQUERDA (3 COLS): NAVEGADOR DE DEPARTAMENTOS & QUADRO RAPIDO */}
            <div className="lg:col-span-3 space-y-6">
              <div className="bg-white p-6 rounded-[2rem] shadow-xl border border-gray-100">
                <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-4">Departamentos</h3>
                <div className="space-y-2">
                  {DEPARTMENTS.map(dept => {
                    const count = depMembers.filter(m => m.departmentId === dept.id).length;
                    const isActive = activeDepartmentId === dept.id;
                    return (
                      <button
                        key={dept.id}
                        onClick={() => {
                          setActiveDepartmentId(dept.id);
                          setDepMemberForm(prev => ({ ...prev, departmentId: dept.id }));
                        }}
                        className={`w-full flex items-center justify-between p-3.5 rounded-xl text-left transition-all ${
                          isActive 
                            ? 'bg-gray-900 text-white shadow-lg' 
                            : 'bg-gray-50 text-gray-700 hover:bg-gray-100'
                        }`}
                      >
                        <span className="text-xs font-black uppercase tracking-tight">{dept.name}</span>
                        <span className={`text-[9px] font-black px-2 py-0.5 rounded-full ${isActive ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-600'}`}>{count}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* MEMBROS DA SECRETARIA CARD RAPIDO */}
              <div className="bg-white p-6 rounded-[2rem] shadow-xl border border-gray-100">
                <div className="flex justify-between items-center mb-4 border-b pb-2">
                  <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Equipa Secretaria</h3>
                  <button 
                    onClick={() => {
                      const name = prompt("Nome do Membro:");
                      const role = prompt("Cargo (Ex: Atendente, Secretária Geral):");
                      if (name && role) {
                        const sId = user?.schoolId || 'demo';
                        const newM: DepartmentMember = { id: `depm-${Date.now()}`, schoolId: sId, departmentId: 'secretaria', name, role, email: `${name.toLowerCase().replace(/\s+/g, '')}@escola.ao` };
                        const updated = [...depMembers, newM];
                        setDepMembers(updated);
                        saveToStorage(`tf_dep_members_${sId}`, updated);
                      }
                    }} 
                    className="text-[9px] font-black text-green-600 uppercase hover:underline"
                  >
                    + Adicionar
                  </button>
                </div>
                <div className="space-y-3 max-h-56 overflow-y-auto pr-1">
                  {depMembers.filter(m => m.departmentId === 'secretaria').length === 0 ? (
                    <p className="text-[10px] italic text-gray-400">Nenhum membro registado.</p>
                  ) : (
                    depMembers.filter(m => m.departmentId === 'secretaria').map(m => (
                      <div key={m.id} className="flex justify-between items-center bg-gray-50 p-3 rounded-lg border border-gray-100">
                        <div>
                          <p className="text-xs font-black text-gray-900 leading-tight">{m.name}</p>
                          <p className="text-[9px] text-indigo-600 font-bold uppercase">{m.role}</p>
                        </div>
                        <button 
                          onClick={() => {
                            if (confirm("Remover este membro?")) {
                              const sId = user?.schoolId || 'demo';
                              const updated = depMembers.filter(x => x.id !== m.id);
                              setDepMembers(updated);
                              saveToStorage(`tf_dep_members_${sId}`, updated);
                            }
                          }}
                          className="text-red-500 text-xs hover:text-red-700 p-1"
                        >
                          ×
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* COLUNA DIREITA (9 COLS): CONSOLA OPERACIONAL INTEGRADA */}
            <div className="lg:col-span-9 bg-white rounded-[2.5rem] shadow-xl border border-gray-100 overflow-hidden flex flex-col min-h-[680px]">
              {/* CABEÇALHO DA SECRETARIA */}
              <div className="p-6 bg-gradient-to-r from-gray-900 to-indigo-950 text-white flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">🏛️</span>
                    <h2 className="text-lg font-black tracking-tight uppercase">Consola de Serviços da Secretaria</h2>
                  </div>
                  <p className="text-[10px] font-bold text-gray-300 uppercase mt-1 tracking-wider">Gestão e Controlo Geral da Instituição</p>
                </div>
                <div className="flex bg-white/10 p-1 rounded-xl border border-white/10 self-stretch md:self-auto overflow-x-auto">
                  {(['atendimento', 'propinas', 'estudantes', 'encarregados', 'financeiro', 'documentos', 'material'] as const).map(tab => (
                    <button
                      key={tab}
                      onClick={() => setSecTab(tab)}
                      className={`px-3 py-2 rounded-lg font-black text-[9px] uppercase tracking-wider transition-all whitespace-nowrap ${
                        secTab === tab ? 'bg-white text-gray-900 shadow-sm' : 'text-white hover:bg-white/5'
                      }`}
                    >
                      {tab === 'atendimento' ? '🛎️ Atendimento' :
                       tab === 'propinas' ? '💰 Propinas' :
                       tab === 'estudantes' ? '🎓 Alunos' :
                       tab === 'encarregados' ? '👥 Encarregados' :
                       tab === 'financeiro' ? '📈 Finanças' :
                       tab === 'documentos' ? '📄 Docs' :
                       '✏️ Vendas'}
                    </button>
                  ))}
                </div>
              </div>

              {/* CONTEÚDO DA CONSOLA OPERACIONAL */}
              <div className="p-8 flex-1 flex flex-col bg-gray-50/30 overflow-y-auto">
                {/* 1. ATENDIMENTO */}
                {secTab === 'atendimento' && (
                  <div className="space-y-6">
                    <div className="flex gap-2 border-b pb-3 mb-4">
                      {(['matricula', 'confirmacao', 'tratar_doc', 'justificar_falta'] as const).map(sub => (
                        <button
                          key={sub}
                          onClick={() => setSecSubTab(sub)}
                          className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all ${
                            secSubTab === sub ? 'bg-indigo-600 text-white shadow-md' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                          }`}
                        >
                          {sub === 'matricula' ? 'Matrícula' :
                           sub === 'confirmacao' ? 'Confirmação' :
                           sub === 'tratar_doc' ? 'Tratar Documento' :
                           'Justificar Falta'}
                        </button>
                      ))}
                    </div>

                    {/* ATENDIMENTO > MATRÍCULA */}
                    {secSubTab === 'matricula' && (
                      <form onSubmit={handleSecretariatMatricula} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4 max-w-2xl">
                        <h4 className="font-black text-sm text-gray-800 uppercase border-b pb-2">Nova Ficha de Matrícula</h4>
                        <div className="grid grid-cols-2 gap-4">
                          <InputGroup label="Nome Completo do Aluno" value={secMatriculaForm.name} onChange={v => setSecMatriculaForm({ ...secMatriculaForm, name: v })} placeholder="Ex: Júlio de Almeida" />
                          <InputGroup label="Telemóvel do Encarregado" value={secMatriculaForm.parentPhone} onChange={v => setSecMatriculaForm({ ...secMatriculaForm, parentPhone: v })} placeholder="Ex: 924000000" />
                        </div>
                        <div className="grid grid-cols-3 gap-4">
                          <div className="space-y-1">
                            <label className="text-[10px] font-black text-gray-400 uppercase ml-1">Nível de Ensino</label>
                            <select 
                              className="w-full p-4 bg-gray-50 border rounded-xl font-bold text-xs"
                              value={secMatriculaForm.level}
                              onChange={e => setSecMatriculaForm({ ...secMatriculaForm, level: e.target.value as EducationLevel, grade: '' })}
                            >
                              <option value="Iniciação">Iniciação</option>
                              <option value="Ensino Primário">Ensino Primário</option>
                              <option value="Ensino Secundário">Ensino Secundário</option>
                              <option value="Médio">Médio</option>
                            </select>
                          </div>
                          <div className="space-y-1">
                            <label className="text-[10px] font-black text-gray-400 uppercase ml-1">Classe/Ano</label>
                            <select 
                              className="w-full p-4 bg-gray-50 border rounded-xl font-bold text-xs"
                              value={secMatriculaForm.grade}
                              onChange={e => setSecMatriculaForm({ ...secMatriculaForm, grade: e.target.value })}
                            >
                              <option value="">Selecione...</option>
                              {getGrades(secMatriculaForm.level).map(g => <option key={g} value={g}>{g}</option>)}
                            </select>
                          </div>
                          <InputGroup label="Curso (Se Ensino Médio)" value={secMatriculaForm.course || ''} onChange={v => setSecMatriculaForm({ ...secMatriculaForm, course: v })} placeholder="Ex: Informática" />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <InputGroup label="Nome do Pai" value={secMatriculaForm.fatherName || ''} onChange={v => setSecMatriculaForm({ ...secMatriculaForm, fatherName: v })} placeholder="Ex: Abel de Almeida" />
                          <InputGroup label="Nome da Mãe" value={secMatriculaForm.motherName || ''} onChange={v => setSecMatriculaForm({ ...secMatriculaForm, motherName: v })} placeholder="Ex: Maria de Almeida" />
                        </div>
                        <div className="flex justify-between items-center pt-4 border-t">
                          <div className="text-xs text-amber-700 font-bold bg-amber-50 px-3 py-2 rounded-xl">⚠️ Emite taxa de matrícula de 5.000 Kz nas finanças.</div>
                          <button className="bg-green-600 text-white font-black text-xs uppercase px-8 py-4 rounded-xl shadow-md hover:bg-green-700 transition-all">Concluir Matrícula</button>
                        </div>
                      </form>
                    )}

                    {/* ATENDIMENTO > CONFIRMAÇÃO */}
                    {secSubTab === 'confirmacao' && (
                      <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4">
                        <div className="flex justify-between items-center border-b pb-2">
                          <h4 className="font-black text-sm text-gray-800 uppercase">Confirmação de Matrículas Ativas</h4>
                          <span className="text-[10px] bg-blue-100 text-blue-700 px-2.5 py-1 rounded-full font-black uppercase">{confirmedStudentIds.length} Alunos Ativados</span>
                        </div>
                        <p className="text-xs text-gray-400">Marque a confirmação de frequência para habilitar o aluno no ano letivo corrente.</p>
                        <div className="divide-y divide-gray-50 max-h-[400px] overflow-y-auto">
                          {students.map(s => {
                            const isConfirmed = confirmedStudentIds.includes(s.id);
                            return (
                              <div key={s.id} className="py-3 flex justify-between items-center hover:bg-gray-50/50 px-2 transition-colors">
                                <div>
                                  <p className="text-sm font-bold text-gray-900">{s.name}</p>
                                  <p className="text-[10px] text-gray-400 font-bold uppercase">{s.level} • {s.grade} • Código: {s.cardId}</p>
                                </div>
                                <button
                                  onClick={() => {
                                    const sId = user?.schoolId || 'demo';
                                    let nextConfirmed;
                                    if (isConfirmed) {
                                      nextConfirmed = confirmedStudentIds.filter(id => id !== s.id);
                                    } else {
                                      nextConfirmed = [...confirmedStudentIds, s.id];
                                    }
                                    setConfirmedStudentIds(nextConfirmed);
                                    saveToStorage(`tf_confirmed_students_${sId}`, nextConfirmed);
                                  }}
                                  className={`px-4 py-2 rounded-xl text-[9px] font-black uppercase transition-all ${
                                    isConfirmed ? 'bg-green-100 text-green-700 hover:bg-red-50 hover:text-red-700' : 'bg-gray-900 text-white hover:bg-black'
                                  }`}
                                >
                                  {isConfirmed ? '✓ Ativo / Confirmado' : 'Confirmar Matrícula'}
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* ATENDIMENTO > TRATAR DOCUMENTO */}
                    {secSubTab === 'tratar_doc' && (
                      <form onSubmit={handleSecretariatDocRequest} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4 max-w-2xl">
                        <h4 className="font-black text-sm text-gray-800 uppercase border-b pb-2">Tratamento & Emissão de Documentos</h4>
                        <div className="grid md:grid-cols-2 gap-4">
                          <div className="space-y-1">
                            <label className="text-[10px] font-black text-gray-400 uppercase ml-1">Selecione o Aluno</label>
                            <select 
                              className="w-full p-4 bg-gray-50 border rounded-xl font-bold text-xs outline-none"
                              value={secDocForm.studentId}
                              onChange={e => setSecDocForm({ ...secDocForm, studentId: e.target.value })}
                            >
                              <option value="">Selecione...</option>
                              {students.map(s => <option key={s.id} value={s.id}>{s.name} ({s.grade})</option>)}
                            </select>
                          </div>
                          <div className="space-y-1">
                            <label className="text-[10px] font-black text-gray-400 uppercase ml-1">Tipo de Documento</label>
                            <select 
                              className="w-full p-4 bg-gray-50 border rounded-xl font-bold text-xs outline-none"
                              value={secDocForm.docType}
                              onChange={e => {
                                const type = e.target.value;
                                let cost = 1500;
                                if (type === 'Certificado de Habilitações') cost = 3000;
                                else if (type === 'Boletim Escolar') cost = 1000;
                                setSecDocForm({ ...secDocForm, docType: type, cost });
                              }}
                            >
                              <option value="Declaração de Estudo">Declaração de Estudo (1500 Kz)</option>
                              <option value="Declaração com Notas">Declaração com Notas (2000 Kz)</option>
                              <option value="Certificado de Habilitações">Certificado de Habilitações (3000 Kz)</option>
                              <option value="Boletim Escolar">Boletim Escolar (1000 Kz)</option>
                            </select>
                          </div>
                        </div>
                        <div className="grid md:grid-cols-2 gap-4">
                          <div className="space-y-1">
                            <label className="text-[10px] font-black text-gray-400 uppercase ml-1">Destinação / Finalidade</label>
                            <select 
                              className="w-full p-4 bg-gray-50 border rounded-xl font-bold text-xs outline-none"
                              value={secDocForm.origin}
                              onChange={e => setSecDocForm({ ...secDocForm, origin: e.target.value as 'escola' | 'casa' })}
                            >
                              <option value="escola">Pedido Interno (Pedido de Escola)</option>
                              <option value="casa">Pedido Externo (Pedido de Casa)</option>
                            </select>
                          </div>
                          <InputGroup label="Custo do Emolumento (Kz)" type="number" value={secDocForm.cost} onChange={v => setSecDocForm({ ...secDocForm, cost: Number(v) })} />
                        </div>
                        <div className="flex justify-between items-center pt-4 border-t">
                          <div className="text-xs text-indigo-700 font-bold bg-indigo-50 px-3 py-2 rounded-xl">ℹ️ Registará uma transação imediata de {secDocForm.cost.toLocaleString()} Kz nas finanças da secretaria.</div>
                          <button className="bg-indigo-600 text-white font-black text-xs uppercase px-8 py-4 rounded-xl shadow-md hover:bg-indigo-700 transition-all">Emitir & Cobrar</button>
                        </div>
                      </form>
                    )}

                    {/* ATENDIMENTO > JUSTIFICAR FALTA */}
                    {secSubTab === 'justificar_falta' && (
                      <form onSubmit={handleSecretariatJustifyFalta} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4 max-w-2xl">
                        <h4 className="font-black text-sm text-gray-800 uppercase border-b pb-2">Justificativa de Faltas dos Estudantes</h4>
                        <div className="grid md:grid-cols-2 gap-4">
                          <div className="space-y-1">
                            <label className="text-[10px] font-black text-gray-400 uppercase ml-1">Estudante faltoso</label>
                            <select 
                              className="w-full p-4 bg-gray-50 border rounded-xl font-bold text-xs outline-none"
                              value={secJustifyForm.studentId}
                              onChange={e => setSecJustifyForm({ ...secJustifyForm, studentId: e.target.value })}
                            >
                              <option value="">Selecione...</option>
                              {students.map(s => <option key={s.id} value={s.id}>{s.name} ({s.grade})</option>)}
                            </select>
                          </div>
                          <InputGroup label="Data da Falta" type="date" value={secJustifyForm.date} onChange={v => setSecJustifyForm({ ...secJustifyForm, date: v })} />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] font-black text-gray-400 uppercase ml-1">Motivo Justificado (Anexar Informações)</label>
                          <textarea 
                            className="w-full p-4 bg-gray-50 border rounded-xl font-bold text-xs outline-none focus:bg-white focus:ring-2 focus:ring-green-500 transition-all h-24"
                            placeholder="Ex: Doença justificada por atestado médico ou assistência familiar urgente."
                            value={secJustifyForm.reason}
                            onChange={e => setSecJustifyForm({ ...secJustifyForm, reason: e.target.value })}
                          />
                        </div>
                        <div className="flex justify-end pt-2">
                          <button className="bg-amber-600 text-white font-black text-xs uppercase px-8 py-4 rounded-xl shadow-md hover:bg-amber-700 transition-all">Arquivar Justificação</button>
                        </div>
                      </form>
                    )}
                  </div>
                )}

                {/* 2. PROPINAS */}
                {secTab === 'propinas' && (
                  <div className="space-y-6">
                    <div className="flex gap-2 border-b pb-3 mb-4">
                      {(['pagar', 'estatistica', 'relatorio', 'atraso', 'regulares'] as const).map(sub => (
                        <button
                          key={sub}
                          onClick={() => setSecSubTab(sub)}
                          className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all ${
                            secSubTab === sub ? 'bg-green-600 text-white shadow-md' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                          }`}
                        >
                          {sub === 'pagar' ? 'Pagar Propina' :
                           sub === 'estatistica' ? 'Estatística' :
                           sub === 'relatorio' ? 'Relatório de Pagamento' :
                           sub === 'atraso' ? 'Propinas em Atraso' :
                           'Propinas Regulares'}
                        </button>
                      ))}
                    </div>

                    {/* PROPINAS > PAGAR */}
                    {secSubTab === 'pagar' && (
                      <form onSubmit={handleSecretariatPayPropina} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4 max-w-2xl">
                        <h4 className="font-black text-sm text-gray-800 uppercase border-b pb-2">Processar Pagamento Mensal de Propina</h4>
                        <div className="grid md:grid-cols-3 gap-4">
                          <div className="space-y-1 col-span-1 md:col-span-1">
                            <label className="text-[10px] font-black text-gray-400 uppercase ml-1">Aluno Beneficiário</label>
                            <select 
                              className="w-full p-4 bg-gray-50 border rounded-xl font-bold text-xs outline-none"
                              value={secPayPropinaForm.studentId}
                              onChange={e => setSecPayPropinaForm({ ...secPayPropinaForm, studentId: e.target.value })}
                            >
                              <option value="">Selecione...</option>
                              {students.map(s => <option key={s.id} value={s.id}>{s.name} ({s.grade})</option>)}
                            </select>
                          </div>
                          <div className="space-y-1">
                            <label className="text-[10px] font-black text-gray-400 uppercase ml-1">Mês de Referência</label>
                            <select 
                              className="w-full p-4 bg-gray-50 border rounded-xl font-bold text-xs outline-none"
                              value={secPayPropinaForm.month}
                              onChange={e => setSecPayPropinaForm({ ...secPayPropinaForm, month: e.target.value })}
                            >
                              {['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'].map(m => (
                                <option key={m} value={m}>{m}</option>
                              ))}
                            </select>
                          </div>
                          <div className="space-y-1">
                            <label className="text-[10px] font-black text-gray-400 uppercase ml-1">Método de Pagamento</label>
                            <select 
                              className="w-full p-4 bg-gray-50 border rounded-xl font-bold text-xs outline-none"
                              value={secPayPropinaForm.paymentMethod}
                              onChange={e => setSecPayPropinaForm({ ...secPayPropinaForm, paymentMethod: e.target.value })}
                            >
                              <option value="Dinheiro">Dinheiro 💵</option>
                              <option value="Multicaixa Express">Multicaixa Express 📱</option>
                              <option value="Transferência Bancária">Transferência Bancária 🏦</option>
                              <option value="Depósito Bancário">Depósito Bancário 🏦</option>
                              <option value="Outro">Outro 💳</option>
                            </select>
                          </div>
                        </div>

                        {/* PREVISÃO DE CÁLCULO DE PROPINA DINÂMICA */}
                        {secPayPropinaForm.studentId && (() => {
                          const std = students.find(s => s.id === secPayPropinaForm.studentId);
                          if (!std) return null;
                          let originalCost = feesConfig.propina_primario;
                          if (std.level === 'Iniciação') originalCost = feesConfig.propina_iniciacao;
                          else if (std.level === 'Ensino Secundário') originalCost = feesConfig.propina_secundario;
                          else if (std.level === 'Médio') originalCost = feesConfig.propina_medio;

                          // Apply class overrides
                          if (feesConfig.gradeFees && feesConfig.gradeFees[std.grade] !== undefined) {
                            originalCost = feesConfig.gradeFees[std.grade];
                          }
                          // Apply course overrides
                          if (std.level === 'Médio' && std.course && feesConfig.courseFees && feesConfig.courseFees[std.course] !== undefined) {
                            originalCost = feesConfig.courseFees[std.course];
                          }

                          const benefit = studentBenefits[std.id] || { scholarship: 'Sem Bolsa', discount: 0 };
                          let scholarshipDeduction = 0;
                          if (benefit.scholarship === 'Bolsa Integral 100%') scholarshipDeduction = originalCost;
                          else if (benefit.scholarship === 'Bolsa Parcial 50%') scholarshipDeduction = originalCost * 0.5;

                          let discountDeduction = (originalCost - scholarshipDeduction) * ((benefit.discount || 0) / 100);
                          const finalCost = Math.max(0, originalCost - scholarshipDeduction - discountDeduction);

                          return (
                            <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 space-y-2 text-xs">
                              <p className="font-black text-gray-500 uppercase text-[9px]">Simulação do Recibo:</p>
                              <div className="flex justify-between font-medium">
                                <span>Preço de Referência do Aluno ({std.grade}{std.course ? ` • ${std.course}` : ''}):</span>
                                <span className="font-bold font-mono">{originalCost.toLocaleString()} Kz</span>
                              </div>
                              {scholarshipDeduction > 0 && (
                                <div className="flex justify-between text-green-700 font-bold">
                                  <span>Dedução de Bolsa ({benefit.scholarship}):</span>
                                  <span className="font-mono">-{scholarshipDeduction.toLocaleString()} Kz</span>
                                </div>
                              )}
                              {benefit.discount > 0 && (
                                <div className="flex justify-between text-indigo-600 font-bold">
                                  <span>Dedução de Desconto ({benefit.discount}%):</span>
                                  <span className="font-mono">-{discountDeduction.toLocaleString()} Kz</span>
                                </div>
                              )}
                              <div className="flex justify-between text-sm font-black text-gray-900 border-t pt-2 mt-1">
                                <span>Total Líquido Devido:</span>
                                <span className="font-mono text-green-600">{finalCost.toLocaleString()} Kz</span>
                              </div>
                            </div>
                          );
                        })()}

                        <button className="w-full bg-green-600 hover:bg-green-700 text-white font-black text-xs uppercase py-4 rounded-xl shadow-md transition-all">Liquidar Mensalidade & Emitir Recibo</button>
                      </form>
                    )}

                    {/* PROPINAS > ESTATÍSTICA */}
                    {secSubTab === 'estatistica' && (
                      <div className="grid md:grid-cols-2 gap-6 bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                        <div className="space-y-4">
                          <h4 className="font-black text-xs uppercase text-gray-400">Arrecadação de Propinas Estimadas</h4>
                          <div className="p-6 bg-green-50 rounded-2xl border border-green-100 flex justify-between items-center">
                            <div>
                              <p className="text-[10px] font-black text-green-600 uppercase mb-1">Total Recebido Este Mês</p>
                              <p className="text-2xl font-black text-green-900 font-mono">
                                {payments.filter(p => p.type === 'Propina').reduce((sum, p) => sum + (p.amount || 0), 0).toLocaleString()} Kz
                              </p>
                            </div>
                            <span className="text-3xl">💹</span>
                          </div>
                          <div className="p-6 bg-indigo-50 rounded-2xl border border-indigo-100 flex justify-between items-center">
                            <div>
                              <p className="text-[10px] font-black text-indigo-600 uppercase mb-1">Potencial Alunos Matriculados</p>
                              <p className="text-2xl font-black text-indigo-900 font-mono">{students.length} Alunos</p>
                            </div>
                            <span className="text-3xl">👥</span>
                          </div>
                        </div>
                        <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100 flex flex-col justify-center text-center space-y-2">
                          <span className="text-4xl">📊</span>
                          <p className="text-xs font-black text-gray-800 uppercase">Estatística Fiscal de Cobrança</p>
                          <p className="text-[11px] text-gray-400">As propinas representam o pilar financeiro da escola. Crie incentivos para manter o índice de adimplência acima de 90%.</p>
                        </div>
                      </div>
                    )}

                    {/* PROPINAS > RELATORIO DE PAGAMENTOS */}
                    {secSubTab === 'relatorio' && (
                      <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4">
                        <h4 className="font-black text-sm text-gray-800 uppercase border-b pb-2">Histórico de Recibos de Propinas Pago</h4>
                        <div className="overflow-x-auto">
                          <table className="w-full text-left">
                            <thead className="text-[9px] font-black uppercase text-gray-400 border-b">
                              <tr>
                                <th className="p-3">Data</th>
                                <th className="p-3">Beneficiário / Mês</th>
                                <th className="p-3 text-right">Valor Pago</th>
                                <th className="p-3 text-right">Recibo</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50 text-xs">
                              {payments.filter(p => p.type === 'Propina').length === 0 ? (
                                <tr><td colSpan={4} className="p-8 text-center text-gray-400 italic">Nenhuma propina liquidada no sistema.</td></tr>
                              ) : (
                                payments.filter(p => p.type === 'Propina').map(p => (
                                  <tr key={p.id} className="hover:bg-gray-50/50">
                                    <td className="p-3 text-[10px] font-mono font-bold text-gray-400">{new Date(p.date).toLocaleString()}</td>
                                    <td className="p-3 font-bold text-gray-800">{p.studentName}</td>
                                    <td className="p-3 text-right font-black font-mono text-green-600">{p.amount.toLocaleString()} Kz</td>
                                    <td className="p-3 text-right">
                                      <button onClick={() => alert(`RECIBO DIGITAL TEU FUTURO\n\nID Recibo: ${p.id}\nBeneficiário: ${p.studentName}\nData: ${new Date(p.date).toLocaleDateString()}\nMontante Liquidado: ${p.amount.toLocaleString()} Kz\nStatus: TOTALMENTE PAGO\n\nObrigado por utilizar os nossos serviços.`)} className="px-3 py-1 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded font-black text-[9px] uppercase">Recibo 📄</button>
                                    </td>
                                  </tr>
                                ))
                              )}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}

                    {/* PROPINAS > PROPINAS EM ATRASO */}
                    {secSubTab === 'atraso' && (
                      <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4">
                        <h4 className="font-black text-sm text-gray-800 uppercase border-b pb-2 text-red-600">Alunos com Propinas pendentes do mês corrente</h4>
                        <div className="divide-y divide-gray-50 max-h-[300px] overflow-y-auto">
                          {students.map(s => {
                            // Simple mock check
                            const hasPaidThisMonth = payments.some(p => p.type === 'Propina' && p.studentName.includes(s.name));
                            if (hasPaidThisMonth) return null;
                            return (
                              <div key={s.id} className="py-3 flex justify-between items-center hover:bg-red-50/30 px-2 transition-colors">
                                <div>
                                  <p className="text-sm font-bold text-gray-900">{s.name}</p>
                                  <p className="text-[10px] text-gray-400 font-bold uppercase">{s.level} • {s.grade} • Contacto: {s.parentPhone || 'Sem Número'}</p>
                                </div>
                                <span className="text-[9px] font-black bg-red-100 text-red-700 px-3 py-1 rounded-full uppercase">Pendente / Em Atraso</span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* PROPINAS > PROPINAS REGULARES */}
                    {secSubTab === 'regulares' && (
                      <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4">
                        <h4 className="font-black text-sm text-gray-800 uppercase border-b pb-2 text-green-600">Alunos com Propina Regularizada</h4>
                        <div className="divide-y divide-gray-50 max-h-[300px] overflow-y-auto">
                          {students.map(s => {
                            const hasPaidThisMonth = payments.some(p => p.type === 'Propina' && p.studentName.includes(s.name));
                            if (!hasPaidThisMonth) return null;
                            return (
                              <div key={s.id} className="py-3 flex justify-between items-center hover:bg-green-50/30 px-2 transition-colors">
                                <div>
                                  <p className="text-sm font-bold text-gray-900">{s.name}</p>
                                  <p className="text-[10px] text-gray-400 font-bold uppercase">{s.level} • {s.grade}</p>
                                </div>
                                <span className="text-[9px] font-black bg-green-100 text-green-700 px-3 py-1 rounded-full uppercase">Regularizado</span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* 3. ESTUDANTES (CONTROLO & BOLSAS/DESCONTOS) */}
                {secTab === 'estudantes' && (
                  <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4">
                    <div className="flex justify-between items-center border-b pb-3 mb-2">
                      <div>
                        <h4 className="font-black text-sm text-gray-800 uppercase">Gestão e Controlo de Alunos de Secretaria</h4>
                        <p className="text-xs text-gray-400 font-medium">Configure bolsas de estudo, reduções, descontos de mensalidade e consulte turmas.</p>
                      </div>
                      <span className="text-xs bg-indigo-50 text-indigo-600 font-black px-3 py-1 rounded-full uppercase">{students.length} Inscritos</span>
                    </div>

                    <div className="overflow-x-auto max-h-[420px] overflow-y-auto pr-1">
                      <table className="w-full text-left">
                        <thead className="text-[9px] font-black uppercase text-gray-400 border-b">
                          <tr>
                            <th className="p-3">Aluno</th>
                            <th className="p-3">Nível / Classe</th>
                            <th className="p-3">Bolsa de Estudo</th>
                            <th className="p-3">Desconto (%)</th>
                            <th className="p-3 text-right">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50 text-xs">
                          {students.map(s => {
                            const benefit = studentBenefits[s.id] || { scholarship: 'Sem Bolsa', discount: 0 };
                            return (
                              <tr key={s.id} className="hover:bg-gray-50/50">
                                <td className="p-3">
                                  <div className="font-bold text-gray-900">{s.name}</div>
                                  <div className="text-[9px] text-gray-400 font-mono">Código: {s.cardId}</div>
                                </td>
                                <td className="p-3">
                                  <div className="font-medium text-gray-700">{s.level}</div>
                                  <div className="text-[10px] text-indigo-600 font-black uppercase">{s.grade}</div>
                                </td>
                                <td className="p-3">
                                  <select
                                    className="p-2 bg-gray-50 border rounded-lg font-bold text-[11px] text-gray-800"
                                    value={benefit.scholarship}
                                    onChange={e => {
                                      const sId = user?.schoolId || 'demo';
                                      const updatedBenefits = {
                                        ...studentBenefits,
                                        [s.id]: { ...benefit, scholarship: e.target.value }
                                      };
                                      setStudentBenefits(updatedBenefits);
                                      saveToStorage(`tf_student_benefits_${sId}`, updatedBenefits);
                                    }}
                                  >
                                    <option value="Sem Bolsa">Nenhuma (0%)</option>
                                    <option value="Bolsa Parcial 50%">Bolsa Parcial (50%)</option>
                                    <option value="Bolsa Integral 100%">Bolsa Integral (100%)</option>
                                  </select>
                                </td>
                                <td className="p-3">
                                  <input
                                    type="number"
                                    min="0"
                                    max="100"
                                    className="w-16 p-2 bg-gray-50 border rounded-lg font-bold text-[11px] text-gray-800 font-mono text-center"
                                    value={benefit.discount}
                                    onChange={e => {
                                      const sId = user?.schoolId || 'demo';
                                      const discountVal = Math.min(100, Math.max(0, Number(e.target.value)));
                                      const updatedBenefits = {
                                        ...studentBenefits,
                                        [s.id]: { ...benefit, discount: discountVal }
                                      };
                                      setStudentBenefits(updatedBenefits);
                                      saveToStorage(`tf_student_benefits_${sId}`, updatedBenefits);
                                    }}
                                  />
                                </td>
                                <td className="p-3 text-right">
                                  <span className="text-[9px] bg-green-50 text-green-700 px-2 py-0.5 rounded border border-green-200 uppercase font-black">Confirmado</span>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* 4. ENCARREGADOS */}
                {secTab === 'encarregados' && (
                  <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4">
                    <h4 className="font-black text-sm text-gray-800 uppercase border-b pb-2">Informações e Contactos dos Encarregados de Educação</h4>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left">
                        <thead className="text-[9px] font-black uppercase text-gray-400 border-b">
                          <tr>
                            <th className="p-3">Estudante</th>
                            <th className="p-3">Encarregado(a) Principal</th>
                            <th className="p-3">Pai e Mãe</th>
                            <th className="p-3 text-right">Telefone / Contacto</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50 text-xs">
                          {students.map(s => (
                            <tr key={s.id} className="hover:bg-gray-50/50">
                              <td className="p-3 font-black text-gray-900">{s.name}</td>
                              <td className="p-3 font-bold text-gray-700">{s.fatherName || s.motherName || 'Não Informado'}</td>
                              <td className="p-3 text-[10px] text-gray-400 font-bold leading-tight">
                                👨‍👦 {s.fatherName || 'Pai não cadastrado'} <br />
                                👩‍👦 {s.motherName || 'Mãe não cadastrada'}
                              </td>
                              <td className="p-3 text-right font-bold text-indigo-600 font-mono">{s.parentPhone || 'Sem Contacto'}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* 5. FINANÇAS (RELATÓRIO FINANCEIRO) */}
                {secTab === 'financeiro' && (
                  <div className="space-y-6">
                    <div className="grid md:grid-cols-3 gap-6">
                      <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                        <p className="text-[10px] font-black text-gray-400 uppercase">Receita Total de Propinas</p>
                        <p className="text-xl font-black text-green-600 font-mono mt-1">
                          {payments.filter(p => p.type === 'Propina').reduce((sum, p) => sum + p.amount, 0).toLocaleString()} Kz
                        </p>
                        <div className="w-full bg-gray-100 h-1.5 rounded-full mt-3 overflow-hidden">
                          <div className="bg-green-500 h-full rounded-full" style={{ width: '75%' }}></div>
                        </div>
                      </div>
                      <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                        <p className="text-[10px] font-black text-gray-400 uppercase">Venda de Material de Prova</p>
                        <p className="text-xl font-black text-indigo-600 font-mono mt-1">
                          {payments.filter(p => p.type === 'Folha de Prova').reduce((sum, p) => sum + p.amount, 0).toLocaleString()} Kz
                        </p>
                        <div className="w-full bg-gray-100 h-1.5 rounded-full mt-3 overflow-hidden">
                          <div className="bg-indigo-500 h-full rounded-full" style={{ width: '45%' }}></div>
                        </div>
                      </div>
                      <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                        <p className="text-[10px] font-black text-gray-400 uppercase">Emolumentos de Documentos</p>
                        <p className="text-xl font-black text-amber-600 font-mono mt-1">
                          {payments.filter(p => p.type === 'Boletim').reduce((sum, p) => sum + p.amount, 0).toLocaleString()} Kz
                        </p>
                        <div className="w-full bg-gray-100 h-1.5 rounded-full mt-3 overflow-hidden">
                          <div className="bg-amber-500 h-full rounded-full" style={{ width: '30%' }}></div>
                        </div>
                      </div>
                    </div>

                    <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4">
                      <h4 className="font-black text-xs uppercase text-gray-400">Balancete Anual / Prospecção Financeira Geral</h4>
                      <div className="h-60 bg-gray-50 border rounded-xl flex items-center justify-center p-6 text-center text-gray-400 text-xs font-bold leading-relaxed">
                        📈 Projeção Fiscal de Faturamento de Propinas: <br />
                        Com {students.length} alunos cadastrados, o faturamento máximo anual projetado é de {(students.length * feesConfig.propina_primario * 10).toLocaleString()} Kz. <br />
                        A taxa corrente de adimplência do sistema é de 100%!
                      </div>
                    </div>
                  </div>
                )}

                {/* 6. DOCUMENTOS */}
                {secTab === 'documentos' && (
                  <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4">
                    <div className="flex justify-between items-center border-b pb-2">
                      <h4 className="font-black text-sm text-gray-800 uppercase">Controlo de Pedidos de Documentação Escolar</h4>
                      <span className="text-xs font-black bg-indigo-50 text-indigo-600 px-3 py-1 rounded-full">{docRequests.length} Registros</span>
                    </div>
                    <div className="divide-y divide-gray-50 max-h-[350px] overflow-y-auto">
                      {docRequests.length === 0 ? (
                        <p className="p-6 text-center text-xs italic text-gray-400">Nenhum pedido de documento em curso.</p>
                      ) : (
                        docRequests.map(r => (
                          <div key={r.id} className="py-3 flex justify-between items-center hover:bg-gray-50/50 px-2 transition-colors">
                            <div>
                              <p className="text-sm font-bold text-gray-900">{r.studentName}</p>
                              <p className="text-[10px] text-gray-400 font-bold uppercase">📄 {r.docType} • Emolumento: {r.cost.toLocaleString()} Kz</p>
                            </div>
                            <span className="text-[9px] font-black bg-green-100 text-green-700 px-3 py-1 rounded-full uppercase">Pronto / Entregue</span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}

                {/* 7. MATERIAL ESCOLAR */}
                {secTab === 'material' && (
                  <div className="grid md:grid-cols-2 gap-6">
                    <form onSubmit={handleSecretariatSellMaterial} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4">
                      <h4 className="font-black text-sm text-gray-800 uppercase border-b pb-2">Venda de Material Escolar: Folha de Prova</h4>
                      <div className="space-y-1">
                        <label className="text-[10px] font-black text-gray-400 uppercase ml-1">Preço Unitário da Folha de Prova</label>
                        <p className="p-4 bg-gray-50 border rounded-xl font-mono font-black text-gray-800 text-base">{feesConfig.folha_prova_preco.toLocaleString()} Kz</p>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <label className="text-[10px] font-black text-gray-400 uppercase ml-1">Estudante Beneficiário</label>
                          <select 
                            className="w-full p-4 bg-gray-50 border rounded-xl font-bold text-xs outline-none"
                            value={secSellMaterialForm.studentId}
                            onChange={e => setSecSellMaterialForm({ ...secSellMaterialForm, studentId: e.target.value })}
                          >
                            <option value="">Venda Direta (Sem Registo)</option>
                            {students.map(s => <option key={s.id} value={s.id}>{s.name} ({s.grade})</option>)}
                          </select>
                        </div>
                        <InputGroup label="Quantidade Desejada" type="number" value={secSellMaterialForm.quantity} onChange={v => setSecSellMaterialForm({ ...secSellMaterialForm, quantity: Number(v) })} />
                      </div>
                      <div className="p-4 bg-indigo-50 border border-indigo-100 text-indigo-900 rounded-xl flex justify-between items-center">
                        <span className="text-xs font-black uppercase">Montante Total Líquido:</span>
                        <span className="font-mono text-base font-black">{(secSellMaterialForm.quantity * feesConfig.folha_prova_preco).toLocaleString()} Kz</span>
                      </div>
                      <button className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs uppercase py-4 rounded-xl shadow-md transition-all">Registar Venda de Material</button>
                    </form>

                    <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4 flex flex-col justify-between">
                      <div>
                        <h4 className="font-black text-xs uppercase text-gray-400 border-b pb-2">Historial Recente de Venda de Folhas de Prova</h4>
                        <div className="divide-y divide-gray-50 max-h-[220px] overflow-y-auto pr-1">
                          {payments.filter(p => p.type === 'Folha de Prova').length === 0 ? (
                            <p className="py-4 text-center text-xs italic text-gray-400">Nenhuma venda de material registada hoje.</p>
                          ) : (
                            payments.filter(p => p.type === 'Folha de Prova').map(p => (
                              <div key={p.id} className="py-2.5 flex justify-between items-center text-xs">
                                <div>
                                  <p className="font-bold text-gray-800 leading-tight">{p.studentName}</p>
                                  <p className="text-[9px] text-gray-400 font-mono">{new Date(p.date).toLocaleDateString()}</p>
                                </div>
                                <span className="font-black font-mono text-indigo-600">{p.amount.toLocaleString()} Kz</span>
                              </div>
                            ))
                          )}
                        </div>
                      </div>
                      <div className="bg-gray-50 p-4 rounded-xl text-[11px] text-gray-400 font-medium">
                        💡 Pode atualizar o preçário por unidade da folha de prova acedendo ao menu de <strong>Definições da Escola</strong> a qualquer momento.
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : (
          /* ==========================================================
             LAYOUT PADRÃO DOS OUTROS DEPARTAMENTOS DO SISTEMA
             ========================================================== */
          <div className="grid lg:grid-cols-12 gap-8">
            {/* PAINEL ESQUERDO: SELEÇÃO DE DEPARTAMENTO & CADASTRO */}
            <div className="lg:col-span-5 space-y-6">
              {/* LISTA DOS DEPARTAMENTOS */}
              <div className="bg-white p-6 rounded-[2.5rem] shadow-xl border border-gray-100">
                <h3 className="text-sm font-black text-gray-400 uppercase tracking-widest mb-4">Departamentos</h3>
                <div className="space-y-2">
                  {DEPARTMENTS.map(dept => {
                    const count = depMembers.filter(m => m.departmentId === dept.id).length;
                    const isActive = activeDepartmentId === dept.id;
                    return (
                      <button
                        key={dept.id}
                        onClick={() => {
                          setActiveDepartmentId(dept.id);
                          setDepMemberForm(prev => ({ ...prev, departmentId: dept.id }));
                        }}
                        className={`w-full flex items-center justify-between p-4 rounded-2xl text-left transition-all ${
                          isActive 
                            ? 'bg-gray-900 text-white shadow-lg' 
                            : 'bg-gray-50 text-gray-700 hover:bg-gray-100'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <span className="text-lg">🏢</span>
                          <span className="text-xs font-black uppercase tracking-tight">{dept.name}</span>
                        </div>
                        <span className={`text-[10px] font-black px-2.5 py-1 rounded-full ${isActive ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-600'}`}>
                          {count} {count === 1 ? 'Membro' : 'Membros'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* FORMULÁRIO DE CADASTRO */}
              <div className="bg-white p-8 rounded-[2.5rem] shadow-xl border border-gray-100">
                <h3 className="text-lg font-black mb-6 text-gray-900 tracking-tight">
                  {editingDepMemberId ? 'Editar Membro' : 'Novo Membro de Departamento'}
                </h3>
                <form onSubmit={handleDepMemberSubmit} className="space-y-4">
                  <InputGroup
                    label="Nome Completo"
                    value={depMemberForm.name || ''}
                    onChange={v => setDepMemberForm({ ...depMemberForm, name: v })}
                    placeholder="Ex: Dr. António Manuel"
                  />
                  
                  <div className="grid grid-cols-2 gap-4">
                    <InputGroup
                      label="Cargo / Função"
                      value={depMemberForm.role || ''}
                      onChange={v => setDepMemberForm({ ...depMemberForm, role: v })}
                      placeholder="Ex: Subdirector, Chefe"
                    />
                    <div className="w-full text-left">
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-2 ml-1">
                        Departamento
                      </label>
                      <select
                        className="w-full p-4 bg-gray-50 border border-gray-200 rounded-2xl outline-none font-bold text-gray-800 focus:bg-white focus:ring-2 focus:ring-green-500 transition-all appearance-none cursor-pointer"
                        value={depMemberForm.departmentId || 'pedagogica'}
                        onChange={e => setDepMemberForm({ ...depMemberForm, departmentId: e.target.value })}
                      >
                        {DEPARTMENTS.map(d => (
                          <option key={d.id} value={d.id}>{d.name}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <InputGroup
                      label="Email de Contacto"
                      type="email"
                      value={depMemberForm.email || ''}
                      onChange={v => setDepMemberForm({ ...depMemberForm, email: v })}
                      placeholder="exemplo@escola.ao"
                    />
                    <InputGroup
                      label="Telemóvel / WhatsApp"
                      value={depMemberForm.phone || ''}
                      onChange={v => setDepMemberForm({ ...depMemberForm, phone: v })}
                      placeholder="Ex: 923000000"
                    />
                  </div>

                  <InputGroup
                    label="Palavra-passe de Acesso"
                    type="password"
                    value={depMemberForm.password || ''}
                    onChange={v => setDepMemberForm({ ...depMemberForm, password: v })}
                    placeholder="Introduza a senha de acesso (Padrão: 123456)"
                  />

                  <div className="pt-2 flex gap-2">
                    <button
                      type="submit"
                      className="flex-1 py-4 bg-green-600 hover:bg-green-700 text-white font-black rounded-2xl uppercase text-[10px] tracking-wider shadow-lg transition-all"
                    >
                      {editingDepMemberId ? 'Guardar Alterações' : 'Concluir Cadastro'}
                    </button>
                    {editingDepMemberId && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingDepMemberId(null);
                          setDepMemberForm({
                            departmentId: activeDepartmentId,
                            name: '',
                            role: '',
                            email: '',
                            phone: '',
                            password: ''
                          });
                        }}
                        className="px-4 bg-gray-200 hover:bg-gray-300 text-gray-700 font-bold rounded-2xl text-[10px] uppercase transition-all"
                      >
                        Cancelar
                      </button>
                    )}
                  </div>
                </form>
              </div>
            </div>

            {/* PAINEL DIREITO: LISTAGEM DE MEMBROS */}
            <div className="lg:col-span-7 bg-white rounded-[2.5rem] shadow-xl border border-gray-100 overflow-hidden flex flex-col h-fit">
              <div className="p-6 bg-gray-50 border-b flex justify-between items-center">
                <div>
                  <h3 className="font-black text-xs uppercase tracking-widest text-gray-400">Quadro de Membros</h3>
                  <p className="text-sm font-black text-gray-800 mt-1 uppercase">
                    {DEPARTMENTS.find(d => d.id === activeDepartmentId)?.name}
                  </p>
                </div>
                <span className="text-[10px] bg-green-100 text-green-700 px-3 py-1 rounded-full font-black uppercase">
                  {depMembers.filter(m => m.departmentId === activeDepartmentId).length} Membros
                </span>
              </div>

              {['pedagogica', 'secretaria', 'rh', 'seguranca'].includes(activeDepartmentId) && (
                <div className="p-5 bg-indigo-50 border-b border-indigo-100 flex flex-col sm:flex-row justify-between items-center gap-4 animate-fade-in">
                  <div className="text-left">
                    <p className="text-xs font-black text-indigo-900 uppercase">Consola Operacional Disponível</p>
                    <p className="text-[10px] text-indigo-500 font-bold uppercase mt-0.5">Aceda para visualizar e gerir o painel interativo deste departamento.</p>
                  </div>
                  <button
                    onClick={() => setViewingConsole(true)}
                    className="w-full sm:w-auto px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-[10px] font-black uppercase tracking-wider transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-1.5 active:scale-95 cursor-pointer"
                  >
                    <span>Aceder à Consola</span> ➔
                  </button>
                </div>
              )}

              <div className="divide-y divide-gray-50">
                {depMembers.filter(m => m.departmentId === activeDepartmentId).length === 0 ? (
                  <div className="p-10 text-center text-gray-400 space-y-2">
                    <span className="text-4xl block">👥</span>
                    <p className="text-xs italic">Nenhum membro cadastrado neste departamento ainda.</p>
                    <p className="text-[10px]">Use o formulário ao lado para registar novos membros e gerir a equipa.</p>
                  </div>
                ) : (
                  depMembers
                    .filter(m => m.departmentId === activeDepartmentId)
                    .map(m => (
                      <div key={m.id} className="p-6 hover:bg-gray-50/50 transition-colors flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="w-2.5 h-2.5 rounded-full bg-green-500"></span>
                            <h4 className="font-bold text-gray-900 text-base">{m.name}</h4>
                          </div>
                          <p className="text-[10px] font-black text-indigo-600 uppercase tracking-wider pl-4">
                            {m.role}
                          </p>
                          <div className="flex flex-wrap gap-4 text-xs text-gray-400 pl-4 pt-1">
                            {m.email && <span className="flex items-center gap-1">✉️ {m.email}</span>}
                            {m.phone && <span className="flex items-center gap-1">📞 {m.phone}</span>}
                          </div>
                        </div>

                        <div className="flex gap-2 self-end md:self-auto">
                          <button
                            onClick={() => handleEditDepMember(m)}
                            className="px-3 py-1.5 bg-gray-100 hover:bg-indigo-50 hover:text-indigo-600 text-gray-600 rounded-xl text-[10px] font-black uppercase transition-all"
                          >
                            Editar
                          </button>
                          <button
                            onClick={() => handleDeleteDepMember(m.id)}
                            className="px-3 py-1.5 bg-red-50 hover:bg-red-100 text-red-600 rounded-xl text-[10px] font-black uppercase transition-all"
                          >
                            Remover
                          </button>
                        </div>
                      </div>
                    ))
                )}
              </div>
            </div>
          </div>
        ))}
        </>
      )}

      {activeTab === 'students' && (
        <StudentDirectoryView
          students={students}
          confirmedStudentIds={confirmedStudentIds}
          studentSearch={studentSearch}
          setStudentSearch={setStudentSearch}
          studentYearFilter={studentYearFilter}
          setStudentYearFilter={setStudentYearFilter}
          studentLevelFilter={studentLevelFilter}
          setStudentLevelFilter={setStudentLevelFilter}
          studentGradeFilter={studentGradeFilter}
          setStudentGradeFilter={setStudentGradeFilter}
          studentCourseFilter={studentCourseFilter}
          setStudentCourseFilter={setStudentCourseFilter}
          studentStatusFilter={studentStatusFilter}
          setStudentStatusFilter={setStudentStatusFilter}
          studentViewMode={studentViewMode}
          setStudentViewMode={setStudentViewMode}
          copiedStudentId={copiedStudentId}
          handleCopyStudentId={handleCopyStudentId}
          handleReloadStudentList={handleReloadStudentList}
          handleExportStudentListCSV={handleExportStudentListCSV}
          handlePrintStudentListPDF={handlePrintStudentListPDF}
          setActiveTab={setActiveTab}
          setSelectedStudentForQr={setSelectedStudentForQr}
          setPrintData={setPrintData}
          setEditingStudent={setEditingStudent}
          setDeletingStudent={setDeletingStudent}
          expandedSections={expandedSections}
          toggleSection={toggleSection}
        />
      )}


       {activeTab === 'communication' && (
         <CommunicationHub 
           currentUser={{
             id: user?.id || user?.schoolId || 'school-admin',
             name: user?.name || 'Administração da Escola',
             email: user?.email || '',
             role: user?.role || UserRole.SCHOOL,
             schoolId: user?.schoolId || 'demo'
           }}
           schools={[{ id: user?.schoolId || 'demo', name: user?.name || 'Sua Escola', email: user?.email || '', whatsapp: '', status: 'active', plan: 'Profissional', createdAt: '' }]}
           teachers={teachers}
           students={students}
         />
       )}

      {activeTab === 'patrimonio' && (
        <PatrimonioConsole user={user} />
      )}

      {activeTab === 'settings' && (
        user?.isMember ? (
          <div className="bg-red-50 p-10 rounded-[2.5rem] border border-red-100 max-w-2xl mx-auto text-center space-y-4 shadow-sm">
            <span className="text-4xl">🚫</span>
            <h2 className="text-xl font-black text-red-950 uppercase tracking-tight">Acesso Restrito</h2>
            <p className="text-xs text-red-700 font-bold leading-relaxed">
              Lamentamos, mas os membros registados de departamento não têm autorização para editar o preçário, IBAN, ou configurações administrativas da instituição.
            </p>
          </div>
        ) : (
          <div className="max-w-5xl mx-auto space-y-8 animate-fade-in">
            {/* SUB-TABS NAVIGATION */}
            <div className="flex border border-gray-100 bg-white p-2 rounded-[2rem] shadow-sm gap-2">
              <button
                onClick={() => setSettingsSubTab('profile')}
                className={`flex-1 py-4 px-6 rounded-[1.5rem] text-xs font-black uppercase tracking-wider transition-all flex items-center justify-center gap-2 ${
                  settingsSubTab === 'profile'
                    ? 'bg-gray-900 text-white shadow-md'
                    : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
                }`}
              >
                ⚙️ Definições Gerais
              </button>
              <button
                onClick={() => setSettingsSubTab('audit')}
                className={`flex-1 py-4 px-6 rounded-[1.5rem] text-xs font-black uppercase tracking-wider transition-all flex items-center justify-center gap-2 ${
                  settingsSubTab === 'audit'
                    ? 'bg-gray-900 text-white shadow-md'
                    : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
                }`}
              >
                📜 Registo de Auditoria (Audit Trail)
              </button>
            </div>

            {settingsSubTab === 'profile' ? (
              <div className="bg-white p-10 rounded-[2.5rem] shadow-xl border border-gray-100 max-w-2xl mx-auto">
                <h2 className="text-2xl font-black mb-8 text-gray-900 tracking-tight uppercase">Definições da Instituição</h2>
                <form onSubmit={handleUpdateSchoolProfile} className="space-y-6">
                  <div className="grid md:grid-cols-2 gap-6">
                    <InputGroup label="Nome da Escola" value={schoolSettings.name} onChange={v => setSchoolSettings({...schoolSettings, name: v})} />
                    <InputGroup label="Email Administrativo" value={schoolSettings.email} onChange={v => setSchoolSettings({...schoolSettings, email: v})} />
                  </div>
                  <div className="grid md:grid-cols-2 gap-6">
                    <InputGroup label="WhatsApp de Suporte" value={schoolSettings.whatsapp} onChange={v => setSchoolSettings({...schoolSettings, whatsapp: v})} />
                    <InputGroup label="Alterar Palavra Passe" type="password" value={schoolSettings.password} onChange={v => setSchoolSettings({...schoolSettings, password: v})} />
                  </div>

                  {/* IBAN DO COLEGIO E OUTRAS FORMAS DE PAGAMENTO */}
                  <div className="border-t pt-6 space-y-4">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-xl">🏦</span>
                      <h3 className="text-sm font-black uppercase text-gray-800 tracking-wider">Dados de Faturação & Cobrança</h3>
                    </div>
                    <p className="text-xs text-gray-400 font-medium">Configure os canais bancários oficiais da escola para pagamentos de propinas e serviços.</p>
                    
                    <div className="grid md:grid-cols-2 gap-6">
                      <InputGroup 
                        label="IBAN do Colégio" 
                        value={schoolSettings.iban || ''} 
                        onChange={v => setSchoolSettings({...schoolSettings, iban: v})} 
                        placeholder="Ex: AO06.0040.0000.1234.5678.9012.3"
                      />
                      <InputGroup 
                        label="Formas de Pagamento Aceites" 
                        value={schoolSettings.paymentMethods || ''} 
                        onChange={v => setSchoolSettings({...schoolSettings, paymentMethods: v})} 
                        placeholder="Ex: Multicaixa Express, Transferência Bancária, Depósito"
                      />
                    </div>
                  </div>

                  {/* DIRECCIONAMENTO PARA CONFIGURAÇÃO ACADÉMICA */}
                  <div className="border-t pt-6">
                    <div className="bg-indigo-50/70 p-6 rounded-2xl border border-indigo-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                      <div>
                        <h4 className="text-xs font-black uppercase text-indigo-950 tracking-wider flex items-center gap-2">
                          <span>💰</span> Propinas & Preços de Folhas de Prova
                        </h4>
                        <p className="text-xs text-indigo-700 font-medium mt-1 leading-relaxed">
                          A parametrização de propinas, emolumentos, taxas e o preço das Folhas de Prova é gerida centralmente na <strong>Configuração Académica</strong>.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveTab('academic_config')}
                        className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-black uppercase tracking-wider transition shadow-sm shrink-0 cursor-pointer"
                      >
                        Ir para Config. Académica →
                      </button>
                    </div>
                  </div>

                  <div className="bg-blue-50 p-6 rounded-2xl border border-blue-100">
                    <div className="flex justify-between items-center">
                      <div>
                        <p className="text-[10px] font-black text-blue-600 uppercase mb-1">Plano Atual</p>
                        <p className="text-lg font-black text-blue-900">{user?.plan || 'Profissional'}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-[10px] font-black text-blue-400 uppercase">Validade</p>
                        <p className="text-xs font-bold text-blue-800">Vitalício / Activo</p>
                      </div>
                    </div>
                  </div>
                  <button type="submit" className="w-full py-5 bg-gray-900 text-white font-black rounded-2xl shadow-xl hover:bg-black transition-all uppercase tracking-widest">
                    Guardar Definições
                  </button>
                </form>
              </div>
            ) : (() => {
              const filteredLogs = auditLogs.filter(log => {
                const matchesSearch = 
                  log.description.toLowerCase().includes(auditSearch.toLowerCase()) ||
                  log.userName.toLowerCase().includes(auditSearch.toLowerCase()) ||
                  log.action.toLowerCase().includes(auditSearch.toLowerCase());
                const matchesCategory = auditCategoryFilter === 'all' || log.category === auditCategoryFilter;
                return matchesSearch && matchesCategory;
              });

              const propinasCount = auditLogs.filter(l => l.category === 'Propinas').length;
              const documentosCount = auditLogs.filter(l => l.category === 'Documentos').length;
              const academicosCount = auditLogs.filter(l => l.category === 'Registos Académicos').length;

              const handleExportJSON = () => {
                const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(auditLogs, null, 2));
                const downloadAnchor = document.createElement('a');
                downloadAnchor.setAttribute("href", dataStr);
                downloadAnchor.setAttribute("download", `registo_auditoria_${user?.schoolId || 'tf'}.json`);
                document.body.appendChild(downloadAnchor);
                downloadAnchor.click();
                downloadAnchor.remove();
              };

              return (
                <div className="bg-white p-8 rounded-[2.5rem] shadow-xl border border-gray-100 space-y-8 animate-fade-in">
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-gray-100 pb-6">
                    <div>
                      <h2 className="text-2xl font-black text-gray-900 tracking-tight uppercase">Registo de Auditoria (Audit Trail)</h2>
                      <p className="text-xs text-gray-500 font-medium">Histórico transparente de alterações em propinas, emolumentos de documentos e registos académicos.</p>
                    </div>
                    <button
                      onClick={handleExportJSON}
                      className="flex items-center gap-2 py-3 px-5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-xl text-xs font-black uppercase transition-all shadow-sm"
                    >
                      📥 Exportar Histórico (JSON)
                    </button>
                  </div>

                  {/* METRICS */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="bg-gray-50/50 p-4 rounded-2xl border border-gray-100">
                      <span className="text-[10px] font-black text-gray-400 uppercase block mb-1">Total Geral</span>
                      <span className="text-xl font-black text-gray-800">{auditLogs.length}</span>
                    </div>
                    <div className="bg-emerald-50/50 p-4 rounded-2xl border border-emerald-100">
                      <span className="text-[10px] font-black text-emerald-600 uppercase block mb-1">💵 Propinas</span>
                      <span className="text-xl font-black text-emerald-700">{propinasCount}</span>
                    </div>
                    <div className="bg-blue-50/50 p-4 rounded-2xl border border-blue-100">
                      <span className="text-[10px] font-black text-blue-600 uppercase block mb-1">📄 Documentos</span>
                      <span className="text-xl font-black text-blue-700">{documentosCount}</span>
                    </div>
                    <div className="bg-purple-50/50 p-4 rounded-2xl border border-purple-100">
                      <span className="text-[10px] font-black text-purple-600 uppercase block mb-1">🎓 Académico</span>
                      <span className="text-xl font-black text-purple-700">{academicosCount}</span>
                    </div>
                  </div>

                  {/* CONTROLS */}
                  <div className="flex flex-col sm:flex-row gap-4">
                    <div className="flex-1 relative">
                      <input
                        type="text"
                        placeholder="Pesquisar por alteração, autor ou ação..."
                        value={auditSearch}
                        onChange={e => setAuditSearch(e.target.value)}
                        className="w-full pl-4 pr-10 py-3.5 bg-gray-50 border border-gray-200 rounded-2xl text-xs font-bold focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                      />
                      <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 text-xs">🔍</span>
                    </div>
                    <select
                      value={auditCategoryFilter}
                      onChange={e => setAuditCategoryFilter(e.target.value)}
                      className="p-3.5 bg-gray-50 border border-gray-200 rounded-2xl text-xs font-bold outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500 transition-all shrink-0"
                    >
                      <option value="all">Todas as Categorias</option>
                      <option value="Propinas">Propinas</option>
                      <option value="Documentos">Documentos</option>
                      <option value="Registos Académicos">Registos Académicos</option>
                    </select>
                  </div>

                  {/* LOGS TIMELINE */}
                  <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
                    {filteredLogs.length === 0 ? (
                      <div className="text-center py-12 bg-gray-50/50 rounded-3xl border border-dashed border-gray-200">
                        <span className="text-3xl block mb-2">📜</span>
                        <p className="text-xs font-black text-gray-400 uppercase tracking-wider">Nenhum registo encontrado</p>
                        <p className="text-[10px] text-gray-400 mt-1">Tente ajustar os critérios de pesquisa ou filtros aplicados.</p>
                      </div>
                    ) : (
                      <div className="divide-y divide-gray-100">
                        {filteredLogs.map(log => {
                          let badgeClass = '';
                          let icon = '';

                          switch (log.category) {
                            case 'Propinas':
                              badgeClass = 'bg-emerald-50 text-emerald-700 border-emerald-100';
                              icon = '💵';
                              break;
                            case 'Documentos':
                              badgeClass = 'bg-blue-50 text-blue-700 border-blue-100';
                              icon = '📄';
                              break;
                            case 'Registos Académicos':
                              badgeClass = 'bg-purple-50 text-purple-700 border-purple-100';
                              icon = '🎓';
                              break;
                          }

                          return (
                            <div key={log.id} className="py-4 flex items-start gap-4 hover:bg-gray-50/50 px-2 rounded-2xl transition-all">
                              {/* ICON MARKER */}
                              <div className={`w-10 h-10 rounded-xl ${badgeClass} border flex items-center justify-center text-lg shrink-0 shadow-sm`}>
                                {icon}
                              </div>

                              {/* DETAILS */}
                              <div className="flex-1 min-w-0 space-y-1.5">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <div className="flex items-center gap-2">
                                    <span className="text-xs font-black text-gray-800">{log.userName}</span>
                                    <span className="px-2 py-0.5 rounded-md bg-gray-100 text-gray-500 text-[9px] font-black uppercase tracking-tight">
                                      {log.userRole}
                                    </span>
                                  </div>
                                  <span className="text-[10px] text-gray-400 font-mono">
                                    {new Date(log.timestamp).toLocaleString('pt-PT')}
                                  </span>
                                </div>
                                
                                <p className="text-xs text-gray-600 font-medium leading-relaxed">
                                  {log.description}
                                </p>

                                <div className="flex items-center gap-3">
                                  <span className={`px-2 py-0.5 rounded-full border text-[9px] font-bold uppercase tracking-tight ${badgeClass}`}>
                                    {log.category}
                                  </span>
                                  <span className="text-[9px] text-gray-400 font-mono uppercase">
                                    CÓD: {log.action}
                                  </span>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              );
            })()}
          </div>
        )
      )}

      {activeTab === 'main' && (
        <div className="space-y-8">
          {/* Permission and Role-Specific Statistical Summary */}
          <RoleBasedStatsSummary
            user={user}
            students={students}
            teachers={teachers}
            financeRecords={financeRecords}
            attendance={attendance}
            departmentId={user?.departmentId}
          />

          <div className="grid md:grid-cols-4 gap-6">
            <StatCard title="Alunos Totais" value={students.length} color="blue" />
            <StatCard title="Professores" value={teachers.length} color="orange" />
            <StatCard title="Matrículas 24/25" value={students.length} color="purple" />
            <StatCard title="SaaS Status" value="Ativo" color="green" />
          </div>

          {/* ACADEMIC PERFORMANCE VISUALIZATION - RECHARTS */}
          <div className="grid lg:grid-cols-12 gap-8">
            {/* GRAFICO 1: PROGRESSO MEDIO POR NIVEL */}
            <div className="lg:col-span-7 bg-white p-8 rounded-[2.5rem] shadow-xl border border-gray-100 flex flex-col justify-between">
              <div>
                <span className="text-[10px] bg-indigo-50 text-indigo-600 px-3 py-1 rounded-full font-black uppercase tracking-widest">Recharts Integrado</span>
                <h3 className="text-xl font-black mt-2 text-gray-900 tracking-tight">Progresso Académico por Nível de Ensino</h3>
                <p className="text-xs text-gray-400 font-medium mt-1">Média de rendimento escolar dos alunos em percentagem (%)</p>
              </div>

              <div className="h-72 w-full mt-6">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={levelPerformanceData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} fontWeight="bold" axisLine={false} tickLine={false} />
                    <YAxis stroke="#94a3b8" fontSize={10} fontWeight="bold" domain={[0, 100]} axisLine={false} tickLine={false} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#0f172a', borderRadius: '1rem', border: 'none', color: '#fff' }} 
                      labelStyle={{ fontWeight: 'black', color: '#10b981', fontSize: '11px', textTransform: 'uppercase' }}
                    />
                    <Bar dataKey="Progresso" fill="#4f46e5" radius={[10, 10, 0, 0]} maxBarSize={45}>
                      {levelPerformanceData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={index % 2 === 0 ? '#4f46e5' : '#10b981'} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* GRAFICO 2: DISTRIBUICAO DE DESEMPENHO */}
            <div className="lg:col-span-5 bg-white p-8 rounded-[2.5rem] shadow-xl border border-gray-100 flex flex-col justify-between">
              <div>
                <span className="text-[10px] bg-green-50 text-green-600 px-3 py-1 rounded-full font-black uppercase tracking-widest">Rendimento Global</span>
                <h3 className="text-xl font-black mt-2 text-gray-900 tracking-tight">Distribuição de Aproveitamento</h3>
                <p className="text-xs text-gray-400 font-medium mt-1">Classificação do rendimento de todos os alunos matriculados</p>
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-4 mt-6">
                <div className="h-48 w-48 relative flex-shrink-0 mx-auto">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={distributionData}
                        cx="50%"
                        cy="50%"
                        innerRadius={55}
                        outerRadius={75}
                        paddingAngle={4}
                        dataKey="value"
                      >
                        {distributionData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#0f172a', borderRadius: '1rem', border: 'none', color: '#fff' }} 
                      />
                    </PieChart>
                  </ResponsiveContainer>
                  {/* Total indicator in center */}
                  <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                    <span className="text-2xl font-black text-gray-900">{students.length || 0}</span>
                    <span className="text-[9px] font-black uppercase text-gray-400 tracking-wider">Alunos</span>
                  </div>
                </div>

                {/* Legend list */}
                <div className="flex-1 space-y-3 w-full">
                  {distributionData.map((d, i) => (
                    <div key={i} className="flex items-center justify-between text-xs bg-gray-50 hover:bg-gray-100/70 p-2.5 rounded-xl transition">
                      <div className="flex items-center gap-2">
                        <span className="w-3 h-3 rounded-full" style={{ backgroundColor: d.color }}></span>
                        <span className="font-bold text-gray-700">{d.name}</span>
                      </div>
                      <span className="font-black text-gray-900">{d.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* EVOLUÇÃO ACADÉMICA TRIMESTRAL (AREA CHART) */}
          <div className="bg-white p-8 rounded-[2.5rem] shadow-xl border border-gray-100">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
              <div>
                <span className="text-[10px] bg-indigo-50 text-indigo-600 px-3 py-1 rounded-full font-black uppercase tracking-widest">Histórico de Provas</span>
                <h3 className="text-xl font-black mt-2 text-gray-900 tracking-tight">Evolução de Médias Trimestrais</h3>
                <p className="text-xs text-gray-400 font-medium mt-1">Comparativo de desempenho médio por período avaliativo</p>
              </div>
              <div className="bg-gray-50 border border-gray-100 p-1.5 rounded-2xl flex gap-1">
                <span className="text-[9px] font-black text-gray-500 uppercase px-3 py-1.5 rounded-lg bg-white shadow-sm">Ano Letivo Corrente</span>
              </div>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={evolutionData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorRef" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} fontWeight="bold" axisLine={false} tickLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={10} fontWeight="bold" domain={[0, 20]} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderRadius: '1rem', border: 'none', color: '#fff' }} />
                  <Legend verticalAlign="top" height={36} wrapperStyle={{ fontSize: '10px', fontWeight: 'bold', textTransform: 'uppercase' }} />
                  <Area type="monotone" dataKey="Média Geral" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorGrad)" />
                  <Area type="monotone" dataKey="Meta" stroke="#6366f1" strokeWidth={2} strokeDasharray="4 4" fillOpacity={1} fill="url(#colorRef)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const StatCard: React.FC<{ title: string; value: string | number; color: string }> = ({ title, value, color }) => {
  const cMap: any = { blue: 'bg-blue-600', orange: 'bg-orange-500', purple: 'bg-indigo-600', green: 'bg-emerald-600' };
  return (
    <div className={`${cMap[color]} p-8 rounded-[2rem] text-white shadow-xl`}>
      <h4 className="text-[10px] font-black uppercase opacity-60 mb-2">{title}</h4>
      <div className="text-4xl font-black">{value}</div>
    </div>
  );
};

export const InputGroup: React.FC<{ label: string; value: any; onChange: (v: string) => void; placeholder?: string; type?: 'text' | 'select' | 'password' | 'email'; options?: string[] }> = ({ label, value, onChange, placeholder, type = 'text', options }) => {
  const [showPassword, setShowPassword] = useState(false);
  const inputType = type === 'password' ? (showPassword ? 'text' : 'password') : type;
  return (
    <div className="w-full text-left">
      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-2 ml-1">{label}</label>
      <div className="relative">
        {type === 'select' ? (
          <select className="w-full p-4 bg-gray-50 border border-gray-200 rounded-2xl outline-none font-bold text-gray-800 focus:bg-white focus:ring-2 focus:ring-green-500 transition-all appearance-none cursor-pointer" value={value || ''} onChange={e => onChange(e.target.value)}>
            <option value="">Selecione...</option>
            {options?.map(o => <option key={o} value={o}>{o}</option>)}
          </select>
        ) : (
          <input type={inputType} placeholder={placeholder} className={`w-full p-4 bg-gray-50 border border-gray-200 rounded-2xl outline-none font-bold text-gray-800 focus:bg-white focus:ring-2 focus:ring-green-500 transition-all ${type === 'password' ? 'pr-12' : ''}`} value={value || ''} onChange={e => onChange(e.target.value)} />
        )}
        {type === 'password' && (
          <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 font-bold text-[10px] uppercase">
            {showPassword ? 'Ocultar' : 'Ver'}
          </button>
        )}
      </div>
    </div>
  );
};

export default SchoolDashboard;
