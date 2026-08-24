import React, { useState } from 'react';
import { Settings, Save, ShieldAlert, CheckCircle, Sliders, DollarSign, Clock, Users } from 'lucide-react';
import { RH_Settings } from './RhTypes';

interface RhSettingsTabProps {
  settings: RH_Settings;
  onSaveSettings: (settings: RH_Settings) => void;
}

export const RhSettingsTab: React.FC<RhSettingsTabProps> = ({
  settings,
  onSaveSettings
}) => {
  const [form, setForm] = useState<RH_Settings>({ ...settings });
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveSettings(form);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  return (
    <div className="space-y-6 animate-fade-in" id="rh-settings-tab">
      {/* HEADER */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-[2rem] border border-gray-100 shadow-xl">
        <div>
          <h2 className="text-xl font-black text-gray-900 uppercase tracking-tight">Parâmetros & Configurações de RH</h2>
          <p className="text-xs text-gray-400 font-bold uppercase mt-0.5">
            Regras fiscais, limites de assiduidade, tolerâncias e automações de ponto
          </p>
        </div>

        {savedSuccess && (
          <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-200 text-emerald-700 px-4 py-2 rounded-xl text-xs font-bold animate-fade-in">
            <CheckCircle className="w-4 h-4" /> Parâmetros guardados com sucesso!
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* FISCAL & TAX CONFIG */}
        <div className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-xl space-y-4">
          <div className="flex items-center gap-2.5 border-b pb-3">
            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-xl">
              <DollarSign className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-black text-gray-900 uppercase">Encargos Fiscais & Salários</h3>
              <p className="text-[10px] text-gray-400 font-bold uppercase">Taxas de desconto obrigatórias (Angola)</p>
            </div>
          </div>

          <div className="space-y-3">
            <div>
              <label className="text-[10px] font-black text-gray-400 uppercase block mb-1">
                Taxa de Retenção INSS Funcionário (%)
              </label>
              <input
                type="number"
                step="0.1"
                value={form.inssRateWorker ?? 3}
                onChange={e => setForm({ ...form, inssRateWorker: Number(e.target.value) })}
                className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl font-bold text-gray-800 text-xs outline-none focus:bg-white"
              />
              <span className="text-[10px] text-gray-400 mt-0.5 block">Normalmente 3% de acordo com a LGT.</span>
            </div>

            <div>
              <label className="text-[10px] font-black text-gray-400 uppercase block mb-1">
                Taxa de Contribuição INSS Patronal / Empresa (%)
              </label>
              <input
                type="number"
                step="0.1"
                value={form.inssRateEmployer ?? 8}
                onChange={e => setForm({ ...form, inssRateEmployer: Number(e.target.value) })}
                className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl font-bold text-gray-800 text-xs outline-none focus:bg-white"
              />
              <span className="text-[10px] text-gray-400 mt-0.5 block">Encargo sobre a folha salarial (8%).</span>
            </div>

            <div>
              <label className="text-[10px] font-black text-gray-400 uppercase block mb-1">
                Salário Mínimo Institucional (Kz)
              </label>
              <input
                type="number"
                value={form.minWageAngola ?? 100000}
                onChange={e => setForm({ ...form, minWageAngola: Number(e.target.value) })}
                className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl font-bold text-gray-800 text-xs outline-none focus:bg-white"
              />
            </div>
          </div>
        </div>

        {/* TIME & ATTENDANCE POLICY */}
        <div className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-xl space-y-4">
          <div className="flex items-center gap-2.5 border-b pb-3">
            <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-black text-gray-900 uppercase">Política de Pontualidade & Férias</h3>
              <p className="text-[10px] text-gray-400 font-bold uppercase">Regras de tolerância e descansos</p>
            </div>
          </div>

          <div className="space-y-3">
            <div>
              <label className="text-[10px] font-black text-gray-400 uppercase block mb-1">
                Tolerância Padrão de Entrada (Minutos)
              </label>
              <input
                type="number"
                value={form.defaultToleranceMinutes ?? 15}
                onChange={e => setForm({ ...form, defaultToleranceMinutes: Number(e.target.value) })}
                className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl font-bold text-gray-800 text-xs outline-none focus:bg-white"
              />
              <span className="text-[10px] text-gray-400 mt-0.5 block">Tempo de atraso tolerado antes de marcar Atraso.</span>
            </div>

            <div>
              <label className="text-[10px] font-black text-gray-400 uppercase block mb-1">
                Dias de Férias Anuais Obrigatórios
              </label>
              <input
                type="number"
                value={form.defaultVacationDays ?? 22}
                onChange={e => setForm({ ...form, defaultVacationDays: Number(e.target.value) })}
                className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl font-bold text-gray-800 text-xs outline-none focus:bg-white"
              />
            </div>

            <div>
              <label className="text-[10px] font-black text-gray-400 uppercase block mb-1">
                Alerta de Vencimento de Contratos (Dias de Antecedência)
              </label>
              <input
                type="number"
                value={form.alertExpiringContractDays ?? 60}
                onChange={e => setForm({ ...form, alertExpiringContractDays: Number(e.target.value) })}
                className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl font-bold text-gray-800 text-xs outline-none focus:bg-white"
              />
            </div>
          </div>
        </div>

        {/* BOTTOM SAVE BAR */}
        <div className="md:col-span-2 flex justify-end">
          <button
            type="submit"
            className="px-8 py-3.5 bg-gray-900 hover:bg-black text-white rounded-2xl font-black text-xs uppercase tracking-wider shadow-xl flex items-center gap-2"
          >
            <Save className="w-4 h-4" /> Guardar Todos os Parâmetros
          </button>
        </div>
      </form>
    </div>
  );
};
