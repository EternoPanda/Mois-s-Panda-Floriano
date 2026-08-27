
export enum UserRole {
  CEO = 'CEO',
  SCHOOL = 'SCHOOL',
  SCHOOL_ADMIN = 'SCHOOL_ADMIN',
  TEACHER = 'TEACHER',
  STUDENT = 'STUDENT',
  GUARDIAN = 'GUARDIAN',
  MEMBER = 'MEMBER'
}

export type EducationLevel = 'Iniciação' | 'Ensino Primário' | 'Ensino Secundário' | 'Médio';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  schoolId?: string;
  studentId?: string;
  password?: string;
  avatarUrl?: string;
  departmentId?: string;
  isMember?: boolean;
}

export interface School {
  id: string;
  name: string;
  email: string;
  whatsapp: string;
  password?: string;
  status: 'active' | 'blocked';
  plan: 'Básico' | 'Profissional' | 'Premium';
  createdAt: string;
  iban?: string;
  paymentMethods?: string;

  // Proprietário ou Gerente Responsável
  ownerName?: string;
  ownerPhone?: string;
  ownerEmail?: string;
  ownerNif?: string;

  // Localização Exata
  province?: string;
  municipality?: string;
  neighborhood?: string;
  address?: string;
}

export interface TeacherAssignment {
  level: EducationLevel;
  grade: string;
  course?: string;
  subjects: string[];
}

export interface Teacher {
  id: string;
  name: string;
  schoolId: string;
  email: string;
  whatsapp: string;
  password?: string;
  assignments: TeacherAssignment[];
}

export interface Student {
  id: string;
  name: string;
  schoolId: string;
  level: EducationLevel;
  grade: string;
  course?: string;
  academicYear: string;
  cardId: string;
  password?: string;
  fatherName: string;
  motherName: string;
  parentPhone: string;
  parentPhoneSecondary?: string;
  parentPassword?: string;
  progress: number;
  status: 'active' | 'inactive';
  
  // New personal and academic data fields requested by the user
  gender?: 'Masculino' | 'Feminino';
  birthDate?: string;
  nationality?: string;
  birthPlace?: string;
  province?: string;
  biNumber?: string;
  biIssueDate?: string;
  biExpiryDate?: string;
  biIssuedBy?: string;
  address?: string;
  disability?: string;
  profession?: string;
  email?: string;
  religiousBelief?: string;
  religionChurch?: string;
  
  // Guardian & Academic options
  guardianType?: string;
  guardianRelationship?: string;
  noGuardian?: boolean;
  guardianTypeSecondary?: string;
  guardianRelationshipSecondary?: string;
  noGuardianSecondary?: boolean;
  studentPhone?: string;
  nif?: string;
  processNumber?: string;
  originSchool?: string;
  entryYear?: string;
  observations?: string;
  isReenrollment?: boolean;
}

export interface Message {
  id: string;
  fromId: string;
  toId: string; 
  senderName: string;
  senderRole?: UserRole;
  content: string;
  date: string;
  read: boolean;
  type: 'announcement' | 'event' | 'chat';
  targetAudience?: 'Parents' | 'Students' | 'All';
  isGlobal?: boolean; // Se visível para outras escolas
  schoolId?: string;
}

export interface FinanceRecord {
  id: string;
  schoolId: string;
  type: 'Propina' | 'Folha de Prova' | 'Boletim' | 'Configuração';
  category: 'Pagamento de Propinas' | 'Pagamento de Folha de Provas' | 'Pagamento de Boletim de Notas' | 'Configuração de Pagamento';
  amount: number;
  date: string;
  studentName?: string;
  status: 'pago' | 'pendente';
}

export interface AttendanceRecord {
  id: string;
  studentId: string;
  studentName: string;
  date: string;
  status: 'present' | 'absent' | 'late';
  grade: string;
  level: EducationLevel;
}

export interface DepartmentMember {
  id: string;
  departmentId: string;
  name: string;
  role: string;
  email: string;
  phone: string;
  password?: string;
}

export interface DemoRequest {
  id: string;
  schoolName: string;
  responsibleName: string;
  role: string;
  email: string;
  whatsapp: string;
  province: string;
  estimatedStudents: number;
  message?: string;
  status: 'pending' | 'contacted' | 'approved' | 'rejected';
  createdAt: string;
}

