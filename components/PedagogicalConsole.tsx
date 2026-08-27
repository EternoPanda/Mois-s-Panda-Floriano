import React, { useState, useEffect } from 'react';
import {
  BookOpen, Calendar, Clock, Award, Users, GraduationCap,
  ClipboardList, CheckSquare, Plus, Edit, Trash, Download,
  FileText, ChevronRight, Search, Check, X, FileCheck,
  HelpCircle, Info, BarChart2, Bell, Library, Compass,
  Settings, AlertCircle, FileSpreadsheet, Send, MessageSquare, ExternalLink
} from 'lucide-react';
import { Teacher, Student } from '../types';
import { exportStudentAttendanceToCSV } from '../utils/csvExporter';

// Let's import recharts to show elegant charts in the Pedagogical dashboard too!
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
  Cell
} from 'recharts';

interface PedagogicalConsoleProps {
  user: any;
  addAuditLog: (action: string, category: string, details: string) => void;
  teachers: Teacher[];
  setTeachers: React.Dispatch<React.SetStateAction<Teacher[]>>;
  students?: Student[];
}

export function PedagogicalConsole({
  user,
  addAuditLog,
  teachers,
  setTeachers,
  students = []
}: PedagogicalConsoleProps) {
  // Current Tab / Option
  const [activeTab, setActiveTab] = useState<string>('dashboard');

  // --- LOCAL STATES ---
  // 1. Classes / Turmas
  const [classes, setClasses] = useState<any[]>([
    { id: 't-ini', name: 'Iniciação', level: 'Iniciação', grade: 'Iniciação', supervisor: 'Profª. Maria Antónia', studentCount: 18, schedule: '08:00 - 12:00', room: 'Sala 01', academicYear: '2026' },
    { id: 't-pre', name: 'Pré-Escolar', level: 'Iniciação', grade: 'Pré-Escolar', supervisor: 'Profª. Teresa Neto', studentCount: 22, schedule: '08:00 - 12:00', room: 'Sala 02', academicYear: '2026' },
    { id: 't-1c', name: '1.ª Classe A', level: 'Ensino Primário', grade: '1.ª Classe', supervisor: 'Prof. João Diogo', studentCount: 30, schedule: '07:30 - 12:30', room: 'Sala 03', academicYear: '2026' },
    { id: 't-7c', name: '7.ª Classe B', level: 'Ensino Secundário', grade: '7.ª Classe', supervisor: 'Prof. Mateus Gaspar', studentCount: 28, schedule: '12:45 - 17:45', room: 'Sala 08', academicYear: '2026' },
    { id: 't-10inf', name: '10.ª Classe - Informática', level: 'Médio', grade: '10.ª Classe', course: 'Informática', supervisor: 'Prof. Carlos Rocha', studentCount: 32, schedule: '07:30 - 13:00', room: 'Laboratório 1', academicYear: '2026' },
    { id: 't-11cont', name: '11.ª Classe - Contabilidade', level: 'Médio', grade: '11.ª Classe', course: 'Contabilidade e Gestão', supervisor: 'Profª. Helena Costa', studentCount: 27, schedule: '12:45 - 18:15', room: 'Sala 15', academicYear: '2026' },
  ]);

  // 2. Courses
  const [courses, setCourses] = useState<any[]>([
    { id: 'c-inf', name: 'Informática', coordinator: 'Carlos Rocha', desc: 'Formação técnica focada em desenvolvimento de software, redes e suporte.', grades: ['10.ª Classe', '11.ª Classe', '12.ª Classe', '13.ª Classe'], subjects: ['Técnicas de Programação', 'Sistemas de Informação', 'Instalação de Redes', 'Física Aplicada'] },
    { id: 'c-bio', name: 'Ciências Físicas e Biológicas', coordinator: 'Amélia Ramos', desc: 'Curso geral preparatório para as áreas de saúde, biologia e engenharias.', grades: ['10.ª Classe', '11.ª Classe', '12.ª Classe'], subjects: ['Química', 'Biologia', 'Física', 'Matemática'] },
    { id: 'c-jur', name: 'Ciências Económicas e Jurídicas', coordinator: 'Marcos Afonso', desc: 'Formação em direito constitucional, economia geral e sociologia.', grades: ['10.ª Classe', '11.ª Classe', '12.ª Classe'], subjects: ['Direito', 'Economia', 'Sociologia', 'Introdução ao Empreendedorismo'] },
    { id: 'c-cont', name: 'Contabilidade e Gestão', coordinator: 'Helena Costa', desc: 'Ensino técnico em contabilidade financeira, fiscalidade e gestão empresarial.', grades: ['10.ª Classe', '11.ª Classe', '12.ª Classe', '13.ª Classe'], subjects: ['Contabilidade Geral', 'Fiscalidade', 'Cálculo Financeiro', 'Economia'] },
    { id: 'c-ele', name: 'Eletricidade', coordinator: 'José Neto', desc: 'Instalações elétricas domésticas, industriais e automação básica.', grades: ['10.ª Classe', '11.ª Classe', '12.ª Classe', '13.ª Classe'], subjects: ['Eletrotecnia', 'Sistemas Digitais', 'Instalações Elétricas'] },
  ]);

  // 3. Disciplines / Subjects
  const [subjects, setSubjects] = useState<any[]>([
    { id: 's-tp', name: 'Técnicas de Programação', teacher: 'Carlos Rocha', grade: '10.ª Classe', course: 'Informática', schedule: 'Terças e Quintas: 08:30 - 10:00', room: 'Lab 1', workload: '64h', whatsappUrl: 'https://chat.whatsapp.com/mock-tp10', syllabus: 'Introdução ao Algoritmo, Pseudocódigo, Estruturas de Decisão e Vetores.', chatMessages: [{ sender: 'Prof. Carlos', text: 'Boa tarde! Lembrem-se de submeter o plano da aula 1.' }] },
    { id: 's-mat', name: 'Matemática A', teacher: 'Mateus Gaspar', grade: '11.ª Classe', course: 'Ciências Físicas e Biológicas', schedule: 'Segundas e Quartas: 10:15 - 11:45', room: 'Sala 05', workload: '80h', whatsappUrl: 'https://chat.whatsapp.com/mock-mat11', syllabus: 'Análise Matemática, Funções Exponenciais e Logarítmicas, Trigonometria.', chatMessages: [] },
    { id: 's-qui', name: 'Química Geral', teacher: 'Mariana Silva', grade: '10.ª Classe', course: 'Ciências Físicas e Biológicas', schedule: 'Sextas: 07:30 - 09:45', room: 'Lab Química', workload: '45h', whatsappUrl: 'https://chat.whatsapp.com/mock-qui10', syllabus: 'Tabela Periódica, Ligações Químicas, Estequiometria.', chatMessages: [] },
  ]);

  // 4. Pedagogical Plans
  const [plans, setPlans] = useState<any[]>([
    { id: 'p1', title: 'Plano Anual - Informática 10.ª Classe', type: 'Anual', year: '2026', author: 'Carlos Rocha', fileType: 'pdf', fileName: 'plano_anual_informatica_10.pdf', date: '2026-02-10' },
    { id: 'p2', title: 'Plano Trimestral - Matemática 7.ª Classe', type: 'Trimestral', year: '2026', author: 'Mateus Gaspar', fileType: 'docx', fileName: 'plano_1tri_matematica_7.docx', date: '2026-03-01' },
    { id: 'p3', title: 'Plano Mensal - Química Experimental', type: 'Mensal', year: '2026', author: 'Mariana Silva', fileType: 'pdf', fileName: 'plano_abril_química_experimental.pdf', date: '2026-04-01' },
  ]);

  // 5. School Calendar Events
  const [calendarEvents, setCalendarEvents] = useState<any[]>([
    { id: 'e1', title: 'Abertura oficial do Ano Letivo', type: 'Início do Ano Letivo', date: '2026-02-15', desc: 'Cerimónia de receção aos alunos e encarregados de educação.' },
    { id: 'e2', title: 'Provas do 1.º Trimestre', type: 'Períodos de Avaliação', date: '2026-05-18', desc: 'Período oficial de testes e avaliações contínuas escritas.' },
    { id: 'e3', title: 'Férias de Junho', type: 'Férias', date: '2026-06-20', desc: 'Pausa letiva de meio de ano.' },
    { id: 'e4', title: 'Feira das Ciências e Tecnologia', type: 'Eventos', date: '2026-09-12', desc: 'Exposição de projetos de informática, mecânica e agropecuária.' },
  ]);

  // 6. Evaluations
  const [evaluations, setEvaluations] = useState<any[]>([
    { id: 'ev1', subject: 'Técnicas de Programação', teacher: 'Carlos Rocha', grade: '10.ª Classe - Informática', date: '2026-05-20', weight: '40%', maxScore: '20', type: 'Prova Trimestral' },
    { id: 'ev2', subject: 'Matemática A', teacher: 'Mateus Gaspar', grade: '11.ª Classe - Ciências', date: '2026-05-22', weight: '30%', maxScore: '20', type: 'Teste Escrito 1' },
    { id: 'ev3', subject: 'Química Geral', teacher: 'Mariana Silva', grade: '10.ª Classe - Ciências', date: '2026-05-15', weight: '15%', maxScore: '20', type: 'Trabalho de Laboratório' },
  ]);

  // 7. Grades / System of Notes
  const [grades, setGrades] = useState<any[]>([
    { id: 'g1', studentName: 'Adão Floriano', gradeName: '10.ª Classe', course: 'Informática', subjectName: 'Técnicas de Programação', teacherName: 'Carlos Rocha', t1: '14', t2: '16', t3: '', average: '15.0', status: 'Aprovado Parcial', approved: true },
    { id: 'g2', studentName: 'Sandra Mendes', gradeName: '10.ª Classe', course: 'Informática', subjectName: 'Técnicas de Programação', teacherName: 'Carlos Rocha', t1: '09', t2: '11', t3: '', average: '10.0', status: 'Recuperação', approved: false },
    { id: 'g3', studentName: 'Paulo Jorge', gradeName: '11.ª Classe', course: 'Ciências Físicas e Biológicas', subjectName: 'Matemática A', teacherName: 'Mateus Gaspar', t1: '12', t2: '13', t3: '', average: '12.5', status: 'Aprovado Parcial', approved: true },
    { id: 'g4', studentName: 'Lurdes Neto', gradeName: '11.ª Classe', course: 'Ciências Físicas e Biológicas', subjectName: 'Matemática A', teacherName: 'Mateus Gaspar', t1: '15', t2: '16', t3: '', average: '15.5', status: 'Aprovado Parcial', approved: true },
  ]);

  // 8. Student Attendance
  const [attendance, setAttendance] = useState<any[]>([
    { id: 'at1', studentName: 'Adão Floriano', className: '10.ª Classe', subject: 'Técnicas de Programação', date: '2026-07-14', status: 'Presente', justified: false },
    { id: 'at2', studentName: 'Sandra Mendes', className: '10.ª Classe', subject: 'Técnicas de Programação', date: '2026-07-14', status: 'Falta', justified: true, justificationReason: 'Consulta médica apresentada' },
    { id: 'at3', studentName: 'Paulo Jorge', className: '11.ª Classe', subject: 'Matemática A', date: '2026-07-14', status: 'Atraso', justified: false },
    { id: 'at4', studentName: 'Lurdes Neto', className: '11.ª Classe', subject: 'Matemática A', date: '2026-07-14', status: 'Presente', justified: false },
  ]);

  // 9. Digital Library
  const [libraryBooks, setLibraryBooks] = useState<any[]>([
    { id: 'b1', title: 'Algoritmos e Estrutura de Dados em C', author: 'Rui Figueiredo', type: 'Livro PDF', grade: '10.ª Classe', course: 'Informática', subject: 'Técnicas de Programação', fileUrl: '#' },
    { id: 'b2', title: 'Fundamentos de Química Orgânica', author: 'Dra. Isabel Silva', type: 'Guia Escrito', grade: '10.ª Classe', course: 'Ciências Físicas e Biológicas', subject: 'Química Geral', fileUrl: '#' },
    { id: 'b3', title: 'Dicionário de Expressões Matemáticas', author: 'Prof. Américo', type: 'Apostila', grade: '11.ª Classe', course: 'Qualquer', subject: 'Matemática A', fileUrl: '#' },
  ]);

  // 10. News / Avisos
  const [news, setNews] = useState<any[]>([
    { id: 'n1', title: 'I Olimpíada Escolar de Matemática', type: 'Olimpíadas', date: '2026-08-05', target: 'Alunos e Professores', content: 'Inscrições abertas para a primeira olimpíada com prémios especiais e bolsas.' },
    { id: 'n2', title: 'Reunião de Coordenação Pedagógica', type: 'Avisos', date: '2026-07-20', target: 'Professores', content: 'Planeamento das provas de recuperação extraordinárias e análise de notas.' },
  ]);

  // 11. Vocational Guidance (Ensino Médio)
  const [vocationalResources, setVocationalResources] = useState<any[]>([
    { id: 'v1', title: 'Guia Prático de Engenharia Informática', category: 'Carreiras', desc: 'O que faz, mercado de trabalho em Angola e principais universidades que oferecem.', link: '#' },
    { id: 'v2', title: 'Teste de Aptidão Vocacional Online', category: 'Testes', desc: 'Responda a 40 perguntas rápidas e descubra a sua área de destaque intelectual.', link: '#' },
    { id: 'v3', title: 'Oportunidades de Bolsas de Estudo INAGBE', category: 'Bolsas de Estudo', desc: 'Processo de candidatura, requisitos mínimos e documentação necessária para apoio nacional.', link: '#' },
  ]);

  // 12. Pedagogical Settings
  const [pedSettings, setPedSettings] = useState<any>({
    academicYear: '2026',
    activeQuarter: 'Segundo Trimestre',
    minPassingGrade: '10',
    attendanceRequirement: '75%',
    testWeight: '40%',
    examWeight: '60%',
  });

  // --- FILTERS & SEARCH STATES ---
  const [classSearch, setClassSearch] = useState('');
  const [courseSearch, setCourseSearch] = useState('');
  const [subjectSearch, setSubjectSearch] = useState('');
  const [teacherSearch, setTeacherSearch] = useState('');
  const [gradeSearch, setGradeSearch] = useState('');
  const [attendanceFilter, setAttendanceFilter] = useState('Todas');

  // --- FORM STATES (CREATIONS) ---
  const [showClassModal, setShowClassModal] = useState(false);
  const [classForm, setClassForm] = useState({ name: '', level: 'Médio', grade: '10.ª Classe', supervisor: '', studentCount: 0, schedule: '', room: '', academicYear: '2026' });

  const [showCourseModal, setShowCourseModal] = useState(false);
  const [courseForm, setCourseForm] = useState({ name: '', coordinator: '', desc: '', grades: [] as string[], subjects: [] as string[] });

  const [showSubjectModal, setShowSubjectModal] = useState(false);
  const [subjectForm, setSubjectForm] = useState({ name: '', teacher: '', grade: '10.ª Classe', course: 'Informática', schedule: '', room: '', workload: '', whatsappUrl: '', syllabus: '' });

  const [showPlanModal, setShowPlanModal] = useState(false);
  const [planForm, setPlanForm] = useState({ title: '', type: 'Trimestral', author: '', fileType: 'pdf', fileName: '' });

  const [showEventModal, setShowEventModal] = useState(false);
  const [eventForm, setEventForm] = useState({ title: '', type: 'Provas', date: '', desc: '' });

  const [showEvalModal, setShowEvalModal] = useState(false);
  const [evalForm, setEvalForm] = useState({ subject: '', teacher: '', grade: '', date: '', weight: '', maxScore: '20', type: 'Teste Escrito 1' });

  const [showGradeModal, setShowGradeModal] = useState(false);
  const [gradeForm, setGradeForm] = useState({ studentName: '', gradeName: '', course: '', subjectName: '', teacherName: '', t1: '', t2: '', t3: '', average: '', status: 'Em Avaliação', approved: false });

  const [selectedSubjectChat, setSelectedSubjectChat] = useState<string | null>(null);
  const [newChatMessage, setNewChatMessage] = useState('');

  // Editing Note
  const [editingGradeId, setEditingGradeId] = useState<string | null>(null);

  // --- HANDLERS ---
  const handleCreateClass = (e: React.FormEvent) => {
    e.preventDefault();
    const newClass = {
      ...classForm,
      id: `t-${Date.now()}`
    };
    setClasses([...classes, newClass]);
    addAuditLog(`Turma criada: ${classForm.name}`, 'PEDAGÓGICO', `Registada nova turma no nível ${classForm.level}.`);
    setShowClassModal(false);
    setClassForm({ name: '', level: 'Médio', grade: '10.ª Classe', supervisor: '', studentCount: 0, schedule: '', room: '', academicYear: '2026' });
  };

  const handleCreateCourse = (e: React.FormEvent) => {
    e.preventDefault();
    const newCourse = {
      ...courseForm,
      id: `c-${Date.now()}`
    };
    setCourses([...courses, newCourse]);
    addAuditLog(`Curso criado: ${courseForm.name}`, 'PEDAGÓGICO', `Coordenado por ${courseForm.coordinator}`);
    setShowCourseModal(false);
    setCourseForm({ name: '', coordinator: '', desc: '', grades: [], subjects: [] });
  };

  const handleCreateSubject = (e: React.FormEvent) => {
    e.preventDefault();
    const newSubj = {
      ...subjectForm,
      id: `s-${Date.now()}`,
      chatMessages: []
    };
    setSubjects([...subjects, newSubj]);
    addAuditLog(`Disciplina criada: ${subjectForm.name}`, 'PEDAGÓGICO', `Atribuída ao Prof. ${subjectForm.teacher}`);
    setShowSubjectModal(false);
    setSubjectForm({ name: '', teacher: '', grade: '10.ª Classe', course: 'Informática', schedule: '', room: '', workload: '', whatsappUrl: '', syllabus: '' });
  };

  const handleCreatePlan = (e: React.FormEvent) => {
    e.preventDefault();
    const newPlan = {
      ...planForm,
      id: `p-${Date.now()}`,
      year: pedSettings.academicYear,
      date: new Date().toISOString().split('T')[0]
    };
    setPlans([...plans, newPlan]);
    addAuditLog(`Plano planeado: ${planForm.title}`, 'PEDAGÓGICO', `Planeamento ${planForm.type} publicado.`);
    setShowPlanModal(false);
    setPlanForm({ title: '', type: 'Trimestral', author: '', fileType: 'pdf', fileName: '' });
  };

  const handleCreateEvent = (e: React.FormEvent) => {
    e.preventDefault();
    const newEvent = {
      ...eventForm,
      id: `e-${Date.now()}`
    };
    setCalendarEvents([...calendarEvents, newEvent]);
    addAuditLog(`Evento letivo criado: ${eventForm.title}`, 'PEDAGÓGICO', `Agendado para ${eventForm.date}`);
    setShowEventModal(false);
    setEventForm({ title: '', type: 'Provas', date: '', desc: '' });
  };

  const handleCreateEval = (e: React.FormEvent) => {
    e.preventDefault();
    const newEval = {
      ...evalForm,
      id: `ev-${Date.now()}`
    };
    setEvaluations([...evaluations, newEval]);
    addAuditLog(`Avaliação criada: ${evalForm.type}`, 'PEDAGÓGICO', `Disciplina: ${evalForm.subject}, Turma: ${evalForm.grade}`);
    setShowEvalModal(false);
    setEvalForm({ subject: '', teacher: '', grade: '', date: '', weight: '', maxScore: '20', type: 'Teste Escrito 1' });
  };

  const handleCreateGrade = (e: React.FormEvent) => {
    e.preventDefault();
    const avg = ((parseFloat(gradeForm.t1 || '0') + parseFloat(gradeForm.t2 || '0')) / 2).toFixed(1);
    const approved = parseFloat(avg) >= parseFloat(pedSettings.minPassingGrade);
    const newGrade = {
      ...gradeForm,
      id: editingGradeId || `g-${Date.now()}`,
      average: avg,
      status: approved ? 'Aprovado Parcial' : 'Recuperação',
      approved: approved
    };

    if (editingGradeId) {
      setGrades(grades.map(g => g.id === editingGradeId ? newGrade : g));
      addAuditLog(`Nota corrigida: ${gradeForm.studentName}`, 'PEDAGÓGICO', `Alteração registada com sucesso pelo utilizador.`);
      setEditingGradeId(null);
    } else {
      setGrades([...grades, newGrade]);
      addAuditLog(`Nota lançada: ${gradeForm.studentName}`, 'PEDAGÓGICO', `Média calculada de ${avg} Kz.`);
    }
    setShowGradeModal(false);
    setGradeForm({ studentName: '', gradeName: '', course: '', subjectName: '', teacherName: '', t1: '', t2: '', t3: '', average: '', status: 'Em Avaliação', approved: false });
  };

  const handlePostChatMessage = (subjId: string) => {
    if (!newChatMessage.trim()) return;
    setSubjects(subjects.map(s => {
      if (s.id === subjId) {
        return {
          ...s,
          chatMessages: [
            ...s.chatMessages,
            { sender: user?.name || 'Coord. Pedagógica', text: newChatMessage }
          ]
        };
      }
      return s;
    }));
    setNewChatMessage('');
  };

  // --- RENDER DOCK CHART DATA ---
  const academicChartData = [
    { name: 'Jan-Fev', freq: 94, aprov: 82 },
    { name: 'Mar-Abr', freq: 92, aprov: 85 },
    { name: 'Mai-Jun', freq: 95, aprov: 88 },
    { name: 'Jul', freq: 91, aprov: 86 },
  ];

  const distributionChartData = [
    { name: 'Iniciação', value: classes.filter(c => c.level === 'Iniciação').length },
    { name: 'Primário', value: classes.filter(c => c.level === 'Ensino Primário').length },
    { name: 'Secundário', value: classes.filter(c => c.level === 'Ensino Secundário').length },
    { name: 'Médio', value: classes.filter(c => c.level === 'Médio').length },
  ];

  const COLOR_PALETTE = ['#4F46E5', '#10B981', '#F59E0B', '#EF4444'];

  return (
    <div className="grid lg:grid-cols-12 gap-8 animate-fade-in" id="pedagogical-console">
      {/* NAVEGAÇÃO LATERAL (3 COLUNAS) */}
      <div className="lg:col-span-3 space-y-6">
        <div className="bg-white p-6 rounded-[2rem] shadow-xl border border-gray-100">
          <div className="flex items-center gap-3 pb-5 border-b border-gray-100 mb-4">
            <div className="w-10 h-10 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center text-xl font-bold">
              📚
            </div>
            <div>
              <h4 className="text-xs font-black text-gray-900 uppercase tracking-tight">Dep. Pedagógico</h4>
              <p className="text-[9px] text-gray-400 font-bold uppercase tracking-widest">Projeto: Teu Futuro</p>
            </div>
          </div>

          <div className="space-y-1">
            {[
              { id: 'dashboard', label: 'Dashboard', icon: BarChart2 },
              { id: 'classes', label: 'Gestão de Classes', icon: GraduationCap },
              { id: 'courses', label: 'Gestão de Cursos', icon: Compass },
              { id: 'subjects', label: 'Disciplinas', icon: BookOpen },
              { id: 'teachers', label: 'Professores', icon: Users },
              { id: 'plans', label: 'Planeamento', icon: ClipboardList },
              { id: 'calendar', label: 'Calendário Letivo', icon: Calendar },
              { id: 'evals', label: 'Avaliações', icon: CheckSquare },
              { id: 'grades', label: 'Sistema de Notas', icon: Award },
              { id: 'attendance', label: 'Frequência Escolar', icon: Clock },
              { id: 'library', label: 'Biblioteca Digital', icon: Library },
              { id: 'news', label: 'Avisos Pedagógicos', icon: Bell },
              { id: 'vocational', label: 'Orientação Vocacional', icon: Compass },
              { id: 'reports', label: 'Relatórios & Exportação', icon: FileSpreadsheet },
              { id: 'settings', label: 'Configurações', icon: Settings },
            ].map(tab => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  id={`btn-tab-${tab.id}`}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left transition-all text-xs font-bold ${
                    isActive
                      ? 'bg-indigo-600 text-white shadow-md shadow-indigo-100'
                      : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-gray-400'}`} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* CONTROLO DE INFORMAÇÕES RAPIDAS */}
        <div className="bg-gradient-to-br from-indigo-900 to-slate-900 p-6 rounded-[2rem] text-white space-y-4">
          <div className="flex items-center gap-2">
            <span className="text-xl">🎯</span>
            <h5 className="text-[11px] font-black uppercase tracking-widest text-indigo-200">Objetivo Geral</h5>
          </div>
          <p className="text-[11px] leading-relaxed text-indigo-100 font-medium">
            Garantir a qualidade do processo de aprendizagem, gerir o plano curricular da instituição e apoiar o corpo docente e discente em tempo real.
          </p>
          <div className="pt-2 border-t border-indigo-800 flex items-center justify-between text-[10px] text-indigo-300 font-bold">
            <span>ANO ACADÉMICO:</span>
            <span className="bg-indigo-800 px-2 py-0.5 rounded text-white">{pedSettings.academicYear}</span>
          </div>
        </div>
      </div>

      {/* PAINEL OPERACIONAL DIREITO (9 COLUNAS) */}
      <div className="lg:col-span-9 space-y-6">

        {/* 1. DASHBOARD VIEW */}
        {activeTab === 'dashboard' && (
          <div className="space-y-6" id="view-dashboard">
            {/* Cards de Métricas Principais */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: 'Turmas Ativas', val: classes.length, color: 'border-l-indigo-600', bg: 'bg-indigo-50/50' },
                { label: 'Disciplinas Ativas', val: subjects.length, color: 'border-l-emerald-600', bg: 'bg-emerald-50/50' },
                { label: 'Professores Ativos', val: teachers.length, color: 'border-l-amber-600', bg: 'bg-amber-50/50' },
                { label: 'Alunos Inscritos', val: students.length || 105, color: 'border-l-blue-600', bg: 'bg-blue-50/50' },
              ].map((c, idx) => (
                <div key={idx} className={`bg-white p-5 rounded-[1.8rem] border border-gray-100 border-l-4 ${c.color} shadow-sm space-y-2`}>
                  <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">{c.label}</p>
                  <h3 className="text-2xl font-black text-gray-900">{c.val}</h3>
                </div>
              ))}
            </div>

            {/* Segunda fileira de indicadores */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: 'Aulas Publicadas', val: '142', color: 'border-l-pink-600' },
                { label: 'Tarefas Ativas', val: '18', color: 'border-l-purple-600' },
                { label: 'Provas Agendadas', val: evaluations.length, color: 'border-l-orange-600' },
                { label: 'Taxa de Aprovação', val: '86.4%', color: 'border-l-teal-600' },
              ].map((c, idx) => (
                <div key={idx} className={`bg-white p-5 rounded-[1.8rem] border border-gray-100 border-l-4 ${c.color} shadow-sm space-y-2`}>
                  <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">{c.label}</p>
                  <h3 className="text-xl font-black text-gray-800">{c.val}</h3>
                </div>
              ))}
            </div>

            {/* Gráficos de Estatísticas */}
            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-md">
                <div className="mb-4">
                  <h4 className="text-xs font-black text-gray-900 uppercase tracking-tight">Rendimento Escolar vs Frequência</h4>
                  <p className="text-[9px] text-gray-400 font-bold uppercase tracking-wider">Histórico trimestral letivo</p>
                </div>
                <div className="h-60">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={academicChartData}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                      <XAxis dataKey="name" stroke="#9ca3af" fontSize={9} />
                      <YAxis stroke="#9ca3af" fontSize={9} />
                      <Tooltip />
                      <Legend wrapperStyle={{ fontSize: '10px' }} />
                      <Bar dataKey="freq" fill="#4F46E5" name="Frequência (%)" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="aprov" fill="#10B981" name="Aprovação (%)" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-md">
                <div className="mb-4">
                  <h4 className="text-xs font-black text-gray-900 uppercase tracking-tight">Distribuição de Turmas</h4>
                  <p className="text-[9px] text-gray-400 font-bold uppercase tracking-wider">Por nível académico</p>
                </div>
                <div className="h-60 flex items-center justify-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={distributionChartData}
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={75}
                        dataKey="value"
                      >
                        {distributionChartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLOR_PALETTE[index % COLOR_PALETTE.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend wrapperStyle={{ fontSize: '10px' }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Próximos Eventos e Avisos Rápidos */}
            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm space-y-4">
                <h4 className="text-xs font-black text-gray-900 uppercase tracking-wider flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-indigo-600" /> Próximos Eventos Pedagógicos
                </h4>
                <div className="space-y-3">
                  {calendarEvents.slice(0, 3).map(ev => (
                    <div key={ev.id} className="p-3 bg-gray-50 rounded-xl border border-gray-100 flex items-start gap-3">
                      <div className="px-2 py-1 bg-indigo-100 text-indigo-700 rounded text-[9px] font-bold uppercase tracking-tight mt-0.5">
                        {ev.type.split(' ')[0]}
                      </div>
                      <div>
                        <p className="text-xs font-bold text-gray-900">{ev.title}</p>
                        <p className="text-[10px] text-gray-500 mt-0.5">{ev.desc}</p>
                        <span className="text-[9px] text-indigo-600 font-semibold block mt-1">📅 {ev.date}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm space-y-4">
                <h4 className="text-xs font-black text-gray-900 uppercase tracking-wider flex items-center gap-2">
                  <Bell className="w-4 h-4 text-amber-500" /> Últimos Comunicados Pedagógicos
                </h4>
                <div className="space-y-3">
                  {news.slice(0, 2).map(n => (
                    <div key={n.id} className="p-3 bg-amber-50/50 rounded-xl border border-amber-100 flex items-start gap-3">
                      <span className="text-lg">📢</span>
                      <div>
                        <p className="text-xs font-bold text-gray-900">{n.title}</p>
                        <p className="text-[10px] text-gray-600 mt-0.5">{n.content}</p>
                        <span className="text-[9px] text-amber-700 font-black uppercase tracking-wider block mt-1">Para: {n.target}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 2. GESTÃO DE CLASSES */}
        {activeTab === 'classes' && (
          <div className="space-y-6" id="view-classes">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <h2 className="text-lg font-black text-gray-900 uppercase tracking-tight">Gestão de Classes</h2>
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Registo de Classes, Diretores de Turma e Horários</p>
              </div>
              <button
                id="btn-add-class"
                onClick={() => setShowClassModal(true)}
                className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-black uppercase tracking-tight transition-all flex items-center gap-2 shadow"
              >
                <Plus className="w-4 h-4" /> Nova Turma
              </button>
            </div>

            <div className="flex items-center gap-2 bg-white px-4 py-1 rounded-2xl border border-gray-100 shadow-sm max-w-md">
              <Search className="w-4 h-4 text-gray-400" />
              <input
                id="input-search-class"
                type="text"
                value={classSearch}
                onChange={e => setClassSearch(e.target.value)}
                placeholder="Pesquisar classe, diretor..."
                className="w-full py-2 bg-transparent outline-none text-xs font-medium text-gray-700"
              />
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              {classes.filter(c => c.name.toLowerCase().includes(classSearch.toLowerCase()) || c.supervisor.toLowerCase().includes(classSearch.toLowerCase())).map(cls => (
                <div key={cls.id} className="bg-white p-5 rounded-[2rem] border border-gray-100 shadow-sm hover:shadow-md transition-all space-y-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="px-2.5 py-1 bg-indigo-50 text-indigo-700 text-[9px] font-black uppercase tracking-wider rounded-full">
                        {cls.level}
                      </span>
                      <h4 className="text-sm font-black text-gray-900 mt-2">{cls.name}</h4>
                    </div>
                    <span className="text-xs font-bold text-gray-400">Ano: {cls.academicYear}</span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-[11px] font-bold text-gray-500 bg-gray-50 p-3.5 rounded-xl">
                    <div>👤 Dir: <span className="text-gray-950 font-black">{cls.supervisor}</span></div>
                    <div>👥 Alunos: <span className="text-gray-950 font-black">{cls.studentCount}</span></div>
                    <div>🕒 Horário: <span className="text-gray-950 font-black">{cls.schedule}</span></div>
                    <div>🚪 Sala: <span className="text-gray-950 font-black">{cls.room}</span></div>
                  </div>

                  <div className="flex gap-2 justify-end">
                    <button className="px-3 py-1.5 bg-gray-50 text-gray-700 hover:bg-gray-100 rounded-lg text-[10px] font-bold uppercase transition-all">
                      Horário
                    </button>
                    <button className="px-3 py-1.5 bg-red-50 text-red-600 hover:bg-red-100 rounded-lg text-[10px] font-bold uppercase transition-all">
                      Remover
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 3. GESTÃO DE CURSOS */}
        {activeTab === 'courses' && (
          <div className="space-y-6" id="view-courses">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <h2 className="text-lg font-black text-gray-900 uppercase tracking-tight">Gestão de Cursos do Ensino Médio</h2>
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Cursos Técnicos Profissionais e Científicos</p>
              </div>
              <button
                id="btn-add-course"
                onClick={() => setShowCourseModal(true)}
                className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-black uppercase tracking-tight transition-all flex items-center gap-2 shadow"
              >
                <Plus className="w-4 h-4" /> Novo Curso
              </button>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              {courses.map(crs => (
                <div key={crs.id} className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm hover:shadow-md transition-all space-y-4">
                  <div className="flex justify-between items-start">
                    <div className="w-10 h-10 bg-indigo-50 text-indigo-600 text-lg font-bold rounded-xl flex items-center justify-center">
                      🎓
                    </div>
                    <span className="px-2.5 py-0.5 bg-green-50 text-green-700 text-[8px] font-black uppercase tracking-wider rounded-full">
                      Coordenador: {crs.coordinator}
                    </span>
                  </div>

                  <div>
                    <h4 className="text-sm font-black text-gray-900 uppercase tracking-tight">{crs.name}</h4>
                    <p className="text-[11px] text-gray-500 mt-1 font-medium leading-relaxed">{crs.desc}</p>
                  </div>

                  <div className="space-y-1">
                    <p className="text-[9px] text-gray-400 font-bold uppercase tracking-wider">Disciplinas Principais:</p>
                    <div className="flex flex-wrap gap-1">
                      {crs.subjects.map((sub: string, idx: number) => (
                        <span key={idx} className="bg-gray-100 text-gray-600 px-2 py-0.5 rounded text-[9px] font-bold">
                          {sub}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex gap-2 justify-end pt-2 border-t border-gray-50">
                    <button className="px-3 py-1.5 bg-gray-50 text-gray-600 hover:bg-gray-100 rounded-lg text-[10px] font-bold uppercase transition-all">
                      Estrutura Curricular
                    </button>
                    <button className="px-3 py-1.5 bg-indigo-50 text-indigo-600 hover:bg-indigo-100 rounded-lg text-[10px] font-bold uppercase transition-all">
                      Relatório
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 4. GESTÃO DE DISCIPLINAS */}
        {activeTab === 'subjects' && (
          <div className="space-y-6" id="view-subjects">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <h2 className="text-lg font-black text-gray-900 uppercase tracking-tight">Gestão de Disciplinas</h2>
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Associação de Horários, Grupos de Apoio e Planos</p>
              </div>
              <button
                id="btn-add-subject"
                onClick={() => setShowSubjectModal(true)}
                className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-black uppercase tracking-tight transition-all flex items-center gap-2 shadow"
              >
                <Plus className="w-4 h-4" /> Nova Disciplina
              </button>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {subjects.map(sub => (
                <div key={sub.id} className="bg-white p-5 rounded-[2rem] border border-gray-100 shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] font-black text-indigo-600 bg-indigo-50 px-2.5 py-0.5 rounded-full uppercase">
                        {sub.grade}
                      </span>
                      <span className="text-[9px] text-gray-400 font-bold uppercase">{sub.workload}</span>
                    </div>

                    <h4 className="text-xs font-black text-gray-900 uppercase tracking-tight">{sub.name}</h4>
                    <p className="text-[11px] text-gray-600 font-medium">Docente: <strong className="text-gray-900">{sub.teacher}</strong></p>
                    <p className="text-[10px] text-gray-400 font-bold">📍 {sub.room} ({sub.schedule})</p>
                  </div>

                  <div className="space-y-2 pt-3 border-t border-gray-50">
                    <p className="text-[9px] text-gray-400 font-bold uppercase tracking-widest">Ações Rápidas:</p>
                    <div className="grid grid-cols-2 gap-1.5">
                      <button className="bg-indigo-50 hover:bg-indigo-100 text-indigo-700 px-2 py-1 rounded text-[9px] font-black uppercase tracking-tight transition-all">
                        📄 Pub. Aula
                      </button>
                      <button className="bg-emerald-50 hover:bg-emerald-100 text-emerald-700 px-2 py-1 rounded text-[9px] font-black uppercase tracking-tight transition-all">
                        📎 Material PDF
                      </button>
                      <button className="bg-amber-50 hover:bg-amber-100 text-amber-700 px-2 py-1 rounded text-[9px] font-black uppercase tracking-tight transition-all">
                        🎥 Pub. Vídeo
                      </button>
                      <button className="bg-red-50 hover:bg-red-100 text-red-700 px-2 py-1 rounded text-[9px] font-black uppercase tracking-tight transition-all">
                        📝 Criar Tarefa
                      </button>
                    </div>

                    <div className="flex gap-1.5 pt-1">
                      <a
                        href={sub.whatsappUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="flex-1 flex items-center justify-center gap-1.5 bg-green-500 hover:bg-green-600 text-white py-1 rounded text-[9px] font-black uppercase transition-all"
                      >
                        <span>WhatsApp Group</span> <ExternalLink className="w-2.5 h-2.5" />
                      </a>
                      <button
                        onClick={() => setSelectedSubjectChat(sub.id)}
                        className="px-2 py-1 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded text-[9px] font-black uppercase transition-all"
                      >
                        💬 Chat
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* CHAT DE DISCIPLINA MODAL / POPUP */}
            {selectedSubjectChat && (
              <div className="bg-gray-50 p-5 rounded-[2rem] border border-gray-100 shadow-sm space-y-4 max-w-xl">
                <div className="flex justify-between items-center border-b border-gray-100 pb-2">
                  <h4 className="text-xs font-black text-gray-900 uppercase">
                    Chat de Apoio: {subjects.find(s => s.id === selectedSubjectChat)?.name}
                  </h4>
                  <button onClick={() => setSelectedSubjectChat(null)} className="text-gray-400 hover:text-gray-900">
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="h-40 overflow-y-auto space-y-2 p-2 bg-white rounded-xl border border-gray-200 text-[11px]">
                  {subjects.find(s => s.id === selectedSubjectChat)?.chatMessages.map((msg: any, i: number) => (
                    <div key={i} className="p-2.5 bg-gray-50 rounded-lg">
                      <span className="font-bold text-indigo-600 block">{msg.sender}</span>
                      <p className="text-gray-700 font-medium">{msg.text}</p>
                    </div>
                  ))}
                  {subjects.find(s => s.id === selectedSubjectChat)?.chatMessages.length === 0 && (
                    <p className="text-gray-400 text-center py-8">Nenhuma mensagem neste fórum de apoio pedagógico.</p>
                  )}
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newChatMessage}
                    onChange={e => setNewChatMessage(e.target.value)}
                    placeholder="Escreva uma orientação..."
                    className="flex-1 p-3 bg-white border border-gray-200 rounded-xl outline-none text-xs font-medium"
                  />
                  <button
                    onClick={() => handlePostChatMessage(selectedSubjectChat)}
                    className="p-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl transition-all"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* 5. GESTÃO DE PROFESSORES */}
        {activeTab === 'teachers' && (
          <div className="space-y-6" id="view-teachers">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <h2 className="text-lg font-black text-gray-900 uppercase tracking-tight">Gestão de Professores</h2>
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Carga Horária, Classes Atribuídas e Desempenho Docente</p>
              </div>
              <div className="flex items-center gap-2 bg-white px-4 py-1.5 rounded-xl border border-gray-100 shadow-sm">
                <Search className="w-3.5 h-3.5 text-gray-400" />
                <input
                  type="text"
                  value={teacherSearch}
                  onChange={e => setTeacherSearch(e.target.value)}
                  placeholder="Pesquisar professor..."
                  className="bg-transparent outline-none text-xs font-bold text-gray-700"
                />
              </div>
            </div>

            <div className="bg-white rounded-[2rem] border border-gray-100 shadow-md overflow-hidden">
              <table className="w-full text-left text-xs font-bold text-gray-700">
                <thead className="bg-gray-50 text-[10px] text-gray-400 uppercase tracking-widest border-b border-gray-100">
                  <tr>
                    <th className="p-4 pl-6">Nome / Docente</th>
                    <th className="p-4">Cursos / Classes</th>
                    <th className="p-4">Aulas Semanais</th>
                    <th className="p-4">Estado</th>
                    <th className="p-4 text-right pr-6">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {teachers.filter(t => t.name.toLowerCase().includes(teacherSearch.toLowerCase())).map(tch => (
                    <tr key={tch.id} className="hover:bg-gray-50/50 transition-all">
                      <td className="p-4 pl-6">
                        <div className="flex items-center gap-2.5">
                          <span className="text-lg">👨‍🏫</span>
                          <div>
                            <p className="font-black text-gray-950 uppercase">{tch.name}</p>
                            <p className="text-[10px] text-indigo-600 font-bold uppercase tracking-wider">{tch.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="flex flex-wrap gap-1">
                          {tch.assignments?.map((a, i) => (
                            <span key={i} className="bg-gray-100 text-gray-600 px-2 py-0.5 rounded text-[8px]">
                              {a.grade} ({a.subjects[0]})
                            </span>
                          ))}
                          {(!tch.assignments || tch.assignments.length === 0) && (
                            <span className="text-gray-400 italic">Sem disciplinas atribuídas</span>
                          )}
                        </div>
                      </td>
                      <td className="p-4">
                        <span className="px-2.5 py-0.5 bg-indigo-50 text-indigo-700 text-[10px] font-black rounded">
                          12 Horas Letivas
                        </span>
                      </td>
                      <td className="p-4">
                        <span className="flex items-center gap-1.5 text-[10px] text-green-600 font-black">
                          <span className="w-2 h-2 rounded-full bg-green-500"></span> Activo
                        </span>
                      </td>
                      <td className="p-4 text-right pr-6 space-x-1">
                        <button className="px-2 py-1 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded text-[10px] font-bold uppercase">
                          Perfil
                        </button>
                        <button className="px-2 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded text-[10px] font-bold uppercase">
                          Avaliar
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 6. PLANEJAMENTO PEDAGÓGICO */}
        {activeTab === 'plans' && (
          <div className="space-y-6" id="view-plans">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <h2 className="text-lg font-black text-gray-900 uppercase tracking-tight">Planeamento Pedagógico</h2>
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Planos Curriculares Anuais, Trimestrais e Mensais</p>
              </div>
              <button
                id="btn-add-plan"
                onClick={() => setShowPlanModal(true)}
                className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-black uppercase tracking-tight transition-all flex items-center gap-2 shadow"
              >
                <Plus className="w-4 h-4" /> Novo Plano Letivo
              </button>
            </div>

            <div className="grid md:grid-cols-3 gap-4">
              {plans.map(p => (
                <div key={p.id} className="bg-white p-5 rounded-[2rem] border border-gray-100 shadow-sm space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="px-2 py-0.5 bg-indigo-100 text-indigo-700 rounded text-[9px] font-black uppercase">
                      {p.type}
                    </span>
                    <span className="text-xs font-bold text-gray-400">{p.year}</span>
                  </div>

                  <div>
                    <h4 className="text-xs font-black text-gray-900 uppercase tracking-tight">{p.title}</h4>
                    <p className="text-[10px] text-gray-500 font-semibold mt-1">Autor: {p.author}</p>
                  </div>

                  <div className="flex items-center justify-between p-2.5 bg-gray-50 rounded-xl">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">{p.fileType === 'pdf' ? '📕' : '📘'}</span>
                      <span className="text-[9px] font-black text-gray-600 truncate max-w-[120px]">{p.fileName}</span>
                    </div>
                    <button className="p-1.5 bg-indigo-50 text-indigo-600 hover:bg-indigo-100 rounded-md transition-all">
                      <Download className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 7. CALENDÁRIO ESCOLAR */}
        {activeTab === 'calendar' && (
          <div className="space-y-6" id="view-calendar">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <h2 className="text-lg font-black text-gray-900 uppercase tracking-tight">Calendário Escolar</h2>
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Cronograma de Atividades, Exames, Reuniões e Férias</p>
              </div>
              <button
                id="btn-add-event"
                onClick={() => setShowEventModal(true)}
                className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-black uppercase tracking-tight transition-all flex items-center gap-2 shadow"
              >
                <Plus className="w-4 h-4" /> Novo Evento Letivo
              </button>
            </div>

            <div className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-md">
              <div className="space-y-4">
                {calendarEvents.map(evt => (
                  <div key={evt.id} className="p-4 bg-gray-50 hover:bg-gray-100/50 rounded-2xl border border-gray-100 transition-all flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div className="flex items-start gap-3">
                      <div className="p-2.5 bg-indigo-100 text-indigo-700 text-lg rounded-xl flex items-center justify-center">
                        📅
                      </div>
                      <div>
                        <span className="text-[8px] font-black bg-indigo-50 text-indigo-700 px-2.5 py-0.5 rounded-full uppercase">
                          {evt.type}
                        </span>
                        <h4 className="text-xs font-black text-gray-900 mt-1 uppercase">{evt.title}</h4>
                        <p className="text-[11px] text-gray-500 font-medium">{evt.desc}</p>
                      </div>
                    </div>
                    <div className="text-left md:text-right">
                      <span className="text-[10px] font-black text-gray-900 block bg-gray-200/60 px-3 py-1 rounded-xl">
                        📅 {evt.date}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 8. GESTÃO DE AVALIAÇÕES */}
        {activeTab === 'evals' && (
          <div className="space-y-6" id="view-evals">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <h2 className="text-lg font-black text-gray-900 uppercase tracking-tight">Gestão de Avaliações</h2>
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Testes, Exames, Avaliações Contínuas e Pesos de Notas</p>
              </div>
              <button
                id="btn-add-eval"
                onClick={() => setShowEvalModal(true)}
                className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-black uppercase tracking-tight transition-all flex items-center gap-2 shadow"
              >
                <Plus className="w-4 h-4" /> Nova Avaliação
              </button>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {evaluations.map(ev => (
                <div key={ev.id} className="bg-white p-5 rounded-[2rem] border border-gray-100 shadow-sm space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-[9px] font-black bg-red-50 text-red-700 px-2 py-0.5 rounded uppercase">
                      {ev.type}
                    </span>
                    <span className="text-xs font-bold text-gray-400">Peso: {ev.weight}</span>
                  </div>

                  <div>
                    <h4 className="text-xs font-black text-gray-900 uppercase tracking-tight">{ev.subject}</h4>
                    <p className="text-[11px] text-gray-500 font-medium">Turma: {ev.grade}</p>
                    <p className="text-[10px] text-indigo-600 font-bold uppercase mt-1">Docente: {ev.teacher}</p>
                  </div>

                  <div className="pt-3 border-t border-gray-50 flex justify-between items-center text-[10px] text-gray-500 font-bold">
                    <span>Nota Máx: <strong className="text-gray-950">{ev.maxScore}</strong></span>
                    <span>Data: <strong className="text-gray-950">{ev.date}</strong></span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 9. SISTEMA DE NOTAS */}
        {activeTab === 'grades' && (
          <div className="space-y-6" id="view-grades">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <h2 className="text-lg font-black text-gray-900 uppercase tracking-tight">Sistema de Lançamento de Notas</h2>
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Aprovação de Notas, Boletins e Correção Retroativa</p>
              </div>
              <button
                id="btn-add-grade"
                onClick={() => {
                  setEditingGradeId(null);
                  setShowGradeModal(true);
                }}
                className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-black uppercase tracking-tight transition-all flex items-center gap-2 shadow"
              >
                <Plus className="w-4 h-4" /> Lançar Nova Nota
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              <div className="flex items-center gap-2 bg-white px-4 py-1.5 rounded-xl border border-gray-100 shadow-sm">
                <Search className="w-3.5 h-3.5 text-gray-400" />
                <input
                  type="text"
                  value={gradeSearch}
                  onChange={e => setGradeSearch(e.target.value)}
                  placeholder="Pesquisar aluno ou disciplina..."
                  className="bg-transparent outline-none text-xs font-bold text-gray-700"
                />
              </div>
            </div>

            <div className="bg-white rounded-[2rem] border border-gray-100 shadow-md overflow-hidden">
              <table className="w-full text-left text-xs font-bold text-gray-700">
                <thead className="bg-gray-50 text-[10px] text-gray-400 uppercase tracking-widest border-b border-gray-100">
                  <tr>
                    <th className="p-4 pl-6">Aluno</th>
                    <th className="p-4">Disciplina / Curso</th>
                    <th className="p-4 text-center">T1</th>
                    <th className="p-4 text-center">T2</th>
                    <th className="p-4 text-center">T3</th>
                    <th className="p-4 text-center">Média Geral</th>
                    <th className="p-4 text-center">Estado</th>
                    <th className="p-4 text-right pr-6">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {grades.filter(g => g.studentName.toLowerCase().includes(gradeSearch.toLowerCase()) || g.subjectName.toLowerCase().includes(gradeSearch.toLowerCase())).map(gr => (
                    <tr key={gr.id} className="hover:bg-gray-50/50 transition-all">
                      <td className="p-4 pl-6">
                        <p className="font-black text-gray-950 uppercase">{gr.studentName}</p>
                        <p className="text-[10px] text-gray-400">{gr.gradeName}</p>
                      </td>
                      <td className="p-4">
                        <p className="font-bold text-gray-900 uppercase">{gr.subjectName}</p>
                        <p className="text-[10px] text-indigo-600 font-bold uppercase tracking-wider">{gr.course || 'Ensino Geral'}</p>
                      </td>
                      <td className="p-4 text-center font-black text-gray-800">{gr.t1 || '-'}</td>
                      <td className="p-4 text-center font-black text-gray-800">{gr.t2 || '-'}</td>
                      <td className="p-4 text-center font-black text-gray-800">{gr.t3 || '-'}</td>
                      <td className="p-4 text-center">
                        <span className={`px-2 py-0.5 rounded font-black ${parseFloat(gr.average) >= parseFloat(pedSettings.minPassingGrade) ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                          {gr.average}
                        </span>
                      </td>
                      <td className="p-4 text-center">
                        <span className={`px-2 py-0.5 text-[9px] font-black rounded-full ${gr.approved ? 'bg-green-100 text-green-800' : 'bg-amber-100 text-amber-800'}`}>
                          {gr.status}
                        </span>
                      </td>
                      <td className="p-4 text-right pr-6 space-x-1">
                        <button
                          onClick={() => {
                            setEditingGradeId(gr.id);
                            setGradeForm({ ...gr });
                            setShowGradeModal(true);
                          }}
                          className="px-2 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded text-[9px] font-black uppercase transition-all"
                        >
                          Corrigir
                        </button>
                        <button className="px-2 py-1 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded text-[9px] font-black uppercase transition-all">
                          Boletim
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 10. FREQUÊNCIA ESCOLAR */}
        {activeTab === 'attendance' && (
          <div className="space-y-6" id="view-attendance">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <h2 className="text-lg font-black text-gray-900 uppercase tracking-tight">Frequência Escolar & Presenças</h2>
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Controlo Diário de Presenças, Justificações e Atrasos</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const filteredRecords = attendance.filter(at => attendanceFilter === 'Todas' || at.status === attendanceFilter);
                    exportStudentAttendanceToCSV(filteredRecords, 'Complexo Escolar Teu Futuro', {
                      status: attendanceFilter !== 'Todas' ? attendanceFilter : undefined
                    });
                  }}
                  className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-black uppercase flex items-center gap-1.5 transition-all shadow-sm"
                  title="Exportar Lista de Presenças para ficheiro CSV (Excel)"
                >
                  <Download className="w-3.5 h-3.5" />
                  Exportar CSV ({attendance.filter(at => attendanceFilter === 'Todas' || at.status === attendanceFilter).length})
                </button>
                {['Todas', 'Presente', 'Falta', 'Atraso'].map(f => (
                  <button
                    key={f}
                    onClick={() => setAttendanceFilter(f)}
                    className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase transition-all ${
                      attendanceFilter === f ? 'bg-indigo-600 text-white shadow-sm' : 'bg-white border border-gray-200 text-gray-500'
                    }`}
                  >
                    {f}s
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-[2rem] border border-gray-100 shadow-md overflow-hidden">
              <table className="w-full text-left text-xs font-bold text-gray-700">
                <thead className="bg-gray-50 text-[10px] text-gray-400 uppercase tracking-widest border-b border-gray-100">
                  <tr>
                    <th className="p-4 pl-6">Aluno</th>
                    <th className="p-4">Classe / Disciplina</th>
                    <th className="p-4 text-center">Data</th>
                    <th className="p-4 text-center">Estado</th>
                    <th className="p-4">Justificação</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {attendance.filter(at => attendanceFilter === 'Todas' || at.status === attendanceFilter).map(at => (
                    <tr key={at.id} className="hover:bg-gray-50/50 transition-all">
                      <td className="p-4 pl-6 font-black text-gray-950 uppercase">{at.studentName}</td>
                      <td className="p-4">
                        <p className="font-bold text-gray-900 uppercase">{at.subject}</p>
                        <p className="text-[10px] text-gray-400">{at.className}</p>
                      </td>
                      <td className="p-4 text-center text-gray-500 font-semibold">{at.date}</td>
                      <td className="p-4 text-center">
                        <span className={`px-2.5 py-1 text-[9px] font-black rounded-full ${
                          at.status === 'Presente' ? 'bg-green-100 text-green-800' :
                          at.status === 'Falta' ? 'bg-red-100 text-red-800' : 'bg-amber-100 text-amber-800'
                        }`}>
                          {at.status}
                        </span>
                      </td>
                      <td className="p-4 text-gray-500 font-medium">
                        {at.justified ? (
                          <span className="text-green-600 font-black flex items-center gap-1">
                            <Check className="w-3.5 h-3.5" /> {at.justificationReason || 'Justificada'}
                          </span>
                        ) : at.status === 'Falta' ? (
                          <span className="text-red-600 font-black flex items-center gap-1 cursor-pointer hover:underline">
                            ⚠️ Por Justificar
                          </span>
                        ) : '-'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 11. BIBLIOTECA DIGITAL */}
        {activeTab === 'library' && (
          <div className="space-y-6" id="view-library">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <h2 className="text-lg font-black text-gray-900 uppercase tracking-tight">Biblioteca Digital de Apoio</h2>
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Materiais em PDF, Vídeos Educativos e Apostilas do Teu Futuro</p>
              </div>
            </div>

            <div className="grid md:grid-cols-3 gap-4">
              {libraryBooks.map(bk => (
                <div key={bk.id} className="bg-white p-5 rounded-[2rem] border border-gray-100 shadow-sm space-y-4 flex flex-col justify-between">
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="px-2 py-0.5 bg-indigo-50 text-indigo-700 rounded text-[9px] font-black uppercase">
                        {bk.type}
                      </span>
                    </div>
                    <h4 className="text-xs font-black text-gray-900 uppercase tracking-tight">{bk.title}</h4>
                    <p className="text-[10px] text-gray-500 font-semibold">Autor: {bk.author}</p>
                    <p className="text-[9px] text-indigo-600 font-bold uppercase">{bk.subject} | {bk.grade}</p>
                  </div>

                  <button className="w-full flex items-center justify-center gap-2 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-[10px] font-black uppercase transition-all shadow-sm">
                    <Download className="w-3.5 h-3.5" /> Baixar Recurso
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 12. NOTÍCIAS PEDAGÓGICAS */}
        {activeTab === 'news' && (
          <div className="space-y-6" id="view-news">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <h2 className="text-lg font-black text-gray-900 uppercase tracking-tight">Avisos & Notícias Pedagógicas</h2>
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Feiras, Palestras, Projetos Científicos e Olimpíadas</p>
              </div>
            </div>

            <div className="space-y-4">
              {news.map(nw => (
                <div key={nw.id} className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm space-y-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="px-2.5 py-0.5 bg-indigo-50 text-indigo-700 text-[8px] font-black uppercase tracking-wider rounded-full">
                        {nw.type}
                      </span>
                      <h4 className="text-sm font-black text-gray-900 uppercase tracking-tight mt-2">{nw.title}</h4>
                    </div>
                    <span className="text-xs font-bold text-gray-400">{nw.date}</span>
                  </div>
                  <p className="text-xs text-gray-600 font-medium leading-relaxed">{nw.content}</p>
                  <div className="pt-2 border-t border-gray-50 flex justify-between text-[9px] text-gray-400 font-bold">
                    <span>Destinado a: <strong className="text-indigo-600">{nw.target}</strong></span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 13. ORIENTAÇÃO VOCACIONAL */}
        {activeTab === 'vocational' && (
          <div className="space-y-6" id="view-vocational">
            <div className="bg-indigo-900 text-white p-8 rounded-[2.5rem] space-y-4">
              <span className="text-2xl">🧭</span>
              <h2 className="text-xl font-black uppercase tracking-tight">Orientação Vocacional & Profissional</h2>
              <p className="text-xs text-indigo-200 leading-relaxed max-w-xl font-medium">
                Preparado exclusivamente para os alunos do Ensino Médio de Angola. Fornecemos testes de aptidão intelectual, informações sobre universidades públicas e privadas e oportunidades de bolsas nacionais.
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-4">
              {vocationalResources.map(res => (
                <div key={res.id} className="bg-white p-5 rounded-[2rem] border border-gray-100 shadow-sm flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <span className="px-2 py-0.5 bg-indigo-50 text-indigo-700 text-[8px] font-black uppercase rounded">
                      {res.category}
                    </span>
                    <h4 className="text-xs font-black text-gray-900 uppercase tracking-tight">{res.title}</h4>
                    <p className="text-[10px] text-gray-500 font-medium leading-relaxed">{res.desc}</p>
                  </div>
                  <button className="w-full py-2 bg-gray-950 hover:bg-black text-white rounded-xl text-[9px] font-black uppercase tracking-wider transition-all">
                    Aceder Guia Online
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 14. RELATÓRIOS */}
        {activeTab === 'reports' && (
          <div className="space-y-6" id="view-reports">
            <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-md space-y-6">
              <div>
                <h3 className="text-base font-black text-gray-900 uppercase tracking-tight">Central de Emissão de Relatórios</h3>
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Selecione o módulo para descarregar o documento oficial em formato digital</p>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                {[
                  { name: 'Aproveitamento e Rendimento Escolar', desc: 'Relação de notas de todas as turmas por trimestre letivo.' },
                  { name: 'Relatório de Assiduidade e Presenças', desc: 'Controlo geral de faltas de alunos e justificações.' },
                  { name: 'Mapeamento Geral de Turmas e Cursos', desc: 'Listagem de diretores de turma, alunos matriculados e salas ocupadas.' },
                  { name: 'Estatísticas de Avaliações Contínuas', desc: 'Número total de testes, pesos e médias obtidas por disciplina.' }
                ].map((rep, idx) => (
                  <div key={idx} className="p-4 bg-gray-50 rounded-2xl border border-gray-100 flex justify-between items-center">
                    <div>
                      <h4 className="text-xs font-black text-gray-900 uppercase">{rep.name}</h4>
                      <p className="text-[10px] text-gray-500 font-medium mt-1">{rep.desc}</p>
                    </div>
                    <div className="flex gap-2">
                      <button className="p-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-all" title="Baixar PDF">
                        <FileText className="w-4 h-4" />
                      </button>
                      <button className="p-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg transition-all" title="Baixar Excel">
                        <Download className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 15. CONFIGURAÇÕES */}
        {activeTab === 'settings' && (
          <div className="space-y-6" id="view-settings">
            <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-md space-y-6">
              <div>
                <h3 className="text-base font-black text-gray-900 uppercase tracking-tight">Configurações do Departamento Pedagógico</h3>
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Definição de Métricas Curriculares e Ano Letivo Ativo</p>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block">Ano Letivo Ativo</label>
                  <input
                    type="text"
                    value={pedSettings.academicYear}
                    onChange={e => setPedSettings({ ...pedSettings, academicYear: e.target.value })}
                    className="w-full p-4 bg-gray-50 border border-gray-200 rounded-2xl outline-none font-bold text-gray-800 text-xs"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block">Trimestre Letivo Ativo</label>
                  <select
                    value={pedSettings.activeQuarter}
                    onChange={e => setPedSettings({ ...pedSettings, activeQuarter: e.target.value })}
                    className="w-full p-4 bg-gray-50 border border-gray-200 rounded-2xl outline-none font-bold text-gray-800 text-xs"
                  >
                    <option value="Primeiro Trimestre">Primeiro Trimestre</option>
                    <option value="Segundo Trimestre">Segundo Trimestre</option>
                    <option value="Terceiro Trimestre">Terceiro Trimestre</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block">Nota Mínima de Transição</label>
                  <input
                    type="number"
                    value={pedSettings.minPassingGrade}
                    onChange={e => setPedSettings({ ...pedSettings, minPassingGrade: e.target.value })}
                    className="w-full p-4 bg-gray-50 border border-gray-200 rounded-2xl outline-none font-bold text-gray-800 text-xs"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block">Presença Mínima Obrigatória</label>
                  <input
                    type="text"
                    value={pedSettings.attendanceRequirement}
                    onChange={e => setPedSettings({ ...pedSettings, attendanceRequirement: e.target.value })}
                    className="w-full p-4 bg-gray-50 border border-gray-200 rounded-2xl outline-none font-bold text-gray-800 text-xs"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-gray-50 text-right">
                <button
                  onClick={() => {
                    addAuditLog('Parâmetros Pedagógicos Atualizados', 'PEDAGÓGICO', `Nota mínima configurada para ${pedSettings.minPassingGrade}`);
                    alert('Definições atualizadas com sucesso!');
                  }}
                  className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl text-xs font-black uppercase tracking-wider transition-all"
                >
                  Salvar Parâmetros
                </button>
              </div>
            </div>
          </div>
        )}

      </div>

      {/* --- MODAIS DE CADASTRO --- */}

      {/* 1. Modal Nova Classe */}
      {showClassModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white p-8 rounded-[2.5rem] shadow-2xl max-w-lg w-full space-y-6">
            <div className="flex justify-between items-center border-b border-gray-100 pb-3">
              <h3 className="text-base font-black text-gray-900 uppercase">Registar Nova Turma / Classe</h3>
              <button onClick={() => setShowClassModal(false)} className="text-gray-400 hover:text-gray-900">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateClass} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[9px] font-black text-gray-400 uppercase tracking-wider block mb-1">Nome da Turma</label>
                  <input
                    type="text"
                    required
                    value={classForm.name}
                    onChange={e => setClassForm({ ...classForm, name: e.target.value })}
                    placeholder="Ex: 10.ª Classe - A"
                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="text-[9px] font-black text-gray-400 uppercase tracking-wider block mb-1">Nível de Ensino</label>
                  <select
                    value={classForm.level}
                    onChange={e => setClassForm({ ...classForm, level: e.target.value })}
                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none text-xs font-bold"
                  >
                    <option value="Iniciação">Iniciação</option>
                    <option value="Ensino Primário">Ensino Primário</option>
                    <option value="Ensino Secundário">Ensino Secundário</option>
                    <option value="Médio">Médio</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[9px] font-black text-gray-400 uppercase tracking-wider block mb-1">Diretor de Turma</label>
                  <input
                    type="text"
                    required
                    value={classForm.supervisor}
                    onChange={e => setClassForm({ ...classForm, supervisor: e.target.value })}
                    placeholder="Nome do Professor"
                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="text-[9px] font-black text-gray-400 uppercase tracking-wider block mb-1">Sala de Aula</label>
                  <input
                    type="text"
                    value={classForm.room}
                    onChange={e => setClassForm({ ...classForm, room: e.target.value })}
                    placeholder="Ex: Sala 08"
                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none text-xs font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[9px] font-black text-gray-400 uppercase tracking-wider block mb-1">Horário de Aulas</label>
                  <input
                    type="text"
                    value={classForm.schedule}
                    onChange={e => setClassForm({ ...classForm, schedule: e.target.value })}
                    placeholder="Ex: 08:00 - 12:00"
                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="text-[9px] font-black text-gray-400 uppercase tracking-wider block mb-1">Quantidade de Alunos</label>
                  <input
                    type="number"
                    value={classForm.studentCount}
                    onChange={e => setClassForm({ ...classForm, studentCount: parseInt(e.target.value) || 0 })}
                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none text-xs font-bold"
                  />
                </div>
              </div>

              <button type="submit" className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-black uppercase tracking-wider transition-all">
                Gravar Classe
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 2. Modal Novo Curso */}
      {showCourseModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white p-8 rounded-[2.5rem] shadow-2xl max-w-lg w-full space-y-6">
            <div className="flex justify-between items-center border-b border-gray-100 pb-3">
              <h3 className="text-base font-black text-gray-900 uppercase">Registar Novo Curso Técnico</h3>
              <button onClick={() => setShowCourseModal(false)} className="text-gray-400 hover:text-gray-900">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateCourse} className="space-y-4">
              <div>
                <label className="text-[9px] font-black text-gray-400 uppercase tracking-wider block mb-1">Nome do Curso</label>
                <input
                  type="text"
                  required
                  value={courseForm.name}
                  onChange={e => setCourseForm({ ...courseForm, name: e.target.value })}
                  placeholder="Ex: Contabilidade e Gestão"
                  className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none text-xs font-bold"
                />
              </div>

              <div>
                <label className="text-[9px] font-black text-gray-400 uppercase tracking-wider block mb-1">Coordenador do Curso</label>
                <input
                  type="text"
                  required
                  value={courseForm.coordinator}
                  onChange={e => setCourseForm({ ...courseForm, coordinator: e.target.value })}
                  placeholder="Nome do Docente responsável"
                  className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none text-xs font-bold"
                />
              </div>

              <div>
                <label className="text-[9px] font-black text-gray-400 uppercase tracking-wider block mb-1">Descrição Curricular</label>
                <textarea
                  value={courseForm.desc}
                  onChange={e => setCourseForm({ ...courseForm, desc: e.target.value })}
                  placeholder="Descreva brevemente as competências do curso técnico..."
                  className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none text-xs font-bold h-24 resize-none"
                />
              </div>

              <button type="submit" className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-black uppercase tracking-wider transition-all">
                Gravar Curso
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 3. Modal Nova Disciplina */}
      {showSubjectModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white p-8 rounded-[2.5rem] shadow-2xl max-w-lg w-full space-y-6">
            <div className="flex justify-between items-center border-b border-gray-100 pb-3">
              <h3 className="text-base font-black text-gray-900 uppercase">Cadastrar Disciplina</h3>
              <button onClick={() => setShowSubjectModal(false)} className="text-gray-400 hover:text-gray-900">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateSubject} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[9px] font-black text-gray-400 uppercase tracking-wider block mb-1">Nome da Disciplina</label>
                  <input
                    type="text"
                    required
                    value={subjectForm.name}
                    onChange={e => setSubjectForm({ ...subjectForm, name: e.target.value })}
                    placeholder="Ex: Introdução ao Algoritmo"
                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="text-[9px] font-black text-gray-400 uppercase tracking-wider block mb-1">Professor Responsável</label>
                  <input
                    type="text"
                    required
                    value={subjectForm.teacher}
                    onChange={e => setSubjectForm({ ...subjectForm, teacher: e.target.value })}
                    placeholder="Ex: Carlos Rocha"
                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none text-xs font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[9px] font-black text-gray-400 uppercase tracking-wider block mb-1">Classe</label>
                  <input
                    type="text"
                    value={subjectForm.grade}
                    onChange={e => setSubjectForm({ ...subjectForm, grade: e.target.value })}
                    placeholder="Ex: 10.ª Classe"
                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="text-[9px] font-black text-gray-400 uppercase tracking-wider block mb-1">Carga Horária Anual</label>
                  <input
                    type="text"
                    value={subjectForm.workload}
                    onChange={e => setSubjectForm({ ...subjectForm, workload: e.target.value })}
                    placeholder="Ex: 64 horas"
                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none text-xs font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="text-[9px] font-black text-gray-400 uppercase tracking-wider block mb-1">Link Grupo WhatsApp</label>
                <input
                  type="text"
                  value={subjectForm.whatsappUrl}
                  onChange={e => setSubjectForm({ ...subjectForm, whatsappUrl: e.target.value })}
                  placeholder="https://chat.whatsapp.com/..."
                  className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none text-xs font-bold"
                />
              </div>

              <button type="submit" className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-black uppercase tracking-wider transition-all">
                Gravar Disciplina
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 4. Modal Novo Plano */}
      {showPlanModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white p-8 rounded-[2.5rem] shadow-2xl max-w-lg w-full space-y-6">
            <div className="flex justify-between items-center border-b border-gray-100 pb-3">
              <h3 className="text-base font-black text-gray-900 uppercase">Publicar Planeamento Curricular</h3>
              <button onClick={() => setShowPlanModal(false)} className="text-gray-400 hover:text-gray-900">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreatePlan} className="space-y-4">
              <div>
                <label className="text-[9px] font-black text-gray-400 uppercase tracking-wider block mb-1">Título do Planeamento</label>
                <input
                  type="text"
                  required
                  value={planForm.title}
                  onChange={e => setPlanForm({ ...planForm, title: e.target.value })}
                  placeholder="Ex: Plano Anual de Língua Portuguesa"
                  className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none text-xs font-bold"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[9px] font-black text-gray-400 uppercase tracking-wider block mb-1">Tipo de Plano</label>
                  <select
                    value={planForm.type}
                    onChange={e => setPlanForm({ ...planForm, type: e.target.value })}
                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none text-xs font-bold"
                  >
                    <option value="Anual">Anual</option>
                    <option value="Trimestral">Trimestral</option>
                    <option value="Mensal">Mensal</option>
                    <option value="Semanal">Semanal</option>
                  </select>
                </div>
                <div>
                  <label className="text-[9px] font-black text-gray-400 uppercase tracking-wider block mb-1">Autor / Coordenador</label>
                  <input
                    type="text"
                    required
                    value={planForm.author}
                    onChange={e => setPlanForm({ ...planForm, author: e.target.value })}
                    placeholder="Ex: Profª. Teresa Neto"
                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none text-xs font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[9px] font-black text-gray-400 uppercase tracking-wider block mb-1">Tipo de Ficheiro</label>
                  <select
                    value={planForm.fileType}
                    onChange={e => setPlanForm({ ...planForm, fileType: e.target.value })}
                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none text-xs font-bold"
                  >
                    <option value="pdf">PDF (Documento Letivo)</option>
                    <option value="docx">Word (Editável)</option>
                  </select>
                </div>
                <div>
                  <label className="text-[9px] font-black text-gray-400 uppercase tracking-wider block mb-1">Nome do Arquivo</label>
                  <input
                    type="text"
                    required
                    value={planForm.fileName}
                    onChange={e => setPlanForm({ ...planForm, fileName: e.target.value })}
                    placeholder="Ex: plano_anual_2026.pdf"
                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none text-xs font-bold"
                  />
                </div>
              </div>

              <button type="submit" className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-black uppercase tracking-wider transition-all">
                Publicar Plano
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 5. Modal Novo Evento Calendário */}
      {showEventModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white p-8 rounded-[2.5rem] shadow-2xl max-w-lg w-full space-y-6">
            <div className="flex justify-between items-center border-b border-gray-100 pb-3">
              <h3 className="text-base font-black text-gray-900 uppercase">Agendar Evento Letivo</h3>
              <button onClick={() => setShowEventModal(false)} className="text-gray-400 hover:text-gray-900">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateEvent} className="space-y-4">
              <div>
                <label className="text-[9px] font-black text-gray-400 uppercase tracking-wider block mb-1">Título do Evento</label>
                <input
                  type="text"
                  required
                  value={eventForm.title}
                  onChange={e => setEventForm({ ...eventForm, title: e.target.value })}
                  placeholder="Ex: Provas do Primeiro Trimestre"
                  className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none text-xs font-bold"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[9px] font-black text-gray-400 uppercase tracking-wider block mb-1">Categoria Letiva</label>
                  <select
                    value={eventForm.type}
                    onChange={e => setEventForm({ ...eventForm, type: e.target.value })}
                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none text-xs font-bold"
                  >
                    <option value="Início do Ano Letivo">Início do Ano Letivo</option>
                    <option value="Fim do Ano Letivo">Fim do Ano Letivo</option>
                    <option value="Períodos de Avaliação">Períodos de Avaliação</option>
                    <option value="Provas">Provas</option>
                    <option value="Exames">Exames</option>
                    <option value="Férias">Férias</option>
                    <option value="Atividades">Atividades</option>
                    <option value="Excursões">Excursões</option>
                    <option value="Reuniões">Reuniões</option>
                    <option value="Eventos">Eventos</option>
                  </select>
                </div>
                <div>
                  <label className="text-[9px] font-black text-gray-400 uppercase tracking-wider block mb-1">Data Agendada</label>
                  <input
                    type="date"
                    required
                    value={eventForm.date}
                    onChange={e => setEventForm({ ...eventForm, date: e.target.value })}
                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none text-xs font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="text-[9px] font-black text-gray-400 uppercase tracking-wider block mb-1">Descrição Informativa</label>
                <textarea
                  value={eventForm.desc}
                  onChange={e => setEventForm({ ...eventForm, desc: e.target.value })}
                  placeholder="Instruções para professores e encarregados..."
                  className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none text-xs font-bold h-20 resize-none"
                />
              </div>

              <button type="submit" className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-black uppercase tracking-wider transition-all">
                Publicar no Calendário
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 6. Modal Nova Avaliação */}
      {showEvalModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white p-8 rounded-[2.5rem] shadow-2xl max-w-lg w-full space-y-6">
            <div className="flex justify-between items-center border-b border-gray-100 pb-3">
              <h3 className="text-base font-black text-gray-900 uppercase">Criar Nova Avaliação</h3>
              <button onClick={() => setShowEvalModal(false)} className="text-gray-400 hover:text-gray-900">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateEval} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[9px] font-black text-gray-400 uppercase tracking-wider block mb-1">Disciplina</label>
                  <input
                    type="text"
                    required
                    value={evalForm.subject}
                    onChange={e => setEvalForm({ ...evalForm, subject: e.target.value })}
                    placeholder="Ex: Matemática A"
                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="text-[9px] font-black text-gray-400 uppercase tracking-wider block mb-1">Professor</label>
                  <input
                    type="text"
                    required
                    value={evalForm.teacher}
                    onChange={e => setEvalForm({ ...evalForm, teacher: e.target.value })}
                    placeholder="Docente responsável"
                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none text-xs font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[9px] font-black text-gray-400 uppercase tracking-wider block mb-1">Turma / Grade</label>
                  <input
                    type="text"
                    required
                    value={evalForm.grade}
                    onChange={e => setEvalForm({ ...evalForm, grade: e.target.value })}
                    placeholder="Ex: 10.ª Classe"
                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="text-[9px] font-black text-gray-400 uppercase tracking-wider block mb-1">Tipo de Avaliação</label>
                  <select
                    value={evalForm.type}
                    onChange={e => setEvalForm({ ...evalForm, type: e.target.value })}
                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none text-xs font-bold"
                  >
                    <option value="Testes">Testes</option>
                    <option value="Trabalhos">Trabalhos</option>
                    <option value="Avaliações Contínuas">Avaliações Contínuas</option>
                    <option value="Provas">Provas</option>
                    <option value="Exames">Exames</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="text-[9px] font-black text-gray-400 uppercase tracking-wider block mb-1">Data</label>
                  <input
                    type="date"
                    required
                    value={evalForm.date}
                    onChange={e => setEvalForm({ ...evalForm, date: e.target.value })}
                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="text-[9px] font-black text-gray-400 uppercase tracking-wider block mb-1">Peso da Nota</label>
                  <input
                    type="text"
                    required
                    value={evalForm.weight}
                    onChange={e => setEvalForm({ ...evalForm, weight: e.target.value })}
                    placeholder="Ex: 40%"
                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="text-[9px] font-black text-gray-400 uppercase tracking-wider block mb-1">Nota Máxima</label>
                  <input
                    type="text"
                    required
                    value={evalForm.maxScore}
                    onChange={e => setEvalForm({ ...evalForm, maxScore: e.target.value })}
                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none text-xs font-bold"
                  />
                </div>
              </div>

              <button type="submit" className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-black uppercase tracking-wider transition-all">
                Gravar Avaliação
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 7. Modal Sistema de Notas (Lançamento / Correção) */}
      {showGradeModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white p-8 rounded-[2.5rem] shadow-2xl max-w-lg w-full space-y-6">
            <div className="flex justify-between items-center border-b border-gray-100 pb-3">
              <h3 className="text-base font-black text-gray-900 uppercase">
                {editingGradeId ? 'Corrigir Nota Registada' : 'Lançar Nota de Aluno'}
              </h3>
              <button onClick={() => setShowGradeModal(false)} className="text-gray-400 hover:text-gray-900">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateGrade} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[9px] font-black text-gray-400 uppercase tracking-wider block mb-1">Nome do Aluno</label>
                  <input
                    type="text"
                    required
                    value={gradeForm.studentName}
                    onChange={e => setGradeForm({ ...gradeForm, studentName: e.target.value })}
                    placeholder="Nome do discente"
                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="text-[9px] font-black text-gray-400 uppercase tracking-wider block mb-1">Disciplina</label>
                  <input
                    type="text"
                    required
                    value={gradeForm.subjectName}
                    onChange={e => setGradeForm({ ...gradeForm, subjectName: e.target.value })}
                    placeholder="Ex: Técnicas de Programação"
                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none text-xs font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="text-[9px] font-black text-gray-400 uppercase tracking-wider block mb-1">Nota T1</label>
                  <input
                    type="number"
                    required
                    max="20"
                    value={gradeForm.t1}
                    onChange={e => setGradeForm({ ...gradeForm, t1: e.target.value })}
                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="text-[9px] font-black text-gray-400 uppercase tracking-wider block mb-1">Nota T2</label>
                  <input
                    type="number"
                    required
                    max="20"
                    value={gradeForm.t2}
                    onChange={e => setGradeForm({ ...gradeForm, t2: e.target.value })}
                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="text-[9px] font-black text-gray-400 uppercase tracking-wider block mb-1">Nota T3 (Exame)</label>
                  <input
                    type="number"
                    max="20"
                    value={gradeForm.t3}
                    onChange={e => setGradeForm({ ...gradeForm, t3: e.target.value })}
                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none text-xs font-bold"
                  />
                </div>
              </div>

              <button type="submit" className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-black uppercase tracking-wider transition-all">
                {editingGradeId ? 'Confirmar Correção' : 'Gravar Nota'}
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
