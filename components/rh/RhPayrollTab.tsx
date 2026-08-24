import React, { useState } from 'react';
import { CreditCard, Download, Printer, Edit, RefreshCw, FileText, CheckCircle2, X } from 'lucide-react';
import { PayrollRecord, RH_Employee, RH_Role } from './RhTypes';

interface RhPayrollTabProps {
  payroll: PayrollRecord[];
  employees: RH_Employee[];
  rolesList: RH_Role[];
  onSavePayrollRecord: (record: PayrollRecord) => void;
  onProcessMonthlyPayroll: (month: string) => void;
  onPrintPayslip: (record: PayrollRecord) => void;
}

export const RhPayrollTab: React.FC<RhPayrollTabProps> = ({
  payroll,
  employees,
  rolesList,
  onSavePayrollRecord,
  onProcessMonthlyPayroll,
  onPrintPayslip
}) => {
  const [selectedMonth, setSelectedMonth] = useState('2026-08');
  const [showAdjustModal, setShowAdjustModal] = useState(false);
  const [adjustingRecord, setAdjustingRecord] = useState<PayrollRecord | null>(null);
  const [adjustForm, setAdjustForm] = useState<Partial<PayrollRecord>>({});

  const monthRecords = payroll.filter(p => p.month === selectedMonth);

  const handleOpenAdjust = (rec: PayrollRecord) => {
    setAdjustingRecord(rec);
    setAdjustForm({ ...rec });
    setShowAdjustModal(true);
  };

  const handleSaveAdjust = (e: React.FormEvent) => {
    e.preventDefault();
    if (!adjustingRecord) return;
    const base = Number(adjustForm.baseSalary) || 0;
    const allowance = Number(adjustForm.allowance) || 0;
    const bonus = Number(adjustForm.performanceBonus) || 0;
    const extra = Number(adjustForm.extraHours) || 0;
    const inss = Number(adjustForm.inssDeduction) || Math.round(base * 0.03);
    const irt = Number(adjustForm.irtDeduction) || (base > 200000 ? Math.round(base * 0.07) : 0);
    const other = Number(adjustForm.otherDeductions) || 0;

    const netSalary = base + allowance + bonus + extra - (inss + irt + other);

    const updatedRecord: PayrollRecord = {
      ...adjustingRecord,
      baseSalary: base,
      allowance,
      performanceBonus: bonus,
      extraHours: extra,
      inssDeduction: inss,
      irtDeduction: irt,
      otherDeductions: other,
      netSalary: Math.max(0, netSalary)
    };

    onSavePayrollRecord(updatedRecord);
    setShowAdjustModal(false);
  };

  const totalBase = monthRecords.reduce((acc, p) => acc + (p.baseSalary || 0), 0);
  const totalAllowances = monthRecords.reduce((acc, p) => acc + (p.allowance || 0) + (p.performanceBonus || 0) + (p.extraHours || 0), 0);
  const totalDeductions = monthRecords.reduce((acc, p) => acc + (p.inssDeduction || 0) + (p.irtDeduction || 0) + (p.otherDeductions || 0), 0);
  const totalNet = monthRecords.reduce((acc, p) => acc + (p.netSalary || 0), 0);

  const exportPayrollCSV = () => {
    const headers = [
      'Mês',
      'Nº Mecanográfico',
      'Funcionário',
      'Cargo',
      'Salário Base (Kz)',
      'Subsídios (Kz)',
      'Horas Extras (Kz)',
      'Desconto INSS (Kz)',
      'Desconto IRT (Kz)',
      'Outros Descontos (Kz)',
      'Salário Líquido (Kz)',
      'Estado'
    ];
    const rows = employees.map(emp => {
      const pay = monthRecords.find(p => p.employeeId === emp.id) || {
        baseSalary: 150000,
        allowance: 20000,
        performanceBonus: 0,
        extraHours: 0,
        inssDeduction: 4500,
        irtDeduction: 0,
        otherDeductions: 0,
        netSalary: 165500,
        isPaid: true
      };
      return [
        selectedMonth,
        emp.employeeNum,
        `"${emp.name}"`,
        `"${emp.role}"`,
        pay.baseSalary,
        pay.allowance + (pay.performanceBonus || 0),
        pay.extraHours,
        pay.inssDeduction,
        pay.irtDeduction,
        pay.otherDeductions,
        pay.netSalary,
        pay.isPaid ? 'Pago' : 'Pendente'
      ];
    });

    const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Folha_Salarial_${selectedMonth}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6 animate-fade-in" id="rh-payroll-tab">
      {/* HEADER */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-[2rem] border border-gray-100 shadow-xl">
        <div>
          <h2 className="text-xl font-black text-gray-900 uppercase tracking-tight">Folha Salarial & Vencimentos</h2>
          <p className="text-xs text-gray-400 font-bold uppercase mt-0.5">
            Processamento de remunerações, encargos fiscais (INSS/IRT) e recibos
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <input
            type="month"
            value={selectedMonth}
            onChange={e => setSelectedMonth(e.target.value)}
            className="px-3.5 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs font-bold text-gray-800 outline-none focus:bg-white cursor-pointer"
          />

          <button
            onClick={() => onProcessMonthlyPayroll(selectedMonth)}
            className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black uppercase rounded-xl transition-all shadow-md flex items-center gap-1.5"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Processar Mês
          </button>

          <button
            onClick={exportPayrollCSV}
            className="px-4 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-black uppercase rounded-xl transition-all flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" /> CSV
          </button>
        </div>
      </div>

      {/* PAYROLL SUMMARY CARDS */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm">
          <p className="text-[10px] font-bold text-gray-400 uppercase">Salário Base Total</p>
          <p className="text-xl font-black text-gray-900 mt-1">{(totalBase).toLocaleString()} Kz</p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm">
          <p className="text-[10px] font-bold text-emerald-600 uppercase">+ Subsídios & Extras</p>
          <p className="text-xl font-black text-emerald-600 mt-1">{(totalAllowances).toLocaleString()} Kz</p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm">
          <p className="text-[10px] font-bold text-red-500 uppercase">- Descontos (INSS/IRT)</p>
          <p className="text-xl font-black text-red-500 mt-1">{(totalDeductions).toLocaleString()} Kz</p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm">
          <p className="text-[10px] font-bold text-indigo-600 uppercase">Massa Líquida Final</p>
          <p className="text-xl font-black text-indigo-950 mt-1">{(totalNet).toLocaleString()} Kz</p>
        </div>
      </div>

      {/* PAYROLL TABLE */}
      <div className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-xl overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-gray-100">
              <th className="p-4 text-[10px] font-black text-gray-400 uppercase tracking-wider">Colaborador</th>
              <th className="p-4 text-[10px] font-black text-gray-400 uppercase tracking-wider">Vencimento Base</th>
              <th className="p-4 text-[10px] font-black text-gray-400 uppercase tracking-wider">Subsídios/Extras</th>
              <th className="p-4 text-[10px] font-black text-gray-400 uppercase tracking-wider">INSS (3%)</th>
              <th className="p-4 text-[10px] font-black text-gray-400 uppercase tracking-wider">IRT</th>
              <th className="p-4 text-[10px] font-black text-gray-400 uppercase tracking-wider">Líquido a Pagar</th>
              <th className="p-4 text-[10px] font-black text-gray-400 uppercase tracking-wider text-right">Ações</th>
            </tr>
          </thead>
          <tbody>
            {employees.map(emp => {
              const pay = monthRecords.find(p => p.employeeId === emp.id) || {
                id: `pay-${emp.id}`,
                employeeId: emp.id,
                month: selectedMonth,
                baseSalary: 150000,
                allowance: 20000,
                performanceBonus: 0,
                extraHours: 0,
                inssDeduction: 4500,
                irtDeduction: 0,
                otherDeductions: 0,
                netSalary: 165500,
                isPaid: true
              };

              const allSubs = (pay.allowance || 0) + (pay.performanceBonus || 0) + (pay.extraHours || 0);

              return (
                <tr key={emp.id} className="border-b border-gray-50 hover:bg-gray-50/50">
                  <td className="p-4">
                    <div className="flex items-center gap-2.5">
                      <img src={emp.photoUrl} alt="" className="w-8 h-8 rounded-lg object-cover" />
                      <div>
                        <p className="font-black text-gray-900 text-xs uppercase">{emp.name}</p>
                        <p className="text-[10px] text-indigo-600 font-bold uppercase">{emp.role}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-4 font-bold text-xs text-gray-800">{(pay.baseSalary).toLocaleString()} Kz</td>
                  <td className="p-4 font-bold text-xs text-emerald-600">+{(allSubs).toLocaleString()} Kz</td>
                  <td className="p-4 font-bold text-xs text-red-500">-{(pay.inssDeduction || 0).toLocaleString()} Kz</td>
                  <td className="p-4 font-bold text-xs text-red-500">-{(pay.irtDeduction || 0).toLocaleString()} Kz</td>
                  <td className="p-4 font-black text-xs text-indigo-950">{(pay.netSalary).toLocaleString()} Kz</td>
                  <td className="p-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={() => handleOpenAdjust(pay)}
                        className="px-2.5 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl text-[10px] font-black uppercase transition-all"
                        title="Ajustar Rubricas"
                      >
                        Ajustar
                      </button>
                      <button
                        onClick={() => onPrintPayslip(pay)}
                        className="px-3.5 py-1.5 bg-gray-900 hover:bg-black text-white rounded-xl text-[10px] font-black uppercase transition-all flex items-center gap-1 shadow-sm"
                      >
                        <FileText className="w-3 h-3" /> Recibo
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* ADJUST PAYROLL MODAL */}
      {showAdjustModal && adjustingRecord && (
        <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-white rounded-[2.5rem] shadow-2xl border border-gray-100 max-w-md w-full p-8 relative space-y-6">
            <div>
              <h3 className="text-lg font-black text-gray-900 uppercase tracking-tight">Ajustar Rubricas Salariais</h3>
              <p className="text-xs text-indigo-600 font-bold uppercase mt-0.5">
                {employees.find(e => e.id === adjustingRecord.employeeId)?.name} • Mês {adjustingRecord.month}
              </p>
            </div>

            <form onSubmit={handleSaveAdjust} className="space-y-4">
              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase block mb-1">Salário Base (Kz)</label>
                <input
                  type="number"
                  required
                  value={adjustForm.baseSalary || 0}
                  onChange={e => setAdjustForm({ ...adjustForm, baseSalary: Number(e.target.value) })}
                  className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl font-bold text-gray-800 text-xs outline-none focus:bg-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-black text-gray-400 uppercase block mb-1">Subsídios (Aliment./Transp.)</label>
                  <input
                    type="number"
                    value={adjustForm.allowance || 0}
                    onChange={e => setAdjustForm({ ...adjustForm, allowance: Number(e.target.value) })}
                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl font-bold text-gray-800 text-xs outline-none focus:bg-white"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-black text-gray-400 uppercase block mb-1">Horas Extras</label>
                  <input
                    type="number"
                    value={adjustForm.extraHours || 0}
                    onChange={e => setAdjustForm({ ...adjustForm, extraHours: Number(e.target.value) })}
                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl font-bold text-gray-800 text-xs outline-none focus:bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-black text-gray-400 uppercase block mb-1">Bónus Desempenho</label>
                  <input
                    type="number"
                    value={adjustForm.performanceBonus || 0}
                    onChange={e => setAdjustForm({ ...adjustForm, performanceBonus: Number(e.target.value) })}
                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl font-bold text-gray-800 text-xs outline-none focus:bg-white"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-black text-gray-400 uppercase block mb-1">Outros Descontos</label>
                  <input
                    type="number"
                    value={adjustForm.otherDeductions || 0}
                    onChange={e => setAdjustForm({ ...adjustForm, otherDeductions: Number(e.target.value) })}
                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl font-bold text-gray-800 text-xs outline-none focus:bg-white"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t">
                <button
                  type="button"
                  onClick={() => setShowAdjustModal(false)}
                  className="px-5 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl font-black text-xs uppercase"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-6 py-3 bg-gray-900 hover:bg-black text-white rounded-xl font-black text-xs uppercase tracking-wider shadow-md"
                >
                  Salvar Ajustes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
