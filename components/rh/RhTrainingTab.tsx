import React, { useState } from 'react';
import { GraduationCap, Plus, Users, CheckCircle, Calendar, Trash } from 'lucide-react';
import { TrainingProgram, RH_Employee } from './RhTypes';

interface RhTrainingTabProps {
  trainings: TrainingProgram[];
  employees: RH_Employee[];
  onSaveTraining: (t: TrainingProgram) => void;
  onToggleParticipant: (trainingId: string, empId: string) => void;
  onDeleteTraining: (id: string) => void;
}

export const RhTrainingTab: React.FC<RhTrainingTabProps> = ({
  trainings,
  employees,
  onSaveTraining,
  onToggleParticipant,
  onDeleteTraining
}) => {
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState<Partial<TrainingProgram>>({
    title: '',
    instructor: '',
    date: new Date().toISOString().split('T')[0],
    hours: 20,
    status: 'Agendado',
    participants: []
  });

  const handleOpenCreate = () => {
    setForm({
      id: `tr-${Date.now()}`,
      title: '',
      instructor: '',
      date: new Date().toISOString().split('T')[0],
      hours: 20,
      status: 'Agendado',
      participants: []
    });
    setShowModal(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title || !form.instructor) return;
    const newTr: TrainingProgram = {
      id: form.id || `tr-${Date.now()}`,
      title: form.title,
      instructor: form.instructor,
      date: form.date || new Date().toISOString().split('T')[0],
      hours: Number(form.hours) || 20,
      status: form.status || 'Agendado',
      participants: form.participants || []
    };
    onSaveTraining(newTr);
    setShowModal(false);
  };

  return (
    <div className="space-y-6 animate-fade-in" id="rh-training-tab">
      {/* HEADER */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-[2rem] border border-gray-100 shadow-xl">
        <div>
          <h2 className="text-xl font-black text-gray-900 uppercase tracking-tight">Capacitação & Formação Contínua</h2>
          <p className="text-xs text-gray-400 font-bold uppercase mt-0.5">
            Workshops pedagógicos, cursos técnicos e desenvolvimento profissional
          </p>
        </div>
        <button
          onClick={handleOpenCreate}
          className="px-5 py-2.5 bg-gray-900 hover:bg-black text-white text-xs font-black uppercase rounded-xl transition-all shadow-md flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" /> + Nova Formação
        </button>
      </div>

      {/* TRAININGS GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {trainings.map(tr => (
          <div
            key={tr.id}
            className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-xl space-y-4 hover:shadow-2xl transition-all flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="flex justify-between items-start">
                <span
                  className={`text-[9px] font-black uppercase px-3 py-1 rounded-full ${
                    tr.status === 'Concluído'
                      ? 'bg-emerald-100 text-emerald-800'
                      : tr.status === 'Em Andamento'
                      ? 'bg-blue-100 text-blue-800'
                      : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {tr.status}
                </span>
                <span className="text-xs bg-slate-100 text-slate-800 px-3 py-1 rounded-full font-black">
                  {tr.hours} Horas
                </span>
              </div>

              <div>
                <h4 className="font-bold text-gray-900 text-base uppercase leading-snug">{tr.title}</h4>
                <p className="text-xs text-gray-500 font-medium mt-0.5">
                  Formador: <strong className="text-gray-800">{tr.instructor}</strong> • Data: <strong>{tr.date}</strong>
                </p>
              </div>

              {/* PARTICIPANTS LIST */}
              <div className="pt-2 border-t border-gray-50 space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-black uppercase text-gray-400">
                    Inscritos ({tr.participants.length}):
                  </span>
                </div>

                <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto">
                  {employees.map(emp => {
                    const isEnrolled = tr.participants.includes(emp.id);
                    return (
                      <button
                        type="button"
                        key={emp.id}
                        onClick={() => onToggleParticipant(tr.id, emp.id)}
                        className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all flex items-center gap-1 ${
                          isEnrolled
                            ? 'bg-indigo-600 text-white'
                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        }`}
                      >
                        {isEnrolled && <CheckCircle className="w-3 h-3 text-white" />}
                        {emp.name.split(' ')[0]}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-3 border-t border-gray-100">
              <button
                onClick={() => onDeleteTraining(tr.id)}
                className="px-3 py-1.5 bg-red-50 hover:bg-red-100 text-red-600 rounded-xl text-[10px] font-black uppercase flex items-center gap-1 transition-all"
              >
                <Trash className="w-3 h-3" /> Excluir
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* CREATE TRAINING MODAL */}
      {showModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-white rounded-[2.5rem] shadow-2xl border border-gray-100 max-w-md w-full p-8 relative space-y-6">
            <div>
              <h3 className="text-lg font-black text-gray-900 uppercase tracking-tight">Nova Formação / Ação Pedagógica</h3>
              <p className="text-xs text-gray-400 font-bold uppercase mt-0.5">Cadastre o módulo formativo</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase block mb-1">Título da Formação *</label>
                <input
                  type="text"
                  required
                  value={form.title || ''}
                  onChange={e => setForm({ ...form, title: e.target.value })}
                  placeholder="Ex: Metodologias Ativas no Ensino Secundário"
                  className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl font-bold text-gray-800 text-xs outline-none focus:bg-white"
                />
              </div>

              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase block mb-1">Formador / Entidade *</label>
                <input
                  type="text"
                  required
                  value={form.instructor || ''}
                  onChange={e => setForm({ ...form, instructor: e.target.value })}
                  placeholder="Ex: Dr. Afonso Ndala / Instituto Pedagógico"
                  className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl font-bold text-gray-800 text-xs outline-none focus:bg-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-black text-gray-400 uppercase block mb-1">Data Realização</label>
                  <input
                    type="date"
                    value={form.date}
                    onChange={e => setForm({ ...form, date: e.target.value })}
                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl font-bold text-gray-800 text-xs outline-none focus:bg-white"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-black text-gray-400 uppercase block mb-1">Carga Horária (h)</label>
                  <input
                    type="number"
                    value={form.hours || 20}
                    onChange={e => setForm({ ...form, hours: Number(e.target.value) })}
                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl font-bold text-gray-800 text-xs outline-none focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase block mb-1">Estado</label>
                <select
                  value={form.status}
                  onChange={e => setForm({ ...form, status: e.target.value as any })}
                  className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl font-bold text-gray-800 text-xs outline-none focus:bg-white cursor-pointer"
                >
                  <option value="Agendado">Agendado</option>
                  <option value="Em Andamento">Em Andamento</option>
                  <option value="Concluído">Concluído</option>
                </select>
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
                  Salvar Formação
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
