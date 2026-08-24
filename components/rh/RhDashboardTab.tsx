import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import {
  Users,
  Award,
  CreditCard,
  Clock,
  Calendar,
  AlertTriangle,
  FileText,
  Bell,
  ArrowRight,
  TrendingUp,
  UserCheck
} from 'lucide-react';
import {
  RH_Employee,
  RH_Department,
  PayrollRecord,
  AttendanceRecord,
  VacationRecord,
  LeaveRecord,
  RH_Contract
} from './RhTypes';

interface RhDashboardTabProps {
  employees: RH_Employee[];
  departmentsList: RH_Department[];
  payroll: PayrollRecord[];
  attendance: AttendanceRecord[];
  vacations: VacationRecord[];
  leaves: LeaveRecord[];
  contracts: RH_Contract[];
  onNavigate: (tab: string) => void;
  onOpenAdmission: () => void;
  onOpenAttendance: () => void;
  onOpenPayroll: () => void;
  onOpenAnnouncement: () => void;
}

const COLORS = ['#4f46e5', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#ec4899', '#64748b'];

export const RhDashboardTab: React.FC<RhDashboardTabProps> = ({
  employees,
  departmentsList,
  payroll,
  attendance,
  vacations,
  leaves,
  contracts,
  onNavigate,
  onOpenAdmission,
  onOpenAttendance,
  onOpenPayroll,
  onOpenAnnouncement
}) => {
  const totalEmployees = employees.length;
  const activeEmployees = employees.filter(e => e.status === 'Ativo').length;
  const onVacation = employees.filter(e => e.status === 'Férias').length;
  const onLeave = employees.filter(e => e.status === 'Afastado').length;
  const teachersCount = employees.filter(e => e.role === 'Professor').length;
  const adminStaffCount = totalEmployees - teachersCount;

  // Monthly payroll total
  const currentMonthPayrollTotal = payroll.reduce((acc, p) => acc + (p.netSalary || 0), 0);

  // Today attendance stats
  const presentCount = attendance.filter(a => a.status === 'Presente').length;
  const lateCount = attendance.filter(a => a.status === 'Atraso').length;
  const absentCount = attendance.filter(a => a.status === 'Falta').length;
  const attendanceRate = totalEmployees > 0 ? Math.round(((presentCount + lateCount) / totalEmployees) * 100) : 100;

  // Contracts expiring in next 60 days
  const now = new Date();
  const sixtyDaysFromNow = new Date(now.getTime() + 60 * 24 * 60 * 60 * 1000);
  const expiringContracts = contracts.filter(c => {
    const end = new Date(c.endDate);
    return end >= now && end <= sixtyDaysFromNow && c.status === 'Ativo';
  });

  // Department Distribution data for chart
  const deptData = departmentsList.map(dept => {
    const count = employees.filter(e => e.departmentId === dept.id).length;
    return { name: dept.name, total: count };
  }).filter(d => d.total > 0);

  // Salary by Department
  const salaryByDeptData = departmentsList.map(dept => {
    const deptEmps = employees.filter(e => e.departmentId === dept.id);
    const totalSalary = deptEmps.reduce((sum, emp) => {
      const pay = payroll.find(p => p.employeeId === emp.id);
      return sum + (pay ? pay.netSalary : 150000);
    }, 0);
    return { name: dept.name.split(' ')[0], total: Math.round(totalSalary / 1000) }; // in thousands
  }).filter(d => d.total > 0);

  return (
    <div className="space-y-6 animate-fade-in" id="rh-dashboard-tab">
      {/* HEADER OVERVIEW */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white p-6 md:p-8 rounded-[2.5rem] shadow-xl">
        <div>
          <span className="text-[10px] bg-indigo-500/30 text-indigo-300 font-black px-3 py-1 rounded-full uppercase tracking-wider">
            Painel Executivo de Recursos Humanos
          </span>
          <h2 className="text-2xl md:text-3xl font-black uppercase tracking-tight mt-2">
            Gestão Estratégica do Quadro de Pessoal
          </h2>
          <p className="text-xs text-slate-300 font-bold uppercase mt-1">
            Colaboradores ativos, conformidade legal, assiduidade e remunerações
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={onOpenAdmission}
            className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-black uppercase rounded-xl transition-all shadow-md flex items-center gap-1.5"
          >
            + Nova Admissão
          </button>
          <button
            onClick={onOpenAttendance}
            className="px-4 py-2.5 bg-white/10 hover:bg-white/20 text-white text-xs font-black uppercase rounded-xl transition-all border border-white/10"
          >
            Ponto Rápido
          </button>
        </div>
      </div>

      {/* KEY METRIC TILES */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
        <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-indigo-600">
            <Users className="w-5 h-5" />
            <span className="text-[9px] font-black uppercase bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-full">Total</span>
          </div>
          <p className="text-2xl font-black text-gray-900">{totalEmployees}</p>
          <p className="text-[10px] font-bold text-gray-400 uppercase">Colaboradores</p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-emerald-600">
            <UserCheck className="w-5 h-5" />
            <span className="text-[9px] font-black uppercase bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full">Ativos</span>
          </div>
          <p className="text-2xl font-black text-gray-900">{activeEmployees}</p>
          <p className="text-[10px] font-bold text-gray-400 uppercase">Em Atividade</p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-blue-600">
            <Award className="w-5 h-5" />
            <span className="text-[9px] font-black uppercase bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full">Docentes</span>
          </div>
          <p className="text-2xl font-black text-gray-900">{teachersCount}</p>
          <p className="text-[10px] font-bold text-gray-400 uppercase">Professores</p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-amber-600">
            <Calendar className="w-5 h-5" />
            <span className="text-[9px] font-black uppercase bg-amber-50 text-amber-700 px-2 py-0.5 rounded-full">Férias</span>
          </div>
          <p className="text-2xl font-black text-gray-900">{onVacation}</p>
          <p className="text-[10px] font-bold text-gray-400 uppercase">Em Gozo</p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-purple-600">
            <TrendingUp className="w-5 h-5" />
            <span className="text-[9px] font-black uppercase bg-purple-50 text-purple-700 px-2 py-0.5 rounded-full">Ponto</span>
          </div>
          <p className="text-2xl font-black text-gray-900">{attendanceRate}%</p>
          <p className="text-[10px] font-bold text-gray-400 uppercase">Assiduidade Média</p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-slate-800">
            <CreditCard className="w-5 h-5" />
            <span className="text-[9px] font-black uppercase bg-slate-100 text-slate-700 px-2 py-0.5 rounded-full">Folha</span>
          </div>
          <p className="text-base font-black text-indigo-950 truncate">{(currentMonthPayrollTotal).toLocaleString()} Kz</p>
          <p className="text-[10px] font-bold text-gray-400 uppercase">Massa Salarial</p>
        </div>
      </div>

      {/* ALERTS SECTION (EXPIRING CONTRACTS & VACATIONS) */}
      {expiringContracts.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 p-4 rounded-2xl flex items-start gap-3 text-amber-900">
          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="flex-1">
            <h4 className="font-bold text-xs uppercase tracking-tight">Contratos com término próximo ({expiringContracts.length})</h4>
            <p className="text-xs text-amber-700 mt-0.5">
              Há colaboradores com vigência contratual a expirar nos próximos 60 dias. Aceda à secção de Contratos para renovação antecipada.
            </p>
          </div>
          <button
            onClick={() => onNavigate('contracts')}
            className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-[10px] font-black uppercase shrink-0"
          >
            Ver Contratos
          </button>
        </div>
      )}

      {/* INTERACTIVE CHARTS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* CHART 1: EMPLOYEES PER DEPARTMENT */}
        <div className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-xl space-y-4">
          <div className="flex justify-between items-center pb-2 border-b">
            <div>
              <h3 className="font-bold text-gray-900 text-sm uppercase">Distribuição por Departamento</h3>
              <p className="text-[10px] text-gray-400 font-bold uppercase">Contingente alocado por órgão funcional</p>
            </div>
            <button onClick={() => onNavigate('departments')} className="text-xs text-indigo-600 font-bold hover:underline flex items-center gap-1">
              Ver Todos <ArrowRight className="w-3 h-3" />
            </button>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={deptData}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  innerRadius={45}
                  paddingAngle={5}
                  dataKey="total"
                  label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                  labelLine={false}
                >
                  {deptData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* CHART 2: SALARY TOTAL BY DEPARTMENT */}
        <div className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-xl space-y-4">
          <div className="flex justify-between items-center pb-2 border-b">
            <div>
              <h3 className="font-bold text-gray-900 text-sm uppercase">Massa Salarial por Departamento (Milhares Kz)</h3>
              <p className="text-[10px] text-gray-400 font-bold uppercase">Custo mensal de pessoal por setor</p>
            </div>
            <button onClick={() => onNavigate('payroll')} className="text-xs text-indigo-600 font-bold hover:underline flex items-center gap-1">
              Folha Completa <ArrowRight className="w-3 h-3" />
            </button>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={salaryByDeptData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} unit="k" />
                <Tooltip formatter={(value: any) => [`${(Number(value) * 1000).toLocaleString()} Kz`, 'Total Salários']} />
                <Bar dataKey="total" fill="#4f46e5" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* QUICK OPERATIONAL WORKFLOW CARDS */}
      <div>
        <h3 className="text-sm font-black text-gray-900 uppercase tracking-tight mb-3">Atalhos Operacionais Rápidos</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <button
            onClick={() => onNavigate('employees')}
            className="p-4 bg-white hover:bg-slate-50 border border-gray-100 rounded-2xl shadow-sm text-left transition-all group"
          >
            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-2 group-hover:bg-indigo-600 group-hover:text-white transition-all">
              <Users className="w-5 h-5" />
            </div>
            <h4 className="font-bold text-xs text-gray-900 uppercase">Quadro de Pessoal</h4>
            <p className="text-[10px] text-gray-400 font-medium mt-0.5">Listagem e fichas cadastrais</p>
          </button>

          <button
            onClick={() => onNavigate('attendance')}
            className="p-4 bg-white hover:bg-slate-50 border border-gray-100 rounded-2xl shadow-sm text-left transition-all group"
          >
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-2 group-hover:bg-emerald-600 group-hover:text-white transition-all">
              <Clock className="w-5 h-5" />
            </div>
            <h4 className="font-bold text-xs text-gray-900 uppercase">Livro de Ponto</h4>
            <p className="text-[10px] text-gray-400 font-medium mt-0.5">Registo e faltas diárias</p>
          </button>

          <button
            onClick={() => onNavigate('payroll')}
            className="p-4 bg-white hover:bg-slate-50 border border-gray-100 rounded-2xl shadow-sm text-left transition-all group"
          >
            <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center mb-2 group-hover:bg-purple-600 group-hover:text-white transition-all">
              <CreditCard className="w-5 h-5" />
            </div>
            <h4 className="font-bold text-xs text-gray-900 uppercase">Processar Salários</h4>
            <p className="text-[10px] text-gray-400 font-medium mt-0.5">Recibos e retenção INSS/IRT</p>
          </button>

          <button
            onClick={() => onNavigate('announcements')}
            className="p-4 bg-white hover:bg-slate-50 border border-gray-100 rounded-2xl shadow-sm text-left transition-all group"
          >
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mb-2 group-hover:bg-blue-600 group-hover:text-white transition-all">
              <Bell className="w-5 h-5" />
            </div>
            <h4 className="font-bold text-xs text-gray-900 uppercase">Comunicados</h4>
            <p className="text-[10px] text-gray-400 font-medium mt-0.5">Publicar memorandos internos</p>
          </button>
        </div>
      </div>
    </div>
  );
};
