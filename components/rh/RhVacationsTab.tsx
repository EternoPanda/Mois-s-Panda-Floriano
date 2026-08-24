import React, { useState } from 'react';
import { Calendar, Plus, Check, X, Download, Clock } from 'lucide-react';
import { VacationRecord, RH_Employee } from './RhTypes';

interface RhVacationsTabProps {
  vacations: VacationRecord[];
  employees: RH_Employee[];
  onSaveVacation: (vac: VacationRecord) => void;
  onUpdateStatus: (id: string, status: VacationRecord['status']) => void;
}

export const RhVacationsTab: React.FC<RhVacationsTabProps> = ({
  vacations,
  employees,
  onSaveVacation,
  onUpdateStatus
}) => {
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    employeeId: employees[0]?.id || '',
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    notes: 'Plano anual de férias'
  });

  const handleOpenCreate = () => {
    setForm({
      employeeId: employees[0]?.id || '',
      startDate: new Date().toISOString().split('T')[0],
      endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      notes: 'Plano anual de férias'
    });
    setShowModal(true);
  };

  const calculateDays = (start: string, end: string) => {
    const s = new Date(start).getTime();
    const e = new Date(end).getTime();
    if (isNaN(s) || isNaN(e) || e < s) return 0;
    return Math.round((e - s) / (1000 * 60 * 60 * 24)) + 1;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.employeeId || !form.startDate || !form.endDate) return;
    const days = calculateDays(form.startDate, form.endDate);
    const newVac: VacationRecord = {
      id: `vac-${Date.now()}`,
      employeeId: form.employeeId,
      startDate: form.startDate,
      endDate: form.endDate,
      days,
      status: 'Aprovado',
      notes: form.notes
    };
    onSaveVacation(newVac);
    setShowModal(false);
  };

  const exportVacationsCSV = () => {
    const headers = ['Funcionário', 'Cargo', 'Data Início', 'Data Fim', 'Dias Totais', 'Estado', 'Observações'];
    const rows = vacations.map(v => {
      const emp = employees.find(e => e.id === v.employeeId);
      return [
        `"${emp?.name || 'Desconhecido'}"`,
        `"${emp?.role || ''}"`,
        v.startDate,
        v.endDate,
        v.days || calculateDays(v.startDate, v.endDate),
        v.status,
        `"${v.notes || ''}"`
      ];
    });

    const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Mapa_Ferias_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6 animate-fade-in" id="rh-vacations-tab">
      {/* HEADER */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-[2rem] border border-gray-100 shadow-xl">
        <div>
          <h2 className="text-xl font-black text-gray-900 uppercase tracking-tight">Gestão Anual de Férias</h2>
          <p className="text-xs text-gray-400 font-bold uppercase mt-0.5">
            Planeamento de ausências, aprovação e monitorização de períodos de descanso
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={exportVacationsCSV}
            className="px-4 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-black uppercase rounded-xl transition-all flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" /> CSV
          </button>
          <button
            onClick={handleOpenCreate}
            className="px-5 py-2.5 bg-gray-900 hover:bg-black text-white text-xs font-black uppercase rounded-xl transition-all shadow-md flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" /> + Marcar Plano de Férias
          </button>
        </div>
      </div>

      {/* VACATION CARDS */}
      <div className="bg-white p-6 rounded-[2rem] shadow-xl border border-gray-100 space-y-4">
        {vacations.length === 0 ? (
          <div className="text-center py-12 text-gray-400">
            <Calendar className="w-12 h-12 mx-auto mb-2 opacity-50" />
            <p className="text-sm font-bold">Nenhum plano de férias agendado.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {vacations.map(vac => {
              const emp = employees.find(e => e.id === vac.employeeId);
              const daysCount = vac.days || calculateDays(vac.startDate, vac.endDate);
              return (
                <div
                  key={vac.id}
                  className="p-5 bg-gray-50 border border-gray-100 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-gray-100/60 transition-all"
                >
                  <div className="flex items-center gap-3.5">
                    <span className="text-3xl p-2.5 bg-amber-50 rounded-2xl">🌴</span>
                    <div>
                      <h4 className="font-bold text-gray-900 text-sm uppercase">{emp?.name || 'Funcionário'}</h4>
                      <p className="text-[10px] text-indigo-600 font-bold uppercase">
                        {emp?.role} • {emp?.employeeNum}
                      </p>
                      <p className="text-xs text-gray-500 font-medium mt-1">
                        Período: <strong className="text-gray-800">{vac.startDate}</strong> até{' '}
                        <strong className="text-gray-800">{vac.endDate}</strong> ({daysCount} dias)
                      </p>
                      {vac.notes && <p className="text-[10px] text-gray-400 italic mt-0.5">"{vac.notes}"</p>}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-center">
                    <span
                      className={`text-[9px] font-black uppercase px-3 py-1 rounded-full ${
                        vac.status === 'Aprovado'
                          ? 'bg-emerald-100 text-emerald-800'
                          : vac.status === 'Pendente'
                          ? 'bg-amber-100 text-amber-800'
                          : vac.status === 'Gozado'
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {vac.status}
                    </span>

                    {vac.status === 'Pendente' && (
                      <>
                        <button
                          onClick={() => onUpdateStatus(vac.id, 'Aprovado')}
                          className="p-2 bg-emerald-50 text-emerald-600 hover:bg-emerald-100 rounded-xl"
                          title="Aprovar"
                        >
                          <Check className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => onUpdateStatus(vac.id, 'Recusado')}
                          className="p-2 bg-red-50 text-red-600 hover:bg-red-100 rounded-xl"
                          title="Recusar"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </>
                    )}

                    {vac.status === 'Aprovado' && (
                      <button
                        onClick={() => onUpdateStatus(vac.id, 'Gozado')}
                        className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-xl text-[10px] font-black uppercase transition-all"
                      >
                        Concluir Gozo
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* CREATE VACATION MODAL */}
      {showModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-white rounded-[2.5rem] shadow-2xl border border-gray-100 max-w-md w-full p-8 relative space-y-6">
            <div>
              <h3 className="text-lg font-black text-gray-900 uppercase tracking-tight">Agendar Plano de Férias</h3>
              <p className="text-xs text-gray-400 font-bold uppercase mt-0.5">Selecione o colaborador e o período de descanso</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase block mb-1">Funcionário *</label>
                <select
                  value={form.employeeId}
                  onChange={e => setForm({ ...form, employeeId: e.target.value })}
                  className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl font-bold text-gray-800 text-xs outline-none focus:bg-white cursor-pointer"
                >
                  {employees.map(emp => (
                    <option key={emp.id} value={emp.id}>
                      {emp.name} ({emp.role})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-black text-gray-400 uppercase block mb-1">Data Início *</label>
                  <input
                    type="date"
                    required
                    value={form.startDate}
                    onChange={e => setForm({ ...form, startDate: e.target.value })}
                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl font-bold text-gray-800 text-xs outline-none focus:bg-white"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-black text-gray-400 uppercase block mb-1">Data Término *</label>
                  <input
                    type="date"
                    required
                    value={form.endDate}
                    onChange={e => setForm({ ...form, endDate: e.target.value })}
                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl font-bold text-gray-800 text-xs outline-none focus:bg-white"
                  />
                </div>
              </div>

              <div className="bg-indigo-50/70 p-3 rounded-xl text-xs text-indigo-900 flex justify-between items-center font-bold">
                <span>Duração Calculada:</span>
                <span className="text-sm font-black">{calculateDays(form.startDate, form.endDate)} Dias</span>
              </div>

              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase block mb-1">Observações / Substituto</label>
                <input
                  type="text"
                  value={form.notes}
                  onChange={e => setForm({ ...form, notes: e.target.value })}
                  placeholder="Ex: Tarefas assumidas pelo Prof. Manuel"
                  className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl font-bold text-gray-800 text-xs outline-none focus:bg-white"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-5 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl font-black text-xs uppercase"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-6 py-3 bg-gray-900 hover:bg-black text-white rounded-xl font-black text-xs uppercase tracking-wider shadow-md"
                >
                  Salvar Férias
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
