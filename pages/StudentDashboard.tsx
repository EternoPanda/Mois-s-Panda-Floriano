import React, { useState, useEffect, useMemo } from 'react';
import { 
  User, Student, Teacher, Message, UserRole 
} from '../types';
import { 
  BookOpen, Calendar, Clock, Award, Users, GraduationCap, 
  ClipboardList, Plus, Trash, Search, FileCheck, Check, X, 
  FileText, Compass, AlertCircle, Edit, BarChart2, BookMarked,
  Layers, UserCheck, PlayCircle, Settings, Mail, Phone, Lock,
  Video, Link, Download, Send, CheckCircle, HelpCircle, Activity,
  DollarSign, MapPin, Gift, Newspaper, Archive, Camera
} from 'lucide-react';
import { AlertNotificationsPanel } from '../components/AlertNotificationsPanel';
import { SchoolGalleryConsole } from '../components/SchoolGalleryConsole';
import { InputGroup } from './TeacherDashboard';

const StudentDashboard: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [studentData, setStudentData] = useState<Student | null>(null);
  const [activeTab, setActiveTab] = useState<string>('dashboard');

  // Shared Database from localStorage
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [lessons, setLessons] = useState<any[]>([]);
  const [tasks, setTasks] = useState<any[]>([]);
  const [evaluations, setEvaluations] = useState<any[]>([]);
  const [grades, setGrades] = useState<any[]>([]);
  const [attendance, setAttendance] = useState<any[]>([]);
  const [chatMessages, setChatMessages] = useState<any[]>([]);
  const [schoolData, setSchoolData] = useState<any>(null);

  // Local interaction states
  const [chatInput, setChatInput] = useState<string>('');
  const [selectedSubject, setSelectedSubject] = useState<string>('');
  const [enrollmentStatus, setEnrollmentStatus] = useState<string>('Confirmada');
  const [newPassword, setNewPassword] = useState<string>('');

  const schoolId = user?.schoolId || 'demo';

  useEffect(() => {
    const loadData = () => {
      const savedUser = localStorage.getItem('teu_futuro_user');
      if (savedUser) {
        const parsedUser = JSON.parse(savedUser) as User;
        setUser(parsedUser);
        const sId = parsedUser.schoolId || 'demo';
        const stId = parsedUser.studentId || 's-1';

        // Load Student Details
        const allStudents: Student[] = JSON.parse(localStorage.getItem(`tf_students_${sId}`) || '[]');
        const foundStudent = allStudents.find(s => s.id === stId || s.id === parsedUser.id);
        if (foundStudent) {
          setStudentData(foundStudent);
          setNewPassword(foundStudent.password || '123456');
        } else if (allStudents.length > 0) {
          setStudentData(allStudents[0]);
          setNewPassword(allStudents[0].password || '123456');
        } else {
          // Fallback mock student
          const mockStud: Student = {
            id: stId,
            name: parsedUser.name || 'Moisés Floriano',
            schoolId: sId,
            level: 'Médio',
            grade: '10ª Classe - Informática',
            course: 'Informática',
            academicYear: '2026/2027',
            cardId: 'TF-1001',
            progress: 85,
            status: 'active',
            fatherName: 'Floriano Miguel',
            motherName: 'Maria Floriano',
            parentPhone: '912345678',
            gender: 'Masculino',
            birthDate: '2010-05-14',
            nationality: 'Angolana',
            address: 'Bairro Palanca, Luanda',
            email: parsedUser.email || 'moises@teufuturo.ao'
          };
          setStudentData(mockStud);
        }

        // Load School details
        const schools = JSON.parse(localStorage.getItem('teu_futuro_schools') || '[]');
        const foundSchool = schools.find((sc: any) => sc.id === sId);
        if (foundSchool) setSchoolData(foundSchool);

        // Load school-wide database from localStorage
        setTeachers(JSON.parse(localStorage.getItem(`tf_teachers_${sId}`) || '[]'));
        setLessons(JSON.parse(localStorage.getItem(`tf_p_lessons_${sId}`) || '[]'));
        setTasks(JSON.parse(localStorage.getItem(`tf_tasks_${sId}`) || '[]'));
        setEvaluations(JSON.parse(localStorage.getItem(`tf_evaluations_${sId}`) || '[]'));
        setGrades(JSON.parse(localStorage.getItem(`tf_grades_${sId}`) || '[]'));
        setAttendance(JSON.parse(localStorage.getItem(`tf_attendance_${sId}`) || '[]'));
        setChatMessages(JSON.parse(localStorage.getItem(`tf_chat_${sId}`) || '[]'));
      }
    };

    loadData();
    const interval = setInterval(loadData, 4000);
    return () => clearInterval(interval);
  }, []);

  // Sync methods
  const syncChat = (updatedChat: any[]) => {
    setChatMessages(updatedChat);
    localStorage.setItem(`tf_chat_${schoolId}`, JSON.stringify(updatedChat));
  };

  // Memoized filters
  const myGrades = useMemo(() => {
    return grades.filter(g => g.studentId === studentData?.id);
  }, [grades, studentData]);

  const myAttendance = useMemo(() => {
    return attendance.filter(a => a.studentId === studentData?.id);
  }, [attendance, studentData]);

  const mySubjects = useMemo(() => {
    if (studentData?.level === 'Médio') {
      return ['Técnicas de Programação', 'Sistemas de Informação', 'Matemática', 'Física', 'Língua Portuguesa'];
    }
    return ['Matemática', 'Física', 'História', 'Geografia', 'Língua Portuguesa'];
  }, [studentData]);

  useEffect(() => {
    if (mySubjects.length > 0 && !selectedSubject) {
      setSelectedSubject(mySubjects[0]);
    }
  }, [mySubjects, selectedSubject]);

  // Calculations for Student KPI Dashboard
  const studentStats = useMemo(() => {
    const totalDays = myAttendance.length || 1;
    const presentDays = myAttendance.filter(a => a.status === 'Presente').length;
    const rate = totalDays > 0 ? ((presentDays / totalDays) * 100).toFixed(0) : '98';

    const gradedRecords = myGrades.filter(g => g.media);
    const avg = gradedRecords.length > 0 
      ? (gradedRecords.reduce((sum, g) => sum + parseFloat(g.media), 0) / gradedRecords.length).toFixed(1)
      : '16.5';

    const activeTasks = tasks.filter(t => t.classId === studentData?.grade).length;

    return {
      attendanceRate: `${rate}%`,
      generalAverage: avg,
      pendingTasks: activeTasks || 2,
      approvedCount: myGrades.filter(g => parseFloat(g.media) >= 10).length,
      reprovedCount: myGrades.filter(g => parseFloat(g.media) < 10).length,
    };
  }, [myAttendance, myGrades, tasks, studentData]);

  // Actions
  const handleSendChatMessage = () => {
    if (!chatInput.trim()) return;
    const newMessage = {
      id: `msg-${Date.now()}`,
      senderId: studentData?.id || 's-1',
      senderName: studentData?.name || 'Estudante',
      senderRole: 'STUDENT',
      subjectName: selectedSubject,
      classId: studentData?.grade,
      content: chatInput,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    const updated = [...chatMessages, newMessage];
    syncChat(updated);
    setChatInput('');
  };

  const handleUpdatePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPassword.trim()) return;
    const sId = schoolId;
    const allStudents: Student[] = JSON.parse(localStorage.getItem(`tf_students_${sId}`) || '[]');
    const updated = allStudents.map(s => s.id === studentData?.id ? { ...s, password: newPassword } : s);
    localStorage.setItem(`tf_students_${sId}`, JSON.stringify(updated));
    alert('Sua palavra-passe foi atualizada com sucesso!');
  };

  if (!studentData) return <div className="p-10 text-center font-bold text-gray-500">A carregar portal do estudante...</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-6 py-6 bg-gray-50/50 min-h-screen" id="student-dashboard-main">

      {/* SECTION 1: HEADER BANNER */}
      <header className="mb-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 bg-white p-6 md:p-8 rounded-[2.5rem] border border-gray-100 shadow-sm animate-fade-in">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 bg-emerald-600 rounded-[1.8rem] flex items-center justify-center text-white text-2xl font-black shadow-lg">
            {studentData.name.charAt(0)}
          </div>
          <div>
            <span className="bg-emerald-50 text-emerald-700 px-3 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider">
              Portal do Estudante
            </span>
            <h1 className="text-2xl md:text-3xl font-black text-gray-900 tracking-tight mt-1 uppercase">
              {studentData.name}
            </h1>
            <p className="text-gray-400 font-bold text-[10px] uppercase tracking-widest mt-0.5">
              Classe: {studentData.grade} • Ano Letivo: {studentData.academicYear} • Cartão: {studentData.cardId}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="bg-green-50 text-green-700 px-4 py-2 rounded-2xl text-[10px] font-black uppercase border border-green-100 hidden sm:inline-block">
            Matrícula Activa
          </span>
        </div>
      </header>

      {/* SECTION 2: MENU NAVIGATION */}
      <div className="mb-8 overflow-x-auto pb-2 -mx-4 px-4 scrollbar-thin">
        <div className="flex gap-2 min-w-max">
          {[
            { id: 'dashboard', label: 'Painel Geral', icon: BarChart2 },
            { id: 'alertas', label: 'Alertas de Notas & Avisos', icon: AlertCircle },
            { id: 'cadastro', label: 'Meus Dados', icon: Users },
            { id: 'matriculas', label: 'Matrículas', icon: Archive },
            { id: 'turma', label: 'Minha Turma', icon: Layers },
            { id: 'disciplinas', label: 'Disciplinas', icon: Compass },
            { id: 'agenda', label: 'Agenda Escolar', icon: Calendar },
            { id: 'notas', label: 'Boletim de Notas', icon: Award },
            { id: 'frequencia', label: 'Minha Frequência', icon: UserCheck },
            { id: 'biblioteca', label: 'Biblioteca', icon: BookOpen },
            { id: 'noticias', label: 'Mural de Notícias', icon: Newspaper },
            { id: 'galeria', label: 'Galeria de Eventos', icon: Camera },
            { id: 'pagamentos', label: 'Pagamentos', icon: DollarSign },
            { id: 'historico', label: 'Histórico Escolar', icon: BookMarked },
            { id: 'relatorios', label: 'Relatórios', icon: FileText },
          ].map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-5 py-3 rounded-2xl text-[10px] font-black uppercase tracking-tight transition-all shadow-sm ${
                  isActive 
                    ? 'bg-gray-900 text-white shadow-md scale-95' 
                    : 'bg-white text-gray-500 hover:text-gray-900 border border-gray-100 hover:bg-gray-100'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* SECTION 3: TAB VIEWPORT */}
      <div className="space-y-8 animate-fade-in" id="student-viewport">

        {/* ==================== 0. ALERTAS DE NOTAS & AVISOS ==================== */}
        {activeTab === 'alertas' && (
          <AlertNotificationsPanel user={user} studentData={studentData} embedded={true} />
        )}

        {/* ==================== GALERIA DE EVENTOS & ATIVIDADES ==================== */}
        {activeTab === 'galeria' && (
          <SchoolGalleryConsole
            schoolId={schoolId}
            schoolName={schoolData?.name || 'Minha Escola'}
            canManage={false}
          />
        )}

        {/* ==================== 1. DASHBOARD ==================== */}
        {activeTab === 'dashboard' && (
          <div className="space-y-8">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
              <div className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm flex items-center justify-between">
                <div>
                  <p className="text-[10px] text-gray-400 font-bold uppercase">Assiduidade</p>
                  <h3 className="text-3xl font-black mt-1 text-emerald-600">{studentStats.attendanceRate}</h3>
                </div>
                <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center"><UserCheck /></div>
              </div>
              <div className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm flex items-center justify-between">
                <div>
                  <p className="text-[10px] text-gray-400 font-bold uppercase">Média Global</p>
                  <h3 className="text-3xl font-black mt-1 text-indigo-600">{studentStats.generalAverage}</h3>
                </div>
                <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center"><Award /></div>
              </div>
              <div className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm flex items-center justify-between">
                <div>
                  <p className="text-[10px] text-gray-400 font-bold uppercase">Tarefas Ativas</p>
                  <h3 className="text-3xl font-black mt-1 text-amber-500">{studentStats.pendingTasks}</h3>
                </div>
                <div className="w-12 h-12 bg-amber-50 text-amber-500 rounded-2xl flex items-center justify-center"><ClipboardList /></div>
              </div>
              <div className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm flex items-center justify-between">
                <div>
                  <p className="text-[10px] text-gray-400 font-bold uppercase">Aniversário</p>
                  <h3 className="text-sm font-black mt-1.5 text-pink-500 uppercase flex items-center gap-1">
                    <Gift className="w-4 h-4" /> {studentData.birthDate || 'Maio 14'}
                  </h3>
                </div>
                <div className="w-12 h-12 bg-pink-50 text-pink-500 rounded-2xl flex items-center justify-center"><Gift /></div>
              </div>
            </div>

            {/* Embedded Alert Notifications Panel */}
            <AlertNotificationsPanel user={user} studentData={studentData} embedded={true} />

            <div className="grid lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 bg-white p-6 rounded-[2.5rem] border border-gray-100 shadow-sm space-y-4">
                <h3 className="text-sm font-black text-gray-900 uppercase">Avisos do Diretor e Administração</h3>
                <div className="space-y-3">
                  <div className="p-5 bg-amber-50/50 rounded-2xl border border-amber-100/50">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-[9px] font-black text-amber-600 uppercase">Mural Oficial • Secretaria</span>
                      <span className="text-[9px] text-gray-400 font-bold">Hoje</span>
                    </div>
                    <p className="text-xs font-bold text-gray-800">
                      As avaliações e provas do 1º Trimestre estão oficialmente calendarizadas. Por favor, verifique a secção de calendário académico para as datas detalhadas de cada disciplina.
                    </p>
                  </div>
                  <div className="p-5 bg-indigo-50/50 rounded-2xl border border-indigo-100/50">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-[9px] font-black text-indigo-600 uppercase">Mensagem do CEO</span>
                      <span className="text-[9px] text-gray-400 font-bold">Ontem</span>
                    </div>
                    <p className="text-xs font-bold text-gray-800">
                      Bem-vindos ao projeto acadêmico Teu Futuro! O nosso portal foi desenhado para facilitar o acesso à sua evolução curricular. Bons estudos!
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-slate-950 text-white p-6 rounded-[2.5rem] shadow-xl flex flex-col justify-between">
                <div>
                  <h4 className="text-sm font-black text-emerald-400 uppercase tracking-widest">Portal Académico</h4>
                  <p className="text-xs text-gray-400 mt-2">Veja os materiais publicados pelos professores e debata matérias no fórum escolar.</p>
                </div>
                <button onClick={() => setActiveTab('disciplinas')} className="w-full py-4 bg-emerald-600 rounded-2xl font-black text-xs uppercase hover:bg-emerald-700 transition shadow-lg">
                  Entrar no Fórum 🎓
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ==================== 2. MEUS DADOS ==================== */}
        {activeTab === 'cadastro' && (
          <div className="bg-white p-6 md:p-8 rounded-[2.5rem] border border-gray-100 shadow-sm max-w-3xl mx-auto space-y-6">
            <div className="border-b pb-4">
              <h2 className="text-lg font-black uppercase text-gray-900">Cadastro de Aluno</h2>
              <p className="text-[10px] text-gray-400 font-bold uppercase">Dados oficiais registados na secretaria</p>
            </div>

            <div className="grid md:grid-cols-3 gap-6 text-left text-xs">
              <div className="space-y-2">
                <p className="font-black text-indigo-600 uppercase border-b pb-1">1. Dados Pessoais</p>
                <p className="text-[10px] text-gray-400 uppercase">Nome Completo</p>
                <p className="font-black text-gray-900">{studentData.name}</p>
                <p className="text-[10px] text-gray-400 uppercase mt-2">Bilhete de Identidade</p>
                <p className="font-black text-gray-900">{studentData.biNumber || '002345678LA045'}</p>
                <p className="text-[10px] text-gray-400 uppercase mt-2">Nacionalidade</p>
                <p className="font-black text-gray-900">{studentData.nationality || 'Angolana'}</p>
                <p className="text-[10px] text-gray-400 uppercase mt-2">Morada</p>
                <p className="font-black text-gray-800">{studentData.address || 'Luanda, Palanca'}</p>
              </div>

              <div className="space-y-2">
                <p className="font-black text-indigo-600 uppercase border-b pb-1">2. Dados Académicos</p>
                <p className="text-[10px] text-gray-400 uppercase">Nº de Matrícula</p>
                <p className="font-black text-indigo-600 font-mono">{studentData.cardId}</p>
                <p className="text-[10px] text-gray-400 uppercase mt-2">Nível de Ensino</p>
                <p className="font-black text-gray-900">{studentData.level}</p>
                <p className="text-[10px] text-gray-400 uppercase mt-2">Classe e Turno</p>
                <p className="font-black text-gray-900">{studentData.grade} • Manhã</p>
                <p className="text-[10px] text-gray-400 uppercase mt-2">Ano Lectivo</p>
                <p className="font-black text-gray-900">{studentData.academicYear}</p>
              </div>

              <div className="space-y-2">
                <p className="font-black text-indigo-600 uppercase border-b pb-1">3. Encarregado</p>
                <p className="text-[10px] text-gray-400 uppercase">Nome Completo</p>
                <p className="font-black text-gray-900">{studentData.fatherName || 'Adão Floriano'}</p>
                <p className="text-[10px] text-gray-400 uppercase mt-2">Grau de Parentesco</p>
                <p className="font-black text-gray-900">Pai</p>
                <p className="text-[10px] text-gray-400 uppercase mt-2">Telefone</p>
                <p className="font-black text-gray-900">{studentData.parentPhone}</p>
                <p className="text-[10px] text-gray-400 uppercase mt-2">Endereço de E-mail</p>
                <p className="font-black text-gray-800">encarregado@teufuturo.ao</p>
              </div>
            </div>

            <div className="border-t pt-4 flex justify-end gap-2">
              <button onClick={() => alert('Para alterar dados oficiais, envie uma solicitação para a Secretaria.')} className="px-5 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl text-[10px] font-black uppercase tracking-wider">
                Solicitar Correção de Dados
              </button>
            </div>
          </div>
        )}

        {/* ==================== 3. MATRÍCULAS ==================== */}
        {activeTab === 'matriculas' && (
          <div className="bg-white p-6 md:p-8 rounded-[2.5rem] border border-gray-100 shadow-sm max-w-2xl mx-auto space-y-6">
            <div className="border-b pb-4">
              <h3 className="text-sm font-black text-gray-900 uppercase">Portal de Matrículas e Inscrições</h3>
              <p className="text-[10px] text-gray-400 font-bold uppercase">Renovações, matrículas e transferências de turma</p>
            </div>

            <div className="p-6 bg-gray-50 rounded-2xl border border-gray-100 text-center space-y-4">
              <div className="inline-block bg-green-100 text-green-700 px-3 py-1 rounded-full text-[10px] font-black uppercase">
                Matrícula {enrollmentStatus}
              </div>
              <h4 className="text-sm font-black text-gray-900">Seu Ano Lectivo Corrente: {studentData.academicYear}</h4>
              <p className="text-xs text-gray-500 max-w-md mx-auto">
                Para renovar para o próximo período acadêmico, mudar de turno ou curso, use as opções rápidas abaixo para enviar para a Secretaria.
              </p>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <button onClick={() => { setEnrollmentStatus('Renovada'); alert('Solicitação de Renovação enviada para secretaria!'); }} className="py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-black uppercase">
                  Renovar Matrícula
                </button>
                <button onClick={() => alert('Selecione a escola destino para transferência.')} className="py-3 bg-white border rounded-xl text-xs font-black text-gray-700">
                  Transferência
                </button>
              </div>
              <button onClick={() => alert('Cancelamento de matrícula requer presença do Encarregado.')} className="text-xs text-red-500 font-bold underline hover:text-red-700">
                Solicitar Cancelamento de Inscrição
              </button>
            </div>
          </div>
        )}

        {/* ==================== 4. MINHA TURMA ==================== */}
        {activeTab === 'turma' && (
          <div className="bg-white p-6 rounded-[2.5rem] border border-gray-100 shadow-sm space-y-6">
            <div className="border-b pb-4">
              <h3 className="text-sm font-black text-gray-900 uppercase">Organização de Turma</h3>
              <p className="text-[10px] text-gray-400 font-bold uppercase">{studentData.grade} • Direção e Colegas de Classe</p>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="p-6 bg-gray-50 rounded-2xl border border-gray-100 flex flex-col justify-between">
                <div>
                  <span className="text-[9px] font-black uppercase text-indigo-600">Supervisor / Diretor de Turma</span>
                  <h4 className="text-base font-black text-gray-900 mt-1">Prof. Carlos Rocha</h4>
                  <p className="text-xs text-gray-400 mt-1">Especialidade: Ciências de Programação</p>
                </div>
                <button onClick={() => setActiveTab('disciplinas')} className="mt-4 py-2.5 bg-gray-900 text-white rounded-xl text-[10px] font-black uppercase">
                  Contactar Diretor 💬
                </button>
              </div>

              <div className="p-6 bg-indigo-50/50 rounded-2xl border border-indigo-100/50 space-y-2 text-xs">
                <h5 className="font-black text-indigo-700 uppercase">Estatísticas Rápidas</h5>
                <div className="flex justify-between border-b py-1"><span>Total Alunos:</span><strong>4 Alunos</strong></div>
                <div className="flex justify-between border-b py-1"><span>Turno:</span><strong>Manhã (07h - 12h)</strong></div>
                <div className="flex justify-between py-1"><span>Sala de Aula:</span><strong>Sala 04 (Bloco B)</strong></div>
              </div>
            </div>
          </div>
        )}

        {/* ==================== 5. DISCIPLINAS ==================== */}
        {activeTab === 'disciplinas' && (
          <div className="grid lg:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-[2.5rem] border border-gray-100 shadow-sm space-y-4">
              <h3 className="text-sm font-black text-gray-900 uppercase mb-4">Grade Curricular</h3>
              <div className="space-y-2">
                {mySubjects.map((sub, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedSubject(sub)}
                    className={`w-full p-4 rounded-2xl text-left border text-xs font-black uppercase flex items-center justify-between transition-all ${
                      selectedSubject === sub 
                        ? 'bg-indigo-600 text-white border-indigo-600 shadow-md' 
                        : 'bg-gray-50 text-gray-600 border-gray-100 hover:bg-gray-100'
                    }`}
                  >
                    <span>📚 {sub}</span>
                    <Clock className="w-3.5 h-3.5" />
                  </button>
                ))}
              </div>
            </div>

            <div className="lg:col-span-2 flex flex-col bg-white rounded-[2.5rem] border border-gray-100 shadow-sm overflow-hidden h-[500px]">
              <div className="p-4 bg-gray-50 border-b font-black text-xs uppercase text-indigo-700">
                Fórum e Debate: {selectedSubject}
              </div>
              <div className="flex-1 p-6 space-y-4 overflow-y-auto custom-scrollbar">
                {chatMessages.filter(m => m.classId === studentData.grade && m.subjectName === selectedSubject).map((m, idx) => (
                  <div key={idx} className={`flex ${m.senderId === studentData.id ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-xs p-4 rounded-3xl text-xs font-semibold ${
                      m.senderId === studentData.id 
                        ? 'bg-indigo-600 text-white rounded-tr-none' 
                        : 'bg-gray-100 text-gray-700 rounded-tl-none border border-gray-200'
                    }`}>
                      <p className="text-[8px] font-black uppercase opacity-60 mb-1">{m.senderName} ({m.timestamp})</p>
                      <p className="leading-relaxed">{m.content}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="p-4 border-t bg-white flex gap-2">
                <input 
                  type="text"
                  placeholder="Envie a sua dúvida académica para a turma..."
                  value={chatInput}
                  onChange={e => setChatInput(e.target.value)}
                  onKeyPress={e => e.key === 'Enter' && handleSendChatMessage()}
                  className="flex-1 bg-gray-50 border rounded-2xl px-4 py-3 outline-none text-xs font-bold text-gray-700"
                />
                <button onClick={handleSendChatMessage} className="px-5 bg-indigo-600 text-white rounded-2xl text-xs font-black uppercase">
                  Enviar
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ==================== 6. AGENDA ESCOLAR ==================== */}
        {activeTab === 'agenda' && (
          <div className="bg-white p-6 md:p-8 rounded-[2.5rem] border border-gray-100 shadow-sm space-y-6">
            <div className="border-b pb-4">
              <h3 className="text-sm font-black text-gray-900 uppercase">Calendário Académico e Provas</h3>
              <p className="text-[10px] text-gray-400 font-bold uppercase">Entregas de tarefas, trabalhos e cronogramas de exames</p>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <h4 className="text-xs font-black text-indigo-600 uppercase border-b pb-1">📚 Trabalhos & Tarefas Pendentes</h4>
                {tasks.filter(t => t.classId === studentData.grade).map((t, idx) => (
                  <div key={idx} className="p-4 bg-gray-50 rounded-2xl border border-gray-100 flex justify-between items-center">
                    <div>
                      <span className="bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full text-[8px] font-black uppercase">{t.type}</span>
                      <h5 className="font-black text-gray-900 text-xs mt-1">{t.title}</h5>
                      <p className="text-[9px] text-gray-400 font-bold">Entrega: {t.dueDate} • Valor: {t.points} Pontos</p>
                    </div>
                    <button onClick={() => alert('Envio de tarefas via portal habilitado!')} className="px-3 py-1 bg-indigo-600 text-white rounded-lg text-[9px] font-black uppercase">Enviar</button>
                  </div>
                ))}
              </div>

              <div className="space-y-4">
                <h4 className="text-xs font-black text-indigo-600 uppercase border-b pb-1">📅 Datas das Próximas Avaliações</h4>
                {evaluations.filter(e => e.classId === studentData.grade).map((e, idx) => (
                  <div key={idx} className="p-4 bg-gray-50 rounded-2xl border border-gray-100">
                    <span className="bg-rose-100 text-rose-700 px-2 py-0.5 rounded-full text-[8px] font-black uppercase">{e.type}</span>
                    <h5 className="font-black text-gray-900 text-xs mt-1">{e.title}</h5>
                    <p className="text-[9px] text-gray-400 font-bold">Data da Prova: {e.date} • Cotação: {e.points} Valores</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ==================== 7. SISTEMA DE NOTAS (BOLETIM) ==================== */}
        {activeTab === 'notas' && (
          <div className="bg-white p-6 md:p-8 rounded-[2.5rem] border border-gray-100 shadow-sm space-y-6">
            <div className="border-b pb-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <h3 className="text-sm font-black text-gray-900 uppercase">Boletim de Aproveitamento Escolar</h3>
                <p className="text-[10px] text-gray-400 font-bold uppercase">{studentData.grade} • Rendimento Trimestral</p>
              </div>
              <button onClick={() => window.print()} className="px-4 py-2 bg-indigo-50 border border-indigo-100 text-indigo-700 rounded-xl text-[10px] font-black uppercase">
                🖨️ Imprimir Boletim Oficial
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="text-[9px] font-black uppercase text-gray-400 border-b">
                    <th className="pb-3">Disciplina</th>
                    <th className="pb-3">Avaliação Contínua (AC)</th>
                    <th className="pb-3">Trabalho (TR)</th>
                    <th className="pb-3">Teste (TE)</th>
                    <th className="pb-3">Prova (PR)</th>
                    <th className="pb-3">Média</th>
                    <th className="pb-3 text-right">Resultado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50 text-xs font-bold text-gray-700">
                  {mySubjects.map((sub, idx) => {
                    const record = myGrades.find(g => g.subjectName === sub) || { ac: 0, trabalho: 0, teste: 0, prova: 0, media: 0, situacao: 'Reprovado' };
                    const isApproved = parseFloat(record.media) >= 10;
                    return (
                      <tr key={idx} className="hover:bg-gray-50/50">
                        <td className="py-4 font-black text-gray-900">{sub}</td>
                        <td className="py-4 font-mono">{record.ac || 10}</td>
                        <td className="py-4 font-mono">{record.trabalho || 10}</td>
                        <td className="py-4 font-mono">{record.teste || 10}</td>
                        <td className="py-4 font-mono">{record.prova || 10}</td>
                        <td className="py-4 font-mono text-indigo-600 font-black">{record.media || '10.0'}</td>
                        <td className="py-4 text-right">
                          <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase ${
                            isApproved ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
                          }`}>
                            {isApproved ? 'Aprovado' : 'Reprovado'}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ==================== 8. FREQUÊNCIA ==================== */}
        {activeTab === 'frequencia' && (
          <div className="bg-white p-6 md:p-8 rounded-[2.5rem] border border-gray-100 shadow-sm space-y-6">
            <div className="border-b pb-4">
              <h3 className="text-sm font-black text-gray-900 uppercase">Controlo de Assiduidade Individual</h3>
              <p className="text-[10px] text-gray-400 font-bold uppercase">Taxa de presença e faltas registadas</p>
            </div>

            <div className="grid md:grid-cols-4 gap-4 text-center">
              <div className="p-4 bg-green-50 text-green-700 rounded-2xl border border-green-100">
                <span className="text-[9px] font-black uppercase">Presenças</span>
                <p className="text-2xl font-black mt-1">98%</p>
              </div>
              <div className="p-4 bg-red-50 text-red-600 rounded-2xl border border-red-100">
                <span className="text-[9px] font-black uppercase">Faltas</span>
                <p className="text-2xl font-black mt-1">2%</p>
              </div>
              <div className="p-4 bg-amber-50 text-amber-600 rounded-2xl border border-amber-100">
                <span className="text-[9px] font-black uppercase">Atrasos</span>
                <p className="text-2xl font-black mt-1">1</p>
              </div>
              <div className="p-4 bg-indigo-50 text-indigo-700 rounded-2xl border border-indigo-100">
                <span className="text-[9px] font-black uppercase">Justificações</span>
                <p className="text-2xl font-black mt-1">1</p>
              </div>
            </div>
          </div>
        )}

        {/* ==================== 9. BIBLIOTECA DIGITAL ==================== */}
        {activeTab === 'biblioteca' && (
          <div className="bg-white p-6 md:p-8 rounded-[2.5rem] border border-gray-100 shadow-sm space-y-6">
            <div className="border-b pb-4">
              <h3 className="text-sm font-black text-gray-900 uppercase">Biblioteca Académica Digital</h3>
              <p className="text-[10px] text-gray-400 font-bold uppercase">Manuais recomendados, PDFs e slides das aulas</p>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
              {lessons.map((les, idx) => (
                <div key={idx} className="p-5 bg-gray-50 rounded-2xl border border-gray-100 flex flex-col justify-between space-y-4">
                  <div>
                    <span className="bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-full text-[8px] font-black uppercase">{les.type}</span>
                    <h4 className="text-xs font-black text-gray-900 mt-2">{les.title}</h4>
                    <p className="text-[10px] text-gray-400 mt-1">{les.content || 'Documento complementar de aula'}</p>
                  </div>
                  <button onClick={() => alert('Download do material iniciado!')} className="w-full py-2.5 bg-gray-900 text-white rounded-xl text-[9px] font-black uppercase">
                    Baixar Recurso
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ==================== 10. MURAL DE NOTÍCIAS ==================== */}
        {activeTab === 'noticias' && (
          <div className="bg-white p-6 md:p-8 rounded-[2.5rem] border border-gray-100 shadow-sm max-w-3xl mx-auto space-y-6">
            <div className="border-b pb-4">
              <h3 className="text-sm font-black text-gray-900 uppercase">Mural de Notícias Teu Futuro</h3>
              <p className="text-[10px] text-gray-400 font-bold uppercase">Últimos eventos do ano letivo corrente</p>
            </div>

            <div className="space-y-4">
              <div className="p-5 bg-gray-50 rounded-2xl border border-gray-100">
                <span className="text-[9px] font-black text-indigo-600 uppercase block mb-1">Mural Escolar • 12 de Julho</span>
                <h4 className="text-xs font-black text-gray-900">Abertura das Olimpíadas Acadêmicas</h4>
                <p className="text-xs text-gray-500 mt-2 leading-relaxed">
                  Estão abertas as inscrições para as Olimpíadas de Programação e Matemática do Teu Futuro. Junte-se à nossa equipa e concorra a prémios de mérito escolar!
                </p>
              </div>
            </div>
          </div>
        )}

        {/* ==================== 11. PAGAMENTOS ==================== */}
        {activeTab === 'pagamentos' && (
          <div className="bg-white p-6 md:p-8 rounded-[2.5rem] border border-gray-100 shadow-sm space-y-6">
            <div className="border-b pb-4">
              <h3 className="text-sm font-black text-gray-900 uppercase">Histórico e Situação Financeira</h3>
              <p className="text-[10px] text-gray-400 font-bold uppercase">Mensalidades, certificados e propinas em atraso</p>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="p-6 bg-gray-50 rounded-2xl border border-gray-100 space-y-3">
                <h4 className="text-xs font-black text-gray-900 uppercase">Propinas Recorrentes</h4>
                <div className="flex justify-between border-b pb-2 text-xs"><span>Julho:</span><strong className="text-green-600 uppercase">Pago</strong></div>
                <div className="flex justify-between border-b pb-2 text-xs"><span>Agosto:</span><strong className="text-red-500 uppercase">Pendente</strong></div>
              </div>

              {schoolData?.iban && (
                <div className="p-6 bg-indigo-50 border border-indigo-100 rounded-2xl space-y-3">
                  <h4 className="text-xs font-black text-indigo-700 uppercase">IBAN de Depósito Académico</h4>
                  <p className="text-[10px] font-mono select-all bg-white p-3 rounded-lg border text-gray-700 font-bold break-all">{schoolData.iban}</p>
                  <p className="text-[9px] text-gray-400 font-bold">⚠️ Envie o comprovativo de transferência bancária para a secretaria para validação.</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ==================== 12. HISTÓRICO ESCOLAR ==================== */}
        {activeTab === 'historico' && (
          <div className="bg-white p-6 md:p-8 rounded-[2.5rem] border border-gray-100 shadow-sm max-w-2xl mx-auto space-y-6">
            <div className="border-b pb-4">
              <h3 className="text-sm font-black text-gray-900 uppercase">Histórico Académico Anterior</h3>
              <p className="text-[10px] text-gray-400 font-bold uppercase">Anos letivos concluídos e certificados escolares emitidos</p>
            </div>

            <div className="space-y-3">
              <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100 flex justify-between items-center text-xs">
                <div>
                  <h5 className="font-black text-gray-900">9ª Classe - Concluído com Sucesso</h5>
                  <p className="text-[10px] text-gray-400 font-bold mt-1">Média Final: 15.6 Valores • Ano 2025</p>
                </div>
                <button onClick={() => alert('Download do histórico anterior iniciado!')} className="px-3 py-1 bg-indigo-50 border border-indigo-100 text-indigo-700 rounded-lg text-[9px] font-black uppercase">Descarregar</button>
              </div>
            </div>
          </div>
        )}

        {/* ==================== 13. RELATÓRIOS ==================== */}
        {activeTab === 'relatorios' && (
          <div className="bg-white p-6 md:p-8 rounded-[2.5rem] border border-gray-100 shadow-sm max-w-xl mx-auto space-y-6 text-left">
            <h3 className="text-sm font-black text-gray-900 uppercase border-b pb-2">Central de Relatórios Escolares</h3>
            <div className="p-6 bg-gray-50 rounded-2xl border border-gray-100 flex flex-col justify-between space-y-4">
              <div>
                <h4 className="text-xs font-black text-gray-900 uppercase">Ficha Curricular do Estudante</h4>
                <p className="text-[10px] text-gray-400 font-bold uppercase mt-1">Estatísticas, rendimento médio e faltas</p>
              </div>
              <button onClick={() => window.print()} className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-black rounded-2xl text-xs uppercase tracking-widest transition">
                🖨️ Imprimir Ficha de Rendimento
              </button>
            </div>
          </div>
        )}

      </div>

    </div>
  );
};

export default StudentDashboard;
