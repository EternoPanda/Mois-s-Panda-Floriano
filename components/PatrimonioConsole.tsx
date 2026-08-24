import React, { useState, useEffect } from 'react';
import { User } from '../types';
import { Search, Plus, Trash, Edit3, Filter, Box, AlertCircle, CheckCircle, RefreshCw } from 'lucide-react';

interface PatrimonioItem {
  id: string;
  name: string;
  category: string;
  location: string;
  quantity: number;
  status: 'Excelente' | 'Bom' | 'Em Manutenção' | 'Danificado';
  registeredBy: string;
  dateAdded: string;
}

interface PatrimonioConsoleProps {
  user: User | null;
}

const ASSET_CATEGORIES = [
  'Mobiliário',
  'Informática',
  'Equipamento Eletrónico',
  'Material Didático',
  'Material Desportivo',
  'Outros'
];

const ASSET_LOCATIONS = [
  'Salas de Aula',
  'Laboratório de Informática',
  'Anfiteatro Geral',
  'Secretaria',
  'Biblioteca',
  'Ginásio/Pátio',
  'Gabinete de Direcção',
  'Outros'
];

export const PatrimonioConsole: React.FC<PatrimonioConsoleProps> = ({ user }) => {
  const schoolId = user?.schoolId || 'demo';
  const storageKey = `tf_patrimonio_${schoolId}`;

  const [items, setItems] = useState<PatrimonioItem[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');

  // Form states
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: '',
    category: 'Mobiliário',
    location: 'Salas de Aula',
    quantity: 1,
    status: 'Excelente' as PatrimonioItem['status']
  });

  // Load items from local storage
  useEffect(() => {
    const saved = localStorage.getItem(storageKey);
    if (saved) {
      try {
        setItems(JSON.parse(saved));
      } catch (e) {
        console.error('Error parsing patrimonio items', e);
      }
    } else {
      // Seed initial items
      const seed: PatrimonioItem[] = [
        {
          id: 'pat-1',
          name: 'Projetor Multimédia Epson X41',
          category: 'Equipamento Eletrónico',
          location: 'Anfiteatro Geral',
          quantity: 2,
          status: 'Excelente',
          registeredBy: 'Sistema',
          dateAdded: new Date(Date.now() - 3600000 * 24 * 30).toISOString()
        },
        {
          id: 'pat-2',
          name: 'Secretárias Escolares de Duplo Lugar',
          category: 'Mobiliário',
          location: 'Salas de Aula',
          quantity: 45,
          status: 'Bom',
          registeredBy: 'Sistema',
          dateAdded: new Date(Date.now() - 3600000 * 24 * 25).toISOString()
        },
        {
          id: 'pat-3',
          name: 'Computador HP ProDesk All-in-One',
          category: 'Informática',
          location: 'Laboratório de Informática',
          quantity: 20,
          status: 'Em Manutenção',
          registeredBy: 'Sistema',
          dateAdded: new Date(Date.now() - 3600000 * 24 * 10).toISOString()
        },
        {
          id: 'pat-4',
          name: 'Quadros Brancos Magnéticos',
          category: 'Material Didático',
          location: 'Salas de Aula',
          quantity: 12,
          status: 'Excelente',
          registeredBy: 'Sistema',
          dateAdded: new Date(Date.now() - 3600000 * 24 * 5).toISOString()
        }
      ];
      setItems(seed);
      localStorage.setItem(storageKey, JSON.stringify(seed));
    }
  }, [storageKey]);

  const saveItems = (updated: PatrimonioItem[]) => {
    setItems(updated);
    localStorage.setItem(storageKey, JSON.stringify(updated));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      alert('Por favor, introduza o nome do património.');
      return;
    }

    if (editingItemId) {
      const updated = items.map(item =>
        item.id === editingItemId
          ? {
              ...item,
              name: form.name.trim(),
              category: form.category,
              location: form.location,
              quantity: Number(form.quantity),
              status: form.status
            }
          : item
      );
      saveItems(updated);
      setEditingItemId(null);
      alert('Artigo de património atualizado com sucesso!');
    } else {
      const newItem: PatrimonioItem = {
        id: `pat-${Date.now()}`,
        name: form.name.trim(),
        category: form.category,
        location: form.location,
        quantity: Number(form.quantity),
        status: form.status,
        registeredBy: user?.name || 'Membro do Património',
        dateAdded: new Date().toISOString()
      };
      saveItems([newItem, ...items]);
      alert('Artigo de património registado com sucesso!');
    }

    setForm({
      name: '',
      category: 'Mobiliário',
      location: 'Salas de Aula',
      quantity: 1,
      status: 'Excelente'
    });
    setIsFormOpen(false);
  };

  const handleEdit = (item: PatrimonioItem) => {
    setForm({
      name: item.name,
      category: item.category,
      location: item.location,
      quantity: item.quantity,
      status: item.status
    });
    setEditingItemId(item.id);
    setIsFormOpen(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('Tem a certeza que deseja remover este artigo do inventário de património?')) {
      const updated = items.filter(item => item.id !== id);
      saveItems(updated);
    }
  };

  const filteredItems = items.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.category.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
    const matchesStatus = selectedStatus === 'all' || item.status === selectedStatus;
    return matchesSearch && matchesCategory && matchesStatus;
  });

  // Metrics
  const totalItems = items.reduce((acc, curr) => acc + curr.quantity, 0);
  const excellentCount = items.filter(i => i.status === 'Excelente').reduce((acc, c) => acc + c.quantity, 0);
  const goodCount = items.filter(i => i.status === 'Bom').reduce((acc, c) => acc + c.quantity, 0);
  const maintenanceCount = items.filter(i => i.status === 'Em Manutenção' || i.status === 'Danificado').reduce((acc, c) => acc + c.quantity, 0);

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-black text-gray-900 tracking-tight uppercase">Departamento de Património & Inventário</h2>
          <p className="text-xs text-gray-500 font-medium mt-1">Gestão inteligente, controlo de manutenção e catalogação de ativos físicos e bens móveis da instituição.</p>
        </div>
        <button
          onClick={() => {
            setEditingItemId(null);
            setForm({ name: '', category: 'Mobiliário', location: 'Salas de Aula', quantity: 1, status: 'Excelente' });
            setIsFormOpen(true);
          }}
          className="flex items-center gap-2 py-3.5 px-6 bg-gray-900 hover:bg-black text-white rounded-xl text-xs font-black uppercase transition-all shadow-md self-stretch md:self-auto justify-center"
        >
          <Plus className="w-4 h-4" /> Novo Ativo
        </button>
      </div>

      {/* METRIC CARDS */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-gray-50 text-gray-700 border flex items-center justify-center text-xl shrink-0">
            📦
          </div>
          <div>
            <span className="text-[9px] font-black text-gray-400 uppercase block">Total Itens</span>
            <span className="text-xl font-black text-gray-800">{totalItems}</span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-100 flex items-center justify-center text-xl shrink-0">
            ✨
          </div>
          <div>
            <span className="text-[9px] font-black text-emerald-600 uppercase block">Estado Excelente</span>
            <span className="text-xl font-black text-emerald-700">{excellentCount}</span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-700 border border-indigo-100 flex items-center justify-center text-xl shrink-0">
            👍
          </div>
          <div>
            <span className="text-[9px] font-black text-indigo-600 uppercase block">Estado Bom</span>
            <span className="text-xl font-black text-indigo-700">{goodCount}</span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-700 border border-amber-100 flex items-center justify-center text-xl shrink-0">
            🔧
          </div>
          <div>
            <span className="text-[9px] font-black text-amber-600 uppercase block">Em Manutenção</span>
            <span className="text-xl font-black text-amber-700">{maintenanceCount}</span>
          </div>
        </div>
      </div>

      {/* SEARCH AND FILTERS */}
      <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative">
            <input
              type="text"
              placeholder="Pesquisar por nome do ativo, localização ou categoria..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full pl-11 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl text-xs font-bold focus:bg-white focus:ring-2 focus:ring-gray-900 outline-none transition-all"
            />
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
          </div>

          <div className="flex gap-2 shrink-0">
            <select
              value={selectedCategory}
              onChange={e => setSelectedCategory(e.target.value)}
              className="p-3 bg-gray-50 border border-gray-200 rounded-2xl text-xs font-bold outline-none focus:bg-white focus:ring-2 focus:ring-gray-900 transition-all cursor-pointer"
            >
              <option value="all">Todas as Categorias</option>
              {ASSET_CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
            </select>

            <select
              value={selectedStatus}
              onChange={e => setSelectedStatus(e.target.value)}
              className="p-3 bg-gray-50 border border-gray-200 rounded-2xl text-xs font-bold outline-none focus:bg-white focus:ring-2 focus:ring-gray-900 transition-all cursor-pointer"
            >
              <option value="all">Todos os Estados</option>
              <option value="Excelente">Excelente</option>
              <option value="Bom">Bom</option>
              <option value="Em Manutenção">Em Manutenção</option>
              <option value="Danificado">Danificado</option>
            </select>
          </div>
        </div>

        {/* LIST TABLE */}
        <div className="overflow-x-auto rounded-2xl border border-gray-100">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50/70 border-b border-gray-100 text-[10px] font-black uppercase text-gray-400 tracking-wider">
                <th className="py-4 px-5">Designação do Bem / Ativo</th>
                <th className="py-4 px-5">Categoria</th>
                <th className="py-4 px-5">Localização</th>
                <th className="py-4 px-5 text-center">Quantidade</th>
                <th className="py-4 px-5">Estado de Conservação</th>
                <th className="py-4 px-5">Registado por</th>
                <th className="py-4 px-5 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 text-xs">
              {filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-gray-400 italic font-bold uppercase tracking-wider">
                    Nenhum bem patrimonial encontrado.
                  </td>
                </tr>
              ) : (
                filteredItems.map(item => {
                  let statusBadge = '';
                  switch (item.status) {
                    case 'Excelente':
                      statusBadge = 'bg-emerald-50 text-emerald-700 border-emerald-100';
                      break;
                    case 'Bom':
                      statusBadge = 'bg-blue-50 text-blue-700 border-blue-100';
                      break;
                    case 'Em Manutenção':
                      statusBadge = 'bg-amber-50 text-amber-700 border-amber-100';
                      break;
                    case 'Danificado':
                      statusBadge = 'bg-red-50 text-red-700 border-red-100';
                      break;
                  }

                  return (
                    <tr key={item.id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="py-4 px-5 font-bold text-gray-900">{item.name}</td>
                      <td className="py-4 px-5">
                        <span className="font-semibold text-gray-500 uppercase text-[9px] tracking-tight bg-gray-100 px-2.5 py-1 rounded-md">
                          {item.category}
                        </span>
                      </td>
                      <td className="py-4 px-5 font-medium text-gray-600">{item.location}</td>
                      <td className="py-4 px-5 text-center font-mono font-bold text-gray-800 text-sm">{item.quantity}</td>
                      <td className="py-4 px-5">
                        <span className={`px-2.5 py-1 rounded-full border text-[9px] font-black uppercase tracking-wider ${statusBadge}`}>
                          {item.status}
                        </span>
                      </td>
                      <td className="py-4 px-5 text-gray-400 font-bold text-[10px]">
                        {item.registeredBy}
                      </td>
                      <td className="py-4 px-5 text-right space-x-1.5 whitespace-nowrap">
                        <button
                          onClick={() => handleEdit(item)}
                          className="p-2 bg-gray-50 hover:bg-indigo-50 text-gray-500 hover:text-indigo-600 rounded-lg border border-gray-200 hover:border-indigo-100 transition-colors inline-flex items-center justify-center"
                          title="Editar"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(item.id)}
                          className="p-2 bg-gray-50 hover:bg-red-50 text-gray-500 hover:text-red-600 rounded-lg border border-gray-200 hover:border-red-100 transition-colors inline-flex items-center justify-center"
                          title="Remover"
                        >
                          <Trash className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* FORM MODAL */}
      {isFormOpen && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-gray-900/50 backdrop-blur-sm p-4">
          <div className="bg-white w-full max-w-lg rounded-3xl p-8 border border-gray-100 shadow-2xl animate-fade-in">
            <h3 className="text-lg font-black text-gray-900 uppercase tracking-tight mb-6">
              {editingItemId ? '📝 Editar Registo de Património' : '📥 Novo Registo de Património'}
            </h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block ml-1">Designação do Artigo</label>
                <input
                  type="text"
                  placeholder="Ex: Projetor Epson, Cadeiras de Auditório, etc."
                  value={form.name}
                  onChange={e => setForm({ ...form, name: e.target.value })}
                  className="w-full p-4 bg-gray-50 border border-gray-200 rounded-2xl font-bold text-xs outline-none focus:bg-white focus:ring-2 focus:ring-gray-900 transition-all"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block ml-1">Categoria</label>
                  <select
                    value={form.category}
                    onChange={e => setForm({ ...form, category: e.target.value })}
                    className="w-full p-4 bg-gray-50 border border-gray-200 rounded-2xl font-bold text-xs outline-none focus:bg-white focus:ring-2 focus:ring-gray-900 transition-all cursor-pointer"
                  >
                    {ASSET_CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block ml-1">Localização</label>
                  <select
                    value={form.location}
                    onChange={e => setForm({ ...form, location: e.target.value })}
                    className="w-full p-4 bg-gray-50 border border-gray-200 rounded-2xl font-bold text-xs outline-none focus:bg-white focus:ring-2 focus:ring-gray-900 transition-all cursor-pointer"
                  >
                    {ASSET_LOCATIONS.map(loc => <option key={loc} value={loc}>{loc}</option>)}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block ml-1">Quantidade</label>
                  <input
                    type="number"
                    min="1"
                    value={form.quantity}
                    onChange={e => setForm({ ...form, quantity: Math.max(1, parseInt(e.target.value) || 1) })}
                    className="w-full p-4 bg-gray-50 border border-gray-200 rounded-2xl font-bold text-xs outline-none focus:bg-white focus:ring-2 focus:ring-gray-900 transition-all"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block ml-1">Estado Físico</label>
                  <select
                    value={form.status}
                    onChange={e => setForm({ ...form, status: e.target.value as any })}
                    className="w-full p-4 bg-gray-50 border border-gray-200 rounded-2xl font-bold text-xs outline-none focus:bg-white focus:ring-2 focus:ring-gray-900 transition-all cursor-pointer"
                  >
                    <option value="Excelente">Excelente</option>
                    <option value="Bom">Bom</option>
                    <option value="Em Manutenção">Em Manutenção</option>
                    <option value="Danificado">Danificado</option>
                  </select>
                </div>
              </div>

              <div className="pt-4 flex gap-3">
                <button
                  type="submit"
                  className="flex-1 py-4 bg-gray-900 hover:bg-black text-white font-black rounded-2xl uppercase text-[10px] tracking-widest transition-all shadow-md"
                >
                  {editingItemId ? 'Guardar Alterações' : 'Concluir Cadastro'}
                </button>
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="px-6 py-4 bg-gray-100 hover:bg-gray-200 text-gray-600 font-bold rounded-2xl uppercase text-[10px] tracking-wider transition-all"
                >
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
