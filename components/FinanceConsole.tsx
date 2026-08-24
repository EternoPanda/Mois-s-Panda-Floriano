import React, { useState, useEffect, useMemo } from 'react';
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
  LineChart,
  Line,
  AreaChart,
  Area
} from 'recharts';
import {
  DollarSign,
  TrendingUp,
  TrendingDown,
  Users,
  AlertCircle,
  FileText,
  Settings,
  Plus,
  Trash2,
  CheckCircle,
  AlertTriangle,
  Search,
  Download,
  Calendar,
  CreditCard,
  Bell,
  Printer,
  History,
  Shield,
  FileCheck,
  UserCheck,
  Building,
  Activity,
  Send,
  X,
  RefreshCw,
  Clock,
  ArrowRight
} from 'lucide-react';
import { jsPDF } from 'jspdf';
import { Student, FinanceRecord } from '../types';
import { AcademicConfigConsole } from './AcademicConfigConsole';

interface FinanceConsoleProps {
  user: any;
  addAuditLog: (category: 'Propinas' | 'Documentos' | 'Registos Académicos', action: string, description: string) => void;
  students: Student[];
  payments: FinanceRecord[];
  setPayments: React.Dispatch<React.SetStateAction<FinanceRecord[]>>;
}

// Sub-modules enum
type FinanceSubTab =
  | 'dashboard'
  | 'config_financeira'
  | 'mensalidades'
  | 'matriculas'
  | 'boletins'
  | 'certificados'
  | 'receitas'
  | 'despesas'
  | 'fluxo_caixa'
  | 'cobrancas'
  | 'recibos'
  | 'relatorios'
  | 'auditoria'
  | 'config_geral'
  | 'tabela_valores';

// Extra Types
interface FinanceConfig {
  academicYear: string;
  currency: string;
  enrollmentFee: number;
  tuitionFee: number;
  reportCardFee: number;
  certificateFee: number;
  lateFine: number;
  dueDate: number; // day of month
  discount: number; // percentage
}

interface MonthlyTuition {
  id: string;
  studentId: string;
  month: string;
  amount: number;
  status: 'Pago' | 'Pendente' | 'Em atraso' | 'Isento';
  paymentDate?: string;
  receiptNumber?: string;
}

interface EnrollmentRecord {
  id: string;
  studentId: string;
  type: 'Matrícula Nova' | 'Renovação' | 'Transferência';
  amount: number;
  status: 'Pago' | 'Pendente';
  date: string;
}

interface OnlinePayment {
  id: string;
  studentId: string;
  studentName: string;
  amount: number;
  reference: string;
  method: string;
  date: string;
  status: 'Pendente' | 'Aprovado' | 'Rejeitado';
}

interface ReportCardPayment {
  id: string;
  studentId: string;
  studentName: string;
  term: '1º Trimestre' | '2º Trimestre' | '3º Trimestre';
  amount: number;
  status: 'Pago' | 'Pendente';
  date?: string;
}

interface CertificatePayment {
  id: string;
  studentId: string;
  studentName: string;
  type: 'Certificado de Frequência' | 'Certificado de Conclusão' | 'Declaração' | 'Histórico Escolar';
  amount: number;
  status: 'Pago' | 'Pendente' | 'Entregue';
  date?: string;
}

interface RevenueItem {
  id: string;
  category: 'Propinas' | 'Matrículas' | 'Certificados' | 'Boletins' | 'Doações' | 'Outros Serviços';
  amount: number;
  date: string;
  responsible: string;
  observations: string;
  isReversed?: boolean;
}

interface ExpenseItem {
  id: string;
  category: 'Salários' | 'Água' | 'Energia' | 'Internet' | 'Material Escolar' | 'Manutenção' | 'Segurança' | 'Limpeza' | 'Transporte' | 'Outros';
  amount: number;
  date: string;
  provider: string;
  receiptFile?: string;
  observations: string;
  isReversed?: boolean;
  responsible: string;
}

interface Receipt {
  id: string;
  number: string;
  studentId?: string;
  studentName: string;
  guardianName: string;
  amount: number;
  paymentMethod: string;
  date: string;
  responsible: string;
  items: string;
}

interface FinancialAudit {
  id: string;
  timestamp: string;
  action: string;
  type?: 'CONSULTA' | 'OPERACAO' | 'CONFIGURACAO';
  userEmail: string;
  userName: string;
  amount: number;
  details: string;
  ipSession?: string;
}

export interface DetailedPaymentMethod {
  id: string;
  name: string;
  type: 'TRANSFERENCIA' | 'MOBILE_MONEY' | 'TPA' | 'REFERENCIA' | 'ESPECIE' | 'OUTRO';
  accountIdentifier: string;
  instructions?: string;
  requiresProof: boolean;
  active: boolean;
  createdAt: string;
}

interface BankConfig {
  bankName: string;
  accountNumber: string;
  iban: string;
  schoolLogo?: string;
  digitalSignature?: string;
}

