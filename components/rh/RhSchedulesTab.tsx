import React, { useState } from 'react';
import { Clock, Plus, Edit, Trash, Users } from 'lucide-react';
import { WorkSchedule, RH_Employee } from './RhTypes';

interface RhSchedulesTabProps {
  schedules: WorkSchedule[];
  employees: RH_Employee[];
  onSaveSchedule: (sch: WorkSchedule) => void;
  onDeleteSchedule: (id: string, name: string) => void;
}

export const RhSchedulesTab: React.FC<RhSchedulesTabProps> = ({
  schedules,
  employees,
  onSaveSchedule,
  onDeleteSchedule
}) => {
  const [showModal, setShowModal] = useState(false);
  const [editingSch, setEditingSch] = useState<WorkSchedule | null>(null);
  const [form, setForm] = useState<Partial<WorkSchedule>>({
    name: '',
    entry: '07:30',
    exit: '15:30',
    interval: '12:00-13:00',
    workDays: ['Seg', 'Ter', 'Qua', 'Qui', 'Sex'],
    shift: 'Geral',
    toleranceMinutes: 15
  });

  const handleOpenCreate = () => {
    setEditingSch(null);
    setForm({
      id: `sch-${Date.now()}`,
      name: '',
      entry: '07:30',
      exit: '15:30',
      interval: '12:00-13:00',
      workDays: ['Seg', 'Ter', 'Qua', 'Qui', 'Sex'],
      shift: 'Geral',
      toleranceMinutes: 15
    });
    setShowModal(true);
  };

  const handleOpenEdit = (sch: WorkSchedule) => {
    setEditingSch(sch);
    setForm(sch);
    setShowModal(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.entry || !form.exit) return;
    const newSch: WorkSchedule = {
      id: editingSch ? editingSch.id : form.id || `sch-${Date.now()}`,
      name: form.name,
      entry: form.entry,
      exit: form.exit,
      interval: form.interval || '12:00-13:00',
      workDays: form.workDays || ['Seg', 'Ter', 'Qua', 'Qui', 'Sex'],
      shift: form.shift || 'Geral',
      toleranceMinutes: Number(form.toleranceMinutes) || 15
    };
    onSaveSchedule(newSch);
    setShowModal(false);
  };

  const toggleDay = (day: string) => {
    const current = form.workDays || [];
    if (current.includes(day)) {
      setForm({ ...form, workDays: current.filter(d => d !== day) });
    } else {
      setForm({ ...form, workDays: [...current, day] });
    }
  };

  const daysList = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];

  return (
    <div className="space-y-6 animate-fade-in" id="rh-schedules-tab">
      {/* HEADER */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-[2rem] border border-gray-100 shadow-xl">
        <div>
          <h2 className="text-xl font-black text-gray-900 uppercase tracking-tight">Horários & Escalas de Trabalho</h2>
          <p className="text-xs text-gray-400 font-bold uppercase mt-0.5">
            Configuração de turnos, jornadas e tolerâncias de pontualidade
          </p>
        </div>
        <button
          onClick={handleOpenCreate}
          className="px-5 py-2.5 bg-gray-900 hover:bg-black text-white text-xs font-black uppercase rounded-xl transition-all shadow-md flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" /> + Adicionar Nova Escala
        </button>
      </div>

      {/* SCHEDULE CARDS GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {schedules.map(sch => {
          const assignedEmps = employees.filter(e => e.workScheduleId === sch.id);
          return (
            <div
              key={sch.id}
              className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-xl space-y-4 hover:shadow-2xl transition-all flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-[10px] bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full font-black uppercase">
                      {sch.shift}
                    </span>
                    <h4 className="font-bold text-gray-900 text-sm uppercase mt-2">{sch.name}</h4>
                  </div>
                  <span className="text-xs bg-slate-100 text-slate-800 px-3 py-1 rounded-full font-black">
                    {assignedEmps.length} Alocados
                  </span>
                </div>

                <div className="space-y-2 text-xs text-gray-600 bg-gray-50/80 p-4 rounded-2xl border border-gray-100">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400 font-bold uppercase text-[10px]">Entrada:</span>
                    <strong className="text-gray-900 font-black text-xs">{sch.entry}</strong>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400 font-bold uppercase text-[10px]">Saída:</span>
                    <strong className="text-gray-900 font-black text-xs">{sch.exit}</strong>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400 font-bold uppercase text-[10px]">Intervalo:</span>
                    <span className="font-bold text-gray-700">{sch.interval}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400 font-bold uppercase text-[10px]">Tolerância:</span>
                    <span className="font-bold text-amber-600">{sch.toleranceMinutes || 15} min</span>
                  </div>
                  <div className="pt-2 border-t border-gray-200">
                    <span className="text-[10px] text-gray-400 font-bold uppercase block mb-1">Dias de Trabalho:</span>
                    <div className="flex flex-wrap gap-1">
                      {sch.workDays.map(d => (
                        <span key={d} className="px-2 py-0.5 bg-white border border-gray-200 rounded text-[9px] font-black text-indigo-600 uppercase">
                          {d}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex justify-end gap-2 pt-3 border-t border-gray-100">
                <button
                  onClick={() => handleOpenEdit(sch)}
                  className="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl text-[10px] font-black uppercase flex items-center gap-1 transition-all"
                >
                  <Edit className="w-3 h-3" /> Editar
                </button>
                <button
                  onClick={() => onDeleteSchedule(sch.id, sch.name)}
                  className="px-3 py-1.5 bg-red-50 hover:bg-red-100 text-red-600 rounded-xl text-[10px] font-black uppercase transition-all"
                >
                  <Trash className="w-3 h-3" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* CREATE/EDIT SCHEDULE MODAL */}
      {showModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-white rounded-[2.5rem] shadow-2xl border border-gray-100 max-w-md w-full p-8 relative space-y-6">
            <div>
              <h3 className="text-lg font-black text-gray-900 uppercase tracking-tight">
                {editingSch ? 'Editar Escala de Trabalho' : 'Nova Escala de Trabalho'}
              </h3>
              <p className="text-xs text-gray-400 font-bold uppercase mt-0.5">
                Defina o turno, horários de entrada e saída
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase block mb-1">Nome da Escala *</label>
                <input
                  type="text"
                  required
                  value={form.name || ''}
                  onChange={e => setForm({ ...form, name: e.target.value })}
                  placeholder="Ex: Turno Geral Administrativo, Turno Docente Manhã"
                  className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl font-bold text-gray-800 text-xs outline-none focus:bg-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-black text-gray-400 uppercase block mb-1">Turno</label>
                  <select
                    value={form.shift || 'Geral'}
                    onChange={e => setForm({ ...form, shift: e.target.value as any })}
                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl font-bold text-gray-800 text-xs outline-none focus:bg-white cursor-pointer"
                  >
                    <option value="Manhã">Manhã</option>
                    <option value="Tarde">Tarde</option>
                    <option value="Noite">Noite</option>
                    <option value="Geral">Geral</option>
                    <option value="Integral">Integral</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-black text-gray-400 uppercase block mb-1">Tolerância (min)</label>
                  <input
                    type="number"
                    value={form.toleranceMinutes || 15}
                    onChange={e => setForm({ ...form, toleranceMinutes: Number(e.target.value) })}
                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl font-bold text-gray-800 text-xs outline-none focus:bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-black text-gray-400 uppercase block mb-1">Entrada *</label>
                  <input
                    type="time"
                    required
                    value={form.entry || '07:30'}
                    onChange={e => setForm({ ...form, entry: e.target.value })}
                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl font-bold text-gray-800 text-xs outline-none focus:bg-white"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-black text-gray-400 uppercase block mb-1">Saída *</label>
                  <input
                    type="time"
                    required
                    value={form.exit || '15:30'}
                    onChange={e => setForm({ ...form, exit: e.target.value })}
                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl font-bold text-gray-800 text-xs outline-none focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase block mb-1">Intervalo / Almoço</label>
                <input
                  type="text"
                  value={form.interval || '12:00-13:00'}
                  onChange={e => setForm({ ...form, interval: e.target.value })}
                  placeholder="Ex: 12:00-13:00"
                  className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl font-bold text-gray-800 text-xs outline-none focus:bg-white"
                />
              </div>

              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase block mb-1.5">Dias de Trabalho</label>
                <div className="flex flex-wrap gap-1.5">
                  {daysList.map(day => {
                    const isSelected = (form.workDays || []).includes(day);
                    return (
                      <button
                        type="button"
                        key={day}
                        onClick={() => toggleDay(day)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                          isSelected ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        }`}
                      >
                        {day}
                      </button>
                    );
                  })}
                </div>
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
                  Salvar Escala
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
