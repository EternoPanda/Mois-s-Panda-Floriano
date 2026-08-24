import React, { useState } from 'react';
import { 
  AlertTriangle, 
  ShieldAlert, 
  Trash2, 
  RefreshCw, 
  CheckCircle2, 
  X, 
  Database, 
  HardDrive, 
  FileSpreadsheet, 
  Lock 
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { executeCompleteDatabaseReset, DatabaseResetResult } from '../utils/adminDatabaseReset';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (result: DatabaseResetResult) => void;
}

export const DatabaseResetSecurityModal: React.FC<Props> = ({ isOpen, onClose, onSuccess }) => {
  const { t, i18n } = useTranslation();
  const [typedKeyword, setTypedKeyword] = useState('');
  const [confirmedRisk, setConfirmedRisk] = useState(false);
  const [isExecuting, setIsExecuting] = useState(false);
  const [progressMsg, setProgressMsg] = useState('');
  const [result, setResult] = useState<DatabaseResetResult | null>(null);

  if (!isOpen) return null;

  const currentLang = i18n.language || 'pt-BR';
  const expectedKeyword = currentLang.startsWith('en') 
    ? 'RESET' 
    : currentLang.startsWith('fr') 
    ? 'RESET' 
    : 'RESETAR';

  const isFormValid = typedKeyword.trim().toUpperCase() === expectedKeyword && confirmedRisk;

  const handleExecuteReset = async () => {
    if (!isFormValid || isExecuting) return;

    setIsExecuting(true);
    setProgressMsg('Iniciando limpeza administrativa de alta segurança...');

    try {
      const res = await executeCompleteDatabaseReset((msg) => {
        setProgressMsg(msg);
      });

      setResult(res);
      setIsExecuting(false);

      if (res.success) {
        setTimeout(() => {
          onSuccess(res);
          handleClose();
        }, 2200);
      }
    } catch (e: any) {
      setIsExecuting(false);
      setProgressMsg(`Erro: ${e.message || 'Falha na execução'}`);
    }
  };

  const handleClose = () => {
    if (isExecuting) return;
    setTypedKeyword('');
    setConfirmedRisk(false);
    setProgressMsg('');
    setResult(null);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fade-in font-sans">
      <div className="bg-slate-900 border-2 border-red-500/80 rounded-[2.5rem] max-w-xl w-full p-6 sm:p-8 text-white shadow-2xl space-y-6 relative overflow-hidden">
        
        {/* Top Glowing Red Accent */}
        <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-red-600 via-rose-500 to-amber-500" />

        {/* Header */}
        <div className="flex items-start justify-between gap-4 pt-2">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 bg-red-500/20 text-red-400 rounded-2xl flex items-center justify-center border border-red-500/40 shrink-0">
              <ShieldAlert className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <span className="text-[10px] font-black uppercase text-red-400 tracking-widest bg-red-500/10 px-2.5 py-0.5 rounded-full border border-red-500/20">
                Ação Administrativa de Alto Risco
              </span>
              <h2 className="text-lg sm:text-xl font-black text-white mt-0.5">
                {t('admin.reset_modal_title', 'Confirmação de Segurança: Reset Completo da Base de Dados')}
              </h2>
            </div>
          </div>

          <button
            onClick={handleClose}
            disabled={isExecuting}
            className="text-slate-400 hover:text-white p-2 rounded-xl bg-slate-800 hover:bg-slate-700 transition cursor-pointer disabled:opacity-40"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Warning Description */}
        <div className="p-4 bg-red-950/40 border border-red-500/30 rounded-2xl space-y-3">
          <p className="text-xs text-rose-200 leading-relaxed font-medium">
            {t('admin.reset_modal_warning', 'ATENÇÃO: Esta ação é irreversível e administrativa de alto privilégio. Todas as coleções do Firestore e a cópia local do IndexedDB serão completamente limpas e restauradas para a estrutura inicial de produção.')}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] text-slate-300 font-bold pt-1">
            <div className="flex items-center gap-2 bg-slate-950/60 p-2 rounded-xl border border-slate-800">
              <Database className="w-4 h-4 text-rose-400 shrink-0" />
              <span>Coleções do Cloud Firestore</span>
            </div>
            <div className="flex items-center gap-2 bg-slate-950/60 p-2 rounded-xl border border-slate-800">
              <HardDrive className="w-4 h-4 text-amber-400 shrink-0" />
              <span>Armazenamento IndexedDB</span>
            </div>
            <div className="flex items-center gap-2 bg-slate-950/60 p-2 rounded-xl border border-slate-800">
              <FileSpreadsheet className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Histórico & Logs de Auditoria</span>
            </div>
            <div className="flex items-center gap-2 bg-slate-950/60 p-2 rounded-xl border border-slate-800">
              <RefreshCw className="w-4 h-4 text-indigo-400 shrink-0" />
              <span>Reinicialização Limpa</span>
            </div>
          </div>
        </div>

        {/* Execution progress view if running */}
        {isExecuting ? (
          <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800 text-center space-y-4">
            <div className="flex justify-center">
              <RefreshCw className="w-8 h-8 text-rose-500 animate-spin" />
            </div>
            <div className="space-y-1">
              <p className="text-sm font-black text-white">
                {t('admin.executing_reset', 'Executando limpeza profunda do Firestore e IndexedDB...')}
              </p>
              <p className="text-xs text-rose-300 font-mono animate-pulse">{progressMsg}</p>
            </div>
          </div>
        ) : result?.success ? (
          <div className="bg-emerald-950/60 border border-emerald-500/50 p-6 rounded-2xl text-center space-y-2">
            <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto" />
            <h3 className="text-base font-black text-emerald-300">
              {t('admin.reset_success_toast', 'Base de dados e IndexedDB limpos e reinicializados com sucesso!')}
            </h3>
            <p className="text-xs text-slate-300">
              {result.firestoreDocsDeleted} documentos eliminados do Firestore.
            </p>
          </div>
        ) : (
          /* Confirmation Form */
          <div className="space-y-4">
            {/* Checkbox Risk Acknowledgement */}
            <label className="flex items-start gap-3 p-3 bg-slate-950/80 rounded-xl border border-slate-800 cursor-pointer select-none hover:bg-slate-950 transition">
              <input
                type="checkbox"
                checked={confirmedRisk}
                onChange={(e) => setConfirmedRisk(e.target.checked)}
                className="mt-0.5 w-4 h-4 rounded text-red-600 focus:ring-red-500 border-slate-700 bg-slate-800"
              />
              <span className="text-xs text-slate-300 font-bold">
                Compreendo o impacto e confirmo a limpeza profunda de todos os dados e tabelas para a nova hospedagem.
              </span>
            </label>

            {/* Keyword Input Verification */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-300 flex items-center justify-between">
                <span>
                  {t('admin.type_confirmation_instruction', 'Para autorizar o procedimento, digite a palavra de segurança abaixo:')}
                </span>
                <span className="font-mono text-red-400 font-black px-2 py-0.5 bg-red-950/60 rounded border border-red-800/60">
                  {expectedKeyword}
                </span>
              </label>

              <div className="relative">
                <input
                  type="text"
                  value={typedKeyword}
                  onChange={(e) => setTypedKeyword(e.target.value)}
                  placeholder={`Digite ${expectedKeyword} para confirmar`}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl py-3 px-4 text-sm font-mono text-white placeholder-slate-500 focus:outline-hidden focus:border-red-500 focus:ring-1 focus:ring-red-500"
                />
                <Lock className="w-4 h-4 text-slate-500 absolute right-3.5 top-3.5" />
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button
                type="button"
                onClick={handleClose}
                className="px-5 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-black uppercase tracking-wider transition cursor-pointer"
              >
                {t('admin.cancel_button', 'Cancelar Operação')}
              </button>

              <button
                type="button"
                onClick={handleExecuteReset}
                disabled={!isFormValid}
                className={`flex-1 py-3 px-6 rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg ${
                  isFormValid
                    ? 'bg-red-600 hover:bg-red-700 text-white shadow-red-900/50 scale-[1.01]'
                    : 'bg-slate-800 text-slate-500 cursor-not-allowed opacity-50'
                }`}
              >
                <Trash2 className="w-4 h-4" />
                <span>{t('admin.confirm_reset_button', 'Confirmar e Executar Limpeza')}</span>
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
