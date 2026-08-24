import React, { useState, useEffect } from 'react';
import { 
  BarChart2, Users, Shield, Briefcase, Clock, CheckCircle, Calendar, 
  FileText, Award, CreditCard, FileCheck, BookOpen, Bell, FileDown, 
  Settings, X, Check, Eye, Edit, Trash, Download, Printer, UserPlus
} from 'lucide-react';
import { Teacher, DepartmentMember } from '../types';
import {
  RH_Employee,
  WorkSchedule,
  AttendanceRecord,
  VacationRecord,
  LeaveRecord,
  PerformanceReview,
  PayrollRecord,
  RH_Contract,
  TrainingProgram,
  RH_Announcement,
  RH_Role,
  RH_Department,
  RH_Settings
} from './rh/RhTypes';

// Import all 15 Sub-tab Components
import { RhDashboardTab } from './rh/RhDashboardTab';
import { RhEmployeesTab } from './rh/RhEmployeesTab';
import { RhDepartmentsTab } from './rh/RhDepartmentsTab';
import { RhRolesTab } from './rh/RhRolesTab';
import { RhSchedulesTab } from './rh/RhSchedulesTab';
import { RhAttendanceTab } from './rh/RhAttendanceTab';
import { RhVacationsTab } from './rh/RhVacationsTab';
import { RhLeavesTab } from './rh/RhLeavesTab';
import { RhReviewsTab } from './rh/RhReviewsTab';
import { RhPayrollTab } from './rh/RhPayrollTab';
import { RhContractsTab } from './rh/RhContractsTab';
import { RhTrainingTab } from './rh/RhTrainingTab';
import { RhAnnouncementsTab } from './rh/RhAnnouncementsTab';
import { RhReportsTab } from './rh/RhReportsTab';
import { RhSettingsTab } from './rh/RhSettingsTab';
import { TeacherRecruitmentConsole } from './TeacherRecruitmentConsole';
import { TeacherCandidate } from '../types';
import { saveTeacherToFirestore } from '../utils/firebase';

interface RhConsoleProps {
  user: any;
  addAuditLog: (category: 'Propinas' | 'Documentos' | 'Registos Académicos', action: string, description: string) => void;
  teachers: Teacher[];
  setTeachers: React.Dispatch<React.SetStateAction<Teacher[]>>;
  depMembers: DepartmentMember[];
  setDepMembers: React.Dispatch<React.SetStateAction<DepartmentMember[]>>;
}