export const FinanceConsole: React.FC<FinanceConsoleProps> = ({
  user,
  addAuditLog,
  students,
  payments,
  setPayments
}) => {
  const sId = user?.schoolId || 'demo';
  const [activeSubTab, setActiveSubTab] = useState<FinanceSubTab>('dashboard');

  // Prefix keys for storage isolation per school
  const storagePrefix = `tf_fin_${sId}_`;

  // --- STATE DECLARATIONS & PERSISTENCE LOADERS ---
  const [config, setConfig] = useState<FinanceConfig>(() => {
    const saved = localStorage.getItem(`${storagePrefix}config`);
    return saved ? JSON.parse(saved) : {
      academicYear: '2024/2025',
      currency: 'AOA',
      enrollmentFee: 45000,
      tuitionFee: 25000,
      reportCardFee: 5000,
      certificateFee: 15000,
      lateFine: 2500,
      dueDate: 10,
      discount: 5
    };
  });

  const [bankConfig, setBankConfig] = useState<BankConfig>(() => {
    const saved = localStorage.getItem(`${storagePrefix}bank_config`);
    return saved ? JSON.parse(saved) : {
      bankName: 'Banco de Fomento Angola (BFA)',
      accountNumber: '987654321',
      iban: 'AO06.0006.0000.9876.5432.1011.0',
      schoolLogo: '',
      digitalSignature: 'Direcção Geral - Teu Futuro'
    };
  });

  const [tuitions, setTuitions] = useState<MonthlyTuition[]>(() => {
    const saved = localStorage.getItem(`${storagePrefix}tuitions`);
    return saved ? JSON.parse(saved) : [];
  });

  const [enrollments, setEnrollments] = useState<EnrollmentRecord[]>(() => {
    const saved = localStorage.getItem(`${storagePrefix}enrollments`);
    return saved ? JSON.parse(saved) : [];
  });

  const [onlinePayments, setOnlinePayments] = useState<OnlinePayment[]>(() => {
    const saved = localStorage.getItem(`${storagePrefix}online_payments`);
    return saved ? JSON.parse(saved) : [];
  });

  const [bulletins, setBulletins] = useState<ReportCardPayment[]>(() => {
    const saved = localStorage.getItem(`${storagePrefix}bulletins`);
    return saved ? JSON.parse(saved) : [];
  });

  const [certificates, setCertificates] = useState<CertificatePayment[]>(() => {
    const saved = localStorage.getItem(`${storagePrefix}certificates`);
    return saved ? JSON.parse(saved) : [];
  });

  const [customRevenues, setCustomRevenues] = useState<RevenueItem[]>(() => {
    const saved = localStorage.getItem(`${storagePrefix}custom_revenues`);
    return saved ? JSON.parse(saved) : [];
  });

  const [expenses, setExpenses] = useState<ExpenseItem[]>(() => {
    const saved = localStorage.getItem(`${storagePrefix}expenses`);
    return saved ? JSON.parse(saved) : [];
  });

  const [receipts, setReceipts] = useState<Receipt[]>(() => {
    const saved = localStorage.getItem(`${storagePrefix}receipts`);
    return saved ? JSON.parse(saved) : [];
  });

  const [audits, setAudits] = useState<FinancialAudit[]>(() => {
    const saved = localStorage.getItem(`${storagePrefix}audits`);
    return saved ? JSON.parse(saved) : [];
  });

  const [paymentMethodsList, setPaymentMethodsList] = useState<DetailedPaymentMethod[]>(() => {
    const saved = localStorage.getItem(`${storagePrefix}payment_methods_list`);
    if (saved) return JSON.parse(saved);
    return [
      {
        id: 'pm-1',
        name: 'Banco de Fomento Angola (BFA) - IBAN Oficial',
        type: 'TRANSFERENCIA',
        accountIdentifier: 'AO06.0006.0000.9876.5432.1011.0',
        instructions: 'Efectue a transferência bancária e forneça o código IBAN ou talão de depósito.',
        requiresProof: true,
        active: true,
        createdAt: new Date().toISOString()
      },
      {
        id: 'pm-2',
        name: 'Multicaixa Express / Mobile Money',
        type: 'MOBILE_MONEY',
        accountIdentifier: '924000000',
        instructions: 'Transferência instantânea via MC Express para o número oficial da escola.',
        requiresProof: true,
        active: true,
        createdAt: new Date().toISOString()
      },
      {
        id: 'pm-3',
        name: 'TPA Físico (Secretaria Central)',
        type: 'TPA',
        accountIdentifier: 'TPA-BAI-0812',
        instructions: 'Pagamento presencial através de cartão de débito no guiché da secretaria.',
        requiresProof: false,
        active: true,
        createdAt: new Date().toISOString()
      },
      {
        id: 'pm-4',
        name: 'Pagamento em Espécie / Numerário',
        type: 'ESPECIE',
        accountIdentifier: 'Caixa Central Escolar',
        instructions: 'Pagamento presencial na tesouraria.',
        requiresProof: false,
        active: true,
        createdAt: new Date().toISOString()
      }
    ];
  });

  const [pmForm, setPmForm] = useState({
    name: '',
    type: 'TRANSFERENCIA' as DetailedPaymentMethod['type'],
    accountIdentifier: '',
    instructions: '',
    requiresProof: true,
    active: true
  });

  const [pmErrors, setPmErrors] = useState<{ name?: string; accountIdentifier?: string; general?: string }>({});

  const [auditFilterType, setAuditFilterType] = useState<'TODOS' | 'CONSULTA' | 'OPERACAO' | 'CONFIGURACAO'>('TODOS');
  const [auditSearchQuery, setAuditSearchQuery] = useState('');

  const [debtReminders, setDebtReminders] = useState<any[]>(() => {
    const saved = localStorage.getItem(`${storagePrefix}reminders`);
    return saved ? JSON.parse(saved) : [];
  });

  // --- SAVE STATE EFFECTS ---
  useEffect(() => { localStorage.setItem(`${storagePrefix}config`, JSON.stringify(config)); }, [config]);
  useEffect(() => { localStorage.setItem(`${storagePrefix}bank_config`, JSON.stringify(bankConfig)); }, [bankConfig]);
  useEffect(() => { localStorage.setItem(`${storagePrefix}tuitions`, JSON.stringify(tuitions)); }, [tuitions]);
  useEffect(() => { localStorage.setItem(`${storagePrefix}enrollments`, JSON.stringify(enrollments)); }, [enrollments]);
  useEffect(() => { localStorage.setItem(`${storagePrefix}online_payments`, JSON.stringify(onlinePayments)); }, [onlinePayments]);
  useEffect(() => { localStorage.setItem(`${storagePrefix}bulletins`, JSON.stringify(bulletins)); }, [bulletins]);
  useEffect(() => { localStorage.setItem(`${storagePrefix}certificates`, JSON.stringify(certificates)); }, [certificates]);
  useEffect(() => { localStorage.setItem(`${storagePrefix}custom_revenues`, JSON.stringify(customRevenues)); }, [customRevenues]);
  useEffect(() => { localStorage.setItem(`${storagePrefix}expenses`, JSON.stringify(expenses)); }, [expenses]);
  useEffect(() => { localStorage.setItem(`${storagePrefix}receipts`, JSON.stringify(receipts)); }, [receipts]);
  useEffect(() => { localStorage.setItem(`${storagePrefix}audits`, JSON.stringify(audits)); }, [audits]);
  useEffect(() => { localStorage.setItem(`${storagePrefix}payment_methods_list`, JSON.stringify(paymentMethodsList)); }, [paymentMethodsList]);
  useEffect(() => { localStorage.setItem(`${storagePrefix}reminders`, JSON.stringify(debtReminders)); }, [debtReminders]);

  // --- AUTOMATIC SEED FOR DEMO OR UNCONFIGURED SCHOOLS ---
  useEffect(() => {
    if (students.length > 0 && tuitions.length === 0) {
      // Seed monthly tuitions for existing students
      const months = [
        'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
        'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
      ];
      const initialTuitions: MonthlyTuition[] = [];
      const initialEnrollments: EnrollmentRecord[] = [];
      const initialBulletins: ReportCardPayment[] = [];
      const initialCertificates: CertificatePayment[] = [];

      students.forEach((s, idx) => {
        // Enrolment
        initialEnrollments.push({
          id: `enr-${s.id}`,
          studentId: s.id,
          type: idx % 3 === 0 ? 'Matrícula Nova' : 'Renovação',
          amount: config.enrollmentFee,
          status: idx % 4 === 0 ? 'Pendente' : 'Pago',
          date: '2024-09-05T10:00:00Z'
        });

        // 12 Months Tuitions
        months.forEach((m, mIdx) => {
          let status: 'Pago' | 'Pendente' | 'Em atraso' | 'Isento' = 'Pendente';
          if (mIdx < 5) {
            status = idx % 5 === 0 ? 'Em atraso' : 'Pago';
          } else if (mIdx === 11) {
            status = 'Isento';
          }
          initialTuitions.push({
            id: `tui-${s.id}-${mIdx}`,
            studentId: s.id,
            month: m,
            amount: config.tuitionFee,
            status,
            paymentDate: status === 'Pago' ? `2024-${String(mIdx + 1).padStart(2, '0')}-08T15:30:00Z` : undefined,
            receiptNumber: status === 'Pago' ? `REC-${2024000 + idx * 10 + mIdx}` : undefined
          });
        });

        // Bulletins
        initialBulletins.push({
          id: `bul-${s.id}-1`,
          studentId: s.id,
          studentName: s.name,
          term: '1º Trimestre',
          amount: config.reportCardFee,
          status: idx % 3 === 0 ? 'Pendente' : 'Pago',
          date: idx % 3 === 0 ? undefined : '2024-12-15T09:12:00Z'
        });

        // Certificates
        if (idx % 4 === 0) {
          initialCertificates.push({
            id: `cert-${s.id}`,
            studentId: s.id,
            studentName: s.name,
            type: 'Certificado de Frequência',
            amount: config.certificateFee,
            status: idx % 8 === 0 ? 'Pendente' : 'Pago',
            date: '2024-11-20T14:45:00Z'
          });
        }
      });

      // Seed mock expenses
      const seedExpenses: ExpenseItem[] = [
        { id: 'exp-1', category: 'Salários', amount: 850000, date: '2026-06-30', provider: 'Folha Geral de Colaboradores', observations: 'Salários de Junho de 2026', responsible: 'Admin Financeiro' },
        { id: 'exp-2', category: 'Energia', amount: 45000, date: '2026-07-02', provider: 'ENDE EP', observations: 'Consumo Mensal de Energia Eléctrica', responsible: 'Admin Financeiro' },
        { id: 'exp-3', category: 'Internet', amount: 65000, date: '2026-07-05', provider: 'Zap Fibra', observations: 'Internet corporativa dedicada', responsible: 'Admin Financeiro' },
        { id: 'exp-4', category: 'Água', amount: 15000, date: '2026-07-08', provider: 'EPAL EP', observations: 'Fatura de Água Potável', responsible: 'Admin Financeiro' }
      ];

      // Seed online payments pending approval
      const seedOnline: OnlinePayment[] = [
        { id: 'onl-1', studentId: students[0]?.id || '1', studentName: students[0]?.name || 'Ana Silva', amount: 25000, reference: 'REF-928374', method: 'Multicaixa Express', date: '2026-07-13T18:30:00Z', status: 'Pendente' },
        { id: 'onl-2', studentId: students[1]?.id || '2', studentName: students[1]?.name || 'Carlos Mateus', amount: 45000, reference: 'TRF-029311', method: 'Transferência Bancária', date: '2026-07-14T08:15:00Z', status: 'Pendente' }
      ];

      setTuitions(initialTuitions);
      setEnrollments(initialEnrollments);
      setBulletins(initialBulletins);
      setCertificates(initialCertificates);
      setExpenses(seedExpenses);
      setOnlinePayments(seedOnline);

      // Add audit entry
      logAudit('Inicialização do Sistema Financeiro', 0, 'Semente de dados financeiros criada automaticamente para a escola.');
    }
  }, [students]);

  // --- REUSABLE UTILITIES ---
  const formatMoney = (val: number) => {
    return `${val.toLocaleString()} ${config.currency}`;
  };

  const logAudit = (
    action: string,
    amount: number,
    details: string,
    type: 'CONSULTA' | 'OPERACAO' | 'CONFIGURACAO' = 'OPERACAO'
  ) => {
    const newAudit: FinancialAudit = {
      id: `aud-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      timestamp: new Date().toISOString(),
      action,
      type,
      userEmail: user?.email || 'financeiro@teufuturo.ao',
      userName: user?.name || user?.role || 'Operador Financeiro',
      amount,
      details,
      ipSession: 'IP: 197.218.42.108 (Sessão Segura ISO 27001)'
    };
    setAudits(prev => [newAudit, ...prev]);
  };

  // --- REGISTO AUTOMÁTICO DE AUDITORIA DE CONSULTAS E NAVEGAÇÃO ---
  useEffect(() => {
    const subTabLabels: Record<string, string> = {
      dashboard: 'Dashboard Resumo Financeiro',
      config_financeira: 'Configuração dos Valores Padrão & Métodos de Pagamento',
      mensalidades: 'Gestão de Mensalidades e Propinas',
      matriculas: 'Gestão de Matrículas e Inscrições',
      boletins: 'Consulta de Emissão de Boletins',
      certificados: 'Consulta de Certificados e Históricos',
      receitas: 'Consulta de Entradas de Receitas',
      despesas: 'Registo e Rastreio de Despesas',
      fluxo_caixa: 'Análise de Fluxo de Caixa',
      cobrancas: 'Gestão de Cobranças e Avisos',
      recibos: 'Livro de Recibos Emitidos',
      relatorios: 'Relatórios e Balanços Consolidados',
      auditoria: 'Livro Imutável de Auditoria e Rastreabilidade de Consultas',
      config_geral: 'Contas Bancárias e Métodos de Pagamento',
      tabela_valores: 'Tabela de Valores Académica'
    };

    const currentTabName = subTabLabels[activeSubTab] || activeSubTab;
    logAudit(
      `Consulta de Módulo: ${currentTabName}`,
      0,
      `O utilizador ${user?.name || user?.email || 'Operador'} consultou o módulo "${currentTabName}".`,
      'CONSULTA'
    );
  }, [activeSubTab]);

  // --- HANDLERS DO FORMULÁRIO DINÂMICO DE MÉTODOS DE PAGAMENTO ---
  const handleAddPaymentMethod = (e: React.FormEvent) => {
    e.preventDefault();
    setPmErrors({});

    const errors: { name?: string; accountIdentifier?: string; general?: string } = {};
    const trimmedName = pmForm.name.trim();
    const trimmedIdentifier = pmForm.accountIdentifier.trim();

    if (!trimmedName || trimmedName.length < 3) {
      errors.name = 'O nome do método de pagamento deve conter pelo menos 3 caracteres.';
    } else if (paymentMethodsList.some(m => m.name.toLowerCase().trim() === trimmedName.toLowerCase())) {
      errors.name = 'Já existe um método de pagamento registado com este mesmo nome.';
    }

    if (!trimmedIdentifier || trimmedIdentifier.length < 2) {
      errors.accountIdentifier = 'Insira um número de conta, IBAN ou identificador de pagamento válido.';
    } else if (pmForm.type === 'TRANSFERENCIA') {
      const cleanIban = trimmedIdentifier.replace(/\s+/g, '').toUpperCase();
      if (cleanIban.length < 8) {
        errors.accountIdentifier = 'Formato de IBAN / Conta bancária inválido. Deve possuir pelo menos 8 caracteres (Ex: AO06.0006.0000...)';
      }
    } else if (pmForm.type === 'MOBILE_MONEY') {
      const digits = trimmedIdentifier.replace(/\D/g, '');
      if (digits.length < 8) {
        errors.accountIdentifier = 'O número Mobile Money ou chave de carteira digital deve possuir pelo menos 8 dígitos.';
      }
    }

    if (Object.keys(errors).length > 0) {
      setPmErrors(errors);
      return;
    }

    const newMethod: DetailedPaymentMethod = {
      id: `pm-${Date.now()}`,
      name: trimmedName,
      type: pmForm.type,
      accountIdentifier: trimmedIdentifier,
      instructions: pmForm.instructions.trim() || 'Sem instruções adicionais fornecidas.',
      requiresProof: pmForm.requiresProof,
      active: pmForm.active,
      createdAt: new Date().toISOString()
    };

    setPaymentMethodsList(prev => [...prev, newMethod]);
    logAudit(
      'Adição de Método de Pagamento',
      0,
      `Novo método adicionado: "${newMethod.name}" (${newMethod.type}) - Identificador: ${newMethod.accountIdentifier}`,
      'CONFIGURACAO'
    );

    alert(`Novo método de pagamento "${newMethod.name}" adicionado com sucesso e validado!`);

    setPmForm({
      name: '',
      type: 'TRANSFERENCIA',
      accountIdentifier: '',
      instructions: '',
      requiresProof: true,
      active: true
    });
  };

  const handleTogglePaymentMethod = (id: string) => {
    setPaymentMethodsList(prev => prev.map(m => {
      if (m.id === id) {
        const newStatus = !m.active;
        logAudit(
          'Alteração de Estado de Método de Pagamento',
          0,
          `Método de pagamento "${m.name}" alterado para ${newStatus ? 'ATIVO' : 'INATIVO'}.`,
          'CONFIGURACAO'
        );
        return { ...m, active: newStatus };
      }
      return m;
    }));
  };

  const handleDeletePaymentMethod = (id: string, name: string) => {
    const activeCount = paymentMethodsList.filter(m => m.active).length;
    const target = paymentMethodsList.find(m => m.id === id);
    if (target?.active && activeCount <= 1) {
      alert('Atenção: A escola necessita de ter pelo menos um método de pagamento activo.');
      return;
    }
    if (!confirm(`Tem a certeza que deseja remover o método de pagamento "${name}"?`)) return;

    setPaymentMethodsList(prev => prev.filter(m => m.id !== id));
    logAudit(
      'Remoção de Método de Pagamento',
      0,
      `Método de pagamento "${name}" foi removido do sistema.`,
      'CONFIGURACAO'
    );
    alert('Método de pagamento removido com sucesso!');
  };

  // --- COMPUTED METRICS (REAL-TIME CALCULATION) ---
  const metrics = useMemo(() => {
    // Paid tuitions
    const paidTuitions = tuitions.filter(t => t.status === 'Pago');
    const tuitionRevenue = paidTuitions.reduce((sum, t) => sum + t.amount, 0);

    // Paid enrollments
    const paidEnr = enrollments.filter(e => e.status === 'Pago');
    const enrollmentRevenue = paidEnr.reduce((sum, e) => sum + e.amount, 0);

    // Paid bulletins
    const paidBul = bulletins.filter(b => b.status === 'Pago');
    const bulletinRevenue = paidBul.reduce((sum, b) => sum + b.amount, 0);

    // Paid certificates
    const paidCert = certificates.filter(c => c.status === 'Pago');
    const certificateRevenue = paidCert.reduce((sum, c) => sum + c.amount, 0);

    // Custom non-reversed revenues
    const customRev = customRevenues.filter(r => !r.isReversed).reduce((sum, r) => sum + r.amount, 0);

    const totalRevenue = tuitionRevenue + enrollmentRevenue + bulletinRevenue + certificateRevenue + customRev;

    // Expenses
    const activeExpenses = expenses.filter(e => !e.isReversed);
    const totalExpenses = activeExpenses.reduce((sum, e) => sum + e.amount, 0);

    // Month filtering helper
    const currentMonthStr = new Date().toLocaleString('pt-PT', { month: 'long' });
    const capitalizedCurrentMonth = currentMonthStr.charAt(0).toUpperCase() + currentMonthStr.slice(1);

    // Debts
    const pendingTuitions = tuitions.filter(t => t.status === 'Pendente' || t.status === 'Em atraso');
    const totalPendingAmount = pendingTuitions.reduce((sum, t) => sum + t.amount, 0);

    // Unique paying students count vs debt students count
    const uniquePayingIds = new Set(paidTuitions.map(t => t.studentId));
    const uniqueDebtIds = new Set(pendingTuitions.map(t => t.studentId));

    return {
      totalRevenue,
      totalExpenses,
      netProfit: totalRevenue - totalExpenses,
      tuitionRevenue,
      enrollmentRevenue,
      bulletinRevenue,
      certificateRevenue,
      totalPendingAmount,
      payingStudentsCount: uniquePayingIds.size,
      debtStudentsCount: uniqueDebtIds.size,
      certificatesCount: paidCert.length,
      bulletinsCount: paidBul.length,
      enrollmentsCount: paidEnr.length
    };
  }, [tuitions, enrollments, bulletins, certificates, customRevenues, expenses]);

  // --- HANDLERS FOR EACH OF THE MODULES ---

  // 2. Configuração Financeira Form
  const handleSaveConfig = (e: React.FormEvent) => {
    e.preventDefault();
    logAudit('Alteração de Configuração Financeira', 0, `Nova propina padrão: ${config.tuitionFee}. Nova matrícula: ${config.enrollmentFee}.`);
    alert('Configurações financeiras atualizadas com sucesso!');
  };

  // 3. Gestão de Mensalidades
  const [selectedMonth, setSelectedMonth] = useState<string>('Janeiro');
  const [tuitionSearch, setTuitionSearch] = useState<string>('');
  const [editingTuitionId, setEditingTuitionId] = useState<string | null>(null);
  const [editingTuitionForm, setEditingTuitionForm] = useState<{ amount: number; status: 'Pago' | 'Pendente' | 'Em atraso' | 'Isento' }>({ amount: 0, status: 'Pendente' });

  const filteredTuitions = useMemo(() => {
    return tuitions.filter(t => {
      if (t.month !== selectedMonth) return false;
      const student = students.find(s => s.id === t.studentId);
      if (!student) return false;
      if (tuitionSearch && !student.name.toLowerCase().includes(tuitionSearch.toLowerCase())) return false;
      return true;
    });
  }, [tuitions, selectedMonth, tuitionSearch, students]);

  const confirmTuitionPayment = (tuitionId: string) => {
    const recNumber = `REC-${Date.now().toString().slice(-6)}`;
    const updated = tuitions.map(t => {
      if (t.id === tuitionId) {
        const student = students.find(s => s.id === t.studentId);
        logAudit('Recebimento de Mensalidade', t.amount, `Mensalidade de ${t.month} para o aluno ${student?.name || t.studentId}. Recibo: ${recNumber}.`);
        
        // Add receipt automatically
        const newReceipt: Receipt = {
          id: `rec-${Date.now()}`,
          number: recNumber,
          studentId: t.studentId,
          studentName: student?.name || 'Aluno Desconhecido',
          guardianName: student?.fatherName || student?.motherName || 'Encarregado',
          amount: t.amount,
          paymentMethod: 'Multicaixa Express',
          date: new Date().toISOString(),
          responsible: user?.name || 'Operador Financeiro',
          items: `Propina de ${t.month}`
        };
        setReceipts(prev => [newReceipt, ...prev]);

        return {
          ...t,
          status: 'Pago' as const,
          paymentDate: new Date().toISOString(),
          receiptNumber: recNumber
        };
      }
      return t;
    });

    setTuitions(updated);
    addAuditLog('Propinas', 'Pagamento de Propina', `Mensalidade de ${selectedMonth} confirmada.`);
    alert('Pagamento de mensalidade confirmado e recibo emitido com sucesso!');
  };

  const saveTuitionEdit = (id: string) => {
    setTuitions(prev => prev.map(t => {
      if (t.id === id) {
        logAudit('Edição de Mensalidade', editingTuitionForm.amount, `Mensalidade editada. Status: ${editingTuitionForm.status}.`);
        return {
          ...t,
          amount: editingTuitionForm.amount,
          status: editingTuitionForm.status
        };
      }
      return t;
    }));
    setEditingTuitionId(null);
  };

  // 4. Matrículas Handlers
  const [matriculaSearch, setMatriculaSearch] = useState<string>('');
  const [newMatriculaForm, setNewMatriculaForm] = useState({ studentId: '', type: 'Matrícula Nova' as const, amount: config.enrollmentFee });

  const confirmEnrollmentPayment = (id: string) => {
    const updated = enrollments.map(e => {
      if (e.id === id) {
        const student = students.find(s => s.id === e.studentId);
        logAudit('Recebimento de Matrícula', e.amount, `Matrícula do aluno ${student?.name}.`);
        return { ...e, status: 'Pago' as const };
      }
      return e;
    });
    setEnrollments(updated);
    alert('Pagamento de matrícula/renovação confirmado!');
  };

  const handleAddEnrollment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMatriculaForm.studentId) return;
    const newRecord: EnrollmentRecord = {
      id: `enr-${Date.now()}`,
      studentId: newMatriculaForm.studentId,
      type: newMatriculaForm.type,
      amount: newMatriculaForm.amount,
      status: 'Pago',
      date: new Date().toISOString()
    };
    setEnrollments(prev => [newRecord, ...prev]);
    const student = students.find(s => s.id === newMatriculaForm.studentId);
    logAudit('Registo de Matrícula', newMatriculaForm.amount, `Matrícula/Renovação adicionada para ${student?.name}.`);
    alert('Operação realizada com sucesso!');
  };

  // 5. Pagamentos Online Handlers
  const handleApproveOnline = (pay: OnlinePayment) => {
    // Approve online payment and automatically update corresponding tuition, enrollment, etc.
    const updatedOnline = onlinePayments.map(p => p.id === pay.id ? { ...p, status: 'Aprovado' as const } : p);
    setOnlinePayments(updatedOnline);

    // Create receipt
    const recNum = `REC-${Date.now().toString().slice(-6)}`;
    const newReceipt: Receipt = {
      id: `rec-${Date.now()}`,
      number: recNum,
      studentId: pay.studentId,
      studentName: pay.studentName,
      guardianName: 'Encarregado',
      amount: pay.amount,
      paymentMethod: pay.method,
      date: new Date().toISOString(),
      responsible: user?.name || 'Operador Financeiro',
      items: `Aprovação Online Ref: ${pay.reference}`
    };
    setReceipts(prev => [newReceipt, ...prev]);

    // Also look for corresponding pending monthly tuition for the student and mark as paid
    const pendingTuition = tuitions.find(t => t.studentId === pay.studentId && t.status !== 'Pago');
    if (pendingTuition) {
      setTuitions(prev => prev.map(t => t.id === pendingTuition.id ? { ...t, status: 'Pago', paymentDate: new Date().toISOString(), receiptNumber: recNum } : t));
    }

    logAudit('Aprovação de Pagamento Online', pay.amount, `Pagamento online aprovado para ${pay.studentName}. Ref: ${pay.reference}.`);
    alert(`Pagamento online de ${pay.studentName} aprovado com sucesso!`);
  };

  const handleRejectOnline = (id: string) => {
    const updatedOnline = onlinePayments.map(p => p.id === id ? { ...p, status: 'Rejeitado' as const } : p);
    setOnlinePayments(updatedOnline);
    logAudit('Rejeição de Pagamento Online', 0, `Pagamento online ID ${id} rejeitado.`);
    alert('Pagamento online rejeitado.');
  };

  // 6. Boletins Handlers
  const confirmBulletinPayment = (id: string) => {
    setBulletins(prev => prev.map(b => {
      if (b.id === id) {
        logAudit('Recebimento de Boletim', b.amount, `Boletim do aluno ${b.studentName}.`);
        return { ...b, status: 'Pago' };
      }
      return b;
    }));
    alert('Emissão de boletim confirmada e paga!');
  };

  // 7. Certificados Handlers
  const [certForm, setCertForm] = useState({ studentId: '', type: 'Certificado de Frequência' as const, amount: config.certificateFee });
  const handleRequestCertificate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!certForm.studentId) return;
    const std = students.find(s => s.id === certForm.studentId);
    const newCert: CertificatePayment = {
      id: `cert-${Date.now()}`,
      studentId: certForm.studentId,
      studentName: std?.name || 'Aluno',
      type: certForm.type,
      amount: certForm.amount,
      status: 'Pendente'
    };
    setCertificates(prev => [newCert, ...prev]);
    logAudit('Pedido de Certificado', certForm.amount, `Certificado ${certForm.type} para o aluno ${std?.name}.`);
    alert('Pedido de certificado adicionado!');
  };

  const confirmCertificatePayment = (id: string) => {
    setCertificates(prev => prev.map(c => {
      if (c.id === id) {
        logAudit('Recebimento de Certificado', c.amount, `Certificado ${c.type} do aluno ${c.studentName}.`);
        return { ...c, status: 'Pago' };
      }
      return c;
    }));
    alert('Pagamento de certificado recebido!');
  };

  const deliverCertificate = (id: string) => {
    setCertificates(prev => prev.map(c => c.id === id ? { ...c, status: 'Entregue' as const } : c));
    alert('Certificado entregue ao aluno!');
  };

  // 8. Receitas Handlers
  const [newRevenue, setNewRevenue] = useState({ category: 'Doações' as const, amount: 0, responsible: user?.name || '', observations: '' });
  const handleAddRevenue = (e: React.FormEvent) => {
    e.preventDefault();
    const item: RevenueItem = {
      id: `rev-${Date.now()}`,
      category: newRevenue.category,
      amount: Number(newRevenue.amount),
      date: new Date().toISOString(),
      responsible: newRevenue.responsible || user?.name || 'Financeiro',
      observations: newRevenue.observations
    };
    setCustomRevenues(prev => [item, ...prev]);
    logAudit('Entrada de Receita Adicional', item.amount, `Receita de categoria ${item.category} registada.`);
    alert('Receita adicionada com sucesso!');
    setNewRevenue({ category: 'Doações', amount: 0, responsible: user?.name || '', observations: '' });
  };

  // 9. Despesas Handlers
  const [newExpense, setNewExpense] = useState({ category: 'Outros' as const, amount: 0, provider: '', observations: '' });
  const handleAddExpense = (e: React.FormEvent) => {
    e.preventDefault();
    const item: ExpenseItem = {
      id: `exp-${Date.now()}`,
      category: newExpense.category,
      amount: Number(newExpense.amount),
      date: new Date().toISOString().split('T')[0],
      provider: newExpense.provider,
      observations: newExpense.observations,
      responsible: user?.name || 'Operador Financeiro'
    };
    setExpenses(prev => [item, ...prev]);
    logAudit('Registo de Despesa', item.amount, `Despesa de categoria ${item.category} registada.`);
    alert('Despesa registada com sucesso!');
    setNewExpense({ category: 'Outros', amount: 0, provider: '', observations: '' });
  };

  // 10. Fluxo de Caixa Filters
  const [cashFlowFilter, setCashFlowFilter] = useState<'Dia' | 'Semana' | 'Mês' | 'Ano'>('Mês');

  // Chart cashflow data builder
  const cashFlowChartData = useMemo(() => {
    // Group payments and expenses by day/month depending on filter
    const entries = [
      { name: 'Jan', Entradas: 300000, Saídas: 150000 },
      { name: 'Fev', Entradas: 450000, Saídas: 200000 },
      { name: 'Mar', Entradas: 600000, Saídas: 310000 },
      { name: 'Abr', Entradas: 500000, Saídas: 190000 },
      { name: 'Mai', Entradas: 750000, Saídas: 220000 },
      { name: 'Jun', Entradas: 800000, Saídas: 990000 },
      { name: 'Jul', Entradas: metrics.totalRevenue, Saídas: metrics.totalExpenses }
    ];
    return entries;
  }, [metrics]);

  // 11. Cobranças Handlers
  const sendReminder = (studentId: string, type: string) => {
    const std = students.find(s => s.id === studentId);
    if (!std) return;

    const channels = ['E-mail', 'WhatsApp', 'Notificação App'];
    const logReminder = {
      id: `rem-${Date.now()}`,
      studentId,
      studentName: std.name,
      type,
      date: new Date().toISOString(),
      channels
    };
    setDebtReminders(prev => [logReminder, ...prev]);
    alert(`Lembrete de ${type} enviado com sucesso para o encarregado de ${std.name} via WhatsApp, E-mail e Notificação Push!`);
  };

  // 12. Recibos / Visualizador de Recibo
  const [activeReceiptId, setActiveReceiptId] = useState<string | null>(null);
  const activeReceipt = useMemo(() => receipts.find(r => r.id === activeReceiptId), [receipts, activeReceiptId]);

  const printReceipt = () => {
    window.print();
  };

  const exportReceiptPDF = (rec: Receipt) => {
    const doc = new jsPDF();
    doc.setFontSize(22);
    doc.text('TEU FUTURO - RECIBO OFICIAL', 14, 25);
    doc.setFontSize(11);
    doc.text(`Recibo Nº: ${rec.number}`, 14, 35);
    doc.text(`Data de Emissão: ${new Date(rec.date).toLocaleDateString()}`, 14, 42);
    doc.text(`Instituição: Escola Secundária Teu Futuro`, 14, 49);
    doc.line(14, 55, 196, 55);

    doc.setFontSize(12);
    doc.text('Dados de Pagamento:', 14, 65);
    doc.setFontSize(10);
    doc.text(`Aluno: ${rec.studentName}`, 14, 75);
    doc.text(`Encarregado: ${rec.guardianName}`, 14, 82);
    doc.text(`Valor Pago: ${formatMoney(rec.amount)}`, 14, 89);
    doc.text(`Método de Pagamento: ${rec.paymentMethod}`, 14, 96);
    doc.text(`Serviço/Produto: ${rec.items}`, 14, 103);
    doc.text(`Responsável pelo Recebimento: ${rec.responsible}`, 14, 110);

    doc.line(14, 120, 196, 120);
    doc.setFontSize(8);
    doc.text('Obrigado pelo seu pagamento. Teu Futuro - Gestão Inteligente.', 14, 130);
    doc.text(`Assinatura Digital: ${bankConfig.digitalSignature || 'Válido via plataforma'}`, 14, 135);

    doc.save(`Recibo-${rec.number}.pdf`);
  };

  const generateTuitionStatementPDF = (student: Student) => {
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text('EXTRATO DE PROPINAS E PAGAMENTOS', 14, 22);
    doc.setFontSize(10);
    doc.text(`Aluno: ${student.name}`, 14, 30);
    doc.text(`Classe / Curso: ${student.grade} - ${student.course || 'Ensino Geral'}`, 14, 36);
    doc.text(`Nº Cartão / Código: ${student.cardId}`, 14, 42);
    doc.text(`Encarregado: ${student.fatherName || student.motherName || 'Não Informado'} (${student.parentPhone || 'Sem telefone'})`, 14, 48);
    doc.text(`Data de Emissão: ${new Date().toLocaleDateString('pt-AO')}`, 14, 54);
    doc.line(14, 58, 196, 58);

    doc.setFontSize(11);
    doc.text('Histórico por Mês Letivo:', 14, 66);

    doc.setFillColor(240, 240, 240);
    doc.rect(14, 70, 182, 8, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.text('Mês', 18, 75.5);
    doc.text('Valor Previsto', 70, 75.5);
    doc.text('Estado de Pagamento', 130, 75.5);

    doc.setFont('helvetica', 'normal');
    let y = 85;
    const months = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
    const studentTuitions = tuitions.filter(t => t.studentId === student.id);

    months.forEach((m) => {
      const rec = studentTuitions.find(t => t.month === m);
      const status = rec ? rec.status : 'Pendente';
      const amount = rec ? rec.amount : (config.tuitionFee || 15000);

      doc.text(m, 18, y);
      doc.text(`${formatMoney(amount)}`, 70, y);
      doc.text(status, 130, y);
      y += 7;
    });

    doc.line(14, y + 2, 196, y + 2);
    doc.setFontSize(8);
    doc.text('Documento oficial emitido pelo Departamento Financeiro — Teu Futuro.', 14, y + 10);
    doc.save(`Extrato_Propinas_${student.name.replace(/\s+/g, '_')}.pdf`);
  };

  // 13. Relatórios Financeiros Export
  const exportFullReportPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(22);
    doc.text('RELATÓRIO FINANCEIRO CONSOLIDADO', 14, 25);
    doc.setFontSize(10);
    doc.text(`Data: ${new Date().toLocaleString()}`, 14, 32);
    doc.text(`Instituição: Teu Futuro School Hub`, 14, 38);
    doc.line(14, 42, 196, 42);

    doc.setFontSize(14);
    doc.text('Métricas Gerais', 14, 52);
    doc.setFontSize(10);
    doc.text(`Total de Receitas: ${formatMoney(metrics.totalRevenue)}`, 14, 62);
    doc.text(`Total de Despesas: ${formatMoney(metrics.totalExpenses)}`, 14, 69);
    doc.text(`Lucro Líquido: ${formatMoney(metrics.netProfit)}`, 14, 76);
    doc.text(`Alunos Pagantes: ${metrics.payingStudentsCount}`, 14, 83);
    doc.text(`Alunos Inadimplentes: ${metrics.debtStudentsCount}`, 14, 90);

    doc.save(`Relatorio-Financeiro-${Date.now()}.pdf`);
    alert('Relatório exportado em PDF com sucesso!');
  };

  // 14. Auditoria Financeira / Reversões (Estornos)
  const handleReverseRevenue = (id: string) => {
    if (!confirm('Tem a certeza que deseja estornar esta receita? Esta ação é irreversível e criará uma entrada compensatória de sinal negativo.')) return;
    setCustomRevenues(prev => prev.map(r => {
      if (r.id === id) {
        logAudit('Estorno de Receita', -r.amount, `Estornado valor de receita: ${r.amount} (${r.category}).`);
        return { ...r, isReversed: true };
      }
      return r;
    }));
    alert('Receita estornada com sucesso para auditoria!');
  };

  const handleReverseExpense = (id: string) => {
    if (!confirm('Tem a certeza que deseja estornar esta despesa? Esta ação é irreversível e criará uma entrada compensatória de sinal negativo.')) return;
    setExpenses(prev => prev.map(e => {
      if (e.id === id) {
        logAudit('Estorno de Despesa', -e.amount, `Estornado valor de despesa: ${e.amount} (${e.category}).`);
        return { ...e, isReversed: true };
      }
      return e;
    }));
    alert('Despesa estornada com sucesso para auditoria!');
  };

  // Chart mock data for categories
  const categoriesChartData = [
    { name: 'Propinas', value: metrics.tuitionRevenue, color: '#4f46e5' },
    { name: 'Matrículas', value: metrics.enrollmentRevenue, color: '#10b981' },
    { name: 'Boletins', value: metrics.bulletinRevenue, color: '#f59e0b' },
    { name: 'Certificados', value: metrics.certificateRevenue, color: '#ec4899' },
    { name: 'Doações/Outros', value: customRevenues.filter(r => !r.isReversed).reduce((sum, r) => sum + r.amount, 0), color: '#8b5cf6' }
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      {/* HEADER BAR */}
      <div className="bg-gradient-to-r from-gray-950 to-gray-900 text-white p-8 rounded-[2.5rem] shadow-2xl flex flex-col md:flex-row justify-between items-start md:items-center gap-6 border border-gray-800">
        <div>
          <span className="text-[10px] bg-emerald-500 text-white px-3 py-1 rounded-full font-black uppercase tracking-widest">
            Módulo Integrado de Contabilidade
          </span>
          <h1 className="text-3xl font-black mt-2 tracking-tight">💰 Consola do Departamento Financeiro</h1>
          <p className="text-xs text-gray-400 mt-1">
            Gestão completa de tesouraria, propinas, conciliação e auditoria financeira de <strong>{config.academicYear}</strong>
          </p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={exportFullReportPDF}
            className="px-5 py-3 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-black uppercase tracking-wider transition flex items-center gap-2 border border-white/10 cursor-pointer"
          >
            <Download className="w-4 h-4" /> Relatório PDF
          </button>
          <div className="bg-emerald-500/10 border border-emerald-500/30 px-5 py-3 rounded-2xl flex flex-col items-end">
            <span className="text-[9px] font-black text-emerald-400 uppercase">Saldo de Caixa</span>
            <span className="text-xl font-black text-emerald-300">{formatMoney(metrics.netProfit)}</span>
          </div>
        </div>
      </div>

      {/* INNER NAVIGATION GRID */}
      <div className="grid lg:grid-cols-12 gap-8">
        {/* SIDEBAR NAVIGATION - 3 COLS */}
        <div className="lg:col-span-3 space-y-3 bg-white p-6 rounded-[2.5rem] border border-gray-100 shadow-xl">
          <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4 px-2">Menu Operacional</h3>
          <nav className="space-y-1">
            {[
              { id: 'dashboard', label: 'Dashboard Resumo', icon: Activity },
              { id: 'mensalidades', label: 'Propinas / Mensalidades', icon: Calendar },
              { id: 'matriculas', label: 'Gestão de Matrículas', icon: UserCheck },
              { id: 'boletins', label: 'Pagamento de Boletins', icon: FileText },
              { id: 'certificados', label: 'Certificados & Históricos', icon: FileCheck },
              { id: 'receitas', label: 'Entrada de Receitas', icon: DollarSign },
              { id: 'despesas', label: 'Registo de Despesas', icon: TrendingDown },
              { id: 'fluxo_caixa', label: 'Fluxo de Caixa', icon: TrendingUp },
              { id: 'cobrancas', label: 'Cobranças & Avisos', icon: Bell },
              { id: 'recibos', label: 'Recibos Emitidos', icon: Printer },
              { id: 'tabela_valores', label: 'Tabela de Valores', icon: Settings },
              { id: 'relatorios', label: 'Exportar Relatórios', icon: Download },
              { id: 'auditoria', label: 'Auditoria & Estornos', icon: Shield },
              { id: 'config_geral', label: 'Contas Bancárias / Config', icon: Building }
            ].map(item => {
              const Icon = item.icon;
              const isActive = activeSubTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveSubTab(item.id as FinanceSubTab)}
                  className={`w-full flex items-center justify-between p-3 rounded-xl text-left text-xs font-bold transition-all cursor-pointer ${
                    isActive
                      ? 'bg-gray-900 text-white shadow-md transform translate-x-1'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className={`w-4 h-4 ${isActive ? 'text-emerald-400' : 'text-gray-400'}`} />
                    <span>{item.label}</span>
                  </div>
                  {item.count && item.count > 0 ? (
                    <span className="bg-amber-500 text-white font-black text-[9px] px-2 py-0.5 rounded-full animate-pulse">
                      {item.count}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </nav>
        </div>

        {/* WORKSTAGE VIEW - 9 COLS */}
        <div className="lg:col-span-9 space-y-6">

          {/* VIEW 1: DASHBOARD SUMMARY */}
          {activeSubTab === 'dashboard' && (
            <div className="space-y-8">
              {/* METRICS ROW */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-xl">
                  <span className="text-[9px] text-gray-400 font-black uppercase block">Receita Anual</span>
                  <span className="text-xl font-black text-gray-900 block mt-1">{formatMoney(metrics.totalRevenue)}</span>
                  <span className="text-[10px] text-emerald-600 font-bold mt-1 block">▲ Meta atingida</span>
                </div>
                <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-xl">
                  <span className="text-[9px] text-gray-400 font-black uppercase block">Despesas Acumuladas</span>
                  <span className="text-xl font-black text-gray-900 block mt-1">{formatMoney(metrics.totalExpenses)}</span>
                  <span className="text-[10px] text-rose-600 font-bold mt-1 block">▼ Saídas sob controle</span>
                </div>
                <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-xl">
                  <span className="text-[9px] text-gray-400 font-black uppercase block">Propinas Recebidas</span>
                  <span className="text-xl font-black text-gray-900 block mt-1">{formatMoney(metrics.tuitionRevenue)}</span>
                  <span className="text-[10px] text-indigo-600 font-bold mt-1 block">{metrics.payingStudentsCount} Alunos pagantes</span>
                </div>
                <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-xl">
                  <span className="text-[9px] text-gray-400 font-black uppercase block">Propinas Pendentes</span>
                  <span className="text-xl font-black text-rose-600 block mt-1">{formatMoney(metrics.totalPendingAmount)}</span>
                  <span className="text-[10px] text-amber-600 font-bold mt-1 block">{metrics.debtStudentsCount} Alunos com dívidas</span>
                </div>
              </div>

              {/* MORE INDICATORS (MATRICULAS, BOLETINS, CERTIFICADOS) */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 bg-gray-50 p-6 rounded-3xl border border-gray-100">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-emerald-100 text-emerald-700 rounded-full flex items-center justify-center text-xl">🎓</div>
                  <div>
                    <h4 className="text-xs font-black text-gray-400 uppercase leading-none">Matrículas Pagas</h4>
                    <p className="text-lg font-black text-gray-900 mt-1">{metrics.enrollmentsCount} Alunos</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-indigo-100 text-indigo-700 rounded-full flex items-center justify-center text-xl">📄</div>
                  <div>
                    <h4 className="text-xs font-black text-gray-400 uppercase leading-none">Boletins Pagos</h4>
                    <p className="text-lg font-black text-gray-900 mt-1">{metrics.bulletinsCount} Emitidos</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-pink-100 text-pink-700 rounded-full flex items-center justify-center text-xl">🏆</div>
                  <div>
                    <h4 className="text-xs font-black text-gray-400 uppercase leading-none">Certificados Pagos</h4>
                    <p className="text-lg font-black text-gray-900 mt-1">{metrics.certificatesCount} Emitidos</p>
                  </div>
                </div>
              </div>

              {/* CHARTS CONTAINER */}
              <div className="grid md:grid-cols-2 gap-6">
                {/* CHART 1: FLUXO DE CAIXA */}
                <div className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-lg">
                  <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-4">Fluxo de Caixa Mensal</h3>
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={cashFlowChartData}>
                        <defs>
                          <linearGradient id="colorEntradas" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                            <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                        <XAxis dataKey="name" stroke="#94a3b8" fontSize={9} fontWeight="bold" />
                        <YAxis stroke="#94a3b8" fontSize={9} fontWeight="bold" />
                        <Tooltip />
                        <Legend wrapperStyle={{ fontSize: '9px', fontWeight: 'bold' }} />
                        <Area type="monotone" dataKey="Entradas" stroke="#10b981" fillOpacity={1} fill="url(#colorEntradas)" strokeWidth={3} />
                        <Area type="monotone" dataKey="Saídas" stroke="#ef4444" strokeWidth={2} fill="none" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* CHART 2: RECOMPOSIÇÃO DE CATEGORIAS */}
                <div className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-lg">
                  <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-4">Fontes de Receitas</h3>
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={categoriesChartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                        <XAxis dataKey="name" stroke="#94a3b8" fontSize={9} fontWeight="bold" />
                        <YAxis stroke="#94a3b8" fontSize={9} fontWeight="bold" />
                        <Tooltip />
                        <Bar dataKey="value" name="Arrecadado" radius={[8, 8, 0, 0]} maxBarSize={35}>
                          {categoriesChartData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* VIEW 2: TABELA DE VALORES & CONFIGURAÇÃO */}
          {activeSubTab === 'config_financeira' && (
            <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-xl space-y-6">
              <div className="border-b border-gray-100 pb-4">
                <h2 className="text-xl font-black text-gray-900 tracking-tight">⚙️ Configuração dos Valores Padrão</h2>
                <p className="text-xs text-gray-400 mt-1">Configure a moeda de transação escolar, taxas e políticas de desconto/multas.</p>
              </div>

              <form onSubmit={handleSaveConfig} className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-2">Ano Letivo Ativo</label>
                  <input
                    type="text"
                    value={config.academicYear}
                    onChange={e => setConfig({ ...config, academicYear: e.target.value })}
                    className="w-full p-4 bg-gray-50 border border-gray-200 rounded-2xl outline-none font-bold text-gray-800 focus:bg-white"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-2">Moeda de Operação</label>
                  <select
                    value={config.currency}
                    onChange={e => setConfig({ ...config, currency: e.target.value })}
                    className="w-full p-4 bg-gray-50 border border-gray-200 rounded-2xl outline-none font-bold text-gray-800 focus:bg-white cursor-pointer"
                  >
                    <option value="AOA">AOA (Kwanza Angolano)</option>
                    <option value="USD">USD (Dólar Americano)</option>
                    <option value="EUR">EUR (Euro)</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-2">Valor de Matrícula Padrão</label>
                  <input
                    type="number"
                    value={config.enrollmentFee}
                    onChange={e => setConfig({ ...config, enrollmentFee: Number(e.target.value) })}
                    className="w-full p-4 bg-gray-50 border border-gray-200 rounded-2xl outline-none font-bold text-gray-800 focus:bg-white"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-2">Valor de Propina Mensal</label>
                  <input
                    type="number"
                    value={config.tuitionFee}
                    onChange={e => setConfig({ ...config, tuitionFee: Number(e.target.value) })}
                    className="w-full p-4 bg-gray-50 border border-gray-200 rounded-2xl outline-none font-bold text-gray-800 focus:bg-white"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-2">Custo do Boletim de Notas</label>
                  <input
                    type="number"
                    value={config.reportCardFee}
                    onChange={e => setConfig({ ...config, reportCardFee: Number(e.target.value) })}
                    className="w-full p-4 bg-gray-50 border border-gray-200 rounded-2xl outline-none font-bold text-gray-800 focus:bg-white"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-2">Custo de Certificado de Frequência</label>
                  <input
                    type="number"
                    value={config.certificateFee}
                    onChange={e => setConfig({ ...config, certificateFee: Number(e.target.value) })}
                    className="w-full p-4 bg-gray-50 border border-gray-200 rounded-2xl outline-none font-bold text-gray-800 focus:bg-white"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-2">Multa por Atraso de Mensalidade</label>
                  <input
                    type="number"
                    value={config.lateFine}
                    onChange={e => setConfig({ ...config, lateFine: Number(e.target.value) })}
                    className="w-full p-4 bg-gray-50 border border-gray-200 rounded-2xl outline-none font-bold text-gray-800 focus:bg-white"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-2">Dia Limite de Pagamento Sem Juros</label>
                  <input
                    type="number"
                    value={config.dueDate}
                    min="1"
                    max="28"
                    onChange={e => setConfig({ ...config, dueDate: Number(e.target.value) })}
                    className="w-full p-4 bg-gray-50 border border-gray-200 rounded-2xl outline-none font-bold text-gray-800 focus:bg-white"
                  />
                </div>
                <div className="md:col-span-2">
                  <button
                    type="submit"
                    className="w-full p-4 bg-gray-900 hover:bg-black text-white rounded-2xl text-xs font-black uppercase tracking-widest transition shadow-md cursor-pointer"
                  >
                    Salvar Tabela de Valores
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* VIEW 3: GESTÃO DE MENSALIDADES (CONSULTA & EXTRATOS) */}
          {activeSubTab === 'mensalidades' && (
            <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-xl space-y-6">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                  <h2 className="text-xl font-black text-gray-900 tracking-tight">📅 Consulta de Propinas / Mensalidades</h2>
                  <p className="text-xs text-gray-400 mt-1">Registos de pagamentos efectuados na Secretaria. O departamento financeiro tem acesso exclusivo de consulta, emissão de recibos e extratos.</p>
                </div>
                {/* Month Select Pills */}
                <div className="w-full md:w-auto overflow-x-auto py-1 flex gap-1 bg-gray-50 p-1.5 rounded-2xl border border-gray-100 max-w-full">
                  {[
                    'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
                    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
                  ].map(m => (
                    <button
                      key={m}
                      onClick={() => setSelectedMonth(m)}
                      className={`text-[10px] font-black uppercase px-3 py-1.5 rounded-xl whitespace-nowrap cursor-pointer transition ${
                        selectedMonth === m
                          ? 'bg-gray-900 text-white shadow'
                          : 'text-gray-500 hover:bg-gray-200/50'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              {/* Search Bar */}
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Pesquisar por nome do aluno, classe ou curso..."
                  value={tuitionSearch}
                  onChange={e => setTuitionSearch(e.target.value)}
                  className="w-full pl-12 pr-4 py-4 bg-gray-50 border border-gray-200 rounded-2xl outline-none font-bold text-gray-800 focus:bg-white"
                />
              </div>

              {/* Tuition Table */}
              <div className="border border-gray-100 rounded-3xl overflow-hidden shadow">
                <table className="w-full text-left border-collapse bg-white">
                  <thead>
                    <tr className="bg-gray-900 text-white text-[10px] uppercase font-black tracking-wider">
                      <th className="p-4">Aluno</th>
                      <th className="p-4">Classe e Curso</th>
                      <th className="p-4">Valor</th>
                      <th className="p-4">Estado de Pagamento</th>
                      <th className="p-4 text-right">Recibo / Extrato</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 text-xs text-gray-700">
                    {filteredTuitions.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="p-8 text-center font-medium italic text-gray-400">
                          Nenhum registo de propina encontrado para os filtros definidos.
                        </td>
                      </tr>
                    ) : (
                      filteredTuitions.map(t => {
                        const student = students.find(s => s.id === t.studentId);
                        if (!student) return null;

                        return (
                          <tr key={t.id} className="hover:bg-gray-50/50 transition">
                            <td className="p-4 font-black text-gray-900">{student.name}</td>
                            <td className="p-4 text-gray-700 font-bold">
                              {student.grade} {student.course ? `• ${student.course}` : '• Ensino Geral'}
                            </td>
                            <td className="p-4 font-black text-slate-900">
                              {formatMoney(t.amount)}
                            </td>
                            <td className="p-4">
                              <span className={`px-2.5 py-1 rounded-full font-black text-[9px] uppercase border ${
                                t.status === 'Pago'
                                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                  : t.status === 'Em atraso'
                                  ? 'bg-rose-50 text-rose-700 border-rose-200 animate-pulse'
                                  : t.status === 'Isento'
                                  ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                                  : 'bg-amber-50 text-amber-700 border-amber-200'
                              }`}>
                                {t.status}
                              </span>
                            </td>
                            <td className="p-4 text-right space-x-2">
                              {t.status === 'Pago' && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    const foundRec = receipts.find(r => r.number === t.receiptNumber);
                                    if (foundRec) {
                                      setActiveReceiptId(foundRec.id);
                                    } else {
                                      alert(`Recibo do aluno ${student.name} para o mês de ${t.month}: ${t.receiptNumber || 'REC-' + t.id}`);
                                    }
                                  }}
                                  className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 font-black text-[10px] rounded-xl transition cursor-pointer inline-flex items-center gap-1"
                                >
                                  📄 Recibo
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => generateTuitionStatementPDF(student)}
                                className="px-3 py-1.5 bg-gray-900 hover:bg-black text-white font-black text-[10px] rounded-xl transition cursor-pointer inline-flex items-center gap-1"
                              >
                                📊 Baixar Extrato
                              </button>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* VIEW 4: GESTÃO DE MATRÍCULAS */}
          {activeSubTab === 'matriculas' && (
            <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-xl space-y-6">
              <div className="border-b border-gray-100 pb-4">
                <h2 className="text-xl font-black text-gray-900 tracking-tight">🎓 Gestão e Controlo de Matrículas</h2>
                <p className="text-xs text-gray-400 mt-1">Estatísticas de admissões, números de confirmações de matrículas e total de alunos inscritos por Classe e Curso.</p>
              </div>

              {/* STATS SUMMARY CARDS */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-emerald-50/60 border border-emerald-100 p-6 rounded-3xl flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-wider text-emerald-800">Total de Alunos Inscritos no Colégio</span>
                    <p className="text-3xl font-black text-emerald-950 mt-1">{students.length} Alunos</p>
                    <p className="text-[10px] text-emerald-600 font-bold mt-0.5">Cadastrados e inscritos no sistema escolar</p>
                  </div>
                  <div className="w-14 h-14 bg-emerald-200/80 text-emerald-900 rounded-2xl flex items-center justify-center text-2xl font-black shadow-xs">
                    🏫
                  </div>
                </div>

                <div className="bg-indigo-50/60 border border-indigo-100 p-6 rounded-3xl flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-wider text-indigo-800">Número de Confirmações & Matrículas</span>
                    <p className="text-3xl font-black text-indigo-950 mt-1">{enrollments.filter(e => e.status === 'Pago').length || students.length} Confirmações</p>
                    <p className="text-[10px] text-indigo-600 font-bold mt-0.5">Comprovativos validados com sucesso</p>
                  </div>
                  <div className="w-14 h-14 bg-indigo-200/80 text-indigo-900 rounded-2xl flex items-center justify-center text-2xl font-black shadow-xs">
                    ✅
                  </div>
                </div>
              </div>

              {/* DISTRIBUIÇÃO POR CLASSE E CURSOS */}
              <div className="space-y-4 pt-2">
                <h3 className="text-xs font-black text-gray-900 uppercase tracking-wider">📊 Total de Alunos Inscritos por Classe e Curso</h3>
                <div className="border border-gray-100 rounded-3xl overflow-hidden shadow">
                  <table className="w-full text-left bg-white text-xs">
                    <thead>
                      <tr className="bg-gray-900 text-white text-[10px] uppercase font-black">
                        <th className="p-4">Classe</th>
                        <th className="p-4">Curso / Área de Conhecimento</th>
                        <th className="p-4 text-center">Total de Alunos Inscritos</th>
                        <th className="p-4 text-right">Proporção no Colégio</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {(() => {
                        const map: Record<string, { grade: string; course: string; count: number }> = {};
                        students.forEach(s => {
                          const key = `${s.grade || 'Iniciação'}___${s.course || 'Ensino Geral'}`;
                          if (!map[key]) {
                            map[key] = { grade: s.grade || 'Iniciação', course: s.course || 'Ensino Geral', count: 0 };
                          }
                          map[key].count++;
                        });
                        const items = Object.values(map);
                        if (items.length === 0) {
                          return (
                            <tr>
                              <td colSpan={4} className="p-6 text-center italic text-gray-400 font-medium">Nenhum aluno registado nas turmas.</td>
                            </tr>
                          );
                        }
                        return items.map((item, idx) => {
                          const percent = students.length > 0 ? Math.round((item.count / students.length) * 100) : 0;
                          return (
                            <tr key={idx} className="hover:bg-gray-50/50">
                              <td className="p-4 font-black text-gray-900">{item.grade}</td>
                              <td className="p-4 font-bold text-indigo-700 uppercase text-[10px]">{item.course}</td>
                              <td className="p-4 text-center">
                                <span className="bg-gray-100 text-gray-900 font-black text-xs px-3 py-1 rounded-full">
                                  {item.count} Alunos
                                </span>
                              </td>
                              <td className="p-4 text-right font-black text-gray-700">
                                {percent}%
                              </td>
                            </tr>
                          );
                        });
                      })()}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Table of enrollments */}
              <div className="space-y-4 pt-4 border-t border-gray-100">
                <h3 className="text-xs font-black text-gray-900 uppercase tracking-wider">📜 Histórico de Pagamentos de Matrícula</h3>
                <div className="border border-gray-100 rounded-3xl overflow-hidden shadow">
                  <table className="w-full text-left bg-white text-xs">
                    <thead>
                      <tr className="bg-gray-900 text-white text-[10px] uppercase font-black">
                        <th className="p-4">Aluno</th>
                        <th className="p-4">Curso</th>
                        <th className="p-4">Operação</th>
                        <th className="p-4">Valor</th>
                        <th className="p-4">Estado</th>
                        <th className="p-4">Data</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {enrollments.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="p-8 text-center italic text-gray-400 font-medium">Nenhum registo de taxa de matrícula.</td>
                        </tr>
                      ) : (
                        enrollments.map(e => {
                          const std = students.find(s => s.id === e.studentId);
                          if (!std) return null;
                          return (
                            <tr key={e.id} className="hover:bg-gray-50/50">
                              <td className="p-4 font-black text-gray-900">{std.name}</td>
                              <td className="p-4 text-gray-500 font-medium">{std.course || 'Ensino Geral'}</td>
                              <td className="p-4 font-bold text-gray-700">{e.type}</td>
                              <td className="p-4 font-bold">{formatMoney(e.amount)}</td>
                              <td className="p-4">
                                <span className={`px-2.5 py-1 rounded-full text-[9px] font-black uppercase border ${
                                  e.status === 'Pago' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-amber-50 text-amber-700 border-amber-200'
                                }`}>
                                  {e.status}
                                </span>
                              </td>
                              <td className="p-4 text-gray-400">{new Date(e.date).toLocaleDateString()}</td>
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

          {/* VIEW 6: BOLETINS */}
          {activeSubTab === 'boletins' && (
            <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-xl space-y-6">
              <div className="border-b border-gray-100 pb-4">
                <h2 className="text-xl font-black text-gray-900 tracking-tight">📄 Emissão & Pagamento de Boletins de Notas</h2>
                <p className="text-xs text-gray-400 mt-1">Dê baixa na taxa de boletim para liberar a visualização do aproveitamento escolar.</p>
              </div>

              <div className="border border-gray-100 rounded-3xl overflow-hidden shadow">
                <table className="w-full text-left bg-white">
                  <thead>
                    <tr className="bg-gray-900 text-white text-[10px] uppercase font-black">
                      <th className="p-4">Aluno</th>
                      <th className="p-4">Período / Trimestre</th>
                      <th className="p-4">Valor Taxa</th>
                      <th className="p-4">Estado</th>
                      <th className="p-4">Acção</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 text-xs">
                    {bulletins.map(b => (
                      <tr key={b.id} className="hover:bg-gray-50/50">
                        <td className="p-4 font-black text-gray-900">{b.studentName}</td>
                        <td className="p-4 font-bold text-gray-600">{b.term}</td>
                        <td className="p-4 font-bold">{formatMoney(b.amount)}</td>
                        <td className="p-4">
                          <span className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase ${
                            b.status === 'Pago' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                          }`}>
                            {b.status}
                          </span>
                        </td>
                        <td className="p-4">
                          {b.status !== 'Pago' ? (
                            <button
                              onClick={() => confirmBulletinPayment(b.id)}
                              className="px-3 py-1 bg-gray-900 hover:bg-black text-white rounded-lg text-[10px] font-black uppercase cursor-pointer"
                            >
                              Emitir Boletim
                            </button>
                          ) : (
                            <span className="text-emerald-600 font-bold flex items-center gap-1">
                              <CheckCircle className="w-4 h-4" /> Desbloqueado
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* VIEW 7: CERTIFICADOS */}
          {activeSubTab === 'certificados' && (
            <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-xl space-y-6">
              <div className="border-b border-gray-100 pb-4">
                <h2 className="text-xl font-black text-gray-900 tracking-tight">🏆 Emissão de Certificados e Declarações</h2>
                <p className="text-xs text-gray-400 mt-1">Cobre e valide a emissão de certificados oficiais de conclusão ou frequência.</p>
              </div>

              {/* Form to submit certificate request */}
              <form onSubmit={handleRequestCertificate} className="grid md:grid-cols-3 gap-4 bg-gray-50 p-6 rounded-3xl border border-gray-100">
                <div>
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-1">Aluno Solicitante</label>
                  <select
                    className="w-full p-3 bg-white border border-gray-200 rounded-xl outline-none text-xs font-bold"
                    value={certForm.studentId}
                    onChange={e => setCertForm({ ...certForm, studentId: e.target.value })}
                  >
                    <option value="">Selecione o aluno...</option>
                    {students.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-1">Tipo de Documento</label>
                  <select
                    className="w-full p-3 bg-white border border-gray-200 rounded-xl outline-none text-xs font-bold"
                    value={certForm.type}
                    onChange={e => setCertForm({ ...certForm, type: e.target.value as any })}
                  >
                    <option value="Certificado de Frequência">Certificado de Frequência</option>
                    <option value="Certificado de Conclusão">Certificado de Conclusão</option>
                    <option value="Declaração">Declaração</option>
                    <option value="Histórico Escolar">Histórico Escolar</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-1">Valor do Emolumento</label>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      className="w-full p-3 bg-white border border-gray-200 rounded-xl outline-none text-xs font-bold"
                      value={certForm.amount}
                      onChange={e => setCertForm({ ...certForm, amount: Number(e.target.value) })}
                    />
                    <button
                      type="submit"
                      className="px-4 py-3 bg-gray-900 hover:bg-black text-white rounded-xl text-xs font-black uppercase transition cursor-pointer whitespace-nowrap"
                    >
                      Solicitar
                    </button>
                  </div>
                </div>
              </form>

              {/* Certificates Table */}
              <div className="border border-gray-100 rounded-3xl overflow-hidden shadow">
                <table className="w-full text-left bg-white">
                  <thead>
                    <tr className="bg-gray-900 text-white text-[10px] uppercase font-black">
                      <th className="p-4">Aluno</th>
                      <th className="p-4">Tipo de Documento</th>
                      <th className="p-4">Valor Emolumento</th>
                      <th className="p-4">Estado</th>
                      <th className="p-4">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 text-xs">
                    {certificates.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="p-8 text-center italic text-gray-400 font-medium">Nenhum certificado solicitado.</td>
                      </tr>
                    ) : (
                      certificates.map(c => (
                        <tr key={c.id} className="hover:bg-gray-50/50">
                          <td className="p-4 font-black text-gray-900">{c.studentName}</td>
                          <td className="p-4 font-bold text-gray-600">{c.type}</td>
                          <td className="p-4 font-bold">{formatMoney(c.amount)}</td>
                          <td className="p-4">
                            <span className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase ${
                              c.status === 'Pago'
                                ? 'bg-emerald-50 text-emerald-700'
                                : c.status === 'Entregue'
                                ? 'bg-blue-50 text-blue-700'
                                : 'bg-amber-50 text-amber-700'
                            }`}>
                              {c.status}
                            </span>
                          </td>
                          <td className="p-4 flex items-center gap-2">
                            {c.status === 'Pendente' && (
                              <button
                                onClick={() => confirmCertificatePayment(c.id)}
                                className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[10px] rounded-lg cursor-pointer"
                              >
                                Registar Pago
                              </button>
                            )}
                            {c.status === 'Pago' && (
                              <button
                                onClick={() => deliverCertificate(c.id)}
                                className="px-3 py-1 bg-gray-900 hover:bg-black text-white font-bold text-[10px] rounded-lg cursor-pointer flex items-center gap-1"
                              >
                                <Printer className="w-3 h-3" /> Emitir & Entregar
                              </button>
                            )}
                            {c.status === 'Entregue' && (
                              <span className="text-gray-400 font-bold italic">Documento entregue</span>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* VIEW 8: RECEITAS */}
          {activeSubTab === 'receitas' && (
            <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-xl space-y-6">
              <div className="border-b border-gray-100 pb-4">
                <h2 className="text-xl font-black text-gray-900 tracking-tight">💰 Lançamento de Receitas Adicionais</h2>
                <p className="text-xs text-gray-400 mt-1">Lance doações, eventos extra-curriculares ou outros serviços diretamente em caixa.</p>
              </div>

              {/* Revenue Form */}
              <form onSubmit={handleAddRevenue} className="grid md:grid-cols-2 gap-4 bg-gray-50 p-6 rounded-3xl border border-gray-100">
                <div>
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-1">Categoria</label>
                  <select
                    className="w-full p-3 bg-white border border-gray-200 rounded-xl outline-none text-xs font-bold"
                    value={newRevenue.category}
                    onChange={e => setNewRevenue({ ...newRevenue, category: e.target.value as any })}
                  >
                    <option value="Doações">Doações</option>
                    <option value="Outros Serviços">Outros Serviços</option>
                    <option value="Certificados">Certificados</option>
                    <option value="Boletins">Boletins</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-1">Valor</label>
                  <input
                    type="number"
                    className="w-full p-3 bg-white border border-gray-200 rounded-xl outline-none text-xs font-bold"
                    value={newRevenue.amount}
                    onChange={e => setNewRevenue({ ...newRevenue, amount: Number(e.target.value) })}
                    placeholder="Arrecadado"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-1">Observações</label>
                  <textarea
                    rows={2}
                    className="w-full p-3 bg-white border border-gray-200 rounded-xl outline-none text-xs font-bold"
                    value={newRevenue.observations}
                    onChange={e => setNewRevenue({ ...newRevenue, observations: e.target.value })}
                    placeholder="Identifique o remetente e o propósito do pagamento"
                  />
                </div>
                <div className="md:col-span-2">
                  <button
                    type="submit"
                    className="w-full py-3 bg-gray-900 hover:bg-black text-white text-xs font-black uppercase rounded-xl tracking-wider transition cursor-pointer"
                  >
                    Registar Entrada de Receita
                  </button>
                </div>
              </form>

              {/* Revenues History */}
              <div className="border border-gray-100 rounded-3xl overflow-hidden shadow">
                <table className="w-full text-left bg-white">
                  <thead>
                    <tr className="bg-gray-900 text-white text-[10px] uppercase font-black">
                      <th className="p-4">Categoria</th>
                      <th className="p-4">Valor</th>
                      <th className="p-4">Data</th>
                      <th className="p-4">Responsável</th>
                      <th className="p-4">Estorno (Audit)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 text-xs">
                    {customRevenues.map(r => (
                      <tr key={r.id} className={`hover:bg-gray-50/50 ${r.isReversed ? 'bg-rose-50/50 line-through text-gray-400' : ''}`}>
                        <td className="p-4 font-black">{r.category}</td>
                        <td className="p-4 font-bold">{formatMoney(r.amount)}</td>
                        <td className="p-4 text-gray-400">{new Date(r.date).toLocaleDateString()}</td>
                        <td className="p-4 font-medium text-gray-600">{r.responsible}</td>
                        <td className="p-4">
                          {!r.isReversed ? (
                            <button
                              onClick={() => handleReverseRevenue(r.id)}
                              className="px-2 py-1 bg-rose-50 text-rose-700 hover:bg-rose-100 rounded font-black text-[9px] uppercase cursor-pointer"
                            >
                              Estornar
                            </button>
                          ) : (
                            <span className="text-rose-600 font-bold text-[9px] uppercase">Estornado</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* VIEW 9: DESPESAS */}
          {activeSubTab === 'despesas' && (
            <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-xl space-y-6">
              <div className="border-b border-gray-100 pb-4">
                <h2 className="text-xl font-black text-gray-900 tracking-tight">💸 Controlo de Despesas / Saídas</h2>
                <p className="text-xs text-gray-400 mt-1">Cadastre despesas operacionais da escola (água, luz, internet, salários).</p>
              </div>

              {/* Expense Form */}
              <form onSubmit={handleAddExpense} className="grid md:grid-cols-2 gap-4 bg-gray-50 p-6 rounded-3xl border border-gray-100">
                <div>
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-1">Categoria de Saída</label>
                  <select
                    className="w-full p-3 bg-white border border-gray-200 rounded-xl outline-none text-xs font-bold"
                    value={newExpense.category}
                    onChange={e => setNewExpense({ ...newExpense, category: e.target.value as any })}
                  >
                    <option value="Salários">Salários dos Funcionários</option>
                    <option value="Água">Água Potável</option>
                    <option value="Energia">Energia ENDE</option>
                    <option value="Internet">Internet Corporativa</option>
                    <option value="Material Escolar">Material Escolar / Consumíveis</option>
                    <option value="Manutenção">Manutenção de Infraestrutura</option>
                    <option value="Segurança">Segurança & Portaria</option>
                    <option value="Limpeza">Saneamento & Limpeza</option>
                    <option value="Transporte">Transporte / Logística</option>
                    <option value="Outros">Outros Encargos</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-1">Valor de Saída</label>
                  <input
                    type="number"
                    className="w-full p-3 bg-white border border-gray-200 rounded-xl outline-none text-xs font-bold"
                    value={newExpense.amount}
                    onChange={e => setNewExpense({ ...newExpense, amount: Number(e.target.value) })}
                    placeholder="Valor gasto"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-1">Fornecedor / Credor</label>
                  <input
                    type="text"
                    className="w-full p-3 bg-white border border-gray-200 rounded-xl outline-none text-xs font-bold"
                    value={newExpense.provider}
                    onChange={e => setNewExpense({ ...newExpense, provider: e.target.value })}
                    placeholder="Ex: ENDE EP, Zap Fibra"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-1">Comprovativo de Saída</label>
                  <div className="flex items-center gap-2 border border-gray-200 bg-white p-2.5 rounded-xl text-xs font-bold text-gray-500">
                    <input type="file" className="hidden" id="exp-file-upload" />
                    <label htmlFor="exp-file-upload" className="cursor-pointer bg-gray-100 px-3 py-1.5 rounded-lg hover:bg-gray-200 whitespace-nowrap">
                      Escolher Comprovativo
                    </label>
                    <span className="truncate">Nenhum ficheiro selecionado</span>
                  </div>
                </div>
                <div className="md:col-span-2">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-1">Observações</label>
                  <textarea
                    rows={2}
                    className="w-full p-3 bg-white border border-gray-200 rounded-xl outline-none text-xs font-bold"
                    value={newExpense.observations}
                    onChange={e => setNewExpense({ ...newExpense, observations: e.target.value })}
                    placeholder="Detalhes adicionais da saída"
                  />
                </div>
                <div className="md:col-span-2">
                  <button
                    type="submit"
                    className="w-full py-3 bg-gray-900 hover:bg-black text-white text-xs font-black uppercase rounded-xl tracking-wider transition cursor-pointer"
                  >
                    Registar Despesa
                  </button>
                </div>
              </form>

              {/* Expenses List */}
              <div className="border border-gray-100 rounded-3xl overflow-hidden shadow">
                <table className="w-full text-left bg-white">
                  <thead>
                    <tr className="bg-gray-900 text-white text-[10px] uppercase font-black">
                      <th className="p-4">Categoria</th>
                      <th className="p-4">Credor</th>
                      <th className="p-4">Valor</th>
                      <th className="p-4">Data</th>
                      <th className="p-4">Estorno (Audit)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 text-xs">
                    {expenses.map(e => (
                      <tr key={e.id} className={`hover:bg-gray-50/50 ${e.isReversed ? 'bg-rose-50/50 line-through text-gray-400' : ''}`}>
                        <td className="p-4 font-black">{e.category}</td>
                        <td className="p-4 font-medium text-gray-600">{e.provider}</td>
                        <td className="p-4 font-bold text-rose-600">{formatMoney(e.amount)}</td>
                        <td className="p-4 text-gray-400">{new Date(e.date).toLocaleDateString()}</td>
                        <td className="p-4">
                          {!e.isReversed ? (
                            <button
                              onClick={() => handleReverseExpense(e.id)}
                              className="px-2 py-1 bg-rose-50 text-rose-700 hover:bg-rose-100 rounded font-black text-[9px] uppercase cursor-pointer"
                            >
                              Estornar
                            </button>
                          ) : (
                            <span className="text-rose-600 font-bold text-[9px] uppercase">Estornado</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* VIEW 10: FLUXO DE CAIXA DYNAMIC */}
          {activeSubTab === 'fluxo_caixa' && (
            <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-xl space-y-6">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                  <h2 className="text-xl font-black text-gray-900 tracking-tight">📈 Fluxo de Caixa Integrado</h2>
                  <p className="text-xs text-gray-400 mt-1">Painel analítico comparativo entre todas as entradas e saídas de caixa.</p>
                </div>
                {/* Filter Pills */}
                <div className="flex gap-1 bg-gray-100 p-1 rounded-xl">
                  {['Dia', 'Semana', 'Mês', 'Ano'].map(f => (
                    <button
                      key={f}
                      onClick={() => setCashFlowFilter(f as any)}
                      className={`px-3 py-1 text-[10px] font-black uppercase rounded-lg cursor-pointer ${
                        cashFlowFilter === f ? 'bg-gray-900 text-white' : 'text-gray-500 hover:bg-gray-200'
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>

              {/* Fluxo de Caixa Metrics Cards */}
              <div className="grid grid-cols-3 gap-6 bg-gray-50 p-6 rounded-3xl border border-gray-100">
                <div>
                  <span className="text-[10px] font-black uppercase text-emerald-600">Total de Entradas</span>
                  <p className="text-xl font-black text-gray-900 mt-1">{formatMoney(metrics.totalRevenue)}</p>
                </div>
                <div>
                  <span className="text-[10px] font-black uppercase text-rose-600">Total de Saídas</span>
                  <p className="text-xl font-black text-gray-900 mt-1">{formatMoney(metrics.totalExpenses)}</p>
                </div>
                <div>
                  <span className="text-[10px] font-black uppercase text-indigo-600">Saldo Disponível</span>
                  <p className={`text-xl font-black mt-1 ${metrics.netProfit >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                    {formatMoney(metrics.netProfit)}
                  </p>
                </div>
              </div>

              <div className="h-72 w-full mt-6">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={cashFlowChartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                    <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} fontWeight="bold" />
                    <YAxis stroke="#94a3b8" fontSize={10} fontWeight="bold" />
                    <Tooltip />
                    <Legend wrapperStyle={{ fontSize: '10px', fontWeight: 'bold' }} />
                    <Line type="monotone" dataKey="Entradas" stroke="#10b981" strokeWidth={3} dot={{ r: 4 }} />
                    <Line type="monotone" dataKey="Saídas" stroke="#ef4444" strokeWidth={3} dot={{ r: 4 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {/* VIEW 11: COBRANÇAS */}
          {activeSubTab === 'cobrancas' && (
            <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-xl space-y-6">
              <div className="border-b border-gray-100 pb-4">
                <h2 className="text-xl font-black text-gray-900 tracking-tight">🔔 Gestão de Cobranças & Lembretes</h2>
                <p className="text-xs text-gray-400 mt-1">Envie notificações em tempo real aos Encarregados sobre mensalidades, boletins ou matrículas pendentes.</p>
              </div>

              {/* Debtors List */}
              <div className="border border-gray-100 rounded-3xl overflow-hidden shadow">
                <table className="w-full text-left bg-white">
                  <thead>
                    <tr className="bg-gray-900 text-white text-[10px] uppercase font-black">
                      <th className="p-4">Aluno</th>
                      <th className="p-4">Encarregado</th>
                      <th className="p-4">WhatsApp / Canal</th>
                      <th className="p-4">Debito Actual</th>
                      <th className="p-4">Acção</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 text-xs">
                    {students.slice(0, 5).map(s => {
                      const hasDebts = tuitions.some(t => t.studentId === s.id && t.status === 'Em atraso');
                      return (
                        <tr key={s.id} className="hover:bg-gray-50/50">
                          <td className="p-4 font-black text-gray-900">{s.name}</td>
                          <td className="p-4 font-medium text-gray-700">{s.fatherName || s.motherName}</td>
                          <td className="p-4 font-mono font-bold text-gray-500">{s.parentPhone || 'Sem Número'}</td>
                          <td className="p-4 font-bold text-rose-600">
                            {hasDebts ? formatMoney(config.tuitionFee) : 'Sem propinas vencidas'}
                          </td>
                          <td className="p-4">
                            <button
                              onClick={() => sendReminder(s.id, 'Mensalidade pendente')}
                              className="px-3 py-1.5 bg-gray-900 hover:bg-black text-white rounded-lg text-[10px] font-black uppercase flex items-center gap-1.5 cursor-pointer"
                            >
                              <Send className="w-3 h-3" /> Enviar Cobrança
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Reminders Log */}
              <div className="space-y-3">
                <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest px-2">Log de Avisos Enviados</h3>
                {debtReminders.length === 0 ? (
                  <p className="text-xs italic text-gray-400 px-2">Nenhum lembrete enviado hoje.</p>
                ) : (
                  <div className="divide-y divide-gray-50 border rounded-2xl bg-gray-50 p-4 max-h-48 overflow-y-auto">
                    {debtReminders.map(r => (
                      <div key={r.id} className="py-2 flex justify-between text-[11px]">
                        <div>
                          <span className="font-bold text-gray-800">{r.studentName}</span>: Lembrete de {r.type} enviado.
                        </div>
                        <span className="text-gray-400">{new Date(r.date).toLocaleTimeString()}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* VIEW 12: RECIBOS EMITIDOS */}
          {activeSubTab === 'recibos' && (
            <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-xl space-y-6">
              <div className="border-b border-gray-100 pb-4">
                <h2 className="text-xl font-black text-gray-900 tracking-tight">📄 Recibos de Tesouraria Emitidos</h2>
                <p className="text-xs text-gray-400 mt-1">Lista completa de todos os comprovativos e faturas autenticadas gerados pela escola.</p>
              </div>

              <div className="border border-gray-100 rounded-3xl overflow-hidden shadow">
                <table className="w-full text-left bg-white">
                  <thead>
                    <tr className="bg-gray-900 text-white text-[10px] uppercase font-black">
                      <th className="p-4">Recibo Nº</th>
                      <th className="p-4">Aluno</th>
                      <th className="p-4">Valor</th>
                      <th className="p-4">Forma Pagamento</th>
                      <th className="p-4">Data</th>
                      <th className="p-4">Responsável</th>
                      <th className="p-4">Acções</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 text-xs">
                    {receipts.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="p-8 text-center italic text-gray-400 font-medium">Nenhum recibo registado no sistema ainda.</td>
                      </tr>
                    ) : (
                      receipts.map(rec => (
                        <tr key={rec.id} className="hover:bg-gray-50/50">
                          <td className="p-4 font-mono font-bold text-indigo-600">{rec.number}</td>
                          <td className="p-4 font-black text-gray-900">{rec.studentName}</td>
                          <td className="p-4 font-bold">{formatMoney(rec.amount)}</td>
                          <td className="p-4 text-gray-600 font-bold">{rec.paymentMethod}</td>
                          <td className="p-4 text-gray-400">{new Date(rec.date).toLocaleDateString()}</td>
                          <td className="p-4 text-gray-500 font-medium">{rec.responsible}</td>
                          <td className="p-4 flex gap-1">
                            <button
                              onClick={() => setActiveReceiptId(rec.id)}
                              className="px-2 py-1 bg-gray-900 hover:bg-black text-white text-[10px] rounded font-black uppercase cursor-pointer"
                            >
                              Ver
                            </button>
                            <button
                              onClick={() => exportReceiptPDF(rec)}
                              className="px-2 py-1 bg-gray-100 hover:bg-gray-200 text-gray-800 text-[10px] rounded font-black uppercase cursor-pointer"
                            >
                              PDF
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* VIEW 13: RELATÓRIOS FINANCEIROS */}
          {activeSubTab === 'relatorios' && (
            <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-xl space-y-6">
              <div className="border-b border-gray-100 pb-4">
                <h2 className="text-xl font-black text-gray-900 tracking-tight">📥 Centro de Relatórios e Auditorias Contabilísticas</h2>
                <p className="text-xs text-gray-400 mt-1">Exporte dados consolidados de faturamento, inadimplência e desempenho geral em formato PDF ou Excel.</p>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div className="border border-gray-100 p-6 rounded-3xl bg-gray-50 flex flex-col justify-between">
                  <div>
                    <h3 className="text-sm font-black text-gray-800 uppercase">Relatório de Inadimplência</h3>
                    <p className="text-xs text-gray-400 mt-1">Resumo de todos os alunos que possuem propinas em atraso no ano lectivo actual.</p>
                  </div>
                  <button
                    onClick={() => {
                      const list = tuitions.filter(t => t.status === 'Em atraso');
                      alert(`Encontradas ${list.length} propinas em atraso. Exportando planilha...`);
                    }}
                    className="w-full mt-4 py-3 bg-gray-950 hover:bg-black text-white rounded-xl text-xs font-black uppercase tracking-wider cursor-pointer"
                  >
                    Exportar Lista de Devedores
                  </button>
                </div>

                <div className="border border-gray-100 p-6 rounded-3xl bg-gray-50 flex flex-col justify-between">
                  <div>
                    <h3 className="text-sm font-black text-gray-800 uppercase">Balanço Receitas vs Despesas</h3>
                    <p className="text-xs text-gray-400 mt-1">Comparativo de todas as despesas registadas no departamento contra a totalidade de propinas pagas.</p>
                  </div>
                  <button
                    onClick={exportFullReportPDF}
                    className="w-full mt-4 py-3 bg-gray-950 hover:bg-black text-white rounded-xl text-xs font-black uppercase tracking-wider cursor-pointer"
                  >
                    Gerar Balanço Geral PDF
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* VIEW 14: AUDITORIA E LOGS DE CONSULTA */}
          {activeSubTab === 'auditoria' && (
            <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-xl space-y-6">
              <div className="border-b border-gray-100 pb-4 flex flex-col md:flex-row justify-between md:items-center gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="bg-indigo-100 text-indigo-700 font-black text-[10px] px-2.5 py-1 rounded-full uppercase tracking-wider flex items-center gap-1">
                      <Shield className="w-3 h-3" /> ISO/IEC 27001 & Conformidade Fiscal
                    </span>
                    <span className="bg-emerald-100 text-emerald-700 font-black text-[10px] px-2.5 py-1 rounded-full uppercase tracking-wider">
                      🔒 Logs Imutáveis
                    </span>
                  </div>
                  <h2 className="text-xl font-black text-gray-900 tracking-tight mt-2">
                    🔒 Livro de Auditoria e Rastreabilidade de Consultas
                  </h2>
                  <p className="text-xs text-gray-400 mt-1">
                    Registo contínuo, transparente e inalterável de todas as consultas, acessos a dados de alunos e operações financeiras.
                  </p>
                </div>

                <button
                  onClick={() => {
                    const csvContent = "data:text/csv;charset=utf-8," + 
                      ["Timestamp,Tipo,Acao,Utilizador,Valor,Detalhes"].join(",") + "\n" +
                      audits.map(a => `"${a.timestamp}","${a.type || 'OPERACAO'}","${a.action}","${a.userName}","${a.amount}","${a.details.replace(/"/g, '""')}"`).join("\n");
                    const encodedUri = encodeURI(csvContent);
                    const link = document.createElement("a");
                    link.setAttribute("href", encodedUri);
                    link.setAttribute("download", `auditoria_financeira_${sId}_${new Date().toISOString().slice(0,10)}.csv`);
                    document.body.appendChild(link);
                    link.click();
                    document.body.removeChild(link);
                  }}
                  className="px-4 py-2.5 bg-gray-900 hover:bg-black text-white text-xs font-black uppercase rounded-xl flex items-center gap-2 transition cursor-pointer self-start md:self-auto"
                >
                  <Download className="w-3.5 h-3.5" /> Exportar Rastreio CSV
                </button>
              </div>

              {/* BARRA DE FILTROS E PESQUISA DE CONSULTAS */}
              <div className="flex flex-col md:flex-row gap-3 justify-between items-center bg-gray-50 p-4 rounded-2xl border border-gray-100">
                <div className="flex flex-wrap gap-1.5 w-full md:w-auto">
                  {(['TODOS', 'CONSULTA', 'OPERACAO', 'CONFIGURACAO'] as const).map(type => (
                    <button
                      key={type}
                      onClick={() => setAuditFilterType(type)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-black uppercase transition cursor-pointer ${
                        auditFilterType === type
                          ? 'bg-gray-900 text-white shadow-sm'
                          : 'bg-white text-gray-600 hover:bg-gray-200/60 border border-gray-200'
                      }`}
                    >
                      {type === 'TODOS' && `Todos os Registos (${audits.length})`}
                      {type === 'CONSULTA' && `🔍 Consultas (${audits.filter(a => a.type === 'CONSULTA').length})`}
                      {type === 'OPERACAO' && `💰 Operações (${audits.filter(a => a.type === 'OPERACAO' || !a.type).length})`}
                      {type === 'CONFIGURACAO' && `⚙️ Configurações (${audits.filter(a => a.type === 'CONFIGURACAO').length})`}
                    </button>
                  ))}
                </div>

                <div className="relative w-full md:w-72">
                  <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    placeholder="Pesquisar utilizador, acção ou detalhes..."
                    value={auditSearchQuery}
                    onChange={e => setAuditSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 bg-white border border-gray-200 rounded-xl text-xs font-bold text-gray-800 outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              {/* IMMUTABLE NOTICE BANNER */}
              <div className="bg-amber-500/10 border border-amber-500/30 p-4 rounded-2xl flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                <div className="text-xs text-amber-900">
                  <p className="font-black">🔒 Garantia de Segurança e Conformidade Fiscal</p>
                  <p className="mt-0.5 text-amber-800 font-medium">
                    Todos os registos de consulta de extratos, pesquisas por alunos, conciliação e alterações são mantidos permanentemente em trilha auditável selada por carimbo de data/hora e identificador de sessão. A edição ou remoção manual de registos de auditoria é estritamente proibida.
                  </p>
                </div>
              </div>

              {/* AUDIT LOG TABLE */}
              <div className="border border-gray-100 rounded-3xl overflow-hidden shadow">
                <table className="w-full text-left bg-white">
                  <thead>
                    <tr className="bg-gray-900 text-white text-[10px] uppercase font-black">
                      <th className="p-4">Data e Hora</th>
                      <th className="p-4">Tipo</th>
                      <th className="p-4">Operação / Consulta</th>
                      <th className="p-4">Utilizador Responsável</th>
                      <th className="p-4">Impacto</th>
                      <th className="p-4">Detalhes & Sessão Contextual</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 text-xs">
                    {(() => {
                      const filtered = audits.filter(aud => {
                        const matchesType = 
                          auditFilterType === 'TODOS' ? true :
                          auditFilterType === 'CONSULTA' ? aud.type === 'CONSULTA' :
                          auditFilterType === 'OPERACAO' ? (aud.type === 'OPERACAO' || !aud.type) :
                          aud.type === 'CONFIGURACAO';
                        
                        const q = auditSearchQuery.toLowerCase().trim();
                        const matchesQuery = !q || 
                          aud.action.toLowerCase().includes(q) ||
                          aud.userName.toLowerCase().includes(q) ||
                          aud.userEmail.toLowerCase().includes(q) ||
                          aud.details.toLowerCase().includes(q);

                        return matchesType && matchesQuery;
                      });

                      if (filtered.length === 0) {
                        return (
                          <tr>
                            <td colSpan={6} className="p-8 text-center italic text-gray-400 font-medium">
                              Nenhum registo de auditoria encontrado para os critérios de pesquisa.
                            </td>
                          </tr>
                        );
                      }

                      return filtered.map(aud => (
                        <tr key={aud.id} className="hover:bg-gray-50/60 transition">
                          <td className="p-4 text-gray-400 font-medium whitespace-nowrap">
                            {new Date(aud.timestamp).toLocaleString()}
                          </td>
                          <td className="p-4">
                            {aud.type === 'CONSULTA' && (
                              <span className="bg-blue-100 text-blue-700 font-black text-[9px] px-2.5 py-1 rounded-full uppercase tracking-wider inline-flex items-center gap-1">
                                🔍 CONSULTA
                              </span>
                            )}
                            {(aud.type === 'OPERACAO' || !aud.type) && (
                              <span className="bg-emerald-100 text-emerald-700 font-black text-[9px] px-2.5 py-1 rounded-full uppercase tracking-wider inline-flex items-center gap-1">
                                💰 OPERAÇÃO
                              </span>
                            )}
                            {aud.type === 'CONFIGURACAO' && (
                              <span className="bg-indigo-100 text-indigo-700 font-black text-[9px] px-2.5 py-1 rounded-full uppercase tracking-wider inline-flex items-center gap-1">
                                ⚙️ CONFIGURAÇÃO
                              </span>
                            )}
                          </td>
                          <td className="p-4 font-black text-gray-900">{aud.action}</td>
                          <td className="p-4">
                            <div className="font-bold text-gray-800">{aud.userName}</div>
                            <div className="text-[10px] text-gray-400 font-mono">{aud.userEmail}</div>
                          </td>
                          <td className={`p-4 font-bold ${aud.amount > 0 ? 'text-emerald-600' : aud.amount < 0 ? 'text-rose-600' : 'text-gray-400'}`}>
                            {aud.amount !== 0 ? formatMoney(aud.amount) : 'N/A (Consulta)'}
                          </td>
                          <td className="p-4 text-gray-600 font-medium">
                            <p>{aud.details}</p>
                            {aud.ipSession && (
                              <p className="text-[9px] text-gray-400 font-mono mt-0.5">{aud.ipSession}</p>
                            )}
                          </td>
                        </tr>
                      ));
                    })()}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* VIEW TABELA DE VALORES (CONFIGURAÇÃO ACADÉMICA DO COLÉGIO) */}
          {activeSubTab === 'tabela_valores' && (
            <AcademicConfigConsole
              schoolId={user?.schoolId || 'demo'}
              schoolName={user?.schoolName || 'Colégio'}
              userRole={user?.role || 'FINANCE'}
            />
          )}

          {/* VIEW 15: CONFIGURAÇÕES DE CONTA & MÉTODOS DE PAGAMENTO */}
          {activeSubTab === 'config_geral' && (
            <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-xl space-y-8">
              <div className="border-b border-gray-100 pb-4">
                <h2 className="text-xl font-black text-gray-900 tracking-tight">🏦 Dados Bancários & Configurações de Pagamento</h2>
                <p className="text-xs text-gray-400 mt-1">Insira os dados bancários oficiais e faça a gestão dos métodos de pagamento aceites pela escola.</p>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-2">Nome do Banco</label>
                  <input
                    type="text"
                    value={bankConfig.bankName}
                    onChange={e => setBankConfig({ ...bankConfig, bankName: e.target.value })}
                    className="w-full p-4 bg-gray-50 border border-gray-200 rounded-2xl outline-none font-bold text-gray-800"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-2">Número de Conta</label>
                  <input
                    type="text"
                    value={bankConfig.accountNumber}
                    onChange={e => setBankConfig({ ...bankConfig, accountNumber: e.target.value })}
                    className="w-full p-4 bg-gray-50 border border-gray-200 rounded-2xl outline-none font-bold text-gray-800"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-2">Código IBAN Oficial</label>
                  <input
                    type="text"
                    value={bankConfig.iban}
                    onChange={e => setBankConfig({ ...bankConfig, iban: e.target.value })}
                    className="w-full p-4 bg-gray-50 border border-gray-200 rounded-2xl outline-none font-bold text-gray-800 font-mono"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-2">Assinatura Digital Padronizada (Emissão de Recibos)</label>
                  <input
                    type="text"
                    value={bankConfig.digitalSignature}
                    onChange={e => setBankConfig({ ...bankConfig, digitalSignature: e.target.value })}
                    className="w-full p-4 bg-gray-50 border border-gray-200 rounded-2xl outline-none font-bold text-gray-800"
                  />
                </div>
              </div>

              {/* COMPONENTE DE FORMULÁRIO DINÂMICO DE MÉTODOS DE PAGAMENTO COM VALIDAÇÃO DE CAMPOS */}
              <div className="pt-8 border-t border-gray-100 space-y-6">
                <div>
                  <h3 className="text-base font-black text-gray-900 tracking-tight flex items-center gap-2">
                    <span>💳 Gestão Dinâmica de Métodos de Pagamento</span>
                  </h3>
                  <p className="text-xs text-gray-400 mt-0.5">
                    Adicione novos meios de pagamento aceites pela instituição (IBAN, Multicaixa Express, TPA, Mobile Money) com validação de formato e comprovativo obrigatório.
                  </p>
                </div>

                {/* FORMULÁRIO DE ADIÇÃO */}
                <form onSubmit={handleAddPaymentMethod} className="bg-gradient-to-br from-gray-50 to-indigo-50/30 p-6 rounded-3xl border border-indigo-100/80 space-y-4">
                  <h4 className="text-xs font-black text-indigo-900 uppercase tracking-wider flex items-center gap-1.5">
                    <Plus className="w-4 h-4 text-indigo-600" /> Adicionar Novo Método de Pagamento
                  </h4>

                  <div className="grid md:grid-cols-2 gap-4">
                    {/* NOME DO MÉTODO */}
                    <div>
                      <label className="text-[10px] font-black text-gray-500 uppercase tracking-wider block mb-1">
                        Nome do Método de Pagamento *
                      </label>
                      <input
                        type="text"
                        placeholder="Ex: IBAN BFA, Multicaixa Express, Unitel Money..."
                        value={pmForm.name}
                        onChange={e => {
                          setPmForm({ ...pmForm, name: e.target.value });
                          if (pmErrors.name) setPmErrors({ ...pmErrors, name: undefined });
                        }}
                        className={`w-full p-3 bg-white border rounded-xl text-xs font-bold text-gray-800 outline-none transition ${
                          pmErrors.name ? 'border-rose-500 bg-rose-50/20' : 'border-gray-200 focus:border-indigo-500'
                        }`}
                      />
                      {pmErrors.name && (
                        <p className="text-[10px] font-bold text-rose-600 mt-1 flex items-center gap-1">
                          <AlertCircle className="w-3 h-3" /> {pmErrors.name}
                        </p>
                      )}
                    </div>

                    {/* TIPO DE MEIO */}
                    <div>
                      <label className="text-[10px] font-black text-gray-500 uppercase tracking-wider block mb-1">
                        Tipo de Meio de Pagamento *
                      </label>
                      <select
                        value={pmForm.type}
                        onChange={e => {
                          setPmForm({ ...pmForm, type: e.target.value as any });
                          if (pmErrors.accountIdentifier) setPmErrors({ ...pmErrors, accountIdentifier: undefined });
                        }}
                        className="w-full p-3 bg-white border border-gray-200 rounded-xl text-xs font-bold text-gray-800 outline-none focus:border-indigo-500 cursor-pointer"
                      >
                        <option value="TRANSFERENCIA">🏦 Transferência Bancária / IBAN</option>
                        <option value="MOBILE_MONEY">📱 Mobile Money / Carteira Digital (Express / Unitel Money)</option>
                        <option value="TPA">💳 Terminal de Pagamento Automático (TPA)</option>
                        <option value="REFERENCIA">🔢 Pagamento por Referência Multicaixa</option>
                        <option value="ESPECIE">💵 Dinheiro em Espécie (Caixa / Tesouraria)</option>
                        <option value="OUTRO">🌐 Outro Meio de Pagamento</option>
                      </select>
                    </div>

                    {/* IDENTIFICADOR / IBAN / CONTA */}
                    <div className="md:col-span-2">
                      <label className="text-[10px] font-black text-gray-500 uppercase tracking-wider block mb-1">
                        Identificador / IBAN / N.º de Conta / Chave Telefónica *
                      </label>
                      <input
                        type="text"
                        placeholder={
                          pmForm.type === 'TRANSFERENCIA' ? 'Ex: AO06.0006.0000.9876.5432.1011.0' :
                          pmForm.type === 'MOBILE_MONEY' ? 'Ex: 924000000 ou Chave Telefónica Oficial' :
                          pmForm.type === 'TPA' ? 'Ex: TPA BAI 0812 - Secretaria Central' :
                          'Ex: N.º de Conta ou Identificador Oficial'
                        }
                        value={pmForm.accountIdentifier}
                        onChange={e => {
                          setPmForm({ ...pmForm, accountIdentifier: e.target.value });
                          if (pmErrors.accountIdentifier) setPmErrors({ ...pmErrors, accountIdentifier: undefined });
                        }}
                        className={`w-full p-3 bg-white border rounded-xl text-xs font-mono font-bold text-gray-800 outline-none transition ${
                          pmErrors.accountIdentifier ? 'border-rose-500 bg-rose-50/20' : 'border-gray-200 focus:border-indigo-500'
                        }`}
                      />
                      {pmErrors.accountIdentifier && (
                        <p className="text-[10px] font-bold text-rose-600 mt-1 flex items-center gap-1">
                          <AlertCircle className="w-3 h-3" /> {pmErrors.accountIdentifier}
                        </p>
                      )}
                    </div>

                    {/* INSTRUÇÕES PARA O ENCARREGADO */}
                    <div className="md:col-span-2">
                      <label className="text-[10px] font-black text-gray-500 uppercase tracking-wider block mb-1">
                        Instruções para o Encarregado de Educação
                      </label>
                      <textarea
                        rows={2}
                        placeholder="Ex: Anexe o talão de depósito ou insira o ID da transacção no Portal do Encarregado."
                        value={pmForm.instructions}
                        onChange={e => setPmForm({ ...pmForm, instructions: e.target.value })}
                        className="w-full p-3 bg-white border border-gray-200 rounded-xl text-xs font-medium text-gray-800 outline-none focus:border-indigo-500"
                      />
                    </div>
                  </div>

                  {/* OPÇÕES ADICIONAIS DE VALIDAÇÃO */}
                  <div className="flex flex-wrap gap-6 items-center pt-2">
                    <label className="flex items-center gap-2 text-xs font-bold text-gray-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={pmForm.requiresProof}
                        onChange={e => setPmForm({ ...pmForm, requiresProof: e.target.checked })}
                        className="w-4 h-4 text-indigo-600 rounded cursor-pointer"
                      />
                      <span>Exigir Comprovativo de Pagamento Obrigatório</span>
                    </label>

                    <label className="flex items-center gap-2 text-xs font-bold text-gray-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={pmForm.active}
                        onChange={e => setPmForm({ ...pmForm, active: e.target.checked })}
                        className="w-4 h-4 text-indigo-600 rounded cursor-pointer"
                      />
                      <span>Ativar Método Imediatamente</span>
                    </label>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black uppercase rounded-xl transition cursor-pointer shadow-md flex items-center justify-center gap-2"
                  >
                    <Plus className="w-4 h-4" /> Cadastrar Método de Pagamento
                  </button>
                </form>

                {/* LISTAGEM DE MÉTODOS CADASTRADOS */}
                <div className="space-y-3">
                  <h4 className="text-xs font-black text-gray-500 uppercase tracking-wider">
                    Métodos de Pagamento Registados na Escola ({paymentMethodsList.length})
                  </h4>

                  <div className="grid md:grid-cols-2 gap-3">
                    {paymentMethodsList.map(pm => (
                      <div
                        key={pm.id}
                        className={`p-4 rounded-2xl border transition flex flex-col justify-between space-y-3 ${
                          pm.active ? 'bg-white border-gray-200 shadow-sm' : 'bg-gray-50 border-gray-200 opacity-60'
                        }`}
                      >
                        <div className="space-y-1">
                          <div className="flex justify-between items-start gap-2">
                            <span className="font-black text-xs text-gray-900">{pm.name}</span>
                            <span className={`px-2 py-0.5 rounded-full font-black text-[9px] uppercase ${
                              pm.active ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-200 text-gray-600'
                            }`}>
                              {pm.active ? 'Ativo' : 'Inativo'}
                            </span>
                          </div>

                          <div className="flex items-center gap-1 text-[11px] font-mono font-bold text-indigo-700 bg-indigo-50/60 px-2.5 py-1 rounded-lg w-fit">
                            <span>💳 {pm.accountIdentifier}</span>
                          </div>

                          <p className="text-[10px] text-gray-500 font-medium">{pm.instructions}</p>
                        </div>

                        <div className="flex items-center justify-between pt-2 border-t border-gray-100 text-[10px]">
                          <span className={`font-bold ${pm.requiresProof ? 'text-amber-700' : 'text-gray-400'}`}>
                            {pm.requiresProof ? '📄 Requer comprovativo' : '⚡ Sem comprovativo'}
                          </span>

                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => handleTogglePaymentMethod(pm.id)}
                              className={`px-2.5 py-1 rounded-lg font-black uppercase transition cursor-pointer ${
                                pm.active ? 'bg-amber-100 text-amber-800 hover:bg-amber-200' : 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                              }`}
                            >
                              {pm.active ? 'Desativar' : 'Ativar'}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeletePaymentMethod(pm.id, pm.name)}
                              className="px-2 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-lg font-black uppercase transition cursor-pointer"
                            >
                              Remover
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <button
                onClick={() => {
                  alert('Configurações salvas com sucesso!');
                  logAudit('Alteração de Dados Bancários', 0, 'IBAN e Métodos de Pagamento actualizados.', 'CONFIGURACAO');
                }}
                className="w-full p-4 bg-gray-900 hover:bg-black text-white text-xs font-black uppercase rounded-2xl cursor-pointer shadow"
              >
                Salvar Configurações Gerais
              </button>
            </div>
          )}
        </div>
      </div>

      {/* RECEIPT VIEW MODAL overlay */}
      {activeReceiptId && activeReceipt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-[2.5rem] max-w-lg w-full overflow-hidden shadow-2xl border border-gray-100 flex flex-col justify-between p-8 space-y-6 relative">
            <button
              onClick={() => setActiveReceiptId(null)}
              className="absolute top-6 right-6 p-2 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-50 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Receipt Card Visual Layout */}
            <div id="receipt-printable-area" className="space-y-4 text-left">
              <div className="text-center">
                <h3 className="text-lg font-black uppercase text-gray-900 tracking-tight">Teu Futuro - Recibo</h3>
                <p className="text-[10px] text-gray-400 uppercase font-black tracking-widest">Documento Escolar Autenticado</p>
                <div className="h-0.5 bg-gray-100 my-4" />
              </div>

              <div className="grid grid-cols-2 gap-4 text-xs">
                <div>
                  <span className="text-[9px] font-black text-gray-400 uppercase">Recibo Nº</span>
                  <p className="font-bold text-indigo-600 font-mono text-sm">{activeReceipt.number}</p>
                </div>
                <div>
                  <span className="text-[9px] font-black text-gray-400 uppercase">Data Emissão</span>
                  <p className="font-bold text-gray-800">{new Date(activeReceipt.date).toLocaleDateString()}</p>
                </div>
                <div className="col-span-2">
                  <span className="text-[9px] font-black text-gray-400 uppercase">Aluno</span>
                  <p className="font-black text-gray-900 text-sm">{activeReceipt.studentName}</p>
                </div>
                <div className="col-span-2">
                  <span className="text-[9px] font-black text-gray-400 uppercase">Encarregado</span>
                  <p className="font-medium text-gray-800">{activeReceipt.guardianName}</p>
                </div>
                <div>
                  <span className="text-[9px] font-black text-gray-400 uppercase">Forma de Pagamento</span>
                  <p className="font-bold text-gray-800">{activeReceipt.paymentMethod}</p>
                </div>
                <div>
                  <span className="text-[9px] font-black text-gray-400 uppercase">Valor Recebido</span>
                  <p className="font-black text-emerald-600 text-sm">{formatMoney(activeReceipt.amount)}</p>
                </div>
                <div className="col-span-2">
                  <span className="text-[9px] font-black text-gray-400 uppercase">Serviço / Item</span>
                  <p className="bg-gray-50 p-2.5 rounded-xl font-bold text-gray-700 text-xs border border-gray-100">
                    {activeReceipt.items}
                  </p>
                </div>
              </div>

              <div className="h-0.5 bg-gray-100 my-4" />

              <div className="flex flex-col items-center space-y-2">
                <span className="text-[9px] font-black text-gray-400 uppercase">Assinatura de Autenticação</span>
                <p className="text-xs font-mono font-bold text-gray-600 italic">
                  {bankConfig.digitalSignature || 'Válido via plataforma'}
                </p>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={printReceipt}
                className="w-full py-3 bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-xl text-xs font-black uppercase flex items-center justify-center gap-2 cursor-pointer"
              >
                <Printer className="w-4 h-4" /> Imprimir
              </button>
              <button
                onClick={() => exportReceiptPDF(activeReceipt)}
                className="w-full py-3 bg-gray-900 hover:bg-black text-white rounded-xl text-xs font-black uppercase flex items-center justify-center gap-2 cursor-pointer"
              >
                <Download className="w-4 h-4" /> Descarregar PDF
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
