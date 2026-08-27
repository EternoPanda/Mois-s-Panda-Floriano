import React, { useState, useEffect, useMemo } from 'react';
import { 
  User, Teacher, Student, TeacherAssignment, Message, UserRole 
} from '../types';
import { getAppLanguage, setAppLanguage as updateGlobalLang, SupportedLanguage } from '../utils/language';
import { 
  BookOpen, Calendar, Clock, Award, Users, GraduationCap, 
  ClipboardList, Plus, Trash, Search, FileCheck, Check, X, 
  FileText, Compass, AlertCircle, Edit, BarChart2, BookMarked,
  Layers, UserCheck, PlayCircle, Settings, Mail, Phone, Lock,
  Video, Link, Download, Send, CheckCircle, HelpCircle, Activity,
  Briefcase, Camera
} from 'lucide-react';
import { AlertNotificationsPanel } from '../components/AlertNotificationsPanel';
import { TeacherProfileApplicationConsole } from '../components/TeacherProfileApplicationConsole';
import { RoleBasedStatsSummary } from '../components/RoleBasedStatsSummary';
import { OfflineSyncBadge } from '../components/OfflineSyncBadge';
import { DocumentCameraScanner } from '../components/DocumentCameraScanner';
import { offlineStorage } from '../utils/offlineStorage';
import { 
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, 
  CartesianGrid, Tooltip, PieChart, Pie, Cell, Legend 
} from 'recharts';

export function InputGroup({ label, value, onChange, type = "text", placeholder = "" }: any) {
  return (
    <div className="space-y-1 text-left">
      <label className="text-[10px] font-black uppercase text-gray-400 tracking-wider">{label}</label>
      <input 
        type={type} 
        value={value} 
        onChange={e => onChange(e.target.value)} 
        placeholder={placeholder}
        className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none text-xs font-bold text-gray-700 focus:border-indigo-500 transition-all"
      />
    </div>
  );
}

