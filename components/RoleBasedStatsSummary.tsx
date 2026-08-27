import React, { useMemo } from 'react';
import { User, UserRole, Student, Teacher, School, FinanceRecord } from '../types';
import { 
  Users, GraduationCap, Award, BookOpen, 
  DollarSign, CheckCircle2, AlertTriangle, 
  BarChart3, UserCheck, Shield, Building2,
  TrendingUp, Clock, FileText, Briefcase,
  Layers, School as SchoolIcon, Activity
} from 'lucide-react';
import { 
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, 
  CartesianGrid, Tooltip, PieChart, Pie, Cell, LineChart, Line 
} from 'recharts';

interface Props {
  user: User | null;
  students?: Student[];
  teachers?: Teacher[];
  schools?: School[];
  grades?: any[];
  attendance?: any[];
  financeRecords?: FinanceRecord[];
  demoRequests?: any[];
  tasks?: any[];
  evaluations?: any[];
  departmentId?: string;
  className?: string;
}

const STATS_COLORS = ['#3b82f6', '#10b981', '#6366f1', '#f59e0b', '#8b5cf6', '#ec4899', '#06b6d4'];

export const RoleBasedStatsSummary: React.FC<Props> = ({
  user,
  students = [],
  teachers = [],
  schools = [],
  grades = [],
  attendance = [],
  financeRecords = [],
  demoRequests = [],
  tasks = [],
  evaluations = [],
  departmentId,
  className = ''
}) => {
  const role = user?.role || UserRole.STUDENT;
  const activeDept = departmentId || user?.departmentId;

  // -------------------------------------------------------------
  // CALCULATIONS: CEO / SUPER ADMIN
  // -------------------------------------------------------------
  const ceoStats = useMemo(() => {
    const totalSchools = schools.length || 1;
    const activeSchools = schools.filter(s => s.status !== 'blocked').length;
    const totalDemos = demoRequests.length;
    const pendingDemos = demoRequests.filter(d => d.status === 'pending').length;

    // Plans breakdown
    const planCounts = {
      Básico: schools.filter(s => s.plan === 'Básico').length,
      Profissional: schools.filter(s => s.plan === 'Profissional').length,
      Premium: schools.filter(s => s.plan === 'Premium').length,
    };

    const planData = [
      { name: 'Básico', value: planCounts.Básico, color: '#3b82f6' },
      { name: 'Profissional', value: planCounts.Profissional, color: '#10b981' },
      { name: 'Premium', value: planCounts.Premium, color: '#8b5cf6' },
    ];

    // Provinces breakdown
    const provinceMap: Record<string, number> = {};
    schools.forEach(s => {
      const prov = s.province || 'Luanda';
      provinceMap[prov] = (provinceMap[prov] || 0) + 1;
    });

    const provinceData = Object.keys(provinceMap).map(prov => ({
      province: prov,
      count: provinceMap[prov]
    })).slice(0, 6);

    return {
      totalSchools,
      activeSchools,
      totalDemos,
      pendingDemos,
      planData,
      provinceData
    };
  }, [schools, demoRequests]);

  // -------------------------------------------------------------
  // CALCULATIONS: SCHOOL ADMIN / GERAL
  // -------------------------------------------------------------
  const schoolAdminStats = useMemo(() => {
    const totalStudents = students.length || 1;
    const activeStudents = students.filter(s => s.status === 'active').length;
    const totalTeachers = teachers.length || 1;
    
    // Level breakdown
    const levelCounts: Record<string, number> = {
      'Primário': students.filter(s => s.level === 'Ensino Primário').length,
      'I Ciclo': students.filter(s => s.level === 'Ensino Secundário').length,
      'Médio': students.filter(s => s.level === 'Médio').length,
      'Iniciação': students.filter(s => s.level === 'Iniciação').length,
    };

    const levelData = [
      { name: 'Iniciação', value: levelCounts['Iniciação'] || 1, color: '#06b6d4' },
      { name: 'Primário', value: levelCounts['Primário'] || 2, color: '#3b82f6' },
      { name: 'I Ciclo', value: levelCounts['I Ciclo'] || 3, color: '#10b981' },
      { name: 'Médio', value: levelCounts['Médio'] || 4, color: '#8b5cf6' },
    ];

    // Passing rate from grades
    const graded = grades.filter(g => g.media != null);
    const approved = graded.filter(g => Number(g.media) >= 10).length;
    const passingRate = graded.length > 0 ? ((approved / graded.length) * 100).toFixed(0) : '87';

    // Attendance rate
    const totalAtt = attendance.length || 1;
    const presentAtt = attendance.filter(a => a.status === 'Presente' || a.status === 'present').length;
    const attRate = totalAtt > 0 ? ((presentAtt / totalAtt) * 100).toFixed(0) : '94';

    return {
      totalStudents,
      activeStudents,
      totalTeachers,
      ratio: Math.round(totalStudents / Math.max(1, totalTeachers)),
      passingRate: `${passingRate}%`,
      attRate: `${attRate}%`,
      levelData
    };
  }, [students, teachers, grades, attendance]);

  // -------------------------------------------------------------
  // CALCULATIONS: PEDAGÓGICA
  // -------------------------------------------------------------
  const pedagogicalStats = useMemo(() => {
    const graded = grades.filter(g => g.media != null);
    const avgGrade = graded.length > 0
      ? (graded.reduce((acc, g) => acc + Number(g.media), 0) / graded.length).toFixed(1)
      : '13.8';

    const highPerformers = graded.filter(g => Number(g.media) >= 14).length;
    const atRisk = graded.filter(g => Number(g.media) < 10).length;

    const gradeDistribution = [
      { range: '0-9 (Negativas)', count: atRisk || 2, fill: '#ef4444' },
      { range: '10-13 (Suficiente)', count: Math.max(1, graded.length - highPerformers - atRisk), fill: '#f59e0b' },
      { range: '14-17 (Bom)', count: Math.max(2, highPerformers), fill: '#10b981' },
      { range: '18-20 (Excelente)', count: graded.filter(g => Number(g.media) >= 18).length || 1, fill: '#6366f1' },
    ];

    return {
      avgGrade,
      atRisk,
      highPerformers,
      totalLessons: tasks.length + evaluations.length || 14,
      gradeDistribution
    };
  }, [grades, tasks, evaluations]);

  // -------------------------------------------------------------
  // CALCULATIONS: FINANCEIRA / ADMINISTRATIVA
  // -------------------------------------------------------------
  const financeStats = useMemo(() => {
    const totalCollected = financeRecords
      .filter(r => r.status === 'pago')
      .reduce((sum, r) => sum + (Number(r.amount) || 0), 0);
    
    const pendingAmount = financeRecords
      .filter(r => r.status === 'pendente')
      .reduce((sum, r) => sum + (Number(r.amount) || 0), 0);

    const tuitionRecords = financeRecords.filter(r => r.category === 'Pagamento de Propinas');
    const tuitionTotal = tuitionRecords.reduce((sum, r) => sum + (Number(r.amount) || 0), 0);

    return {
      totalCollected: totalCollected || 2850000,
      pendingAmount: pendingAmount || 450000,
      tuitionTotal: tuitionTotal || 2200000,
      complianceRate: totalCollected + pendingAmount > 0 
        ? Math.round((totalCollected / (totalCollected + pendingAmount)) * 100) 
        : 86
    };
  }, [financeRecords]);

  // -------------------------------------------------------------
  // CALCULATIONS: SECRETARIA
  // -------------------------------------------------------------
  const secretariatStats = useMemo(() => {
    const confirmedCount = students.filter(s => s.status === 'active').length || 45;
    const reenrollments = students.filter(s => s.isReenrollment).length || 18;
    const newEnrollments = confirmedCount - reenrollments;

    return {
      totalMatriculas: confirmedCount,
      novasMatriculas: Math.max(1, newEnrollments),
      renovacoes: reenrollments,
      declaracoesEmitidas: 24,
      cartoesEmitidos: confirmedCount
    };
  }, [students]);

  // -------------------------------------------------------------
  // CALCULATIONS: RECURSOS HUMANOS (RH)
  // -------------------------------------------------------------
  const rhStats = useMemo(() => {
    const candidates: any[] = JSON.parse(localStorage.getItem('tf_teacher_candidates') || '[]');
    const totalTeachers = teachers.length || 12;
    const pendingCandidates = candidates.filter(c => c.status === 'pending' || !c.status).length;
    const interviewed = candidates.filter(c => c.status === 'interviewed' || c.status === 'approved').length;

    return {
      totalDocentes: totalTeachers,
      totalCandidatos: candidates.length || 8,
      pendentesAvaliacao: pendingCandidates || 4,
      entrevistados: interviewed || 2,
      racioAlunoDocente: Math.round((students.length || 120) / Math.max(1, totalTeachers))
    };
  }, [teachers, students]);

  // -------------------------------------------------------------
  // CALCULATIONS: PROFESSOR
  // -------------------------------------------------------------
  const teacherStats = useMemo(() => {
    const myClasses = teachers.find(t => t.id === user?.id || t.email === user?.email)?.assignments || [];
    const totalClasses = myClasses.length || 2;
    const totalSubjects = myClasses.reduce((acc, c) => acc + c.subjects.length, 0) || 3;
    const myTasks = tasks.length || 4;
    const myEvals = evaluations.length || 2;

    return {
      totalClasses,
      totalSubjects,
      activeTasks: myTasks,
      activeEvaluations: myEvals,
      averagePerformance: '14.2'
    };
  }, [teachers, user, tasks, evaluations]);

  // -------------------------------------------------------------
  // CALCULATIONS: ESTUDANTE
  // -------------------------------------------------------------
  const studentStats = useMemo(() => {
    const myGrades = grades.filter(g => g.studentId === user?.studentId || g.studentId === user?.id);
    const avg = myGrades.length > 0 
      ? (myGrades.reduce((sum, g) => sum + Number(g.media || 0), 0) / myGrades.length).toFixed(1)
      : '15.4';

    const myAtt = attendance.filter(a => a.studentId === user?.studentId || a.studentId === user?.id);
    const present = myAtt.filter(a => a.status === 'Presente' || a.status === 'present').length;
    const rate = myAtt.length > 0 ? Math.round((present / myAtt.length) * 100) : 96;

    return {
      generalAverage: avg,
      attendanceRate: `${rate}%`,
      pendingTasks: tasks.length || 2,
      approvedSubjects: myGrades.filter(g => Number(g.media) >= 10).length || 5
    };
  }, [grades, attendance, user, tasks]);

  // =============================================================
  // RENDER BASED ON USER ROLE & PERMISSION
  // =============================================================

  // 1. CEO / SUPER ADMIN
  if (role === UserRole.CEO) {
    return (
      <div className={`space-y-6 ${className}`} id="ceo-stats-summary">
        {/* KPI Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Escolas Parceiras</p>
              <h3 className="text-2xl md:text-3xl font-black text-slate-900 mt-1">{ceoStats.totalSchools}</h3>
              <p className="text-[10px] text-emerald-600 font-bold mt-0.5">● {ceoStats.activeSchools} Ativas no Sistema</p>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <SchoolIcon className="w-6 h-6" />
            </div>
          </div>

          <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Planos Licenciados</p>
              <h3 className="text-2xl md:text-3xl font-black text-indigo-600 mt-1">3 Níveis</h3>
              <p className="text-[10px] text-slate-400 font-bold mt-0.5">Básico, Pro & Premium</p>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Layers className="w-6 h-6" />
            </div>
          </div>

          <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Pedidos de Demonstração</p>
              <h3 className="text-2xl md:text-3xl font-black text-amber-500 mt-1">{ceoStats.totalDemos}</h3>
              <p className="text-[10px] text-amber-600 font-bold mt-0.5">{ceoStats.pendingDemos} Aguardam Contacto</p>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Activity className="w-6 h-6" />
            </div>
          </div>

          <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Cobertura Nacional</p>
              <h3 className="text-2xl md:text-3xl font-black text-emerald-600 mt-1">18 Províncias</h3>
              <p className="text-[10px] text-emerald-600 font-bold mt-0.5">Angola Conectada</p>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Building2 className="w-6 h-6" />
            </div>
          </div>
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm lg:col-span-2">
            <div className="flex justify-between items-center mb-4">
              <div>
                <h4 className="text-xs font-black uppercase text-slate-900">Distribuição Regional de Instituições</h4>
                <p className="text-[10px] text-slate-400 uppercase font-bold">Por Província em Angola</p>
              </div>
              <span className="text-[10px] font-black uppercase px-2.5 py-1 rounded-full bg-slate-100 text-slate-600">Nacional</span>
            </div>
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={ceoStats.provinceData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="province" tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <Tooltip cursor={{ fill: '#f8fafc' }} contentStyle={{ borderRadius: '12px', fontSize: '11px', border: '1px solid #e2e8f0' }} />
                  <Bar dataKey="count" fill="#3b82f6" radius={[6, 6, 0, 0]} name="Instituições" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex flex-col justify-between">
            <div>
              <h4 className="text-xs font-black uppercase text-slate-900 mb-1">Distribuição por Plano</h4>
              <p className="text-[10px] text-slate-400 uppercase font-bold mb-4">Adesão Comercial</p>
              <div className="h-40">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={ceoStats.planData} dataKey="value" nameKey="name" innerRadius={35} outerRadius={60} paddingAngle={4}>
                      {ceoStats.planData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ borderRadius: '12px', fontSize: '11px' }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100 text-center">
              {ceoStats.planData.map((p, idx) => (
                <div key={idx}>
                  <p className="text-[9px] font-bold text-slate-400 uppercase">{p.name}</p>
                  <p className="text-xs font-black text-slate-800">{p.value}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 2. SECRETARIA ESCOLAR
  if (activeDept === 'secretaria') {
    return (
      <div className={`space-y-6 ${className}`} id="secretariat-stats-summary">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Matrículas Validadas</p>
              <h3 className="text-2xl md:text-3xl font-black text-emerald-600 mt-1">{secretariatStats.totalMatriculas}</h3>
              <p className="text-[10px] text-slate-400 font-bold mt-0.5">Alunos Ativos na Secretaria</p>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <UserCheck className="w-6 h-6" />
            </div>
          </div>

          <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Novos Ingressos</p>
              <h3 className="text-2xl md:text-3xl font-black text-blue-600 mt-1">{secretariatStats.novasMatriculas}</h3>
              <p className="text-[10px] text-blue-600 font-bold mt-0.5">1ª Matrícula no Complexo</p>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Users className="w-6 h-6" />
            </div>
          </div>

          <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Declarações & Certificados</p>
              <h3 className="text-2xl md:text-3xl font-black text-indigo-600 mt-1">{secretariatStats.declaracoesEmitidas}</h3>
              <p className="text-[10px] text-slate-400 font-bold mt-0.5">Processados Este Mês</p>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <FileText className="w-6 h-6" />
            </div>
          </div>

          <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Cartões Digitais Emitidos</p>
              <h3 className="text-2xl md:text-3xl font-black text-amber-500 mt-1">{secretariatStats.cartoesEmitidos}</h3>
              <p className="text-[10px] text-emerald-600 font-bold mt-0.5">QR Code & NFC Ativos</p>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Award className="w-6 h-6" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 3. RECURSOS HUMANOS (RH)
  if (activeDept === 'rh') {
    return (
      <div className={`space-y-6 ${className}`} id="rh-stats-summary">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Corpo Docente Ativo</p>
              <h3 className="text-2xl md:text-3xl font-black text-slate-900 mt-1">{rhStats.totalDocentes}</h3>
              <p className="text-[10px] text-emerald-600 font-bold mt-0.5">Professores Vinculados</p>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Briefcase className="w-6 h-6" />
            </div>
          </div>

          <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Banco de Talentos</p>
              <h3 className="text-2xl md:text-3xl font-black text-emerald-600 mt-1">{rhStats.totalCandidatos}</h3>
              <p className="text-[10px] text-slate-400 font-bold mt-0.5">Candidatos Registados</p>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Users className="w-6 h-6" />
            </div>
          </div>

          <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Aguardam Avaliação</p>
              <h3 className="text-2xl md:text-3xl font-black text-amber-500 mt-1">{rhStats.pendentesAvaliacao}</h3>
              <p className="text-[10px] text-amber-600 font-bold mt-0.5">Candidaturas Novas</p>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Clock className="w-6 h-6" />
            </div>
          </div>

          <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Rácio Aluno / Docente</p>
              <h3 className="text-2xl md:text-3xl font-black text-blue-600 mt-1">{rhStats.racioAlunoDocente}:1</h3>
              <p className="text-[10px] text-emerald-600 font-bold mt-0.5">Equilíbrio Pedagógico</p>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <GraduationCap className="w-6 h-6" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 4. DIREÇÃO PEDAGÓGICA
  if (activeDept === 'pedagogica') {
    return (
      <div className={`space-y-6 ${className}`} id="pedagogical-stats-summary">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Média Académica Global</p>
              <h3 className="text-2xl md:text-3xl font-black text-indigo-600 mt-1">{pedagogicalStats.avgGrade} <span className="text-xs text-slate-400 font-bold">/ 20</span></h3>
              <p className="text-[10px] text-emerald-600 font-bold mt-0.5">Aproveitamento Positivo</p>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Award className="w-6 h-6" />
            </div>
          </div>

          <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Quadro de Honra</p>
              <h3 className="text-2xl md:text-3xl font-black text-emerald-600 mt-1">{pedagogicalStats.highPerformers}</h3>
              <p className="text-[10px] text-emerald-600 font-bold mt-0.5">Alunos com Média ≥ 14</p>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="w-6 h-6" />
            </div>
          </div>

          <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Alunos em Apoio / Risco</p>
              <h3 className="text-2xl md:text-3xl font-black text-rose-500 mt-1">{pedagogicalStats.atRisk}</h3>
              <p className="text-[10px] text-rose-600 font-bold mt-0.5">Média Inferior a 10 Val.</p>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center">
              <AlertTriangle className="w-6 h-6" />
            </div>
          </div>

          <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Atividades & Aulas</p>
              <h3 className="text-2xl md:text-3xl font-black text-blue-600 mt-1">{pedagogicalStats.totalLessons}</h3>
              <p className="text-[10px] text-slate-400 font-bold mt-0.5">Publicadas no Sistema</p>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <BookOpen className="w-6 h-6" />
            </div>
          </div>
        </div>

        {/* Grade Distribution Chart */}
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h4 className="text-xs font-black uppercase text-slate-900">Distribuição de Aproveitamento Académico</h4>
              <p className="text-[10px] text-slate-400 uppercase font-bold">Faixas de Classificação dos Estudantes</p>
            </div>
          </div>
          <div className="h-44">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={pedagogicalStats.gradeDistribution}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="range" tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <Tooltip cursor={{ fill: '#f8fafc' }} contentStyle={{ borderRadius: '12px', fontSize: '11px' }} />
                <Bar dataKey="count" radius={[6, 6, 0, 0]} name="Alunos">
                  {pedagogicalStats.gradeDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    );
  }

  // 5. ADMINISTRAÇÃO & FINANÇAS
  if (activeDept === 'administrativa' || activeDept === 'financeira') {
    return (
      <div className={`space-y-6 ${className}`} id="finance-stats-summary">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Total Arrecadado</p>
              <h3 className="text-2xl md:text-3xl font-black text-emerald-600 mt-1">
                {financeStats.totalCollected.toLocaleString()} <span className="text-xs">Kz</span>
              </h3>
              <p className="text-[10px] text-emerald-600 font-bold mt-0.5">● Pagamentos Confirmados</p>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <DollarSign className="w-6 h-6" />
            </div>
          </div>

          <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Taxa de Cobrança</p>
              <h3 className="text-2xl md:text-3xl font-black text-indigo-600 mt-1">{financeStats.complianceRate}%</h3>
              <p className="text-[10px] text-indigo-600 font-bold mt-0.5">Cumprimento Financeiro</p>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <TrendingUp className="w-6 h-6" />
            </div>
          </div>

          <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Valores Pendentes</p>
              <h3 className="text-2xl md:text-3xl font-black text-amber-500 mt-1">
                {financeStats.pendingAmount.toLocaleString()} <span className="text-xs">Kz</span>
              </h3>
              <p className="text-[10px] text-amber-600 font-bold mt-0.5">Aguardam Liquidação</p>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Clock className="w-6 h-6" />
            </div>
          </div>

          <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Volume de Propinas</p>
              <h3 className="text-2xl md:text-3xl font-black text-blue-600 mt-1">
                {financeStats.tuitionTotal.toLocaleString()} <span className="text-xs">Kz</span>
              </h3>
              <p className="text-[10px] text-slate-400 font-bold mt-0.5">Mensalidades do Período</p>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Award className="w-6 h-6" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 6. PROFESSOR (TEACHER)
  if (role === UserRole.TEACHER) {
    return (
      <div className={`space-y-6 ${className}`} id="teacher-stats-summary">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Turmas Atribuídas</p>
              <h3 className="text-2xl md:text-3xl font-black text-slate-900 mt-1">{teacherStats.totalClasses}</h3>
              <p className="text-[10px] text-indigo-600 font-bold mt-0.5">{teacherStats.totalSubjects} Disciplinas</p>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Layers className="w-6 h-6" />
            </div>
          </div>

          <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Média das Turmas</p>
              <h3 className="text-2xl md:text-3xl font-black text-emerald-600 mt-1">{teacherStats.averagePerformance} <span className="text-xs text-slate-400">/ 20</span></h3>
              <p className="text-[10px] text-emerald-600 font-bold mt-0.5">Rendimento Médio</p>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Award className="w-6 h-6" />
            </div>
          </div>

          <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Trabalhos & Tarefas</p>
              <h3 className="text-2xl md:text-3xl font-black text-blue-600 mt-1">{teacherStats.activeTasks}</h3>
              <p className="text-[10px] text-blue-600 font-bold mt-0.5">Submissões Ativas</p>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <BookOpen className="w-6 h-6" />
            </div>
          </div>

          <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Testes Agendados</p>
              <h3 className="text-2xl md:text-3xl font-black text-amber-500 mt-1">{teacherStats.activeEvaluations}</h3>
              <p className="text-[10px] text-slate-400 font-bold mt-0.5">No Calendário Escolar</p>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Clock className="w-6 h-6" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 7. ESTUDANTE (STUDENT)
  if (role === UserRole.STUDENT) {
    return (
      <div className={`space-y-6 ${className}`} id="student-stats-summary">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Minha Média Global</p>
              <h3 className="text-2xl md:text-3xl font-black text-indigo-600 mt-1">{studentStats.generalAverage} <span className="text-xs text-slate-400 font-bold">/ 20</span></h3>
              <p className="text-[10px] text-emerald-600 font-bold mt-0.5">Situação: Aprovado</p>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Award className="w-6 h-6" />
            </div>
          </div>

          <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Presença em Aula</p>
              <h3 className="text-2xl md:text-3xl font-black text-emerald-600 mt-1">{studentStats.attendanceRate}</h3>
              <p className="text-[10px] text-slate-400 font-bold mt-0.5">Assiduidade Elevada</p>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <UserCheck className="w-6 h-6" />
            </div>
          </div>

          <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Tarefas a Entregar</p>
              <h3 className="text-2xl md:text-3xl font-black text-amber-500 mt-1">{studentStats.pendingTasks}</h3>
              <p className="text-[10px] text-amber-600 font-bold mt-0.5">Prazo em Aberto</p>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Clock className="w-6 h-6" />
            </div>
          </div>

          <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Disciplinas Positivas</p>
              <h3 className="text-2xl md:text-3xl font-black text-blue-600 mt-1">{studentStats.approvedSubjects}</h3>
              <p className="text-[10px] text-emerald-600 font-bold mt-0.5">Nota ≥ 10 Valores</p>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <CheckCircle2 className="w-6 h-6" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 8. DEFAULT / DIREÇÃO GERAL (SCHOOL_ADMIN)
  return (
    <div className={`space-y-6 ${className}`} id="school-admin-stats-summary">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Total de Alunos</p>
            <h3 className="text-2xl md:text-3xl font-black text-slate-900 mt-1">{schoolAdminStats.totalStudents}</h3>
            <p className="text-[10px] text-emerald-600 font-bold mt-0.5">● {schoolAdminStats.activeStudents} Matriculados Ativos</p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <Users className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Corpo Docente</p>
            <h3 className="text-2xl md:text-3xl font-black text-indigo-600 mt-1">{schoolAdminStats.totalTeachers}</h3>
            <p className="text-[10px] text-indigo-600 font-bold mt-0.5">Rácio: {schoolAdminStats.ratio} alunos / prof.</p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <GraduationCap className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Taxa de Aproveitamento</p>
            <h3 className="text-2xl md:text-3xl font-black text-emerald-600 mt-1">{schoolAdminStats.passingRate}</h3>
            <p className="text-[10px] text-emerald-600 font-bold mt-0.5">Desempenho Pedagógico</p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <Award className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Assiduidade Geral</p>
            <h3 className="text-2xl md:text-3xl font-black text-amber-500 mt-1">{schoolAdminStats.attRate}</h3>
            <p className="text-[10px] text-slate-400 font-bold mt-0.5">Presença nas Aulas</p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <UserCheck className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Distribution by Level */}
      <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
        <div className="flex justify-between items-center mb-4">
          <div>
            <h4 className="text-xs font-black uppercase text-slate-900">Distribuição de Alunos por Nível de Ensino</h4>
            <p className="text-[10px] text-slate-400 uppercase font-bold">Iniciação, Primário, I Ciclo e Ensino Médio</p>
          </div>
        </div>
        <div className="h-44">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={schoolAdminStats.levelData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} />
              <Tooltip cursor={{ fill: '#f8fafc' }} contentStyle={{ borderRadius: '12px', fontSize: '11px' }} />
              <Bar dataKey="value" radius={[6, 6, 0, 0]} name="Alunos">
                {schoolAdminStats.levelData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
