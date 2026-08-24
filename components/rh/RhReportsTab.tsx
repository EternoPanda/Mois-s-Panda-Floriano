import React, { useState } from 'react';
import {
  FileSpreadsheet,
  Download,
  Printer,
  Users,
  CreditCard,
  Clock,
  Award,
  Calendar,
  Building,
  TrendingUp
} from 'lucide-react';
import { RH_Employee, RH_Department, RH_Role, PayrollRecord, AttendanceRecord, VacationRecord, PerformanceReview, RH_Contract } from './RhTypes';

interface RhReportsTabProps {
  employees: RH_Employee[];
  departments: RH_Department[];
  rolesList: RH_Role[];
  payroll: PayrollRecord[];
  attendance: AttendanceRecord[];
  vacations: VacationRecord[];
  reviews: PerformanceReview[];
  contracts: RH_Contract[];
  institutionName: string;
}

export const RhReportsTab: React.FC<RhReportsTabProps> = ({
  employees,
  departments,
  rolesList,
  payroll,
  attendance,
  vacations,
  reviews,
  contracts,
  institutionName
}) => {
  const [reportType, setReportType] = useState<
    'general_staff' | 'payroll_summary' | 'attendance_rate' | 'contract_expiry' | 'performance_matrix'
  >('general_staff');

  const downloadReport = () => {
    let filename = `Relatorio_${reportType}_${new Date().toISOString().split('T')[0]}.csv`;
    let headers: string[] = [];
    let rows: any[][] = [];

    if (reportType === 'general_staff') {
      headers = ['Nº Mecanográfico', 'Nome', 'BI', 'Cargo', 'Departamento', 'Email', 'Telefone', 'Salário Base', 'Estado'];
      rows = employees.map(e => [
        e.employeeNum,
        `"${e.name}"`,
        e.biNumber,
        `"${e.role}"`,
        `"${departments.find(d => d.id === e.departmentId)?.name || e.departmentId}"`,
        e.email,
        e.phone,
        e.baseSalary || 150000,
        e.status
      ]);
    } else if (reportType === 'payroll_summary') {
      headers = ['Nº Mecanográfico', 'Nome', 'Cargo', 'Base (Kz)', 'Subsídios (Kz)', 'INSS (3%)', 'IRT (Kz)', 'Líquido (Kz)'];
      rows = employees.map(e => {
        const p = payroll.find(pr => pr.employeeId === e.id) || {
          baseSalary: 150000,
          allowance: 20000,
          inssDeduction: 4500,
          irtDeduction: 0,
          netSalary: 165500
        };
        return [
          e.employeeNum,
          `"${e.name}"`,
          `"${e.role}"`,
          p.baseSalary,
          p.allowance,
          p.inssDeduction,
          p.irtDeduction,
          p.netSalary
        ];
      });
    } else if (reportType === 'contract_expiry') {
      headers = ['Colaborador', 'Tipo Contrato', 'Data Início', 'Data Término', 'Salário', 'Estado'];
      rows = contracts.map(c => {
        const emp = employees.find(e => e.id === c.employeeId);
        return [
          `"${emp?.name || 'Desconhecido'}"`,
          c.type,
          c.startDate,
          c.endDate,
          c.salary || 180000,
          c.status
        ];
      });
    } else if (reportType === 'performance_matrix') {
      headers = ['Colaborador', 'Cargo', 'Avaliador', 'Data', 'Nota Final (1-5)', 'Comentários'];
      rows = reviews.map(r => {
        const emp = employees.find(e => e.id === r.employeeId);
        return [
          `"${emp?.name || 'Colaborador'}"`,
          `"${emp?.role || ''}"`,
          `"${r.reviewer}"`,
          r.date,
          r.finalGrade,
          `"${r.comments}"`
        ];
      });
    } else {
      headers = ['Data', 'Colaborador', 'Entrada', 'Saída', 'Estado', 'Justificação'];
      rows = attendance.map(a => {
        const emp = employees.find(e => e.id === a.employeeId);
        return [
          a.date,
          `"${emp?.name || 'Colaborador'}"`,
          a.entryTime,
          a.exitTime,
          a.status,
          `"${a.justification || ''}"`
        ];
      });
    }

    const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6 animate-fade-in" id="rh-reports-tab">
      {/* HEADER */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-[2rem] border border-gray-100 shadow-xl">
        <div>
          <h2 className="text-xl font-black text-gray-900 uppercase tracking-tight">Centro de Relatórios & Auditoria de RH</h2>
          <p className="text-xs text-gray-400 font-bold uppercase mt-0.5">
            Exportação de mapas estatísticos, quadros de efetividade e dados fiscais
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handlePrint}
            className="px-4 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-black uppercase rounded-xl transition-all flex items-center gap-1.5"
          >
            <Printer className="w-3.5 h-3.5" /> Imprimir Relatório
          </button>
          <button
            onClick={downloadReport}
            className="px-5 py-2.5 bg-gray-900 hover:bg-black text-white text-xs font-black uppercase rounded-xl transition-all shadow-md flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" /> Descarregar CSV
          </button>
        </div>
      </div>

      {/* REPORT TYPE SELECTOR */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {[
          { id: 'general_staff', label: 'Quadro Geral', icon: Users },
          { id: 'payroll_summary', label: 'Folha & INSS', icon: CreditCard },
          { id: 'attendance_rate', label: 'Assiduidade', icon: Clock },
          { id: 'contract_expiry', label: 'Venc. Contratos', icon: FileSpreadsheet },
          { id: 'performance_matrix', label: 'Avaliações', icon: Award }
        ].map(tab => {
          const Icon = tab.icon;
          const isSelected = reportType === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setReportType(tab.id as any)}
              className={`p-4 rounded-2xl border text-center transition-all flex flex-col items-center gap-2 ${
                isSelected
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-lg'
                  : 'bg-white text-gray-700 border-gray-100 hover:bg-gray-50'
              }`}
            >
              <Icon className={`w-5 h-5 ${isSelected ? 'text-white' : 'text-indigo-600'}`} />
              <span className="text-xs font-black uppercase tracking-tight">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* REPORT PREVIEW PAPER */}
      <div className="bg-white p-8 rounded-[2rem] border border-gray-100 shadow-xl space-y-6">
        <div className="flex justify-between items-start border-b pb-6">
          <div>
            <h3 className="text-lg font-black text-gray-950 uppercase">{institutionName || 'Colégio Politécnico'}</h3>
            <p className="text-xs text-indigo-600 font-bold uppercase mt-0.5">
              Departamento de Recursos Humanos • Relatório Oficial
            </p>
          </div>
          <div className="text-right">
            <span className="text-[10px] bg-gray-100 text-gray-600 px-3 py-1 rounded-full font-bold uppercase">
              Gerado a: {new Date().toLocaleDateString('pt-AO')}
            </span>
          </div>
        </div>

        {/* TAB SPECIFIC PREVIEW */}
        {reportType === 'general_staff' && (
          <div className="space-y-4">
            <h4 className="text-sm font-black text-gray-900 uppercase">Lista Consolidada de Colaboradores</h4>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b bg-gray-50 text-[10px] font-black text-gray-500 uppercase">
                    <th className="p-3">Nº Mec.</th>
                    <th className="p-3">Nome</th>
                    <th className="p-3">Cargo</th>
                    <th className="p-3">Departamento</th>
                    <th className="p-3">Contacto</th>
                    <th className="p-3">Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {employees.map(e => (
                    <tr key={e.id} className="border-b border-gray-100 hover:bg-gray-50/50">
                      <td className="p-3 font-bold text-indigo-600">{e.employeeNum}</td>
                      <td className="p-3 font-black text-gray-900 uppercase">{e.name}</td>
                      <td className="p-3 text-gray-600">{e.role}</td>
                      <td className="p-3 font-bold text-gray-700">
                        {departments.find(d => d.id === e.departmentId)?.name || e.departmentId}
                      </td>
                      <td className="p-3 text-gray-500">{e.phone}</td>
                      <td className="p-3">
                        <span className="text-[9px] font-bold uppercase px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                          {e.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {reportType === 'payroll_summary' && (
          <div className="space-y-4">
            <h4 className="text-sm font-black text-gray-900 uppercase">Resumo Financeiro & Descontos Fiscais</h4>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b bg-gray-50 text-[10px] font-black text-gray-500 uppercase">
                    <th className="p-3">Colaborador</th>
                    <th className="p-3">Cargo</th>
                    <th className="p-3">Base (Kz)</th>
                    <th className="p-3">Subsídios (Kz)</th>
                    <th className="p-3">INSS 3% (Kz)</th>
                    <th className="p-3">IRT (Kz)</th>
                    <th className="p-3 font-black text-gray-900">Líquido (Kz)</th>
                  </tr>
                </thead>
                <tbody>
                  {employees.map(e => {
                    const p = payroll.find(pr => pr.employeeId === e.id) || {
                      baseSalary: 150000,
                      allowance: 20000,
                      inssDeduction: 4500,
                      irtDeduction: 0,
                      netSalary: 165500
                    };
                    return (
                      <tr key={e.id} className="border-b border-gray-100 hover:bg-gray-50/50">
                        <td className="p-3 font-black text-gray-900 uppercase">{e.name}</td>
                        <td className="p-3 text-gray-600">{e.role}</td>
                        <td className="p-3 font-bold text-gray-700">{(p.baseSalary).toLocaleString()} Kz</td>
                        <td className="p-3 text-emerald-600">+{(p.allowance).toLocaleString()} Kz</td>
                        <td className="p-3 text-red-500">-{(p.inssDeduction || 0).toLocaleString()} Kz</td>
                        <td className="p-3 text-red-500">-{(p.irtDeduction || 0).toLocaleString()} Kz</td>
                        <td className="p-3 font-black text-indigo-950">{(p.netSalary).toLocaleString()} Kz</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {reportType === 'attendance_rate' && (
          <div className="space-y-4">
            <h4 className="text-sm font-black text-gray-900 uppercase">Registos Recentes de Assiduidade</h4>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b bg-gray-50 text-[10px] font-black text-gray-500 uppercase">
                    <th className="p-3">Data</th>
                    <th className="p-3">Colaborador</th>
                    <th className="p-3">Entrada</th>
                    <th className="p-3">Saída</th>
                    <th className="p-3">Estado</th>
                    <th className="p-3">Justificação</th>
                  </tr>
                </thead>
                <tbody>
                  {attendance.slice(0, 15).map(a => {
                    const emp = employees.find(e => e.id === a.employeeId);
                    return (
                      <tr key={a.id} className="border-b border-gray-100 hover:bg-gray-50/50">
                        <td className="p-3 font-bold text-gray-700">{a.date}</td>
                        <td className="p-3 font-black text-gray-900 uppercase">{emp?.name || 'Colaborador'}</td>
                        <td className="p-3">{a.entryTime}</td>
                        <td className="p-3">{a.exitTime}</td>
                        <td className="p-3">
                          <span
                            className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded ${
                              a.status === 'Presente'
                                ? 'bg-emerald-100 text-emerald-800'
                                : a.status === 'Atraso'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-red-100 text-red-800'
                            }`}
                          >
                            {a.status}
                          </span>
                        </td>
                        <td className="p-3 italic text-gray-500">{a.justification || '-'}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {reportType === 'contract_expiry' && (
          <div className="space-y-4">
            <h4 className="text-sm font-black text-gray-900 uppercase">Mapa de Contratos e Vencimentos</h4>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b bg-gray-50 text-[10px] font-black text-gray-500 uppercase">
                    <th className="p-3">Colaborador</th>
                    <th className="p-3">Modalidade</th>
                    <th className="p-3">Data Início</th>
                    <th className="p-3">Data Fim</th>
                    <th className="p-3">Remuneração</th>
                    <th className="p-3">Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {contracts.map(c => {
                    const emp = employees.find(e => e.id === c.employeeId);
                    return (
                      <tr key={c.id} className="border-b border-gray-100 hover:bg-gray-50/50">
                        <td className="p-3 font-black text-gray-900 uppercase">{emp?.name || 'Colaborador'}</td>
                        <td className="p-3 font-bold text-indigo-600">{c.type}</td>
                        <td className="p-3">{c.startDate}</td>
                        <td className="p-3 font-bold text-gray-800">{c.endDate}</td>
                        <td className="p-3 font-bold text-gray-700">{(c.salary || 180000).toLocaleString()} Kz</td>
                        <td className="p-3">
                          <span className="text-[9px] font-bold uppercase px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                            {c.status}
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

        {reportType === 'performance_matrix' && (
          <div className="space-y-4">
            <h4 className="text-sm font-black text-gray-900 uppercase">Matriz de Avaliações de Desempenho</h4>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b bg-gray-50 text-[10px] font-black text-gray-500 uppercase">
                    <th className="p-3">Colaborador</th>
                    <th className="p-3">Avaliador</th>
                    <th className="p-3">Data</th>
                    <th className="p-3">Nota Média</th>
                    <th className="p-3">Parecer</th>
                  </tr>
                </thead>
                <tbody>
                  {reviews.map(r => {
                    const emp = employees.find(e => e.id === r.employeeId);
                    return (
                      <tr key={r.id} className="border-b border-gray-100 hover:bg-gray-50/50">
                        <td className="p-3 font-black text-gray-900 uppercase">{emp?.name || 'Colaborador'}</td>
                        <td className="p-3 text-gray-600">{r.reviewer}</td>
                        <td className="p-3">{r.date}</td>
                        <td className="p-3 font-black text-amber-600">★ {r.finalGrade}/5</td>
                        <td className="p-3 italic text-gray-600 max-w-xs truncate">"{r.comments}"</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
