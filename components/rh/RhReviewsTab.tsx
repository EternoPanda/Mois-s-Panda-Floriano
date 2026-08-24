import React, { useState } from 'react';
import { Award, Plus, Star, Download, Trash, User } from 'lucide-react';
import { PerformanceReview, RH_Employee } from './RhTypes';

interface RhReviewsTabProps {
  reviews: PerformanceReview[];
  employees: RH_Employee[];
  currentUser: any;
  onSaveReview: (rev: PerformanceReview) => void;
  onDeleteReview: (id: string) => void;
}

export const RhReviewsTab: React.FC<RhReviewsTabProps> = ({
  reviews,
  employees,
  currentUser,
  onSaveReview,
  onDeleteReview
}) => {
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    employeeId: employees[0]?.id || '',
    responsibility: 5,
    punctuality: 4,
    organization: 5,
    relationships: 4,
    technicalCompetence: 5,
    comments: 'Excelente desempenho e dedicação no cumprimento das tarefas letivas e institucionais.',
    goals: 'Participar na próxima formação em novas tecnologias'
  });

  const calculateFinalGrade = (resp: number, punct: number, org: number, rel: number, tech: number) => {
    return Number(((resp + punct + org + rel + tech) / 5).toFixed(1));
  };

  const handleOpenCreate = () => {
    setForm({
      employeeId: employees[0]?.id || '',
      responsibility: 5,
      punctuality: 4,
      organization: 5,
      relationships: 4,
      technicalCompetence: 5,
      comments: 'Excelente desempenho e dedicação no cumprimento das tarefas letivas e institucionais.',
      goals: 'Participar na próxima formação em novas tecnologias'
    });
    setShowModal(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.employeeId || !form.comments) return;
    const finalGrade = calculateFinalGrade(
      form.responsibility,
      form.punctuality,
      form.organization,
      form.relationships,
      form.technicalCompetence
    );

    const newRev: PerformanceReview = {
      id: `rev-${Date.now()}`,
      employeeId: form.employeeId,
      date: new Date().toISOString().split('T')[0],
      reviewer: currentUser?.name || 'Direção de RH',
      responsibility: form.responsibility,
      punctuality: form.punctuality,
      organization: form.organization,
      relationships: form.relationships,
      technicalCompetence: form.technicalCompetence,
      overall: Math.round(finalGrade),
      finalGrade,
      comments: form.comments,
      goals: form.goals
    };

    onSaveReview(newRev);
    setShowModal(false);
  };

  const exportReviewsCSV = () => {
    const headers = ['Data', 'Colaborador', 'Cargo', 'Avaliador', 'Nota Final (1-5)', 'Responsabilidade', 'Pontualidade', 'Organização', 'Relacionamento', 'Competência Técnica', 'Comentários'];
    const rows = reviews.map(r => {
      const emp = employees.find(e => e.id === r.employeeId);
      return [
        r.date,
        `"${emp?.name || 'Colaborador'}"`,
        `"${emp?.role || ''}"`,
        `"${r.reviewer}"`,
        r.finalGrade,
        r.responsibility,
        r.punctuality,
        r.organization,
        r.relationships,
        r.technicalCompetence || 5,
        `"${r.comments}"`
      ];
    });

    const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Avaliacoes_Desempenho_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6 animate-fade-in" id="rh-reviews-tab">
      {/* HEADER */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-[2rem] border border-gray-100 shadow-xl">
        <div>
          <h2 className="text-xl font-black text-gray-900 uppercase tracking-tight">Avaliações de Desempenho Escolar</h2>
          <p className="text-xs text-gray-400 font-bold uppercase mt-0.5">
            Acompanhamento contínuo de competências, assiduidade, mérito e metas
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={exportReviewsCSV}
            className="px-4 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-black uppercase rounded-xl transition-all flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" /> CSV
          </button>
          <button
            onClick={handleOpenCreate}
            className="px-5 py-2.5 bg-gray-900 hover:bg-black text-white text-xs font-black uppercase rounded-xl transition-all shadow-md flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" /> + Nova Avaliação
          </button>
        </div>
      </div>

      {/* REVIEWS GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {reviews.map(rev => {
          const emp = employees.find(e => e.id === rev.employeeId);
          return (
            <div
              key={rev.id}
              className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-xl space-y-4 hover:shadow-2xl transition-all flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex justify-between items-start border-b pb-3">
                  <div className="flex items-center gap-3">
                    <img src={emp?.photoUrl} alt="" className="w-10 h-10 rounded-xl object-cover" />
                    <div>
                      <h4 className="font-bold text-gray-900 text-sm uppercase">{emp?.name || 'Funcionário'}</h4>
                      <p className="text-[10px] text-indigo-600 font-bold uppercase">{emp?.role}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center gap-1 justify-end text-amber-500">
                      <Star className="w-4 h-4 fill-amber-400" />
                      <span className="text-xl font-black text-gray-900">{rev.finalGrade}</span>
                    </div>
                    <p className="text-[8px] text-gray-400 font-black uppercase">Média Final (1-5)</p>
                  </div>
                </div>

                {/* Criteria breakdown */}
                <div className="grid grid-cols-2 gap-2 text-xs bg-gray-50/70 p-3 rounded-xl">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Responsabilidade:</span>
                    <strong className="text-gray-900">{rev.responsibility}/5</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Pontualidade:</span>
                    <strong className="text-gray-900">{rev.punctuality}/5</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Organização:</span>
                    <strong className="text-gray-900">{rev.organization}/5</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Relacionamento:</span>
                    <strong className="text-gray-900">{rev.relationships}/5</strong>
                  </div>
                  <div className="flex justify-between col-span-2">
                    <span className="text-gray-500">Competência Técnica:</span>
                    <strong className="text-gray-900">{rev.technicalCompetence || 5}/5</strong>
                  </div>
                </div>

                <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 text-xs italic text-gray-700">
                  "{rev.comments}"
                </div>

                {rev.goals && (
                  <div className="text-xs text-indigo-700 bg-indigo-50/60 p-2.5 rounded-xl font-medium">
                    🎯 <strong>Metas acordadas:</strong> {rev.goals}
                  </div>
                )}
              </div>

              <div className="flex justify-between items-center text-[10px] text-gray-400 font-bold border-t pt-3">
                <span>Avaliador: {rev.reviewer}</span>
                <div className="flex items-center gap-2">
                  <span>Data: {rev.date}</span>
                  <button
                    onClick={() => onDeleteReview(rev.id)}
                    className="p-1 text-red-500 hover:bg-red-50 rounded"
                    title="Excluir Avaliação"
                  >
                    <Trash className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* CREATE REVIEW MODAL */}
      {showModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-white rounded-[2.5rem] shadow-2xl border border-gray-100 max-w-lg w-full p-8 relative space-y-6">
            <div>
              <h3 className="text-lg font-black text-gray-900 uppercase tracking-tight">Nova Avaliação de Desempenho</h3>
              <p className="text-xs text-gray-400 font-bold uppercase mt-0.5">Atribua notas de 1 a 5 para cada competência</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase block mb-1">Colaborador Avaliado *</label>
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

              {/* CRITERIA RATINGS */}
              <div className="space-y-3 bg-gray-50 p-4 rounded-2xl">
                {[
                  { key: 'responsibility', label: '1. Responsabilidade & Comprometimento' },
                  { key: 'punctuality', label: '2. Pontualidade & Assiduidade' },
                  { key: 'organization', label: '3. Organização & Planeamento' },
                  { key: 'relationships', label: '4. Relacionamento Interpessoal & Trabalho em Equipa' },
                  { key: 'technicalCompetence', label: '5. Competência Técnica / Pedagógica' }
                ].map(item => (
                  <div key={item.key} className="flex justify-between items-center">
                    <span className="text-xs font-bold text-gray-700">{item.label}</span>
                    <div className="flex gap-1">
                      {[1, 2, 3, 4, 5].map(star => (
                        <button
                          type="button"
                          key={star}
                          onClick={() => setForm({ ...form, [item.key]: star })}
                          className={`w-7 h-7 rounded-lg text-xs font-black transition-all ${
                            form[item.key as keyof typeof form] >= star
                              ? 'bg-amber-400 text-white'
                              : 'bg-white text-gray-400 border border-gray-200'
                          }`}
                        >
                          {star}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              <div className="bg-indigo-50 p-3 rounded-xl flex justify-between items-center text-indigo-900 font-bold text-xs">
                <span>Média Preliminar Calculada:</span>
                <span className="text-base font-black">
                  ★ {calculateFinalGrade(form.responsibility, form.punctuality, form.organization, form.relationships, form.technicalCompetence)}
                </span>
              </div>

              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase block mb-1">Comentários & Parecer *</label>
                <textarea
                  required
                  rows={2}
                  value={form.comments}
                  onChange={e => setForm({ ...form, comments: e.target.value })}
                  className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl font-bold text-gray-800 text-xs outline-none focus:bg-white"
                />
              </div>

              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase block mb-1">Metas para o Próximo Período</label>
                <input
                  type="text"
                  value={form.goals}
                  onChange={e => setForm({ ...form, goals: e.target.value })}
                  placeholder="Ex: Formação em métodos ativos, melhorar pontualidade..."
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
                  Registar Avaliação
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
