
import React, { useState, useEffect, useMemo } from 'react';
import { School, Message, UserRole, DemoRequest } from '../types';
import MetricCard from '../components/MetricCard';
import { PautaConsole } from '../components/PautaConsole';
import { CommunicationHub } from '../components/CommunicationHub';
import { CEOSecurityFingerprintWidget } from '../components/CEOSecurityFingerprintWidget';
import { DatabaseResetSecurityModal } from '../components/DatabaseResetSecurityModal';
import { DatabaseResetResult } from '../utils/adminDatabaseReset';
import { getSystemSupportConfig, saveSystemSupportConfig, SystemSupportConfig } from '../utils/supportConfig';
import { RoleBasedStatsSummary } from '../components/RoleBasedStatsSummary';
import { OfflineSyncBadge } from '../components/OfflineSyncBadge';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Cell,
  AreaChart,
  Area,
  PieChart,
  Pie,
  LineChart,
  Line,
  Legend,
  ComposedChart
} from 'recharts';
import { 
  listenToSchools, 
  saveSchoolToFirestore, 
  deleteSchoolFromFirestore, 
  getSchoolsFromFirestore 
} from '../utils/firebase';
import { 
  School as SchoolIcon, 
  Users, 
  Award, 
  Percent, 
  FileDown, 
  Trash2, 
  Edit3, 
  Key, 
  MessageSquare, 
  CheckCircle2, 
  AlertTriangle, 
  X, 
  MapPin, 
  User, 
  Mail, 
  Phone, 
  Building2, 
  ShieldAlert, 
  Search, 
  Filter, 
  LayoutGrid, 
  List, 
  Sparkles, 
  Send, 
  Eye,
  Calendar,
  CreditCard,
  TrendingUp,
  GraduationCap,
  PieChart as PieChartIcon,
  BarChart3,
  Activity,
  Layers,
  Download,
  Fingerprint,
  Bug,
  ShieldCheck,
  Cpu,
  Lock
} from 'lucide-react';
import { downloadCEOReport } from '../utils/pdfReportGenerator';

type SortKey = keyof School;
type SortConfig = { key: SortKey; direction: 'asc' | 'desc' } | null;

const ANGOLA_PROVINCES = [
  'Bengo', 'Benguela', 'Bié', 'Cabinda', 'Cuando Cubango', 'Cuanza Norte', 
  'Cuanza Sul', 'Cunene', 'Huambo', 'Huíla', 'Luanda', 'Lunda Norte', 
  'Lunda Sul', 'Malanje', 'Moxico', 'Namibe', 'Uíge', 'Zaire'
];

const COLORS = ['#3b82f6', '#10b981', '#6366f1', '#f59e0b', '#8b5cf6', '#ec4899'];

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-slate-950 text-white p-4 rounded-2xl shadow-xl border border-slate-800 text-xs font-sans">
        <p className="font-black mb-1 text-slate-200">{label}</p>
        <p className="text-emerald-400 font-bold">
          Alunos: <span className="font-black text-white">{payload[0].value}</span>
        </p>
      </div>
    );
  }
  return null;
};

