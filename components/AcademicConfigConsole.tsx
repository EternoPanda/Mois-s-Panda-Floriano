import React, { useState, useEffect } from 'react';
import { FirestoreBackupConsole } from './FirestoreBackupConsole';
import { 
  DollarSign, 
  FileText, 
  GraduationCap, 
  CheckCircle2, 
  Plus, 
  Edit3, 
  Trash2, 
  Copy, 
  Save, 
  Search, 
  Filter, 
  Calendar, 
  BookOpen, 
  Upload, 
  FileSpreadsheet, 
  Globe, 
  Lock, 
  Users, 
  Award, 
  X, 
  Check, 
  AlertCircle, 
  Clock, 
  ShieldCheck, 
  Sliders, 
  RefreshCw,
  Eye,
  FileCheck,
  ChevronRight,
  Sparkles,
  Database
} from 'lucide-react';

// ==================== TYPES ====================
export interface TuitionConfig {
  id: string;
  academicYear: string;
  gradeClass: string;
  course: string;
  enrollmentFee: number;
  monthlyTuitionFee: number;
  reportCardFee: number;
  certificateFee: number;
  declarationFee: number;
  specialExamFee: number;
  retakeExamFee: number;
  activityFee: number;
  financialRules: {
    dueDay: number;
    fineType: 'fixed' | 'percentage';
    fineValue: number;
    scholarshipDiscount: number;
    siblingDiscount: number;
    exemption: string;
    installmentsAllowed: boolean;
    maxInstallments: number;
  };
  createdAt: string;
  updatedAt: string;
}

export interface ExamSheetConfig {
  id: string;
  academicYear: string;
  gradeClass: string;
  course: string;
  classGroup: string;
  subject: string;
  teacherName: string;
  term: '1º Trimestre' | '2º Trimestre' | '3º Trimestre';
  evaluationType: 'Teste' | 'Prova' | 'Exame' | 'Avaliação Contínua' | 'Trabalho' | 'Recuperação';
  fileType: 'online' | 'docx' | 'pdf' | 'xlsx' | 'gdrive';
  fileName?: string;
  fileUrl?: string;
  onlineQuestions?: { id: string; question: string; points: number }[];
  visibility: {
    teacher: boolean;
    pedagogical: boolean;
    secretariat: boolean;
  };
  status: 'Rascunho' | 'Publicada' | 'Arquivada';
  createdAt: string;
}

export interface EnrollmentConfig {
  id: string;
  academicYear: string;
  startDate: string;
  endDate: string;
  status: 'Aberto' | 'Encerrado' | 'Pausado';
  availableClasses: string[];
  availableCourses: string[];
  maxStudentsPerClass: number;
  requiredDocuments: { id: string; name: string; required: boolean }[];
  createdAt: string;
}

export interface AcademicConfirmationItem {
  id: string;
  type: 'matriculas' | 'pagamentos' | 'documentos' | 'folhas_prova' | 'pautas';
  title: string;
  studentOrRef: string;
  academicYear: string;
  gradeClass: string;
  course?: string;
  details: string;
  status: 'Pendente' | 'Confirmado' | 'Rejeitado' | 'Correção Solicitada';
  requestedBy: string;
  createdAt: string;
  notes?: string;
}

interface AcademicConfigConsoleProps {
  schoolId: string;
  schoolName: string;
  userRole?: string;
  departmentId?: string;
  canManage?: boolean;
}

const CLASSES_LIST = [
  'Pré', '1ª Classe', '2ª Classe', '3ª Classe', '4ª Classe', '5ª Classe', 
  '6ª Classe', '7ª Classe', '8ª Classe', '9ª Classe', '10ª Classe', 
  '11ª Classe', '12ª Classe', '13ª Classe'
];

const COURSES_LIST = [
  'Ensino Geral',
  'Ciências Físicas e Biológicas',
  'Ciências Económicas e Jurídicas',
  'Informática',
  'Análises Clínicas',
  'Gestão de Empresas',
  'Contabilidade e Gestão',
  'Contabilidade',
  'Gestão',
  'Enfermagem',
  'Construção Civil',
  'Eletricidade',
  'Mecânica',
  'Telecomunicações',
  'Agropecuária',
  'Turismo',
  'Outro'
];