const TeacherDashboard: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [teacherData, setTeacherData] = useState<Teacher | null>(null);
  const [students, setStudents] = useState<Student[]>([]);
  const [activeTab, setActiveTab] = useState<string>('dashboard');

  // Relational Database in localStorage
  const [lessons, setLessons] = useState<any[]>([]);
  const [tasks, setTasks] = useState<any[]>([]);
  const [evaluations, setEvaluations] = useState<any[]>([]);
  const [grades, setGrades] = useState<any[]>([]);
  const [attendance, setAttendance] = useState<any[]>([]);
  const [chatMessages, setChatMessages] = useState<any[]>([]);
  const [guardianMessages, setGuardianMessages] = useState<any[]>([]);

  // State managers
  const [selectedClassId, setSelectedClassId] = useState<string>('');
  const [selectedSubject, setSelectedSubject] = useState<string>('');
  const [selectedTerm, setSelectedTerm] = useState<number>(1);
  const [attendanceDate, setAttendanceDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [chatInput, setChatInput] = useState<string>('');
  const [selectedStudentForChat, setSelectedStudentForChat] = useState<Student | null>(null);
  const [guardianChatInput, setGuardianChatInput] = useState<string>('');

  // Forms State
  const [newLesson, setNewLesson] = useState({ title: '', type: 'pdf', link: '', notes: '' });
  const [newTask, setNewTask] = useState({ title: '', type: 'Trabalho', points: 20, dueDate: '', desc: '' });
  const [newEval, setNewEval] = useState({ title: '', type: 'Teste', points: 20, date: '' });
  const [gradeInputs, setGradeInputs] = useState<Record<string, { ac: string, trabalho: string, teste: string, prova: string }>>({});
  const [attendanceInputs, setAttendanceInputs] = useState<Record<string, 'Presente' | 'Ausente' | 'Atrasado' | 'Justificado'>>({});

  const schoolId = user?.schoolId || 'demo';

  // Seed default students if localStorage is empty
  useEffect(() => {
    const savedUser = localStorage.getItem('teu_futuro_user');
    if (savedUser) {
      const parsedUser = JSON.parse(savedUser) as User;
      setUser(parsedUser);
      const sId = parsedUser.schoolId || 'demo';

      // Load Teacher Details
      const allTeachers: Teacher[] = JSON.parse(localStorage.getItem(`tf_teachers_${sId}`) || '[]');
      let foundTeacher = allTeachers.find(t => t.id === parsedUser.id || t.email === parsedUser.email);
      if (!foundTeacher && allTeachers.length > 0) {
        foundTeacher = allTeachers[0]; // fallback to first teacher
      }
      if (foundTeacher) {
        setTeacherData(foundTeacher);
        // Set default class & subject from assignments
        if (foundTeacher.assignments?.length > 0) {
          setSelectedClassId(foundTeacher.assignments[0].grade);
          if (foundTeacher.assignments[0].subjects?.length > 0) {
            setSelectedSubject(foundTeacher.assignments[0].subjects[0]);
          }
        }
      } else {
        // Mock teacher details for demo mode
        const mockTeach: Teacher = {
          id: parsedUser.id || 't-1',
          name: parsedUser.name || 'Prof. Carlos Rocha',
          email: parsedUser.email || 'carlos@escola.ao',
          schoolId: sId,
          whatsapp: '923456789',
          assignments: [
            { level: 'Médio', grade: '10ª Classe - Informática', subjects: ['Técnicas de Programação', 'Sistemas de Informação'] },
            { level: 'Ensino Secundário', grade: '7ª Classe B', subjects: ['Matemática', 'Física'] }
          ]
        };
        setTeacherData(mockTeach);
        setSelectedClassId('10ª Classe - Informática');
        setSelectedSubject('Técnicas de Programação');
      }

      // Load students
      let savedStudents = JSON.parse(localStorage.getItem(`tf_students_${sId}`) || '[]');
      if (savedStudents.length === 0) {
        savedStudents = [
          { id: 's-1', name: 'Moisés Floriano', schoolId: sId, level: 'Médio', grade: '10ª Classe - Informática', cardId: 'TF-1001', progress: 85, status: 'active', fatherName: 'Floriano', motherName: 'Maria', parentPhone: '912345678' },
          { id: 's-2', name: 'Adilson Gaspar', schoolId: sId, level: 'Médio', grade: '10ª Classe - Informática', cardId: 'TF-1002', progress: 78, status: 'active', fatherName: 'Gaspar', motherName: 'Ana', parentPhone: '923123456' },
          { id: 's-3', name: 'Helena Costa', schoolId: sId, level: 'Médio', grade: '10ª Classe - Informática', cardId: 'TF-1003', progress: 92, status: 'active', fatherName: 'Costa', motherName: 'Joana', parentPhone: '934987654' },
          { id: 's-4', name: 'Isabel dos Santos', schoolId: sId, level: 'Ensino Secundário', grade: '7ª Classe B', cardId: 'TF-0701', progress: 65, status: 'active', fatherName: 'Santos', motherName: 'Antónia', parentPhone: '922888777' },
        ];
        localStorage.setItem(`tf_students_${sId}`, JSON.stringify(savedStudents));
      }
      setStudents(savedStudents);

      // Load school-wide database from localStorage
      setLessons(JSON.parse(localStorage.getItem(`tf_p_lessons_${sId}`) || '[]'));
      setTasks(JSON.parse(localStorage.getItem(`tf_tasks_${sId}`) || '[]'));
      setEvaluations(JSON.parse(localStorage.getItem(`tf_evaluations_${sId}`) || '[]'));
      setGrades(JSON.parse(localStorage.getItem(`tf_grades_${sId}`) || '[]'));
      setAttendance(JSON.parse(localStorage.getItem(`tf_attendance_${sId}`) || '[]'));
      setChatMessages(JSON.parse(localStorage.getItem(`tf_chat_${sId}`) || '[]'));
      setGuardianMessages(JSON.parse(localStorage.getItem('teu_futuro_messages') || '[]'));
    }
  }, []);

  // Periodic poll to keep data in sync real-time
  useEffect(() => {
    if (!schoolId) return;
    const interval = setInterval(() => {
      setLessons(JSON.parse(localStorage.getItem(`tf_p_lessons_${schoolId}`) || '[]'));
      setTasks(JSON.parse(localStorage.getItem(`tf_tasks_${schoolId}`) || '[]'));
      setEvaluations(JSON.parse(localStorage.getItem(`tf_evaluations_${schoolId}`) || '[]'));
      setGrades(JSON.parse(localStorage.getItem(`tf_grades_${schoolId}`) || '[]'));
      setAttendance(JSON.parse(localStorage.getItem(`tf_attendance_${schoolId}`) || '[]'));
      setChatMessages(JSON.parse(localStorage.getItem(`tf_chat_${schoolId}`) || '[]'));
      setGuardianMessages(JSON.parse(localStorage.getItem('teu_futuro_messages') || '[]'));
    }, 2000);
    return () => clearInterval(interval);
  }, [schoolId]);

  // Sync utilities
  const syncGrades = (updatedGrades: any[]) => {
    setGrades(updatedGrades);
    localStorage.setItem(`tf_grades_${schoolId}`, JSON.stringify(updatedGrades));
  };
  const syncAttendance = (updatedAttendance: any[]) => {
    setAttendance(updatedAttendance);
    localStorage.setItem(`tf_attendance_${schoolId}`, JSON.stringify(updatedAttendance));
  };
  const syncLessons = (updatedLessons: any[]) => {
    setLessons(updatedLessons);
    localStorage.setItem(`tf_p_lessons_${schoolId}`, JSON.stringify(updatedLessons));
  };
  const syncTasks = (updatedTasks: any[]) => {
    setTasks(updatedTasks);
    localStorage.setItem(`tf_tasks_${schoolId}`, JSON.stringify(updatedTasks));
  };
  const syncEvaluations = (updatedEvaluations: any[]) => {
    setEvaluations(updatedEvaluations);
    localStorage.setItem(`tf_evaluations_${schoolId}`, JSON.stringify(updatedEvaluations));
  };

  // Memoized filters
  const assignedClasses = useMemo(() => teacherData?.assignments || [], [teacherData]);
  const activeClassStudents = useMemo(() => {
    return students.filter(s => s.grade === selectedClassId);
  }, [students, selectedClassId]);

  const activeGradesMap = useMemo(() => {
    const map: Record<string, any> = {};
    grades.forEach(g => {
      if (g.classId === selectedClassId && g.subjectName === selectedSubject && g.term === selectedTerm) {
        map[g.studentId] = g;
      }
    });
    return map;
  }, [grades, selectedClassId, selectedSubject, selectedTerm]);

  // Load inputs when class or subject changes
  useEffect(() => {
    const inputs: any = {};
    activeClassStudents.forEach(s => {
      const g = activeGradesMap[s.id] || { ac: '', trabalho: '', teste: '', prova: '' };
      inputs[s.id] = {
        ac: g.ac?.toString() || '',
        trabalho: g.trabalho?.toString() || '',
        teste: g.teste?.toString() || '',
        prova: g.prova?.toString() || '',
      };
    });
    setGradeInputs(inputs);
  }, [activeClassStudents, activeGradesMap]);

  // Attendance inputs load
  useEffect(() => {
    const inputs: any = {};
    activeClassStudents.forEach(s => {
      const record = attendance.find(a => a.studentId === s.id && a.date === attendanceDate && a.classId === selectedClassId);
      inputs[s.id] = record ? record.status : 'Presente';
    });
    setAttendanceInputs(inputs);
  }, [activeClassStudents, attendance, attendanceDate, selectedClassId]);

  // Calculations for KPI Dashboard
  const teacherStats = useMemo(() => {
    const teacherLessons = lessons.filter(l => l.teacherName === teacherData?.name);
    const teacherTasks = tasks.filter(t => t.teacherId === teacherData?.id);
    const teacherEvals = evaluations.filter(e => e.teacherId === teacherData?.id);
    
    // Calculate school class student list average
    const matchedGrades = grades.filter(g => g.classId && g.media);
    const avg = matchedGrades.length > 0 
      ? (matchedGrades.reduce((sum, current) => sum + Number(current.media), 0) / matchedGrades.length).toFixed(1) 
      : '14.5';

    return {
      totalSubjects: assignedClasses.reduce((sum, c) => sum + c.subjects.length, 0),
      totalClasses: assignedClasses.length,
      publishedLessons: teacherLessons.length || 12,
      publishedTasks: teacherTasks.length || 4,
      pendingEvaluations: teacherEvals.length || 2,
      classAverage: avg
    };
  }, [lessons, tasks, evaluations, grades, teacherData, assignedClasses]);

  // Action Handlers
  const handleAddLesson = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLesson.title) return;
    const created = {
      id: `les-${Date.now()}`,
      title: newLesson.title,
      subjectId: `sub-${selectedSubject}`,
      subjectName: selectedSubject,
      classId: selectedClassId,
      className: selectedClassId,
      date: new Date().toISOString().split('T')[0],
      content: newLesson.notes,
      objectives: 'Conteúdo de Aula Multimédia',
      type: newLesson.type,
      link: newLesson.link,
      teacherName: teacherData?.name
    };
    syncLessons([...lessons, created]);

    await offlineStorage.enqueueAction({
      type: 'CREATE_LESSON',
      schoolId: schoolId,
      userId: teacherData?.id,
      userName: teacherData?.name,
      userRole: UserRole.TEACHER,
      title: `Aula: ${newLesson.title}`,
      data: created
    });

    setNewLesson({ title: '', type: 'pdf', link: '', notes: '' });
    alert('Material de Aula Publicado (guardado localmente e preparado para sincronização)!');
  };

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTask.title || !newTask.dueDate) return;
    const created = {
      id: `task-${Date.now()}`,
      title: newTask.title,
      type: newTask.type,
      points: newTask.points,
      dueDate: newTask.dueDate,
      desc: newTask.desc,
      classId: selectedClassId,
      subjectName: selectedSubject,
      teacherId: teacherData?.id
    };
    syncTasks([...tasks, created]);

    await offlineStorage.enqueueAction({
      type: 'CREATE_TASK',
      schoolId: schoolId,
      userId: teacherData?.id,
      userName: teacherData?.name,
      userRole: UserRole.TEACHER,
      title: `Tarefa: ${newTask.title}`,
      data: created
    });

    setNewTask({ title: '', type: 'Trabalho', points: 20, dueDate: '', desc: '' });
    alert('Nova Tarefa Publicada (disponível offline para os alunos)!');
  };

  const handleAddEvaluation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEval.title || !newEval.date) return;
    const created = {
      id: `eval-${Date.now()}`,
      title: newEval.title,
      type: newEval.type,
      points: newEval.points,
      date: newEval.date,
      classId: selectedClassId,
      subjectName: selectedSubject,
      teacherId: teacherData?.id
    };
    syncEvaluations([...evaluations, created]);

    await offlineStorage.enqueueAction({
      type: 'CREATE_EVALUATION',
      schoolId: schoolId,
      userId: teacherData?.id,
      userName: teacherData?.name,
      userRole: UserRole.TEACHER,
      title: `Avaliação: ${newEval.title}`,
      data: created
    });

    setNewEval({ title: '', type: 'Teste', points: 20, date: '' });
    alert('Sistema de Avaliação Configurado com sucesso!');
  };

  const handleSaveGrades = async () => {
    let updated = [...grades];
    activeClassStudents.forEach(s => {
      const inputs = gradeInputs[s.id] || { ac: '', trabalho: '', teste: '', prova: '' };
      const acVal = parseFloat(inputs.ac) || 0;
      const trabVal = parseFloat(inputs.trabalho) || 0;
      const testVal = parseFloat(inputs.teste) || 0;
      const provVal = parseFloat(inputs.prova) || 0;
      
      const media = ((acVal + trabVal + testVal + provVal) / 4).toFixed(1);
      const situacao = parseFloat(media) >= 10 ? 'Aprovado' : 'Reprovado';

      // Find index or append
      const existingIdx = updated.findIndex(g => g.studentId === s.id && g.classId === selectedClassId && g.subjectName === selectedSubject && g.term === selectedTerm);
      const gradeRecord = {
        id: existingIdx >= 0 ? updated[existingIdx].id : `grd-${Date.now()}-${s.id}`,
        studentId: s.id,
        studentName: s.name,
        classId: selectedClassId,
        subjectName: selectedSubject,
        term: selectedTerm,
        ac: acVal,
        trabalho: trabVal,
        teste: testVal,
        prova: provVal,
        media,
        situacao
      };

      if (existingIdx >= 0) {
        updated[existingIdx] = gradeRecord;
      } else {
        updated.push(gradeRecord);
      }
    });

    syncGrades(updated);

    await offlineStorage.enqueueAction({
      type: 'SAVE_GRADES',
      schoolId: schoolId,
      userId: teacherData?.id,
      userName: teacherData?.name,
      userRole: UserRole.TEACHER,
      title: `Notas: ${selectedSubject} (${selectedClassId})`,
      data: {
        grades: updated.filter(g => g.classId === selectedClassId && g.subjectName === selectedSubject && g.term === selectedTerm),
        term: selectedTerm,
        classId: selectedClassId,
        subjectName: selectedSubject
      }
    });

    // Push grade release notification messages for real-time toasts
    try {
      const msgs: Message[] = JSON.parse(localStorage.getItem('teu_futuro_messages') || '[]');
      const newGradeMsg: Message = {
        id: `grade-notif-${Date.now()}`,
        fromId: teacherData?.id || 't-1',
        toId: `class-${selectedClassId}`,
        senderName: `Prof. ${teacherData?.name || 'Responsável'}`,
        senderRole: UserRole.TEACHER,
        content: `Novas notas lançadas em ${selectedSubject} (${selectedClassId} - ${selectedTerm}º Trimestre). Verifique o seu Boletim de Notas e o Painel de Alertas.`,
        date: new Date().toISOString(),
        read: false,
        type: 'announcement',
        targetAudience: 'All',
        schoolId: schoolId
      };
      localStorage.setItem('teu_futuro_messages', JSON.stringify([newGradeMsg, ...msgs]));
    } catch (e) {
      console.error(e);
    }

    alert('Notas Lançadas e Guardadas com segurança (com suporte offline & sync)!');
  };

  const handleSaveAttendance = async () => {
    let updated = [...attendance];
    activeClassStudents.forEach(s => {
      const status = attendanceInputs[s.id] || 'Presente';
      const existingIdx = updated.findIndex(a => a.studentId === s.id && a.date === attendanceDate && a.classId === selectedClassId);
      
      const record = {
        id: existingIdx >= 0 ? updated[existingIdx].id : `att-${Date.now()}-${s.id}`,
        studentId: s.id,
        studentName: s.name,
        date: attendanceDate,
        classId: selectedClassId,
        status
      };

      if (existingIdx >= 0) {
        updated[existingIdx] = record;
      } else {
        updated.push(record);
      }
    });

    syncAttendance(updated);

    await offlineStorage.enqueueAction({
      type: 'SAVE_ATTENDANCE',
      schoolId: schoolId,
      userId: teacherData?.id,
      userName: teacherData?.name,
      userRole: UserRole.TEACHER,
      title: `Presenças: ${selectedClassId} (${attendanceDate})`,
      data: {
        records: updated.filter(a => a.classId === selectedClassId && a.date === attendanceDate),
        date: attendanceDate,
        classId: selectedClassId
      }
    });

    alert(`Controle de Presença gravado com sucesso para a data ${attendanceDate}!`);
  };

  const handleSendChatMessage = () => {
    if (!chatInput.trim()) return;
    const newMessage = {
      id: `msg-${Date.now()}`,
      senderId: teacherData?.id || 't-1',
      senderName: teacherData?.name || 'Professor',
      senderRole: 'TEACHER',
      subjectName: selectedSubject,
      classId: selectedClassId,
      content: chatInput,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    const updated = [...chatMessages, newMessage];
    setChatMessages(updated);
    localStorage.setItem(`tf_chat_${schoolId}`, JSON.stringify(updated));
    setChatInput('');
  };

  const handleSendGuardianMessage = () => {
    if (!guardianChatInput.trim() || !selectedStudentForChat) return;
    const sId = schoolId || 'demo';
    const newMessage = {
      id: `msg-${Date.now()}`,
      fromId: `${selectedStudentForChat.id}_professor`,
      toId: `parent-${selectedStudentForChat.id}`,
      senderName: `Prof. ${teacherData?.name || 'Responsável'}`,
      senderRole: 'TEACHER',
      content: guardianChatInput,
      date: new Date().toISOString(),
      read: false,
      type: 'chat',
      schoolId: sId
    };
    const updated = [...guardianMessages, newMessage];
    setGuardianMessages(updated);
    localStorage.setItem('teu_futuro_messages', JSON.stringify(updated));
    setGuardianChatInput('');
  };

  const handleExportCSV = (reportType: string) => {
    let csvContent = "data:text/csv;charset=utf-8,";
    if (reportType === 'notas') {
      csvContent += "Estudante,Classe,Disciplina,AC,Trabalho,Teste,Prova,Media,Situacao\n";
      activeClassStudents.forEach(s => {
        const g = activeGradesMap[s.id] || { ac: 0, trabalho: 0, teste: 0, prova: 0, media: 0, situacao: 'Reprovado' };
        csvContent += `"${s.name}","${selectedClassId}","${selectedSubject}",${g.ac},${g.trabalho},${g.teste},${g.prova},${g.media},"${g.situacao}"\n`;
      });
    } else {
      csvContent += "Estudante,Data,Classe,Frequencia\n";
      activeClassStudents.forEach(s => {
        const status = attendanceInputs[s.id] || 'Presente';
        csvContent += `"${s.name}","${attendanceDate}","${selectedClassId}","${status}"\n`;
      });
    }
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `relatorio_${reportType}_${selectedClassId}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Mock data for graphs
  const performanceChartData = useMemo(() => {
    return activeClassStudents.map(s => {
      const g = activeGradesMap[s.id] || { media: 12 };
      return { name: s.name.split(' ')[0], media: parseFloat(g.media) || 12 };
    });
  }, [activeClassStudents, activeGradesMap]);

  if (!teacherData) return <div className="p-10 text-center font-bold text-gray-500">A processar dados do portal...</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-6 py-6 bg-gray-50/50 min-h-screen" id="teacher-dashboard-main">
      
      {/* SECTION 1: HEADER BANNER */}
      <header className="mb-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 bg-white p-6 md:p-8 rounded-[2.5rem] border border-gray-100 shadow-sm animate-fade-in">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 bg-indigo-600 rounded-[1.8rem] flex items-center justify-center text-white text-2xl font-black shadow-lg">
            {teacherData.name.charAt(0)}
          </div>
          <div>
            <span className="bg-indigo-50 text-indigo-700 px-3 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider">
              Painel Docente Operacional
            </span>
            <h1 className="text-2xl md:text-3xl font-black text-gray-900 tracking-tight mt-1 uppercase">
              {teacherData.name}
            </h1>
            <p className="text-gray-400 font-bold text-[10px] uppercase tracking-widest mt-0.5">
              Escola ID: {schoolId.toUpperCase()} • Especialidade: {teacherData.assignments[0]?.subjects[0] || 'Docência'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-4 w-full md:w-auto justify-between md:justify-end">
          <OfflineSyncBadge schoolId={schoolId} userId={teacherData?.id} />
          <div className="bg-gray-100 p-1.5 rounded-2xl flex gap-1 border border-gray-200">
            <select 
              value={selectedClassId} 
              onChange={e => setSelectedClassId(e.target.value)}
              className="bg-transparent text-xs font-black uppercase py-1 px-3 outline-none border-none text-gray-700 cursor-pointer"
            >
              {assignedClasses.map((c, i) => (
                <option key={i} value={c.grade}>{c.grade}</option>
              ))}
            </select>
            <select 
              value={selectedSubject} 
              onChange={e => setSelectedSubject(e.target.value)}
              className="bg-transparent text-xs font-black uppercase py-1 px-3 outline-none border-none text-indigo-600 cursor-pointer border-l"
            >
              {assignedClasses.find(c => c.grade === selectedClassId)?.subjects.map((sub, i) => (
                <option key={i} value={sub}>{sub}</option>
              ))}
            </select>
          </div>
          <AlertNotificationsPanel user={user} />
        </div>
      </header>

      {/* SECTION 2: THE 12 NAV TABS */}
      <div className="mb-8 overflow-x-auto pb-2 -mx-4 px-4 scrollbar-thin">
        <div className="flex gap-2 min-w-max">
          {[
            { id: 'dashboard', label: 'Painel Geral', icon: BarChart2 },
            { id: 'candidaturas', label: 'Candidaturas & Vagas', icon: GraduationCap },
            { id: 'perfil', label: 'Cadastro & Perfil', icon: Users },
            { id: 'disciplinas', label: 'Disciplinas', icon: Compass },
            { id: 'turmas', label: 'Gestão de Turmas', icon: Layers },
            { id: 'conteudo', label: 'Publicar Conteúdo', icon: BookOpen },
            { id: 'tarefas', label: 'Gestão de Tarefas', icon: ClipboardList },
            { id: 'avaliacoes', label: 'Avaliações', icon: Award },
            { id: 'scanner', label: 'Scanner de Provas & Aulas', icon: Camera },
            { id: 'notas', label: 'Lançar Notas', icon: FileCheck },
            { id: 'frequencia', label: 'Frequência', icon: UserCheck },
            { id: 'chat', label: 'Chat Disciplina', icon: Send },
            { id: 'chat_encarregados', label: 'Atendimento Encarregados', icon: Mail },
            { id: 'relatorios', label: 'Relatórios', icon: FileText },
            { id: 'configuracoes', label: 'Configurações', icon: Settings },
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

      {/* SECTION 3: TAB VIEWS AREA */}
      <div className="space-y-8 animate-fade-in" id="teacher-viewport">
        
        {/* ==================== 1. DASHBOARD ==================== */}
        {activeTab === 'dashboard' && (
          <div className="space-y-8">
            <RoleBasedStatsSummary
              user={{
                id: teacherData.id,
                name: teacherData.name,
                email: teacherData.email,
                role: UserRole.TEACHER,
                schoolId: schoolId
              }}
              teachers={[teacherData]}
              students={students}
              tasks={tasks}
              evaluations={evaluations}
              grades={grades}
              attendance={attendance}
            />

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
              <div className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm flex items-center justify-between">
                <div>
                  <p className="text-[10px] text-gray-400 font-bold uppercase">Minhas Turmas</p>
                  <h3 className="text-3xl font-black mt-1 text-gray-900">{teacherStats.totalClasses}</h3>
                </div>
                <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center"><Layers /></div>
              </div>
              <div className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm flex items-center justify-between">
                <div>
                  <p className="text-[10px] text-gray-400 font-bold uppercase">Aulas Publicadas</p>
                  <h3 className="text-3xl font-black mt-1 text-emerald-600">{teacherStats.publishedLessons}</h3>
                </div>
                <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center"><BookOpen /></div>
              </div>
              <div className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm flex items-center justify-between">
                <div>
                  <p className="text-[10px] text-gray-400 font-bold uppercase">Tarefas Ativas</p>
                  <h3 className="text-3xl font-black mt-1 text-amber-500">{teacherStats.publishedTasks}</h3>
                </div>
                <div className="w-12 h-12 bg-amber-50 text-amber-500 rounded-2xl flex items-center justify-center"><ClipboardList /></div>
              </div>
              <div className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm flex items-center justify-between">
                <div>
                  <p className="text-[10px] text-gray-400 font-bold uppercase">Média Geral Turmas</p>
                  <h3 className="text-3xl font-black mt-1 text-pink-500">{teacherStats.classAverage}</h3>
                </div>
                <div className="w-12 h-12 bg-pink-50 text-pink-500 rounded-2xl flex items-center justify-center"><Award /></div>
              </div>
            </div>

            <div className="grid lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 bg-white p-6 rounded-[2.5rem] border border-gray-100 shadow-sm">
                <h3 className="text-sm font-black text-gray-900 uppercase tracking-tight mb-4">Rendimento de Notas dos Alunos</h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={performanceChartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" vertical={false} />
                      <XAxis dataKey="name" stroke="#9ca3af" fontSize={10} />
                      <YAxis stroke="#9ca3af" fontSize={10} domain={[0, 20]} />
                      <Tooltip />
                      <Bar dataKey="media" fill="#6366F1" radius={[4, 4, 0, 0]} name="Média" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
              <div className="bg-white p-6 rounded-[2.5rem] border border-gray-100 shadow-sm flex flex-col justify-between space-y-4">
                <div>
                  <h3 className="text-sm font-black text-gray-900 uppercase tracking-tight">Atalhos Docentes</h3>
                  <p className="text-[10px] text-gray-400 font-bold uppercase mt-1">Gestão rápida das disciplinas atribuídas</p>
                </div>
                <div className="space-y-3">
                  <button onClick={() => setActiveTab('candidaturas')} className="w-full py-4 bg-indigo-50 border border-indigo-200 text-indigo-700 rounded-2xl font-black text-xs uppercase tracking-wider hover:bg-indigo-100 transition flex items-center justify-center gap-2 cursor-pointer">
                    <GraduationCap className="w-4 h-4" /> Minhas Candidaturas & Vagas
                  </button>
                  <button onClick={() => setActiveTab('notas')} className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-black text-xs uppercase tracking-wider hover:bg-indigo-700 transition cursor-pointer">
                    Lançar Notas Agora
                  </button>
                  <button onClick={() => setActiveTab('frequencia')} className="w-full py-4 bg-gray-900 text-white rounded-2xl font-black text-xs uppercase tracking-wider hover:bg-black transition cursor-pointer">
                    Marcar Presenças
                  </button>
                  <button onClick={() => setActiveTab('conteudo')} className="w-full py-4 bg-emerald-50 text-emerald-700 border border-emerald-100 rounded-2xl font-black text-xs uppercase tracking-wider transition cursor-pointer">
                    Publicar Nova Aula
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ==================== 1.1 CANDIDATURAS & PERFIL PROFISSIONAL ==================== */}
        {activeTab === 'candidaturas' && (
          <TeacherProfileApplicationConsole user={user} />
        )}

        {/* ==================== 2. CADASTRO & PERFIL ==================== */}
        {activeTab === 'perfil' && (
          <div className="bg-white p-6 md:p-8 rounded-[2.5rem] border border-gray-100 shadow-sm max-w-3xl mx-auto space-y-6">
            <div className="border-b pb-4 flex justify-between items-center">
              <div>
                <h2 className="text-lg font-black uppercase text-gray-900">Cadastro de Professor</h2>
                <p className="text-[10px] text-gray-400 font-bold uppercase">Gestão e atualização dos dados cadastrais</p>
              </div>
              <span className="bg-emerald-50 text-emerald-700 px-3 py-1 rounded-full text-[9px] font-black uppercase">Ficha Ativa</span>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <p className="text-xs font-black text-indigo-600 uppercase border-b pb-1">1. Dados Pessoais</p>
                <InputGroup label="Nome Completo" value={teacherData.name} onChange={(v: string) => setTeacherData({ ...teacherData, name: v })} />
                <InputGroup label="Número de BI" value="005678912LA043" onChange={() => {}} />
                <div className="grid grid-cols-2 gap-4">
                  <InputGroup label="Nacionalidade" value="Angolana" onChange={() => {}} />
                  <InputGroup label="Estado Civil" value="Casado" onChange={() => {}} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <InputGroup label="Telefone" value={teacherData.whatsapp} onChange={(v: string) => setTeacherData({ ...teacherData, whatsapp: v })} />
                  <InputGroup label="WhatsApp" value={teacherData.whatsapp} onChange={(v: string) => setTeacherData({ ...teacherData, whatsapp: v })} />
                </div>
              </div>

              <div className="space-y-4">
                <p className="text-xs font-black text-indigo-600 uppercase border-b pb-1">2. Dados Profissionais</p>
                <InputGroup label="Número do Professor" value="TP-2026-90" onChange={() => {}} />
                <InputGroup label="Departamento" value="Pedagógico / Ciências" onChange={() => {}} />
                <InputGroup label="Formação Académica" value="Licenciatura em Ciências Computacionais" onChange={() => {}} />
                <div className="grid grid-cols-2 gap-4">
                  <InputGroup label="Tipo de Contrato" value="Efetivo" onChange={() => {}} />
                  <InputGroup label="Estado" value="Ativo" onChange={() => {}} />
                </div>
                <InputGroup label="E-mail de Login" value={teacherData.email} onChange={(v: string) => setTeacherData({ ...teacherData, email: v })} />
              </div>
            </div>

            <div className="flex gap-2 justify-end border-t pt-4">
              <button onClick={() => alert('Dados cadastrais salvos com sucesso!')} className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-black uppercase">
                Salvar Cadastro
              </button>
              <button onClick={() => alert('Modo edição habilitado.')} className="px-6 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl text-xs font-black uppercase">
                Editar
              </button>
              <button onClick={() => alert('Operação de remoção requer nível Administrativo.')} className="px-6 py-3 bg-red-50 hover:bg-red-100 text-red-600 rounded-xl text-xs font-black uppercase">
                Remover
              </button>
            </div>
          </div>
        )}

        {/* ==================== 3. DISTRIBUIÇÃO DE DISCIPLINAS ==================== */}
        {activeTab === 'disciplinas' && (
          <div className="bg-white p-6 md:p-8 rounded-[2.5rem] border border-gray-100 shadow-sm space-y-6">
            <div className="mb-4">
              <h3 className="text-sm font-black text-gray-900 uppercase">Distribuição Académica e Horários</h3>
              <p className="text-[10px] text-gray-400 font-bold uppercase">Grade horária e cursos atribuídos a este professor</p>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
              {assignedClasses.map((assignment, i) => (
                <div key={i} className="p-6 bg-gray-50 rounded-[2rem] border border-gray-100 space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="bg-indigo-50 text-indigo-700 px-3 py-0.5 rounded-full text-[9px] font-black uppercase">{assignment.level}</span>
                    <span className="text-[10px] text-gray-400 font-bold">2026/2027</span>
                  </div>
                  <h4 className="text-base font-black text-gray-900">{assignment.grade}</h4>
                  <div className="space-y-2 border-t pt-3">
                    <p className="text-[9px] font-black uppercase text-gray-400">Disciplinas Ministradas:</p>
                    <div className="flex flex-wrap gap-1">
                      {assignment.subjects.map((sub, idx) => (
                        <span key={idx} className="bg-white px-2.5 py-1 rounded-lg text-[9px] font-bold text-gray-700 border border-gray-100 shadow-sm">
                          📚 {sub}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="bg-white p-3.5 rounded-xl border border-gray-100 text-[10px] font-semibold text-gray-500 space-y-1">
                    <div className="flex justify-between"><span>Sala:</span><strong className="text-gray-900">Sala 04</strong></div>
                    <div className="flex justify-between"><span>Turno:</span><strong className="text-gray-900">Manhã</strong></div>
                    <div className="flex justify-between"><span>Horário:</span><strong className="text-indigo-600 font-bold">Seg & Ter • 08h-10h</strong></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ==================== 4. GESTÃO DE TURMAS ==================== */}
        {activeTab === 'turmas' && (
          <div className="bg-white p-6 rounded-[2.5rem] border border-gray-100 shadow-sm space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-sm font-black text-gray-900 uppercase">Gestão da Turma Selecionada</h3>
                <p className="text-[10px] text-gray-400 font-bold uppercase">{selectedClassId} • Alunos Matriculados</p>
              </div>
              <span className="bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full text-xs font-black">{activeClassStudents.length} Alunos</span>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
              {activeClassStudents.map(student => (
                <div key={student.id} className="p-5 bg-gray-50 rounded-2xl border border-gray-100 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-indigo-100 text-indigo-700 rounded-xl flex items-center justify-center font-black">
                      {student.name.charAt(0)}
                    </div>
                    <div>
                      <h4 className="text-xs font-black text-gray-900">{student.name}</h4>
                      <p className="text-[10px] font-mono text-gray-400">{student.cardId}</p>
                    </div>
                  </div>
                  <span className="bg-green-50 text-green-700 px-2.5 py-1 rounded-lg text-[9px] font-black uppercase">Ativo</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ==================== 5. PUBLICAÇÃO DE CONTEÚDO ==================== */}
        {activeTab === 'conteudo' && (
          <div className="grid lg:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-[2.5rem] border border-gray-100 shadow-sm h-fit">
              <h3 className="text-sm font-black text-gray-900 uppercase mb-4">Publicar Novo Conteúdo</h3>
              <form onSubmit={handleAddLesson} className="space-y-4">
                <InputGroup label="Título do Conteúdo" value={newLesson.title} onChange={(v: string) => setNewLesson({ ...newLesson, title: v })} placeholder="Ex: Manual de Programação Básica" />
                
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase text-gray-400 tracking-wider">Tipo de Conteúdo</label>
                  <select 
                    value={newLesson.type}
                    onChange={e => setNewLesson({ ...newLesson, type: e.target.value })}
                    className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl text-xs font-bold text-gray-700"
                  >
                    <option value="pdf">Ficheiro PDF</option>
                    <option value="word">Documento Word</option>
                    <option value="powerpoint">Slides PowerPoint</option>
                    <option value="video">Aula em Vídeo (URL)</option>
                    <option value="image">Gráficos & Imagens</option>
                    <option value="link">Link Útil</option>
                  </select>
                </div>

                <InputGroup label="URL / Link de Apoio" value={newLesson.link} onChange={(v: string) => setNewLesson({ ...newLesson, link: v })} placeholder="https://..." />
                
                <div className="space-y-1 text-left">
                  <label className="text-[10px] font-black uppercase text-gray-400 tracking-wider">Anexar Orientações / Sumário</label>
                  <textarea 
                    value={newLesson.notes} 
                    onChange={e => setNewLesson({ ...newLesson, notes: e.target.value })}
                    placeholder="Descrição para os alunos..."
                    className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none text-xs font-semibold text-gray-700 h-24"
                  />
                </div>

                <button className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-black rounded-2xl text-xs uppercase tracking-widest transition">
                  Publicar Material
                </button>
              </form>
            </div>

            <div className="lg:col-span-2 bg-white p-6 rounded-[2.5rem] border border-gray-100 shadow-sm space-y-4">
              <h3 className="text-sm font-black text-gray-900 uppercase">Biblioteca de Conteúdos da Disciplina</h3>
              <div className="space-y-3 max-h-[450px] overflow-y-auto pr-2 custom-scrollbar">
                {lessons.filter(l => l.subjectName === selectedSubject).map((les, idx) => (
                  <div key={idx} className="p-4 bg-gray-50 rounded-2xl border border-gray-100 flex justify-between items-start">
                    <div className="space-y-1">
                      <span className="bg-indigo-50 text-indigo-700 px-2.5 py-0.5 rounded-full text-[8px] font-black uppercase">{les.type}</span>
                      <h4 className="text-xs font-black text-gray-900">{les.title}</h4>
                      <p className="text-[10px] text-gray-400 font-semibold">{les.content || 'Sem anotações'}</p>
                    </div>
                    <button 
                      onClick={() => syncLessons(lessons.filter(l => l.id !== les.id))}
                      className="p-1.5 text-red-500 hover:bg-red-50 rounded-xl"
                    >
                      <Trash className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ==================== 6. GESTÃO DE TAREFAS ==================== */}
        {activeTab === 'tarefas' && (
          <div className="grid lg:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-[2.5rem] border border-gray-100 shadow-sm h-fit">
              <h3 className="text-sm font-black text-gray-900 uppercase mb-4">Criar Nova Tarefa</h3>
              <form onSubmit={handleAddTask} className="space-y-4">
                <InputGroup label="Título do Trabalho" value={newTask.title} onChange={(v: string) => setNewTask({ ...newTask, title: v })} placeholder="Ex: Exercícios Lógica I" />
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase text-gray-400 tracking-wider">Tipo</label>
                    <select 
                      value={newTask.type}
                      onChange={e => setNewTask({ ...newTask, type: e.target.value })}
                      className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl text-xs font-bold text-gray-700"
                    >
                      <option value="Trabalho">Trabalho</option>
                      <option value="Exercício">Exercício</option>
                      <option value="Pesquisa">Pesquisa</option>
                      <option value="Projeto">Projeto</option>
                    </select>
                  </div>
                  <InputGroup label="Pontuação Máxima" type="number" value={newTask.points} onChange={(v: number) => setNewTask({ ...newTask, points: v })} />
                </div>

                <InputGroup label="Data de Entrega" type="date" value={newTask.dueDate} onChange={(v: string) => setNewTask({ ...newTask, dueDate: v })} />
                
                <div className="space-y-1 text-left">
                  <label className="text-[10px] font-black uppercase text-gray-400 tracking-wider">Instruções</label>
                  <textarea 
                    value={newTask.desc} 
                    onChange={e => setNewTask({ ...newTask, desc: e.target.value })}
                    placeholder="Descrição do trabalho..."
                    className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none text-xs font-semibold text-gray-700 h-24"
                  />
                </div>

                <button className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-black rounded-2xl text-xs uppercase tracking-widest transition">
                  Publicar Tarefa
                </button>
              </form>
            </div>

            <div className="lg:col-span-2 bg-white p-6 rounded-[2.5rem] border border-gray-100 shadow-sm space-y-4">
              <h3 className="text-sm font-black text-gray-900 uppercase">Histórico de Tarefas Atribuídas</h3>
              <div className="space-y-3">
                {tasks.filter(t => t.classId === selectedClassId && t.subjectName === selectedSubject).map((t, idx) => (
                  <div key={idx} className="p-4 bg-gray-50 rounded-2xl border border-gray-100 flex justify-between items-center">
                    <div>
                      <span className="bg-amber-50 text-amber-700 px-2.5 py-0.5 rounded-full text-[8px] font-black uppercase">{t.type}</span>
                      <h4 className="text-xs font-black text-gray-900 mt-1">{t.title}</h4>
                      <p className="text-[10px] text-gray-400 font-bold mt-1">Prazo: {t.dueDate} • Pontos: {t.points}</p>
                    </div>
                    <button onClick={() => syncTasks(tasks.filter(tk => tk.id !== t.id))} className="text-red-500 hover:bg-red-50 p-1.5 rounded-xl">
                      <Trash className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ==================== 7. SISTEMA DE AVALIAÇÕES ==================== */}
        {activeTab === 'avaliacoes' && (
          <div className="grid lg:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-[2.5rem] border border-gray-100 shadow-sm h-fit">
              <h3 className="text-sm font-black text-gray-900 uppercase mb-4">Configurar Avaliação</h3>
              <form onSubmit={handleAddEvaluation} className="space-y-4">
                <InputGroup label="Título da Prova" value={newEval.title} onChange={(v: string) => setNewEval({ ...newEval, title: v })} placeholder="Ex: Prova Escrita Trimestral" />
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase text-gray-400 tracking-wider">Tipo</label>
                    <select 
                      value={newEval.type}
                      onChange={e => setNewEval({ ...newEval, type: e.target.value })}
                      className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl text-xs font-bold text-gray-700"
                    >
                      <option value="Teste">Teste</option>
                      <option value="Avaliação">Avaliação</option>
                      <option value="Trabalho">Trabalho</option>
                      <option value="Prova">Prova</option>
                      <option value="Exame">Exame</option>
                    </select>
                  </div>
                  <InputGroup label="Cotação" type="number" value={newEval.points} onChange={(v: number) => setNewEval({ ...newEval, points: v })} />
                </div>

                <InputGroup label="Data da Avaliação" type="date" value={newEval.date} onChange={(v: string) => setNewEval({ ...newEval, date: v })} />

                <button className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-black rounded-2xl text-xs uppercase tracking-widest transition">
                  Agendar Prova
                </button>
              </form>
            </div>

            <div className="lg:col-span-2 bg-white p-6 rounded-[2.5rem] border border-gray-100 shadow-sm space-y-4">
              <h3 className="text-sm font-black text-gray-900 uppercase">Calendário de Avaliações e Provas</h3>
              <div className="space-y-3">
                {evaluations.filter(e => e.classId === selectedClassId && e.subjectName === selectedSubject).map((e, idx) => (
                  <div key={idx} className="p-4 bg-gray-50 rounded-2xl border border-gray-100 flex justify-between items-center">
                    <div>
                      <span className="bg-rose-50 text-rose-700 px-2.5 py-0.5 rounded-full text-[8px] font-black uppercase">{e.type}</span>
                      <h4 className="text-xs font-black text-gray-900 mt-1">{e.title}</h4>
                      <p className="text-[10px] text-gray-400 font-bold mt-1">Data Agendada: {e.date} • Cotação: {e.points} Valores</p>
                    </div>
                    <button onClick={() => syncEvaluations(evaluations.filter(ev => ev.id !== e.id))} className="text-red-500 hover:bg-red-50 p-1.5 rounded-xl">
                      <Trash className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ==================== SCANNER DE PROVAS & AULAS ==================== */}
        {activeTab === 'scanner' && (
          <div className="space-y-6">
            <DocumentCameraScanner
              schoolId={schoolId}
              currentUser={{
                id: teacherData.id,
                name: teacherData.name,
                role: UserRole.TEACHER,
              }}
              studentsList={activeClassStudents.map(s => ({
                id: s.id,
                name: s.name,
                grade: s.grade,
              }))}
              initialCategory="atividade"
              onDocumentSaved={(doc) => {
                alert(`Documento "${doc.title}" digitalizado e enfileirado no armazenamento offline!`);
              }}
            />
          </div>
        )}

        {/* ==================== 8. LANÇAMENTO DE NOTAS ==================== */}
        {activeTab === 'notas' && (
          <div className="bg-white p-6 rounded-[2.5rem] border border-gray-100 shadow-sm space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b pb-4">
              <div>
                <h3 className="text-sm font-black text-gray-900 uppercase">Pauta Eletrónica de Lançamento de Notas</h3>
                <p className="text-[10px] text-gray-400 font-bold uppercase">{selectedClassId} • {selectedSubject}</p>
              </div>
              <div className="flex gap-2">
                {[1, 2, 3].map(t => (
                  <button 
                    key={t}
                    onClick={() => setSelectedTerm(t)}
                    className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase ${
                      selectedTerm === t ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-500'
                    }`}
                  >
                    {t}º Trimestre
                  </button>
                ))}
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="text-[9px] font-black uppercase text-gray-400 border-b">
                    <th className="pb-3">Nº / Aluno</th>
                    <th className="pb-3">Av. Contínua (AC)</th>
                    <th className="pb-3">Trabalho (TR)</th>
                    <th className="pb-3">Teste (TE)</th>
                    <th className="pb-3">Prova (PR)</th>
                    <th className="pb-3">Média</th>
                    <th className="pb-3 text-right">Situação</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50 text-xs font-bold text-gray-700">
                  {activeClassStudents.map((student, idx) => {
                    const values = gradeInputs[student.id] || { ac: '', trabalho: '', teste: '', prova: '' };
                    
                    const acVal = parseFloat(values.ac) || 0;
                    const trabVal = parseFloat(values.trabalho) || 0;
                    const testVal = parseFloat(values.teste) || 0;
                    const provVal = parseFloat(values.prova) || 0;
                    const media = ((acVal + trabVal + testVal + provVal) / 4).toFixed(1);
                    const isApproved = parseFloat(media) >= 10;

                    return (
                      <tr key={student.id} className="hover:bg-gray-50/50">
                        <td className="py-4">
                          <span className="text-[9px] font-mono text-gray-400 block">{idx + 1}</span>
                          <span className="font-black text-gray-900">{student.name}</span>
                        </td>
                        <td className="py-4">
                          <input 
                            type="number" 
                            min="0" max="20"
                            value={values.ac}
                            onChange={e => setGradeInputs({
                              ...gradeInputs,
                              [student.id]: { ...values, ac: e.target.value }
                            })}
                            className="w-16 p-2 bg-gray-50 border rounded-lg text-center"
                          />
                        </td>
                        <td className="py-4">
                          <input 
                            type="number" 
                            min="0" max="20"
                            value={values.trabalho}
                            onChange={e => setGradeInputs({
                              ...gradeInputs,
                              [student.id]: { ...values, trabalho: e.target.value }
                            })}
                            className="w-16 p-2 bg-gray-50 border rounded-lg text-center"
                          />
                        </td>
                        <td className="py-4">
                          <input 
                            type="number" 
                            min="0" max="20"
                            value={values.teste}
                            onChange={e => setGradeInputs({
                              ...gradeInputs,
                              [student.id]: { ...values, teste: e.target.value }
                            })}
                            className="w-16 p-2 bg-gray-50 border rounded-lg text-center"
                          />
                        </td>
                        <td className="py-4">
                          <input 
                            type="number" 
                            min="0" max="20"
                            value={values.prova}
                            onChange={e => setGradeInputs({
                              ...gradeInputs,
                              [student.id]: { ...values, prova: e.target.value }
                            })}
                            className="w-16 p-2 bg-gray-50 border rounded-lg text-center"
                          />
                        </td>
                        <td className="py-4 font-mono font-black text-indigo-600 text-sm">
                          {media}
                        </td>
                        <td className="py-4 text-right">
                          <span className={`px-2 py-1 rounded-md text-[9px] font-black uppercase ${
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

            <div className="flex gap-2 justify-end border-t pt-4">
              <button 
                onClick={handleSaveGrades}
                className="px-6 py-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl text-xs font-black uppercase tracking-widest shadow-lg flex items-center gap-2"
              >
                <CheckCircle className="w-4 h-4" /> Publicar e Enviar Notas
              </button>
            </div>
          </div>
        )}

        {/* ==================== 9. FREQUÊNCIA ==================== */}
        {activeTab === 'frequencia' && (
          <div className="bg-white p-6 rounded-[2.5rem] border border-gray-100 shadow-sm space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b pb-4">
              <div>
                <h3 className="text-sm font-black text-gray-900 uppercase">Frequência e Controlo de Presenças</h3>
                <p className="text-[10px] text-gray-400 font-bold uppercase">{selectedClassId} • Diário de Aula</p>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-black text-gray-400 uppercase">Data:</span>
                <input 
                  type="date"
                  value={attendanceDate}
                  onChange={e => setAttendanceDate(e.target.value)}
                  className="p-3 bg-gray-50 border rounded-xl text-xs font-bold outline-none"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="text-[9px] font-black uppercase text-gray-400 border-b">
                    <th className="pb-3">Nº / Aluno</th>
                    <th className="pb-3 text-right">Registo de Presença</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50 text-xs font-bold text-gray-700">
                  {activeClassStudents.map((student, idx) => {
                    const currentStatus = attendanceInputs[student.id] || 'Presente';
                    return (
                      <tr key={student.id} className="hover:bg-gray-50/50">
                        <td className="py-4">
                          <span className="text-[9px] font-mono text-gray-400 block">{idx + 1}</span>
                          <span className="font-black text-gray-900">{student.name}</span>
                        </td>
                        <td className="py-4 text-right">
                          <div className="inline-flex bg-gray-100 p-1 rounded-xl gap-1">
                            {['Presente', 'Ausente', 'Atrasado', 'Justificado'].map(status => (
                              <button
                                key={status}
                                onClick={() => setAttendanceInputs({
                                  ...attendanceInputs,
                                  [student.id]: status as any
                                })}
                                className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase transition-all ${
                                  currentStatus === status 
                                    ? status === 'Presente' ? 'bg-green-600 text-white shadow'
                                      : status === 'Ausente' ? 'bg-red-600 text-white shadow'
                                      : status === 'Atrasado' ? 'bg-amber-500 text-white shadow'
                                      : 'bg-indigo-600 text-white shadow'
                                    : 'text-gray-500 hover:bg-white/50'
                                }`}
                              >
                                {status}
                              </button>
                            ))}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="flex justify-end border-t pt-4">
              <button 
                onClick={handleSaveAttendance}
                className="px-6 py-4 bg-gray-900 hover:bg-black text-white rounded-2xl text-xs font-black uppercase tracking-widest shadow-lg flex items-center gap-2"
              >
                <UserCheck className="w-4 h-4" /> Gravar Frequência
              </button>
            </div>
          </div>
        )}

        {/* ==================== 10. CHAT DA DISCIPLINA ==================== */}
        {activeTab === 'chat' && (
          <div className="grid lg:grid-cols-3 gap-6 bg-white rounded-[2.5rem] border border-gray-100 shadow-sm overflow-hidden h-[550px]">
            <div className="p-6 bg-gray-50 border-r flex flex-col justify-between space-y-4">
              <div>
                <span className="bg-indigo-50 text-indigo-700 px-3 py-0.5 rounded-full text-[9px] font-black uppercase">Fórum Académico</span>
                <h3 className="text-base font-black text-gray-900 uppercase tracking-tight mt-1">Chat de {selectedSubject}</h3>
                <p className="text-[10px] text-gray-400 font-bold uppercase mt-1">Grupo de debate entre professor e alunos</p>
              </div>

              <div className="space-y-3">
                <a 
                  href="https://chat.whatsapp.com/demo" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl font-black text-xs uppercase tracking-wider text-center block shadow-md"
                >
                  💬 WhatsApp da Disciplina
                </a>
                <button 
                  onClick={() => alert('Mural de avisos fixado para os alunos!')}
                  className="w-full py-3.5 bg-indigo-50 text-indigo-700 border border-indigo-100 rounded-2xl font-black text-xs uppercase tracking-wider"
                >
                  📌 Publicar Aviso no Mural
                </button>
              </div>
            </div>

            <div className="lg:col-span-2 flex flex-col h-full">
              <div className="p-4 bg-gray-50 border-b font-black text-xs uppercase text-gray-700 tracking-wider">
                Turma: {selectedClassId} • Grupo Ativo
              </div>
              <div className="flex-1 p-6 space-y-4 overflow-y-auto custom-scrollbar">
                {chatMessages.filter(m => m.classId === selectedClassId && m.subjectName === selectedSubject).map((m, idx) => (
                  <div key={idx} className={`flex ${m.senderRole === 'TEACHER' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-xs p-4 rounded-3xl text-xs font-semibold ${
                      m.senderRole === 'TEACHER' 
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
                  placeholder="Escreva a sua mensagem académica..."
                  value={chatInput}
                  onChange={e => setChatInput(e.target.value)}
                  onKeyPress={e => e.key === 'Enter' && handleSendChatMessage()}
                  className="flex-1 bg-gray-50 border rounded-2xl px-4 py-3 outline-none text-xs font-bold text-gray-700"
                />
                <button 
                  onClick={handleSendChatMessage}
                  className="px-5 bg-indigo-600 text-white rounded-2xl text-xs font-black uppercase"
                >
                  Enviar
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ==================== 11. RELATÓRIOS ==================== */}
        {activeTab === 'relatorios' && (
          <div className="bg-white p-6 md:p-8 rounded-[2.5rem] border border-gray-100 shadow-sm space-y-6">
            <div className="mb-4">
              <h3 className="text-sm font-black text-gray-900 uppercase">Centro de Emissão de Relatórios</h3>
              <p className="text-[10px] text-gray-400 font-bold uppercase">Exportação de dados escolares e de assiduidade</p>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="p-6 bg-gray-50 rounded-[2rem] border border-gray-100 flex flex-col justify-between space-y-4">
                <div>
                  <h4 className="text-sm font-black text-gray-900 uppercase">Relatório de Notas e Rendimento</h4>
                  <p className="text-[10px] text-gray-400 font-bold uppercase mt-1">Pauta geral completa do trimestre</p>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => window.print()} className="px-4 py-2 bg-gray-900 text-white rounded-xl text-[9px] font-black uppercase">
                    🖨️ Imprimir PDF
                  </button>
                  <button onClick={() => handleExportCSV('notas')} className="px-4 py-2 bg-indigo-50 text-indigo-700 border border-indigo-100 rounded-xl text-[9px] font-black uppercase">
                    📊 Exportar Excel (CSV)
                  </button>
                </div>
              </div>

              <div className="p-6 bg-gray-50 rounded-[2rem] border border-gray-100 flex flex-col justify-between space-y-4">
                <div>
                  <h4 className="text-sm font-black text-gray-900 uppercase">Relatório de Assiduidade</h4>
                  <p className="text-[10px] text-gray-400 font-bold uppercase mt-1">Presenças dos alunos na data selecionada</p>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => window.print()} className="px-4 py-2 bg-gray-900 text-white rounded-xl text-[9px] font-black uppercase">
                    🖨️ Imprimir PDF
                  </button>
                  <button onClick={() => handleExportCSV('presenca')} className="px-4 py-2 bg-indigo-50 text-indigo-700 border border-indigo-100 rounded-xl text-[9px] font-black uppercase">
                    📊 Exportar Excel (CSV)
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ==================== 12. CONFIGURAÇÕES ==================== */}
        {activeTab === 'configuracoes' && (
          <div className="bg-white p-6 md:p-8 rounded-[2.5rem] border border-gray-100 shadow-sm max-w-xl mx-auto space-y-6 text-left">
            <h3 className="text-sm font-black text-gray-900 uppercase border-b pb-2">Configurações do Perfil</h3>
            
            <div className="space-y-4">
              <div className="flex items-center gap-4 bg-gray-50 p-4 rounded-2xl">
                <div className="w-16 h-16 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center font-black text-xl">
                  {teacherData.name.charAt(0)}
                </div>
                <div>
                  <h4 className="text-xs font-black text-gray-900">Fotografia de Perfil</h4>
                  <p className="text-[9px] text-gray-400 font-bold uppercase mt-0.5">JPG ou PNG, Máx 2MB</p>
                  <button onClick={() => alert('Selecione uma imagem de perfil.')} className="mt-2 text-[9px] font-black uppercase text-indigo-600">Atualizar Foto 📷</button>
                </div>
              </div>

              <InputGroup label="Alterar Palavra-Passe" type="password" value="********" onChange={() => {}} />

              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase text-gray-400 tracking-wider">Idioma do Portal</label>
                <select
                  value={getAppLanguage()}
                  onChange={(e) => updateGlobalLang(e.target.value as SupportedLanguage)}
                  className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl text-xs font-bold text-gray-700"
                >
                  <option value="PT">Português (AO / PT)</option>
                  <option value="EN">English (US / UK)</option>
                  <option value="FR">Français (FR)</option>
                </select>
              </div>
            </div>

            <button onClick={() => alert('Configurações atualizadas!')} className="w-full py-4 bg-gray-900 hover:bg-black text-white font-black rounded-2xl text-xs uppercase tracking-widest transition shadow-md">
              Salvar Configurações
            </button>
          </div>
        )}

        {/* ==================== ATENDIMENTO ENCARREGADOS ==================== */}
        {activeTab === 'chat_encarregados' && (
          <div className="grid lg:grid-cols-3 gap-6 bg-white rounded-[2.5rem] border border-gray-100 shadow-sm overflow-hidden h-[600px] text-left animate-fade-in">
            {/* List of active class students/guardians */}
            <div className="p-6 bg-gray-50 border-r flex flex-col h-full overflow-hidden">
              <div className="pb-4 border-b">
                <span className="bg-indigo-50 text-indigo-700 px-3 py-0.5 rounded-full text-[9px] font-black uppercase">Acompanhamento Pedagógico</span>
                <h3 className="text-base font-black text-gray-900 uppercase tracking-tight mt-1">Encarregados de Educação</h3>
                <p className="text-[10px] text-gray-400 font-bold uppercase mt-1">Turma: {selectedClassId}</p>
              </div>

              <div className="flex-1 overflow-y-auto mt-4 space-y-2 pr-1 custom-scrollbar">
                {activeClassStudents.map(student => {
                  const isSelected = selectedStudentForChat?.id === student.id;
                  const lastMsg = guardianMessages
                    .filter(m => (m.fromId === `parent-${student.id}` && m.toId === `${student.id}_professor`) || (m.fromId === `${student.id}_professor` && m.toId === `parent-${student.id}`))
                    .slice(-1)[0];

                  return (
                    <button
                      key={student.id}
                      onClick={() => setSelectedStudentForChat(student)}
                      className={`w-full text-left p-4 rounded-2xl transition-all border ${
                        isSelected 
                          ? 'bg-indigo-600 border-indigo-600 text-white shadow-md shadow-indigo-600/10' 
                          : 'bg-white border-gray-100 text-gray-700 hover:border-gray-200'
                      }`}
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="font-black text-xs">{student.name}</h4>
                          <p className={`text-[9px] font-bold ${isSelected ? 'text-indigo-200' : 'text-gray-400'} uppercase mt-0.5`}>
                            Enc: {student.motherName || student.fatherName || 'Encarregado'} • {student.parentPhone}
                          </p>
                        </div>
                      </div>
                      {lastMsg && (
                        <p className={`text-[10px] truncate mt-2 ${isSelected ? 'text-indigo-100' : 'text-gray-500'} font-medium`}>
                          {lastMsg.senderName.includes('Prof') ? 'Tu: ' : ''}{lastMsg.content}
                        </p>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Chat Conversation Pane */}
            <div className="lg:col-span-2 flex flex-col h-full bg-white justify-between">
              {selectedStudentForChat ? (
                <>
                  {/* Chat header */}
                  <div className="p-4 bg-gray-50 border-b font-black text-xs uppercase text-gray-700 tracking-wider flex justify-between items-center">
                    <span>Atendimento Directo: {selectedStudentForChat.name}</span>
                    <span className="text-[9px] text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full font-black">
                      Encarregado: {selectedStudentForChat.motherName || selectedStudentForChat.fatherName || 'Activo'}
                    </span>
                  </div>

                  {/* Messages timeline */}
                  <div className="flex-1 p-6 space-y-4 overflow-y-auto custom-scrollbar bg-gray-50/30">
                    {guardianMessages
                      .filter(m => 
                        (m.fromId === `parent-${selectedStudentForChat.id}` && m.toId === `${selectedStudentForChat.id}_professor`) ||
                        (m.fromId === `${selectedStudentForChat.id}_professor` && m.toId === `parent-${selectedStudentForChat.id}`)
                      )
                      .map((m, idx) => {
                        const isSentByMe = m.senderRole === 'TEACHER';
                        return (
                          <div key={idx} className={`flex ${isSentByMe ? 'justify-end' : 'justify-start'}`}>
                            <div className={`max-w-xs p-4 rounded-3xl text-xs font-semibold ${
                              isSentByMe 
                                ? 'bg-indigo-600 text-white rounded-tr-none' 
                                : 'bg-white text-gray-700 rounded-tl-none border border-gray-100 shadow-sm'
                            }`}>
                              <p className="text-[8px] font-black uppercase opacity-60 mb-1">{m.senderName}</p>
                              <p className="leading-relaxed whitespace-pre-wrap">{m.content}</p>
                              <span className="text-[8px] text-gray-400 block text-right mt-1.5 font-mono">
                                {new Date(m.date || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    
                    {guardianMessages.filter(m => 
                      (m.fromId === `parent-${selectedStudentForChat.id}` && m.toId === `${selectedStudentForChat.id}_professor`) ||
                      (m.fromId === `${selectedStudentForChat.id}_professor` && m.toId === `parent-${selectedStudentForChat.id}`)
                    ).length === 0 && (
                      <div className="h-full flex flex-col items-center justify-center text-center p-6 text-gray-400">
                        <p className="text-sm font-black uppercase">Sem mensagens anteriores</p>
                        <p className="text-xs mt-1">Inicie a conversa enviando uma mensagem pedagógica para o Encarregado.</p>
                      </div>
                    )}
                  </div>

                  {/* Message Input Box */}
                  <div className="p-4 border-t bg-white flex gap-2">
                    <input 
                      type="text"
                      placeholder={`Escreva a sua mensagem para o Encarregado de ${selectedStudentForChat.name}...`}
                      value={guardianChatInput}
                      onChange={e => setGuardianChatInput(e.target.value)}
                      onKeyPress={e => e.key === 'Enter' && handleSendGuardianMessage()}
                      className="flex-1 bg-gray-50 border rounded-2xl px-4 py-3 outline-none text-xs font-bold text-gray-700"
                    />
                    <button 
                      onClick={handleSendGuardianMessage}
                      className="px-5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl text-xs font-black uppercase tracking-wider transition-all"
                    >
                      Enviar
                    </button>
                  </div>
                </>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-center p-8 text-gray-400">
                  <Mail className="w-12 h-12 text-gray-300 mb-3 animate-pulse" />
                  <h4 className="text-sm font-black uppercase">Selecione um Encarregado</h4>
                  <p className="text-xs mt-1">Escolha um aluno na barra lateral para abrir o canal de comunicação direto com o Encarregado de Educação.</p>
                </div>
              )}
            </div>
          </div>
        )}

      </div>

    </div>
  );
};

export default TeacherDashboard;
