import React, { useState, useEffect, useMemo } from 'react';
import { 
  BookOpen, Calendar, Clock, Award, Users, GraduationCap, 
  ClipboardList, Plus, Trash, Search, FileCheck, Check, X, 
  FileText, Compass, AlertCircle, Edit, BarChart2, BookMarked,
  Layers, UserCheck, PlayCircle
} from 'lucide-react';
import { Teacher, Student } from '../types';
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

interface PedagogicalDashboardProps {
  user: any;
  teachers: Teacher[];
  students?: Student[];
  addAuditLog: (category: 'Propinas' | 'Documentos' | 'Registos Académicos', action: string, description: string) => void;
}

interface ClassItem {
  id: string;
  name: string;
  level: string;
  grade: string;
  supervisor: string;
  studentCount: number;
  room: string;
}

interface SubjectItem {
  id: string;
  name: string;
  teacherId: string;
  teacherName: string;
  grade: string;
  workload: string;
  room: string;
}

interface LessonItem {
  id: string;
  title: string;
  subjectId: string;
  subjectName: string;
  classId: string;
  className: string;
  date: string;
  content: string;
  objectives?: string;
}

const DEFAULT_CLASSES: ClassItem[] = [
  { id: 'turma-1', name: 'Iniciação A', level: 'Iniciação', grade: 'Creche', supervisor: 'Profª. Maria Antónia', studentCount: 18, room: 'Sala 01' },
  { id: 'turma-2', name: '1ª Classe B', level: 'Ensino Primário', grade: '1ª Classe', supervisor: 'Prof. João Diogo', studentCount: 22, room: 'Sala 03' },
  { id: 'turma-3', name: '7ª Classe B', level: 'Ensino Secundário', grade: '7ª Classe', supervisor: 'Prof. Mateus Gaspar', studentCount: 28, room: 'Sala 08' },
  { id: 'turma-4', name: '10ª Classe - Informática', level: 'Médio', grade: '10ª Classe', supervisor: 'Prof. Carlos Rocha', studentCount: 32, room: 'Laboratório 1' },
  { id: 'turma-5', name: '11ª Classe - Contabilidade', level: 'Médio', grade: '11ª Classe', supervisor: 'Profª. Helena Costa', studentCount: 27, room: 'Sala 15' },
];

const DEFAULT_SUBJECTS: SubjectItem[] = [
  { id: 'sub-1', name: 'Técnicas de Programação', teacherId: '', teacherName: 'Carlos Rocha', grade: '10ª Classe', workload: '64h', room: 'Lab 1' },
  { id: 'sub-2', name: 'Matemática A', teacherId: '', teacherName: 'Mateus Gaspar', grade: '11ª Classe', workload: '80h', room: 'Sala 05' },
  { id: 'sub-3', name: 'Química Geral', teacherId: '', teacherName: 'Mariana Silva', grade: '10ª Classe', workload: '45h', room: 'Lab Química' },
  { id: 'sub-4', name: 'Língua Portuguesa', teacherId: '', teacherName: 'Maria Antónia', grade: 'Creche', workload: '30h', room: 'Sala 01' },
];

const DEFAULT_LESSONS: LessonItem[] = [
  { id: 'les-1', title: 'Introdução a Algoritmos', subjectId: 'sub-1', subjectName: 'Técnicas de Programação', classId: 'turma-4', className: '10ª Classe - Informática', date: '2026-07-10', content: 'Conceitos básicos de lógica, algoritmos, fluxogramas e pseudocódigo.', objectives: 'Compreender a lógica de programação.' },
  { id: 'les-2', title: 'Estruturas de Decisão', subjectId: 'sub-1', subjectName: 'Técnicas de Programação', classId: 'turma-4', className: '10ª Classe - Informática', date: '2026-07-12', content: 'Uso de se/senão em estruturas de controle para tomadas de decisão.', objectives: 'Aplicar desvios condicionais simples e compostos.' },
  { id: 'les-3', title: 'Funções Exponenciais e Grafos', subjectId: 'sub-2', subjectName: 'Matemática A', classId: 'turma-5', className: '11ª Classe - Contabilidade', date: '2026-07-11', content: 'Estudo analítico e geométrico de funções exponenciais e suas aplicações.', objectives: 'Interpretar gráficos de exponenciais.' },
  { id: 'les-4', title: 'Ligações Químicas e Estequiometria', subjectId: 'sub-3', subjectName: 'Química Geral', classId: 'turma-4', className: '10ª Classe - Informática', date: '2026-07-13', content: 'Entendimento detalhado de ligações iónicas, covalentes e metálicas.', objectives: 'Calcular proporções em reações químicas.' },
];