export const SYSTEM_CLASSES_BY_CATEGORY = [
  {
    category: '🧒 Educação Pré-Escolar (Iniciação)',
    classes: ['Creche (Opcional)', 'Pré I', 'Pré II', 'Iniciação']
  },
  {
    category: '🏫 Ensino Primário',
    classes: ['1ª Classe', '2ª Classe', '3ª Classe', '4ª Classe', '5ª Classe', '6ª Classe']
  },
  {
    category: '📘 I Ciclo do Ensino Secundário',
    classes: ['7ª Classe', '8ª Classe', '9ª Classe']
  },
  {
    category: '🎓 II Ciclo do Ensino Secundário',
    classes: ['10ª Classe', '11ª Classe', '12ª Classe', '13ª Classe (Técnico 4 Anos)']
  },
  {
    category: '🎓 Ensino Superior (Universidades)',
    classes: ['1º Ano / Licenciatura', '2º Ano / Licenciatura', '3º Ano / Licenciatura', '4º Ano / Licenciatura', '5º Ano / Licenciatura', 'Mestrado / Pós-Graduação']
  }
];

export const SYSTEM_COURSES_BY_CATEGORY = [
  {
    category: 'Geral',
    courses: ['Geral / Não Aplicável', 'Ensino Geral (Liceu)']
  },
  {
    category: '📖 Ensino Geral (Liceu)',
    courses: [
      'Ciências Físicas e Biológicas',
      'Ciências Económicas e Jurídicas',
      'Ciências Humanas',
      'Artes Visuais',
      'Línguas e Literatura'
    ]
  },
  {
    category: '💻 Informática & Tecnologia',
    courses: [
      'Técnico de Informática',
      'Programação',
      'Redes de Computadores',
      'Sistemas Informáticos',
      'Desenvolvimento de Software',
      'Manutenção Informática'
    ]
  },
  {
    category: '💰 Gestão, Economia & Comércio',
    courses: [
      'Contabilidade',
      'Gestão Empresarial',
      'Administração',
      'Economia',
      'Finanças',
      'Comércio'
    ]
  },
  {
    category: '🏥 Saúde & Enfermagem',
    courses: [
      'Enfermagem Geral',
      'Análises Clínicas',
      'Farmácia',
      'Saúde Pública',
      'Fisioterapia',
      'Radiologia',
      'Estomatologia'
    ]
  },
  {
    category: '⚙️ Engenharia & Indústria',
    courses: [
      'Eletricidade',
      'Eletrónica',
      'Eletromecânica',
      'Mecânica',
      'Mecânica Industrial',
      'Mecatrónica',
      'Construção Civil',
      'Topografia',
      'Arquitetura',
      'Desenho de Construção'
    ]
  },
  {
    category: '🚗 Transportes & Logística',
    courses: [
      'Mecânica Automóvel',
      'Condução Auto',
      'Logística',
      'Gestão de Transportes'
    ]
  },
  {
    category: '🌾 Agricultura, Pecuária & Ambiente',
    courses: [
      'Agropecuária',
      'Agronomia',
      'Produção Animal',
      'Produção Vegetal',
      'Florestas',
      'Gestão Ambiental'
    ]
  },
  {
    category: '🖥️ Telecomunicações',
    courses: [
      'Telecomunicações',
      'Redes de Comunicação',
      'Sistemas de Comunicação'
    ]
  },
  {
    category: '🏨 Hotelaria, Restauração & Turismo',
    courses: [
      'Hotelaria',
      'Turismo',
      'Restauração',
      'Cozinha e Pastelaria'
    ]
  },
  {
    category: '🎨 Artes',
    courses: [
      'Música',
      'Dança',
      'Teatro',
      'Artes Plásticas',
      'Design Gráfico'
    ]
  },
  {
    category: '🧵 Moda & Têxtil',
    courses: [
      'Corte e Costura',
      'Design de Moda',
      'Confecção Têxtil'
    ]
  },
  {
    category: '⚡ Energia',
    courses: [
      'Energias Renováveis',
      'Instalações Elétricas',
      'Energia Solar'
    ]
  },
  {
    category: '🏭 Indústria',
    courses: [
      'Soldadura',
      'Metalomecânica',
      'Produção Industrial'
    ]
  },
  {
    category: '🧪 Ciências & Laboratório',
    courses: [
      'Laboratório',
      'Química Industrial',
      'Biotecnologia'
    ]
  },
  {
    category: '🛡️ Segurança',
    courses: [
      'Segurança no Trabalho',
      'Proteção Civil'
    ]
  },
  {
    category: '💼 Administração Pública',
    courses: [
      'Administração Pública',
      'Gestão Documental',
      'Recursos Humanos'
    ]
  },
  {
    category: '🎓 Ensino Superior (Faculdades)',
    courses: [
      'Medicina',
      'Direito',
      'Engenharia',
      'Economia',
      'Ciências Sociais',
      'Psicologia',
      'Educação',
      'Enfermagem Superior',
      'Informática Superior',
      'Arquitetura Superior',
      'Ciências Agrárias',
      'Ciências da Saúde',
      'Ciências Naturais',
      'Letras',
      'Gestão Superior',
      'Administração Superior',
      'Contabilidade Superior',
      'Relações Internacionais',
      'Comunicação Social',
      'Turismo Superior',
      'Farmácia Superior',
      'Odontologia',
      'Veterinária',
      'Geologia',
      'Petróleo',
      'Minas'
    ]
  }
];

