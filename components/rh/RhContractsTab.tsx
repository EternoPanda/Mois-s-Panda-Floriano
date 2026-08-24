import React, { useState } from 'react';
import { FileText, Plus, AlertTriangle, CheckCircle, Clock, Download, RefreshCw } from 'lucide-react';
import { RH_Contract, RH_Employee } from './RhTypes';

interface RhContractsTabProps {
  contracts: RH_Contract[];
  employees: RH_Employee[];
  onSaveContract: (con: RH_Contract) => void;
  onRenewContract: (id: string, newEndDate: string, newSalary?: number) => void;
}

export const RhContractsTab: React.FC<RhContractsTabProps> = ({
  contracts,
  employees,
  onSaveContract,
  onRenewContract
}) => {
  const [showModal, setShowModal] = useState(false);
  const [showRenewModal, setShowRenewModal] = useState(false);
  const [selectedCon, setSelectedCon] = useState<RH_Contract | null>(null);

  const [form, setForm] = useState<Partial<RH_Contract>>({
    employeeId: employees[0]?.id || '',
    type: 'Efetivo',
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000 * 3).toISOString().split('T')[0],
    salary: 180000,
    status: 'Ativo',
    notes: 'Contrato padrão de trabalho'
  });

  const [renewForm, setRenewForm] = useState({
    newEndDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    newSalary: 200000
  });

  const handleOpenCreate = () => {
    setForm({
      employeeId: employees[0]?.id || '',
      type: 'Efetivo',
      startDate: new Date().toISOString().split('T')[0],
      endDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000 * 3).toISOString().split('T')[0],
      salary: 180000,
      status: 'Ativo',
      notes: 'Contrato padrão de trabalho'
    });
    setShowModal(true);
  };

  const handleOpenRenew = (con: RH_Contract) => {
    setSelectedCon(con);
    setRenewForm({
      newEndDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      newSalary: con.salary || 180000
    });
    setShowRenewModal(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.employeeId || !form.startDate || !form.endDate) return;
    const newCon: RH_Contract = {
      id: `con-${Date.now()}`,
      employeeId: form.employeeId,
      type: form.type || 'Efetivo',
      startDate: form.startDate,
      endDate: form.endDate,
      salary: Number(form.salary) || 150000,
      status: form.status || 'Ativo',
      notes: form.notes
    };
    onSaveContract(newCon);
    setShowModal(false);
  };

  const handleSaveRenew = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCon) return;
    onRenewContract(selectedCon.id, renewForm.newEndDate, renewForm.newSalary);
    setShowRenewModal(false);
  };

  const now = new Date().getTime();

  return (
    <div className="space-y-6 animate-fade-in" id="rh-contracts-tab">
      {/* HEADER */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-[2rem] border border-gray-100 shadow-xl">
        <div>
          <h2 className="text-xl font-black text-gray-900 uppercase tracking-tight">Monitorização de Contratos de Trabalho</h2>
          <p className="text-xs text-gray-400 font-bold uppercase mt-0.5">
            Gestão de vínculos laborais, vigências, renovações e prazos
          </p>
        </div>
        <button
          onClick={handleOpenCreate}
          className="px-5 py-2.5 bg-gray-900 hover:bg-black text-white text-xs font-black uppercase rounded-xl transition-all shadow-md flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" /> + Novo Contrato
        </button>
      </div>

      {/* CONTRACTS LIST */}
      <div className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-xl space-y-4">
        <div className="space-y-3">
          {contracts.map(con => {
            const emp = employees.find(e => e.id === con.employeeId);
            const endTime = new Date(con.endDate).getTime();
            const daysLeft = Math.round((endTime - now) / (1000 * 60 * 60 * 24));
            const isExpiringSoon = daysLeft > 0 && daysLeft <= 60;
            const isExpired = daysLeft <= 0;

            return (
              <div
                key={con.id}
                className={`p-5 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                  isExpired
                    ? 'bg-red-50/60 border-red-200'
                    : isExpiringSoon
                    ? 'bg-amber-50/60 border-amber-200'
                    : 'bg-gray-50 border-gray-100 hover:bg-gray-100/60'
                }`}
              >
                <div className="flex items-center gap-3.5">
                  <span className="text-2xl p-2.5 bg-white rounded-2xl shadow-sm">📜</span>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-bold text-gray-900 text-sm uppercase">{emp?.name || 'Funcionário'}</h4>
                      <span className="text-[9px] font-black uppercase px-2.5 py-0.5 bg-indigo-100 text-indigo-800 rounded-full">
                        {con.type}
                      </span>
                    </div>

                    <p className="text-[10px] text-gray-500 font-bold uppercase mt-0.5">
                      {emp?.role} • Nº: {emp?.employeeNum} • Remuneração: {(con.salary || 180000).toLocaleString()} Kz
                    </p>

                    <p className="text-xs text-gray-600 font-medium mt-1">
                      Vigência: <strong className="text-gray-800">{con.startDate}</strong> até{' '}
                      <strong className="text-gray-800">{con.endDate}</strong>
                    </p>

                    {isExpired ? (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-red-600 mt-1">
                        <AlertTriangle className="w-3 h-3" /> Contrato Expirado
                      </span>
                    ) : isExpiringSoon ? (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-700 mt-1">
                        <Clock className="w-3 h-3" /> Expira em {daysLeft} dias
                      </span>
                    ) : null}
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-center">
                  <span
                    className={`text-[9px] font-black uppercase px-3 py-1 rounded-full ${
                      isExpired ? 'bg-red-200 text-red-800' : 'bg-emerald-100 text-emerald-800'
                    }`}
                  >
                    {isExpired ? 'Caducado' : 'Vigente'}
                  </span>

                  <button
                    onClick={() => handleOpenRenew(con)}
                    className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-[10px] font-black uppercase transition-all shadow-sm flex items-center gap-1"
                  >
                    <RefreshCw className="w-3 h-3" /> Renovar
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* NEW CONTRACT MODAL */}
      {showModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-white rounded-[2.5rem] shadow-2xl border border-gray-100 max-w-md w-full p-8 relative space-y-6">
            <div>
              <h3 className="text-lg font-black text-gray-900 uppercase tracking-tight">Novo Contrato de Trabalho</h3>
              <p className="text-xs text-gray-400 font-bold uppercase mt-0.5">Selecione o colaborador e os termos do vínculo</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase block mb-1">Colaborador *</label>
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
                  <label className="text-[10px] font-black text-gray-400 uppercase block mb-1">Tipo de Vínculo</label>
                  <select
                    value={form.type}
                    onChange={e => setForm({ ...form, type: e.target.value as any })}
                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl font-bold text-gray-800 text-xs outline-none focus:bg-white cursor-pointer"
                  >
                    <option value="Efetivo">Efetivo (Sem Termo)</option>
                    <option value="Temporário">Temporário (A Termo)</option>
                    <option value="Estágio">Estágio Probatório</option>
                    <option value="Prestação Serviços">Prestação de Serviços</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-black text-gray-400 uppercase block mb-1">Salário Contratual (Kz)</label>
                  <input
                    type="number"
                    value={form.salary || 180000}
                    onChange={e => setForm({ ...form, salary: Number(e.target.value) })}
                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl font-bold text-gray-800 text-xs outline-none focus:bg-white"
                  />
                </div>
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

              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase block mb-1">Observações / Cláusulas</label>
                <input
                  type="text"
                  value={form.notes || ''}
                  onChange={e => setForm({ ...form, notes: e.target.value })}
                  placeholder="Ex: Renovável por acordo mútuo"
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
                  Criar Contrato
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* RENEW MODAL */}
      {showRenewModal && selectedCon && (
        <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-white rounded-[2.5rem] shadow-2xl border border-gray-100 max-w-md w-full p-8 relative space-y-6">
            <div>
              <h3 className="text-lg font-black text-gray-900 uppercase tracking-tight">Renovação de Contrato</h3>
              <p className="text-xs text-indigo-600 font-bold uppercase mt-0.5">
                {employees.find(e => e.id === selectedCon.employeeId)?.name}
              </p>
            </div>

            <form onSubmit={handleSaveRenew} className="space-y-4">
              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase block mb-1">Nova Data de Término *</label>
                <input
                  type="date"
                  required
                  value={renewForm.newEndDate}
                  onChange={e => setRenewForm({ ...renewForm, newEndDate: e.target.value })}
                  className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl font-bold text-gray-800 text-xs outline-none focus:bg-white"
                />
              </div>

              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase block mb-1">Salário Atualizado (Kz)</label>
                <input
                  type="number"
                  value={renewForm.newSalary}
                  onChange={e => setRenewForm({ ...renewForm, newSalary: Number(e.target.value) })}
                  className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl font-bold text-gray-800 text-xs outline-none focus:bg-white"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t">
                <button
                  type="button"
                  onClick={() => setShowRenewModal(false)}
                  className="px-5 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl font-black text-xs uppercase"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-black text-xs uppercase tracking-wider shadow-md"
                >
                  Efetivar Renovação
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
