import React, { useState } from 'react';
import { Briefcase, Plus, Edit, Trash, DollarSign, Award } from 'lucide-react';
import { RH_Role, RH_Employee } from './RhTypes';

interface RhRolesTabProps {
  roles: RH_Role[];
  employees: RH_Employee[];
  onSaveRole: (role: RH_Role) => void;
  onDeleteRole: (name: string) => void;
}

export const RhRolesTab: React.FC<RhRolesTabProps> = ({
  roles,
  employees,
  onSaveRole,
  onDeleteRole
}) => {
  const [showModal, setShowModal] = useState(false);
  const [editingRole, setEditingRole] = useState<RH_Role | null>(null);
  const [form, setForm] = useState<Partial<RH_Role>>({
    name: '',
    baseSalary: 180000,
    category: 'Docência',
    requirements: 'Licenciatura ou Bacharelato'
  });

  const handleOpenCreate = () => {
    setEditingRole(null);
    setForm({
      name: '',
      baseSalary: 180000,
      category: 'Docência',
      requirements: 'Licenciatura ou Bacharelato'
    });
    setShowModal(true);
  };

  const handleOpenEdit = (role: RH_Role) => {
    setEditingRole(role);
    setForm(role);
    setShowModal(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name) return;
    const newRole: RH_Role = {
      name: form.name,
      baseSalary: Number(form.baseSalary) || 150000,
      category: form.category || 'Docência',
      requirements: form.requirements || 'Ensino Médio / Superior'
    };
    onSaveRole(newRole);
    setShowModal(false);
  };

  return (
    <div className="space-y-6 animate-fade-in" id="rh-roles-tab">
      {/* HEADER */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-[2rem] border border-gray-100 shadow-xl">
        <div>
          <h2 className="text-xl font-black text-gray-900 uppercase tracking-tight">Gestão de Cargos & Salários Base</h2>
          <p className="text-xs text-gray-400 font-bold uppercase mt-0.5">
            Definição da grelha salarial, categorias e requisitos funcionais
          </p>
        </div>
        <button
          onClick={handleOpenCreate}
          className="px-5 py-2.5 bg-gray-900 hover:bg-black text-white text-xs font-black uppercase rounded-xl transition-all shadow-md flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" /> + Criar Novo Cargo
        </button>
      </div>

      {/* ROLES TABLE */}
      <div className="bg-white p-6 rounded-[2rem] shadow-xl border border-gray-100 overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-gray-100">
              <th className="p-4 text-[10px] font-black text-gray-400 uppercase tracking-wider">Cargo / Função</th>
              <th className="p-4 text-[10px] font-black text-gray-400 uppercase tracking-wider">Categoria</th>
              <th className="p-4 text-[10px] font-black text-gray-400 uppercase tracking-wider">Salário Base de Referência</th>
              <th className="p-4 text-[10px] font-black text-gray-400 uppercase tracking-wider">Requisitos Mínimos</th>
              <th className="p-4 text-[10px] font-black text-gray-400 uppercase tracking-wider">Colaboradores</th>
              <th className="p-4 text-[10px] font-black text-gray-400 uppercase tracking-wider text-right">Ações</th>
            </tr>
          </thead>
          <tbody>
            {roles.map((role, idx) => {
              const occupants = employees.filter(e => e.role === role.name);
              return (
                <tr key={idx} className="border-b border-gray-50 hover:bg-gray-50/50">
                  <td className="p-4 font-black text-gray-950 text-xs uppercase flex items-center gap-2">
                    <Briefcase className="w-4 h-4 text-indigo-500 shrink-0" />
                    {role.name}
                  </td>
                  <td className="p-4">
                    <span className="text-[10px] font-bold uppercase px-2.5 py-1 bg-indigo-50 text-indigo-700 rounded-full">
                      {role.category}
                    </span>
                  </td>
                  <td className="p-4 font-bold text-gray-800 text-xs">
                    {(role.baseSalary).toLocaleString()} Kz
                  </td>
                  <td className="p-4 text-xs text-gray-500 max-w-xs truncate">
                    {role.requirements}
                  </td>
                  <td className="p-4">
                    <span className="text-xs bg-slate-100 text-slate-800 px-3 py-1 rounded-full font-black">
                      {occupants.length}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={() => handleOpenEdit(role)}
                        className="p-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg text-xs"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => onDeleteRole(role.name)}
                        className="p-2 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg text-xs"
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

      {/* CREATE/EDIT ROLE MODAL */}
      {showModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-white rounded-[2.5rem] shadow-2xl border border-gray-100 max-w-md w-full p-8 relative space-y-6">
            <div>
              <h3 className="text-lg font-black text-gray-900 uppercase tracking-tight">
                {editingRole ? 'Editar Cargo' : 'Novo Cargo Profissional'}
              </h3>
              <p className="text-xs text-gray-400 font-bold uppercase mt-0.5">
                Defina o título, categoria funcional e vencimento base
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase block mb-1">Título do Cargo *</label>
                <input
                  type="text"
                  required
                  value={form.name || ''}
                  onChange={e => setForm({ ...form, name: e.target.value })}
                  placeholder="Ex: Professor de Matemática, Secretário Executivo"
                  className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl font-bold text-gray-800 text-xs outline-none focus:bg-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-black text-gray-400 uppercase block mb-1">Categoria</label>
                  <select
                    value={form.category || 'Docência'}
                    onChange={e => setForm({ ...form, category: e.target.value as any })}
                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl font-bold text-gray-800 text-xs outline-none focus:bg-white cursor-pointer"
                  >
                    <option value="Direção">Direção</option>
                    <option value="Docência">Docência</option>
                    <option value="Administrativo">Administrativo</option>
                    <option value="Apoio Operacional">Apoio Operacional</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-black text-gray-400 uppercase block mb-1">Salário Base (Kz) *</label>
                  <input
                    type="number"
                    required
                    value={form.baseSalary || 0}
                    onChange={e => setForm({ ...form, baseSalary: Number(e.target.value) })}
                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl font-bold text-gray-800 text-xs outline-none focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase block mb-1">Requisitos Mínimos</label>
                <input
                  type="text"
                  value={form.requirements || ''}
                  onChange={e => setForm({ ...form, requirements: e.target.value })}
                  placeholder="Ex: Licenciatura em Pedagogia / 2 anos de experiência"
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
                  Salvar Cargo
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
