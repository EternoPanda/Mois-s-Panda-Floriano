import React, { useState } from 'react';
import {
  Users,
  Search,
  UserPlus,
  Edit,
  Trash,
  Phone,
  Mail,
  Shield,
  MapPin,
  Download,
  Eye,
  CheckCircle,
  XCircle,
  FileCheck,
  Grid,
  List
} from 'lucide-react';
import { RH_Employee, RH_Department, WorkSchedule } from './RhTypes';

interface RhEmployeesTabProps {
  employees: RH_Employee[];
  departmentsList: RH_Department[];
  schedules: WorkSchedule[];
  onOpenAdmissionModal: () => void;
  onEditEmployee: (emp: RH_Employee) => void;
  onDeleteEmployee: (id: string, name: string) => void;
  onViewEmployeeDetails: (emp: RH_Employee) => void;
}

export const RhEmployeesTab: React.FC<RhEmployeesTabProps> = ({
  employees,
  departmentsList,
  schedules,
  onOpenAdmissionModal,
  onEditEmployee,
  onDeleteEmployee,
  onViewEmployeeDetails
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDept, setSelectedDept] = useState('ALL');
  const [selectedStatus, setSelectedStatus] = useState('ALL');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');

  const filteredEmployees = employees.filter(emp => {
    const matchesSearch =
      emp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      emp.role.toLowerCase().includes(searchTerm.toLowerCase()) ||
      emp.employeeNum.toLowerCase().includes(searchTerm.toLowerCase()) ||
      emp.biNumber.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDept = selectedDept === 'ALL' || emp.departmentId === selectedDept;
    const matchesStatus = selectedStatus === 'ALL' || emp.status === selectedStatus;
    return matchesSearch && matchesDept && matchesStatus;
  });

  const exportEmployeesCSV = () => {
    const headers = ['Nº Mecanográfico', 'Nome Completo', 'B.I.', 'Cargo', 'Departamento', 'Email', 'Telefone', 'Estado', 'Tipo Contrato'];
    const rows = filteredEmployees.map(e => [
      e.employeeNum,
      `"${e.name}"`,
      e.biNumber,
      `"${e.role}"`,
      `"${departmentsList.find(d => d.id === e.departmentId)?.name || e.departmentId}"`,
      e.email,
      e.phone,
      e.status,
      e.contractType
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Quadro_Funcionarios_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6 animate-fade-in" id="rh-employees-tab">
      {/* TOP ACTIONS & FILTER BAR */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-[2rem] border border-gray-100 shadow-xl">
        <div>
          <h2 className="text-xl font-black text-gray-900 uppercase tracking-tight">Quadro Geral de Funcionários</h2>
          <p className="text-xs text-gray-400 font-bold uppercase mt-0.5">
            Total de {filteredEmployees.length} colaboradores cadastrados
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          {/* View toggle */}
          <div className="flex bg-gray-100 p-1 rounded-xl">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded-lg text-xs font-bold transition-all ${viewMode === 'grid' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-400'}`}
              title="Ver em Cartões"
            >
              <Grid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`p-2 rounded-lg text-xs font-bold transition-all ${viewMode === 'table' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-400'}`}
              title="Ver em Tabela"
            >
              <List className="w-4 h-4" />
            </button>
          </div>

          <button
            onClick={exportEmployeesCSV}
            className="px-4 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-black uppercase rounded-xl transition-all flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" /> CSV
          </button>

          <button
            onClick={onOpenAdmissionModal}
            className="px-5 py-2.5 bg-gray-900 hover:bg-black text-white text-xs font-black uppercase rounded-xl transition-all shadow-md flex items-center gap-1.5"
          >
            <UserPlus className="w-4 h-4" /> + Nova Admissão
          </button>
        </div>
      </div>

      {/* SEARCH AND FILTERS */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-white p-4 rounded-2xl border border-gray-100 shadow-sm">
        <div className="relative">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
          <input
            type="text"
            placeholder="Pesquisar por nome, BI, cargo ou número..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-bold text-gray-800 outline-none focus:bg-white"
          />
        </div>

        <div>
          <select
            value={selectedDept}
            onChange={e => setSelectedDept(e.target.value)}
            className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-bold text-gray-800 outline-none focus:bg-white cursor-pointer"
          >
            <option value="ALL">🏢 Todos os Departamentos</option>
            {departmentsList.map(d => (
              <option key={d.id} value={d.id}>
                {d.icon} {d.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <select
            value={selectedStatus}
            onChange={e => setSelectedStatus(e.target.value)}
            className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-bold text-gray-800 outline-none focus:bg-white cursor-pointer"
          >
            <option value="ALL">📋 Todos os Estados</option>
            <option value="Ativo">🟢 Ativo</option>
            <option value="Férias">🟡 Férias</option>
            <option value="Afastado">🔴 Afastado / Licença</option>
            <option value="Inativo">⚪ Inativo</option>
          </select>
        </div>
      </div>

      {/* CONTENT: GRID OR TABLE VIEW */}
      {filteredEmployees.length === 0 ? (
        <div className="bg-white p-12 rounded-[2rem] border border-gray-100 text-center space-y-3">
          <Users className="w-12 h-12 text-gray-300 mx-auto" />
          <h3 className="text-base font-bold text-gray-700">Nenhum funcionário localizado</h3>
          <p className="text-xs text-gray-400">Verifique os filtros selecionados ou cadastre um novo colaborador.</p>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredEmployees.map(emp => {
            const dept = departmentsList.find(d => d.id === emp.departmentId);
            return (
              <div
                key={emp.id}
                className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-xl space-y-4 hover:border-indigo-100 hover:shadow-2xl transition-all relative flex flex-col justify-between"
              >
                <div className="space-y-3">
                  {/* Top card bar */}
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <img
                        src={emp.photoUrl}
                        alt={emp.name}
                        className="w-14 h-14 rounded-2xl object-cover border-2 border-indigo-50 shadow-sm"
                        onError={(e: any) => {
                          e.target.src = `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(emp.name)}`;
                        }}
                      />
                      <div>
                        <span className="text-[9px] font-black uppercase text-indigo-600 tracking-wider">
                          {emp.employeeNum}
                        </span>
                        <h4 className="font-bold text-gray-900 text-sm leading-snug uppercase">{emp.name}</h4>
                        <p className="text-[10px] font-bold text-gray-400 uppercase">{emp.role}</p>
                      </div>
                    </div>

                    <span
                      className={`text-[9px] font-black uppercase px-2.5 py-1 rounded-full ${
                        emp.status === 'Ativo'
                          ? 'bg-emerald-100 text-emerald-800'
                          : emp.status === 'Férias'
                          ? 'bg-amber-100 text-amber-800'
                          : emp.status === 'Afastado'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-gray-100 text-gray-700'
                      }`}
                    >
                      {emp.status}
                    </span>
                  </div>

                  {/* Department and contact details */}
                  <div className="bg-gray-50/70 p-3 rounded-xl space-y-1.5 text-xs text-gray-600">
                    <div className="flex items-center gap-2">
                      <Shield className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                      <span className="font-bold text-gray-800 text-[11px] truncate">
                        {dept ? dept.name : emp.departmentId}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Phone className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                      <span className="text-[11px]">{emp.phone}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Mail className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                      <span className="text-[11px] truncate">{emp.email}</span>
                    </div>
                  </div>

                  {/* Document compliance chips */}
                  <div className="flex flex-wrap gap-1 pt-1">
                    {Object.entries(emp.docs || {}).map(([docKey, active]) => (
                      <span
                        key={docKey}
                        className={`text-[8px] font-black px-2 py-0.5 rounded uppercase ${
                          active ? 'bg-emerald-100 text-emerald-800' : 'bg-red-50 text-red-400 line-through'
                        }`}
                        title={`${docKey.toUpperCase()}: ${active ? 'Entregue' : 'Em falta'}`}
                      >
                        {docKey === 'academicCert' ? 'Cert. Acad' : docKey === 'professionalCert' ? 'Cert. Prof' : docKey}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Card Actions */}
                <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                  <button
                    onClick={() => onViewEmployeeDetails(emp)}
                    className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 rounded-xl text-[10px] font-black uppercase transition-all flex items-center gap-1"
                  >
                    <Eye className="w-3 h-3" /> Ficha
                  </button>

                  <div className="flex gap-1.5">
                    <button
                      onClick={() => onEditEmployee(emp)}
                      className="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl text-[10px] font-black uppercase transition-all flex items-center gap-1"
                    >
                      <Edit className="w-3 h-3" /> Editar
                    </button>
                    <button
                      onClick={() => onDeleteEmployee(emp.id, emp.name)}
                      className="px-3 py-1.5 bg-red-50 hover:bg-red-100 text-red-600 rounded-xl text-[10px] font-black uppercase transition-all"
                    >
                      <Trash className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* TABLE VIEW */
        <div className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-xl overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="p-4 text-[10px] font-black text-gray-400 uppercase tracking-wider">Nº Mecanográfico</th>
                <th className="p-4 text-[10px] font-black text-gray-400 uppercase tracking-wider">Colaborador</th>
                <th className="p-4 text-[10px] font-black text-gray-400 uppercase tracking-wider">B.I.</th>
                <th className="p-4 text-[10px] font-black text-gray-400 uppercase tracking-wider">Cargo & Departamento</th>
                <th className="p-4 text-[10px] font-black text-gray-400 uppercase tracking-wider">Contactos</th>
                <th className="p-4 text-[10px] font-black text-gray-400 uppercase tracking-wider">Estado</th>
                <th className="p-4 text-[10px] font-black text-gray-400 uppercase tracking-wider text-right">Ações</th>
              </tr>
            </thead>
            <tbody>
              {filteredEmployees.map(emp => {
                const dept = departmentsList.find(d => d.id === emp.departmentId);
                return (
                  <tr key={emp.id} className="border-b border-gray-50 hover:bg-gray-50/50">
                    <td className="p-4 text-xs font-black text-indigo-600">{emp.employeeNum}</td>
                    <td className="p-4">
                      <div className="flex items-center gap-2.5">
                        <img src={emp.photoUrl} alt="" className="w-8 h-8 rounded-lg object-cover" />
                        <div>
                          <p className="font-black text-gray-900 text-xs uppercase">{emp.name}</p>
                          <p className="text-[10px] text-gray-400">{emp.contractType}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-4 text-xs font-bold text-gray-700">{emp.biNumber}</td>
                    <td className="p-4">
                      <p className="font-bold text-gray-900 text-xs uppercase">{emp.role}</p>
                      <p className="text-[10px] text-indigo-500 font-bold">{dept ? dept.name : emp.departmentId}</p>
                    </td>
                    <td className="p-4 text-xs text-gray-600 space-y-0.5">
                      <p>📞 {emp.phone}</p>
                      <p className="text-[10px] text-gray-400">✉️ {emp.email}</p>
                    </td>
                    <td className="p-4">
                      <span
                        className={`text-[8px] font-black uppercase px-2.5 py-1 rounded-full ${
                          emp.status === 'Ativo'
                            ? 'bg-emerald-100 text-emerald-800'
                            : emp.status === 'Férias'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {emp.status}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => onViewEmployeeDetails(emp)}
                          className="p-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 rounded-lg text-xs"
                          title="Ver Ficha"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => onEditEmployee(emp)}
                          className="p-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg text-xs"
                          title="Editar"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => onDeleteEmployee(emp.id, emp.name)}
                          className="p-2 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg text-xs"
                          title="Excluir"
                        >
                          <Trash className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