export const AcademicConfigConsole: React.FC<AcademicConfigConsoleProps> = ({
  schoolId,
  schoolName,
  userRole,
  departmentId,
  canManage = true
}) => {
  const [activeModule, setActiveModule] = useState<'propinas' | 'folhas_prova' | 'matriculas' | 'confirmacoes' | 'firestore_backup'>('propinas');

  // ==================== 1. PROPINAS STATE ====================
  const [tuitionConfigs, setTuitionConfigs] = useState<TuitionConfig[]>([]);
  const [selectedTuitionYear, setSelectedTuitionYear] = useState('all');
  const [selectedTuitionClass, setSelectedTuitionClass] = useState('10ª Classe');
  const [selectedTuitionCourse, setSelectedTuitionCourse] = useState('Informática');
  const [editingTuitionId, setEditingTuitionId] = useState<string | null>(null);
  const [itemToDelete, setItemToDelete] = useState<TuitionConfig | null>(null);
  const [deleteSuccessMsg, setDeleteSuccessMsg] = useState<string>('');
  
  const [tuitionForm, setTuitionForm] = useState<Partial<TuitionConfig>>({
    academicYear: '2026',
    gradeClass: '10ª Classe',
    course: 'Informática',
    enrollmentFee: 15000,
    monthlyTuitionFee: 25000,
    reportCardFee: 2500,
    certificateFee: 10000,
    declarationFee: 3000,
    specialExamFee: 5000,
    retakeExamFee: 4000,
    activityFee: 2000,
    financialRules: {
      dueDay: 10,
      fineType: 'percentage',
      fineValue: 10,
      scholarshipDiscount: 20,
      siblingDiscount: 10,
      exemption: 'Nenhuma',
      installmentsAllowed: true,
      maxInstallments: 3
    }
  });

  const [customCourseInput, setCustomCourseInput] = useState<string>('');
  const [duplicateCustomCourse, setDuplicateCustomCourse] = useState<string>('');
  const [duplicateModalOpen, setDuplicateModalOpen] = useState(false);
  const [targetDuplicateClass, setTargetDuplicateClass] = useState('11ª Classe');
  const [targetDuplicateCourse, setTargetDuplicateCourse] = useState('Informática');
  const [itemToDuplicate, setItemToDuplicate] = useState<TuitionConfig | null>(null);

  // ==================== 2. FOLHAS DE PROVA STATE ====================
  const [examSheets, setExamSheets] = useState<ExamSheetConfig[]>([]);
  const [examFormOpen, setExamFormOpen] = useState(false);
  const [examForm, setExamForm] = useState<Partial<ExamSheetConfig>>({
    academicYear: '2026',
    gradeClass: '10ª Classe',
    course: 'Informática',
    classGroup: 'Turma A',
    subject: 'Matemática',
    teacherName: 'Prof. António Silva',
    term: '1º Trimestre',
    evaluationType: 'Prova',
    fileType: 'pdf',
    fileName: '',
    visibility: {
      teacher: true,
      pedagogical: true,
      secretariat: true
    },
    status: 'Publicada'
  });
  const [selectedDriveFile, setSelectedDriveFile] = useState<string | null>(null);
  const [driveModalOpen, setDriveModalOpen] = useState(false);
  const [onlineQuestions, setOnlineQuestions] = useState<{ id: string; question: string; points: number }[]>([
    { id: '1', question: 'Calcule a derivada da função f(x) = 3x² + 5x - 2.', points: 5 },
    { id: '2', question: 'Explique o princípio fundamental da dinâmica de Newton.', points: 5 }
  ]);

  // ==================== 3. MATRÍCULAS STATE ====================
  const [enrollmentConfig, setEnrollmentConfig] = useState<EnrollmentConfig>({
    id: 'cfg-1',
    academicYear: '2026',
    startDate: '2026-01-15',
    endDate: '2026-03-31',
    status: 'Aberto',
    availableClasses: ['Pré', '1ª Classe', '7ª Classe', '10ª Classe', '11ª Classe', '12ª Classe'],
    availableCourses: ['Ensino Geral', 'Informática', 'Contabilidade', 'Enfermagem'],
    maxStudentsPerClass: 40,
    requiredDocuments: [
      { id: 'doc-1', name: 'Bilhete de Identidade / Cédula', required: true },
      { id: 'doc-2', name: 'Certidão de Nascimento', required: true },
      { id: 'doc-3', name: '4 Fotografias Tipo Passe', required: true },
      { id: 'doc-4', name: 'Cartão de Vacinação', required: true },
      { id: 'doc-5', name: 'Certificado de Habilitações', required: true },
      { id: 'doc-6', name: 'Declaração de Transferência com Notas', required: false },
      { id: 'doc-7', name: 'Comprovativo de Pagamento da Matrícula', required: true }
    ],
    createdAt: new Date().toISOString()
  });

  const [newDocName, setNewDocName] = useState('');

  // ==================== 4. CONFIRMAÇÕES ACADÉMICAS STATE ====================
  const [confirmations, setConfirmations] = useState<AcademicConfirmationItem[]>([]);
  const [confirmFilter, setConfirmFilter] = useState<'todos' | 'matriculas' | 'pagamentos' | 'documentos' | 'folhas_prova' | 'pautas'>('todos');
  const [confirmSearch, setConfirmSearch] = useState('');
  const [rejectionModalItem, setRejectionModalItem] = useState<AcademicConfirmationItem | null>(null);
  const [rejectionNote, setRejectionNote] = useState('');

  // 💰 Preço Global de Folhas de Prova da Secretaria
  const [examSheetPrice, setExamSheetPrice] = useState<number>(250);

  // ==================== INITIAL LOAD ====================
  useEffect(() => {
    const sId = schoolId || 'demo';

    // 0. Preço da Folha de Prova
    const savedFees = localStorage.getItem(`tf_school_fees_${sId}`);
    if (savedFees) {
      try {
        const parsed = JSON.parse(savedFees);
        if (parsed.folha_prova_preco !== undefined) {
          setExamSheetPrice(Number(parsed.folha_prova_preco));
        }
      } catch (e) {
        console.error(e);
      }
    }

    // 1. Propinas
    const savedPropinas = localStorage.getItem(`tf_academic_propinas_${sId}`);
    if (savedPropinas) {
      try {
        setTuitionConfigs(JSON.parse(savedPropinas));
      } catch (e) {
        console.error(e);
      }
    } else {
      const defaultPropinas: TuitionConfig[] = [
        {
          id: 'prop-1',
          academicYear: '2026',
          gradeClass: '10ª Classe',
          course: 'Informática',
          enrollmentFee: 20000,
          monthlyTuitionFee: 30000,
          reportCardFee: 2000,
          certificateFee: 12000,
          declarationFee: 3500,
          specialExamFee: 6000,
          retakeExamFee: 4500,
          activityFee: 2500,
          financialRules: {
            dueDay: 10,
            fineType: 'percentage',
            fineValue: 10,
            scholarshipDiscount: 25,
            siblingDiscount: 15,
            exemption: 'Nenhuma',
            installmentsAllowed: true,
            maxInstallments: 3
          },
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        },
        {
          id: 'prop-2',
          academicYear: '2026',
          gradeClass: '1ª Classe',
          course: 'Ensino Geral',
          enrollmentFee: 12000,
          monthlyTuitionFee: 18000,
          reportCardFee: 1500,
          certificateFee: 8000,
          declarationFee: 2500,
          specialExamFee: 4000,
          retakeExamFee: 3000,
          activityFee: 1500,
          financialRules: {
            dueDay: 5,
            fineType: 'fixed',
            fineValue: 2000,
            scholarshipDiscount: 30,
            siblingDiscount: 10,
            exemption: 'Nenhuma',
            installmentsAllowed: false,
            maxInstallments: 1
          },
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }
      ];
      setTuitionConfigs(defaultPropinas);
      localStorage.setItem(`tf_academic_propinas_${sId}`, JSON.stringify(defaultPropinas));
    }

    // 2. Folhas de Prova
    const savedExams = localStorage.getItem(`tf_academic_exams_${sId}`);
    if (savedExams) {
      try {
        setExamSheets(JSON.parse(savedExams));
      } catch (e) {
        console.error(e);
      }
    } else {
      const defaultExams: ExamSheetConfig[] = [
        {
          id: 'ex-1',
          academicYear: '2026',
          gradeClass: '10ª Classe',
          course: 'Informática',
          classGroup: 'Turma A',
          subject: 'Matemática',
          teacherName: 'Prof. Manuel Kiala',
          term: '1º Trimestre',
          evaluationType: 'Prova',
          fileType: 'pdf',
          fileName: 'Folha_Prova_Matematica_1TRIM_10B.pdf',
          visibility: { teacher: true, pedagogical: true, secretariat: true },
          status: 'Publicada',
          createdAt: new Date().toISOString()
        },
        {
          id: 'ex-2',
          academicYear: '2026',
          gradeClass: '12ª Classe',
          course: 'Enfermagem',
          classGroup: 'Turma B',
          subject: 'Anatomia Humana',
          teacherName: 'Dra. Maria Bento',
          term: '1º Trimestre',
          evaluationType: 'Exame',
          fileType: 'docx',
          fileName: 'Exame_Anatomia_12A.docx',
          visibility: { teacher: true, pedagogical: true, secretariat: false },
          status: 'Publicada',
          createdAt: new Date().toISOString()
        }
      ];
      setExamSheets(defaultExams);
      localStorage.setItem(`tf_academic_exams_${sId}`, JSON.stringify(defaultExams));
    }

    // 3. Matrículas Config
    const savedEnroll = localStorage.getItem(`tf_academic_enroll_config_${sId}`);
    if (savedEnroll) {
      try {
        setEnrollmentConfig(JSON.parse(savedEnroll));
      } catch (e) {
        console.error(e);
      }
    }

    // 4. Confirmações Académicas
    const savedConfirms = localStorage.getItem(`tf_academic_confirmations_${sId}`);
    if (savedConfirms) {
      try {
        setConfirmations(JSON.parse(savedConfirms));
      } catch (e) {
        console.error(e);
      }
    } else {
      const defaultConfirms: AcademicConfirmationItem[] = [
        {
          id: 'conf-1',
          type: 'matriculas',
          title: 'Validação de Matrícula',
          studentOrRef: 'Mateus Panda (Nº 2026-081)',
          academicYear: '2026',
          gradeClass: '10ª Classe',
          course: 'Informática',
          details: 'Documentação completa e pagamento de matrícula de 20.000 Kz verificado no IBAN.',
          status: 'Pendente',
          requestedBy: 'Secretaria Escolar',
          createdAt: new Date().toISOString()
        },
        {
          id: 'conf-2',
          type: 'pagamentos',
          title: 'Pagamento de Propina de Fevereiro',
          studentOrRef: 'Ana Beatriz Baptista (Nº 2026-112)',
          academicYear: '2026',
          gradeClass: '11ª Classe',
          course: 'Contabilidade',
          details: 'Comprovativo MULTICAIXA carregado (Valor: 25.000 Kz).',
          status: 'Pendente',
          requestedBy: 'Encarregado de Educação',
          createdAt: new Date().toISOString()
        },
        {
          id: 'conf-3',
          type: 'documentos',
          title: 'Emissão de Certificado com Notas',
          studentOrRef: 'Carlos Eduardo Domingos',
          academicYear: '2025/2026',
          gradeClass: '12ª Classe',
          course: 'Ensino Geral',
          details: 'Solicitação de Emissão de Certificado de Habilitações Literárias.',
          status: 'Pendente',
          requestedBy: 'Gabinete de Apoio ao Aluno',
          createdAt: new Date().toISOString()
        },
        {
          id: 'conf-4',
          type: 'folhas_prova',
          title: 'Validação de Folha de Prova de Física',
          studentOrRef: 'Prof. João Baptista',
          academicYear: '2026',
          gradeClass: '11ª Classe',
          course: 'Ciências Físicas e Biológicas',
          details: 'Folha de Prova do 1º Trimestre para aprovação pela Coordenação Pedagógica.',
          status: 'Confirmado',
          requestedBy: 'Coordenação Pedagógica',
          createdAt: new Date().toISOString()
        },
        {
          id: 'conf-5',
          type: 'pautas',
          title: 'Aprovação de Pauta Trimestral',
          studentOrRef: 'Turma A - 12ª Classe Informática',
          academicYear: '2026',
          gradeClass: '12ª Classe',
          course: 'Informática',
          details: 'Pauta final do 1º Trimestre com 38 alunos avaliados.',
          status: 'Pendente',
          requestedBy: 'Direção Pedagógica',
          createdAt: new Date().toISOString()
        }
      ];
      setConfirmations(defaultConfirms);
      localStorage.setItem(`tf_academic_confirmations_${sId}`, JSON.stringify(defaultConfirms));
    }
  }, [schoolId]);

  // Helper Save
  const handleSaveExamSheetPrice = (newPrice: number) => {
    setExamSheetPrice(newPrice);
    const sId = schoolId || 'demo';
    const savedFees = localStorage.getItem(`tf_school_fees_${sId}`);
    let currentFees: any = {
      propina_iniciacao: 15000,
      propina_primario: 20000,
      propina_secundario: 25000,
      propina_medio: 30000,
      folha_prova_preco: newPrice
    };
    if (savedFees) {
      try {
        currentFees = { ...JSON.parse(savedFees), folha_prova_preco: newPrice };
      } catch (e) {
        currentFees.folha_prova_preco = newPrice;
      }
    }
    localStorage.setItem(`tf_school_fees_${sId}`, JSON.stringify(currentFees));
  };

  const savePropinas = (items: TuitionConfig[]) => {
    setTuitionConfigs(items);
    const sId = schoolId || 'demo';
    localStorage.setItem(`tf_academic_propinas_${sId}`, JSON.stringify(items));
    localStorage.setItem(`tf_propinas_configs_${sId}`, JSON.stringify(items));
    localStorage.setItem('tf_propinas_configs', JSON.stringify(items));
  };

  const saveExams = (items: ExamSheetConfig[]) => {
    setExamSheets(items);
    localStorage.setItem(`tf_academic_exams_${schoolId || 'demo'}`, JSON.stringify(items));
  };

  const saveEnrollConfig = (config: EnrollmentConfig) => {
    setEnrollmentConfig(config);
    localStorage.setItem(`tf_academic_enroll_config_${schoolId || 'demo'}`, JSON.stringify(config));
  };

  const saveConfirmations = (items: AcademicConfirmationItem[]) => {
    setConfirmations(items);
    localStorage.setItem(`tf_academic_confirmations_${schoolId || 'demo'}`, JSON.stringify(items));
  };

  // ==================== PROPINAS HANDLERS ====================
  const handleSaveTuition = (e: React.FormEvent) => {
    e.preventDefault();
    const finalCourse = (tuitionForm.course === 'Outro' && customCourseInput.trim())
      ? customCourseInput.trim()
      : (tuitionForm.course || 'Ensino Geral');

    if (editingTuitionId) {
      const updated = tuitionConfigs.map(item => item.id === editingTuitionId ? {
        ...item,
        ...(tuitionForm as TuitionConfig),
        course: finalCourse,
        enrollmentFee: Number(tuitionForm.enrollmentFee) || 0,
        monthlyTuitionFee: Number(tuitionForm.monthlyTuitionFee) || 0,
        reportCardFee: Number(tuitionForm.reportCardFee) || 0,
        certificateFee: Number(tuitionForm.certificateFee) || 0,
        declarationFee: Number(tuitionForm.declarationFee) || 0,
        specialExamFee: Number(tuitionForm.specialExamFee) || 0,
        retakeExamFee: Number(tuitionForm.retakeExamFee) || 0,
        activityFee: Number(tuitionForm.activityFee) || 0,
        updatedAt: new Date().toISOString()
      } : item);
      savePropinas(updated);
      setEditingTuitionId(null);
      setCustomCourseInput('');
      alert('Configuração de propina atualizada com sucesso!');
    } else {
      const newConfig: TuitionConfig = {
        id: `prop-${Date.now()}`,
        academicYear: tuitionForm.academicYear || '2026',
        gradeClass: tuitionForm.gradeClass || '10ª Classe',
        course: finalCourse,
        enrollmentFee: Number(tuitionForm.enrollmentFee) || 0,
        monthlyTuitionFee: Number(tuitionForm.monthlyTuitionFee) || 0,
        reportCardFee: Number(tuitionForm.reportCardFee) || 0,
        certificateFee: Number(tuitionForm.certificateFee) || 0,
        declarationFee: Number(tuitionForm.declarationFee) || 0,
        specialExamFee: Number(tuitionForm.specialExamFee) || 0,
        retakeExamFee: Number(tuitionForm.retakeExamFee) || 0,
        activityFee: Number(tuitionForm.activityFee) || 0,
        financialRules: tuitionForm.financialRules || {
          dueDay: 10,
          fineType: 'percentage',
          fineValue: 10,
          scholarshipDiscount: 20,
          siblingDiscount: 10,
          exemption: 'Nenhuma',
          installmentsAllowed: true,
          maxInstallments: 3
        },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      savePropinas([newConfig, ...tuitionConfigs]);
      setCustomCourseInput('');
      alert('Nova configuração de propina guardada!');
    }
  };

  const handleEditTuition = (config: TuitionConfig) => {
    setEditingTuitionId(config.id);
    setTuitionForm(config);
    if (COURSES_LIST.includes(config.course)) {
      setCustomCourseInput('');
    } else {
      setTuitionForm(prev => ({ ...prev, course: 'Outro' }));
      setCustomCourseInput(config.course);
    }
    window.scrollTo({ top: 300, behavior: 'smooth' });
  };

  const handleDeleteTuition = (config: TuitionConfig) => {
    setItemToDelete(config);
  };

  const confirmDeleteTuition = () => {
    if (!itemToDelete) return;
    const updated = tuitionConfigs.filter(item => item.id !== itemToDelete.id);
    savePropinas(updated);
    setDeleteSuccessMsg(`Tabela de propinas de ${itemToDelete.gradeClass} (${itemToDelete.course}) eliminada com sucesso!`);
    setItemToDelete(null);
    setTimeout(() => setDeleteSuccessMsg(''), 4000);
  };

  const handleOpenDuplicate = (config: TuitionConfig) => {
    setItemToDuplicate(config);
    setTargetDuplicateClass(config.gradeClass);
    setTargetDuplicateCourse(config.course);
    setDuplicateModalOpen(true);
  };

  const handleConfirmDuplicate = () => {
    if (!itemToDuplicate) return;
    const finalCourse = targetDuplicateCourse === 'Outro' && duplicateCustomCourse.trim()
      ? duplicateCustomCourse.trim()
      : targetDuplicateCourse;

    const duplicated: TuitionConfig = {
      ...itemToDuplicate,
      id: `prop-${Date.now()}`,
      gradeClass: targetDuplicateClass,
      course: finalCourse,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    savePropinas([duplicated, ...tuitionConfigs]);
    setDuplicateModalOpen(false);
    setItemToDuplicate(null);
    setDuplicateCustomCourse('');
    alert(`Configuração duplicada com sucesso para ${targetDuplicateClass} - ${finalCourse}!`);
  };

  // ==================== FOLHAS DE PROVA HANDLERS ====================
  const handleSaveExamSheet = (e: React.FormEvent) => {
    e.preventDefault();
    const newExam: ExamSheetConfig = {
      id: `ex-${Date.now()}`,
      academicYear: examForm.academicYear || '2026',
      gradeClass: examForm.gradeClass || '10ª Classe',
      course: examForm.course || 'Ensino Geral',
      classGroup: examForm.classGroup || 'Turma A',
      subject: examForm.subject || 'Geral',
      teacherName: examForm.teacherName || 'Professor Responsável',
      term: examForm.term || '1º Trimestre',
      evaluationType: examForm.evaluationType || 'Prova',
      fileType: examForm.fileType || 'pdf',
      fileName: examForm.fileType === 'online' ? 'Folha de Prova Criada Online' : examForm.fileName || 'documento_prova.pdf',
      onlineQuestions: examForm.fileType === 'online' ? onlineQuestions : undefined,
      visibility: examForm.visibility || { teacher: true, pedagogical: true, secretariat: true },
      status: examForm.status || 'Publicada',
      createdAt: new Date().toISOString()
    };
    saveExams([newExam, ...examSheets]);
    setExamFormOpen(false);
    alert('Folha de prova publicada com sucesso!');
  };

  const handleDeleteExam = (id: string) => {
    if (confirm('Deseja eliminar esta folha de prova?')) {
      saveExams(examSheets.filter(e => e.id !== id));
    }
  };

  // ==================== MATRÍCULAS HANDLERS ====================
  const handleSaveEnrollmentConfig = (e: React.FormEvent) => {
    e.preventDefault();
    saveEnrollConfig(enrollmentConfig);
    alert('Configuração central de matrículas atualizada!');
  };

  const toggleRequiredDoc = (docId: string) => {
    const updatedDocs = enrollmentConfig.requiredDocuments.map(doc => 
      doc.id === docId ? { ...doc, required: !doc.required } : doc
    );
    saveEnrollConfig({ ...enrollmentConfig, requiredDocuments: updatedDocs });
  };

  const handleAddCustomDoc = () => {
    if (!newDocName.trim()) return;
    const newDoc = {
      id: `doc-${Date.now()}`,
      name: newDocName.trim(),
      required: true
    };
    saveEnrollConfig({
      ...enrollmentConfig,
      requiredDocuments: [...enrollmentConfig.requiredDocuments, newDoc]
    });
    setNewDocName('');
  };

  const toggleClassAvailable = (cls: string) => {
    const exists = enrollmentConfig.availableClasses.includes(cls);
    const updated = exists 
      ? enrollmentConfig.availableClasses.filter(c => c !== cls)
      : [...enrollmentConfig.availableClasses, cls];
    saveEnrollConfig({ ...enrollmentConfig, availableClasses: updated });
  };

  const toggleCourseAvailable = (crs: string) => {
    const exists = enrollmentConfig.availableCourses.includes(crs);
    const updated = exists 
      ? enrollmentConfig.availableCourses.filter(c => c !== crs)
      : [...enrollmentConfig.availableCourses, crs];
    saveEnrollConfig({ ...enrollmentConfig, availableCourses: updated });
  };

  // ==================== CONFIRMAÇÕES HANDLERS ====================
  const handleApproveConfirmation = (id: string) => {
    const updated = confirmations.map(item => 
      item.id === id ? { ...item, status: 'Confirmado' as const } : item
    );
    saveConfirmations(updated);
  };

  const handleRejectConfirmation = () => {
    if (!rejectionModalItem) return;
    const updated = confirmations.map(item => 
      item.id === rejectionModalItem.id ? { 
        ...item, 
        status: 'Rejeitado' as const, 
        notes: rejectionNote 
      } : item
    );
    saveConfirmations(updated);
    setRejectionModalItem(null);
    setRejectionNote('');
  };

  const handleRequestCorrection = (id: string) => {
    const note = prompt('Informe a instrução de correção necessária:');
    if (note) {
      const updated = confirmations.map(item => 
        item.id === id ? { ...item, status: 'Correção Solicitada' as const, notes: note } : item
      );
      saveConfirmations(updated);
    }
  };

  const filteredConfirmations = confirmations.filter(item => {
    const matchesFilter = confirmFilter === 'todos' || item.type === confirmFilter;
    const matchesSearch = item.title.toLowerCase().includes(confirmSearch.toLowerCase()) ||
                          item.studentOrRef.toLowerCase().includes(confirmSearch.toLowerCase()) ||
                          item.details.toLowerCase().includes(confirmSearch.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  return (
    <div className="space-y-8 animate-fade-in text-left">
      {/* BANNER DE CABEÇALHO DA CONFIGURAÇÃO ACADÉMICA */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white p-6 sm:p-8 rounded-[2.5rem] shadow-2xl border border-slate-800 relative overflow-hidden flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="space-y-2 z-10">
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 rounded-full text-[10px] font-black uppercase tracking-wider">
              ⚙️ Menu Principal de Gestão Escolar
            </span>
            <span className="px-2.5 py-1 bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 rounded-full text-[10px] font-bold">
              Ano Letivo 2026
            </span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
            Configuração Académica & Validação
          </h2>
          <p className="text-slate-300 text-xs sm:text-sm font-medium max-w-2xl leading-relaxed">
            Painel administrativo para parametrização de propinas, gestão de folhas de prova, regras de matrícula e central de confirmações académicas.
          </p>
        </div>

        <div className="flex items-center gap-3 bg-slate-800/80 p-3 rounded-2xl border border-slate-700/80 backdrop-blur-md">
          <ShieldCheck className="w-8 h-8 text-emerald-400 shrink-0" />
          <div className="text-xs">
            <p className="font-black text-white">{canManage ? 'Modo Edição (ADM Colégio)' : 'Modo Leitura (Secretaria)'}</p>
            <p className="text-slate-400 font-medium">Administração & Secretaria</p>
          </div>
        </div>
      </div>

      {!canManage && (
        <div className="bg-amber-500/10 border border-amber-500/30 p-4.5 rounded-2xl flex items-center gap-3 text-amber-900 text-xs font-bold shadow-sm animate-fade-in">
          <Lock className="w-5 h-5 text-amber-600 shrink-0" />
          <span>
            🔒 <strong>Modo de Visualização Apenas:</strong> As alterações e edições na Configuração Académica & Validação são restritas ao <strong>Administrador do Colégio</strong>. A Secretaria tem autorização exclusiva de leitura e consulta.
          </span>
        </div>
      )}

      {/* 5 SUB-MODULES NAVIGATION TABS */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 bg-slate-100 p-2 rounded-3xl border border-slate-200">
        <button
          onClick={() => setActiveModule('propinas')}
          className={`p-4 rounded-2xl font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2.5 transition-all cursor-pointer ${
            activeModule === 'propinas'
              ? 'bg-slate-900 text-white shadow-xl scale-[1.02]'
              : 'bg-white text-slate-600 hover:bg-slate-200 hover:text-slate-900'
          }`}
        >
          <DollarSign className={`w-4 h-4 ${activeModule === 'propinas' ? 'text-amber-400' : 'text-slate-500'}`} />
          1. Config. Propinas
        </button>

        <button
          onClick={() => setActiveModule('folhas_prova')}
          className={`p-4 rounded-2xl font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2.5 transition-all cursor-pointer ${
            activeModule === 'folhas_prova'
              ? 'bg-slate-900 text-white shadow-xl scale-[1.02]'
              : 'bg-white text-slate-600 hover:bg-slate-200 hover:text-slate-900'
          }`}
        >
          <FileText className={`w-4 h-4 ${activeModule === 'folhas_prova' ? 'text-indigo-400' : 'text-slate-500'}`} />
          2. Folhas de Prova
        </button>

        <button
          onClick={() => setActiveModule('matriculas')}
          className={`p-4 rounded-2xl font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2.5 transition-all cursor-pointer ${
            activeModule === 'matriculas'
              ? 'bg-slate-900 text-white shadow-xl scale-[1.02]'
              : 'bg-white text-slate-600 hover:bg-slate-200 hover:text-slate-900'
          }`}
        >
          <GraduationCap className={`w-4 h-4 ${activeModule === 'matriculas' ? 'text-emerald-400' : 'text-slate-500'}`} />
          3. Matrículas
        </button>

        <button
          onClick={() => setActiveModule('confirmacoes')}
          className={`p-4 rounded-2xl font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2.5 transition-all cursor-pointer ${
            activeModule === 'confirmacoes'
              ? 'bg-slate-900 text-white shadow-xl scale-[1.02]'
              : 'bg-white text-slate-600 hover:bg-slate-200 hover:text-slate-900'
          }`}
        >
          <CheckCircle2 className={`w-4 h-4 ${activeModule === 'confirmacoes' ? 'text-sky-400' : 'text-slate-500'}`} />
          4. Confirmações
        </button>

        <button
          onClick={() => setActiveModule('firestore_backup')}
          className={`p-4 rounded-2xl font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2.5 transition-all cursor-pointer ${
            activeModule === 'firestore_backup'
              ? 'bg-indigo-600 text-white shadow-xl scale-[1.02]'
              : 'bg-white text-slate-600 hover:bg-slate-200 hover:text-slate-900'
          }`}
        >
          <Database className={`w-4 h-4 ${activeModule === 'firestore_backup' ? 'text-emerald-300' : 'text-indigo-500'}`} />
          5. Backup Firestore
        </button>
      </div>

      {/* ========================================================================= */}
      {/* ☁️ 5. BACKUP AUTOMÁTICO FIRESTORE                                         */}
      {/* ========================================================================= */}
      {activeModule === 'firestore_backup' && (
        <FirestoreBackupConsole
          schoolId={schoolId}
          schoolName={schoolName}
          canManage={canManage}
        />
      )}

      {/* ========================================================================= */}
      {/* 💰 1. CONFIGURAÇÃO DE PROPINAS                                           */}
      {/* ========================================================================= */}
      {activeModule === 'propinas' && (
        <div className="space-y-8">
          {/* FORM TO ADD / EDIT CONFIGURATION */}
          <div className="bg-white p-6 sm:p-8 rounded-[2.5rem] border border-slate-200 shadow-xl space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-amber-100 text-amber-800 rounded-2xl flex items-center justify-center font-black">
                  💰
                </div>
                <div>
                  <h3 className="text-lg font-black text-slate-900">
                    {editingTuitionId ? 'Editar Tabela de Propinas & Emolumentos' : 'Nova Configuração de Propinas por Ano, Classe e Curso'}
                  </h3>
                  <p className="text-xs text-slate-500 font-medium">
                    Defina os valores de propina mensal, boletim, certificado, exames e regras financeiras.
                  </p>
                </div>
              </div>

              {editingTuitionId && (
                <button
                  onClick={() => {
                    setEditingTuitionId(null);
                    setTuitionForm({
                      academicYear: '2026',
                      gradeClass: '10ª Classe',
                      course: 'Informática',
                      enrollmentFee: 15000,
                      monthlyTuitionFee: 25000,
                      reportCardFee: 2500,
                      certificateFee: 10000,
                      declarationFee: 3000,
                      specialExamFee: 5000,
                      retakeExamFee: 4000,
                      activityFee: 2000
                    });
                  }}
                  className="px-3.5 py-1.5 bg-slate-100 text-slate-600 hover:bg-slate-200 rounded-xl text-xs font-bold transition"
                >
                  Cancelar Edição
                </button>
              )}
            </div>

            <form onSubmit={handleSaveTuition} className="space-y-6">
              {/* ESTRUTURA: ANO LETIVO, CLASSE, CURSO */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-slate-50 p-4 sm:p-6 rounded-2xl border border-slate-200/80">
                <div className="space-y-1">
                  <label className="text-xs font-black text-slate-700 uppercase tracking-wider block">Ano Letivo</label>
                  <input
                    type="text"
                    required
                    value={tuitionForm.academicYear || ''}
                    onChange={(e) => setTuitionForm({ ...tuitionForm, academicYear: e.target.value })}
                    className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-xl text-xs font-bold text-slate-800 focus:border-amber-500 outline-none"
                    placeholder="Ex: 2026"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-black text-slate-700 uppercase tracking-wider block">Classe</label>
                  <select
                    value={tuitionForm.gradeClass || ''}
                    onChange={(e) => setTuitionForm({ ...tuitionForm, gradeClass: e.target.value })}
                    className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-xl text-xs font-bold text-slate-800 focus:border-amber-500 outline-none"
                  >
                    {CLASSES_LIST.map(cls => (
                      <option key={cls} value={cls}>{cls}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-black text-slate-700 uppercase tracking-wider block">Curso</label>
                  <select
                    value={tuitionForm.course || ''}
                    onChange={(e) => setTuitionForm({ ...tuitionForm, course: e.target.value })}
                    className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-xl text-xs font-bold text-slate-800 focus:border-amber-500 outline-none"
                  >
                    {COURSES_LIST.map(crs => (
                      <option key={crs} value={crs}>{crs}</option>
                    ))}
                  </select>

                  {tuitionForm.course === 'Outro' && (
                    <div className="mt-2 space-y-1">
                      <label className="text-[11px] font-black text-amber-800 uppercase tracking-wider block">
                        Nome do Novo Curso
                      </label>
                      <input
                        type="text"
                        required
                        value={customCourseInput}
                        onChange={(e) => setCustomCourseInput(e.target.value)}
                        className="w-full px-3.5 py-2 bg-amber-50 border border-amber-300 rounded-xl text-xs font-bold text-slate-900 focus:border-amber-500 outline-none"
                        placeholder="Digite o nome do novo curso..."
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* VALORES (VALOR DA MATRÍCULA, PROPINA, BOLETIM, CERTIFICADO, ETC) */}
              <div className="space-y-3">
                <h4 className="text-xs font-black uppercase text-slate-800 tracking-wider flex items-center gap-1.5">
                  <DollarSign className="w-4 h-4 text-amber-600" /> Tabela de Valores (Kwanza - AOA)
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-600">Valor da Matrícula</label>
                    <input
                      type="number"
                      required
                      min={0}
                      value={tuitionForm.enrollmentFee === 0 || tuitionForm.enrollmentFee === undefined ? '' : tuitionForm.enrollmentFee}
                      placeholder="0"
                      onChange={(e) => setTuitionForm({ ...tuitionForm, enrollmentFee: e.target.value === '' ? 0 : Number(e.target.value) })}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-black text-slate-900 focus:border-amber-500 outline-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-600">Valor da Propina Mensal</label>
                    <input
                      type="number"
                      required
                      min={0}
                      value={tuitionForm.monthlyTuitionFee === 0 || tuitionForm.monthlyTuitionFee === undefined ? '' : tuitionForm.monthlyTuitionFee}
                      placeholder="0"
                      onChange={(e) => setTuitionForm({ ...tuitionForm, monthlyTuitionFee: e.target.value === '' ? 0 : Number(e.target.value) })}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-black text-amber-700 focus:border-amber-500 outline-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-600">Valor do Boletim de Notas</label>
                    <input
                      type="number"
                      min={0}
                      value={tuitionForm.reportCardFee === 0 || tuitionForm.reportCardFee === undefined ? '' : tuitionForm.reportCardFee}
                      placeholder="0"
                      onChange={(e) => setTuitionForm({ ...tuitionForm, reportCardFee: e.target.value === '' ? 0 : Number(e.target.value) })}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:border-amber-500 outline-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-600">Valor do Certificado</label>
                    <input
                      type="number"
                      min={0}
                      value={tuitionForm.certificateFee === 0 || tuitionForm.certificateFee === undefined ? '' : tuitionForm.certificateFee}
                      placeholder="0"
                      onChange={(e) => setTuitionForm({ ...tuitionForm, certificateFee: e.target.value === '' ? 0 : Number(e.target.value) })}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:border-amber-500 outline-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-600">Valor da Declaração</label>
                    <input
                      type="number"
                      min={0}
                      value={tuitionForm.declarationFee === 0 || tuitionForm.declarationFee === undefined ? '' : tuitionForm.declarationFee}
                      placeholder="0"
                      onChange={(e) => setTuitionForm({ ...tuitionForm, declarationFee: e.target.value === '' ? 0 : Number(e.target.value) })}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:border-amber-500 outline-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-indigo-700">Preço da Folha de Prova (Kz)</label>
                    <input
                      type="number"
                      min={0}
                      value={examSheetPrice === 0 || examSheetPrice === undefined ? '' : examSheetPrice}
                      placeholder="250"
                      onChange={(e) => handleSaveExamSheetPrice(e.target.value === '' ? 0 : Number(e.target.value))}
                      className="w-full px-3.5 py-2.5 bg-indigo-50 border border-indigo-200 rounded-xl text-xs font-black text-indigo-900 focus:border-indigo-500 outline-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-600">Valor do Exame Especial</label>
                    <input
                      type="number"
                      min={0}
                      value={tuitionForm.specialExamFee === 0 || tuitionForm.specialExamFee === undefined ? '' : tuitionForm.specialExamFee}
                      placeholder="0"
                      onChange={(e) => setTuitionForm({ ...tuitionForm, specialExamFee: e.target.value === '' ? 0 : Number(e.target.value) })}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:border-amber-500 outline-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-600">Valor da Recuperação</label>
                    <input
                      type="number"
                      min={0}
                      value={tuitionForm.retakeExamFee === 0 || tuitionForm.retakeExamFee === undefined ? '' : tuitionForm.retakeExamFee}
                      placeholder="0"
                      onChange={(e) => setTuitionForm({ ...tuitionForm, retakeExamFee: e.target.value === '' ? 0 : Number(e.target.value) })}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:border-amber-500 outline-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-600">Inscrição em Atividades (opcional)</label>
                    <input
                      type="number"
                      min={0}
                      value={tuitionForm.activityFee === 0 || tuitionForm.activityFee === undefined ? '' : tuitionForm.activityFee}
                      placeholder="0"
                      onChange={(e) => setTuitionForm({ ...tuitionForm, activityFee: e.target.value === '' ? 0 : Number(e.target.value) })}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:border-amber-500 outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* REGRAS FINANCEIRAS */}
              <div className="space-y-3 pt-2 border-t border-slate-100">
                <h4 className="text-xs font-black uppercase text-slate-800 tracking-wider flex items-center gap-1.5">
                  <Sliders className="w-4 h-4 text-indigo-600" /> Regras Financeiras & Descontos
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 bg-indigo-50/50 p-4 rounded-2xl border border-indigo-100">
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-700">Dia de Vencimento</label>
                    <input
                      type="number"
                      min={1}
                      max={31}
                      value={tuitionForm.financialRules?.dueDay || 10}
                      onChange={(e) => setTuitionForm({
                        ...tuitionForm,
                        financialRules: { ...tuitionForm.financialRules!, dueDay: Number(e.target.value) }
                      })}
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-700">Tipo de Multa</label>
                    <select
                      value={tuitionForm.financialRules?.fineType || 'percentage'}
                      onChange={(e) => setTuitionForm({
                        ...tuitionForm,
                        financialRules: { ...tuitionForm.financialRules!, fineType: e.target.value as any }
                      })}
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold"
                    >
                      <option value="percentage">Percentagem (%)</option>
                      <option value="fixed">Valor Fixo (Kz)</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-700">Valor da Multa</label>
                    <input
                      type="number"
                      min={0}
                      value={tuitionForm.financialRules?.fineValue || 10}
                      onChange={(e) => setTuitionForm({
                        ...tuitionForm,
                        financialRules: { ...tuitionForm.financialRules!, fineValue: Number(e.target.value) }
                      })}
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-rose-600"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-700">Desconto por Bolsa (%)</label>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={tuitionForm.financialRules?.scholarshipDiscount || 0}
                      onChange={(e) => setTuitionForm({
                        ...tuitionForm,
                        financialRules: { ...tuitionForm.financialRules!, scholarshipDiscount: Number(e.target.value) }
                      })}
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-emerald-600"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-700">Desconto p/ Irmãos (%)</label>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={tuitionForm.financialRules?.siblingDiscount || 0}
                      onChange={(e) => setTuitionForm({
                        ...tuitionForm,
                        financialRules: { ...tuitionForm.financialRules!, siblingDiscount: Number(e.target.value) }
                      })}
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-emerald-600"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-700">Isenção Especial</label>
                    <select
                      value={tuitionForm.financialRules?.exemption || 'Nenhuma'}
                      onChange={(e) => setTuitionForm({
                        ...tuitionForm,
                        financialRules: { ...tuitionForm.financialRules!, exemption: e.target.value }
                      })}
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold"
                    >
                      <option value="Nenhuma">Nenhuma</option>
                      <option value="Total (100%)">Total (100%)</option>
                      <option value="Mérito Académico">Mérito Académico</option>
                      <option value="Atleta Escolar">Atleta Escolar</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* BOTÕES DE GUARDA E ATUALIZAÇÃO */}
              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="submit"
                  className="px-6 py-3 bg-amber-600 hover:bg-amber-700 text-white rounded-xl font-black text-xs uppercase tracking-wider shadow-md transition flex items-center gap-2 cursor-pointer"
                >
                  <Save className="w-4 h-4" /> {editingTuitionId ? 'Atualizar Configuração' : 'Guardar Configuração'}
                </button>
              </div>
            </form>
          </div>

          {/* LISTA DE CONFIGURAÇÕES GRAVADAS */}
          <div className="bg-white p-6 sm:p-8 rounded-[2.5rem] border border-slate-200 shadow-xl space-y-4">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <h3 className="text-base font-black text-slate-900">
                Tabelas de Propinas Vigentes ({tuitionConfigs.filter(cfg => selectedTuitionYear === 'all' || cfg.academicYear === selectedTuitionYear).length})
              </h3>

              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-500">Filtrar por Ano:</span>
                <select
                  value={selectedTuitionYear}
                  onChange={(e) => setSelectedTuitionYear(e.target.value)}
                  className="px-3 py-1.5 bg-slate-100 border border-slate-200 rounded-xl text-xs font-bold"
                >
                  <option value="all">Todos os Anos</option>
                  <option value="2026">2026</option>
                  <option value="2025">2025</option>
                  <option value="2024">2024</option>
                </select>
              </div>
            </div>

            {deleteSuccessMsg && (
              <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl text-xs font-bold flex items-center justify-between animate-fadeIn">
                <span>{deleteSuccessMsg}</span>
                <button onClick={() => setDeleteSuccessMsg('')} className="text-emerald-600 hover:text-emerald-900 font-black">✕</button>
              </div>
            )}

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100 text-slate-700 uppercase text-[10px] font-black tracking-wider">
                  <tr>
                    <th className="p-3.5 rounded-l-xl">Ano / Classe / Curso</th>
                    <th className="p-3.5">Matrícula</th>
                    <th className="p-3.5">Propina Mensal</th>
                    <th className="p-3.5">Boletim / Cert.</th>
                    <th className="p-3.5">Vencimento / Multa</th>
                    <th className="p-3.5 rounded-r-xl text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium text-slate-800">
                  {tuitionConfigs.filter(cfg => selectedTuitionYear === 'all' || cfg.academicYear === selectedTuitionYear).length === 0 ? (
                    <tr>
                      <td colSpan={6} className="p-8 text-center text-slate-400 font-medium">
                        Nenhuma configuração de propina registada para o filtro selecionado.
                      </td>
                    </tr>
                  ) : (
                    tuitionConfigs.filter(cfg => selectedTuitionYear === 'all' || cfg.academicYear === selectedTuitionYear).map((cfg) => (
                      <tr key={cfg.id} className="hover:bg-slate-50/80 transition">
                        <td className="p-3.5 space-y-0.5">
                          <p className="font-black text-slate-900">{cfg.gradeClass} - {cfg.course}</p>
                          <span className="px-2 py-0.5 bg-amber-100 text-amber-800 rounded-md text-[10px] font-bold">
                            Ano Letivo {cfg.academicYear}
                          </span>
                        </td>
                        <td className="p-3.5 font-bold text-slate-900">
                          {cfg.enrollmentFee.toLocaleString('pt-AO')} Kz
                        </td>
                        <td className="p-3.5 font-black text-amber-700">
                          {cfg.monthlyTuitionFee.toLocaleString('pt-AO')} Kz
                        </td>
                        <td className="p-3.5 text-slate-600">
                          <p>Bol: {cfg.reportCardFee.toLocaleString('pt-AO')} Kz</p>
                          <p>Cert: {cfg.certificateFee.toLocaleString('pt-AO')} Kz</p>
                        </td>
                        <td className="p-3.5 text-slate-600">
                          <p>Dia {cfg.financialRules?.dueDay || 10}</p>
                          <p className="text-rose-600 font-bold">
                            Multa: {cfg.financialRules?.fineValue}{cfg.financialRules?.fineType === 'percentage' ? '%' : ' Kz'}
                          </p>
                        </td>
                        <td className="p-3.5 text-right space-x-1 whitespace-nowrap">
                          <button
                            onClick={() => handleOpenDuplicate(cfg)}
                            className="p-1.5 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 rounded-lg font-bold transition cursor-pointer"
                            title="Duplicar configuração para outra classe/curso"
                          >
                            <Copy className="w-4 h-4 inline" /> Duplicar
                          </button>
                          <button
                            onClick={() => handleEditTuition(cfg)}
                            className="p-1.5 bg-slate-100 text-slate-700 hover:bg-slate-200 rounded-lg font-bold transition cursor-pointer"
                            title="Editar"
                          >
                            <Edit3 className="w-4 h-4 inline" />
                          </button>
                          <button
                            onClick={() => handleDeleteTuition(cfg)}
                            className="p-1.5 bg-rose-50 text-rose-600 hover:bg-rose-100 rounded-lg font-bold transition cursor-pointer"
                            title="Eliminar"
                          >
                            <Trash2 className="w-4 h-4 inline" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 📝 2. CONFIGURAÇÃO DE FOLHAS DE PROVA                                     */}
      {/* ========================================================================= */}
      {activeModule === 'folhas_prova' && (
        <div className="space-y-8">
          <div className="bg-white p-6 sm:p-8 rounded-[2.5rem] border border-slate-200 shadow-xl space-y-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-indigo-100 text-indigo-800 rounded-2xl flex items-center justify-center font-black">
                  📝
                </div>
                <div>
                  <h3 className="text-lg font-black text-slate-900">
                    Folhas de Prova & Avaliações por Disciplina
                  </h3>
                  <p className="text-xs text-slate-500 font-medium">
                    Crie online ou faça upload de provas (Word, PDF, Excel, Google Drive). Visibilidade restrita aos docentes e coordenação.
                  </p>
                </div>
              </div>

              <button
                onClick={() => setExamFormOpen(!examFormOpen)}
                className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-black uppercase tracking-wider shadow-md transition flex items-center gap-2 cursor-pointer shrink-0"
              >
                <Plus className="w-4 h-4" /> Publicar Nova Folha de Prova
              </button>
            </div>

            {/* CARD DE CONFIGURAÇÃO DO PREÇO DA FOLHA DE PROVA */}
            <div className="bg-gradient-to-r from-indigo-50 via-slate-50 to-indigo-50 p-5 rounded-2xl border border-indigo-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 bg-indigo-600 text-white rounded-xl flex items-center justify-center font-bold text-sm shadow-sm">
                  💰
                </div>
                <div>
                  <h4 className="text-xs font-black uppercase text-indigo-950 tracking-wider">
                    Preço da Folha de Prova (Cobrado na Secretaria)
                  </h4>
                  <p className="text-[11px] text-indigo-700 font-medium">
                    Preço base unitário por folha de prova vendido aos alunos pela secretaria.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto bg-white p-2 rounded-xl border border-indigo-200 shadow-sm">
                <span className="text-xs font-black text-slate-700 uppercase pl-1">Preço (Kz):</span>
                <input
                  type="number"
                  min={0}
                  value={examSheetPrice}
                  onChange={(e) => handleSaveExamSheetPrice(Number(e.target.value))}
                  className="w-28 px-3 py-1.5 bg-indigo-50 border border-indigo-300 rounded-lg text-xs font-black text-indigo-900 focus:border-indigo-500 outline-none"
                />
              </div>
            </div>

            {/* FORMULARIO DE CRIACAO / UPLOAD DE FOLHA DE PROVA */}
            {examFormOpen && (
              <form onSubmit={handleSaveExamSheet} className="bg-slate-50 p-6 rounded-3xl border border-indigo-100 space-y-6">
                <h4 className="text-sm font-black text-slate-900 border-b border-slate-200 pb-2">
                  Dados da Folha de Prova / Avaliação
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-700">Ano Letivo</label>
                    <input
                      type="text"
                      required
                      value={examForm.academicYear || ''}
                      onChange={(e) => setExamForm({ ...examForm, academicYear: e.target.value })}
                      className="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-xs font-bold"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-700">Classe</label>
                    <select
                      value={examForm.gradeClass || ''}
                      onChange={(e) => setExamForm({ ...examForm, gradeClass: e.target.value })}
                      className="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-xs font-bold"
                    >
                      {CLASSES_LIST.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-700">Curso</label>
                    <select
                      value={examForm.course || ''}
                      onChange={(e) => setExamForm({ ...examForm, course: e.target.value })}
                      className="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-xs font-bold"
                    >
                      {COURSES_LIST.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-700">Turma</label>
                    <input
                      type="text"
                      placeholder="Ex: Turma A"
                      value={examForm.classGroup || ''}
                      onChange={(e) => setExamForm({ ...examForm, classGroup: e.target.value })}
                      className="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-xs font-bold"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-700">Disciplina</label>
                    <input
                      type="text"
                      required
                      placeholder="Ex: Matemática, Física, Química"
                      value={examForm.subject || ''}
                      onChange={(e) => setExamForm({ ...examForm, subject: e.target.value })}
                      className="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-xs font-bold"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-700">Professor Responsável</label>
                    <input
                      type="text"
                      required
                      placeholder="Nome do docente"
                      value={examForm.teacherName || ''}
                      onChange={(e) => setExamForm({ ...examForm, teacherName: e.target.value })}
                      className="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-xs font-bold"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-700">Trimestre</label>
                    <select
                      value={examForm.term || '1º Trimestre'}
                      onChange={(e) => setExamForm({ ...examForm, term: e.target.value as any })}
                      className="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-xs font-bold"
                    >
                      <option value="1º Trimestre">1º Trimestre</option>
                      <option value="2º Trimestre">2º Trimestre</option>
                      <option value="3º Trimestre">3º Trimestre</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-700">Tipo de Avaliação</label>
                    <select
                      value={examForm.evaluationType || 'Prova'}
                      onChange={(e) => setExamForm({ ...examForm, evaluationType: e.target.value as any })}
                      className="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-xs font-bold text-indigo-700"
                    >
                      <option value="Teste">Teste</option>
                      <option value="Prova">Prova</option>
                      <option value="Exame">Exame</option>
                      <option value="Avaliação Contínua">Avaliação Contínua</option>
                      <option value="Trabalho">Trabalho</option>
                      <option value="Recuperação">Recuperação</option>
                    </select>
                  </div>
                </div>

                {/* MODOS DE UPLOAD / CRIAÇÃO */}
                <div className="space-y-3 pt-3 border-t border-slate-200">
                  <label className="text-xs font-black uppercase text-slate-800 tracking-wider block">
                    Modo de Envio / Criação do Documento de Prova
                  </label>

                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                    <button
                      type="button"
                      onClick={() => setExamForm({ ...examForm, fileType: 'online' })}
                      className={`p-3.5 rounded-2xl border text-xs font-black flex flex-col items-center justify-center gap-1.5 transition cursor-pointer ${
                        examForm.fileType === 'online' ? 'bg-indigo-600 text-white border-indigo-600 shadow-md' : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      <Sparkles className="w-5 h-5" /> Criar Online
                    </button>

                    <button
                      type="button"
                      onClick={() => setExamForm({ ...examForm, fileType: 'docx' })}
                      className={`p-3.5 rounded-2xl border text-xs font-black flex flex-col items-center justify-center gap-1.5 transition cursor-pointer ${
                        examForm.fileType === 'docx' ? 'bg-indigo-600 text-white border-indigo-600 shadow-md' : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      <FileText className="w-5 h-5" /> Word (.docx)
                    </button>

                    <button
                      type="button"
                      onClick={() => setExamForm({ ...examForm, fileType: 'pdf' })}
                      className={`p-3.5 rounded-2xl border text-xs font-black flex flex-col items-center justify-center gap-1.5 transition cursor-pointer ${
                        examForm.fileType === 'pdf' ? 'bg-indigo-600 text-white border-indigo-600 shadow-md' : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      <FileCheck className="w-5 h-5" /> PDF (.pdf)
                    </button>

                    <button
                      type="button"
                      onClick={() => setExamForm({ ...examForm, fileType: 'xlsx' })}
                      className={`p-3.5 rounded-2xl border text-xs font-black flex flex-col items-center justify-center gap-1.5 transition cursor-pointer ${
                        examForm.fileType === 'xlsx' ? 'bg-indigo-600 text-white border-indigo-600 shadow-md' : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      <FileSpreadsheet className="w-5 h-5" /> Excel (.xlsx)
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setExamForm({ ...examForm, fileType: 'gdrive' });
                        setDriveModalOpen(true);
                      }}
                      className={`p-3.5 rounded-2xl border text-xs font-black flex flex-col items-center justify-center gap-1.5 transition cursor-pointer ${
                        examForm.fileType === 'gdrive' ? 'bg-indigo-600 text-white border-indigo-600 shadow-md' : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      <Globe className="w-5 h-5" /> Google Drive
                    </button>
                  </div>

                  {/* INPUT CASO SEJA ARQUIVO OU DRIVE */}
                  {examForm.fileType !== 'online' && (
                    <div className="bg-white p-4 rounded-2xl border border-slate-200 space-y-2">
                      <label className="text-[11px] font-bold text-slate-600">
                        {examForm.fileType === 'gdrive' ? 'Link do Ficheiro no Google Drive' : `Carregar Ficheiro (${examForm.fileType?.toUpperCase()})`}
                      </label>
                      <input
                        type="text"
                        placeholder={examForm.fileType === 'gdrive' ? 'https://drive.google.com/file/d/...' : 'Nome ou caminho do ficheiro enviado...'}
                        value={examForm.fileName || ''}
                        onChange={(e) => setExamForm({ ...examForm, fileName: e.target.value })}
                        className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
                      />
                    </div>
                  )}

                  {/* EDITOR ONLINE SE SELECIONADO CRIAR ONLINE */}
                  {examForm.fileType === 'online' && (
                    <div className="bg-white p-5 rounded-2xl border border-indigo-200 space-y-4">
                      <div className="flex justify-between items-center">
                        <h5 className="text-xs font-black text-slate-900 uppercase tracking-wider">
                          Perguntas da Folha de Prova (Editor Online)
                        </h5>
                        <button
                          type="button"
                          onClick={() => setOnlineQuestions([
                            ...onlineQuestions,
                            { id: `${Date.now()}`, question: 'Nova questão da prova...', points: 2 }
                          ])}
                          className="px-3 py-1 bg-indigo-100 text-indigo-700 text-xs font-bold rounded-lg hover:bg-indigo-200"
                        >
                          + Adicionar Questão
                        </button>
                      </div>

                      <div className="space-y-3">
                        {onlineQuestions.map((q, idx) => (
                          <div key={q.id} className="flex gap-2 items-center bg-slate-50 p-3 rounded-xl border border-slate-200">
                            <span className="font-black text-xs text-indigo-600">Q{idx + 1}.</span>
                            <input
                              type="text"
                              value={q.question}
                              onChange={(e) => {
                                const updated = [...onlineQuestions];
                                updated[idx].question = e.target.value;
                                setOnlineQuestions(updated);
                              }}
                              className="flex-1 px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-medium"
                            />
                            <div className="flex items-center gap-1">
                              <span className="text-[10px] font-bold text-slate-500">Pts:</span>
                              <input
                                type="number"
                                min={1}
                                max={20}
                                value={q.points}
                                onChange={(e) => {
                                  const updated = [...onlineQuestions];
                                  updated[idx].points = Number(e.target.value);
                                  setOnlineQuestions(updated);
                                }}
                                className="w-14 px-2 py-1 bg-white border border-slate-200 rounded-lg text-xs font-bold"
                              />
                            </div>
                            <button
                              type="button"
                              onClick={() => setOnlineQuestions(onlineQuestions.filter(item => item.id !== q.id))}
                              className="p-1 text-rose-500 hover:bg-rose-50 rounded-lg"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* PERMISSÕES DE VISIBILIDADE APÓS PUBLICAÇÃO */}
                <div className="bg-amber-50/80 p-4 rounded-2xl border border-amber-200/80 space-y-2">
                  <span className="text-[11px] font-black uppercase text-amber-900 tracking-wider block flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5 text-amber-700" /> Restrição de Acesso Após Publicação
                  </span>
                  <div className="flex flex-wrap gap-4 text-xs font-bold text-slate-800">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={examForm.visibility?.teacher}
                        onChange={(e) => setExamForm({
                          ...examForm,
                          visibility: { ...examForm.visibility!, teacher: e.target.checked }
                        })}
                        className="rounded text-indigo-600 focus:ring-indigo-500"
                      />
                      Professor Responsável
                    </label>

                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={examForm.visibility?.pedagogical}
                        onChange={(e) => setExamForm({
                          ...examForm,
                          visibility: { ...examForm.visibility!, pedagogical: e.target.checked }
                        })}
                        className="rounded text-indigo-600 focus:ring-indigo-500"
                      />
                      Coordenação Pedagógica
                    </label>

                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={examForm.visibility?.secretariat}
                        onChange={(e) => setExamForm({
                          ...examForm,
                          visibility: { ...examForm.visibility!, secretariat: e.target.checked }
                        })}
                        className="rounded text-indigo-600 focus:ring-indigo-500"
                      />
                      Secretaria (quando necessário)
                    </label>
                  </div>
                </div>

                <div className="flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setExamFormOpen(false)}
                    className="px-5 py-2.5 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-xl text-xs font-bold"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-black uppercase tracking-wider shadow-md"
                  >
                    Publicar Folha de Prova
                  </button>
                </div>
              </form>
            )}

            {/* TABELA DE FOLHAS DE PROVA PUBLICADAS */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100 text-slate-700 uppercase text-[10px] font-black tracking-wider">
                  <tr>
                    <th className="p-3.5 rounded-l-xl">Disciplina / Avaliação</th>
                    <th className="p-3.5">Classe & Turma</th>
                    <th className="p-3.5">Docente Responsável</th>
                    <th className="p-3.5">Formato</th>
                    <th className="p-3.5">Acesso Permitido</th>
                    <th className="p-3.5 rounded-r-xl text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium text-slate-800">
                  {examSheets.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="p-8 text-center text-slate-400 font-medium">
                        Nenhuma folha de prova publicada.
                      </td>
                    </tr>
                  ) : (
                    examSheets.map((ex) => (
                      <tr key={ex.id} className="hover:bg-slate-50/80 transition">
                        <td className="p-3.5 space-y-0.5">
                          <p className="font-black text-slate-900">{ex.subject}</p>
                          <div className="flex items-center gap-1.5">
                            <span className="px-2 py-0.5 bg-indigo-100 text-indigo-800 rounded-md text-[10px] font-bold">
                              {ex.evaluationType}
                            </span>
                            <span className="text-[10px] text-slate-500 font-bold">{ex.term}</span>
                          </div>
                        </td>
                        <td className="p-3.5 font-bold text-slate-800">
                          {ex.gradeClass} ({ex.classGroup})
                          <p className="text-[10px] text-slate-500 font-normal">{ex.course}</p>
                        </td>
                        <td className="p-3.5 font-bold text-slate-700">{ex.teacherName}</td>
                        <td className="p-3.5 font-bold text-slate-900 uppercase text-[11px]">
                          📂 {ex.fileType}
                        </td>
                        <td className="p-3.5">
                          <div className="flex gap-1 text-[10px] font-black">
                            {ex.visibility?.teacher && <span className="px-1.5 py-0.5 bg-emerald-100 text-emerald-800 rounded">Docente</span>}
                            {ex.visibility?.pedagogical && <span className="px-1.5 py-0.5 bg-indigo-100 text-indigo-800 rounded">Pedagógico</span>}
                            {ex.visibility?.secretariat && <span className="px-1.5 py-0.5 bg-amber-100 text-amber-800 rounded">Sec</span>}
                          </div>
                        </td>
                        <td className="p-3.5 text-right space-x-1">
                          <button
                            onClick={() => handleDeleteExam(ex.id)}
                            className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg transition"
                            title="Eliminar"
                          >
                            <Trash2 className="w-4 h-4 inline" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 🎓 3. CONFIGURAÇÃO DE MATRÍCULAS                                          */}
      {/* ========================================================================= */}
      {activeModule === 'matriculas' && (
        <div className="space-y-8">
          <div className="bg-white p-6 sm:p-8 rounded-[2.5rem] border border-slate-200 shadow-xl space-y-6">
            <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
              <div className="w-10 h-10 bg-emerald-100 text-emerald-800 rounded-2xl flex items-center justify-center font-black">
                🎓
              </div>
              <div>
                <h3 className="text-lg font-black text-slate-900">
                  Central de Configuração de Matrículas & Inscrições
                </h3>
                <p className="text-xs text-slate-500 font-medium">
                  Defina o período de aberturas, vagas por turma, documentos obrigatórios e fluxo de homologação.
                </p>
              </div>
            </div>

            <form onSubmit={handleSaveEnrollmentConfig} className="space-y-6">
              {/* PERÍODO E STATUS DE MATRÍCULAS */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 bg-emerald-50/50 p-5 rounded-2xl border border-emerald-100">
                <div className="space-y-1">
                  <label className="text-xs font-black text-slate-700 uppercase">Ano Letivo</label>
                  <input
                    type="text"
                    required
                    value={enrollmentConfig.academicYear}
                    onChange={(e) => setEnrollmentConfig({ ...enrollmentConfig, academicYear: e.target.value })}
                    className="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-xs font-bold"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-black text-slate-700 uppercase">Data de Abertura</label>
                  <input
                    type="date"
                    required
                    value={enrollmentConfig.startDate}
                    onChange={(e) => setEnrollmentConfig({ ...enrollmentConfig, startDate: e.target.value })}
                    className="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-xs font-bold"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-black text-slate-700 uppercase">Data de Encerramento</label>
                  <input
                    type="date"
                    required
                    value={enrollmentConfig.endDate}
                    onChange={(e) => setEnrollmentConfig({ ...enrollmentConfig, endDate: e.target.value })}
                    className="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-xs font-bold"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-black text-slate-700 uppercase">Estado do Período</label>
                  <select
                    value={enrollmentConfig.status}
                    onChange={(e) => setEnrollmentConfig({ ...enrollmentConfig, status: e.target.value as any })}
                    className="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-xs font-black text-emerald-800"
                  >
                    <option value="Aberto">🟢 Aberto / Ativo</option>
                    <option value="Pausado">🟡 Pausado</option>
                    <option value="Encerrado">🔴 Encerrado</option>
                  </select>
                </div>
              </div>

              {/* MÁXIMO DE ALUNOS POR TURMA */}
              <div className="space-y-2">
                <label className="text-xs font-black text-slate-800 uppercase tracking-wider block">
                  Número Máximo de Alunos por Turma
                </label>
                <input
                  type="number"
                  min={10}
                  max={60}
                  value={enrollmentConfig.maxStudentsPerClass}
                  onChange={(e) => setEnrollmentConfig({ ...enrollmentConfig, maxStudentsPerClass: Number(e.target.value) })}
                  className="w-48 px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm font-black text-slate-900"
                />
              </div>

              {/* CLASSES DISPONÍVEIS */}
              <div className="space-y-2">
                <label className="text-xs font-black text-slate-800 uppercase tracking-wider block">
                  Classes Disponíveis para Matrícula
                </label>
                <div className="flex flex-wrap gap-2">
                  {CLASSES_LIST.map(cls => {
                    const isSelected = enrollmentConfig.availableClasses.includes(cls);
                    return (
                      <button
                        key={cls}
                        type="button"
                        onClick={() => toggleClassAvailable(cls)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                          isSelected ? 'bg-emerald-600 text-white shadow-sm' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        {isSelected ? '✓ ' : '+ '} {cls}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* CURSOS DISPONÍVEIS */}
              <div className="space-y-2">
                <label className="text-xs font-black text-slate-800 uppercase tracking-wider block">
                  Cursos Disponíveis
                </label>
                <div className="flex flex-wrap gap-2">
                  {COURSES_LIST.map(crs => {
                    const isSelected = enrollmentConfig.availableCourses.includes(crs);
                    return (
                      <button
                        key={crs}
                        type="button"
                        onClick={() => toggleCourseAvailable(crs)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                          isSelected ? 'bg-indigo-600 text-white shadow-sm' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        {isSelected ? '✓ ' : '+ '} {crs}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* DOCUMENTOS OBRIGATÓRIOS */}
              <div className="space-y-3 pt-3 border-t border-slate-100">
                <label className="text-xs font-black uppercase text-slate-800 tracking-wider block">
                  Documentos Obrigatórios Exigidos no Acto de Matrícula
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {enrollmentConfig.requiredDocuments.map((doc) => (
                    <div key={doc.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-200">
                      <span className="text-xs font-bold text-slate-800">{doc.name}</span>
                      <button
                        type="button"
                        onClick={() => toggleRequiredDoc(doc.id)}
                        className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase transition ${
                          doc.required ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'
                        }`}
                      >
                        {doc.required ? 'Obrigatório' : 'Opcional'}
                      </button>
                    </div>
                  ))}
                </div>

                <div className="flex gap-2 pt-2">
                  <input
                    type="text"
                    placeholder="Adicionar outro documento obrigatório..."
                    value={newDocName}
                    onChange={(e) => setNewDocName(e.target.value)}
                    className="flex-1 px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-medium"
                  />
                  <button
                    type="button"
                    onClick={handleAddCustomDoc}
                    className="px-4 py-2 bg-slate-800 text-white font-bold rounded-xl text-xs hover:bg-slate-900"
                  >
                    + Adicionar
                  </button>
                </div>
              </div>

              <div className="flex justify-end pt-3">
                <button
                  type="submit"
                  className="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black uppercase tracking-wider shadow-md cursor-pointer"
                >
                  Guardar Parâmetros de Matrícula
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* ✅ 4. CONFIRMAÇÕES ACADÉMICAS                                             */}
      {/* ========================================================================= */}
      {activeModule === 'confirmacoes' && (
        <div className="space-y-8">
          <div className="bg-white p-6 sm:p-8 rounded-[2.5rem] border border-slate-200 shadow-xl space-y-6">
            <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
              <div className="w-10 h-10 bg-sky-100 text-sky-800 rounded-2xl flex items-center justify-center font-black">
                ✅
              </div>
              <div>
                <h3 className="text-lg font-black text-slate-900">
                  Central de Validação & Confirmações Académicas
                </h3>
                <p className="text-xs text-slate-500 font-medium">
                  Área de chancela final para matrículas, pagamentos, emissão de documentos, folhas de prova e pautas de notas.
                </p>
              </div>
            </div>

            {/* FILTROS DE CONFIRMAÇÕES */}
            <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-200">
              <div className="relative w-full md:w-72">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="text"
                  placeholder="Pesquisar pedido ou aluno..."
                  value={confirmSearch}
                  onChange={(e) => setConfirmSearch(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 bg-white border border-slate-300 rounded-xl text-xs font-medium"
                />
              </div>

              <div className="flex flex-wrap gap-1 w-full md:w-auto">
                {(['todos', 'matriculas', 'pagamentos', 'documentos', 'folhas_prova', 'pautas'] as const).map((f) => (
                  <button
                    key={f}
                    onClick={() => setConfirmFilter(f)}
                    className={`px-3 py-1.5 rounded-xl text-[11px] font-black uppercase tracking-wider transition ${
                      confirmFilter === f ? 'bg-slate-900 text-white shadow-sm' : 'bg-white text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {f === 'todos' ? 'Todos' : f.replace('_', ' ')}
                  </button>
                ))}
              </div>
            </div>

            {/* LISTA DE ITEMS A VALIDAR */}
            <div className="space-y-4">
              {filteredConfirmations.length === 0 ? (
                <div className="p-8 text-center text-slate-400 font-medium bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                  Nenhum pedido de confirmação pendente ou encontrado nos filtros.
                </div>
              ) : (
                filteredConfirmations.map((item) => (
                  <div
                    key={item.id}
                    className="p-5 bg-white rounded-2xl border border-slate-200 shadow-xs hover:border-slate-300 transition flex flex-col md:flex-row justify-between items-start md:items-center gap-4"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 bg-sky-100 text-sky-800 rounded-md text-[10px] font-black uppercase">
                          {item.type.replace('_', ' ')}
                        </span>
                        <span className={`px-2.5 py-0.5 rounded-md text-[10px] font-black uppercase ${
                          item.status === 'Confirmado' ? 'bg-emerald-100 text-emerald-800' :
                          item.status === 'Rejeitado' ? 'bg-rose-100 text-rose-800' :
                          item.status === 'Correção Solicitada' ? 'bg-amber-100 text-amber-800' : 'bg-slate-200 text-slate-700'
                        }`}>
                          {item.status}
                        </span>
                      </div>

                      <h4 className="text-sm font-black text-slate-900">{item.title}</h4>
                      <p className="text-xs font-bold text-indigo-700">{item.studentOrRef}</p>
                      <p className="text-xs text-slate-600 font-medium max-w-xl">{item.details}</p>

                      {item.notes && (
                        <p className="text-[11px] font-bold text-amber-800 bg-amber-50 p-2 rounded-lg border border-amber-200">
                          Note / Justificativo: {item.notes}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap md:flex-col gap-2 shrink-0 text-right w-full md:w-auto">
                      {item.status === 'Pendente' && (
                        <>
                          <button
                            onClick={() => handleApproveConfirmation(item.id)}
                            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs rounded-xl shadow-xs transition cursor-pointer"
                          >
                            ✓ Confirmar / Aprovar
                          </button>
                          <button
                            onClick={() => handleRequestCorrection(item.id)}
                            className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs rounded-xl transition cursor-pointer"
                          >
                            ✏️ Pedir Correção
                          </button>
                          <button
                            onClick={() => setRejectionModalItem(item)}
                            className="px-4 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs rounded-xl transition cursor-pointer"
                          >
                            ✕ Rejeitar
                          </button>
                        </>
                      )}
                      {item.status === 'Confirmado' && (
                        <span className="text-xs font-black text-emerald-600 flex items-center justify-end gap-1">
                          <CheckCircle2 className="w-4 h-4" /> Processo Chancelado
                        </span>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* MODAL DE REJEIÇÃO COM JUSTIFICATIVO */}
      {rejectionModalItem && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <h3 className="text-base font-black text-slate-900">
              Rejeitar Confirmação Académica
            </h3>
            <p className="text-xs text-slate-600">
              Informe o motivo da rejeição para o solicitante:
            </p>

            <textarea
              rows={3}
              value={rejectionNote}
              onChange={(e) => setRejectionNote(e.target.value)}
              placeholder="Ex: Documento do Bilhete ilegível ou comprovativo inválido..."
              className="w-full p-3 bg-slate-50 border border-slate-300 rounded-xl text-xs font-medium"
            />

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setRejectionModalItem(null)}
                className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-bold"
              >
                Cancelar
              </button>
              <button
                onClick={handleRejectConfirmation}
                className="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-black"
              >
                Confirmar Rejeição
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL DE DUPLICAÇÃO DE CONFIGURAÇÃO DE PROPINAS */}
      {duplicateModalOpen && itemToDuplicate && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-5">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                <Copy className="w-5 h-5 text-indigo-600" /> Duplicar Tabela de Propinas
              </h3>
              <button onClick={() => setDuplicateModalOpen(false)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-600">
              Crie uma cópia exata dos valores e regras financeiras da <span className="font-bold text-slate-900">{itemToDuplicate.gradeClass} - {itemToDuplicate.course}</span> para outra turma/curso:
            </p>

            <div className="space-y-3 bg-slate-50 p-4 rounded-2xl border border-slate-200">
              <div className="space-y-1">
                <label className="text-xs font-black text-slate-700 uppercase">Classe de Destino</label>
                <select
                  value={targetDuplicateClass}
                  onChange={(e) => setTargetDuplicateClass(e.target.value)}
                  className="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-xs font-bold"
                >
                  {CLASSES_LIST.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-black text-slate-700 uppercase">Curso de Destino</label>
                <select
                  value={targetDuplicateCourse}
                  onChange={(e) => setTargetDuplicateCourse(e.target.value)}
                  className="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-xs font-bold"
                >
                  {COURSES_LIST.map(c => <option key={c} value={c}>{c}</option>)}
                </select>

                {targetDuplicateCourse === 'Outro' && (
                  <div className="mt-2 space-y-1">
                    <label className="text-[11px] font-black text-amber-800 uppercase">Nome do Novo Curso</label>
                    <input
                      type="text"
                      required
                      value={duplicateCustomCourse}
                      onChange={(e) => setDuplicateCustomCourse(e.target.value)}
                      className="w-full px-3.5 py-2 bg-amber-50 border border-amber-300 rounded-xl text-xs font-bold text-slate-900 focus:border-amber-500 outline-none"
                      placeholder="Digite o nome do novo curso..."
                    />
                  </div>
                )}
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={() => setDuplicateModalOpen(false)}
                className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-bold"
              >
                Cancelar
              </button>
              <button
                onClick={handleConfirmDuplicate}
                className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-black uppercase tracking-wider shadow-md"
              >
                Duplicar Configuração Agora
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL SIMULAÇÃO DE GOOGLE DRIVE */}
      {driveModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
                <Globe className="w-4 h-4 text-emerald-600" /> Importar do Google Drive
              </h3>
              <button onClick={() => setDriveModalOpen(false)} className="text-slate-400">
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-600">
              Selecione ou cole o link do documento armazenado na sua conta corporativa do Google Drive:
            </p>

            <input
              type="text"
              placeholder="https://drive.google.com/file/d/..."
              value={selectedDriveFile || ''}
              onChange={(e) => setSelectedDriveFile(e.target.value)}
              className="w-full p-3 bg-slate-50 border border-slate-300 rounded-xl text-xs font-medium"
            />

            <div className="flex justify-end gap-2">
              <button
                onClick={() => setDriveModalOpen(false)}
                className="px-4 py-2 bg-slate-100 text-slate-700 text-xs font-bold rounded-xl"
              >
                Cancelar
              </button>
              <button
                onClick={() => {
                  if (selectedDriveFile) {
                    setExamForm({ ...examForm, fileName: selectedDriveFile });
                  }
                  setDriveModalOpen(false);
                }}
                className="px-5 py-2 bg-emerald-600 text-white text-xs font-black rounded-xl"
              >
                Importar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL DE CONFIRMAÇÃO DE ELIMINAÇÃO DE PROPINA */}
      {itemToDelete && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-slate-100 space-y-5 text-center">
            <div className="w-16 h-16 bg-rose-100 text-rose-600 rounded-2xl flex items-center justify-center mx-auto text-3xl font-black shadow-inner">
              🗑️
            </div>
            <div className="space-y-2">
              <h3 className="text-lg font-black text-slate-900">Eliminar Tabela de Propina</h3>
              <p className="text-xs text-slate-600 font-medium leading-relaxed">
                Tem a certeza de que deseja eliminar definitivamente a configuração de propina para{' '}
                <strong className="text-slate-900 font-black">{itemToDelete.gradeClass} - {itemToDelete.course}</strong> (Ano Letivo {itemToDelete.academicYear})?
              </p>
            </div>
            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => setItemToDelete(null)}
                className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={confirmDeleteTuition}
                className="flex-1 py-3 bg-rose-600 hover:bg-rose-700 text-white font-black text-xs rounded-xl shadow-lg transition cursor-pointer"
              >
                Sim, Eliminar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
