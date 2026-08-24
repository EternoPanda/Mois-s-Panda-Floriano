import React, { useState } from 'react';
import { 
  Bug, 
  X, 
  Send, 
  AlertTriangle, 
  CheckCircle2, 
  Terminal, 
  Info, 
  ShieldCheck, 
  Activity 
} from 'lucide-react';
import { 
  sendBugcrowdReport, 
  getRecentFrontendErrorLogs, 
  getSystemDiagnostics,
  ClientErrorLog 
} from '../utils/errorTracker';

interface ReportIssueModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ReportIssueModal: React.FC<ReportIssueModalProps> = ({ isOpen, onClose }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [severity, setSeverity] = useState<'Critical' | 'High' | 'Medium' | 'Low'>('Medium');
  const [stepsToReproduce, setStepsToReproduce] = useState('');
  const [component, setComponent] = useState('Geral / Portal Web');
  const [userEmail, setUserEmail] = useState('');
  const [includeLogs, setIncludeLogs] = useState(true);
  const [showLogsPreview, setShowLogsPreview] = useState(false);
  const [loading, setLoading] = useState(false);
  const [submittedResult, setSubmittedResult] = useState<{
    ticketId: string;
    message: string;
    source: string;
  } | null>(null);
  const [errorMessage, setErrorMessage] = useState('');

  if (!isOpen) return null;

  const currentLogs: ClientErrorLog[] = getRecentFrontendErrorLogs();
  const sysDiag = getSystemDiagnostics();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) {
      setErrorMessage('Por favor, informe o título e a descrição do problema.');
      return;
    }

    setErrorMessage('');
    setLoading(true);

    try {
      const res = await sendBugcrowdReport({
        title: title.trim(),
        description: description.trim(),
        severity,
        stepsToReproduce: stepsToReproduce.trim(),
        component,
        userEmail: userEmail.trim() || undefined,
        errorLogs: includeLogs ? currentLogs : [],
        systemMetadata: sysDiag,
      });

      if (res.success) {
        setSubmittedResult({
          ticketId: res.ticketId,
          message: res.message,
          source: res.source,
        });
      } else {
        setErrorMessage(res.message || 'Falha ao enviar relatório.');
      }
    } catch (err: any) {
      setErrorMessage(err?.message || 'Ocorreu um erro ao submeter o relatório.');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setTitle('');
    setDescription('');
    setSeverity('Medium');
    setStepsToReproduce('');
    setUserEmail('');
    setSubmittedResult(null);
    setErrorMessage('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[100] bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white w-full max-w-2xl rounded-[2.5rem] shadow-2xl border border-gray-100 overflow-hidden my-8 animate-in fade-in zoom-in duration-200">
        
        {/* Modal Header */}
        <div className="bg-gradient-to-r from-indigo-950 via-slate-900 to-slate-950 text-white p-6 sm:p-8 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-indigo-600/30 rounded-2xl flex items-center justify-center border border-indigo-500/40 text-indigo-300">
              <Bug className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-black tracking-tight">Reportar Problema & Telemetria</h3>
                <span className="bg-indigo-500/30 text-indigo-200 text-[9px] font-black uppercase px-2 py-0.5 rounded-full border border-indigo-400/30">
                  Bugcrowd API
                </span>
              </div>
              <p className="text-xs text-slate-400 font-medium mt-0.5">
                Envio direto de anomalias com telemetria automática e logs do front-end.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-10 h-10 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 flex items-center justify-center transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 sm:p-8">
          {submittedResult ? (
            <div className="text-center py-8 space-y-6">
              <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-3xl flex items-center justify-center mx-auto shadow-inner">
                <CheckCircle2 className="w-10 h-10" />
              </div>
              <div className="space-y-2">
                <h4 className="text-xl font-black text-gray-900">Relatório Registado com Sucesso!</h4>
                <p className="text-xs text-gray-500 max-w-md mx-auto">
                  {submittedResult.message}
                </p>
                <div className="inline-block mt-3 px-4 py-2 bg-slate-900 text-emerald-400 rounded-2xl font-mono text-xs font-bold shadow-md">
                  Ticket ID: {submittedResult.ticketId}
                </div>
              </div>

              <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100 text-xs text-gray-500 flex items-center justify-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>Os logs técnicos foram encaminhados para triagem e resolução prioritária.</span>
              </div>

              <button
                onClick={handleReset}
                className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl font-black text-xs uppercase tracking-wider shadow-lg transition-all"
              >
                Concluir & Fechar
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              {errorMessage && (
                <div className="p-4 bg-red-50 border border-red-200 rounded-2xl text-xs font-bold text-red-700 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 text-red-600" />
                  <span>{errorMessage}</span>
                </div>
              )}

              {/* Title & Severity */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2 space-y-1.5">
                  <label className="text-[10px] font-black text-gray-500 uppercase tracking-wider block">
                    Título Resumido do Problema *
                  </label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Ex: Falha ao carregar a pauta de notas da 10ª classe"
                    className="w-full p-3.5 bg-gray-50 border border-gray-200 rounded-2xl text-xs font-bold text-gray-800 outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-gray-500 uppercase tracking-wider block">
                    Severidade
                  </label>
                  <select
                    value={severity}
                    onChange={(e) => setSeverity(e.target.value as any)}
                    className="w-full p-3.5 bg-gray-50 border border-gray-200 rounded-2xl text-xs font-bold text-gray-800 outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="Low">Baixa (Low)</option>
                    <option value="Medium">Média (Medium)</option>
                    <option value="High">Alta (High)</option>
                    <option value="Critical">Crítica (Critical)</option>
                  </select>
                </div>
              </div>

              {/* Description */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-gray-500 uppercase tracking-wider block">
                  Descrição Detalhada do Erro / Comportamento Inesperado *
                </label>
                <textarea
                  rows={3}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Explique o que estava a tentar fazer e o que aconteceu..."
                  className="w-full p-3.5 bg-gray-50 border border-gray-200 rounded-2xl text-xs font-medium text-gray-800 outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500 resize-none"
                />
              </div>

              {/* Component & Contact */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-gray-500 uppercase tracking-wider block">
                    Módulo / Página Afetada
                  </label>
                  <select
                    value={component}
                    onChange={(e) => setComponent(e.target.value)}
                    className="w-full p-3.5 bg-gray-50 border border-gray-200 rounded-2xl text-xs font-bold text-gray-800 outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="Portal de Autenticação / Login">Portal de Autenticação / Login</option>
                    <option value="Secretaria & Gestão de Estudantes">Secretaria & Gestão de Estudantes</option>
                    <option value="Pautas & Lançamento de Notas">Pautas & Lançamento de Notas</option>
                    <option value="Pagamento de Propinas & Finanças">Pagamento de Propinas & Finanças</option>
                    <option value="Cartões & Scanner QR Code">Cartões & Scanner QR Code</option>
                    <option value="Outro">Outro</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-gray-500 uppercase tracking-wider block">
                    Seu Email / Contacto (Opcional)
                  </label>
                  <input
                    type="email"
                    value={userEmail}
                    onChange={(e) => setUserEmail(e.target.value)}
                    placeholder="Para feedback sobre a resolução"
                    className="w-full p-3.5 bg-gray-50 border border-gray-200 rounded-2xl text-xs font-bold text-gray-800 outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              {/* Telemetry & Logs Attachment Toggle */}
              <div className="p-4 bg-slate-50 rounded-2xl border border-gray-200/80 space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Activity className="w-4 h-4 text-indigo-600" />
                    <span className="text-xs font-black text-gray-800">Telemetria e Logs Front-end</span>
                    <span className="bg-indigo-100 text-indigo-800 text-[9px] font-black px-2 py-0.5 rounded-full">
                      {currentLogs.length} logs capturados
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setShowLogsPreview(!showLogsPreview)}
                      className="text-[10px] font-black text-indigo-600 hover:underline uppercase"
                    >
                      {showLogsPreview ? 'Ocultar' : 'Ver Logs'}
                    </button>
                    <input
                      type="checkbox"
                      checked={includeLogs}
                      onChange={(e) => setIncludeLogs(e.target.checked)}
                      className="w-4 h-4 text-indigo-600 rounded focus:ring-indigo-500"
                    />
                  </div>
                </div>

                <p className="text-[11px] text-gray-500 leading-relaxed">
                  Anexa automaticamente informações do navegador, resolução de tela e erros de execução capturados para acelerar a correção.
                </p>

                {showLogsPreview && (
                  <div className="p-3 bg-slate-900 text-slate-200 rounded-xl font-mono text-[10px] space-y-1.5 max-h-36 overflow-y-auto">
                    <p className="text-indigo-400 font-bold">// Metadados:</p>
                    <p>URL: {sysDiag.url}</p>
                    <p>Browser: {sysDiag.userAgent}</p>
                    <p className="text-indigo-400 font-bold mt-2">// Erros Recentes:</p>
                    {currentLogs.length === 0 ? (
                      <p className="text-slate-500">Nenhum erro crítico de runtime registrado nesta sessão.</p>
                    ) : (
                      currentLogs.map((l, i) => (
                        <div key={i} className="text-rose-300">
                          [{l.timestamp.substring(11, 19)}] {l.message}
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>

              {/* Submit Button */}
              <div className="pt-2 flex flex-col sm:flex-row items-center gap-3">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full sm:flex-1 py-4 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-2xl font-black text-xs uppercase tracking-wider shadow-xl transition-all flex items-center justify-center gap-2 active:scale-98"
                >
                  <Send className="w-4 h-4" />
                  {loading ? 'A Enviar para Bugcrowd...' : 'Submeter Relatório à Equipa'}
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="w-full sm:w-auto px-6 py-4 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-2xl font-black text-xs uppercase tracking-wider transition-all"
                >
                  Cancelar
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
