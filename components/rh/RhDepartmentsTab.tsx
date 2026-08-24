import React, { useState } from 'react';
import { Shield, Users, Plus, Edit, Trash, DollarSign } from 'lucide-react';
import { RH_Department, RH_Employee } from './RhTypes';

interface RhDepartmentsTabProps {
  departments: RH_Department[];
  employees: RH_Employee[];
  onSaveDepartment: (dept: RH_Department) => void;
  onDeleteDepartment: (id: string, name: string) => void;
}

export const RhDepartmentsTab: React.FC<RhDepartmentsTabProps> = ({
  departments,
  employees,
  onSaveDepartment,
  onDeleteDepartment
}) => {
  const [showModal, setShowModal] = useState(false);
  const [editingDept, setEditingDept] = useState<RH_Department | null>(null);
  const [form, setForm] = useState<Partial<RH_Department>>({
    name: '',
    icon: '🏢',
    head: '',
    budget: 500000
  });

  const handleOpenCreate = () => {
    setEditingDept(null);
    setForm({
      id: `dept-${Date.now()}`,
      name: '',
      icon: '🏢',
      head: '',
      budget: 500000
    });
    setShowModal(true);
  };

  const handleOpenEdit = (dept: RH_Department) => {
    setEditingDept(dept);
    setForm(dept);
    setShowModal(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name) return;
    const newDept: RH_Department = {
      id: editingDept ? editingDept.id : form.id || `dept-${Date.now()}`,
      name: form.name,
      icon: form.icon || '🏢',
      head: form.head || 'A designar',
      budget: Number(form.budget) || 0
    };
    onSaveDepartment(newDept);
    setShowModal(false);
  };

  return (
    <div className="space-y-6 animate-fade-in" id="rh-departments-tab">
      {/* HEADER */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-[2rem] border border-gray-100 shadow-xl">
        <div>
          <h2 className="text-xl font-black text-gray-900 uppercase tracking-tight">Organograma de Departamentos</h2>
          <p className="text-xs text-gray-400 font-bold uppercase mt-0.5">
            Estrutura organizacional, chefias e alocação de pessoal
          </p>
        </div>
        <button
          onClick={handleOpenCreate}
          className="px-5 py-2.5 bg-gray-900 hover:bg-black text-white text-xs font-black uppercase rounded-xl transition-all shadow-md flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" /> + Novo Departamento
        </button>
      </div>

      {/* DEPARTMENT CARDS GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {departments.map(dept => {
          const deptEmps = employees.filter(e => e.departmentId === dept.id);
          return (
            <div
              key={dept.id}
              className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-xl space-y-4 hover:shadow-2xl transition-all flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-3">
                    <span className="text-3xl p-2 bg-indigo-50 rounded-2xl">{dept.icon}</span>
                    <div>
                      <h3 className="font-bold text-gray-900 text-sm uppercase leading-tight">{dept.name}</h3>
                      <p className="text-[10px] text-gray-400 font-bold uppercase mt-0.5">
                        Responsável: <span className="text-indigo-600 font-black">{dept.head || 'A designar'}</span>
                      </p>
                    </div>
                  </div>
                  <span className="text-xs bg-slate-100 text-slate-800 px-3 py-1 rounded-full font-black">
                    {deptEmps.length} Membros
                  </span>
                </div>

                <div className="bg-gray-50/80 p-3 rounded-xl flex items-center justify-between text-xs font-bold text-gray-600">
                  <span className="flex items-center gap-1 text-[10px] uppercase text-gray-400">
                    <DollarSign className="w-3.5 h-3.5 text-emerald-500" /> Orçamento Anual
                  </span>
                  <span className="text-gray-900 font-black">{(dept.budget || 0).toLocaleString()} Kz</span>
                </div>

                {/* Team roster snapshot */}
                <div className="space-y-1.5 pt-2 border-t border-gray-50">
                  <p className="text-[9px] font-black text-gray-400 uppercase">Equipa Alocada:</p>
                  {deptEmps.length === 0 ? (
                    <p className="text-[10px] italic text-gray-400">Sem colaboradores alocados neste momento.</p>
                  ) : (
                    <div className="max-h-36 overflow-y-auto space-y-1.5 pr-1">
                      {deptEmps.slice(0, 4).map(emp => (
                        <div
                          key={emp.id}
                          className="flex justify-between items-center p-2 bg-white rounded-xl border border-gray-100 text-xs"
                        >
                          <div className="flex items-center gap-2">
                            <img src={emp.photoUrl} alt="" className="w-6 h-6 rounded-md object-cover" />
                            <div>
                              <p className="font-bold text-gray-900 text-[11px] uppercase">{emp.name}</p>
                              <p className="text-[9px] text-gray-400 uppercase">{emp.role}</p>
                            </div>
                          </div>
                          <span
                            className={`text-[8px] font-black px-2 py-0.5 rounded-full uppercase ${
                              emp.status === 'Ativo' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {emp.status}
                          </span>
                        </div>
                      ))}
                      {deptEmps.length > 4 && (
                        <p className="text-[10px] text-center text-indigo-600 font-bold">
                          +{deptEmps.length - 4} outros colaboradores
                        </p>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Actions */}
              <div className="flex justify-end gap-2 pt-3 border-t border-gray-100">
                <button
                  onClick={() => handleOpenEdit(dept)}
                  className="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl text-[10px] font-black uppercase flex items-center gap-1 transition-all"
                >
                  <Edit className="w-3 h-3" /> Editar
                </button>
                <button
                  onClick={() => onDeleteDepartment(dept.id, dept.name)}
                  className="px-3 py-1.5 bg-red-50 hover:bg-red-100 text-red-600 rounded-xl text-[10px] font-black uppercase transition-all"
                >
                  <Trash className="w-3 h-3" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* CREATE / EDIT MODAL */}
      {showModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-white rounded-[2.5rem] shadow-2xl border border-gray-100 max-w-md w-full p-8 relative space-y-6">
            <div>
              <h3 className="text-lg font-black text-gray-900 uppercase tracking-tight">
                {editingDept ? 'Editar Departamento' : 'Novo Departamento'}
              </h3>
              <p className="text-xs text-gray-400 font-bold uppercase mt-0.5">
                Defina o nome, ícone e responsável da área funcional
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase block mb-1">Nome do Departamento *</label>
                <input
                  type="text"
                  required
                  value={form.name || ''}
                  onChange={e => setForm({ ...form, name: e.target.value })}
                  placeholder="Ex: Recursos Humanos, Secretaria, etc."
                  className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl font-bold text-gray-800 text-xs outline-none focus:bg-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-black text-gray-400 uppercase block mb-1">Ícone / Emoji</label>
                  <input
                    type="text"
                    value={form.icon || '🏢'}
                    onChange={e => setForm({ ...form, icon: e.target.value })}
                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl font-bold text-gray-800 text-xs outline-none focus:bg-white text-center text-lg"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-black text-gray-400 uppercase block mb-1">Orçamento (Kz)</label>
                  <input
                    type="number"
                    value={form.budget || 0}
                    onChange={e => setForm({ ...form, budget: Number(e.target.value) })}
                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl font-bold text-gray-800 text-xs outline-none focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase block mb-1">Chefe de Departamento / Responsável</label>
                <input
                  type="text"
                  value={form.head || ''}
                  onChange={e => setForm({ ...form, head: e.target.value })}
                  placeholder="Ex: Dr. António Manuel"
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
                  Salvar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