export const RhConsole: React.FC<RhConsoleProps> = ({
  user,
  addAuditLog,
  teachers,
  setTeachers,
  depMembers,
  setDepMembers
}) => {
  const sId = user?.schoolId || 'demo';
  const [activeSubTab, setActiveSubTab] = useState<
    | 'dashboard'
    | 'recruitment'
    | 'employees'
    | 'departments'
    | 'roles'
    | 'schedules'
    | 'attendance'
    | 'vacations'
    | 'leaves'
    | 'reviews'
    | 'payroll'
    | 'contracts'
    | 'training'
    | 'announcements'
    | 'reports'
    | 'settings'
  >('dashboard');

  // Flash notification state (replaces alerts for iframe compatibility)
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'info' | 'error' } | null>(null);

  const showToast = (message: string, type: 'success' | 'info' | 'error' = 'success') => {
    setNotification({ message, type });
    setTimeout(() => {
      setNotification(null);
    }, 4000);
  };

  // State collections
  const [employees, setEmployees] = useState<RH_Employee[]>([]);
  const [departments, setDepartments] = useState<RH_Department[]>([]);
  const [rolesList, setRolesList] = useState<RH_Role[]>([]);
  const [schedules, setSchedules] = useState<WorkSchedule[]>([]);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [vacations, setVacations] = useState<VacationRecord[]>([]);
  const [leaves, setLeaves] = useState<LeaveRecord[]>([]);
  const [reviews, setReviews] = useState<PerformanceReview[]>([]);
  const [payroll, setPayroll] = useState<PayrollRecord[]>([]);
  const [contracts, setContracts] = useState<RH_Contract[]>([]);
  const [trainings, setTrainings] = useState<TrainingProgram[]>([]);
  const [announcements, setAnnouncements] = useState<RH_Announcement[]>([]);
  const [settings, setSettings] = useState<RH_Settings>({
    schoolName: user?.schoolName || 'Escola Privada Teu Futuro',
    rhDirector: 'Dr. António Manuel',
    nif: '5001234567',
    inssWorkerRate: 3,
    inssEmployerRate: 8,
    toleranceMinutes: 15,
    paymentDay: 28,
    fiscalYear: '2026'
  });

  // Modals state
  const [showAdmissionModal, setShowAdmissionModal] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<RH_Employee | null>(null);
  const [viewingEmployeeDetails, setViewingEmployeeDetails] = useState<RH_Employee | null>(null);
  const [viewingPayslip, setViewingPayslip] = useState<PayrollRecord | null>(null);

  const [admissionForm, setAdmissionForm] = useState<Partial<RH_Employee>>({
    name: '',
    biNumber: '',
    birthDate: '1990-01-01',
    gender: 'Masculino',
    civilStatus: 'Solteiro(a)',
    nationality: 'Angolana',
    address: 'Luanda',
    municipio: 'Belas',
    province: 'Luanda',
    phone: '923000000',
    whatsapp: '923000000',
    email: '',
    photoUrl: '',
    role: 'Professor',
    departmentId: 'pedagogica',
    workArea: 'Ensino',
    admissionDate: new Date().toISOString().split('T')[0],
    contractType: 'Efetivo',
    workScheduleId: 'sch-geral',
    status: 'Ativo',
    docs: { bi: true, academicCert: true, professionalCert: false, cv: true, contract: true, photo: true }
  });

  // Local storage helper
  const saveRhState = (key: string, data: any) => {
    localStorage.setItem(`tf_rh_${sId}_${key}`, JSON.stringify(data));
  };

  // 1. Initial Load & Seeding
  useEffect(() => {
    const keyPrefix = `tf_rh_${sId}_`;

    const loadOrSeed = <T,>(key: string, seed: T[]): T[] => {
      const stored = localStorage.getItem(keyPrefix + key);
      if (stored) {
        try {
          return JSON.parse(stored);
        } catch {
          return seed;
        }
      }
      localStorage.setItem(keyPrefix + key, JSON.stringify(seed));
      return seed;
    };

    const seedDepartments: RH_Department[] = [
      { id: 'direcao', name: 'Direção Geral', icon: '🏛️', head: 'Dr. António Manuel', budget: 1500000 },
      { id: 'pedagogica', name: 'Direção Pedagógica', icon: '🎓', head: 'Dra. Maria da Conceição', budget: 3500000 },
      { id: 'secretaria', name: 'Secretaria & Atendimento', icon: '📝', head: 'Juliana Pires', budget: 900000 },
      { id: 'financeiro', name: 'Contabilidade & Tesouraria', icon: '💰', head: 'Carlos Eduardo', budget: 1200000 },
      { id: 'rh', name: 'Recursos Humanos', icon: '👥', head: 'Ana Paula Santos', budget: 800000 },
      { id: 'informatica', name: 'Tecnologia & Informática', icon: '💻', head: 'Eng. Nelson Costa', budget: 1100000 },
      { id: 'seguranca', name: 'Segurança & Vigilância', icon: '🛡️', head: 'Comandante Bento', budget: 700000 },
      { id: 'limpeza', name: 'Apoio & Limpeza', icon: '🧹', head: 'Teresa Silva', budget: 500000 }
    ];

    const seedRoles: RH_Role[] = [
      { name: 'Diretor Geral', baseSalary: 450000, category: 'Direção', requirements: 'Mestrado em Gestão Escolar' },
      { name: 'Vice-Diretor Pedagógico', baseSalary: 380000, category: 'Direção', requirements: 'Licenciatura em Ciências da Educação' },
      { name: 'Coordenador Pedagógico', baseSalary: 320000, category: 'Docência', requirements: 'Licenciatura ou Especialização' },
      { name: 'Professor', baseSalary: 280000, category: 'Docência', requirements: 'Licenciatura ou Bacharelato com Agregação' },
      { name: 'Secretário', baseSalary: 180000, category: 'Administrativo', requirements: 'Ensino Médio / Superior' },
      { name: 'Técnico Administrativo', baseSalary: 150000, category: 'Administrativo', requirements: 'Ensino Médio Técnico' },
      { name: 'Contabilista', baseSalary: 290000, category: 'Administrativo', requirements: 'Licenciatura em Contabilidade' },
      { name: 'Técnico de Informática', baseSalary: 220000, category: 'Administrativo', requirements: 'Formação Técnica em Redes/Hardware' },
      { name: 'Vigilante', baseSalary: 120000, category: 'Apoio Operacional', requirements: 'Ensino Básico e Formação de Segurança' },
      { name: 'Auxiliar de Limpeza', baseSalary: 95000, category: 'Apoio Operacional', requirements: 'Ensino Primário / Básico' }
    ];

    const seedEmployees: RH_Employee[] = [
      {
        id: 'emp-1',
        name: 'Dr. António Manuel',
        biNumber: '001234567LA089',
        birthDate: '1984-05-15',
        gender: 'Masculino',
        civilStatus: 'Casado(a)',
        nationality: 'Angolana',
        address: 'Benfica',
        municipio: 'Belas',
        province: 'Luanda',
        phone: '923112233',
        whatsapp: '923112233',
        email: 'antonio.manuel@escola.ao',
        photoUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
        employeeNum: 'FUNC-001',
        role: 'Diretor Geral',
        departmentId: 'direcao',
        workArea: 'Administração',
        admissionDate: '2021-02-01',
        contractType: 'Efetivo',
        workScheduleId: 'sch-geral',
        status: 'Ativo',
        docs: { bi: true, academicCert: true, professionalCert: true, cv: true, contract: true, photo: true }
      },
      {
        id: 'emp-2',
        name: 'Dra. Maria da Conceição',
        biNumber: '009876543LA012',
        birthDate: '1989-10-22',
        gender: 'Feminino',
        civilStatus: 'Solteiro(a)',
        nationality: 'Angolana',
        address: 'Maianga',
        municipio: 'Luanda',
        province: 'Luanda',
        phone: '924556677',
        whatsapp: '924556677',
        email: 'maria.conceicao@escola.ao',
        photoUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150',
        employeeNum: 'FUNC-002',
        role: 'Coordenador Pedagógico',
        departmentId: 'pedagogica',
        workArea: 'Coordenação',
        admissionDate: '2022-09-01',
        contractType: 'Efetivo',
        workScheduleId: 'sch-geral',
        status: 'Ativo',
        docs: { bi: true, academicCert: true, professionalCert: true, cv: true, contract: true, photo: true }
      },
      {
        id: 'emp-3',
        name: 'Manuel Augusto',
        biNumber: '003214569LA077',
        birthDate: '1992-03-08',
        gender: 'Masculino',
        civilStatus: 'Casado(a)',
        nationality: 'Angolana',
        address: 'Talatona',
        municipio: 'Talatona',
        province: 'Luanda',
        phone: '912334455',
        whatsapp: '912334455',
        email: 'manuel.augusto@escola.ao',
        photoUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150',
        employeeNum: 'FUNC-003',
        role: 'Professor',
        departmentId: 'pedagogica',
        workArea: 'Ensino',
        admissionDate: '2023-01-15',
        contractType: 'Temporário',
        workScheduleId: 'sch-manhas',
        status: 'Ativo',
        docs: { bi: true, academicCert: true, professionalCert: false, cv: true, contract: true, photo: true }
      },
      {
        id: 'emp-4',
        name: 'Juliana Pires',
        biNumber: '004455661LA033',
        birthDate: '1995-12-05',
        gender: 'Feminino',
        civilStatus: 'Solteiro(a)',
        nationality: 'Angolana',
        address: 'Viana Vila',
        municipio: 'Viana',
        province: 'Luanda',
        phone: '933990011',
        whatsapp: '933990011',
        email: 'juliana.pires@escola.ao',
        photoUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
        employeeNum: 'FUNC-004',
        role: 'Secretário',
        departmentId: 'secretaria',
        workArea: 'Atendimento',
        admissionDate: '2024-03-01',
        contractType: 'Efetivo',
        workScheduleId: 'sch-geral',
        status: 'Ativo',
        docs: { bi: true, academicCert: true, professionalCert: true, cv: true, contract: true, photo: true }
      }
    ];

    const seedSchedules: WorkSchedule[] = [
      { id: 'sch-geral', name: 'Administrativo Geral', entry: '08:00', exit: '16:00', interval: '12:00-13:00', workDays: ['Seg', 'Ter', 'Qua', 'Qui', 'Sex'], shift: 'Geral', toleranceMinutes: 15 },
      { id: 'sch-manhas', name: 'Turno da Manhã (Docência)', entry: '07:00', exit: '12:30', interval: '09:30-10:00', workDays: ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'], shift: 'Manhã', toleranceMinutes: 10 },
      { id: 'sch-tardes', name: 'Turno da Tarde (Docência)', entry: '13:00', exit: '18:30', interval: '15:30-16:00', workDays: ['Seg', 'Ter', 'Qua', 'Qui', 'Sex'], shift: 'Tarde', toleranceMinutes: 10 }
    ];

    const seedAttendance: AttendanceRecord[] = [
      { id: 'att-1', employeeId: 'emp-1', date: new Date().toISOString().split('T')[0], entryTime: '07:55', exitTime: '16:05', status: 'Presente' },
      { id: 'att-2', employeeId: 'emp-2', date: new Date().toISOString().split('T')[0], entryTime: '08:10', exitTime: '16:00', status: 'Presente' },
      { id: 'att-3', employeeId: 'emp-3', date: new Date().toISOString().split('T')[0], entryTime: '06:55', exitTime: '12:30', status: 'Presente' },
      { id: 'att-4', employeeId: 'emp-4', date: new Date().toISOString().split('T')[0], entryTime: '08:00', exitTime: '16:00', status: 'Presente' }
    ];

    const seedVacations: VacationRecord[] = [
      { id: 'vac-1', employeeId: 'emp-3', startDate: '2026-08-01', endDate: '2026-08-30', days: 30, status: 'Aprovado', notes: 'Férias de Verão regulamentares' }
    ];

    const seedLeaves: LeaveRecord[] = [
      { id: 'leave-1', employeeId: 'emp-4', type: 'Médica', startDate: '2026-07-10', endDate: '2026-07-12', reason: 'Repouso clínico com atestado', approved: true }
    ];

    const seedReviews: PerformanceReview[] = [
      {
        id: 'rev-1',
        employeeId: 'emp-3',
        date: '2026-06-20',
        reviewer: 'Dra. Maria da Conceição',
        responsibility: 5,
        punctuality: 4,
        organization: 5,
        relationships: 4,
        technicalCompetence: 5,
        overall: 5,
        finalGrade: 4.6,
        comments: 'Excelente educador, sempre engajado no desenvolvimento das atividades pedagógicas da instituição.',
        goals: 'Liderar o clube de ciências escolar'
      }
    ];

    const currentMonth = new Date().toISOString().substring(0, 7);
    const seedPayroll: PayrollRecord[] = [
      { id: 'pay-1', employeeId: 'emp-1', month: currentMonth, baseSalary: 450000, allowance: 40000, performanceBonus: 20000, extraHours: 0, inssDeduction: 13500, irtDeduction: 31500, otherDeductions: 0, netSalary: 465000, isPaid: true },
      { id: 'pay-2', employeeId: 'emp-2', month: currentMonth, baseSalary: 380000, allowance: 30000, performanceBonus: 15000, extraHours: 0, inssDeduction: 11400, irtDeduction: 26600, otherDeductions: 0, netSalary: 387000, isPaid: true },
      { id: 'pay-3', employeeId: 'emp-3', month: currentMonth, baseSalary: 280000, allowance: 25000, performanceBonus: 0, extraHours: 15000, inssDeduction: 8400, irtDeduction: 19600, otherDeductions: 0, netSalary: 292000, isPaid: true },
      { id: 'pay-4', employeeId: 'emp-4', month: currentMonth, baseSalary: 180000, allowance: 20000, performanceBonus: 0, extraHours: 0, inssDeduction: 5400, irtDeduction: 0, otherDeductions: 0, netSalary: 194600, isPaid: true }
    ];

    const seedContracts: RH_Contract[] = [
      { id: 'con-1', employeeId: 'emp-1', type: 'Efetivo', startDate: '2021-02-01', endDate: '2031-02-01', salary: 450000, status: 'Ativo', notes: 'Contrato com dedicação exclusiva' },
      { id: 'con-2', employeeId: 'emp-2', type: 'Efetivo', startDate: '2022-09-01', endDate: '2032-09-01', salary: 380000, status: 'Ativo', notes: 'Quadro definitivo' },
      { id: 'con-3', employeeId: 'emp-3', type: 'Temporário', startDate: '2023-01-15', endDate: '2026-12-15', salary: 280000, status: 'Ativo', notes: 'Ano letivo corrente' },
      { id: 'con-4', employeeId: 'emp-4', type: 'Efetivo', startDate: '2024-03-01', endDate: '2029-03-01', salary: 180000, status: 'Ativo', notes: 'Quadro administrativo' }
    ];

    const seedTrainings: TrainingProgram[] = [
      {
        id: 'train-1',
        title: 'Metodologias Ativas e Inteligência Artificial no Ensino',
        instructor: 'Prof. Dr. Mateus Cardoso',
        date: '2026-09-10',
        hours: 24,
        status: 'Agendado',
        participants: ['emp-2', 'emp-3']
      },
      {
        id: 'train-2',
        title: 'Gestão de Atendimento e Eficiência Administrativa',
        instructor: 'Dra. Carla Antunes',
        date: '2026-08-25',
        hours: 16,
        status: 'Em Curso',
        participants: ['emp-4']
      }
    ];

    const seedAnnouncements: RH_Announcement[] = [
      {
        id: 'ann-1',
        title: 'Reunião de Alinhamento Pedagógico & Início do Trimestre',
        content: 'Prezados colaboradores docentes e administrativos, convocamos todos para a conferência geral preparatória do trimestre no auditório principal às 09:00.',
        date: new Date().toISOString().split('T')[0],
        author: 'Direção Geral',
        targetDept: 'ALL',
        isUrgent: true
      },
      {
        id: 'ann-2',
        title: 'Entrega dos Relatórios de Atividades Trimestrais',
        content: 'Recordamos a todos os professores e colaboradores que o prazo limite para submissão dos relatórios de atividades é a próxima sexta-feira.',
        date: new Date().toISOString().split('T')[0],
        author: 'Coordenação Pedagógica',
        targetDept: 'pedagogica',
        isUrgent: false
      }
    ];

    const storedSettings = localStorage.getItem(keyPrefix + 'settings');
    if (storedSettings) {
      try {
        setSettings(JSON.parse(storedSettings));
      } catch {
        // default remains
      }
    }

    setEmployees(loadOrSeed('employees', seedEmployees));
    setDepartments(loadOrSeed('departments', seedDepartments));
    setRolesList(loadOrSeed('roles', seedRoles));
    setSchedules(loadOrSeed('schedules', seedSchedules));
    setAttendance(loadOrSeed('attendance', seedAttendance));
    setVacations(loadOrSeed('vacations', seedVacations));
    setLeaves(loadOrSeed('leaves', seedLeaves));
    setReviews(loadOrSeed('reviews', seedReviews));
    setPayroll(loadOrSeed('payroll', seedPayroll));
    setContracts(loadOrSeed('contracts', seedContracts));
    setTrainings(loadOrSeed('trainings', seedTrainings));
    setAnnouncements(loadOrSeed('announcements', seedAnnouncements));
  }, [sId]);

  // ==========================================
  // HANDLERS FOR THE 15 OPERATIONAL TOOLS
  // ==========================================

  // 1. Employee Handlers
  const handleSaveEmployee = (e: React.FormEvent) => {
    e.preventDefault();
    if (!admissionForm.name || !admissionForm.role || !admissionForm.email) {
      showToast('Por favor, preencha os campos obrigatórios (Nome, Cargo, Email).', 'error');
      return;
    }

    let updatedList: RH_Employee[];

    if (editingEmployee) {
      // Edit
      updatedList = employees.map(emp =>
        emp.id === editingEmployee.id ? ({ ...emp, ...admissionForm } as RH_Employee) : emp
      );
      setEmployees(updatedList);
      saveRhState('employees', updatedList);
      addAuditLog('Documentos', 'Edição de Funcionário', `Atualizou os dados de ${admissionForm.name}`);
      showToast(`Colaborador ${admissionForm.name} atualizado com sucesso!`);
    } else {
      // Create new
      const newId = `emp-${Date.now()}`;
      const employeeNum = `FUNC-${String(employees.length + 1).padStart(3, '0')}`;
      const newEmp: RH_Employee = {
        ...(admissionForm as RH_Employee),
        id: newId,
        employeeNum,
        photoUrl:
          admissionForm.photoUrl ||
          `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(admissionForm.name || 'avatar')}`,
        status: admissionForm.status || 'Ativo',
        docs: admissionForm.docs || { bi: true, academicCert: true, professionalCert: false, cv: true, contract: true, photo: true }
      };

      updatedList = [...employees, newEmp];
      setEmployees(updatedList);
      saveRhState('employees', updatedList);

      // Auto create Contract
      const newContract: RH_Contract = {
        id: `con-${Date.now()}`,
        employeeId: newId,
        type: (admissionForm.contractType || 'Efetivo') as any,
        startDate: admissionForm.admissionDate || new Date().toISOString().split('T')[0],
        endDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000 * 3).toISOString().split('T')[0],
        salary: rolesList.find(r => r.name === admissionForm.role)?.baseSalary || 200000,
        status: 'Ativo',
        notes: 'Contrato de admissão gerado automaticamente'
      };
      const updatedContracts = [...contracts, newContract];
      setContracts(updatedContracts);
      saveRhState('contracts', updatedContracts);

      // Sincronizar com Professores se for Docente
      if (admissionForm.role === 'Professor') {
        const newTeacher: Teacher = {
          id: `teacher-${Date.now()}`,
          name: admissionForm.name || '',
          schoolId: sId,
          email: admissionForm.email || '',
          whatsapp: admissionForm.whatsapp || '',
          password: admissionForm.biNumber ? admissionForm.biNumber.substring(0, 6) : '123456',
          assignments: []
        };
        const updatedTeachers = [...teachers, newTeacher];
        setTeachers(updatedTeachers);
        localStorage.setItem(`tf_teachers_${sId}`, JSON.stringify(updatedTeachers));
        saveTeacherToFirestore(sId, newTeacher);
      }

      // Sincronizar com Quadro de Membros de Departamento
      const newDepMember: DepartmentMember = {
        id: `depm-${Date.now()}`,
        departmentId: admissionForm.departmentId || 'pedagogica',
        name: admissionForm.name || '',
        role: admissionForm.role || '',
        email: admissionForm.email || '',
        phone: admissionForm.phone || '',
        password: admissionForm.biNumber ? admissionForm.biNumber.substring(0, 6) : '123456'
      };
      const updatedDepMembers = [...depMembers, newDepMember];
      setDepMembers(updatedDepMembers);
      localStorage.setItem(`tf_dep_members_${sId}`, JSON.stringify(updatedDepMembers));

      addAuditLog('Documentos', 'Admissão de Colaborador', `Admitiu ${newEmp.name} como ${newEmp.role}`);
      showToast(`Colaborador ${newEmp.name} cadastrado com sucesso! Nº: ${employeeNum}`);
    }

    setShowAdmissionModal(false);
    setEditingEmployee(null);
  };

  const handleDeleteEmployee = (id: string, name: string) => {
    if (window.confirm(`Tem a certeza que deseja remover ${name} do quadro de funcionários?`)) {
      const updated = employees.filter(e => e.id !== id);
      setEmployees(updated);
      saveRhState('employees', updated);
      addAuditLog('Documentos', 'Remoção de Colaborador', `Removeu o funcionário ${name}`);
      showToast(`Funcionário ${name} removido do sistema.`, 'info');
    }
  };

  // 2. Department Handlers
  const handleSaveDepartment = (dept: RH_Department) => {
    const exists = departments.some(d => d.id === dept.id);
    let updated: RH_Department[];
    if (exists) {
      updated = departments.map(d => (d.id === dept.id ? dept : d));
      showToast(`Departamento "${dept.name}" atualizado.`);
    } else {
      updated = [...departments, dept];
      showToast(`Departamento "${dept.name}" criado com sucesso!`);
    }
    setDepartments(updated);
    saveRhState('departments', updated);
    addAuditLog('Documentos', 'Gestão de Departamentos', `Salvou o departamento ${dept.name}`);
  };

  const handleDeleteDepartment = (id: string, name: string) => {
    if (window.confirm(`Deseja remover o departamento "${name}"?`)) {
      const updated = departments.filter(d => d.id !== id);
      setDepartments(updated);
      saveRhState('departments', updated);
      showToast(`Departamento "${name}" removido.`, 'info');
    }
  };

  // 3. Role Handlers
  const handleSaveRole = (role: RH_Role) => {
    const exists = rolesList.some(r => r.name.toLowerCase() === role.name.toLowerCase());
    let updated: RH_Role[];
    if (exists) {
      updated = rolesList.map(r => (r.name.toLowerCase() === role.name.toLowerCase() ? role : r));
      showToast(`Cargo "${role.name}" atualizado.`);
    } else {
      updated = [...rolesList, role];
      showToast(`Novo cargo "${role.name}" cadastrado!`);
    }
    setRolesList(updated);
    saveRhState('roles', updated);
    addAuditLog('Documentos', 'Gestão de Cargos', `Configurou o cargo ${role.name}`);
  };

  const handleDeleteRole = (name: string) => {
    if (window.confirm(`Deseja remover o cargo "${name}"?`)) {
      const updated = rolesList.filter(r => r.name !== name);
      setRolesList(updated);
      saveRhState('roles', updated);
      showToast(`Cargo "${name}" removido.`, 'info');
    }
  };

  // 4. Schedule Handlers
  const handleSaveSchedule = (sch: WorkSchedule) => {
    const exists = schedules.some(s => s.id === sch.id);
    let updated: WorkSchedule[];
    if (exists) {
      updated = schedules.map(s => (s.id === sch.id ? sch : s));
      showToast(`Escala "${sch.name}" atualizada.`);
    } else {
      updated = [...schedules, sch];
      showToast(`Nova escala "${sch.name}" adicionada!`);
    }
    setSchedules(updated);
    saveRhState('schedules', updated);
    addAuditLog('Documentos', 'Gestão de Horários', `Salvou a escala ${sch.name}`);
  };

  const handleDeleteSchedule = (id: string, name: string) => {
    if (window.confirm(`Deseja remover a escala "${name}"?`)) {
      const updated = schedules.filter(s => s.id !== id);
      setSchedules(updated);
      saveRhState('schedules', updated);
      showToast(`Escala "${name}" removida.`, 'info');
    }
  };

  // 5. Attendance Handlers
  const handleSaveAttendance = (record: AttendanceRecord) => {
    const exists = attendance.some(a => a.id === record.id);
    let updated: AttendanceRecord[];
    if (exists) {
      updated = attendance.map(a => (a.id === record.id ? record : a));
    } else {
      updated = [...attendance, record];
    }
    setAttendance(updated);
    saveRhState('attendance', updated);
    showToast('Registo de ponto atualizado!');
  };

  const handleBulkMarkPresent = (date: string) => {
    const updated = [...attendance];
    employees.forEach(emp => {
      const existingIdx = updated.findIndex(a => a.employeeId === emp.id && a.date === date);
      if (existingIdx >= 0) {
        updated[existingIdx] = {
          ...updated[existingIdx],
          status: 'Presente',
          entryTime: '07:45',
          exitTime: '15:30'
        };
      } else {
        updated.push({
          id: `att-${Date.now()}-${emp.id}`,
          employeeId: emp.id,
          date,
          entryTime: '07:45',
          exitTime: '15:30',
          status: 'Presente'
        });
      }
    });
    setAttendance(updated);
    saveRhState('attendance', updated);
    showToast(`Presenças para ${date} confirmadas para todos os colaboradores!`);
  };

  // 6. Vacation Handlers
  const handleSaveVacation = (vac: VacationRecord) => {
    const updated = [...vacations, vac];
    setVacations(updated);
    saveRhState('vacations', updated);
    showToast('Plano de férias registado com sucesso!');
  };

  const handleUpdateVacationStatus = (id: string, status: VacationRecord['status']) => {
    const updated = vacations.map(v => (v.id === id ? { ...v, status } : v));
    setVacations(updated);
    saveRhState('vacations', updated);
    showToast(`Status de férias atualizado para "${status}".`);
  };

  // 7. Leave Handlers
  const handleSaveLeave = (leave: LeaveRecord) => {
    const updated = [...leaves, leave];
    setLeaves(updated);
    saveRhState('leaves', updated);
    showToast('Licença médica/dispensa registada com sucesso!');
  };

  const handleToggleLeaveApproval = (id: string) => {
    const updated = leaves.map(l => (l.id === id ? { ...l, approved: !l.approved } : l));
    setLeaves(updated);
    saveRhState('leaves', updated);
    showToast('Estado de autorização da licença atualizado!');
  };

  // 8. Performance Review Handlers
  const handleSaveReview = (rev: PerformanceReview) => {
    const exists = reviews.some(r => r.id === rev.id);
    let updated: PerformanceReview[];
    if (exists) {
      updated = reviews.map(r => (r.id === rev.id ? rev : r));
    } else {
      updated = [...reviews, rev];
    }
    setReviews(updated);
    saveRhState('reviews', updated);
    showToast('Avaliação de desempenho guardada com sucesso!');
  };

  const handleDeleteReview = (id: string) => {
    if (window.confirm('Deseja eliminar esta avaliação de desempenho?')) {
      const updated = reviews.filter(r => r.id !== id);
      setReviews(updated);
      saveRhState('reviews', updated);
      showToast('Avaliação eliminada.', 'info');
    }
  };

  // 9. Payroll Handlers
  const handleSavePayrollRecord = (record: PayrollRecord) => {
    const exists = payroll.some(p => p.id === record.id);
    let updated: PayrollRecord[];
    if (exists) {
      updated = payroll.map(p => (p.id === record.id ? record : p));
    } else {
      updated = [...payroll, record];
    }
    setPayroll(updated);
    saveRhState('payroll', updated);
    showToast('Ajustes na folha salarial guardados com sucesso!');
  };

  const handleProcessMonthlyPayroll = (month: string) => {
    const newPayrollList = [...payroll.filter(p => p.month !== month)];
    employees.forEach(emp => {
      const roleObj = rolesList.find(r => r.name === emp.role);
      const baseSalary = roleObj ? roleObj.baseSalary : 150000;
      const allowance = 25000; // Alimentação + Transporte
      const performanceBonus = 0;
      const extraHours = 0;
      const inssDeduction = Math.round(baseSalary * 0.03); // 3% INSS
      const irtDeduction = baseSalary > 200000 ? Math.round((baseSalary - 200000) * 0.1) : 0;
      const otherDeductions = 0;
      const netSalary = baseSalary + allowance + performanceBonus + extraHours - (inssDeduction + irtDeduction + otherDeductions);

      newPayrollList.push({
        id: `pay-${month}-${emp.id}`,
        employeeId: emp.id,
        month,
        baseSalary,
        allowance,
        performanceBonus,
        extraHours,
        inssDeduction,
        irtDeduction,
        otherDeductions,
        netSalary: Math.max(0, netSalary),
        isPaid: true
      });
    });

    setPayroll(newPayrollList);
    saveRhState('payroll', newPayrollList);
    addAuditLog('Propinas', 'Processamento Salarial', `Processou a folha de vencimentos de ${month}`);
    showToast(`Folha salarial de ${month} processada para ${employees.length} colaboradores!`);
  };

  // 10. Contract Handlers
  const handleSaveContract = (con: RH_Contract) => {
    const exists = contracts.some(c => c.id === con.id);
    let updated: RH_Contract[];
    if (exists) {
      updated = contracts.map(c => (c.id === con.id ? con : c));
    } else {
      updated = [...contracts, con];
    }
    setContracts(updated);
    saveRhState('contracts', updated);
    showToast('Contrato registado com sucesso!');
  };

  const handleRenewContract = (id: string, newEndDate: string, newSalary?: number) => {
    const updated = contracts.map(c => {
      if (c.id === id) {
        return {
          ...c,
          endDate: newEndDate,
          salary: newSalary || c.salary,
          status: 'Ativo' as const
        };
      }
      return c;
    });
    setContracts(updated);
    saveRhState('contracts', updated);
    showToast('Contrato renovado com sucesso!');
  };

  // 11. Training Handlers
  const handleSaveTraining = (t: TrainingProgram) => {
    const exists = trainings.some(item => item.id === t.id);
    let updated: TrainingProgram[];
    if (exists) {
      updated = trainings.map(item => (item.id === t.id ? t : item));
    } else {
      updated = [...trainings, t];
    }
    setTrainings(updated);
    saveRhState('trainings', updated);
    showToast('Ação de capacitação / formação guardada com sucesso!');
  };

  const handleToggleTrainingParticipant = (trainingId: string, empId: string) => {
    const updated = trainings.map(t => {
      if (t.id === trainingId) {
        const isEnrolled = t.participants.includes(empId);
        const newParticipants = isEnrolled
          ? t.participants.filter(id => id !== empId)
          : [...t.participants, empId];
        return { ...t, participants: newParticipants };
      }
      return t;
    });
    setTrainings(updated);
    saveRhState('trainings', updated);
    showToast('Lista de participantes na formação atualizada!');
  };

  const handleDeleteTraining = (id: string) => {
    if (window.confirm('Deseja cancelar esta ação de formação?')) {
      const updated = trainings.filter(t => t.id !== id);
      setTrainings(updated);
      saveRhState('trainings', updated);
      showToast('Formação removida.', 'info');
    }
  };

  // 12. Announcement Handlers
  const handleSaveAnnouncement = (a: RH_Announcement) => {
    const updated = [a, ...announcements];
    setAnnouncements(updated);
    saveRhState('announcements', updated);
    addAuditLog('Documentos', 'Publicação de Comunicado', `Publicou circular "${a.title}"`);
    showToast('Comunicado emitido e afixado no mural institucional!');
  };

  const handleDeleteAnnouncement = (id: string) => {
    if (window.confirm('Deseja arquivar/remover este comunicado?')) {
      const updated = announcements.filter(a => a.id !== id);
      setAnnouncements(updated);
      saveRhState('announcements', updated);
      showToast('Comunicado removido.', 'info');
    }
  };

  // 13. Settings Handler
  const handleSaveSettings = (newSettings: RH_Settings) => {
    setSettings(newSettings);
    localStorage.setItem(`tf_rh_${sId}_settings`, JSON.stringify(newSettings));
    addAuditLog('Documentos', 'Configurações de RH', 'Alterou os parâmetros e encargos fiscais do RH');
    showToast('Parâmetros de Recursos Humanos guardados com sucesso!');
  };

  const handleOpenAdmission = () => {
    setEditingEmployee(null);
    setAdmissionForm({
      name: '',
      biNumber: '',
      birthDate: '1990-01-01',
      gender: 'Masculino',
      civilStatus: 'Solteiro(a)',
      nationality: 'Angolana',
      address: 'Luanda',
      municipio: 'Belas',
      province: 'Luanda',
      phone: '923000000',
      whatsapp: '923000000',
      email: '',
      photoUrl: '',
      role: rolesList[0]?.name || 'Professor',
      departmentId: departments[0]?.id || 'pedagogica',
      workArea: 'Ensino',
      admissionDate: new Date().toISOString().split('T')[0],
      contractType: 'Efetivo',
      workScheduleId: schedules[0]?.id || 'sch-geral',
      status: 'Ativo',
      docs: { bi: true, academicCert: true, professionalCert: false, cv: true, contract: true, photo: true }
    });
    setShowAdmissionModal(true);
  };

  const handleEditEmployee = (emp: RH_Employee) => {
    setEditingEmployee(emp);
    setAdmissionForm({ ...emp });
    setShowAdmissionModal(true);
  };

  const handleAdmitCandidate = (cand: TeacherCandidate) => {
    // Open admission modal with candidate's details pre-filled
    setEditingEmployee(null);
    setAdmissionForm({
      name: cand.fullName,
      biNumber: cand.biNumber || '',
      birthDate: '1990-01-01',
      gender: 'Masculino',
      civilStatus: 'Solteiro(a)',
      nationality: 'Angolana',
      address: cand.address || cand.city || 'Luanda',
      municipio: cand.city || 'Belas',
      province: cand.province || 'Luanda',
      phone: cand.phone || cand.whatsapp || '923000000',
      whatsapp: cand.whatsapp || cand.phone || '923000000',
      email: cand.email || '',
      photoUrl: cand.photoUrl || '',
      role: 'Professor',
      departmentId: departments[0]?.id || 'pedagogica',
      workArea: `Ensino - ${cand.subjects.slice(0, 3).join(', ')}`,
      admissionDate: new Date().toISOString().split('T')[0],
      contractType: 'Determinado',
      workScheduleId: schedules[0]?.id || 'sch-geral',
      status: 'Ativo',
      docs: { bi: true, academicCert: true, professionalCert: true, cv: true, contract: false, photo: true }
    });
    setShowAdmissionModal(true);
    showToast(`Dados de ${cand.fullName} carregados para admissão.`);
  };

  const tabList = [
    { id: 'dashboard', name: 'Painel Geral', icon: <BarChart2 className="w-4 h-4" /> },
    { id: 'recruitment', name: 'Banco de Professores', icon: <UserPlus className="w-4 h-4 text-emerald-500" /> },
    { id: 'employees', name: 'Funcionários', icon: <Users className="w-4 h-4" /> },
    { id: 'departments', name: 'Departamentos', icon: <Shield className="w-4 h-4" /> },
    { id: 'roles', name: 'Cargos', icon: <Briefcase className="w-4 h-4" /> },
    { id: 'schedules', name: 'Horários', icon: <Clock className="w-4 h-4" /> },
    { id: 'attendance', name: 'Presenças', icon: <CheckCircle className="w-4 h-4" /> },
    { id: 'vacations', name: 'Férias', icon: <Calendar className="w-4 h-4" /> },
    { id: 'leaves', name: 'Licenças', icon: <FileText className="w-4 h-4" /> },
    { id: 'reviews', name: 'Avaliações', icon: <Award className="w-4 h-4" /> },
    { id: 'payroll', name: 'Folha Salarial', icon: <CreditCard className="w-4 h-4" /> },
    { id: 'contracts', name: 'Contratos', icon: <FileCheck className="w-4 h-4" /> },
    { id: 'training', name: 'Formações', icon: <BookOpen className="w-4 h-4" /> },
    { id: 'announcements', name: 'Comunicados', icon: <Bell className="w-4 h-4" /> },
    { id: 'reports', name: 'Relatórios', icon: <FileDown className="w-4 h-4" /> },
    { id: 'settings', name: 'Configurações', icon: <Settings className="w-4 h-4" /> }
  ] as const;

  return (
    <div className="grid lg:grid-cols-12 gap-8 animate-fade-in" id="rh-console-panel">
      {/* FLASH TOAST NOTIFICATION */}
      {notification && (
        <div
          className={`fixed top-6 right-6 z-50 px-6 py-4 rounded-2xl shadow-2xl border text-xs font-black uppercase flex items-center gap-3 transition-all animate-bounce ${
            notification.type === 'error'
              ? 'bg-red-900 text-white border-red-700'
              : notification.type === 'info'
              ? 'bg-slate-900 text-white border-slate-700'
              : 'bg-emerald-900 text-white border-emerald-700'
          }`}
        >
          <span>{notification.type === 'error' ? '⚠️' : '✅'}</span>
          <span>{notification.message}</span>
        </div>
      )}

      {/* LEFT NAVIGATION COLUMN (3 COLS) */}
      <div className="lg:col-span-3 space-y-6">
        <div className="bg-white p-6 rounded-[2.5rem] shadow-xl border border-gray-100">
          <div className="flex items-center gap-3 mb-6 pb-4 border-b">
            <span className="text-3xl">👥</span>
            <div>
              <h2 className="text-sm font-black text-gray-900 uppercase tracking-tight">Recursos Humanos</h2>
              <p className="text-[9px] text-gray-400 font-bold uppercase tracking-wider">Módulo Operacional</p>
            </div>
          </div>

          <div className="space-y-1">
            {tabList.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveSubTab(tab.id as any)}
                className={`w-full flex items-center gap-3 p-3.5 rounded-xl text-left font-black text-[10px] uppercase tracking-wider transition-all cursor-pointer ${
                  activeSubTab === tab.id
                    ? 'bg-gray-900 text-white shadow-md'
                    : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
                }`}
              >
                {tab.icon}
                <span>{tab.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* LOGGED IN MEMBER PRIVILEGES */}
        <div className="bg-slate-900 p-6 rounded-[2rem] text-white">
          <p className="text-[9px] text-indigo-400 font-black uppercase tracking-widest">Nível de Acesso</p>
          <p className="text-sm font-black mt-1 uppercase">
            {user?.role === 'CEO' ? '👑 Administrador CEO' : user?.role === 'SCHOOL' ? '🏫 Direção Escolar' : '👥 Staff de RH'}
          </p>
          <p className="text-[10px] text-gray-400 font-medium mt-3 leading-relaxed">
            {user?.role === 'CEO'
              ? 'Acesso irrestrito a todas as ferramentas operacionais de RH.'
              : 'Gestão institucional do quadro docente e administrativo com auditoria ativa.'}
          </p>
        </div>
      </div>

      {/* RIGHT WORK AREA CONTENT (9 COLS) */}
      <div className="lg:col-span-9 space-y-6">
        {/* 1. Painel Geral */}
        {activeSubTab === 'dashboard' && (
          <RhDashboardTab
            employees={employees}
            departmentsList={departments}
            payroll={payroll}
            attendance={attendance}
            vacations={vacations}
            leaves={leaves}
            contracts={contracts}
            onNavigate={tab => setActiveSubTab(tab as any)}
            onOpenAdmission={handleOpenAdmission}
            onOpenAttendance={() => setActiveSubTab('attendance')}
            onOpenPayroll={() => setActiveSubTab('payroll')}
            onOpenAnnouncement={() => setActiveSubTab('announcements')}
          />
        )}

        {/* 1.5 Banco de Professores & Recrutamento */}
        {activeSubTab === 'recruitment' && (
          <TeacherRecruitmentConsole
            school={{
              id: sId,
              name: user?.schoolName || settings.schoolName || 'Escola Institucional',
              province: settings.schoolName ? 'Luanda' : 'Luanda'
            } as any}
            teachers={teachers}
            onAdmitTeacher={handleAdmitCandidate}
          />
        )}

        {/* 2. Funcionários */}
        {activeSubTab === 'employees' && (
          <RhEmployeesTab
            employees={employees}
            departmentsList={departments}
            schedules={schedules}
            onOpenAdmissionModal={handleOpenAdmission}
            onEditEmployee={handleEditEmployee}
            onDeleteEmployee={handleDeleteEmployee}
            onViewEmployeeDetails={emp => setViewingEmployeeDetails(emp)}
          />
        )}

        {/* 3. Departamentos */}
        {activeSubTab === 'departments' && (
          <RhDepartmentsTab
            departments={departments}
            employees={employees}
            onSaveDepartment={handleSaveDepartment}
            onDeleteDepartment={handleDeleteDepartment}
          />
        )}

        {/* 4. Cargos */}
        {activeSubTab === 'roles' && (
          <RhRolesTab
            roles={rolesList}
            employees={employees}
            onSaveRole={handleSaveRole}
            onDeleteRole={handleDeleteRole}
          />
        )}

        {/* 5. Horários */}
        {activeSubTab === 'schedules' && (
          <RhSchedulesTab
            schedules={schedules}
            employees={employees}
            onSaveSchedule={handleSaveSchedule}
            onDeleteSchedule={handleDeleteSchedule}
          />
        )}

        {/* 6. Presenças */}
        {activeSubTab === 'attendance' && (
          <RhAttendanceTab
            attendance={attendance}
            employees={employees}
            onSaveAttendance={handleSaveAttendance}
            onBulkMarkPresent={handleBulkMarkPresent}
          />
        )}

        {/* 7. Férias */}
        {activeSubTab === 'vacations' && (
          <RhVacationsTab
            vacations={vacations}
            employees={employees}
            onSaveVacation={handleSaveVacation}
            onUpdateStatus={handleUpdateVacationStatus}
          />
        )}

        {/* 8. Licenças */}
        {activeSubTab === 'leaves' && (
          <RhLeavesTab
            leaves={leaves}
            employees={employees}
            onSaveLeave={handleSaveLeave}
            onToggleApproval={handleToggleLeaveApproval}
          />
        )}

        {/* 9. Avaliações */}
        {activeSubTab === 'reviews' && (
          <RhReviewsTab
            reviews={reviews}
            employees={employees}
            currentUser={user}
            onSaveReview={handleSaveReview}
            onDeleteReview={handleDeleteReview}
          />
        )}

        {/* 10. Folha Salarial */}
        {activeSubTab === 'payroll' && (
          <RhPayrollTab
            payroll={payroll}
            employees={employees}
            rolesList={rolesList}
            onSavePayrollRecord={handleSavePayrollRecord}
            onProcessMonthlyPayroll={handleProcessMonthlyPayroll}
            onPrintPayslip={rec => setViewingPayslip(rec)}
          />
        )}

        {/* 11. Contratos */}
        {activeSubTab === 'contracts' && (
          <RhContractsTab
            contracts={contracts}
            employees={employees}
            onSaveContract={handleSaveContract}
            onRenewContract={handleRenewContract}
          />
        )}

        {/* 12. Formações */}
        {activeSubTab === 'training' && (
          <RhTrainingTab
            trainings={trainings}
            employees={employees}
            onSaveTraining={handleSaveTraining}
            onToggleParticipant={handleToggleTrainingParticipant}
            onDeleteTraining={handleDeleteTraining}
          />
        )}

        {/* 13. Comunicados */}
        {activeSubTab === 'announcements' && (
          <RhAnnouncementsTab
            announcements={announcements}
            currentUser={user}
            onSaveAnnouncement={handleSaveAnnouncement}
            onDeleteAnnouncement={handleDeleteAnnouncement}
          />
        )}

        {/* 14. Relatórios */}
        {activeSubTab === 'reports' && (
          <RhReportsTab
            employees={employees}
            departments={departments}
            rolesList={rolesList}
            payroll={payroll}
            attendance={attendance}
            vacations={vacations}
            reviews={reviews}
            contracts={contracts}
            institutionName={settings.schoolName}
          />
        )}

        {/* 15. Configurações */}
        {activeSubTab === 'settings' && (
          <RhSettingsTab
            settings={settings}
            onSaveSettings={handleSaveSettings}
          />
        )}
      </div>

      {/* ==================== ADMISSION / EDIT EMPLOYEE MODAL ==================== */}
      {showAdmissionModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-white rounded-[2.5rem] shadow-2xl border border-gray-100 max-w-4xl w-full p-8 relative space-y-6 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b pb-4">
              <div>
                <h3 className="text-xl font-black text-gray-900 uppercase">
                  {editingEmployee ? 'Editar Dados do Colaborador' : 'Nova Ficha de Admissão de Pessoal'}
                </h3>
                <p className="text-xs text-gray-400 font-bold uppercase">
                  Registo institucional de Recursos Humanos e enquadramento funcional
                </p>
              </div>
              <button
                onClick={() => setShowAdmissionModal(false)}
                className="p-2 bg-gray-100 hover:bg-gray-200 rounded-full text-gray-700 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEmployee} className="space-y-6">
              {/* SECTION: DADOS PESSOAIS */}
              <div className="space-y-4">
                <h4 className="text-xs font-black text-indigo-600 uppercase tracking-widest border-b pb-2">
                  1. Identificação & Dados Pessoais
                </h4>

                <div className="grid md:grid-cols-3 gap-4">
                  <div className="md:col-span-2">
                    <label className="text-[10px] font-black text-gray-400 uppercase block mb-1">Nome Completo</label>
                    <input
                      type="text"
                      required
                      value={admissionForm.name || ''}
                      onChange={e => setAdmissionForm({ ...admissionForm, name: e.target.value })}
                      className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none font-bold text-gray-800 text-xs focus:bg-white focus:ring-2 focus:ring-indigo-500"
                      placeholder="Ex: Dr. Manuel dos Santos"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-gray-400 uppercase block mb-1">Nº do Bilhete de Identidade</label>
                    <input
                      type="text"
                      required
                      value={admissionForm.biNumber || ''}
                      onChange={e => setAdmissionForm({ ...admissionForm, biNumber: e.target.value })}
                      className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none font-bold text-gray-800 text-xs focus:bg-white focus:ring-2 focus:ring-indigo-500 font-mono"
                      placeholder="Ex: 001234567LA045"
                    />
                  </div>
                </div>

                <div className="grid md:grid-cols-4 gap-4">
                  <div>
                    <label className="text-[10px] font-black text-gray-400 uppercase block mb-1">Data de Nascimento</label>
                    <input
                      type="date"
                      value={admissionForm.birthDate || '1990-01-01'}
                      onChange={e => setAdmissionForm({ ...admissionForm, birthDate: e.target.value })}
                      className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none font-bold text-gray-800 text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-gray-400 uppercase block mb-1">Género</label>
                    <select
                      value={admissionForm.gender || 'Masculino'}
                      onChange={e => setAdmissionForm({ ...admissionForm, gender: e.target.value as any })}
                      className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none font-bold text-gray-800 text-xs cursor-pointer"
                    >
                      <option value="Masculino">Masculino</option>
                      <option value="Feminino">Feminino</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-gray-400 uppercase block mb-1">Estado Civil</label>
                    <select
                      value={admissionForm.civilStatus || 'Solteiro(a)'}
                      onChange={e => setAdmissionForm({ ...admissionForm, civilStatus: e.target.value as any })}
                      className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none font-bold text-gray-800 text-xs cursor-pointer"
                    >
                      <option value="Solteiro(a)">Solteiro(a)</option>
                      <option value="Casado(a)">Casado(a)</option>
                      <option value="Divorciado(a)">Divorciado(a)</option>
                      <option value="Viúvo(a)">Viúvo(a)</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-gray-400 uppercase block mb-1">Nacionalidade</label>
                    <input
                      type="text"
                      value={admissionForm.nationality || 'Angolana'}
                      onChange={e => setAdmissionForm({ ...admissionForm, nationality: e.target.value })}
                      className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none font-bold text-gray-800 text-xs"
                    />
                  </div>
                </div>

                <div className="grid md:grid-cols-3 gap-4">
                  <div>
                    <label className="text-[10px] font-black text-gray-400 uppercase block mb-1">Telefone Principal</label>
                    <input
                      type="text"
                      value={admissionForm.phone || ''}
                      onChange={e => setAdmissionForm({ ...admissionForm, phone: e.target.value })}
                      className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none font-bold text-gray-800 text-xs"
                      placeholder="923000000"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-gray-400 uppercase block mb-1">WhatsApp</label>
                    <input
                      type="text"
                      value={admissionForm.whatsapp || ''}
                      onChange={e => setAdmissionForm({ ...admissionForm, whatsapp: e.target.value })}
                      className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none font-bold text-gray-800 text-xs"
                      placeholder="923000000"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-gray-400 uppercase block mb-1">Email Institucional</label>
                    <input
                      type="email"
                      required
                      value={admissionForm.email || ''}
                      onChange={e => setAdmissionForm({ ...admissionForm, email: e.target.value })}
                      className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none font-bold text-gray-800 text-xs"
                      placeholder="nome@escola.ao"
                    />
                  </div>
                </div>
              </div>

              {/* SECTION: ENQUADRAMENTO PROFISSIONAL */}
              <div className="space-y-4">
                <h4 className="text-xs font-black text-indigo-600 uppercase tracking-widest border-b pb-2">
                  2. Enquadramento Funcional & Carreira
                </h4>

                <div className="grid md:grid-cols-3 gap-4">
                  <div>
                    <label className="text-[10px] font-black text-gray-400 uppercase block mb-1">Cargo / Função</label>
                    <select
                      value={admissionForm.role || 'Professor'}
                      onChange={e => setAdmissionForm({ ...admissionForm, role: e.target.value })}
                      className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none font-bold text-gray-800 text-xs cursor-pointer"
                    >
                      {rolesList.map((r, i) => (
                        <option key={i} value={r.name}>
                          {r.name} ({r.baseSalary.toLocaleString()} Kz)
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-gray-400 uppercase block mb-1">Departamento</label>
                    <select
                      value={admissionForm.departmentId || 'pedagogica'}
                      onChange={e => setAdmissionForm({ ...admissionForm, departmentId: e.target.value })}
                      className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none font-bold text-gray-800 text-xs cursor-pointer"
                    >
                      {departments.map(d => (
                        <option key={d.id} value={d.id}>
                          {d.icon} {d.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-gray-400 uppercase block mb-1">Área de Atuação</label>
                    <input
                      type="text"
                      value={admissionForm.workArea || 'Geral'}
                      onChange={e => setAdmissionForm({ ...admissionForm, workArea: e.target.value })}
                      className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none font-bold text-gray-800 text-xs"
                      placeholder="Ex: Ensino Médio, Contabilidade"
                    />
                  </div>
                </div>

                <div className="grid md:grid-cols-4 gap-4">
                  <div>
                    <label className="text-[10px] font-black text-gray-400 uppercase block mb-1">Data de Admissão</label>
                    <input
                      type="date"
                      value={admissionForm.admissionDate || ''}
                      onChange={e => setAdmissionForm({ ...admissionForm, admissionDate: e.target.value })}
                      className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none font-bold text-gray-800 text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-gray-400 uppercase block mb-1">Tipo de Contrato</label>
                    <select
                      value={admissionForm.contractType || 'Efetivo'}
                      onChange={e => setAdmissionForm({ ...admissionForm, contractType: e.target.value })}
                      className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none font-bold text-gray-800 text-xs cursor-pointer"
                    >
                      <option value="Efetivo">Efetivo</option>
                      <option value="Temporário">Temporário</option>
                      <option value="Estágio">Estágio</option>
                      <option value="Prestação Serviços">Prestação Serviços</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-gray-400 uppercase block mb-1">Escala de Horário</label>
                    <select
                      value={admissionForm.workScheduleId || 'sch-geral'}
                      onChange={e => setAdmissionForm({ ...admissionForm, workScheduleId: e.target.value })}
                      className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none font-bold text-gray-800 text-xs cursor-pointer"
                    >
                      {schedules.map(s => (
                        <option key={s.id} value={s.id}>
                          {s.name} ({s.entry} - {s.exit})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-gray-400 uppercase block mb-1">Estado Funcional</label>
                    <select
                      value={admissionForm.status || 'Ativo'}
                      onChange={e => setAdmissionForm({ ...admissionForm, status: e.target.value as any })}
                      className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none font-bold text-gray-800 text-xs cursor-pointer"
                    >
                      <option value="Ativo">Ativo</option>
                      <option value="Inativo">Inativo</option>
                      <option value="Férias">Férias</option>
                      <option value="Afastado">Afastado</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* SECTION: CHECKLIST DE DOCUMENTOS */}
              <div className="space-y-4">
                <h4 className="text-xs font-black text-indigo-600 uppercase tracking-widest border-b pb-2">
                  3. Dossier & Documentação Entregue
                </h4>

                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {[
                    { label: 'Bilhete de Identidade (B.I.)', key: 'bi' },
                    { label: 'Certificados Académicos', key: 'academicCert' },
                    { label: 'Certificados Profissionais', key: 'professionalCert' },
                    { label: 'Curriculum Vitae (C.V.)', key: 'cv' },
                    { label: 'Contrato Assinado', key: 'contract' },
                    { label: 'Fotografias Tipo Passe', key: 'photo' }
                  ].map(doc => (
                    <label
                      key={doc.key}
                      className="flex items-center gap-2 p-3 bg-gray-50 hover:bg-gray-100 rounded-xl cursor-pointer text-xs font-bold text-gray-700"
                    >
                      <input
                        type="checkbox"
                        checked={admissionForm.docs?.[doc.key as keyof typeof admissionForm.docs] || false}
                        onChange={e =>
                          setAdmissionForm({
                            ...admissionForm,
                            docs: {
                              ...(admissionForm.docs || {
                                bi: false,
                                academicCert: false,
                                professionalCert: false,
                                cv: false,
                                contract: false,
                                photo: false
                              }),
                              [doc.key]: e.target.checked
                            }
                          })
                        }
                        className="w-4 h-4 rounded text-indigo-600 focus:ring-0"
                      />
                      <span>{doc.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t">
                <button
                  type="button"
                  onClick={() => setShowAdmissionModal(false)}
                  className="px-6 py-3.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-2xl font-black text-xs uppercase transition-all"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-8 py-3.5 bg-gray-900 hover:bg-black text-white rounded-2xl font-black text-xs uppercase tracking-wider shadow-lg transition-all"
                >
                  {editingEmployee ? 'Guardar Alterações 💾' : 'Concluir Admissão 📝'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================== VIEW EMPLOYEE DOSSIER MODAL ==================== */}
      {viewingEmployeeDetails && (
        <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-white rounded-[2.5rem] shadow-2xl border border-gray-100 max-w-2xl w-full p-8 relative space-y-6 max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setViewingEmployeeDetails(null)}
              className="absolute top-6 right-6 p-2 bg-gray-100 hover:bg-gray-200 rounded-full text-gray-700 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-4 border-b pb-6">
              <img
                src={viewingEmployeeDetails.photoUrl}
                alt={viewingEmployeeDetails.name}
                className="w-20 h-20 rounded-2xl object-cover border-2 border-indigo-100 shadow-md"
              />
              <div>
                <span className="text-[10px] font-black bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full uppercase font-mono">
                  {viewingEmployeeDetails.employeeNum}
                </span>
                <h3 className="text-xl font-black text-gray-900 uppercase mt-1">{viewingEmployeeDetails.name}</h3>
                <p className="text-xs text-gray-400 font-bold uppercase">
                  {viewingEmployeeDetails.role} • {departments.find(d => d.id === viewingEmployeeDetails.departmentId)?.name}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs">
              <div className="p-4 bg-gray-50 rounded-2xl space-y-1">
                <p className="text-[9px] font-black text-gray-400 uppercase">Bilhete de Identidade</p>
                <p className="font-bold text-gray-800 font-mono">{viewingEmployeeDetails.biNumber}</p>
              </div>
              <div className="p-4 bg-gray-50 rounded-2xl space-y-1">
                <p className="text-[9px] font-black text-gray-400 uppercase">Data de Nascimento</p>
                <p className="font-bold text-gray-800">{viewingEmployeeDetails.birthDate}</p>
              </div>
              <div className="p-4 bg-gray-50 rounded-2xl space-y-1">
                <p className="text-[9px] font-black text-gray-400 uppercase">Telefone / WhatsApp</p>
                <p className="font-bold text-gray-800">{viewingEmployeeDetails.phone || viewingEmployeeDetails.whatsapp}</p>
              </div>
              <div className="p-4 bg-gray-50 rounded-2xl space-y-1">
                <p className="text-[9px] font-black text-gray-400 uppercase">Email Institucional</p>
                <p className="font-bold text-gray-800">{viewingEmployeeDetails.email}</p>
              </div>
            </div>

            <div className="p-4 bg-indigo-50/50 rounded-2xl border border-indigo-100 space-y-3">
              <h4 className="text-xs font-black text-indigo-900 uppercase">Documentos & Dossier Funcional</h4>
              <div className="grid grid-cols-2 gap-2 text-xs">
                {Object.entries(viewingEmployeeDetails.docs || {}).map(([k, v]) => (
                  <div key={k} className="flex items-center gap-2">
                    <span className={v ? 'text-emerald-600 font-bold' : 'text-red-500 font-bold'}>
                      {v ? '✓' : '✗'}
                    </span>
                    <span className="text-gray-700 capitalize font-medium">
                      {k === 'bi'
                        ? 'B.I.'
                        : k === 'academicCert'
                        ? 'Cert. Académico'
                        : k === 'professionalCert'
                        ? 'Cert. Profissional'
                        : k === 'cv'
                        ? 'Curriculum'
                        : k === 'contract'
                        ? 'Contrato'
                        : 'Foto'}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t">
              <button
                onClick={() => {
                  setViewingEmployeeDetails(null);
                  handleEditEmployee(viewingEmployeeDetails);
                }}
                className="px-6 py-3 bg-gray-900 hover:bg-black text-white rounded-xl text-xs font-black uppercase shadow-md transition-all"
              >
                Editar Ficha
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================== PAYSLIP PRINT MODAL ==================== */}
      {viewingPayslip && (
        <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-white rounded-[2.5rem] shadow-2xl border border-gray-100 max-w-lg w-full p-8 relative space-y-6">
            <button
              onClick={() => setViewingPayslip(null)}
              className="absolute top-6 right-6 p-2 bg-gray-100 hover:bg-gray-200 rounded-full text-gray-700 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Receipt layout print optimized */}
            <div className="border border-slate-200 p-6 rounded-2xl space-y-6 text-slate-800" id="payslip-print-view">
              <div className="text-center pb-4 border-b">
                <h3 className="font-black text-base uppercase">Recibo de Vencimento</h3>
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">{settings.schoolName}</p>
                <p className="text-[10px] text-gray-400 mt-1">Mês de Referência: {viewingPayslip.month}</p>
              </div>

              {/* Employee and company info */}
              <div className="grid grid-cols-2 gap-4 text-xs">
                <div>
                  <p className="text-[9px] font-black text-gray-400 uppercase">Instituição</p>
                  <p className="font-bold text-gray-900 mt-0.5">{settings.schoolName}</p>
                  <p className="text-gray-400">NIF: {settings.nif}</p>
                </div>
                <div>
                  <p className="text-[9px] font-black text-gray-400 uppercase">Funcionário</p>
                  <p className="font-bold text-gray-900 mt-0.5">
                    {employees.find(e => e.id === viewingPayslip.employeeId)?.name || 'Colaborador'}
                  </p>
                  <p className="text-gray-400">
                    Cargo: {employees.find(e => e.id === viewingPayslip.employeeId)?.role || 'Docente'}
                  </p>
                </div>
              </div>

              {/* Items detail list */}
              <div className="space-y-2 pt-2">
                <p className="text-[9px] font-black text-gray-400 uppercase tracking-wider">Discriminação de Rendimentos & Descontos</p>

                <div className="space-y-1.5 text-xs">
                  <div className="flex justify-between p-2 bg-gray-50 rounded">
                    <span>Vencimento Base</span>
                    <span className="font-bold">{(viewingPayslip.baseSalary || 0).toLocaleString()} Kz</span>
                  </div>
                  <div className="flex justify-between p-2 bg-gray-50 rounded text-emerald-600">
                    <span>Subsídio de Alimentação / Transporte</span>
                    <span className="font-bold">+{(viewingPayslip.allowance || 0).toLocaleString()} Kz</span>
                  </div>
                  {viewingPayslip.performanceBonus > 0 && (
                    <div className="flex justify-between p-2 bg-gray-50 rounded text-emerald-600">
                      <span>Bónus de Desempenho</span>
                      <span className="font-bold">+{(viewingPayslip.performanceBonus || 0).toLocaleString()} Kz</span>
                    </div>
                  )}
                  {viewingPayslip.extraHours > 0 && (
                    <div className="flex justify-between p-2 bg-gray-50 rounded text-emerald-600">
                      <span>Horas Extraordinárias</span>
                      <span className="font-bold">+{(viewingPayslip.extraHours || 0).toLocaleString()} Kz</span>
                    </div>
                  )}
                  <div className="flex justify-between p-2 bg-gray-50 rounded text-red-500">
                    <span>Retenção INSS (3%)</span>
                    <span className="font-bold">-{(viewingPayslip.inssDeduction || 0).toLocaleString()} Kz</span>
                  </div>
                  {viewingPayslip.irtDeduction > 0 && (
                    <div className="flex justify-between p-2 bg-gray-50 rounded text-red-500">
                      <span>Imposto s/ Rendimento de Trabalho (IRT)</span>
                      <span className="font-bold">-{(viewingPayslip.irtDeduction || 0).toLocaleString()} Kz</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Total salary net */}
              <div className="pt-4 border-t flex justify-between items-center">
                <div>
                  <p className="text-[9px] font-black text-gray-400 uppercase">Total Líquido a Receber</p>
                  <p className="text-xl font-black text-indigo-950">{(viewingPayslip.netSalary || 0).toLocaleString()} Kz</p>
                </div>
                <span className="text-[10px] bg-emerald-100 text-emerald-800 px-3 py-1 rounded font-black uppercase">
                  Liquidado ✓
                </span>
              </div>

              {/* Signatures */}
              <div className="grid grid-cols-2 gap-4 text-center text-[10px] pt-6 border-t border-dashed">
                <div>
                  <div className="h-8 border-b border-gray-300"></div>
                  <p className="mt-1 text-gray-400 uppercase">{settings.rhDirector || 'O Diretor de RH'}</p>
                </div>
                <div>
                  <div className="h-8 border-b border-gray-300"></div>
                  <p className="mt-1 text-gray-400 uppercase">Assinatura do Colaborador</p>
                </div>
              </div>
            </div>

            <div className="flex gap-3 justify-end pt-2">
              <button
                onClick={() => {
                  window.print();
                }}
                className="px-5 py-3 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 rounded-xl text-xs font-black uppercase transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-4 h-4" /> Imprimir Recibo
              </button>
              <button
                onClick={() => setViewingPayslip(null)}
                className="px-5 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl text-xs font-black uppercase transition-all cursor-pointer"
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
