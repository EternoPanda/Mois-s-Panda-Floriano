import React, { useState } from 'react';
import { FileText, Plus, Check, X, Download } from 'lucide-react';
import { LeaveRecord, RH_Employee } from './RhTypes';

interface RhLeavesTabProps {
  leaves: LeaveRecord[];
  employees: RH_Employee[];
  onSaveLeave: (leave: LeaveRecord) => void;
  onToggleApproval: (id: string) => void;
}

export const RhLeavesTab: React.FC<RhLeavesTabProps> = ({
  leaves,
  employees,
  onSaveLeave,
  onToggleApproval
}) => {
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState<Partial<LeaveRecord>>({
    employeeId: employees[0]?.id || '',
    type: 'Médica',
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    reason: '',
    approved: true
  });

  const handleOpenCreate = () => {
    setForm({
      employeeId: employees[0]?.id || '',
      type: 'Médica',
      startDate: new Date().toISOString().split('T')[0],
      endDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      reason: '',
      approved: true
    });
    setShowModal(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.employeeId || !form.startDate || !form.endDate || !form.reason) return;
    const newLeave: LeaveRecord = {
      id: `leave-${Date.now()}`,
      employeeId: form.employeeId,
      type: form.type || 'Médica',
      startDate: form.startDate,
      endDate: form.endDate,
      reason: form.reason,
      approved: form.approved ?? true
    };
    onSaveLeave(newLeave);
    setShowModal(false);
  };

  return (
    <div className="space-y-6 animate-fade-in" id="rh-leaves-tab">
      {/* HEADER */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-[2rem] border border-gray-100 shadow-xl">
        <div>
          <h2 className="text-xl font-black text-gray-900 uppercase tracking-tight">Histórico de Licenças & Afastamentos</h2>
          <p className="text-xs text-gray-400 font-bold uppercase mt-0.5">
            Licenças médicas, maternidade/paternidade, luto e justificações legais
          </p>
        </div>
        <button
          onClick={handleOpenCreate}
          className="px-5 py-2.5 bg-gray-900 hover:bg-black text-white text-xs font-black uppercase rounded-xl transition-all shadow-md flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" /> + Registar Licença
        </button>
      </div>

      {/* LEAVES LIST */}
      <div className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-xl space-y-4">
        {leaves.length === 0 ? (
          <div className="text-center py-12 text-gray-400">
            <FileText className="w-12 h-12 mx-auto mb-2 opacity-50" />
            <p className="text-sm font-bold">Nenhum registo de licença encontrado.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {leaves.map(l => {
              const emp = employees.find(e => e.id === l.employeeId);
              return (
                <div
                  key={l.id}
                  className="p-5 bg-gray-50 border border-gray-100 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] bg-red-100 text-red-800 px-3 py-1 rounded-full font-black uppercase">
                        Licença {l.type}
                      </span>
                      <span className="text-xs text-gray-400 font-bold">
                        {l.startDate} até {l.endDate}
                      </span>
                    </div>

                    <h4 className="font-bold text-gray-900 text-sm uppercase">{emp?.name || 'Funcionário'}</h4>
                    <p className="text-[10px] text-indigo-600 font-bold uppercase">
                      {emp?.role} • {emp?.employeeNum}
                    </p>
                    <p className="text-xs text-gray-600 font-medium">
                      Motivo: <strong className="text-gray-800">{l.reason}</strong>
                    </p>
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-center">
                    <span
                      className={`text-[9px] font-black uppercase px-3 py-1 rounded-full ${
                        l.approved ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {l.approved ? 'Aprovada' : 'Sob Análise'}
                    </span>

                    <button
                      onClick={() => onToggleApproval(l.id)}
                      className={`px-3 py-1.5 rounded-xl text-[10px] font-black uppercase transition-all ${
                        l.approved
                          ? 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                          : 'bg-emerald-600 text-white hover:bg-emerald-700'
                      }`}
                    >
                      {l.approved ? 'Reverter' : 'Aprovar'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* CREATE LEAVE MODAL */}
      {showModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-white rounded-[2.5rem] shadow-2xl border border-gray-100 max-w-md w-full p-8 relative space-y-6">
            <div>
              <h3 className="text-lg font-black text-gray-900 uppercase tracking-tight">Registo de Licença</h3>
              <p className="text-xs text-gray-400 font-bold uppercase mt-0.5">Informe o tipo de afastamento e o período</p>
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

              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase block mb-1">Tipo de Licença *</label>
                <select
                  value={form.type}
                  onChange={e => setForm({ ...form, type: e.target.value as any })}
                  className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl font-bold text-gray-800 text-xs outline-none focus:bg-white cursor-pointer"
                >
                  <option value="Médica">Médica (Baixa de Saúde)</option>
                  <option value="Maternidade">Maternidade</option>
                  <option value="Paternidade">Paternidade</option>
                  <option value="Luto">Luto</option>
                  <option value="Estudo">Estudo / Formação Externa</option>
                  <option value="Sem Vencimento">Licença Sem Vencimento</option>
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
                  <label className="text-[10px] font-black text-gray-400 uppercase block mb-1">Data Fim *</label>
                  <input
                    type="date"
                    required
                    value={form.endDate}
                    onChange={e => setForm({ ...form, endDate: e.target.value })}
                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl font-bold text-gray-800 text-xs outline-none focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase block mb-1">Motivo / Fundamentação *</label>
                <textarea
                  required
                  rows={3}
                  value={form.reason || ''}
                  onChange={e => setForm({ ...form, reason: e.target.value })}
                  placeholder="Ex: Baixa médica passada pelo Hospital Geral..."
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
                  Salvar Licença
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