export type CandidateAcademicDegree = 
  | 'Ensino Médio Pedagógico (Magistério / IMEL)'
  | 'Bacharelado'
  | 'Licenciatura'
  | 'Pós-Graduação'
  | 'Mestrado'
  | 'Doutoramento'
  | 'Outro';

export type CandidateStatus = 'available' | 'under_review' | 'interview' | 'shortlisted' | 'hired' | 'archived';

export type SchoolDocumentCategory =
  | 'bi_passaporte'
  | 'certificado_habilitacoes'
  | 'atestado_medico'
  | 'comprovativo_pagamento'
  | 'trabalho_prova'
  | 'foto_tipo_passe'
  | 'justificativo_falta'
  | 'contrato_declaracao'
  | 'outro';

export interface ScannedPage {
  id: string;
  dataUrl: string; // Base64 image
  filterApplied?: 'original' | 'document_bw' | 'magic_color' | 'grayscale';
  rotation?: number; // 0, 90, 180, 270
  timestamp: string;
}

export interface SchoolDocument {
  id: string;
  schoolId: string;
  title: string;
  category: SchoolDocumentCategory;
  categoryLabel: string;
  studentId?: string;
  studentName?: string;
  teacherId?: string;
  teacherName?: string;
  uploaderId: string;
  uploaderName: string;
  uploaderRole: UserRole;
  pages: ScannedPage[];
  notes?: string;
  status: 'pending' | 'verified' | 'rejected' | 'archived';
  verifiedBy?: string;
  verifiedAt?: string;
  createdAt: string;
  fileSizeEstimateKb?: number;
  syncStatus?: 'synced' | 'pending' | 'local';
}

export interface TeacherCandidate {
  id: string;
  protocolNumber: string; // Ex: CAND-2026-9812
  fullName: string;
  email: string;
  whatsapp: string;
  gender: 'Masculino' | 'Feminino' | 'Outro';
  birthDate?: string;
  province: string;
  municipality?: string;
  address?: string;
  
  // Academic & Pedagogical background
  academicDegree: CandidateAcademicDegree;
  institutionName: string; // Ex: ISCED Luanda, Universidade Agostinho Neto, IMEL
  courseGraduated: string; // Ex: Licenciatura em Ensino da Matemática
  graduationYear: string;
  
  // Teaching Preferences
  teachingLevels: EducationLevel[];
  subjects: string[];
  experienceYears: number;
  workRegime: 'Tempo Inteiro' | 'Tempo Parcial' | 'Turno da Manhã' | 'Turno da Tarde' | 'Turno da Noite' | 'Flexível';
  
  // Application Targets
  isGlobalApplication: boolean; // Aberta para todos os colégios da plataforma
  targetSchoolIds?: string[]; // IDs de colégios específicos
  targetSchoolNames?: string[];
  
  // Profile Bio & Expectations
  bio: string;
  skills?: string[]; // Competências e habilidades pedagógicas e técnicas
  salaryExpectation?: string;
  additionalCertificates?: string[];
  cvFileName?: string;
  cvUrl?: string;
  
  // Recruitment Tracking by Schools
  status: CandidateStatus;
  createdAt: string;
  updatedAt: string;
  schoolReviews?: {
    [schoolId: string]: {
      status: 'novo' | 'em_analise' | 'entrevista' | 'selecionado' | 'rejeitado' | 'contratado';
      internalNotes?: string;
      reviewedAt: string;
      rating?: number;
    }
  };
  schoolViews?: {
    schoolId: string;
    schoolName: string;
    viewedAt: string;
  }[];
  notifications?: {
    id: string;
    schoolId: string;
    schoolName: string;
    title: string;
    message: string;
    type: 'view' | 'interest' | 'interview' | 'hired';
    createdAt: string;
    read: boolean;
  }[];
}


