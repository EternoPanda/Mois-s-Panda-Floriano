import React, { useState } from 'react';
import { Bell, Plus, Trash, Megaphone, Send, Calendar } from 'lucide-react';
import { RH_Announcement } from './RhTypes';

interface RhAnnouncementsTabProps {
  announcements: RH_Announcement[];
  currentUser: any;
  onSaveAnnouncement: (a: RH_Announcement) => void;
  onDeleteAnnouncement: (id: string) => void;
}

export const RhAnnouncementsTab: React.FC<RhAnnouncementsTabProps> = ({
  announcements,
  currentUser,
  onSaveAnnouncement,
  onDeleteAnnouncement
}) => {
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState<Partial<RH_Announcement>>({
    title: '',
    content: '',
    targetDept: 'ALL',
    isUrgent: false
  });

  const handleOpenCreate = () => {
    setForm({
      id: `ann-${Date.now()}`,
      title: '',
      content: '',
      targetDept: 'ALL',
      isUrgent: false
    });
    setShowModal(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title || !form.content) return;
    const newAnn: RH_Announcement = {
      id: form.id || `ann-${Date.now()}`,
      title: form.title,
      content: form.content,
      date: new Date().toISOString().split('T')[0],
      author: currentUser?.name || 'Direção de Recursos Humanos',
      targetDept: form.targetDept || 'ALL',
      isUrgent: !!form.isUrgent
    };
    onSaveAnnouncement(newAnn);
    setShowModal(false);
  };

  return (
    <div className="space-y-6 animate-fade-in" id="rh-announcements-tab">
      {/* HEADER */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-[2rem] border border-gray-100 shadow-xl">
        <div>
          <h2 className="text-xl font-black text-gray-900 uppercase tracking-tight">Comunicados & Circulares Internas</h2>
          <p className="text-xs text-gray-400 font-bold uppercase mt-0.5">
            Avisos de serviço, deliberações e memorandos institucionais
          </p>
        </div>
        <button
          onClick={handleOpenCreate}
          className="px-5 py-2.5 bg-gray-900 hover:bg-black text-white text-xs font-black uppercase rounded-xl transition-all shadow-md flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" /> + Emitir Comunicado
        </button>
      </div>

      {/* ANNOUNCEMENTS FEED */}
      <div className="space-y-4">
        {announcements.length === 0 ? (
          <div className="bg-white p-12 rounded-[2rem] border border-gray-100 text-center text-gray-400">
            <Megaphone className="w-12 h-12 mx-auto mb-2 opacity-50" />
            <p className="text-sm font-bold">Nenhum comunicado ativo no momento.</p>
          </div>
        ) : (
          announcements.map(ann => (
            <div
              key={ann.id}
              className={`bg-white p-6 rounded-[2rem] border shadow-xl space-y-3 transition-all ${
                ann.isUrgent ? 'border-red-200 ring-2 ring-red-100' : 'border-gray-100'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b pb-3 border-gray-100">
                <div className="flex items-center gap-2.5">
                  <div className={`p-2.5 rounded-2xl ${ann.isUrgent ? 'bg-red-500 text-white' : 'bg-indigo-50 text-indigo-600'}`}>
                    <Megaphone className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-black text-gray-900 text-base uppercase leading-tight">{ann.title}</h4>
                      {ann.isUrgent && (
                        <span className="bg-red-500 text-white text-[9px] font-black uppercase px-2 py-0.5 rounded-full animate-pulse">
                          Urgente
                        </span>
                      )}
                    </div>
                    <p className="text-[10px] text-gray-400 font-bold uppercase mt-0.5">
                      Por: <span className="text-gray-800">{ann.author}</span> • Destinatários:{' '}
                      <span className="text-indigo-600 font-black">{ann.targetDept === 'ALL' ? 'Todos os Departamentos' : ann.targetDept}</span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 self-end sm:self-center">
                  <span className="text-xs text-gray-400 font-bold flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" /> {ann.date}
                  </span>
                  <button
                    onClick={() => onDeleteAnnouncement(ann.id)}
                    className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-all"
                    title="Excluir Comunicado"
                  >
                    <Trash className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="text-xs text-gray-700 leading-relaxed whitespace-pre-wrap font-medium pt-1">
                {ann.content}
              </div>
            </div>
          ))
        )}
      </div>

      {/* CREATE ANNOUNCEMENT MODAL */}
      {showModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-white rounded-[2.5rem] shadow-2xl border border-gray-100 max-w-lg w-full p-8 relative space-y-6">
            <div>
              <h3 className="text-lg font-black text-gray-900 uppercase tracking-tight">Novo Comunicado Interno</h3>
              <p className="text-xs text-gray-400 font-bold uppercase mt-0.5">Dissemine diretrizes e informações à equipa</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase block mb-1">Título do Comunicado *</label>
                <input
                  type="text"
                  required
                  value={form.title || ''}
                  onChange={e => setForm({ ...form, title: e.target.value })}
                  placeholder="Ex: Reunião Geral de Planeamento Pedagógico"
                  className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl font-bold text-gray-800 text-xs outline-none focus:bg-white"
                />
              </div>

              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase block mb-1">Público-Alvo</label>
                <select
                  value={form.targetDept}
                  onChange={e => setForm({ ...form, targetDept: e.target.value })}
                  className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl font-bold text-gray-800 text-xs outline-none focus:bg-white cursor-pointer"
                >
                  <option value="ALL">📢 Todos os Departamentos e Colaboradores</option>
                  <option value="Docência">Docência / Professores</option>
                  <option value="Administrativo">Secretaria & Administração</option>
                  <option value="Direção">Direção e Coordenações</option>
                </select>
              </div>

              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase block mb-1">Conteúdo da Mensagem *</label>
                <textarea
                  required
                  rows={5}
                  value={form.content || ''}
                  onChange={e => setForm({ ...form, content: e.target.value })}
                  placeholder="Escreva os detalhes, datas, orientações..."
                  className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl font-bold text-gray-800 text-xs outline-none focus:bg-white"
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="urgent"
                  checked={form.isUrgent}
                  onChange={e => setForm({ ...form, isUrgent: e.target.checked })}
                  className="w-4 h-4 rounded text-red-600 cursor-pointer"
                />
                <label htmlFor="urgent" className="text-xs font-bold text-red-600 cursor-pointer">
                  Marcar como Comunicado Urgente / Alta Prioridade
                </label>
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
                  className="px-6 py-3 bg-gray-900 hover:bg-black text-white rounded-xl font-black text-xs uppercase tracking-wider shadow-md flex items-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" /> Publicar Circular
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