export function PedagogicalDashboard({
  user,
  teachers,
  students = [],
  addAuditLog
}: PedagogicalDashboardProps) {
  const schoolId = user?.schoolId || 'demo';

  // --- LOCAL PERSISTENCE STATE ---
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [subjects, setSubjects] = useState<SubjectItem[]>([]);
  const [lessons, setLessons] = useState<LessonItem[]>([]);

  // Sub-tab navigation
  const [subTab, setSubTab] = useState<'overview' | 'classes' | 'subjects' | 'lessons'>('overview');

  // Search & Filter
  const [searchQuery, setSearchQuery] = useState('');
  const [levelFilter, setLevelFilter] = useState('Todos');

  // Modal / Form triggers
  const [showLessonModal, setShowLessonModal] = useState(false);
  const [showClassModal, setShowClassModal] = useState(false);
  const [showSubjectModal, setShowSubjectModal] = useState(false);

  // Form states
  const [newLesson, setNewLesson] = useState({
    title: '',
    subjectId: '',
    classId: '',
    date: new Date().toISOString().split('T')[0],
    content: '',
    objectives: ''
  });

  const [newClass, setNewClass] = useState({
    name: '',
    level: 'Ensino Primário',
    grade: '1ª Classe',
    supervisorId: '',
    room: ''
  });

  const [newSubject, setNewSubject] = useState({
    name: '',
    teacherId: '',
    grade: '10ª Classe',
    workload: '60h',
    room: ''
  });

  // Load state from LocalStorage on mount
  useEffect(() => {
    const savedClasses = localStorage.getItem(`tf_p_classes_${schoolId}`);
    const savedSubjects = localStorage.getItem(`tf_p_subjects_${schoolId}`);
    const savedLessons = localStorage.getItem(`tf_p_lessons_${schoolId}`);

    if (savedClasses) {
      setClasses(JSON.parse(savedClasses));
    } else {
      setClasses(DEFAULT_CLASSES);
      localStorage.setItem(`tf_p_classes_${schoolId}`, JSON.stringify(DEFAULT_CLASSES));
    }

    if (savedSubjects) {
      setSubjects(JSON.parse(savedSubjects));
    } else {
      setSubjects(DEFAULT_SUBJECTS);
      localStorage.setItem(`tf_p_subjects_${schoolId}`, JSON.stringify(DEFAULT_SUBJECTS));
    }

    if (savedLessons) {
      setLessons(JSON.parse(savedLessons));
    } else {
      setLessons(DEFAULT_LESSONS);
      localStorage.setItem(`tf_p_lessons_${schoolId}`, JSON.stringify(DEFAULT_LESSONS));
    }
  }, [schoolId]);

  // Helper to save state helper
  const saveClassesToStorage = (updatedClasses: ClassItem[]) => {
    setClasses(updatedClasses);
    localStorage.setItem(`tf_p_classes_${schoolId}`, JSON.stringify(updatedClasses));
  };

  const saveSubjectsToStorage = (updatedSubjects: SubjectItem[]) => {
    setSubjects(updatedSubjects);
    localStorage.setItem(`tf_p_subjects_${schoolId}`, JSON.stringify(updatedSubjects));
  };

  const saveLessonsToStorage = (updatedLessons: LessonItem[]) => {
    setLessons(updatedLessons);
    localStorage.setItem(`tf_p_lessons_${schoolId}`, JSON.stringify(updatedLessons));
  };

  // --- METRIC CALCULATIONS ---
  const totalClasses = useMemo(() => classes.length, [classes]);
  const totalSubjects = useMemo(() => subjects.length, [subjects]);
  const totalTeachers = useMemo(() => teachers.length, [teachers]);
  const totalLessons = useMemo(() => lessons.length, [lessons]);

  const classesLevelDistribution = useMemo(() => {
    const counts: Record<string, number> = {
      'Iniciação': 0,
      'Ensino Primário': 0,
      'Ensino Secundário': 0,
      'Médio': 0
    };
    classes.forEach(c => {
      if (counts[c.level] !== undefined) {
        counts[c.level]++;
      } else {
        counts[c.level] = 1;
      }
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [classes]);

  const lessonsPerSubject = useMemo(() => {
    const counts: Record<string, number> = {};
    subjects.forEach(s => {
      counts[s.name] = 0;
    });
    lessons.forEach(l => {
      if (counts[l.subjectName] !== undefined) {
        counts[l.subjectName]++;
      } else {
        counts[l.subjectName] = 1;
      }
    });
    return Object.entries(counts).map(([name, count]) => ({ name, count }));
  }, [subjects, lessons]);

  const COLOR_PALETTE = ['#6366F1', '#10B981', '#F59E0B', '#EF4444', '#EC4899', '#8B5CF6'];

  // --- ACTIONS HANDLERS ---
  const handleCreateClass = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClass.name.trim() || !newClass.room.trim()) {
      alert('Por favor, preencha todos os campos obrigatórios.');
      return;
    }

    // Resolve supervisor name from teachers list
    const foundTeacher = teachers.find(t => t.id === newClass.supervisorId);
    const supervisorName = foundTeacher ? foundTeacher.name : 'Sem Supervisor';

    const created: ClassItem = {
      id: `turma-${Date.now()}`,
      name: newClass.name,
      level: newClass.level,
      grade: newClass.grade,
      supervisor: supervisorName,
      studentCount: 0,
      room: newClass.room
    };

    const updated = [...classes, created];
    saveClassesToStorage(updated);
    addAuditLog('Registos Académicos', 'Criar Turma', `Nova turma criada: ${newClass.name} na ${newClass.room}`);
    setShowClassModal(false);
    setNewClass({
      name: '',
      level: 'Ensino Primário',
      grade: '1ª Classe',
      supervisorId: '',
      room: ''
    });
  };

  const handleCreateSubject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubject.name.trim() || !newSubject.room.trim()) {
      alert('Por favor, preencha todos os campos obrigatórios.');
      return;
    }

    const foundTeacher = teachers.find(t => t.id === newSubject.teacherId);
    const teacherName = foundTeacher ? foundTeacher.name : 'Professor Externo';

    const created: SubjectItem = {
      id: `sub-${Date.now()}`,
      name: newSubject.name,
      teacherId: newSubject.teacherId,
      teacherName: teacherName,
      grade: newSubject.grade,
      workload: newSubject.workload,
      room: newSubject.room
    };

    const updated = [...subjects, created];
    saveSubjectsToStorage(updated);
    addAuditLog('Registos Académicos', 'Criar Disciplina', `Nova disciplina registada: ${newSubject.name} ministrada por ${teacherName}`);
    setShowSubjectModal(false);
    setNewSubject({
      name: '',
      teacherId: '',
      grade: '10ª Classe',
      workload: '60h',
      room: ''
    });
  };

  const handlePublishLesson = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLesson.title.trim() || !newLesson.subjectId || !newLesson.classId || !newLesson.content.trim()) {
      alert('Por favor, preencha todos os campos obrigatórios para publicar a aula.');
      return;
    }

    const foundSubject = subjects.find(s => s.id === newLesson.subjectId);
    const foundClass = classes.find(c => c.id === newLesson.classId);

    if (!foundSubject || !foundClass) {
      alert('Disciplina ou Turma inválida.');
      return;
    }

    const created: LessonItem = {
      id: `les-${Date.now()}`,
      title: newLesson.title,
      subjectId: newLesson.subjectId,
      subjectName: foundSubject.name,
      classId: newLesson.classId,
      className: foundClass.name,
      date: newLesson.date,
      content: newLesson.content,
      objectives: newLesson.objectives
    };

    const updated = [...lessons, created];
    saveLessonsToStorage(updated);
    addAuditLog('Registos Académicos', 'Publicar Aula', `Aula publicada: "${newLesson.title}" para a turma ${foundClass.name}`);
    setShowLessonModal(false);
    setNewLesson({
      title: '',
      subjectId: '',
      classId: '',
      date: new Date().toISOString().split('T')[0],
      content: '',
      objectives: ''
    });
  };

  const handleDeleteClass = (id: string, name: string) => {
    if (confirm(`Tem a certeza que deseja excluir a turma "${name}"?`)) {
      const updated = classes.filter(c => c.id !== id);
      saveClassesToStorage(updated);
      addAuditLog('Registos Académicos', 'Excluir Turma', `Turma removida: ${name}`);
    }
  };

  const handleDeleteSubject = (id: string, name: string) => {
    if (confirm(`Tem a certeza que deseja remover a disciplina "${name}"?`)) {
      const updated = subjects.filter(s => s.id !== id);
      saveSubjectsToStorage(updated);
      addAuditLog('Registos Académicos', 'Excluir Disciplina', `Disciplina removida: ${name}`);
    }
  };

  const handleDeleteLesson = (id: string, title: string) => {
    if (confirm(`Tem a certeza que deseja remover a publicação da aula "${title}"?`)) {
      const updated = lessons.filter(l => l.id !== id);
      saveLessonsToStorage(updated);
      addAuditLog('Registos Académicos', 'Excluir Aula', `Publicação de aula removida: ${title}`);
    }
  };

  // Filter lists based on search
  const filteredClasses = classes.filter(c => {
    const matchesSearch = c.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          c.supervisor.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesLevel = levelFilter === 'Todos' || c.level === levelFilter;
    return matchesSearch && matchesLevel;
  });

  const filteredSubjects = subjects.filter(s => {
    return s.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
           s.teacherName.toLowerCase().includes(searchQuery.toLowerCase());
  });

  const filteredLessons = lessons.filter(l => {
    return l.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
           l.subjectName.toLowerCase().includes(searchQuery.toLowerCase()) ||
           l.className.toLowerCase().includes(searchQuery.toLowerCase());
  });

  return (
    <div className="space-y-8 animate-fade-in" id="pedagogical-dashboard-root">
      
      {/* 1. HEADER & INTENT BANNER */}
      <div className="bg-white p-6 md:p-8 rounded-[2.5rem] border border-gray-100 shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <span className="bg-indigo-50 text-indigo-700 px-3.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider">
            Direcção Pedagógica & Currículo
          </span>
          <h1 className="text-2xl md:text-3xl font-black text-gray-900 uppercase tracking-tight mt-2">
            Painel Pedagógico Escolar
          </h1>
          <p className="text-xs text-gray-400 font-bold uppercase tracking-wider mt-1">
            Controlo de turmas, disciplinas académicas, docentes e aulas publicadas
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setShowLessonModal(true)}
            className="px-5 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-black uppercase tracking-tight transition-all shadow-md hover:shadow-indigo-100 flex items-center gap-2 active:scale-95"
            id="btn-publish-lesson-main"
          >
            <BookMarked className="w-4 h-4" /> Publicar Nova Aula
          </button>
          <button
            onClick={() => setShowClassModal(true)}
            className="px-5 py-3 bg-gray-900 hover:bg-black text-white rounded-xl text-xs font-black uppercase tracking-tight transition-all shadow-md flex items-center gap-2 active:scale-95"
            id="btn-add-class-main"
          >
            <Plus className="w-4 h-4" /> Nova Turma
          </button>
        </div>
      </div>

      {/* 2. DYNAMIC METRIC CARDS */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
        
        {/* Metric 1: Total de Turmas */}
        <div className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-lg border-l-4 border-l-indigo-600 flex items-center justify-between transition-all hover:scale-[1.02]">
          <div className="space-y-1">
            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Total de Turmas</p>
            <h3 className="text-3xl font-black text-gray-900">{totalClasses}</h3>
            <span className="text-[9px] text-indigo-600 font-bold block bg-indigo-50/50 px-2 py-0.5 rounded-md w-max">
              Classes Ativas
            </span>
          </div>
          <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center text-xl">
            <GraduationCap className="w-6 h-6" />
          </div>
        </div>

        {/* Metric 2: Aulas Publicadas */}
        <div className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-lg border-l-4 border-l-emerald-500 flex items-center justify-between transition-all hover:scale-[1.02]">
          <div className="space-y-1">
            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Aulas Publicadas</p>
            <h3 className="text-3xl font-black text-gray-900">{totalLessons}</h3>
            <span className="text-[9px] text-emerald-600 font-bold block bg-emerald-50/50 px-2 py-0.5 rounded-md w-max">
              Conteúdos Online
            </span>
          </div>
          <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center text-xl">
            <BookOpen className="w-6 h-6" />
          </div>
        </div>

        {/* Metric 3: Total de Disciplinas */}
        <div className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-lg border-l-4 border-l-amber-500 flex items-center justify-between transition-all hover:scale-[1.02]">
          <div className="space-y-1">
            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Total de Disciplinas</p>
            <h3 className="text-3xl font-black text-gray-900">{totalSubjects}</h3>
            <span className="text-[9px] text-amber-600 font-bold block bg-amber-50/50 px-2 py-0.5 rounded-md w-max">
              Plano de Currículo
            </span>
          </div>
          <div className="w-12 h-12 bg-amber-50 text-amber-600 rounded-2xl flex items-center justify-center text-xl">
            <ClipboardList className="w-6 h-6" />
          </div>
        </div>

        {/* Metric 4: Total de Professores */}
        <div className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-lg border-l-4 border-l-pink-500 flex items-center justify-between transition-all hover:scale-[1.02]">
          <div className="space-y-1">
            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Total de Professores</p>
            <h3 className="text-3xl font-black text-gray-900">{totalTeachers}</h3>
            <span className="text-[9px] text-pink-600 font-bold block bg-pink-50/50 px-2 py-0.5 rounded-md w-max">
              Corpo Docente Ativo
            </span>
          </div>
          <div className="w-12 h-12 bg-pink-50 text-pink-600 rounded-2xl flex items-center justify-center text-xl">
            <Users className="w-6 h-6" />
          </div>
        </div>

      </div>

      {/* 3. SUB-TAB BAR */}
      <div className="flex border-b border-gray-200 bg-white p-2 rounded-[1.5rem] shadow-sm max-w-2xl">
        {[
          { id: 'overview', label: 'Estatísticas Gerais', icon: BarChart2 },
          { id: 'classes', label: 'Turmas & Classes', icon: Layers },
          { id: 'subjects', label: 'Disciplinas & Carga', icon: Compass },
          { id: 'lessons', label: 'Aulas Publicadas', icon: PlayCircle },
        ].map(tab => {
          const Icon = tab.icon;
          const isActive = subTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setSubTab(tab.id as any)}
              className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-xs font-black uppercase transition-all tracking-tight ${
                isActive 
                  ? 'bg-gray-900 text-white shadow-md' 
                  : 'text-gray-500 hover:text-gray-900 hover:bg-gray-50'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span className="hidden sm:inline">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* 4. MAIN VIEWPORT */}
      <div className="bg-gray-50" id="pedagogical-dashboard-content-viewport">
        
        {/* ==================== OVERVIEW / CHARTS TAB ==================== */}
        {subTab === 'overview' && (
          <div className="grid lg:grid-cols-12 gap-6 animate-fade-in">
            {/* Recharts - Lessons published per subject */}
            <div className="lg:col-span-7 bg-white p-6 rounded-[2.5rem] border border-gray-100 shadow-xl">
              <div className="mb-5">
                <h3 className="text-sm font-black text-gray-900 uppercase tracking-tight">Carga de Conteúdo por Disciplina</h3>
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Número de aulas publicadas no sistema académico</p>
              </div>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={lessonsPerSubject}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" vertical={false} />
                    <XAxis dataKey="name" stroke="#9ca3af" fontSize={10} tickLine={false} />
                    <YAxis stroke="#9ca3af" fontSize={10} tickLine={false} />
                    <Tooltip cursor={{ fill: 'rgba(99,102,241,0.05)' }} />
                    <Bar dataKey="count" fill="#6366F1" radius={[6, 6, 0, 0]} name="Aulas" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Recharts - Education levels distribution */}
            <div className="lg:col-span-5 bg-white p-6 rounded-[2.5rem] border border-gray-100 shadow-xl flex flex-col justify-between">
              <div>
                <h3 className="text-sm font-black text-gray-900 uppercase tracking-tight">Distribuição de Turmas</h3>
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Representação por níveis de ensino escolar</p>
              </div>
              <div className="h-56 flex items-center justify-center my-4">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={classesLevelDistribution}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={75}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {classesLevelDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLOR_PALETTE[index % COLOR_PALETTE.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend wrapperStyle={{ fontSize: '10px', fontWeight: 'bold' }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="border-t border-gray-100 pt-4 grid grid-cols-2 gap-2 text-[10px] font-bold text-gray-500">
                <div className="bg-gray-50 p-2.5 rounded-lg flex flex-col">
                  <span>Médio Técnico</span>
                  <span className="text-gray-900 font-black text-base">
                    {classes.filter(c => c.level === 'Médio').length} turmas
                  </span>
                </div>
                <div className="bg-gray-50 p-2.5 rounded-lg flex flex-col">
                  <span>Ensino Primário</span>
                  <span className="text-gray-900 font-black text-base">
                    {classes.filter(c => c.level === 'Ensino Primário').length} turmas
                  </span>
                </div>
              </div>
            </div>

            {/* Quick Information Roster */}
            <div className="lg:col-span-12 bg-white p-6 rounded-[2.5rem] border border-gray-100 shadow-xl grid md:grid-cols-3 gap-6">
              <div className="p-5 bg-indigo-50/50 rounded-2xl border border-indigo-100/50 flex gap-4 items-start">
                <span className="text-2xl">👩‍🏫</span>
                <div>
                  <h4 className="text-xs font-black text-indigo-950 uppercase tracking-wider">Apoio Docente</h4>
                  <p className="text-[11px] text-indigo-800 font-medium leading-relaxed mt-1">
                    Atribua disciplinas e faça a coordenação das turmas diretamente através do diretório integrado de professores.
                  </p>
                </div>
              </div>
              <div className="p-5 bg-emerald-50/50 rounded-2xl border border-emerald-100/50 flex gap-4 items-start">
                <span className="text-2xl">📚</span>
                <div>
                  <h4 className="text-xs font-black text-emerald-950 uppercase tracking-wider">Diretrizes Curriculares</h4>
                  <p className="text-[11px] text-emerald-800 font-medium leading-relaxed mt-1">
                    Mantenha o plano de estudos atualizado para garantir conformidade com o currículo nacional de ensino do Ministério.
                  </p>
                </div>
              </div>
              <div className="p-5 bg-amber-50/50 rounded-2xl border border-amber-100/50 flex gap-4 items-start">
                <span className="text-2xl">📊</span>
                <div>
                  <h4 className="text-xs font-black text-amber-950 uppercase tracking-wider">Controlo em Tempo Real</h4>
                  <p className="text-[11px] text-amber-800 font-medium leading-relaxed mt-1">
                    Monitore a publicação diária de conteúdos letivos online para acompanhar o progresso das disciplinas de cada turma.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ==================== TURMAS & CLASSES TAB ==================== */}
        {subTab === 'classes' && (
          <div className="space-y-6 animate-fade-in">
            {/* Search Bar & Filters */}
            <div className="flex flex-col md:flex-row gap-4 justify-between items-start md:items-center">
              <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-xl border border-gray-100 shadow-sm w-full md:max-w-md">
                <Search className="w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Pesquisar por nome de turma ou supervisor..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="w-full bg-transparent outline-none text-xs font-bold text-gray-700"
                />
              </div>

              {/* Education Level Selector */}
              <div className="flex gap-1 bg-white p-1 rounded-lg border border-gray-100">
                {['Todos', 'Iniciação', 'Ensino Primário', 'Ensino Secundário', 'Médio'].map(level => (
                  <button
                    key={level}
                    onClick={() => setLevelFilter(level)}
                    className={`px-3 py-1.5 rounded-md text-[9px] font-black uppercase tracking-wider transition-all ${
                      levelFilter === level 
                        ? 'bg-indigo-600 text-white' 
                        : 'text-gray-500 hover:text-gray-900'
                    }`}
                  >
                    {level}
                  </button>
                ))}
              </div>
            </div>

            {/* Grid of Classes */}
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredClasses.map(cls => {
                const classLessons = lessons.filter(l => l.classId === cls.id);
                return (
                  <div key={cls.id} className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-lg hover:shadow-xl transition-all flex flex-col justify-between space-y-4">
                    <div className="space-y-3">
                      <div className="flex justify-between items-start">
                        <span className="bg-indigo-50 text-indigo-700 px-3 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider">
                          {cls.level}
                        </span>
                        <span className="text-[10px] font-bold text-gray-400 uppercase">
                          {cls.room}
                        </span>
                      </div>

                      <h3 className="text-base font-black text-gray-900 uppercase tracking-tight">
                        {cls.name}
                      </h3>

                      <div className="space-y-1.5 text-xs text-gray-500 font-semibold bg-gray-50 p-4 rounded-xl">
                        <div className="flex justify-between">
                          <span>Diretor de Turma:</span>
                          <strong className="text-gray-900">{cls.supervisor}</strong>
                        </div>
                        <div className="flex justify-between">
                          <span>Nível Académico:</span>
                          <strong className="text-gray-900">{cls.grade}</strong>
                        </div>
                        <div className="flex justify-between">
                          <span>Aulas Publicadas:</span>
                          <strong className="text-indigo-600 font-bold">{classLessons.length} aulas</strong>
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-2 justify-end border-t border-gray-100 pt-3">
                      <button 
                        onClick={() => {
                          setNewLesson(prev => ({ ...prev, classId: cls.id }));
                          setShowLessonModal(true);
                        }}
                        className="px-3.5 py-1.5 bg-indigo-50 text-indigo-700 rounded-lg text-[9px] font-black uppercase hover:bg-indigo-100 transition"
                      >
                        📖 Publicar Aula
                      </button>
                      <button
                        onClick={() => handleDeleteClass(cls.id, cls.name)}
                        className="p-1.5 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition"
                        title="Remover Turma"
                      >
                        <Trash className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}

              {filteredClasses.length === 0 && (
                <div className="col-span-full bg-white p-12 rounded-[2rem] border border-gray-100 text-center space-y-4">
                  <span className="text-4xl">📂</span>
                  <div>
                    <h4 className="text-sm font-black text-gray-900 uppercase">Nenhuma turma encontrada</h4>
                    <p className="text-xs text-gray-400 font-semibold mt-1">
                      Não existem registos correspondentes à pesquisa ou filtros ativos.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ==================== DISCIPLINAS & CARGA TAB ==================== */}
        {subTab === 'subjects' && (
          <div className="space-y-6 animate-fade-in">
            {/* Search bar */}
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-xl border border-gray-100 shadow-sm w-full md:max-w-md">
                <Search className="w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Pesquisar por disciplina ou professor..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="w-full bg-transparent outline-none text-xs font-bold text-gray-700"
                />
              </div>
              <button
                onClick={() => setShowSubjectModal(true)}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-black uppercase tracking-tight transition"
              >
                + Nova Disciplina
              </button>
            </div>

            {/* List Table of Subjects */}
            <div className="bg-white rounded-[2rem] shadow-xl border border-gray-100 overflow-hidden">
              <div className="p-5 bg-gray-50/50 border-b border-gray-100 flex justify-between items-center">
                <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest">Currículo & Carga Horária</h3>
                <span className="text-[10px] bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full font-black uppercase">
                  {filteredSubjects.length} Disciplinas
                </span>
              </div>
              <table className="w-full text-left">
                <thead className="text-[9px] font-black uppercase text-gray-400 border-b bg-white">
                  <tr>
                    <th className="p-5">Disciplina</th>
                    <th className="p-5">Classe Alvo</th>
                    <th className="p-5">Professor Docente</th>
                    <th className="p-5">Carga Letiva</th>
                    <th className="p-5">Local</th>
                    <th className="p-5">Aulas Pub.</th>
                    <th className="p-5 text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50 text-xs font-bold text-gray-700">
                  {filteredSubjects.map(sub => {
                    const subjectLessons = lessons.filter(l => l.subjectId === sub.id);
                    return (
                      <tr key={sub.id} className="hover:bg-gray-50 transition-colors">
                        <td className="p-5 font-black text-gray-900">{sub.name}</td>
                        <td className="p-5">
                          <span className="bg-indigo-50 text-indigo-700 px-2.5 py-1 rounded-lg text-[9px] font-black uppercase">
                            {sub.grade}
                          </span>
                        </td>
                        <td className="p-5 flex items-center gap-1.5">
                          <div className="w-6 h-6 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center text-[10px] font-bold">
                            {sub.teacherName.charAt(0)}
                          </div>
                          <span>{sub.teacherName}</span>
                        </td>
                        <td className="p-5 font-mono text-gray-500">{sub.workload}</td>
                        <td className="p-5 text-gray-500">{sub.room}</td>
                        <td className="p-5">
                          <span className="font-mono text-emerald-600 font-bold bg-emerald-50 px-2 py-0.5 rounded">
                            {subjectLessons.length}
                          </span>
                        </td>
                        <td className="p-5 text-right">
                          <button
                            onClick={() => handleDeleteSubject(sub.id, sub.name)}
                            className="text-red-500 hover:text-red-700 p-1.5 hover:bg-red-50 rounded transition-colors inline-block"
                            title="Remover Disciplina"
                          >
                            <Trash className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}

                  {filteredSubjects.length === 0 && (
                    <tr>
                      <td colSpan={7} className="p-10 text-center text-gray-400">
                        Nenhuma disciplina académica registada no sistema.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ==================== AULAS PUBLICADAS TAB ==================== */}
        {subTab === 'lessons' && (
          <div className="space-y-6 animate-fade-in">
            {/* Action Bar */}
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-xl border border-gray-100 shadow-sm w-full md:max-w-md">
                <Search className="w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Pesquisar aulas publicadas..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="w-full bg-transparent outline-none text-xs font-bold text-gray-700"
                />
              </div>
              <button
                onClick={() => setShowLessonModal(true)}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-black uppercase tracking-tight transition"
              >
                + Nova Publicação
              </button>
            </div>

            {/* List of Published Lessons */}
            <div className="grid gap-4">
              {filteredLessons.map(les => (
                <div key={les.id} className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-md space-y-4 relative hover:shadow-lg transition-all">
                  
                  <button
                    onClick={() => handleDeleteLesson(les.id, les.title)}
                    className="absolute top-6 right-6 text-red-500 hover:text-red-700 p-1.5 hover:bg-red-50 rounded-xl transition"
                    title="Remover publicação da aula"
                  >
                    <Trash className="w-4 h-4" />
                  </button>

                  <div className="flex flex-wrap items-center gap-2 text-[10px] font-black uppercase tracking-wider text-gray-400">
                    <span className="bg-indigo-50 text-indigo-700 px-3 py-0.5 rounded-full">{les.subjectName}</span>
                    <span>•</span>
                    <span className="bg-gray-100 text-gray-600 px-3 py-0.5 rounded-full">{les.className}</span>
                    <span>•</span>
                    <span className="font-mono text-gray-500">{les.date}</span>
                  </div>

                  <div>
                    <h3 className="text-base font-black text-gray-900 tracking-tight">{les.title}</h3>
                    {les.objectives && (
                      <p className="text-xs text-indigo-600 font-bold mt-1.5">
                        🎯 Objetivos: <span className="font-medium text-gray-600">{les.objectives}</span>
                      </p>
                    )}
                    <p className="text-xs text-gray-500 font-medium leading-relaxed mt-2 p-3.5 bg-gray-50 rounded-xl border border-gray-100/50">
                      {les.content}
                    </p>
                  </div>
                </div>
              ))}

              {filteredLessons.length === 0 && (
                <div className="bg-white p-12 rounded-[2rem] border border-gray-100 text-center space-y-3">
                  <span className="text-3xl">👨‍💻</span>
                  <div>
                    <h4 className="text-sm font-black text-gray-900 uppercase">Nenhuma aula publicada</h4>
                    <p className="text-xs text-gray-400 font-semibold mt-1">
                      Publique novos conteúdos letivos e orientações de aula para que fiquem disponíveis aos alunos.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

      </div>

      {/* =======================================================
          MODAL: PUBLICAR NOVA AULA (AULAS PUBLICADAS FORM)
          ======================================================= */}
      {showLessonModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white rounded-[2.5rem] w-full max-w-xl shadow-2xl overflow-hidden border border-gray-100">
            <div className="p-6 bg-indigo-600 text-white flex justify-between items-center">
              <div>
                <h3 className="text-sm font-black uppercase tracking-widest text-indigo-200">Plataforma Docente</h3>
                <h2 className="text-lg font-black uppercase tracking-tight mt-1">Publicar Conteúdo Letivo</h2>
              </div>
              <button 
                onClick={() => setShowLessonModal(false)}
                className="p-1.5 bg-indigo-500 hover:bg-indigo-400 text-white rounded-full transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handlePublishLesson} className="p-6 space-y-4">
              
              <div className="space-y-1">
                <label className="text-[9px] font-black text-gray-400 uppercase tracking-wider">Título da Aula *</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Introdução a Algoritmos e Variáveis"
                  value={newLesson.title}
                  onChange={e => setNewLesson(prev => ({ ...prev, title: e.target.value }))}
                  className="w-full p-3.5 bg-gray-50 border border-gray-100 rounded-xl outline-none text-xs font-bold text-gray-700 focus:border-indigo-500 transition-all"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[9px] font-black text-gray-400 uppercase tracking-wider">Disciplina *</label>
                  <select
                    required
                    value={newLesson.subjectId}
                    onChange={e => setNewLesson(prev => ({ ...prev, subjectId: e.target.value }))}
                    className="w-full p-3.5 bg-gray-50 border border-gray-100 rounded-xl outline-none text-xs font-bold text-gray-700 focus:border-indigo-500 transition-all"
                  >
                    <option value="">Selecione...</option>
                    {subjects.map(s => (
                      <option key={s.id} value={s.id}>{s.name} ({s.grade})</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] font-black text-gray-400 uppercase tracking-wider">Turma Alvo *</label>
                  <select
                    required
                    value={newLesson.classId}
                    onChange={e => setNewLesson(prev => ({ ...prev, classId: e.target.value }))}
                    className="w-full p-3.5 bg-gray-50 border border-gray-100 rounded-xl outline-none text-xs font-bold text-gray-700 focus:border-indigo-500 transition-all"
                  >
                    <option value="">Selecione...</option>
                    {classes.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[9px] font-black text-gray-400 uppercase tracking-wider">Data de Publicação</label>
                  <input
                    type="date"
                    required
                    value={newLesson.date}
                    onChange={e => setNewLesson(prev => ({ ...prev, date: e.target.value }))}
                    className="w-full p-3.5 bg-gray-50 border border-gray-100 rounded-xl outline-none text-xs font-bold text-gray-700 focus:border-indigo-500 transition-all"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] font-black text-gray-400 uppercase tracking-wider">Objetivos de Aprendizagem</label>
                  <input
                    type="text"
                    placeholder="Ex: Compreender loops de repetição"
                    value={newLesson.objectives}
                    onChange={e => setNewLesson(prev => ({ ...prev, objectives: e.target.value }))}
                    className="w-full p-3.5 bg-gray-50 border border-gray-100 rounded-xl outline-none text-xs font-bold text-gray-700 focus:border-indigo-500 transition-all"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-black text-gray-400 uppercase tracking-wider">Sumário & Conteúdo da Aula *</label>
                <textarea
                  required
                  rows={4}
                  placeholder="Insira as anotações detalhadas da aula, instruções ou orientações para os alunos..."
                  value={newLesson.content}
                  onChange={e => setNewLesson(prev => ({ ...prev, content: e.target.value }))}
                  className="w-full p-3.5 bg-gray-50 border border-gray-100 rounded-xl outline-none text-xs font-semibold text-gray-700 focus:border-indigo-500 transition-all"
                />
              </div>

              <button 
                type="submit"
                className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl text-xs font-black uppercase tracking-widest transition-all shadow-lg hover:shadow-indigo-100"
              >
                🚀 Publicar Agora no Portal do Aluno
              </button>

            </form>
          </div>
        </div>
      )}

      {/* =======================================================
          MODAL: CADASTRAR NOVA TURMA
          ======================================================= */}
      {showClassModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white rounded-[2.5rem] w-full max-w-md shadow-2xl overflow-hidden border border-gray-100">
            <div className="p-6 bg-gray-900 text-white flex justify-between items-center">
              <div>
                <h3 className="text-[9px] font-black uppercase tracking-widest text-gray-400">Currículo Escolar</h3>
                <h2 className="text-base font-black uppercase tracking-tight mt-1">Cadastrar Nova Turma</h2>
              </div>
              <button 
                onClick={() => setShowClassModal(false)}
                className="p-1.5 bg-gray-800 hover:bg-gray-700 text-white rounded-full transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateClass} className="p-6 space-y-4">
              
              <div className="space-y-1">
                <label className="text-[9px] font-black text-gray-400 uppercase tracking-wider">Nome da Turma *</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: 10ª Classe - Informática B"
                  value={newClass.name}
                  onChange={e => setNewClass(prev => ({ ...prev, name: e.target.value }))}
                  className="w-full p-3.5 bg-gray-50 border border-gray-100 rounded-xl outline-none text-xs font-bold text-gray-700 focus:border-indigo-500 transition-all"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[9px] font-black text-gray-400 uppercase tracking-wider">Nível de Ensino</label>
                  <select
                    value={newClass.level}
                    onChange={e => setNewClass(prev => ({ ...prev, level: e.target.value }))}
                    className="w-full p-3.5 bg-gray-50 border border-gray-100 rounded-xl outline-none text-xs font-bold text-gray-700 focus:border-indigo-500 transition-all"
                  >
                    <option value="Iniciação">Iniciação</option>
                    <option value="Ensino Primário">Ensino Primário</option>
                    <option value="Ensino Secundário">Ensino Secundário</option>
                    <option value="Médio">Médio</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] font-black text-gray-400 uppercase tracking-wider">Ano/Classe</label>
                  <select
                    value={newClass.grade}
                    onChange={e => setNewClass(prev => ({ ...prev, grade: e.target.value }))}
                    className="w-full p-3.5 bg-gray-50 border border-gray-100 rounded-xl outline-none text-xs font-bold text-gray-700 focus:border-indigo-500 transition-all"
                  >
                    <option value="Creche">Iniciação (Creche)</option>
                    <option value="Pré-Escolar">Pré-Escolar</option>
                    <option value="1ª Classe">1ª Classe</option>
                    <option value="2ª Classe">2ª Classe</option>
                    <option value="3ª Classe">3ª Classe</option>
                    <option value="4ª Classe">4ª Classe</option>
                    <option value="5ª Classe">5ª Classe</option>
                    <option value="6ª Classe">6ª Classe</option>
                    <option value="7ª Classe">7ª Classe</option>
                    <option value="8ª Classe">8ª Classe</option>
                    <option value="9ª Classe">9ª Classe</option>
                    <option value="10ª Classe">10ª Classe</option>
                    <option value="11ª Classe">11ª Classe</option>
                    <option value="12ª Classe">12ª Classe</option>
                    <option value="13ª Classe">13ª Classe</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[9px] font-black text-gray-400 uppercase tracking-wider">Diretor/Supervisor *</label>
                  <select
                    value={newClass.supervisorId}
                    onChange={e => setNewClass(prev => ({ ...prev, supervisorId: e.target.value }))}
                    className="w-full p-3.5 bg-gray-50 border border-gray-100 rounded-xl outline-none text-xs font-bold text-gray-700 focus:border-indigo-500 transition-all"
                  >
                    <option value="">Selecione...</option>
                    {teachers.map(t => (
                      <option key={t.id} value={t.id}>{t.name}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] font-black text-gray-400 uppercase tracking-wider">Sala de Aula *</label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: Sala 14, Lab 2"
                    value={newClass.room}
                    onChange={e => setNewClass(prev => ({ ...prev, room: e.target.value }))}
                    className="w-full p-3.5 bg-gray-50 border border-gray-100 rounded-xl outline-none text-xs font-bold text-gray-700 focus:border-indigo-500 transition-all"
                  />
                </div>
              </div>

              <button 
                type="submit"
                className="w-full py-4 bg-gray-900 hover:bg-black text-white rounded-2xl text-xs font-black uppercase tracking-widest transition-all shadow-lg"
              >
                Concluir Registo de Turma
              </button>

            </form>
          </div>
        </div>
      )}

      {/* =======================================================
          MODAL: CADASTRAR NOVA DISCIPLINA
          ======================================================= */}
      {showSubjectModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white rounded-[2.5rem] w-full max-w-md shadow-2xl overflow-hidden border border-gray-100">
            <div className="p-6 bg-gray-900 text-white flex justify-between items-center">
              <div>
                <h3 className="text-[9px] font-black uppercase tracking-widest text-gray-400">Estrutura Curricular</h3>
                <h2 className="text-base font-black uppercase tracking-tight mt-1">Registada Nova Disciplina</h2>
              </div>
              <button 
                onClick={() => setShowSubjectModal(false)}
                className="p-1.5 bg-gray-800 hover:bg-gray-700 text-white rounded-full transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateSubject} className="p-6 space-y-4">
              
              <div className="space-y-1">
                <label className="text-[9px] font-black text-gray-400 uppercase tracking-wider">Nome da Disciplina *</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Introdução ao Direito, Algoritmos"
                  value={newSubject.name}
                  onChange={e => setNewSubject(prev => ({ ...prev, name: e.target.value }))}
                  className="w-full p-3.5 bg-gray-50 border border-gray-100 rounded-xl outline-none text-xs font-bold text-gray-700 focus:border-indigo-500 transition-all"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[9px] font-black text-gray-400 uppercase tracking-wider">Classe Académica</label>
                  <select
                    value={newSubject.grade}
                    onChange={e => setNewSubject(prev => ({ ...prev, grade: e.target.value }))}
                    className="w-full p-3.5 bg-gray-50 border border-gray-100 rounded-xl outline-none text-xs font-bold text-gray-700 focus:border-indigo-500 transition-all"
                  >
                    <option value="Creche">Iniciação (Creche)</option>
                    <option value="Pré-Escolar">Pré-Escolar</option>
                    <option value="1ª Classe">1ª Classe</option>
                    <option value="2ª Classe">2ª Classe</option>
                    <option value="3ª Classe">3ª Classe</option>
                    <option value="4ª Classe">4ª Classe</option>
                    <option value="5ª Classe">5ª Classe</option>
                    <option value="6ª Classe">6ª Classe</option>
                    <option value="7ª Classe">7ª Classe</option>
                    <option value="8ª Classe">8ª Classe</option>
                    <option value="9ª Classe">9ª Classe</option>
                    <option value="10ª Classe">10ª Classe</option>
                    <option value="11ª Classe">11ª Classe</option>
                    <option value="12ª Classe">12ª Classe</option>
                    <option value="13ª Classe">13ª Classe</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] font-black text-gray-400 uppercase tracking-wider">Carga Letiva (trimester/anual)</label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: 64h, 80h"
                    value={newSubject.workload}
                    onChange={e => setNewSubject(prev => ({ ...prev, workload: e.target.value }))}
                    className="w-full p-3.5 bg-gray-50 border border-gray-100 rounded-xl outline-none text-xs font-bold text-gray-700 focus:border-indigo-500 transition-all"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[9px] font-black text-gray-400 uppercase tracking-wider">Professor Docente</label>
                  <select
                    value={newSubject.teacherId}
                    onChange={e => setNewSubject(prev => ({ ...prev, teacherId: e.target.value }))}
                    className="w-full p-3.5 bg-gray-50 border border-gray-100 rounded-xl outline-none text-xs font-bold text-gray-700 focus:border-indigo-500 transition-all"
                  >
                    <option value="">Selecione...</option>
                    {teachers.map(t => (
                      <option key={t.id} value={t.id}>{t.name}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] font-black text-gray-400 uppercase tracking-wider">Sala / Laboratório *</label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: Laboratório 1, Sala 04"
                    value={newSubject.room}
                    onChange={e => setNewSubject(prev => ({ ...prev, room: e.target.value }))}
                    className="w-full p-3.5 bg-gray-50 border border-gray-100 rounded-xl outline-none text-xs font-bold text-gray-700 focus:border-indigo-500 transition-all"
                  />
                </div>
              </div>

              <button 
                type="submit"
                className="w-full py-4 bg-gray-900 hover:bg-black text-white rounded-2xl text-xs font-black uppercase tracking-widest transition-all shadow-lg"
              >
                Concluir Registo de Disciplina
              </button>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