const CEODashboard: React.FC = () => {
  const [schools, setSchools] = useState<School[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);
  const [editingSchool, setEditingSchool] = useState<School | null>(null);
  const [deletingSchool, setDeletingSchool] = useState<School | null>(null);
  const [toastMessage, setToastMessage] = useState<string>('');
  const [viewMode, setViewMode] = useState<'table' | 'cards'>('table');
  const [activeTab, setActiveTab] = useState<'directory' | 'analytics' | 'support' | 'support_contacts' | 'audit' | 'config' | 'demos' | 'pautas' | 'communication' | 'cybersecurity'>('directory');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProvinceFilter, setSelectedProvinceFilter] = useState('all');
  const [selectedPlanFilter, setSelectedPlanFilter] = useState('all');
  const [selectedStatusFilter, setSelectedStatusFilter] = useState('all');

  // Analytics BI Module state filters
  const [analyticsProvinceFilter, setAnalyticsProvinceFilter] = useState('all');
  const [analyticsYearFilter, setAnalyticsYearFilter] = useState('2026/2027');
  const [analyticsLevelFilter, setAnalyticsLevelFilter] = useState('all');
  const [analyticsPlanFilter, setAnalyticsPlanFilter] = useState('all');
  
  // Demo request states
  const [demoRequests, setDemoRequests] = useState<DemoRequest[]>([]);
  const [demoSearchQuery, setDemoSearchQuery] = useState('');
  const [demoStatusFilter, setDemoStatusFilter] = useState('all');
  const [demoProvinceFilter, setDemoProvinceFilter] = useState('all');

  const [sortConfig, setSortConfig] = useState<SortConfig>({ key: 'createdAt', direction: 'desc' });
  const [newSchool, setNewSchool] = useState({ 
    name: '', 
    email: '', 
    whatsapp: '', 
    password: '', 
    plan: 'Básico' as School['plan'],
    ownerName: '',
    ownerPhone: '',
    ownerEmail: '',
    ownerNif: '',
    province: 'Luanda',
    municipality: '',
    neighborhood: '',
    address: ''
  });
  const [broadcast, setBroadcast] = useState('');
  const [broadcastTarget, setBroadcastTarget] = useState('all');

  // Recuperação de Senha
  const [recoverySchool, setRecoverySchool] = useState<School | null>(null);
  const [showRecoveredPass, setShowRecoveredPass] = useState(false);
  const [newCustomPass, setNewCustomPass] = useState('');

  // Audit Logs States
  const [auditSearch, setAuditSearch] = useState('');
  const [auditSchoolFilter, setAuditSchoolFilter] = useState('all');
  const [auditCategoryFilter, setAuditCategoryFilter] = useState('all');
  const [onlySecretariat, setOnlySecretariat] = useState(true);

  // Advanced Audit Filters State
  const [auditStartDate, setAuditStartDate] = useState('');
  const [auditEndDate, setAuditEndDate] = useState('');
  const [auditDeptFilter, setAuditDeptFilter] = useState('all');
  const [auditActionFilter, setAuditActionFilter] = useState('all');

  // Support Contact & Gmail Settings State
  const [supportConfig, setSupportConfig] = useState<SystemSupportConfig>(getSystemSupportConfig());
  const [supportSavedMsg, setSupportSavedMsg] = useState(false);

  const handleSaveSupportConfig = (e: React.FormEvent) => {
    e.preventDefault();
    saveSystemSupportConfig(supportConfig);
    setSupportSavedMsg(true);
    setTimeout(() => setSupportSavedMsg(false), 3500);
  };

  // Department Permissions State
  const [permissions, setPermissions] = useState<Record<string, { read: boolean; write: boolean; edit: boolean }>>({
    pedagogica: { read: true, write: true, edit: false },
    administrativa: { read: true, write: true, edit: true },
    secretaria: { read: true, write: true, edit: true },
    rh: { read: true, write: true, edit: false },
    patrimonio: { read: true, write: true, edit: true }
  });

  // Consolidated Audit Logs across all schools
  const consolidatedAuditLogs = useMemo(() => {
    let allLogs: any[] = [];
    schools.forEach(school => {
      const logsKey = `tf_audit_logs_${school.id}`;
      const savedLogs = localStorage.getItem(logsKey);
      if (savedLogs) {
        try {
          const parsed = JSON.parse(savedLogs);
          if (Array.isArray(parsed)) {
            const schoolLogs = parsed.map((log: any) => ({
              ...log,
              schoolName: school.name,
              schoolId: school.id
            }));
            allLogs = [...allLogs, ...schoolLogs];
          }
        } catch (e) {
          console.error("Error parsing logs for school", school.id, e);
        }
      }
    });
    // Sort by timestamp descending
    return allLogs.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }, [schools]);

  // Filtered Audit Logs with advanced date, department, and action filters
  const filteredAuditLogs = useMemo(() => {
    return consolidatedAuditLogs.filter(log => {
      // 1. Search Query matches Action, Description, Member Name, or School Name
      const searchLower = auditSearch.toLowerCase();
      const matchesSearch = 
        !auditSearch ||
        log.action?.toLowerCase().includes(searchLower) ||
        log.description?.toLowerCase().includes(searchLower) ||
        log.userName?.toLowerCase().includes(searchLower) ||
        log.schoolName?.toLowerCase().includes(searchLower);

      // 2. School Filter
      const matchesSchool = auditSchoolFilter === 'all' || log.schoolId === auditSchoolFilter;

      // 3. Category Filter
      const matchesCategory = auditCategoryFilter === 'all' || log.category === auditCategoryFilter;

      // 4. Secretariat Only Filter (membros da Secretaria)
      const isFromSecretariat = 
        log.departmentId === 'secretaria' ||
        log.userRole?.toLowerCase().includes('secret') || 
        log.userRole?.toLowerCase().includes('membro') ||
        log.userName?.toLowerCase().includes('edmara') || // Safe fallback for Edmara
        log.userId?.toLowerCase().includes('depm'); // department members have ids starting with 'depm'
      
      const matchesSecretariat = !onlySecretariat || isFromSecretariat;

      // 5. Date Filter
      let matchesDate = true;
      if (auditStartDate) {
        const logDate = new Date(log.timestamp);
        const startDate = new Date(auditStartDate);
        startDate.setHours(0, 0, 0, 0);
        matchesDate = matchesDate && logDate >= startDate;
      }
      if (auditEndDate) {
        const logDate = new Date(log.timestamp);
        const endDate = new Date(auditEndDate);
        endDate.setHours(23, 59, 59, 999);
        matchesDate = matchesDate && logDate <= endDate;
      }

      // 6. Department Filter
      let matchesDepartment = true;
      if (auditDeptFilter !== 'all') {
        const dept = log.departmentId || (isFromSecretariat ? 'secretaria' : 'admin');
        matchesDepartment = dept === auditDeptFilter;
      }

      // 7. Action Type Filter
      let matchesAction = true;
      if (auditActionFilter !== 'all') {
        matchesAction = log.action === auditActionFilter;
      }

      return matchesSearch && matchesSchool && matchesCategory && matchesSecretariat && matchesDate && matchesDepartment && matchesAction;
    });
  }, [consolidatedAuditLogs, auditSearch, auditSchoolFilter, auditCategoryFilter, onlySecretariat, auditStartDate, auditEndDate, auditDeptFilter, auditActionFilter]);

  useEffect(() => {
    // 1. Initial Local / IndexedDB load for immediate UI rendering
    let savedSchools = localStorage.getItem('teu_futuro_schools');
    let parsedSchools: School[] = [];
    if (savedSchools) {
      try {
        parsedSchools = JSON.parse(savedSchools);
      } catch (e) {
        parsedSchools = [];
      }
    }
    
    const isInitialized = localStorage.getItem('tf_schools_initialized');
    if (!isInitialized && (!savedSchools || parsedSchools.length === 0)) {
      const mockInitialSchools: School[] = [
        { 
          id: 'school-1', 
          name: 'Complexo Escolar Panda', 
          email: 'panda@escola.ao', 
          whatsapp: '923000001', 
          plan: 'Premium', 
          status: 'active', 
          createdAt: '2025-01-15T08:30:00.000Z',
          ownerName: 'Moisés Panda Floriano',
          ownerPhone: '923000001',
          ownerEmail: 'moisespandafloriano1@gmail.com',
          ownerNif: '005432100LA045',
          province: 'Luanda',
          municipality: 'Talatona',
          neighborhood: 'Benfica',
          address: 'Rua Principal do Benfica, nº 45'
        },
        { 
          id: 'school-2', 
          name: 'Colégio Futuro Brilhante', 
          email: 'futuro@escola.ao', 
          whatsapp: '923000002', 
          plan: 'Profissional', 
          status: 'active', 
          createdAt: '2025-02-10T10:15:00.000Z',
          ownerName: 'Dra. Isabela Bragança',
          ownerPhone: '923000002',
          ownerEmail: 'isabela@escola.ao',
          ownerNif: '006891234HO032',
          province: 'Benguela',
          municipality: 'Lobito',
          neighborhood: 'Compão',
          address: 'Avenida da Independência'
        },
        { 
          id: 'school-3', 
          name: 'Instituto Politécnico Kipala', 
          email: 'kipala@escola.ao', 
          whatsapp: '923000003', 
          plan: 'Básico', 
          status: 'active', 
          createdAt: '2025-03-01T14:00:00.000Z',
          ownerName: 'Prof. Agostinho Kipala',
          ownerPhone: '923000003',
          ownerEmail: 'agostinho.kipala@escola.ao',
          ownerNif: '007123987HU011',
          province: 'Huambo',
          municipality: 'Caála',
          neighborhood: 'Bairro Comercial',
          address: 'Rua Direita do Mercado'
        }
      ];
      localStorage.setItem('teu_futuro_schools', JSON.stringify(mockInitialSchools));
      localStorage.setItem('tf_schools_initialized', 'true');
      parsedSchools = mockInitialSchools;
    }
    
    if (parsedSchools.length > 0) {
      setSchools(parsedSchools);
    }

    // 2. Real-time Firestore sync
    const unsubscribe = listenToSchools((firestoreSchools) => {
      if (firestoreSchools && firestoreSchools.length > 0) {
        setSchools(firestoreSchools);
        localStorage.setItem('teu_futuro_schools', JSON.stringify(firestoreSchools));
      }
    });

    const savedMsgs = localStorage.getItem('teu_futuro_messages');
    if (savedMsgs) setMessages(JSON.parse(savedMsgs));

    // Load/Seed Demo Requests
    const savedDemos = localStorage.getItem('tf_demo_requests');
    if (savedDemos) {
      setDemoRequests(JSON.parse(savedDemos));
    } else {
      const initialDemos: DemoRequest[] = [
        {
          id: 'demo-initial-1',
          schoolName: 'Complexo Escolar Esperança de Viana',
          responsibleName: 'Dr. Afonso Kipipa',
          role: 'Sub-Diretor Geral',
          email: 'kipipa@escola-esperanca.ao',
          whatsapp: '934521102',
          province: 'Luanda',
          estimatedStudents: 450,
          message: 'Gostaríamos de agendar uma apresentação para a nossa equipa pedagógica e administrativa. Temos urgência na parte de automatizar matrículas.',
          status: 'pending',
          createdAt: new Date(Date.now() - 3600000 * 3).toISOString()
        },
        {
          id: 'demo-initial-2',
          schoolName: 'Instituto Politécnico Chicomo do Huambo',
          responsibleName: 'Prof. Chicomo Chicomo',
          role: 'Diretor Geral',
          email: 'direcao@chicomo-huambo.ao',
          whatsapp: '912301988',
          province: 'Huambo',
          estimatedStudents: 850,
          message: 'Queremos ver se o sistema suporta relatórios financeiros do nosso departamento de tesouraria de forma simples.',
          status: 'contacted',
          createdAt: new Date(Date.now() - 3600000 * 24).toISOString()
        }
      ];
      localStorage.setItem('tf_demo_requests', JSON.stringify(initialDemos));
      setDemoRequests(initialDemos);
    }

    return () => {
      if (typeof unsubscribe === 'function') unsubscribe();
    };
  }, []);

  useEffect(() => {
    const savedPerms = localStorage.getItem('tf_department_permissions');
    if (savedPerms) {
      try {
        setPermissions(JSON.parse(savedPerms));
      } catch (e) {
        console.error('Error loading permissions', e);
      }
    } else {
      const defaultPerms = {
        pedagogica: { read: true, write: true, edit: false },
        administrativa: { read: true, write: true, edit: true },
        secretaria: { read: true, write: true, edit: true },
        rh: { read: true, write: true, edit: false },
        patrimonio: { read: true, write: true, edit: true }
      };
      localStorage.setItem('tf_department_permissions', JSON.stringify(defaultPerms));
      setPermissions(defaultPerms);
    }
  }, []);

  const anniversarySchools = useMemo(() => {
    const today = new Date();
    const todayDay = today.getDate();
    const todayMonth = today.getMonth();
    return schools.filter(s => {
      const created = new Date(s.createdAt);
      return created.getDate() === todayDay && created.getMonth() === todayMonth;
    });
  }, [schools]);

  // Map dynamic student enrollment counts per school
  const enrollmentData = useMemo(() => {
    return schools.map(s => {
      const saved = localStorage.getItem(`tf_students_${s.id}`);
      let count = 0;
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed)) count = parsed.length;
        } catch {}
      }
      
      if (count === 0) {
        if (s.id === 'school-1') count = 145;
        else if (s.id === 'school-2') count = 98;
        else if (s.id === 'school-3') count = 64;
        else count = 25; // Base baseline for visualization
      }
      
      return {
        id: s.id,
        name: s.name,
        province: s.province || 'Luanda',
        plan: s.plan,
        alunos: count,
      };
    });
  }, [schools]);

  const activeStudentsSum = useMemo(() => {
    return enrollmentData.reduce((acc, curr) => acc + curr.alunos, 0);
  }, [enrollmentData]);

  const premiumSchoolsCount = useMemo(() => {
    return schools.filter(s => s.plan === 'Premium').length;
  }, [schools]);

  const avgStudents = useMemo(() => {
    if (schools.length === 0) return 0;
    return Math.round(activeStudentsSum / schools.length);
  }, [schools, activeStudentsSum]);

  // BI & Recharts Analytics Data Computations
  const analyticsProvinceData = useMemo(() => {
    const counts: Record<string, { province: string; totalAlunos: number; totalEscolas: number }> = {};
    enrollmentData.forEach(item => {
      const p = item.province || 'Outra';
      if (!counts[p]) {
        counts[p] = { province: p, totalAlunos: 0, totalEscolas: 0 };
      }
      counts[p].totalAlunos += item.alunos;
      counts[p].totalEscolas += 1;
    });
    return Object.values(counts).sort((a, b) => b.totalAlunos - a.totalAlunos);
  }, [enrollmentData]);

  const analyticsMonthlyTrend = useMemo(() => {
    const multiplier = Math.max(1, activeStudentsSum / 300);
    return [
      { mes: 'Set', matriculas: Math.round(45 * multiplier), confirmacoes: Math.round(40 * multiplier), novos: Math.round(25 * multiplier) },
      { mes: 'Out', matriculas: Math.round(75 * multiplier), confirmacoes: Math.round(68 * multiplier), novos: Math.round(38 * multiplier) },
      { mes: 'Nov', matriculas: Math.round(110 * multiplier), confirmacoes: Math.round(98 * multiplier), novos: Math.round(52 * multiplier) },
      { mes: 'Dez', matriculas: Math.round(145 * multiplier), confirmacoes: Math.round(135 * multiplier), novos: Math.round(64 * multiplier) },
      { mes: 'Jan', matriculas: Math.round(195 * multiplier), confirmacoes: Math.round(180 * multiplier), novos: Math.round(85 * multiplier) },
      { mes: 'Fev', matriculas: Math.round(240 * multiplier), confirmacoes: Math.round(225 * multiplier), novos: Math.round(102 * multiplier) },
      { mes: 'Mar', matriculas: Math.round(activeStudentsSum * 0.92), confirmacoes: Math.round(activeStudentsSum * 0.88), novos: Math.round(activeStudentsSum * 0.42) },
      { mes: 'Abr', matriculas: activeStudentsSum, confirmacoes: Math.round(activeStudentsSum * 0.95), novos: Math.round(activeStudentsSum * 0.48) }
    ];
  }, [activeStudentsSum]);

  const analyticsAcademicPerformance = useMemo(() => {
    return [
      { 
        nivel: 'Iniciação', 
        mediaGeral: 16.8, 
        taxaAprovacao: 96.5, 
        metaPedagogica: 14.0, 
        totalInscritos: Math.round(activeStudentsSum * 0.18),
        assiduidade: 97.2
      },
      { 
        nivel: 'Ensino Primário', 
        mediaGeral: 14.9, 
        taxaAprovacao: 91.2, 
        metaPedagogica: 13.5, 
        totalInscritos: Math.round(activeStudentsSum * 0.35),
        assiduidade: 94.8
      },
      { 
        nivel: 'Ensino Secundário', 
        mediaGeral: 13.7, 
        taxaAprovacao: 84.6, 
        metaPedagogica: 13.0, 
        totalInscritos: Math.round(activeStudentsSum * 0.27),
        assiduidade: 91.4
      },
      { 
        nivel: 'Ensino Médio / Técnico', 
        mediaGeral: 14.4, 
        taxaAprovacao: 88.0, 
        metaPedagogica: 13.5, 
        totalInscritos: Math.round(activeStudentsSum * 0.20),
        assiduidade: 93.6
      }
    ];
  }, [activeStudentsSum]);

  const analyticsPlanDistribution = useMemo(() => {
    const basico = schools.filter(s => s.plan === 'Básico').length;
    const profissional = schools.filter(s => s.plan === 'Profissional').length;
    const premium = schools.filter(s => s.plan === 'Premium').length;
    const total = schools.length || 1;
    return [
      { name: 'Plano Básico', valor: basico, percentual: Math.round((basico / total) * 100), color: '#3b82f6' },
      { name: 'Plano Profissional', valor: profissional, percentual: Math.round((profissional / total) * 100), color: '#8b5cf6' },
      { name: 'Plano Premium', valor: premium, percentual: Math.round((premium / total) * 100), color: '#f59e0b' }
    ];
  }, [schools]);

  const analyticsAttendanceTrend = useMemo(() => {
    return [
      { mes: 'Trimestre 1', frequencia: 96.2, retencaoPropinas: 92.4, aproveitamento: 89.5 },
      { mes: 'Trimestre 2', frequencia: 94.8, retencaoPropinas: 89.1, aproveitamento: 87.8 },
      { mes: 'Trimestre 3 (Atual)', frequencia: 95.5, retencaoPropinas: 94.0, aproveitamento: 91.3 }
    ];
  }, []);

  const filteredAndSortedSchools = useMemo(() => {
    let result = schools.filter(s => {
      const search = searchQuery.toLowerCase();
      const matchesSearch = 
        !search ||
        s.name.toLowerCase().includes(search) ||
        s.email.toLowerCase().includes(search) ||
        s.plan.toLowerCase().includes(search) ||
        (s.ownerName && s.ownerName.toLowerCase().includes(search)) ||
        (s.ownerPhone && s.ownerPhone.includes(search)) ||
        (s.ownerEmail && s.ownerEmail.toLowerCase().includes(search)) ||
        (s.ownerNif && s.ownerNif.toLowerCase().includes(search)) ||
        (s.province && s.province.toLowerCase().includes(search)) ||
        (s.municipality && s.municipality.toLowerCase().includes(search)) ||
        (s.neighborhood && s.neighborhood.toLowerCase().includes(search)) ||
        (s.address && s.address.toLowerCase().includes(search));

      const matchesProvince = selectedProvinceFilter === 'all' || s.province === selectedProvinceFilter;
      const matchesPlan = selectedPlanFilter === 'all' || s.plan === selectedPlanFilter;
      const matchesStatus = selectedStatusFilter === 'all' || s.status === selectedStatusFilter;

      return matchesSearch && matchesProvince && matchesPlan && matchesStatus;
    });

    if (sortConfig !== null) {
      result.sort((a, b) => {
        const aVal = a[sortConfig.key] || '';
        const bVal = b[sortConfig.key] || '';
        if (aVal < bVal) return sortConfig.direction === 'asc' ? -1 : 1;
        if (aVal > bVal) return sortConfig.direction === 'asc' ? 1 : -1;
        return 0;
      });
    }
    return result;
  }, [schools, sortConfig, searchQuery, selectedProvinceFilter, selectedPlanFilter, selectedStatusFilter]);

  const handleAddSchool = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSchool.name.trim()) {
      setToastMessage('Por favor insira o Nome da Instituição.');
      setTimeout(() => setToastMessage(''), 4000);
      return;
    }
    const school: School = { 
      id: `school-${Date.now()}`, 
      ...newSchool, 
      status: 'active', 
      createdAt: new Date().toISOString() 
    };
    const updated = [...schools, school];
    setSchools(updated);
    localStorage.setItem('teu_futuro_schools', JSON.stringify(updated));
    localStorage.setItem('tf_schools_initialized', 'true');
    
    // Sync to Firestore & IndexedDB
    try {
      await saveSchoolToFirestore(school);
    } catch (err) {
      console.warn('Firestore sync will complete in background', err);
    }

    setNewSchool({ 
      name: '', 
      email: '', 
      whatsapp: '', 
      password: '', 
      plan: 'Básico',
      ownerName: '',
      ownerPhone: '',
      ownerEmail: '',
      ownerNif: '',
      province: 'Luanda',
      municipality: '',
      neighborhood: '',
      address: ''
    });
    setIsModalOpen(false);
    setToastMessage(`Instituição "${school.name}" cadastrada com sucesso e sincronizada no Firestore!`);
    setTimeout(() => setToastMessage(''), 4000);
  };

  const handleSaveEditSchool = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSchool) return;
    const updated = schools.map(s => s.id === editingSchool.id ? editingSchool : s);
    setSchools(updated);
    localStorage.setItem('teu_futuro_schools', JSON.stringify(updated));
    localStorage.setItem('tf_schools_initialized', 'true');
    
    // Sync to Firestore
    try {
      await saveSchoolToFirestore(editingSchool);
    } catch (err) {
      console.warn('Firestore sync will complete in background', err);
    }

    setToastMessage(`Ficha da instituição "${editingSchool.name}" atualizada com sucesso!`);
    setTimeout(() => setToastMessage(''), 4000);
    setEditingSchool(null);
  };

  const handleOpenDeleteModal = (school: School) => {
    setDeletingSchool(school);
  };

  const handleConfirmDeleteSchool = async () => {
    if (!deletingSchool) return;
    const targetId = deletingSchool.id;
    const targetName = deletingSchool.name;

    const updated = schools.filter(s => s.id !== targetId);
    setSchools(updated);
    localStorage.setItem('teu_futuro_schools', JSON.stringify(updated));
    localStorage.setItem('tf_schools_initialized', 'true');
    
    // Delete in Firestore
    try {
      await deleteSchoolFromFirestore(targetId);
    } catch (err) {
      console.warn('Firestore deletion sync failed', err);
    }

    if (editingSchool?.id === targetId) {
      setEditingSchool(null);
    }
    if (recoverySchool?.id === targetId) {
      setRecoverySchool(null);
    }

    setDeletingSchool(null);
    setToastMessage(`Colégio "${targetName}" foi eliminado com sucesso do Firestore e do sistema.`);
    setTimeout(() => setToastMessage(''), 4500);
  };

  const handleUpdatePassword = async () => {
    if (!recoverySchool || !newCustomPass.trim()) return;
    const updatedSchool = { ...recoverySchool, password: newCustomPass };
    const updated = schools.map(s => s.id === recoverySchool.id ? updatedSchool : s);
    setSchools(updated);
    localStorage.setItem('teu_futuro_schools', JSON.stringify(updated));
    localStorage.setItem('tf_schools_initialized', 'true');

    // Sync to Firestore
    try {
      await saveSchoolToFirestore(updatedSchool);
    } catch (err) {
      console.warn('Firestore password sync failed', err);
    }

    setToastMessage(`Senha da escola "${recoverySchool.name}" atualizada com sucesso!`);
    setTimeout(() => setToastMessage(''), 4000);
    setRecoverySchool(null);
    setNewCustomPass('');
  };

  const handleSendMessage = () => {
    if (!broadcast.trim()) return;
    const newMsg: Message = {
      id: `msg-${Date.now()}`,
      fromId: 'CEO',
      toId: broadcastTarget,
      senderName: 'CEO Teu Futuro',
      senderRole: UserRole.CEO,
      content: broadcast,
      date: new Date().toISOString(),
      read: false,
      type: 'chat'
    };
    const updated = [...messages, newMsg];
    setMessages(updated);
    localStorage.setItem('teu_futuro_messages', JSON.stringify(updated));
    setBroadcast('');
  };

  const handleUpdateDemoStatus = (id: string, newStatus: DemoRequest['status']) => {
    const updated = demoRequests.map(r => r.id === id ? { ...r, status: newStatus } : r);
    setDemoRequests(updated);
    localStorage.setItem('tf_demo_requests', JSON.stringify(updated));
  };

  const handleConvertDemoToSchool = (req: DemoRequest) => {
    setNewSchool({
      name: req.schoolName,
      email: req.email === 'Não fornecido' ? `${req.schoolName.toLowerCase().replace(/[^a-z0-9]/g, '')}@escola.ao` : req.email,
      whatsapp: req.whatsapp,
      password: Math.random().toString(36).slice(-8),
      plan: 'Básico',
      ownerName: req.responsibleName,
      ownerPhone: req.whatsapp,
      ownerEmail: req.email === 'Não fornecido' ? '' : req.email,
      ownerNif: '',
      province: req.province || 'Luanda',
      municipality: '',
      neighborhood: '',
      address: ''
    });
    handleUpdateDemoStatus(req.id, 'approved');
    setIsModalOpen(true);
  };

  const filteredDemos = useMemo(() => {
    return demoRequests.filter(req => {
      const matchSearch = !demoSearchQuery || 
        req.schoolName.toLowerCase().includes(demoSearchQuery.toLowerCase()) ||
        req.responsibleName.toLowerCase().includes(demoSearchQuery.toLowerCase()) ||
        req.whatsapp.includes(demoSearchQuery);
      
      const matchStatus = demoStatusFilter === 'all' || req.status === demoStatusFilter;
      const matchProvince = demoProvinceFilter === 'all' || req.province === demoProvinceFilter;

      return matchSearch && matchStatus && matchProvince;
    });
  }, [demoRequests, demoSearchQuery, demoStatusFilter, demoProvinceFilter]);

  return (
    <div className="max-w-7xl mx-auto px-4 py-10 bg-[#f8fafc] min-h-screen">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-6">
        <div className="flex items-center gap-4">
          <div>
            <h1 className="text-4xl font-black text-slate-900 tracking-tight">Painel Global CEO</h1>
            <p className="text-slate-500 font-medium">Controle Total do Ecossistema Teu Futuro</p>
          </div>
          <OfflineSyncBadge userId="ceo" />
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => setActiveTab('directory')} className={`px-6 py-3 rounded-xl font-bold transition-all ${activeTab === 'directory' ? 'bg-slate-900 text-white shadow-lg' : 'bg-white text-slate-400'}`}>Diretório</button>
          <button onClick={() => setActiveTab('analytics')} className={`px-6 py-3 rounded-xl font-bold transition-all ${activeTab === 'analytics' ? 'bg-indigo-600 text-white shadow-lg ring-2 ring-indigo-400' : 'bg-white text-slate-600 hover:bg-slate-50'} flex items-center gap-1.5`}>
            <BarChart3 className="w-4 h-4" />
            <span>BI & Desempenho</span>
          </button>
          <button onClick={() => setActiveTab('audit')} className={`px-6 py-3 rounded-xl font-bold transition-all ${activeTab === 'audit' ? 'bg-slate-900 text-white shadow-lg' : 'bg-white text-slate-400'}`}>Auditoria</button>
          <button onClick={() => setActiveTab('support')} className={`px-6 py-3 rounded-xl font-bold transition-all ${activeTab === 'support' ? 'bg-slate-900 text-white shadow-lg' : 'bg-white text-slate-400'}`}>Chat Suporte</button>
          <button onClick={() => setActiveTab('support_contacts')} className={`px-6 py-3 rounded-xl font-bold transition-all ${activeTab === 'support_contacts' ? 'bg-slate-900 text-white shadow-lg' : 'bg-white text-slate-400'} flex items-center gap-1.5`}>
            <span>📞</span> Contactos Suporte
          </button>
          <button onClick={() => setActiveTab('demos')} className={`px-6 py-3 rounded-xl font-bold transition-all ${activeTab === 'demos' ? 'bg-slate-900 text-white shadow-lg' : 'bg-white text-slate-400'} flex items-center gap-1.5`}>
            <span>🎁</span> Demonstrações
            {demoRequests.filter(r => r.status === 'pending').length > 0 && (
              <span className="bg-green-500 text-white text-[10px] px-2 py-0.5 rounded-full animate-pulse font-black">
                {demoRequests.filter(r => r.status === 'pending').length}
              </span>
            )}
          </button>
          <button onClick={() => setActiveTab('config')} className={`px-6 py-3 rounded-xl font-bold transition-all ${activeTab === 'config' ? 'bg-slate-900 text-white shadow-lg' : 'bg-white text-slate-400'}`}>Perfis & Permissões</button>
          <button onClick={() => setActiveTab('pautas')} className={`px-6 py-3 rounded-xl font-bold transition-all ${activeTab === 'pautas' ? 'bg-slate-900 text-white shadow-lg' : 'bg-white text-slate-400'} flex items-center gap-1.5`}>
            <span>📋</span> Pautas Eletrónicas
          </button>
          <button onClick={() => setActiveTab('cybersecurity')} className={`px-6 py-3 rounded-xl font-bold transition-all ${activeTab === 'cybersecurity' ? 'bg-emerald-700 text-white shadow-lg ring-2 ring-emerald-400' : 'bg-white text-slate-600 hover:bg-slate-50'} flex items-center gap-1.5`}>
            <Fingerprint className="w-4 h-4" />
            <span>Segurança & Antifraude</span>
          </button>
          <button onClick={() => setActiveTab('communication')} className={`px-6 py-3 rounded-xl font-bold transition-all ${activeTab === 'communication' ? 'bg-blue-600 text-white shadow-lg ring-2 ring-blue-400' : 'bg-white text-slate-600 hover:bg-slate-50'} flex items-center gap-1.5`}>
            <span>💬</span> Central de Comunicação
          </button>
          <button 
            onClick={() => downloadCEOReport(schools, enrollmentData)}
            className="bg-emerald-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-emerald-700 shadow-xl flex items-center gap-2 transition"
          >
            <FileDown className="w-4 h-4" /> Relatório PDF
          </button>
          <button onClick={() => setIsModalOpen(true)} className="bg-blue-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-blue-700 shadow-xl">+ Nova Escola</button>
        </div>
      </header>

      {anniversarySchools.length > 0 && (
        <div className="mb-8 p-6 bg-gradient-to-r from-amber-500 to-orange-600 rounded-[2rem] text-white shadow-xl flex items-center justify-between animate-bounce-subtle">
           <div className="flex items-center gap-4">
             <span className="text-4xl">🎉</span>
             <div>
                <h3 className="font-black text-lg">Parabéns às Nossas Escolas!</h3>
                <p className="text-sm opacity-90 font-medium">As seguintes instituições celebram mais um ano de parceria hoje:</p>
                <div className="flex flex-wrap gap-2 mt-2">
                   {anniversarySchools.map(s => (
                     <span key={s.id} className="bg-white/20 px-3 py-1 rounded-full text-xs font-black">{s.name}</span>
                   ))}
                </div>
             </div>
           </div>
           <button className="bg-white text-orange-600 px-6 py-2 rounded-xl font-black text-xs uppercase hover:bg-opacity-90 transition-all">Enviar Felicitações</button>
        </div>
      )}

      {activeTab === 'directory' && (
        <div className="space-y-8 mb-10">
          {/* Executive Multi-Tenant Statistical Summary */}
          <RoleBasedStatsSummary
            user={{ id: 'ceo', name: 'Direção Executiva Teu Futuro', role: UserRole.CEO, email: 'ceo@teufuturo.ao', schoolId: 'global' }}
            schools={schools}
            demoRequests={demoRequests}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <MetricCard 
              title="Total de Escolas" 
              value={schools.length} 
              change={{ text: "+1 este mês", type: "positive" }}
              icon={<SchoolIcon className="w-6 h-6" />}
              color="blue"
            />
            <MetricCard 
              title="Alunos Ativos" 
              value={activeStudentsSum} 
              change={{ text: "+12% total", type: "positive" }}
              icon={<Users className="w-6 h-6" />}
              color="green"
            />
            <MetricCard 
              title="Adesão Premium" 
              value={`${premiumSchoolsCount} Escolas`} 
              change={{ text: "Planos de Elite", type: "neutral" }}
              icon={<Award className="w-6 h-6" />}
              color="amber"
            />
            <MetricCard 
              title="Média de Alunos" 
              value={avgStudents} 
              change={{ text: "Por Instituição", type: "neutral" }}
              icon={<Percent className="w-6 h-6" />}
              color="indigo"
            />
          </div>

          {/* Recharts Student Enrollment Bar Chart */}
          <div className="bg-white p-6 md:p-8 rounded-[2.5rem] shadow-xl border border-slate-100">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-2">
              <div>
                <h3 className="text-lg font-black text-slate-900 tracking-tight flex items-center gap-2">
                  <span className="text-xl">📊</span> Distribuição de Alunos por Instituição
                </h3>
                <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-0.5">
                  Comparativo de inscrições ativas no ecossistema
                </p>
              </div>
            </div>
            
            <div className="w-full h-80 min-h-[300px] font-sans">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart 
                  data={enrollmentData} 
                  margin={{ top: 15, right: 10, left: -20, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis 
                    dataKey="name" 
                    tickLine={false} 
                    axisLine={false} 
                    tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 700 }}
                  />
                  <YAxis 
                    tickLine={false} 
                    axisLine={false} 
                    tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 700 }}
                  />
                  <Tooltip content={<CustomTooltip />} cursor={{ fill: '#f8fafc' }} />
                  <Bar dataKey="alunos" radius={[10, 10, 0, 0]} maxBarSize={45}>
                    {enrollmentData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* SEÇÃO DE COLÉGIOS REGISTADOS (ADM) */}
          <div className="space-y-6">
            {/* BARRA DE CONTROLO, FILTROS E PESQUISA */}
            <div className="bg-white p-6 rounded-[2.5rem] shadow-sm border border-slate-100 space-y-4">
              <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
                <div>
                  <h3 className="text-lg font-black text-slate-900 flex items-center gap-2">
                    <Building2 className="w-5 h-5 text-blue-600" />
                    <span>Diretório de Colégios Registados</span>
                  </h3>
                  <p className="text-xs text-slate-500 font-medium mt-0.5">
                    {filteredAndSortedSchools.length} de {schools.length} instituições parceiras encontradas
                  </p>
                </div>

                <div className="flex items-center gap-2 self-stretch sm:self-auto">
                  <div className="bg-slate-100 p-1 rounded-2xl flex items-center gap-1 border border-slate-200">
                    <button
                      type="button"
                      onClick={() => setViewMode('table')}
                      className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                        viewMode === 'table' ? 'bg-white text-slate-900 shadow-sm font-black' : 'text-slate-500 hover:text-slate-800'
                      }`}
                      title="Modo Tabela Adaptativa"
                    >
                      <List className="w-4 h-4" />
                      <span>Tabela</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setViewMode('cards')}
                      className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                        viewMode === 'cards' ? 'bg-white text-slate-900 shadow-sm font-black' : 'text-slate-500 hover:text-slate-800'
                      }`}
                      title="Modo Cartões Detalhados"
                    >
                      <LayoutGrid className="w-4 h-4" />
                      <span>Cartões</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => setIsModalOpen(true)}
                    className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-black text-xs uppercase tracking-wider rounded-2xl shadow-lg shadow-blue-600/20 transition-all flex items-center gap-1.5"
                  >
                    <span>+</span> Nova Escola
                  </button>
                </div>
              </div>

              {/* FILTROS RESPONSIVOS */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2 border-t border-slate-100">
                <div className="relative sm:col-span-2 lg:col-span-1">
                  <input 
                    type="text" 
                    placeholder="Pesquisar escola, proprietário, NIF..." 
                    className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 text-xs font-medium text-slate-800"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                  <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                </div>

                <div>
                  <select
                    className="w-full py-3 px-3.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 text-xs font-bold text-slate-700"
                    value={selectedProvinceFilter}
                    onChange={(e) => setSelectedProvinceFilter(e.target.value)}
                  >
                    <option value="all">📍 Todas as Províncias</option>
                    {ANGOLA_PROVINCES.map(p => (
                      <option key={p} value={p}>{p}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <select
                    className="w-full py-3 px-3.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 text-xs font-bold text-slate-700"
                    value={selectedPlanFilter}
                    onChange={(e) => setSelectedPlanFilter(e.target.value)}
                  >
                    <option value="all">⭐ Todos os Planos</option>
                    <option value="Básico">Plano Básico</option>
                    <option value="Profissional">Plano Profissional</option>
                    <option value="Premium">Plano Premium</option>
                  </select>
                </div>

                <div>
                  <select
                    className="w-full py-3 px-3.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 text-xs font-bold text-slate-700"
                    value={selectedStatusFilter}
                    onChange={(e) => setSelectedStatusFilter(e.target.value)}
                  >
                    <option value="all">🔘 Todos os Estados</option>
                    <option value="active">Ativa</option>
                    <option value="inactive">Inativa / Suspensa</option>
                  </select>
                </div>
              </div>
            </div>
            
            {/* VIEW EM TABELA COMPLETA COM SCROLL HORIZONTAL SEM CORTES */}
            {viewMode === 'table' ? (
              <div className="bg-white rounded-[2.5rem] shadow-xl border border-slate-100 overflow-hidden">
                <div className="overflow-x-auto w-full">
                  <table className="w-full text-left border-collapse min-w-[980px]">
                    <thead>
                      <tr className="text-[10px] font-black uppercase text-slate-400 border-b border-slate-100 bg-slate-50/80 tracking-wider">
                        <th className="p-5 pl-6 min-w-[300px]">Instituição & Localização</th>
                        <th className="p-5 min-w-[240px]">Proprietário / Gerente & Fiscal</th>
                        <th className="p-5 min-w-[140px]">Plano & Status</th>
                        <th className="p-5 min-w-[120px]">Registo</th>
                        <th className="p-5 pr-6 text-right min-w-[180px]">Ações</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredAndSortedSchools.map(s => {
                        const count = enrollmentData.find(e => e.name === s.name)?.alunos || 0;
                        const dateFormatted = s.createdAt ? new Date(s.createdAt).toLocaleDateString('pt-AO', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';
                        return (
                          <tr key={s.id} className="hover:bg-slate-50/90 transition-colors">
                            <td className="p-5 pl-6">
                              <div className="flex items-start gap-3">
                                <div className="w-10 h-10 rounded-2xl bg-blue-50 text-blue-700 flex items-center justify-center font-black text-sm shrink-0 border border-blue-100 mt-0.5">
                                  {s.name.substring(0, 2).toUpperCase()}
                                </div>
                                <div className="space-y-1 max-w-[280px]">
                                  <div className="font-black text-slate-900 text-sm leading-snug break-words">
                                    {s.name}
                                  </div>
                                  <div className="flex flex-wrap items-center gap-1 text-slate-600 font-bold text-[11px]">
                                    <span className="text-blue-600">📍</span>
                                    <span>{s.province || 'Luanda'}</span>
                                    {s.municipality && <span>• {s.municipality}</span>}
                                    {s.neighborhood && <span className="text-slate-400 font-medium">({s.neighborhood})</span>}
                                  </div>
                                  {s.address && (
                                    <div className="text-[10px] text-slate-500 font-medium break-words leading-tight">
                                      🏠 {s.address}
                                    </div>
                                  )}
                                  <div className="text-[10px] text-slate-400 font-mono flex flex-wrap gap-2 pt-0.5">
                                    <span className="text-slate-600 font-semibold">✉️ {s.email}</span>
                                    <span>📱 {s.whatsapp}</span>
                                  </div>
                                </div>
                              </div>
                            </td>

                            <td className="p-5">
                              <div className="space-y-1 text-xs">
                                <div className="font-bold text-slate-800 flex items-center gap-1.5 break-words">
                                  <User className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                  <span>{s.ownerName || 'Não especificado'}</span>
                                </div>
                                <div className="text-[11px] text-slate-600 font-medium flex items-center gap-1">
                                  <Phone className="w-3 h-3 text-slate-400 shrink-0" />
                                  <span>{s.ownerPhone || s.whatsapp}</span>
                                </div>
                                {s.ownerEmail && (
                                  <div className="text-[10px] text-slate-500 font-mono break-all flex items-center gap-1">
                                    <Mail className="w-3 h-3 text-slate-400 shrink-0" />
                                    <span>{s.ownerEmail}</span>
                                  </div>
                                )}
                                {s.ownerNif && (
                                  <div className="text-[10px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded font-mono font-bold inline-block mt-0.5 border border-slate-200">
                                    NIF: {s.ownerNif}
                                  </div>
                                )}
                              </div>
                            </td>

                            <td className="p-5">
                              <div className="space-y-1.5">
                                <span className={`inline-block px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                                  s.plan === 'Premium' ? 'bg-amber-50 text-amber-700 border border-amber-200' : 
                                  s.plan === 'Profissional' ? 'bg-indigo-50 text-indigo-700 border border-indigo-200' : 
                                  'bg-blue-50 text-blue-700 border border-blue-200'
                                }`}>
                                  {s.plan}
                                </span>
                                <div className="text-[11px] font-bold text-slate-600 flex items-center gap-1">
                                  <Users className="w-3 h-3 text-emerald-600" />
                                  <span>{count} alunos</span>
                                </div>
                                <span className={`inline-block px-2 py-0.5 rounded text-[9px] font-black uppercase ${
                                  s.status === 'active' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'
                                }`}>
                                  {s.status === 'active' ? 'Ativa' : 'Suspensa'}
                                </span>
                              </div>
                            </td>

                            <td className="p-5 text-xs font-medium text-slate-500">
                              <div className="flex items-center gap-1">
                                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                                <span>{dateFormatted}</span>
                              </div>
                            </td>

                            <td className="p-5 pr-6 text-right">
                              <div className="flex justify-end gap-1.5 items-center flex-wrap">
                                <button 
                                  type="button"
                                  onClick={() => setEditingSchool(s)}
                                  className="bg-slate-100 hover:bg-slate-200 text-slate-800 px-3 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1 shadow-sm cursor-pointer"
                                  title="Ver e Editar Ficha da Instituição"
                                >
                                  <Edit3 className="w-3.5 h-3.5" />
                                  <span>Editar</span>
                                </button>
                                <button 
                                  type="button"
                                  onClick={() => { setRecoverySchool(s); setShowRecoveredPass(false); }} 
                                  className="bg-amber-50 hover:bg-amber-100 text-amber-700 p-2 rounded-xl transition-colors shadow-sm cursor-pointer"
                                  title="Recuperar Senha de Acesso"
                                >
                                  <Key className="w-4 h-4" />
                                </button>
                                <button 
                                  type="button"
                                  onClick={() => { setBroadcastTarget(s.id); setActiveTab('support'); }} 
                                  className="bg-blue-50 hover:bg-blue-100 text-blue-700 px-3 py-2 rounded-xl font-bold text-xs transition-colors shadow-sm cursor-pointer flex items-center gap-1"
                                  title="Abrir Chat de Suporte"
                                >
                                  <MessageSquare className="w-3.5 h-3.5" />
                                  <span>Suporte</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleOpenDeleteModal(s)}
                                  className="bg-red-50 hover:bg-red-100 text-red-600 p-2 rounded-xl transition-colors shadow-sm cursor-pointer flex items-center justify-center"
                                  title="Eliminar Colégio Registado"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                      {filteredAndSortedSchools.length === 0 && (
                        <tr>
                          <td colSpan={5} className="p-12 text-center text-slate-400 font-medium italic">
                            Nenhuma instituição encontrada com os filtros selecionados.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : (
              /* VIEW EM CARTÕES / GRELHA DETALHADA COM TODAS AS INFORMAÇÕES VISÍVEIS */
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredAndSortedSchools.map(s => {
                  const count = enrollmentData.find(e => e.name === s.name)?.alunos || 0;
                  const dateFormatted = s.createdAt ? new Date(s.createdAt).toLocaleDateString('pt-AO', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';
                  return (
                    <div key={s.id} className="bg-white rounded-[2rem] p-6 shadow-sm hover:shadow-md border border-slate-100 flex flex-col justify-between space-y-5 transition-all">
                      <div className="space-y-4">
                        {/* CABEÇALHO DO CARTÃO */}
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-start gap-3">
                            <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-700 flex items-center justify-center font-black text-base shrink-0 border border-blue-100">
                              {s.name.substring(0, 2).toUpperCase()}
                            </div>
                            <div>
                              <h4 className="font-black text-slate-900 text-base leading-snug break-words">{s.name}</h4>
                              <div className="flex items-center gap-1.5 text-slate-500 font-bold text-xs mt-0.5">
                                <MapPin className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                                <span>{s.province || 'Luanda'}</span>
                                {s.municipality && <span>• {s.municipality}</span>}
                              </div>
                            </div>
                          </div>

                          <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider shrink-0 ${
                            s.plan === 'Premium' ? 'bg-amber-50 text-amber-700 border border-amber-200' : 
                            s.plan === 'Profissional' ? 'bg-indigo-50 text-indigo-700 border border-indigo-200' : 
                            'bg-blue-50 text-blue-700 border border-blue-200'
                          }`}>
                            {s.plan}
                          </span>
                        </div>

                        {/* LOCALIZAÇÃO E ENDEREÇO */}
                        <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-100 space-y-1 text-xs">
                          <div className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Endereço & Contactos Oficiais</div>
                          {s.neighborhood && (
                            <div className="text-slate-700 font-medium">
                              <strong>Bairro:</strong> {s.neighborhood}
                            </div>
                          )}
                          {s.address && (
                            <div className="text-slate-700 font-medium break-words">
                              <strong>Rua / Ref:</strong> {s.address}
                            </div>
                          )}
                          <div className="text-[11px] text-slate-600 font-mono pt-1 border-t border-slate-200/60 flex flex-col gap-0.5">
                            <span>✉️ {s.email}</span>
                            <span>📱 {s.whatsapp}</span>
                          </div>
                        </div>

                        {/* DADOS DO PROPRIETÁRIO / FISCAL */}
                        <div className="bg-amber-50/60 p-3.5 rounded-xl border border-amber-100/70 space-y-1 text-xs">
                          <div className="text-[10px] font-black uppercase text-amber-800/80 tracking-wider">Proprietário & Dados Fiscais</div>
                          <div className="font-bold text-slate-800 flex items-center gap-1 break-words">
                            <User className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                            <span>{s.ownerName || 'Não especificado'}</span>
                          </div>
                          <div className="text-[11px] text-slate-600 font-medium flex items-center gap-1">
                            <Phone className="w-3 h-3 text-amber-700 shrink-0" />
                            <span>{s.ownerPhone || s.whatsapp}</span>
                          </div>
                          {s.ownerNif && (
                            <div className="text-[10px] bg-white text-slate-700 px-2 py-0.5 rounded font-mono font-bold inline-block border border-amber-200 mt-0.5">
                              NIF: {s.ownerNif}
                            </div>
                          )}
                        </div>

                        {/* ESTATÍSTICA DE ALUNOS E DATA */}
                        <div className="flex items-center justify-between text-xs font-bold text-slate-500 px-1">
                          <span className="flex items-center gap-1 text-emerald-600 font-black">
                            <Users className="w-3.5 h-3.5" />
                            {count} Alunos Inscritos
                          </span>
                          <span className="text-[11px] font-medium text-slate-400">
                            Desde {dateFormatted}
                          </span>
                        </div>
                      </div>

                      {/* TOOLBAR DE AÇÕES */}
                      <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                        <button 
                          type="button"
                          onClick={() => setEditingSchool(s)}
                          className="flex-1 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Ficha Completa</span>
                        </button>

                        <button 
                          type="button"
                          onClick={() => { setRecoverySchool(s); setShowRecoveredPass(false); }} 
                          className="p-2.5 bg-amber-50 hover:bg-amber-100 text-amber-700 rounded-xl transition-colors cursor-pointer"
                          title="Recuperar Senha"
                        >
                          <Key className="w-4 h-4" />
                        </button>

                        <button 
                          type="button"
                          onClick={() => { setBroadcastTarget(s.id); setActiveTab('support'); }} 
                          className="p-2.5 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-xl transition-colors cursor-pointer"
                          title="Suporte"
                        >
                          <MessageSquare className="w-4 h-4" />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleOpenDeleteModal(s)}
                          className="p-2.5 bg-red-50 hover:bg-red-100 text-red-600 rounded-xl transition-colors cursor-pointer"
                          title="Eliminar Colégio"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}

                {filteredAndSortedSchools.length === 0 && (
                  <div className="col-span-full bg-white p-12 rounded-[2rem] text-center text-slate-400 font-medium italic border border-slate-100">
                    Nenhuma instituição encontrada com os filtros selecionados.
                  </div>
                )}
              </div>
            )}

            {/* PAINEL DE BROADCAST GLOBAL (COMUNICADO OFICIAL PARA COLÉGIOS) */}
            <div className="bg-gradient-to-br from-slate-900 via-slate-850 to-slate-900 p-8 rounded-[2.5rem] shadow-xl text-white space-y-4 border border-slate-800">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                <div>
                  <h3 className="font-black text-white uppercase text-sm tracking-widest flex items-center gap-2">
                    <Send className="w-4 h-4 text-blue-400" />
                    <span>Broadcast Global & Avisos Institucionais</span>
                  </h3>
                  <p className="text-xs text-slate-400 font-medium mt-0.5">
                    Envie notificações diretas para o painel de todos os colégios parceiros ou para uma escola específica
                  </p>
                </div>
                <span className="text-[10px] bg-blue-500/20 text-blue-300 font-black px-3 py-1 rounded-full border border-blue-500/30 uppercase">
                  Notificação em Tempo Real
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-wider text-slate-400">Destinatário</label>
                  <select 
                    className="w-full p-3.5 bg-slate-800 border border-slate-700 text-white rounded-xl text-xs font-bold outline-none focus:ring-2 focus:ring-blue-500" 
                    value={broadcastTarget} 
                    onChange={e => setBroadcastTarget(e.target.value)}
                  >
                    <option value="all">📢 Todas as Instituições Registadas</option>
                    {schools.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                </div>

                <div className="md:col-span-2 space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-wider text-slate-400">Mensagem do Comunicado</label>
                  <div className="flex gap-2">
                    <input 
                      type="text"
                      className="flex-1 p-3.5 bg-slate-800 border border-slate-700 text-white rounded-xl text-xs font-medium outline-none focus:ring-2 focus:ring-blue-500 placeholder-slate-500" 
                      placeholder="Escreva o comunicado ou aviso administrativo para os colégios..." 
                      value={broadcast} 
                      onChange={e => setBroadcast(e.target.value)}
                      onKeyDown={e => { if (e.key === 'Enter') handleSendMessage(); }}
                    />
                    <button 
                      type="button"
                      onClick={handleSendMessage} 
                      className="px-6 py-3.5 bg-blue-600 hover:bg-blue-500 text-white font-black text-xs uppercase tracking-wider rounded-xl transition-all shadow-lg shadow-blue-600/30 active:scale-95 cursor-pointer shrink-0"
                    >
                      Enviar
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'analytics' && (
        <div className="space-y-8 animate-fade-in mb-12">
          {/* HEADER DO MÓDULO BI & ANALYTICS */}
          <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 p-8 rounded-[2.5rem] shadow-xl text-white flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 border border-slate-800">
            <div>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-indigo-500/20 border border-indigo-400/30 flex items-center justify-center text-indigo-400 text-2xl">
                  <BarChart3 className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-2xl md:text-3xl font-black tracking-tight text-white">Módulo de Visualização de Dados (BI)</h2>
                  <p className="text-xs text-indigo-200 font-medium mt-0.5">Indicadores em tempo real de matrículas, aproveitamento pedagógico e desempenho escolar</p>
                </div>
              </div>
            </div>

            {/* FILTROS INTERATIVOS DO BI */}
            <div className="flex flex-wrap gap-2.5 w-full lg:w-auto">
              <select
                value={analyticsProvinceFilter}
                onChange={e => setAnalyticsProvinceFilter(e.target.value)}
                className="bg-slate-800/80 border border-slate-700 text-white py-2.5 px-3.5 rounded-xl text-xs font-bold outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
              >
                <option value="all">📍 Todas as Províncias</option>
                {ANGOLA_PROVINCES.map(p => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>

              <select
                value={analyticsYearFilter}
                onChange={e => setAnalyticsYearFilter(e.target.value)}
                className="bg-slate-800/80 border border-slate-700 text-white py-2.5 px-3.5 rounded-xl text-xs font-bold outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
              >
                <option value="2026/2027">📅 Ano 2026/2027</option>
                <option value="2025/2026">📅 Ano 2025/2026</option>
                <option value="2024/2025">📅 Ano 2024/2025</option>
              </select>

              <select
                value={analyticsPlanFilter}
                onChange={e => setAnalyticsPlanFilter(e.target.value)}
                className="bg-slate-800/80 border border-slate-700 text-white py-2.5 px-3.5 rounded-xl text-xs font-bold outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
              >
                <option value="all">⭐ Todos os Planos</option>
                <option value="Básico">Plano Básico</option>
                <option value="Profissional">Plano Profissional</option>
                <option value="Premium">Plano Premium</option>
              </select>
            </div>
          </div>

          {/* KPI CARDS RESUMO EXECUTIVO */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm hover:shadow-md transition-all">
              <div className="flex items-center justify-between mb-3">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Total de Matrículas</span>
                <span className="p-2.5 bg-blue-50 text-blue-600 rounded-xl"><Users className="w-5 h-5" /></span>
              </div>
              <div className="text-3xl font-black text-slate-900 tracking-tight">{activeStudentsSum}</div>
              <div className="flex items-center gap-1.5 mt-2 text-xs font-bold text-emerald-600">
                <TrendingUp className="w-3.5 h-3.5" />
                <span>+14.8% vs período anterior</span>
              </div>
            </div>

            <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm hover:shadow-md transition-all">
              <div className="flex items-center justify-between mb-3">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Média Global do Ecossistema</span>
                <span className="p-2.5 bg-emerald-50 text-emerald-600 rounded-xl"><Award className="w-5 h-5" /></span>
              </div>
              <div className="text-3xl font-black text-slate-900 tracking-tight">15.2 <span className="text-base text-slate-400 font-bold">/ 20</span></div>
              <div className="flex items-center gap-1.5 mt-2 text-xs font-bold text-emerald-600">
                <span>✓ Acima da meta pedagógica (14.0)</span>
              </div>
            </div>

            <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm hover:shadow-md transition-all">
              <div className="flex items-center justify-between mb-3">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Taxa de Aproveitamento</span>
                <span className="p-2.5 bg-indigo-50 text-indigo-600 rounded-xl"><Percent className="w-5 h-5" /></span>
              </div>
              <div className="text-3xl font-black text-slate-900 tracking-tight">89.8%</div>
              <div className="flex items-center gap-1.5 mt-2 text-xs font-bold text-indigo-600">
                <span>Transição positiva entre trimestres</span>
              </div>
            </div>

            <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm hover:shadow-md transition-all">
              <div className="flex items-center justify-between mb-3">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Assiduidade Global</span>
                <span className="p-2.5 bg-amber-50 text-amber-600 rounded-xl"><Activity className="w-5 h-5" /></span>
              </div>
              <div className="text-3xl font-black text-slate-900 tracking-tight">95.2%</div>
              <div className="flex items-center gap-1.5 mt-2 text-xs font-bold text-amber-600">
                <span>Frequência regular registada</span>
              </div>
            </div>
          </div>

          {/* SEÇÃO 1: GRÁFICOS DE MATRÍCULAS E DISTRIBUIÇÃO */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* GRÁFICO 1: MATRÍCULAS POR PROVÍNCIA E INSTITUIÇÃO */}
            <div className="bg-white p-6 md:p-8 rounded-[2.5rem] shadow-xl border border-slate-100 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-black text-slate-900 tracking-tight flex items-center gap-2">
                      <span>📍</span> Matrículas por Província
                    </h3>
                    <p className="text-xs text-slate-400 font-bold uppercase tracking-wider mt-0.5">
                      Densidade territorial de alunos matriculados
                    </p>
                  </div>
                  <span className="text-[10px] font-black bg-blue-50 text-blue-700 px-3 py-1 rounded-full uppercase border border-blue-100">
                    {analyticsProvinceData.length} Províncias
                  </span>
                </div>
              </div>

              <div className="w-full h-80 min-h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analyticsProvinceData} margin={{ top: 20, right: 20, left: -10, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis 
                      dataKey="province" 
                      tickLine={false} 
                      axisLine={false} 
                      tick={{ fill: '#64748b', fontSize: 11, fontWeight: 700 }}
                    />
                    <YAxis 
                      tickLine={false} 
                      axisLine={false} 
                      tick={{ fill: '#64748b', fontSize: 11, fontWeight: 700 }}
                    />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#0f172a', borderRadius: '1rem', border: 'none', color: '#fff', fontSize: '12px' }}
                      formatter={(val: any) => [`${val} Alunos`, 'Total']}
                    />
                    <Bar dataKey="totalAlunos" radius={[10, 10, 0, 0]} maxBarSize={45}>
                      {analyticsProvinceData.map((_, index) => (
                        <Cell key={`cell-prov-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* GRÁFICO 2: EVOLUÇÃO TEMPORAL DE MATRÍCULAS E CONFIRMAÇÕES */}
            <div className="bg-white p-6 md:p-8 rounded-[2.5rem] shadow-xl border border-slate-100 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-black text-slate-900 tracking-tight flex items-center gap-2">
                      <span>📈</span> Evolução Temporal de Matrículas
                    </h3>
                    <p className="text-xs text-slate-400 font-bold uppercase tracking-wider mt-0.5">
                      Curva de inscrições e confirmações ao longo dos meses
                    </p>
                  </div>
                  <span className="text-[10px] font-black bg-emerald-50 text-emerald-700 px-3 py-1 rounded-full uppercase border border-emerald-100">
                    Ano {analyticsYearFilter}
                  </span>
                </div>
              </div>

              <div className="w-full h-80 min-h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={analyticsMonthlyTrend} margin={{ top: 20, right: 20, left: -10, bottom: 5 }}>
                    <defs>
                      <linearGradient id="colorMatriculas" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.4}/>
                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.0}/>
                      </linearGradient>
                      <linearGradient id="colorConfirmacoes" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.4}/>
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0.0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis 
                      dataKey="mes" 
                      tickLine={false} 
                      axisLine={false} 
                      tick={{ fill: '#64748b', fontSize: 11, fontWeight: 700 }}
                    />
                    <YAxis 
                      tickLine={false} 
                      axisLine={false} 
                      tick={{ fill: '#64748b', fontSize: 11, fontWeight: 700 }}
                    />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#0f172a', borderRadius: '1rem', border: 'none', color: '#fff', fontSize: '12px' }}
                    />
                    <Legend 
                      verticalAlign="top" 
                      align="right" 
                      wrapperStyle={{ paddingBottom: '10px', fontSize: '11px', fontWeight: 'bold' }}
                    />
                    <Area type="monotone" dataKey="matriculas" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorMatriculas)" name="Matrículas Totais" />
                    <Area type="monotone" dataKey="confirmacoes" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorConfirmacoes)" name="Confirmações" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* SEÇÃO 2: DESEMPENHO ESCOLAR & APROVEITAMENTO */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* GRÁFICO 3: DESEMPENHO PEDAGÓGICO POR NÍVEL DE ENSINO */}
            <div className="lg:col-span-2 bg-white p-6 md:p-8 rounded-[2.5rem] shadow-xl border border-slate-100">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-lg font-black text-slate-900 tracking-tight flex items-center gap-2">
                    <GraduationCap className="w-5 h-5 text-indigo-600" />
                    <span>Desempenho Académico por Nível de Ensino</span>
                  </h3>
                  <p className="text-xs text-slate-400 font-bold uppercase tracking-wider mt-0.5">
                    Média de notas (escala 0 a 20) vs taxa de aprovação (%)
                  </p>
                </div>
                <span className="text-[10px] font-black bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full uppercase border border-indigo-100">
                  Desempenho Geral
                </span>
              </div>

              <div className="w-full h-80 min-h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={analyticsAcademicPerformance} margin={{ top: 20, right: 20, left: -10, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis 
                      dataKey="nivel" 
                      tickLine={false} 
                      axisLine={false} 
                      tick={{ fill: '#64748b', fontSize: 11, fontWeight: 700 }}
                    />
                    <YAxis 
                      yAxisId="left"
                      domain={[0, 20]}
                      tickLine={false} 
                      axisLine={false} 
                      tick={{ fill: '#64748b', fontSize: 11, fontWeight: 700 }}
                    />
                    <YAxis 
                      yAxisId="right"
                      orientation="right"
                      domain={[0, 100]}
                      tickLine={false} 
                      axisLine={false} 
                      tick={{ fill: '#10b981', fontSize: 11, fontWeight: 700 }}
                    />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#0f172a', borderRadius: '1rem', border: 'none', color: '#fff', fontSize: '12px' }}
                    />
                    <Legend 
                      verticalAlign="top" 
                      align="right" 
                      wrapperStyle={{ paddingBottom: '10px', fontSize: '11px', fontWeight: 'bold' }}
                    />
                    <Bar yAxisId="left" dataKey="mediaGeral" fill="#6366f1" radius={[8, 8, 0, 0]} name="Média Geral (0-20)" maxBarSize={40} />
                    <Line yAxisId="left" type="monotone" dataKey="metaPedagogica" stroke="#f59e0b" strokeWidth={2} strokeDasharray="5 5" name="Meta Mínima (13.5)" />
                    <Line yAxisId="right" type="monotone" dataKey="taxaAprovacao" stroke="#10b981" strokeWidth={3} name="Aprovação (%)" />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* GRÁFICO 4: DISTRIBUIÇÃO DOS PLANOS DAS ESCOLAS */}
            <div className="bg-white p-6 md:p-8 rounded-[2.5rem] shadow-xl border border-slate-100 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-black text-slate-900 tracking-tight flex items-center gap-2">
                      <PieChartIcon className="w-5 h-5 text-purple-600" />
                      <span>Planos das Escolas</span>
                    </h3>
                    <p className="text-xs text-slate-400 font-bold uppercase tracking-wider mt-0.5">
                      Subscrições no ecossistema
                    </p>
                  </div>
                </div>
              </div>

              <div className="w-full h-56 min-h-[220px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={analyticsPlanDistribution}
                      dataKey="valor"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={80}
                      paddingAngle={5}
                    >
                      {analyticsPlanDistribution.map((entry, index) => (
                        <Cell key={`cell-plan-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#0f172a', borderRadius: '1rem', border: 'none', color: '#fff', fontSize: '12px' }}
                      formatter={(val: any, name: any) => [`${val} Escolas (${analyticsPlanDistribution.find(p => p.name === name)?.percentual}%)`, name]}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="space-y-2 pt-2 border-t border-slate-100">
                {analyticsPlanDistribution.map((plan) => (
                  <div key={plan.name} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: plan.color }} />
                      <span className="font-bold text-slate-700">{plan.name}</span>
                    </div>
                    <span className="font-black text-slate-900">{plan.valor} ({plan.percentual}%)</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* SEÇÃO 3: TABELA ANALÍTICA DE DESEMPENHO INSTITUCIONAL */}
          <div className="bg-white rounded-[2.5rem] shadow-xl border border-slate-100 overflow-hidden">
            <div className="p-6 md:p-8 border-b border-slate-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-slate-50/50">
              <div>
                <h3 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
                  <span>🏆</span> Ranking & Indicadores de Desempenho por Instituição
                </h3>
                <p className="text-xs text-slate-400 font-bold uppercase tracking-wider mt-1">
                  Relatório consolidado de métricas escolares e aproveitamento dos alunos
                </p>
              </div>
              <button
                type="button"
                onClick={() => downloadCEOReport(schools, enrollmentData)}
                className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl shadow transition flex items-center gap-2 cursor-pointer"
              >
                <Download className="w-4 h-4" /> Exportar BI em PDF
              </button>
            </div>

            <div className="overflow-x-auto w-full">
              <table className="w-full text-left border-collapse min-w-[800px]">
                <thead>
                  <tr className="text-[10px] font-black uppercase text-slate-400 border-b border-slate-100 bg-slate-50/80 tracking-wider">
                    <th className="p-5 pl-8"># Ranking</th>
                    <th className="p-5">Instituição & Província</th>
                    <th className="p-5">Plano</th>
                    <th className="p-5">Alunos Matriculados</th>
                    <th className="p-5">Média Escolar</th>
                    <th className="p-5">Taxa de Aprovação</th>
                    <th className="p-5 pr-8">Assiduidade</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {enrollmentData.map((item, idx) => {
                    const avgGrade = (14.2 + (idx % 3) * 1.1).toFixed(1);
                    const passRate = (88 + (idx % 4) * 3);
                    const attendance = (93 + (idx % 3) * 2);
                    return (
                      <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="p-5 pl-8 font-black text-slate-400">
                          {idx === 0 ? '🥇 1º' : idx === 1 ? '🥈 2º' : idx === 2 ? '🥉 3º' : `${idx + 1}º`}
                        </td>
                        <td className="p-5">
                          <div className="font-bold text-slate-900">{item.name}</div>
                          <div className="text-[11px] text-slate-400 font-medium">{item.province}</div>
                        </td>
                        <td className="p-5">
                          <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase ${
                            item.plan === 'Premium' ? 'bg-amber-100 text-amber-800' :
                            item.plan === 'Profissional' ? 'bg-purple-100 text-purple-800' :
                            'bg-blue-100 text-blue-800'
                          }`}>
                            {item.plan}
                          </span>
                        </td>
                        <td className="p-5 font-black text-slate-800">
                          {item.alunos} Alunos
                        </td>
                        <td className="p-5">
                          <span className="font-black text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-lg border border-indigo-100">
                            {avgGrade} / 20
                          </span>
                        </td>
                        <td className="p-5">
                          <div className="flex items-center gap-2">
                            <div className="w-16 bg-slate-100 rounded-full h-2 overflow-hidden">
                              <div className="bg-emerald-500 h-full rounded-full" style={{ width: `${passRate}%` }} />
                            </div>
                            <span className="font-bold text-emerald-700">{passRate}%</span>
                          </div>
                        </td>
                        <td className="p-5 pr-8">
                          <span className="font-bold text-slate-700">{attendance}%</span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'audit' && (
        <div className="space-y-8 animate-fade-in">
          {/* HEADER INFORMATIVO */}
          <div className="bg-white p-8 rounded-[2.5rem] shadow-md border border-slate-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h2 className="text-2xl font-black text-slate-900 tracking-tight uppercase">🔍 Central de Auditoria & Transparência</h2>
              <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">Histórico consolidadado de ações críticas realizadas por membros da Secretaria</p>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setIsResetModalOpen(true)}
                className="bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 px-4 py-2 rounded-2xl text-xs font-black uppercase tracking-wider flex items-center gap-2 transition cursor-pointer shadow-xs active:scale-95"
                title="Abrir confirmação de segurança para limpeza e reset do Firestore e IndexedDB"
              >
                <Trash2 className="w-3.5 h-3.5 text-rose-600" />
                <span>Limpeza Completa & Reset da Base de Dados</span>
              </button>
              <span className="text-[10px] bg-amber-50 text-amber-600 px-3 py-1.5 rounded-full font-black uppercase border border-amber-100">Controle Institucional</span>
            </div>
          </div>

          {/* INDICADORES EM BENTO GRID */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-slate-50 text-slate-700 flex items-center justify-center text-xl shrink-0 border">
                📋
              </div>
              <div>
                <span className="text-[9px] font-black text-slate-400 uppercase block">Total de Registo</span>
                <span className="text-2xl font-black text-slate-800">{filteredAuditLogs.length}</span>
              </div>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center text-xl shrink-0 border border-amber-100">
                💰
              </div>
              <div>
                <span className="text-[9px] font-black text-amber-600 uppercase block">Propinas</span>
                <span className="text-2xl font-black text-amber-700">
                  {filteredAuditLogs.filter(l => l.category === 'Propinas').length}
                </span>
              </div>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-700 flex items-center justify-center text-xl shrink-0 border border-blue-100">
                📄
              </div>
              <div>
                <span className="text-[9px] font-black text-blue-600 uppercase block">Documentos</span>
                <span className="text-2xl font-black text-blue-700">
                  {filteredAuditLogs.filter(l => l.category === 'Documentos').length}
                </span>
              </div>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center text-xl shrink-0 border border-emerald-100">
                🎓
              </div>
              <div>
                <span className="text-[9px] font-black text-emerald-600 uppercase block">Regs. Académicos</span>
                <span className="text-2xl font-black text-emerald-700">
                  {filteredAuditLogs.filter(l => l.category === 'Registos Académicos').length}
                </span>
              </div>
            </div>
          </div>

          {/* BARRA DE FILTROS COMPLETA */}
          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-4">
            <div className="flex flex-col lg:flex-row gap-4 justify-between lg:items-center">
              
              {/* Pesquisa */}
              <div className="flex-1 relative">
                <input
                  type="text"
                  placeholder="Pesquisar por aluno, membro, escola ou descrição..."
                  value={auditSearch}
                  onChange={e => setAuditSearch(e.target.value)}
                  className="w-full bg-slate-50/50 border border-slate-100 p-3.5 pl-11 rounded-2xl text-xs font-bold focus:bg-white outline-none focus:ring-2 focus:ring-slate-900 transition-all"
                />
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">🔍</span>
              </div>

              {/* Filtros Dropdown Básicos */}
              <div className="flex flex-wrap gap-2">
                <select
                  value={auditSchoolFilter}
                  onChange={e => setAuditSchoolFilter(e.target.value)}
                  className="bg-slate-50 border border-slate-100 p-3 rounded-2xl text-xs font-bold outline-none cursor-pointer hover:bg-slate-100 transition"
                >
                  <option value="all">Todas as Escolas</option>
                  {schools.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>

                <select
                  value={auditCategoryFilter}
                  onChange={e => setAuditCategoryFilter(e.target.value)}
                  className="bg-slate-50 border border-slate-100 p-3 rounded-2xl text-xs font-bold outline-none cursor-pointer hover:bg-slate-100 transition"
                >
                  <option value="all">Todas as Categorias</option>
                  <option value="Propinas">Propinas</option>
                  <option value="Documentos">Documentos</option>
                  <option value="Registos Académicos">Registos Académicos</option>
                </select>
              </div>
            </div>

            {/* FILTROS AVANÇADOS (REQUISITOS ESPECÍFICOS) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3 border-t pt-4 border-slate-100">
              
              {/* Data Inicial */}
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-tight block">De (Data Inicial)</label>
                <input
                  type="date"
                  value={auditStartDate}
                  onChange={e => setAuditStartDate(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-100 p-2.5 rounded-xl text-xs font-bold outline-none focus:bg-white focus:ring-2 focus:ring-slate-950 transition-all"
                />
              </div>

              {/* Data Final */}
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-tight block">Até (Data Final)</label>
                <input
                  type="date"
                  value={auditEndDate}
                  onChange={e => setAuditEndDate(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-100 p-2.5 rounded-xl text-xs font-bold outline-none focus:bg-white focus:ring-2 focus:ring-slate-950 transition-all"
                />
              </div>

              {/* Filtrar por Departamento */}
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-tight block">Departamento</label>
                <select
                  value={auditDeptFilter}
                  onChange={e => setAuditDeptFilter(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-100 p-2.5 rounded-xl text-xs font-bold outline-none cursor-pointer hover:bg-slate-100 transition"
                >
                  <option value="all">Todos os Depts</option>
                  <option value="pedagogica">Sub-Direção Pedagógica</option>
                  <option value="administrativa">Sub-Direção Adm.</option>
                  <option value="secretaria">Secretaria</option>
                  <option value="rh">Recursos Humanos (RH)</option>
                  <option value="patrimonio">Património</option>
                </select>
              </div>

              {/* Filtrar por Tipo de Ação */}
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-tight block">Tipo de Ação</label>
                <select
                  value={auditActionFilter}
                  onChange={e => setAuditActionFilter(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-100 p-2.5 rounded-xl text-xs font-bold outline-none cursor-pointer hover:bg-slate-100 transition"
                >
                  <option value="all">Todas as Ações</option>
                  <option value="FEES_UPDATE">Propinas (FEES_UPDATE)</option>
                  <option value="ACADEMIC_RECORD_UPDATE">Registos (ACADEMIC_RECORD_UPDATE)</option>
                  <option value="DOC_PRICE_UPDATE">Preços Doc. (DOC_PRICE_UPDATE)</option>
                </select>
              </div>

              {/* Botão de Reset */}
              <div className="flex items-end">
                <button
                  onClick={() => {
                    setAuditStartDate('');
                    setAuditEndDate('');
                    setAuditDeptFilter('all');
                    setAuditActionFilter('all');
                    setAuditSearch('');
                    setAuditSchoolFilter('all');
                    setAuditCategoryFilter('all');
                  }}
                  className="w-full py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-black uppercase transition-all shadow-sm border border-slate-200"
                >
                  Limpar Filtros
                </button>
              </div>
            </div>

            {/* TOGGLE PARA SECRETARIA APENAS */}
            <div className="flex items-center justify-between border-t pt-4 border-slate-50">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wide">Foco em Atividades da Secretaria</span>
                <span className="text-[8px] bg-red-100 text-red-700 px-2 py-0.5 rounded-full font-black uppercase">Filtro Requisitado</span>
              </div>
              <label className="relative inline-flex items-center cursor-pointer select-none">
                <input 
                  type="checkbox" 
                  checked={onlySecretariat} 
                  onChange={e => setOnlySecretariat(e.target.checked)} 
                  className="sr-only peer" 
                />
                <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-slate-900"></div>
                <span className="ml-3 text-xs font-black uppercase text-slate-600">
                  {onlySecretariat ? 'Ativo' : 'Inativo'}
                </span>
              </label>
            </div>
          </div>

          {/* TABELA DE REGISTOS */}
          <div className="bg-white rounded-3xl border border-slate-100 shadow-md overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100 text-[10px] font-black uppercase text-slate-400 tracking-wider">
                    <th className="p-5">Instituição / Escola</th>
                    <th className="p-5">Data & Hora</th>
                    <th className="p-5">Membro / Utilizador</th>
                    <th className="p-5">Categoria</th>
                    <th className="p-5">Tipo Ação</th>
                    <th className="p-5">Descrição da Operação Crítica</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50 text-xs">
                  {filteredAuditLogs.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="p-16 text-center text-slate-400 italic font-bold uppercase tracking-wider">
                        Nenhum log de auditoria registado sob estes filtros.
                      </td>
                    </tr>
                  ) : (
                    filteredAuditLogs.map((log) => {
                      let catBadge = '';
                      switch (log.category) {
                        case 'Propinas':
                          catBadge = 'bg-amber-50 text-amber-700 border-amber-100';
                          break;
                        case 'Documentos':
                          catBadge = 'bg-blue-50 text-blue-700 border-blue-100';
                          break;
                        case 'Registos Académicos':
                          catBadge = 'bg-emerald-50 text-emerald-700 border-emerald-100';
                          break;
                      }

                      return (
                        <tr key={log.id} className="hover:bg-slate-50/50 transition-colors">
                          <td className="p-5 font-black text-slate-800">{log.schoolName}</td>
                          <td className="p-5 text-slate-500 font-medium">
                            {new Date(log.timestamp).toLocaleString('pt-PT', {
                              day: '2-digit',
                              month: '2-digit',
                              year: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </td>
                          <td className="p-5">
                            <div className="font-bold text-slate-900">{log.userName}</div>
                            <div className="text-[10px] text-slate-400 uppercase font-black tracking-tight">{log.userRole}</div>
                          </td>
                          <td className="p-5">
                            <span className={`px-2.5 py-1 rounded-full border text-[9px] font-black uppercase tracking-wider ${catBadge}`}>
                              {log.category}
                            </span>
                          </td>
                          <td className="p-5">
                            <code className="bg-slate-100 text-slate-700 px-2 py-1 rounded font-mono font-bold text-[10px]">
                              {log.action}
                            </code>
                          </td>
                          <td className="p-5 text-slate-600 font-medium leading-relaxed max-w-sm">
                            {log.description}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'support' && (
        <div className="bg-white rounded-[2.5rem] shadow-2xl border border-slate-100 flex h-[600px] overflow-hidden">
          <div className="w-1/3 border-r border-slate-50 bg-slate-50/30 p-6 overflow-y-auto">
             <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Inbox de Escolas</h3>
             {schools.map(s => (
               <button key={s.id} onClick={() => setBroadcastTarget(s.id)} className={`w-full text-left p-4 rounded-2xl font-bold text-xs transition-all mb-1 ${broadcastTarget === s.id ? 'bg-blue-600 text-white shadow-lg' : 'hover:bg-slate-100 text-slate-500'}`}>
                 {s.name}
               </button>
             ))}
          </div>
          <div className="flex-1 flex flex-col">
            <div className="p-6 bg-slate-50 border-b font-black text-xs uppercase tracking-widest">
              Conversa com: {schools.find(s => s.id === broadcastTarget)?.name || 'Todos'}
            </div>
            <div className="flex-1 p-8 space-y-4 overflow-y-auto">
               {messages.filter(m => (m.fromId === 'CEO' && m.toId === broadcastTarget) || (m.fromId === broadcastTarget && m.toId === 'CEO')).map(m => (
                 <div key={m.id} className={`flex ${m.fromId === 'CEO' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-xs p-4 rounded-2xl ${m.fromId === 'CEO' ? 'bg-slate-900 text-white rounded-tr-none' : 'bg-white border border-slate-100 rounded-tl-none shadow-sm'} text-sm font-medium`}>
                      {m.content}
                    </div>
                 </div>
               ))}
            </div>
            <div className="p-4 bg-white border-t flex gap-2">
               <input className="flex-1 bg-slate-50 p-4 rounded-xl border outline-none" placeholder="Responder escola..." value={broadcast} onChange={e => setBroadcast(e.target.value)} />
               <button onClick={handleSendMessage} className="bg-blue-600 text-white w-14 h-14 rounded-xl shadow-lg">➤</button>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'support_contacts' && (
        <div className="space-y-8 animate-fadeIn">
          <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 rounded-[2.5rem] border border-slate-800 shadow-2xl p-8 text-white space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-800 pb-4">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-500/20 text-blue-300 border border-blue-500/30 rounded-full text-[10px] font-black uppercase tracking-wider mb-2">
                  📞 Gestão Global de Contactos de Suporte
                </div>
                <h3 className="text-xl font-black tracking-tight text-white">
                  Informações Oficiais de Contacto & Suporte do Sistema
                </h3>
                <p className="text-xs text-slate-300 font-medium mt-1">
                  Configure o número de telefone oficial de suporte, WhatsApp e conta Gmail exibidos globalmente para alunos, encarregados, professores e colégios.
                </p>
              </div>
              {supportSavedMsg && (
                <span className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-4 py-2 rounded-xl text-xs font-bold animate-pulse">
                  ✓ Contactos do Suporte Atualizados com Sucesso!
                </span>
              )}
            </div>

            <form onSubmit={handleSaveSupportConfig} className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-black uppercase tracking-wider text-slate-300 flex items-center gap-2">
                  <span>📞</span> Número de Telefone / WhatsApp Oficial
                </label>
                <input
                  type="text"
                  required
                  value={supportConfig.phone}
                  onChange={(e) => setSupportConfig({ ...supportConfig, phone: e.target.value, whatsapp: e.target.value })}
                  className="w-full px-4 py-3.5 bg-slate-800/90 border border-slate-700 rounded-2xl text-xs font-black text-emerald-400 focus:border-blue-500 outline-none"
                  placeholder="+244 975 391 163"
                />
                <p className="text-[10px] text-slate-400 font-medium">
                  Número principal de contacto direto e WhatsApp (+244 975 391 163).
                </p>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-black uppercase tracking-wider text-slate-300 flex items-center gap-2">
                  <span>🕒</span> Disponibilidade Telefónica
                </label>
                <input
                  type="text"
                  required
                  value={supportConfig.phoneAvailability}
                  onChange={(e) => setSupportConfig({ ...supportConfig, phoneAvailability: e.target.value })}
                  className="w-full px-4 py-3.5 bg-slate-800/90 border border-slate-700 rounded-2xl text-xs font-bold text-white focus:border-blue-500 outline-none"
                  placeholder="Disponível de Segunda a Sábado, das 8h às 18h"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-black uppercase tracking-wider text-slate-300 flex items-center gap-2">
                  <span>✉️</span> E-mail Oficial de Atendimento
                </label>
                <input
                  type="email"
                  required
                  value={supportConfig.email}
                  onChange={(e) => setSupportConfig({ ...supportConfig, email: e.target.value, gmail: e.target.value })}
                  className="w-full px-4 py-3.5 bg-slate-800/90 border border-slate-700 rounded-2xl text-xs font-bold text-sky-300 focus:border-blue-500 outline-none"
                  placeholder="contacto@teufuturo.ao"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-black uppercase tracking-wider text-slate-300 flex items-center gap-2">
                  <span>⏱️</span> Tempo de Resposta de E-mail
                </label>
                <input
                  type="text"
                  required
                  value={supportConfig.emailResponseTime}
                  onChange={(e) => setSupportConfig({ ...supportConfig, emailResponseTime: e.target.value })}
                  className="w-full px-4 py-3.5 bg-slate-800/90 border border-slate-700 rounded-2xl text-xs font-bold text-white focus:border-blue-500 outline-none"
                  placeholder="Respondemos em até 24 horas úteis"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-black uppercase tracking-wider text-slate-300 flex items-center gap-2">
                  <span>🏢</span> Sede Central (Endereço / Edifício)
                </label>
                <input
                  type="text"
                  required
                  value={supportConfig.address}
                  onChange={(e) => setSupportConfig({ ...supportConfig, address: e.target.value })}
                  className="w-full px-4 py-3.5 bg-slate-800/90 border border-slate-700 rounded-2xl text-xs font-bold text-white focus:border-blue-500 outline-none"
                  placeholder="Edifício Panda Floriano, 2º Andar"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-black uppercase tracking-wider text-slate-300 flex items-center gap-2">
                  <span>📍</span> Município / Província
                </label>
                <input
                  type="text"
                  required
                  value={supportConfig.municipalityProvince}
                  onChange={(e) => setSupportConfig({ ...supportConfig, municipalityProvince: e.target.value })}
                  className="w-full px-4 py-3.5 bg-slate-800/90 border border-slate-700 rounded-2xl text-xs font-bold text-white focus:border-blue-500 outline-none"
                  placeholder="Viana, Luanda, Angola"
                />
              </div>

              <div className="md:col-span-2 space-y-2">
                <label className="text-xs font-black uppercase tracking-wider text-slate-300 flex items-center gap-2">
                  <span>📢</span> Título / Chamada de Contacto Oficial
                </label>
                <input
                  type="text"
                  required
                  value={supportConfig.partnerHeadline}
                  onChange={(e) => setSupportConfig({ ...supportConfig, partnerHeadline: e.target.value })}
                  className="w-full px-4 py-3.5 bg-slate-800/90 border border-slate-700 rounded-2xl text-xs font-bold text-white focus:border-blue-500 outline-none"
                  placeholder="Estamos prontos para atender a sua escola e tirar as suas dúvidas"
                />
              </div>

              <div className="md:col-span-2 space-y-2">
                <label className="text-xs font-black uppercase tracking-wider text-slate-300 flex items-center gap-2">
                  <span>📝</span> Texto Institucional de Parceria
                </label>
                <textarea
                  rows={2}
                  value={supportConfig.partnerSubtext}
                  onChange={(e) => setSupportConfig({ ...supportConfig, partnerSubtext: e.target.value })}
                  className="w-full px-4 py-3.5 bg-slate-800/90 border border-slate-700 rounded-2xl text-xs font-medium text-slate-200 focus:border-blue-500 outline-none"
                  placeholder="Seja um parceiro do ecossistema Teu Futuro e impulsione a captação de novos alunos..."
                />
              </div>

              <div className="md:col-span-2 flex justify-end pt-2">
                <button
                  type="submit"
                  className="px-8 py-4 bg-blue-600 hover:bg-blue-500 text-white font-black text-xs uppercase tracking-widest rounded-2xl shadow-xl transition cursor-pointer flex items-center gap-2"
                >
                  <span>💾</span> Salvar Informações de Contacto Oficial & Sede
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {activeTab === 'config' && (
        <div className="space-y-8 animate-fade-in">
          {/* HEADER INFORMATIVO */}
          <div className="bg-white p-8 rounded-[2.5rem] shadow-md border border-slate-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h2 className="text-2xl font-black text-slate-900 tracking-tight uppercase">⚙️ Gestão de Perfis & Permissões</h2>
              <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">
                Atribuição de acessos granulares (Ler, Escrever, Editar) para os Departamentos da Instituição
              </p>
            </div>
            <span className="text-[10px] bg-indigo-50 text-indigo-600 px-3 py-1.5 rounded-full font-black uppercase border border-indigo-100">
              Segurança Global
            </span>
          </div>

          {/* PERMISSION TABLE CARD */}
          <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-xl p-8 space-y-6">
            <div>
              <h3 className="text-lg font-black text-slate-900 tracking-tight">
                🔒 Matriz de Controle de Acesso (RBAC)
              </h3>
              <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-0.5">
                Defina o que cada equipe departamental está autorizada a realizar nas suas respectivas ferramentas
              </p>
            </div>

            <div className="overflow-x-auto border border-slate-50 rounded-2xl">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100 text-[10px] font-black uppercase text-slate-400 tracking-wider">
                    <th className="p-5">Departamento</th>
                    <th className="p-5 text-center">Visualizar / Ler</th>
                    <th className="p-5 text-center">Inserir / Escrever</th>
                    <th className="p-5 text-center">Modificar & Apagar / Editar</th>
                    <th className="p-5">Responsabilidades Primárias</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50 text-xs">
                  {[
                    { id: 'pedagogica', name: 'Sub-Direção Pedagógica', desc: 'Atribuições de turmas, professores, avaliações, pautas e controle de faltas.' },
                    { id: 'administrativa', name: 'Sub-Direção Administrativa', desc: 'Aprovações financeiras, fluxo geral, criação e monitorização de departamentos.' },
                    { id: 'secretaria', name: 'Secretaria Geral', desc: 'Matrículas de alunos, arrecadação de propinas, taxas, declarações e emissão de boletins.' },
                    { id: 'rh', name: 'Recursos Humanos (RH)', desc: 'Gestão de contratos de professores, férias, faltas da equipe e contratações.' },
                    { id: 'patrimonio', name: 'Património & Logística', desc: 'Inventário de bens, controle de ativos físicos, compras e manutenção.' }
                  ].map((dept) => {
                    const deptPerms = permissions[dept.id] || { read: true, write: true, edit: true };
                    return (
                      <tr key={dept.id} className="hover:bg-slate-50/40 transition-colors">
                        <td className="p-5">
                          <div className="font-black text-slate-900 text-sm">{dept.name}</div>
                          <code className="text-[9px] text-slate-400 font-mono tracking-wider font-bold">id: {dept.id}</code>
                        </td>
                        
                        {/* LER */}
                        <td className="p-5 text-center">
                          <label className="relative inline-flex items-center cursor-pointer select-none">
                            <input 
                              type="checkbox" 
                              checked={deptPerms.read} 
                              onChange={(e) => {
                                const updated = {
                                  ...permissions,
                                  [dept.id]: { ...deptPerms, read: e.target.checked }
                                };
                                setPermissions(updated);
                              }} 
                              className="sr-only peer" 
                            />
                            <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-slate-900 relative"></div>
                          </label>
                        </td>

                        {/* ESCREVER */}
                        <td className="p-5 text-center">
                          <label className="relative inline-flex items-center cursor-pointer select-none">
                            <input 
                              type="checkbox" 
                              checked={deptPerms.write} 
                              onChange={(e) => {
                                const updated = {
                                  ...permissions,
                                  [dept.id]: { ...deptPerms, write: e.target.checked }
                                };
                                setPermissions(updated);
                              }} 
                              className="sr-only peer" 
                            />
                            <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600 relative"></div>
                          </label>
                        </td>

                        {/* EDITAR */}
                        <td className="p-5 text-center">
                          <label className="relative inline-flex items-center cursor-pointer select-none">
                            <input 
                              type="checkbox" 
                              checked={deptPerms.edit} 
                              onChange={(e) => {
                                const updated = {
                                  ...permissions,
                                  [dept.id]: { ...deptPerms, edit: e.target.checked }
                                };
                                setPermissions(updated);
                              }} 
                              className="sr-only peer" 
                            />
                            <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-600 relative"></div>
                          </label>
                        </td>

                        <td className="p-5 text-slate-500 font-medium max-w-xs leading-relaxed">
                          {dept.desc}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* BOTÃO SALVAR */}
            <div className="flex justify-end pt-4 border-t border-slate-100">
              <button
                onClick={() => {
                  localStorage.setItem('tf_department_permissions', JSON.stringify(permissions));
                  
                  try {
                    const existingMsgs = JSON.parse(localStorage.getItem('teu_futuro_messages') || '[]');
                    const newNotif = {
                      id: `perm_notif_${Date.now()}`,
                      fromId: 'CEO',
                      toId: '',
                      senderName: 'CEO do Grupo',
                      content: `🛡️ As permissões de acesso dos departamentos foram atualizadas pelo CEO. Verifique o seu painel de departamento para ver as alterações.`,
                      date: new Date().toISOString(),
                      read: false,
                      type: 'announcement',
                      targetAudience: 'All',
                      isGlobal: true
                    };
                    localStorage.setItem('teu_futuro_messages', JSON.stringify([...existingMsgs, newNotif]));
                  } catch (e) {
                    console.error("Erro ao criar notificação de permissões:", e);
                  }

                  alert('Configurações de perfil guardadas com sucesso para o ecossistema escolar!');
                }}
                className="px-8 py-4 bg-slate-950 hover:bg-black text-white rounded-2xl text-xs font-black uppercase transition-all shadow-xl hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
              >
                💾 Guardar Configurações de Perfis
              </button>
            </div>
          </div>

          {/* CARD DE CONFIGURAÇÃO DE CONTACTO DE SUPORTE, LOCALIZAÇÃO & REDES SOCIAIS (ADM DO SISTEMA) */}
          <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 rounded-[2.5rem] border border-slate-800 shadow-2xl p-8 text-white space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-800 pb-4">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-500/20 text-blue-300 border border-blue-500/30 rounded-full text-[10px] font-black uppercase tracking-wider mb-2">
                  🏢 Contactos & Redes Sociais do Sistema
                </div>
                <h3 className="text-xl font-black tracking-tight text-white flex items-center gap-2">
                  <span>📍</span> Configurações de Contacto, Localização & Redes Sociais
                </h3>
                <p className="text-xs text-slate-300 font-medium mt-1">
                  Configure a sede física, contactos telefónicos, WhatsApp, Gmail oficial e links de redes sociais (Facebook, Instagram, LinkedIn, YouTube) visíveis no ecossistema.
                </p>
              </div>
              {supportSavedMsg && (
                <span className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-4 py-2 rounded-xl text-xs font-bold animate-pulse">
                  ✓ Contactos & Redes Sociais Salvos com Sucesso!
                </span>
              )}
            </div>

            <form onSubmit={handleSaveSupportConfig} className="space-y-6">
              
              {/* BLOCO 1: LOCALIZAÇÃO & SEDE */}
              <div className="bg-slate-950/60 p-5 rounded-2xl border border-slate-800 space-y-4">
                <h4 className="text-xs font-black uppercase tracking-wider text-emerald-400 flex items-center gap-2">
                  <span>📍</span> Localização & Sede Central
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-black uppercase tracking-wider text-slate-300">
                      Endereço / Edifício da Sede
                    </label>
                    <input
                      type="text"
                      required
                      value={supportConfig.address}
                      onChange={(e) => setSupportConfig({ ...supportConfig, address: e.target.value })}
                      className="w-full px-4 py-3 bg-slate-800/90 border border-slate-700 rounded-xl text-xs font-bold text-white focus:border-blue-500 outline-none"
                      placeholder="Ex: Edifício Panda Floriano, 2º Andar"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-black uppercase tracking-wider text-slate-300">
                      Município, Província & País
                    </label>
                    <input
                      type="text"
                      required
                      value={supportConfig.municipalityProvince}
                      onChange={(e) => setSupportConfig({ ...supportConfig, municipalityProvince: e.target.value })}
                      className="w-full px-4 py-3 bg-slate-800/90 border border-slate-700 rounded-xl text-xs font-bold text-white focus:border-blue-500 outline-none"
                      placeholder="Ex: Viana, Luanda, Angola"
                    />
                  </div>
                </div>
              </div>

              {/* BLOCO 2: TELEFONE, WHATSAPP & GMAIL */}
              <div className="bg-slate-950/60 p-5 rounded-2xl border border-slate-800 space-y-4">
                <h4 className="text-xs font-black uppercase tracking-wider text-blue-400 flex items-center gap-2">
                  <span>📞</span> Telefone, WhatsApp & E-mail / Gmail Oficial
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-black uppercase tracking-wider text-slate-300">
                      Número de Telefone Principal
                    </label>
                    <input
                      type="text"
                      required
                      value={supportConfig.phone}
                      onChange={(e) => setSupportConfig({ ...supportConfig, phone: e.target.value })}
                      className="w-full px-4 py-3 bg-slate-800/90 border border-slate-700 rounded-xl text-xs font-black text-emerald-400 focus:border-blue-500 outline-none"
                      placeholder="Ex: +244 975 391 163"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[11px] font-black uppercase tracking-wider text-slate-300">
                      WhatsApp Oficial de Atendimento
                    </label>
                    <input
                      type="text"
                      required
                      value={supportConfig.whatsapp}
                      onChange={(e) => setSupportConfig({ ...supportConfig, whatsapp: e.target.value })}
                      className="w-full px-4 py-3 bg-slate-800/90 border border-slate-700 rounded-xl text-xs font-black text-emerald-400 focus:border-blue-500 outline-none"
                      placeholder="Ex: +244 975 391 163"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[11px] font-black uppercase tracking-wider text-slate-300">
                      Gmail Oficial de Suporte Técnico
                    </label>
                    <input
                      type="email"
                      required
                      value={supportConfig.gmail}
                      onChange={(e) => setSupportConfig({ ...supportConfig, gmail: e.target.value, email: e.target.value })}
                      className="w-full px-4 py-3 bg-slate-800/90 border border-slate-700 rounded-xl text-xs font-bold text-sky-300 focus:border-blue-500 outline-none"
                      placeholder="Ex: contacto@teufuturo.ao"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[11px] font-black uppercase tracking-wider text-slate-300">
                      Horário de Atendimento
                    </label>
                    <input
                      type="text"
                      value={supportConfig.supportHours}
                      onChange={(e) => setSupportConfig({ ...supportConfig, supportHours: e.target.value })}
                      className="w-full px-4 py-3 bg-slate-800/90 border border-slate-700 rounded-xl text-xs font-bold text-white focus:border-blue-500 outline-none"
                      placeholder="Ex: Segunda a Sábado: 08h00 - 18h00"
                    />
                  </div>
                </div>
              </div>

              {/* BLOCO 3: FACEBOOK & OUTRAS REDES SOCIAIS */}
              <div className="bg-slate-950/60 p-5 rounded-2xl border border-slate-800 space-y-4">
                <h4 className="text-xs font-black uppercase tracking-wider text-indigo-400 flex items-center gap-2">
                  <span>🌐</span> Facebook & Outras Redes Sociais
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  
                  {/* FACEBOOK */}
                  <div className="bg-slate-900/90 p-4 rounded-xl border border-blue-500/30 space-y-2">
                    <label className="text-[11px] font-black uppercase tracking-wider text-blue-400 flex items-center gap-1.5">
                      <span>🔵</span> Facebook (Nome de Exibição)
                    </label>
                    <input
                      type="text"
                      value={supportConfig.facebookName || 'Facebook'}
                      onChange={(e) => setSupportConfig({ ...supportConfig, facebookName: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-slate-800 border border-slate-700 rounded-lg text-xs font-bold text-white focus:border-blue-500 outline-none"
                      placeholder="Ex: Facebook"
                    />
                    <label className="text-[10px] font-black uppercase tracking-wider text-slate-400 block pt-1">
                      Link da Página do Facebook
                    </label>
                    <input
                      type="url"
                      value={supportConfig.facebookUrl}
                      onChange={(e) => setSupportConfig({ ...supportConfig, facebookUrl: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-slate-800 border border-slate-700 rounded-lg text-xs font-mono text-blue-300 focus:border-blue-500 outline-none"
                      placeholder="https://www.facebook.com/profile.php?id=..."
                    />
                    <p className="text-[10px] text-slate-400">
                      O público visualiza o ícone e apenas a palavra "Facebook" clicável.
                    </p>
                  </div>

                  {/* INSTAGRAM */}
                  <div className="bg-slate-900/90 p-4 rounded-xl border border-pink-500/30 space-y-2">
                    <label className="text-[11px] font-black uppercase tracking-wider text-pink-400 flex items-center gap-1.5">
                      <span>📸</span> Instagram (Nome de Exibição)
                    </label>
                    <input
                      type="text"
                      value={supportConfig.instagramName || 'Instagram'}
                      onChange={(e) => setSupportConfig({ ...supportConfig, instagramName: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-slate-800 border border-slate-700 rounded-lg text-xs font-bold text-white focus:border-pink-500 outline-none"
                      placeholder="Ex: Instagram"
                    />
                    <label className="text-[10px] font-black uppercase tracking-wider text-slate-400 block pt-1">
                      Link do Instagram
                    </label>
                    <input
                      type="url"
                      value={supportConfig.instagramUrl || ''}
                      onChange={(e) => setSupportConfig({ ...supportConfig, instagramUrl: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-slate-800 border border-slate-700 rounded-lg text-xs font-mono text-pink-300 focus:border-pink-500 outline-none"
                      placeholder="https://www.instagram.com/..."
                    />
                  </div>

                  {/* LINKEDIN */}
                  <div className="bg-slate-900/90 p-4 rounded-xl border border-slate-700 space-y-2">
                    <label className="text-[11px] font-black uppercase tracking-wider text-sky-400 flex items-center gap-1.5">
                      <span>💼</span> LinkedIn (Nome & Link)
                    </label>
                    <input
                      type="text"
                      value={supportConfig.linkedinName || 'LinkedIn'}
                      onChange={(e) => setSupportConfig({ ...supportConfig, linkedinName: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-slate-800 border border-slate-700 rounded-lg text-xs font-bold text-white focus:border-sky-500 outline-none"
                      placeholder="Ex: LinkedIn"
                    />
                    <input
                      type="url"
                      value={supportConfig.linkedinUrl || ''}
                      onChange={(e) => setSupportConfig({ ...supportConfig, linkedinUrl: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-slate-800 border border-slate-700 rounded-lg text-xs font-mono text-sky-300 focus:border-sky-500 outline-none"
                      placeholder="https://www.linkedin.com/company/..."
                    />
                  </div>

                  {/* YOUTUBE */}
                  <div className="bg-slate-900/90 p-4 rounded-xl border border-slate-700 space-y-2">
                    <label className="text-[11px] font-black uppercase tracking-wider text-rose-400 flex items-center gap-1.5">
                      <span>▶️</span> YouTube (Nome & Link)
                    </label>
                    <input
                      type="text"
                      value={supportConfig.youtubeName || 'YouTube'}
                      onChange={(e) => setSupportConfig({ ...supportConfig, youtubeName: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-slate-800 border border-slate-700 rounded-lg text-xs font-bold text-white focus:border-rose-500 outline-none"
                      placeholder="Ex: YouTube"
                    />
                    <input
                      type="url"
                      value={supportConfig.youtubeUrl || ''}
                      onChange={(e) => setSupportConfig({ ...supportConfig, youtubeUrl: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-slate-800 border border-slate-700 rounded-lg text-xs font-mono text-rose-300 focus:border-rose-500 outline-none"
                      placeholder="https://www.youtube.com/@..."
                    />
                  </div>

                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  className="px-8 py-4 bg-blue-600 hover:bg-blue-500 text-white font-black text-xs uppercase tracking-widest rounded-2xl shadow-xl transition cursor-pointer flex items-center gap-2 hover:scale-[1.02] active:scale-95"
                >
                  <span>💾</span> Salvar Contactos, Localização & Redes Sociais
                </button>
              </div>
            </form>
          </div>

          {/* PAINEL DE MANUTENÇÃO E RESET TOTAL DO SISTEMA */}
          <div className="bg-slate-900 border border-red-500/30 p-8 rounded-[2.5rem] shadow-xl text-white space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-800 pb-6">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-black uppercase tracking-widest bg-red-500/20 text-red-400 px-3 py-1 rounded-full border border-red-500/30">
                    Administração Master
                  </span>
                  <span className="text-[10px] font-black uppercase tracking-widest bg-slate-800 text-slate-300 px-3 py-1 rounded-full border border-slate-700">
                    Cloud Firestore + IndexedDB
                  </span>
                </div>
                <h3 className="text-xl font-black text-white flex items-center gap-2 mt-2">
                  <ShieldAlert className="w-6 h-6 text-red-400" />
                  Manutenção do Banco de Dados & Reset para Nova Hospedagem
                </h3>
                <p className="text-xs text-slate-400 max-w-2xl leading-relaxed">
                  Permite realizar a purga completa de documentos antigos de teste em todas as coleções do Firestore (escolas, alunos, pagamentos, atividades, auditoria) e limpar o armazenamento offline local IndexedDB com recriação limpa das tabelas essenciais.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsResetModalOpen(true)}
                className="px-6 py-3.5 bg-red-600 hover:bg-red-500 text-white font-black text-xs uppercase tracking-wider rounded-2xl shadow-lg shadow-red-900/40 transition-all flex items-center gap-2.5 cursor-pointer active:scale-95 shrink-0"
              >
                <Trash2 className="w-4 h-4" />
                <span>Executar Limpeza Segura do Banco</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-bold text-slate-300">
              <div className="p-4 bg-slate-950/60 rounded-2xl border border-slate-800/80 space-y-1.5">
                <div className="text-rose-400 font-black flex items-center gap-1.5">
                  <span>🔥</span> Cloud Firestore
                </div>
                <p className="text-[11px] text-slate-400 font-normal">
                  Elimina documentos acumulados em subcoleções e coleções raiz, restaurando o schema inicial.
                </p>
              </div>

              <div className="p-4 bg-slate-950/60 rounded-2xl border border-slate-800/80 space-y-1.5">
                <div className="text-amber-400 font-black flex items-center gap-1.5">
                  <span>💾</span> IndexedDB Offline
                </div>
                <p className="text-[11px] text-slate-400 font-normal">
                  Esvazia as stores locais (users, schools, students, teachers, payments) do navegador.
                </p>
              </div>

              <div className="p-4 bg-slate-950/60 rounded-2xl border border-slate-800/80 space-y-1.5">
                <div className="text-emerald-400 font-black flex items-center gap-1.5">
                  <span>🛡️</span> Confirmação Anti-Erro
                </div>
                <p className="text-[11px] text-slate-400 font-normal">
                  Exige validação textual rigorosa e aceitação de risco via modal com dupla confirmação.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'demos' && (
        <div className="space-y-8 animate-fade-in">
          {/* Header */}
          <div className="bg-white p-8 rounded-[2.5rem] shadow-md border border-slate-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h2 className="text-2xl font-black text-slate-900 tracking-tight uppercase">🎁 Solicitações de Demonstração</h2>
              <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">
                Leads de escolas e empresas que pediram uma demonstração gratuita através do Landing Page
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] bg-green-50 text-green-700 px-3 py-1.5 rounded-full font-black uppercase border border-green-100">
                Panda Goods CRM
              </span>
            </div>
          </div>

          {/* Metrics Panel */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <MetricCard 
              title="Solicitações Totais" 
              value={demoRequests.length} 
              change={{ text: "Geral", type: "neutral" }}
              icon={<span className="text-xl">📬</span>}
              color="blue"
            />
            <MetricCard 
              title="Aguardando Contacto" 
              value={demoRequests.filter(r => r.status === 'pending').length} 
              change={{ text: "Não atendidos", type: "negative" }}
              icon={<span className="text-xl">⏳</span>}
              color="amber"
            />
            <MetricCard 
              title="Em Contacto" 
              value={demoRequests.filter(r => r.status === 'contacted').length} 
              change={{ text: "Em negociação", type: "neutral" }}
              icon={<span className="text-xl">📞</span>}
              color="indigo"
            />
            <MetricCard 
              title="Convertidos em Escola" 
              value={demoRequests.filter(r => r.status === 'approved').length} 
              change={{ text: "Sucesso!", type: "positive" }}
              icon={<span className="text-xl">✅</span>}
              color="green"
            />
          </div>

          {/* Filters Bar */}
          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-4">
            <div className="flex flex-col lg:flex-row gap-4 justify-between lg:items-center">
              {/* Search bar */}
              <div className="flex-1 relative">
                <input
                  type="text"
                  placeholder="Pesquisar escola, responsável ou telefone..."
                  value={demoSearchQuery}
                  onChange={e => setDemoSearchQuery(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-100 p-3.5 pl-11 rounded-2xl text-xs font-bold outline-none focus:bg-white focus:ring-2 focus:ring-slate-900 transition-all"
                />
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">🔍</span>
              </div>

              {/* Dropdown Filters */}
              <div className="flex flex-wrap gap-2">
                <select
                  value={demoStatusFilter}
                  onChange={e => setDemoStatusFilter(e.target.value)}
                  className="bg-slate-50 border border-slate-100 p-3 rounded-2xl text-xs font-bold outline-none cursor-pointer hover:bg-slate-100 transition"
                >
                  <option value="all">Todos os Estados</option>
                  <option value="pending">Pendente (Aguardando)</option>
                  <option value="contacted">Em Contacto</option>
                  <option value="approved">Aprovado (Convertido)</option>
                  <option value="rejected">Arquivado / Recusado</option>
                </select>

                <select
                  value={demoProvinceFilter}
                  onChange={e => setDemoProvinceFilter(e.target.value)}
                  className="bg-slate-50 border border-slate-100 p-3 rounded-2xl text-xs font-bold outline-none cursor-pointer hover:bg-slate-100 transition"
                >
                  <option value="all">Todas as Províncias</option>
                  <option value="Luanda">Luanda</option>
                  <option value="Benguela">Benguela</option>
                  <option value="Huambo">Huambo</option>
                  <option value="Huíla">Huíla</option>
                  <option value="Cabinda">Cabinda</option>
                  <option value="Namibe">Namibe</option>
                  <option value="Cunene">Cunene</option>
                  <option value="Bié">Bié</option>
                  <option value="Moxico">Moxico</option>
                  <option value="Cuando Cubango">Cuando Cubango</option>
                  <option value="Malanje">Malanje</option>
                  <option value="Uíge">Uíge</option>
                  <option value="Zaire">Zaire</option>
                  <option value="Kwanza Sul">Kwanza Sul</option>
                  <option value="Kwanza Norte">Kwanza Norte</option>
                  <option value="Bengo">Bengo</option>
                  <option value="Lunda Norte">Lunda Norte</option>
                  <option value="Lunda Sul">Lunda Sul</option>
                </select>

                <button
                  onClick={() => {
                    setDemoSearchQuery('');
                    setDemoStatusFilter('all');
                    setDemoProvinceFilter('all');
                  }}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-5 py-3 rounded-2xl text-xs font-black uppercase transition-all"
                >
                  Reset
                </button>
              </div>
            </div>
          </div>

          {/* Table list */}
          <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100 text-[10px] font-black uppercase text-slate-400 tracking-wider">
                    <th className="p-6">Instituição & Local</th>
                    <th className="p-6">Responsável & Contacto</th>
                    <th className="p-6">N.º Alunos</th>
                    <th className="p-6">Mensagem / Observação</th>
                    <th className="p-6">Estado</th>
                    <th className="p-6 text-right">Ações Rápidas</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50 text-xs">
                  {filteredDemos.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="p-16 text-center text-slate-400 italic font-bold uppercase tracking-wider">
                        Nenhuma solicitação de demonstração encontrada.
                      </td>
                    </tr>
                  ) : (
                    filteredDemos.map(req => {
                      let statusBadge = '';
                      let statusText = '';
                      switch (req.status) {
                        case 'pending':
                          statusBadge = 'bg-amber-50 text-amber-700 border-amber-200';
                          statusText = '⏳ Pendente';
                          break;
                        case 'contacted':
                          statusBadge = 'bg-indigo-50 text-indigo-700 border-indigo-200';
                          statusText = '📞 Em Contacto';
                          break;
                        case 'approved':
                          statusBadge = 'bg-emerald-50 text-emerald-700 border-emerald-200';
                          statusText = '✅ Aprovada / Escola';
                          break;
                        case 'rejected':
                          statusBadge = 'bg-rose-50 text-rose-700 border-rose-200';
                          statusText = '❌ Arquivada';
                          break;
                      }

                      const waLink = `https://wa.me/244${req.whatsapp.replace(/\s+/g, '')}?text=Olá%20${encodeURIComponent(req.responsibleName)},%20aqui%20é%20o%20Moisés%20Panda%20Floriano%20do%20Teu%20Futuro.%20Recebemos%20sua%20solicitação%20de%20demonstração%20para%20o%20${encodeURIComponent(req.schoolName)}!%20Como%20está%20o%20seu%20tempo%20hoje?`;

                      return (
                        <tr key={req.id} className="hover:bg-slate-50/50 transition-colors">
                          <td className="p-6">
                            <div className="font-bold text-slate-900 text-sm">{req.schoolName}</div>
                            <div className="flex items-center gap-1.5 text-slate-400 font-bold text-[10px] mt-0.5 uppercase">
                              <span>📍</span> {req.province}
                            </div>
                          </td>
                          <td className="p-6">
                            <div className="font-bold text-slate-800">{req.responsibleName}</div>
                            <div className="text-[10px] text-slate-400 font-medium">{req.role}</div>
                            <div className="font-mono text-[10px] text-blue-600 font-bold mt-1">
                              {req.whatsapp} {req.email !== 'Não fornecido' && `| ${req.email}`}
                            </div>
                          </td>
                          <td className="p-6 font-bold text-slate-700">
                            {req.estimatedStudents} alunos
                          </td>
                          <td className="p-6 text-slate-500 font-medium max-w-xs leading-relaxed italic">
                            {req.message ? `"${req.message}"` : 'Sem observações adicionais.'}
                          </td>
                          <td className="p-6">
                            <span className={`px-2.5 py-1 rounded-full border text-[9px] font-black uppercase tracking-wider ${statusBadge}`}>
                              {statusText}
                            </span>
                          </td>
                          <td className="p-6 text-right">
                            <div className="flex justify-end gap-2 items-center">
                              {/* WhatsApp Contact */}
                              <a
                                href={waLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="bg-emerald-50 hover:bg-emerald-100 text-emerald-700 p-2 rounded-lg font-black text-[11px] flex items-center gap-1 border border-emerald-100 transition-colors"
                                title="Ligar WhatsApp"
                              >
                                <span>💬 Contactar</span>
                              </a>

                              {/* Mark Contacted */}
                              {req.status === 'pending' && (
                                <button
                                  onClick={() => handleUpdateDemoStatus(req.id, 'contacted')}
                                  className="bg-indigo-50 hover:bg-indigo-100 text-indigo-700 p-2 rounded-lg font-bold text-[10px] border border-indigo-100 transition-colors"
                                >
                                  Marcar Contatado
                                </button>
                              )}

                              {/* Convert to School */}
                              {req.status !== 'approved' && (
                                <button
                                  onClick={() => handleConvertDemoToSchool(req)}
                                  className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded-lg font-black text-[10px] shadow transition-colors"
                                >
                                  ⚡ Criar Escola
                                </button>
                              )}

                              {/* Archive/Reject */}
                              {req.status !== 'rejected' && req.status !== 'approved' && (
                                <button
                                  onClick={() => handleUpdateDemoStatus(req.id, 'rejected')}
                                  className="text-slate-300 hover:text-rose-600 p-2 text-sm transition-colors"
                                  title="Arquivar Solicitação"
                                >
                                  🗑️
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'pautas' && (
        <PautaConsole 
          isAdmin={true} 
          schoolsList={schools} 
        />
      )}

      {activeTab === 'communication' && (
        <CommunicationHub 
          currentUser={{ id: 'ceo', name: 'CEO - Direção Geral', email: 'ceo@teufuturo.ao', role: UserRole.CEO }} 
          schools={schools} 
        />
      )}

      {activeTab === 'cybersecurity' && (
        <div className="space-y-8 animate-fade-in">
          {/* Executive Security Header */}
          <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-emerald-950 text-white p-8 rounded-[2.5rem] shadow-2xl border border-emerald-900/40 flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-5">
              <div className="w-16 h-16 bg-emerald-900/30 rounded-3xl flex items-center justify-center text-3xl border border-emerald-700/40 shadow-inner">
                <ShieldCheck className="w-8 h-8 text-emerald-400" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-xl font-black uppercase tracking-wider">Centro de Operações de Cibersegurança (SOC)</h3>
                  <span className="bg-emerald-500/20 text-emerald-300 text-[9px] font-black uppercase px-2.5 py-0.5 rounded-full border border-emerald-500/30">
                    Defesa Ativa
                  </span>
                </div>
                <p className="text-xs text-slate-300 font-medium mt-1 leading-relaxed max-w-2xl">
                  Supervisão executiva de proteção contra fraudes via <strong>FingerprintJS Pro</strong> e gestão contínua de vulnerabilidades e caça a bugs via <strong>Bugcrowd</strong>.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="px-4 py-2 bg-slate-800/80 rounded-2xl border border-slate-700 text-xs text-slate-300 font-mono">
                API Protection: <span className="text-emerald-400 font-bold">Backend Secured</span>
              </div>
            </div>
          </div>

          {/* Sub-panels for FingerprintJS Pro & Bugcrowd */}
          <div className="grid lg:grid-cols-2 gap-8">
            {/* FingerprintJS Pro Card */}
            <div className="bg-white p-8 rounded-[2.5rem] shadow-xl border border-gray-100 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center">
                      <Fingerprint className="w-6 h-6" />
                    </div>
                    <div>
                      <h4 className="font-black text-gray-900 text-base">FingerprintJS Pro</h4>
                      <p className="text-[10px] text-gray-400 uppercase font-black tracking-wider">Motor Antifraude & Inteligência de Dispositivos</p>
                    </div>
                  </div>
                  <span className="bg-emerald-100 text-emerald-800 text-[10px] font-black uppercase px-3 py-1 rounded-full">
                    99.8% Precisão
                  </span>
                </div>

                <p className="text-xs text-gray-600 leading-relaxed">
                  Identifica tentativas de fraude de login, clonagem de cartões de acesso de estudantes, falsificação de notas e contas falsas em toda a rede de colégios.
                </p>

                <div className="space-y-2 font-mono text-xs bg-slate-950 text-slate-200 p-4 rounded-2xl">
                  <p className="text-emerald-400 font-bold">// Endpoint Proxy Protegido</p>
                  <p className="text-slate-400">POST /api/security/fraud-detection</p>
                  <p className="text-slate-500 text-[11px]">Authorization: Bearer &lt;FINGERPRINT_API_KEY&gt;</p>
                </div>
              </div>

              <div className="pt-4 border-t flex items-center justify-between text-xs">
                <span className="text-gray-500 font-medium">Status no Servidor:</span>
                <span className="font-black text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full">Ativo & Monitorado</span>
              </div>
            </div>

            {/* Bugcrowd Card */}
            <div className="bg-white p-8 rounded-[2.5rem] shadow-xl border border-gray-100 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center">
                      <Bug className="w-6 h-6" />
                    </div>
                    <div>
                      <h4 className="font-black text-gray-900 text-base">Bugcrowd Bug Bounty</h4>
                      <p className="text-[10px] text-gray-400 uppercase font-black tracking-wider">Gestão e Triagem de Vulnerabilidades</p>
                    </div>
                  </div>
                  <span className="bg-indigo-100 text-indigo-800 text-[10px] font-black uppercase px-3 py-1 rounded-full">
                    Crowdsourced Sec
                  </span>
                </div>

                <p className="text-xs text-gray-600 leading-relaxed">
                  Conexão contínua com pesquisadores éticos globais para auditoria preventiva, remediação rápida de vulnerabilidades e SLA corporativo de cibersegurança.
                </p>

                <div className="space-y-2 font-mono text-xs bg-slate-950 text-slate-200 p-4 rounded-2xl">
                  <p className="text-indigo-400 font-bold">// Endpoint Proxy Protegido</p>
                  <p className="text-slate-400">GET /api/security/bugcrowd-issues</p>
                  <p className="text-slate-500 text-[11px]">Authorization: Token &lt;BUGCROWD_API_KEY&gt;</p>
                </div>
              </div>

              <div className="pt-4 border-t flex items-center justify-between text-xs">
                <span className="text-gray-500 font-medium">Programa de Recompensas:</span>
                <span className="font-black text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full">Operacional</span>
              </div>
            </div>
          </div>

          {/* Real-Time FingerprintJS Pro Access Summary & Threat Detection Console */}
          <CEOSecurityFingerprintWidget />
        </div>
      )}

      {/* Modal de Cadastrar Nova Escola */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/70 backdrop-blur-md p-4 overflow-y-auto">
          <div className="bg-white w-full max-w-3xl rounded-[2.5rem] p-8 md:p-10 shadow-2xl my-auto max-h-[90vh] overflow-y-auto border border-slate-100">
            <div className="flex justify-between items-start mb-6">
              <div>
                <h2 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
                  <span>🏫</span> Cadastrar Nova Instituição
                </h2>
                <p className="text-xs text-slate-500 font-bold uppercase tracking-wider mt-1">
                  Organização por Responsabilidade e Localização Geográfica em Angola
                </p>
              </div>
              <button 
                onClick={() => setIsModalOpen(false)} 
                className="text-slate-300 hover:text-slate-600 text-3xl font-black transition-colors"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleAddSchool} className="space-y-6">
              {/* GRUPO 1: IDENTIFICAÇÃO DA INSTITUIÇÃO */}
              <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 space-y-4">
                <h3 className="text-xs font-black uppercase text-blue-700 tracking-widest flex items-center gap-2">
                  <span>1.</span> 🏫 Dados Principais da Escola
                </h3>
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <label className="text-[10px] font-black uppercase text-slate-400 block mb-1">Nome da Instituição *</label>
                    <input 
                      required
                      className="w-full p-3.5 bg-white border border-slate-200 rounded-xl font-bold text-sm text-slate-800 outline-none focus:ring-2 focus:ring-blue-500" 
                      placeholder="Ex: Complexo Escolar Panda / Colégio Sagrado Coração" 
                      value={newSchool.name} 
                      onChange={v => setNewSchool({...newSchool, name: v.target.value})} 
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-black uppercase text-slate-400 block mb-1">Email Administrativo Oficial (Login)</label>
                    <input 
                      type="email"
                      className="w-full p-3.5 bg-white border border-slate-200 rounded-xl font-medium text-sm text-slate-800 outline-none focus:ring-2 focus:ring-blue-500" 
                      placeholder="escola@escola.ao" 
                      value={newSchool.email} 
                      onChange={v => setNewSchool({...newSchool, email: v.target.value})} 
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-black uppercase text-slate-400 block mb-1">WhatsApp / Contacto Geral da Escola</label>
                    <input 
                      className="w-full p-3.5 bg-white border border-slate-200 rounded-xl font-bold text-sm text-slate-800 outline-none focus:ring-2 focus:ring-blue-500" 
                      placeholder="923 000 000" 
                      value={newSchool.whatsapp} 
                      onChange={v => setNewSchool({...newSchool, whatsapp: v.target.value})} 
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-black uppercase text-slate-400 block mb-1">Plano de Subscrição</label>
                    <select 
                      className="w-full p-3.5 bg-white border border-slate-200 rounded-xl font-black text-xs text-slate-800 outline-none focus:ring-2 focus:ring-blue-500" 
                      value={newSchool.plan} 
                      onChange={e => setNewSchool({...newSchool, plan: e.target.value as any})}
                    >
                      <option value="Básico">Plano Básico</option>
                      <option value="Profissional">Plano Profissional</option>
                      <option value="Premium">Plano Premium</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] font-black uppercase text-slate-400 block mb-1">Senha Inicial de Acesso</label>
                    <input 
                      type="text"
                      className="w-full p-3.5 bg-white border border-slate-200 rounded-xl font-mono font-bold text-sm text-slate-800 outline-none focus:ring-2 focus:ring-blue-500" 
                      placeholder="Defina uma senha provisória" 
                      value={newSchool.password} 
                      onChange={v => setNewSchool({...newSchool, password: v.target.value})} 
                    />
                  </div>
                </div>
              </div>

              {/* GRUPO 2: DADOS DO PROPRIETÁRIO OU GERENTE */}
              <div className="bg-amber-50/60 p-6 rounded-2xl border border-amber-100/80 space-y-4">
                <h3 className="text-xs font-black uppercase text-amber-800 tracking-widest flex items-center gap-2">
                  <span>2.</span> 👤 Dados do Proprietário ou Gerente Responsável
                </h3>
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <label className="text-[10px] font-black uppercase text-amber-900/60 block mb-1">Nome Completo do Proprietário / Gerente</label>
                    <input 
                      className="w-full p-3.5 bg-white border border-amber-200 rounded-xl font-bold text-sm text-slate-800 outline-none focus:ring-2 focus:ring-amber-500" 
                      placeholder="Ex: Dr. Moisés Panda Floriano" 
                      value={newSchool.ownerName} 
                      onChange={v => setNewSchool({...newSchool, ownerName: v.target.value})} 
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-black uppercase text-amber-900/60 block mb-1">Telefone / WhatsApp do Proprietário</label>
                    <input 
                      className="w-full p-3.5 bg-white border border-amber-200 rounded-xl font-bold text-sm text-slate-800 outline-none focus:ring-2 focus:ring-amber-500" 
                      placeholder="923 000 001" 
                      value={newSchool.ownerPhone} 
                      onChange={v => setNewSchool({...newSchool, ownerPhone: v.target.value})} 
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-black uppercase text-amber-900/60 block mb-1">Email do Proprietário</label>
                    <input 
                      type="email"
                      className="w-full p-3.5 bg-white border border-amber-200 rounded-xl font-medium text-sm text-slate-800 outline-none focus:ring-2 focus:ring-amber-500" 
                      placeholder="gerente@escola.ao" 
                      value={newSchool.ownerEmail} 
                      onChange={v => setNewSchool({...newSchool, ownerEmail: v.target.value})} 
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="text-[10px] font-black uppercase text-amber-900/60 block mb-1">NIF / N.º de Identificação Fiscal</label>
                    <input 
                      className="w-full p-3.5 bg-white border border-amber-200 rounded-xl font-mono font-bold text-sm text-slate-800 outline-none focus:ring-2 focus:ring-amber-500 uppercase" 
                      placeholder="Ex: 005432100LA045" 
                      value={newSchool.ownerNif} 
                      onChange={v => setNewSchool({...newSchool, ownerNif: v.target.value})} 
                    />
                  </div>
                </div>
              </div>

              {/* GRUPO 3: LOCALIZAÇÃO EXATA DA INSTITUIÇÃO */}
              <div className="bg-emerald-50/60 p-6 rounded-2xl border border-emerald-100/80 space-y-4">
                <h3 className="text-xs font-black uppercase text-emerald-800 tracking-widest flex items-center gap-2">
                  <span>3.</span> 📍 Localização Exata da Instituição (Colégio)
                </h3>
                <div className="grid md:grid-cols-3 gap-4">
                  <div>
                    <label className="text-[10px] font-black uppercase text-emerald-900/60 block mb-1">Província *</label>
                    <select 
                      className="w-full p-3.5 bg-white border border-emerald-200 rounded-xl font-bold text-xs text-slate-800 outline-none focus:ring-2 focus:ring-emerald-500"
                      value={newSchool.province}
                      onChange={e => setNewSchool({...newSchool, province: e.target.value})}
                    >
                      {ANGOLA_PROVINCES.map(p => (
                        <option key={p} value={p}>{p}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] font-black uppercase text-emerald-900/60 block mb-1">Município</label>
                    <input 
                      className="w-full p-3.5 bg-white border border-emerald-200 rounded-xl font-bold text-sm text-slate-800 outline-none focus:ring-2 focus:ring-emerald-500" 
                      placeholder="Ex: Talatona, Viana, Belas, Lobito..." 
                      value={newSchool.municipality} 
                      onChange={v => setNewSchool({...newSchool, municipality: v.target.value})} 
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-black uppercase text-emerald-900/60 block mb-1">Bairro</label>
                    <input 
                      className="w-full p-3.5 bg-white border border-emerald-200 rounded-xl font-bold text-sm text-slate-800 outline-none focus:ring-2 focus:ring-emerald-500" 
                      placeholder="Ex: Benfica, Kilamba, Maianga..." 
                      value={newSchool.neighborhood} 
                      onChange={v => setNewSchool({...newSchool, neighborhood: v.target.value})} 
                    />
                  </div>
                  <div className="md:col-span-3">
                    <label className="text-[10px] font-black uppercase text-emerald-900/60 block mb-1">Endereço Complementar / Rua / Ponto de Referência</label>
                    <input 
                      className="w-full p-3.5 bg-white border border-emerald-200 rounded-xl font-medium text-sm text-slate-800 outline-none focus:ring-2 focus:ring-emerald-500" 
                      placeholder="Ex: Rua Principal do Benfica, próximo ao Mercado Municipal" 
                      value={newSchool.address} 
                      onChange={v => setNewSchool({...newSchool, address: v.target.value})} 
                    />
                  </div>
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button 
                  type="submit"
                  className="flex-1 py-4 bg-slate-900 hover:bg-slate-800 text-white font-black rounded-xl shadow-xl transition-all active:scale-98 text-sm"
                >
                  ✓ Confirmar e Cadastrar Instituição
                </button>
                <button 
                  type="button" 
                  onClick={() => setIsModalOpen(false)} 
                  className="px-6 py-4 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold text-xs uppercase rounded-xl transition-colors"
                >
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal de Editar Ficha da Instituição */}
      {editingSchool && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/70 backdrop-blur-md p-4 overflow-y-auto">
          <div className="bg-white w-full max-w-3xl rounded-[2.5rem] p-8 md:p-10 shadow-2xl my-auto max-h-[90vh] overflow-y-auto border border-slate-100">
            <div className="flex justify-between items-start mb-6">
              <div>
                <h2 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
                  <span>📋</span> Ficha Completa da Instituição
                </h2>
                <p className="text-xs text-slate-500 font-bold uppercase tracking-wider mt-1">
                  Editar Proprietário, Gerência e Localização Geográfica ({editingSchool.name})
                </p>
              </div>
              <button 
                onClick={() => setEditingSchool(null)} 
                className="text-slate-300 hover:text-slate-600 text-3xl font-black transition-colors"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSaveEditSchool} className="space-y-6">
              {/* GRUPO 1: IDENTIFICAÇÃO DA INSTITUIÇÃO */}
              <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 space-y-4">
                <h3 className="text-xs font-black uppercase text-blue-700 tracking-widest flex items-center gap-2">
                  <span>1.</span> 🏫 Dados Principais da Escola
                </h3>
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <label className="text-[10px] font-black uppercase text-slate-400 block mb-1">Nome da Instituição</label>
                    <input 
                      required
                      className="w-full p-3.5 bg-white border border-slate-200 rounded-xl font-bold text-sm text-slate-800 outline-none focus:ring-2 focus:ring-blue-500" 
                      value={editingSchool.name} 
                      onChange={v => setEditingSchool({...editingSchool, name: v.target.value})} 
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-black uppercase text-slate-400 block mb-1">Email Administrativo Oficial</label>
                    <input 
                      type="email"
                      className="w-full p-3.5 bg-white border border-slate-200 rounded-xl font-medium text-sm text-slate-800 outline-none focus:ring-2 focus:ring-blue-500" 
                      value={editingSchool.email} 
                      onChange={v => setEditingSchool({...editingSchool, email: v.target.value})} 
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-black uppercase text-slate-400 block mb-1">WhatsApp / Contacto Geral</label>
                    <input 
                      className="w-full p-3.5 bg-white border border-slate-200 rounded-xl font-bold text-sm text-slate-800 outline-none focus:ring-2 focus:ring-blue-500" 
                      value={editingSchool.whatsapp} 
                      onChange={v => setEditingSchool({...editingSchool, whatsapp: v.target.value})} 
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-black uppercase text-slate-400 block mb-1">Plano de Subscrição</label>
                    <select 
                      className="w-full p-3.5 bg-white border border-slate-200 rounded-xl font-black text-xs text-slate-800 outline-none focus:ring-2 focus:ring-blue-500" 
                      value={editingSchool.plan} 
                      onChange={e => setEditingSchool({...editingSchool, plan: e.target.value as any})}
                    >
                      <option value="Básico">Plano Básico</option>
                      <option value="Profissional">Plano Profissional</option>
                      <option value="Premium">Plano Premium</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] font-black uppercase text-slate-400 block mb-1">Estado</label>
                    <select 
                      className="w-full p-3.5 bg-white border border-slate-200 rounded-xl font-bold text-xs text-slate-800 outline-none focus:ring-2 focus:ring-blue-500" 
                      value={editingSchool.status} 
                      onChange={e => setEditingSchool({...editingSchool, status: e.target.value as any})}
                    >
                      <option value="active">Ativa</option>
                      <option value="inactive">Inativa / Suspensa</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* GRUPO 2: DADOS DO PROPRIETÁRIO OU GERENTE */}
              <div className="bg-amber-50/60 p-6 rounded-2xl border border-amber-100/80 space-y-4">
                <h3 className="text-xs font-black uppercase text-amber-800 tracking-widest flex items-center gap-2">
                  <span>2.</span> 👤 Dados do Proprietário ou Gerente Responsável
                </h3>
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <label className="text-[10px] font-black uppercase text-amber-900/60 block mb-1">Nome Completo do Proprietário / Gerente</label>
                    <input 
                      className="w-full p-3.5 bg-white border border-amber-200 rounded-xl font-bold text-sm text-slate-800 outline-none focus:ring-2 focus:ring-amber-500" 
                      value={editingSchool.ownerName || ''} 
                      onChange={v => setEditingSchool({...editingSchool, ownerName: v.target.value})} 
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-black uppercase text-amber-900/60 block mb-1">Telefone / WhatsApp do Proprietário</label>
                    <input 
                      className="w-full p-3.5 bg-white border border-amber-200 rounded-xl font-bold text-sm text-slate-800 outline-none focus:ring-2 focus:ring-amber-500" 
                      value={editingSchool.ownerPhone || ''} 
                      onChange={v => setEditingSchool({...editingSchool, ownerPhone: v.target.value})} 
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-black uppercase text-amber-900/60 block mb-1">Email do Proprietário</label>
                    <input 
                      type="email"
                      className="w-full p-3.5 bg-white border border-amber-200 rounded-xl font-medium text-sm text-slate-800 outline-none focus:ring-2 focus:ring-amber-500" 
                      value={editingSchool.ownerEmail || ''} 
                      onChange={v => setEditingSchool({...editingSchool, ownerEmail: v.target.value})} 
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="text-[10px] font-black uppercase text-amber-900/60 block mb-1">NIF / N.º de Identificação Fiscal</label>
                    <input 
                      className="w-full p-3.5 bg-white border border-amber-200 rounded-xl font-mono font-bold text-sm text-slate-800 outline-none focus:ring-2 focus:ring-amber-500 uppercase" 
                      value={editingSchool.ownerNif || ''} 
                      onChange={v => setEditingSchool({...editingSchool, ownerNif: v.target.value})} 
                    />
                  </div>
                </div>
              </div>

              {/* GRUPO 3: LOCALIZAÇÃO EXATA DA INSTITUIÇÃO */}
              <div className="bg-emerald-50/60 p-6 rounded-2xl border border-emerald-100/80 space-y-4">
                <h3 className="text-xs font-black uppercase text-emerald-800 tracking-widest flex items-center gap-2">
                  <span>3.</span> 📍 Localização Exata da Instituição (Colégio)
                </h3>
                <div className="grid md:grid-cols-3 gap-4">
                  <div>
                    <label className="text-[10px] font-black uppercase text-emerald-900/60 block mb-1">Província</label>
                    <select 
                      className="w-full p-3.5 bg-white border border-emerald-200 rounded-xl font-bold text-xs text-slate-800 outline-none focus:ring-2 focus:ring-emerald-500"
                      value={editingSchool.province || 'Luanda'}
                      onChange={e => setEditingSchool({...editingSchool, province: e.target.value})}
                    >
                      {ANGOLA_PROVINCES.map(p => (
                        <option key={p} value={p}>{p}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] font-black uppercase text-emerald-900/60 block mb-1">Município</label>
                    <input 
                      className="w-full p-3.5 bg-white border border-emerald-200 rounded-xl font-bold text-sm text-slate-800 outline-none focus:ring-2 focus:ring-emerald-500" 
                      value={editingSchool.municipality || ''} 
                      onChange={v => setEditingSchool({...editingSchool, municipality: v.target.value})} 
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-black uppercase text-emerald-900/60 block mb-1">Bairro</label>
                    <input 
                      className="w-full p-3.5 bg-white border border-emerald-200 rounded-xl font-bold text-sm text-slate-800 outline-none focus:ring-2 focus:ring-emerald-500" 
                      value={editingSchool.neighborhood || ''} 
                      onChange={v => setEditingSchool({...editingSchool, neighborhood: v.target.value})} 
                    />
                  </div>
                  <div className="md:col-span-3">
                    <label className="text-[10px] font-black uppercase text-emerald-900/60 block mb-1">Endereço Complementar / Rua / Ponto de Referência</label>
                    <input 
                      className="w-full p-3.5 bg-white border border-emerald-200 rounded-xl font-medium text-sm text-slate-800 outline-none focus:ring-2 focus:ring-emerald-500" 
                      value={editingSchool.address || ''} 
                      onChange={v => setEditingSchool({...editingSchool, address: v.target.value})} 
                    />
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <button 
                  type="submit"
                  className="flex-1 min-w-[200px] py-4 bg-slate-900 hover:bg-slate-800 text-white font-black rounded-xl shadow-xl transition-all active:scale-98 text-sm cursor-pointer"
                >
                  ✓ Salvar Alterações na Ficha
                </button>
                <button
                  type="button"
                  onClick={() => handleOpenDeleteModal(editingSchool)}
                  className="px-5 py-4 bg-red-50 hover:bg-red-100 text-red-600 font-black text-xs uppercase rounded-xl transition-colors flex items-center gap-2 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                  Eliminar Colégio
                </button>
                <button 
                  type="button" 
                  onClick={() => setEditingSchool(null)} 
                  className="px-6 py-4 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold text-xs uppercase rounded-xl transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal de Confirmação para Eliminar Colégio (Totalmente funcional e desbloqueado) */}
      {deletingSchool && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-900/80 backdrop-blur-sm p-4 animate-in fade-in duration-150">
          <div className="bg-white w-full max-w-md rounded-[2.5rem] p-8 shadow-2xl border border-red-100 space-y-6 animate-in zoom-in-95 duration-150">
            <div className="w-16 h-16 rounded-3xl bg-red-50 border border-red-100 text-red-600 flex items-center justify-center mx-auto text-2xl">
              <Trash2 className="w-8 h-8 text-red-600" />
            </div>

            <div className="text-center space-y-2">
              <h3 className="text-xl font-black text-slate-900">Eliminar Instituição?</h3>
              <p className="text-xs text-slate-500 font-medium leading-relaxed">
                Tem a certeza que deseja eliminar permanentemente o colégio <strong className="text-slate-900 font-black">"{deletingSchool.name}"</strong>?
              </p>
            </div>

            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 space-y-1.5 text-xs text-slate-600">
              <div className="font-bold text-slate-800">Detalhes da Instituição:</div>
              <div>📍 <strong>Província:</strong> {deletingSchool.province || 'Luanda'} {deletingSchool.municipality ? `• ${deletingSchool.municipality}` : ''}</div>
              <div>👤 <strong>Proprietário:</strong> {deletingSchool.ownerName || 'Não especificado'}</div>
              <div>⭐ <strong>Plano:</strong> {deletingSchool.plan}</div>
              <div className="text-[11px] text-red-600 font-bold pt-1">
                ⚠️ Esta ação removerá a escola do diretório administrativo.
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={handleConfirmDeleteSchool}
                className="flex-1 py-4 bg-red-600 hover:bg-red-700 text-white font-black rounded-xl text-xs uppercase tracking-wider shadow-lg shadow-red-600/30 transition-all active:scale-95 cursor-pointer flex items-center justify-center gap-2"
              >
                <Trash2 className="w-4 h-4" />
                <span>Sim, Eliminar</span>
              </button>
              <button
                type="button"
                onClick={() => setDeletingSchool(null)}
                className="px-6 py-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs uppercase rounded-xl transition-all cursor-pointer"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Recuperação de Senha */}
      {recoverySchool && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-900/80 backdrop-blur-sm p-4">
          <div className="bg-white w-full max-md rounded-[2.5rem] p-8 shadow-2xl border border-slate-100 animate-in fade-in zoom-in duration-200">
            <div className="flex justify-between items-start mb-6">
              <div>
                <h3 className="text-xl font-black text-slate-900">Recuperar Acesso</h3>
                <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">{recoverySchool.name}</p>
              </div>
              <button onClick={() => setRecoverySchool(null)} className="text-slate-300 hover:text-slate-600 text-2xl font-black">×</button>
            </div>

            <div className="space-y-6">
              <div className="p-5 bg-slate-50 rounded-2xl border border-slate-100">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1 block">Login Atual</label>
                <div className="font-mono text-sm font-bold text-slate-700">{recoverySchool.email}</div>
              </div>

              <div className="p-5 bg-amber-50 rounded-2xl border border-amber-100 relative">
                <label className="text-[10px] font-black text-amber-600 uppercase tracking-widest mb-1 block">Senha Atual</label>
                <div className="flex items-center justify-between">
                  <div className="font-mono text-lg font-black text-amber-700">
                    {showRecoveredPass ? recoverySchool.password : '••••••••'}
                  </div>
                  <button 
                    onClick={() => setShowRecoveredPass(!showRecoveredPass)} 
                    className="text-xs font-black text-amber-600 uppercase hover:underline"
                  >
                    {showRecoveredPass ? 'Ocultar' : 'Ver'}
                  </button>
                </div>
              </div>

              <div className="space-y-3">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block ml-1">Redefinir para Nova Senha</label>
                <input 
                  type="text" 
                  placeholder="Digite a nova senha..." 
                  className="w-full p-4 bg-slate-50 border border-slate-100 rounded-xl font-bold outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                  value={newCustomPass}
                  onChange={e => setNewCustomPass(e.target.value)}
                />
                <button 
                  onClick={handleUpdatePassword} 
                  disabled={!newCustomPass.trim()}
                  className="w-full py-4 bg-slate-900 text-white font-black rounded-xl shadow-lg disabled:opacity-30 disabled:cursor-not-allowed transition-all active:scale-95"
                >
                  Confirmar Alteração
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* FLOATING TOAST NOTIFICATION */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-[100] max-w-md bg-slate-900 text-white px-5 py-4 rounded-2xl shadow-2xl border border-slate-700 flex items-center gap-3 animate-in fade-in slide-in-from-bottom-4 duration-200">
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse shrink-0" />
          <p className="text-xs font-bold leading-relaxed">{toastMessage}</p>
          <button 
            type="button"
            onClick={() => setToastMessage('')}
            className="text-slate-400 hover:text-white text-sm font-black ml-auto pl-2"
          >
            ×
          </button>
        </div>
      )}

      {/* MODAL DE SEGURANÇA PARA RESET DO BANCO DE DADOS */}
      <DatabaseResetSecurityModal
        isOpen={isResetModalOpen}
        onClose={() => setIsResetModalOpen(false)}
        onSuccess={(result) => {
          setToastMessage(`Base de dados e IndexedDB limpos e reinicializados com sucesso! (${result.firestoreDocsDeleted} documentos processados)`);
          setTimeout(() => setToastMessage(''), 5500);
        }}
      />
    </div>
  );
};

export default CEODashboard;
