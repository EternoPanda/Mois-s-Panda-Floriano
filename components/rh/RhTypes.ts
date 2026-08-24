export interface RH_Employee {
  id: string;
  // Personal
  name: string;
  biNumber: string;
  birthDate: string;
  gender: 'Masculino' | 'Feminino';
  civilStatus: 'Solteiro(a)' | 'Casado(a)' | 'Divorciado(a)' | 'Viúvo(a)';
  nationality: string;
  address: string;
  municipio: string;
  province: string;
  phone: string;
  whatsapp: string;
  email: string;
  photoUrl: string;
  
  // Professional
  employeeNum: string;
  role: string;
  departmentId: string;
  workArea: string;
  admissionDate: string;
  contractType: string;
  workScheduleId: string;
  status: 'Ativo' | 'Inativo' | 'Férias' | 'Afastado';
  
  // Documents checklist
  docs: {
    bi: boolean;
    academicCert: boolean;
    professionalCert: boolean;
    cv: boolean;
    contract: boolean;
    photo: boolean;
  };
}

export interface WorkSchedule {
  id: string;
  name: string;
  entry: string;
  exit: string;
  interval: string;
  workDays: string[];
  shift: 'Manhã' | 'Tarde' | 'Noite' | 'Geral' | 'Integral';
  toleranceMinutes: number;
}

export interface AttendanceRecord {
  id: string;
  employeeId: string;
  date: string;
  entryTime: string;
  exitTime: string;
  status: 'Presente' | 'Falta' | 'Atraso' | 'Justificado';
  justification?: string;
}

export interface VacationRecord {
  id: string;
  employeeId: string;
  startDate: string;
  endDate: string;
  days: number;
  status: 'Pendente' | 'Aprovado' | 'Recusado' | 'Gozado';
  notes?: string;
}

export interface LeaveRecord {
  id: string;
  employeeId: string;
  type: 'Médica' | 'Maternidade' | 'Paternidade' | 'Luto' | 'Estudo' | 'Sem Vencimento';
  startDate: string;
  endDate: string;
  reason: string;
  approved: boolean;
}

export interface PerformanceReview {
  id: string;
  employeeId: string;
  date: string;
  reviewer: string;
  responsibility: number; // 1-5
  punctuality: number;    // 1-5
  organization: number;   // 1-5
  relationships: number;  // 1-5
  technicalCompetence: number; // 1-5
  overall: number;        // 1-5
  finalGrade: number;     // 1.0 - 5.0
  comments: string;
  goals?: string;
}

export interface PayrollRecord {
  id: string;
  employeeId: string;
  month: string; // e.g. "2026-08"
  baseSalary: number;
  allowance: number; // Alimentação / Transporte
  performanceBonus: number;
  extraHours: number;
  inssDeduction: number; // 3%
  irtDeduction: number;  // Imposto Rendimento Trabalho
  otherDeductions: number;
  netSalary: number;
  isPaid: boolean;
}

export interface RH_Contract {
  id: string;
  employeeId: string;
  type: 'Efetivo' | 'Temporário' | 'Estágio' | 'Prestação Serviços';
  startDate: string;
  endDate: string;
  salary: number;
  status: 'Ativo' | 'Expirado' | 'Suspenso';
  notes?: string;
}

export interface TrainingCourse {
  id: string;
  employeeId: string;
  courseName: string;
  institution: string;
  date: string;
  hours: number;
  hasCertificate: boolean;
}

export interface TrainingProgram {
  id: string;
  title: string;
  instructor: string;
  date: string;
  hours: number;
  status: 'Agendado' | 'Em Curso' | 'Concluído';
  participants: string[]; // employeeIds
}

export interface RhAnnouncement {
  id: string;
  title: string;
  content: string;
  target: string; // "Todos", "Professores", "Secretaria", etc.
  priority: 'Normal' | 'Importante' | 'Urgente';
  date: string;
  author: string;
}

export interface RH_Announcement {
  id: string;
  title: string;
  content: string;
  date: string;
  author: string;
  targetDept: string;
  isUrgent: boolean;
}

export interface RH_Role {
  name: string;
  baseSalary: number;
  category: 'Direção' | 'Docência' | 'Administrativo' | 'Apoio Operacional';
  requirements: string;
}

export interface RH_Department {
  id: string;
  name: string;
  icon: string;
  head: string;
  budget: number;
}

export interface RH_Settings {
  schoolName: string;
  rhDirector: string;
  nif: string;
  inssWorkerRate: number;
  inssEmployerRate: number;
  toleranceMinutes: number;
  paymentDay: number;
  fiscalYear: string;
}
