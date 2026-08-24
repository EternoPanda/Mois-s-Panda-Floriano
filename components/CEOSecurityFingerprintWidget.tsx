import React, { useState, useEffect } from 'react';
import { 
  ShieldAlert, ShieldCheck, Fingerprint, Activity, AlertTriangle, 
  RefreshCw, CheckCircle2, Lock, UserX, Smartphone, Globe, Eye,
  Trash2, Bell, AlertOctagon
} from 'lucide-react';
import { verifyAuthRisk, LoginAttemptLog } from '../utils/authSecurity';

export const CEOSecurityFingerprintWidget: React.FC = () => {
  const [logs, setLogs] = useState<LoginAttemptLog[]>([]);
  const [analyzing, setAnalyzing] = useState(false);
  const [activeAlert, setActiveAlert] = useState<LoginAttemptLog | null>(null);
  const [filter, setFilter] = useState<'all' | 'high_risk' | 'blocked' | 'safe'>('all');
  const [clearedNotice, setClearedNotice] = useState(false);

  const loadLogs = () => {
    try {
      const raw = localStorage.getItem('tf_login_attempts_global');
      if (raw) {
        const parsed: LoginAttemptLog[] = JSON.parse(raw);
        setLogs(parsed);
        // Check for latest high-risk attempts to trigger alert notification
        const highRisk = parsed.find(
          l => (l.status === 'BLOCKED_FRAUD' || l.suspectScore > 50 || l.verdict === 'HIGH_RISK') &&
          Date.now() - new Date(l.timestamp).getTime() < 3600 * 1000 * 24 // last 24h
        );
        if (highRisk) {
          setActiveAlert(highRisk);
        }
      } else {
        setLogs([]);
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    loadLogs();
    const interval = setInterval(loadLogs, 8000);
    return () => clearInterval(interval);
  }, []);

  const handleManualScan = async () => {
    setAnalyzing(true);
    try {
      const res = await verifyAuthRisk({
        email: 'ceo.audit@teufuturo.ao',
        role: 'CEO',
        context: 'ceo_dashboard_live_audit'
      });
      loadLogs();
    } catch (e) {
      console.error(e);
    } finally {
      setAnalyzing(false);
    }
  };

  const handleClearSecurityLogs = () => {
    if (window.confirm('Deseja limpar todos os registos e logs de segurança e tentativas de login para uma nova hospedagem limpa?')) {
      localStorage.removeItem('tf_login_attempts_global');
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.startsWith('tf_login_attempts_')) {
          localStorage.removeItem(k);
        }
      }
      setLogs([]);
      setActiveAlert(null);
      setClearedNotice(true);
      setTimeout(() => setClearedNotice(false), 4000);
    }
  };

  // Metrics
  const totalAttempts = logs.length;
  const highRiskCount = logs.filter(l => l.status === 'BLOCKED_FRAUD' || l.suspectScore > 50 || l.verdict === 'HIGH_RISK').length;
  const blockedCount = logs.filter(l => l.status === 'BLOCKED_FRAUD').length;
  const safeCount = logs.filter(l => l.status === 'SUCCESS' && l.suspectScore <= 35).length;
  const avgRiskScore = totalAttempts > 0 
    ? Math.round(logs.reduce((acc, curr) => acc + (curr.suspectScore || 0), 0) / totalAttempts)
    : 4;

  const filteredLogs = logs.filter(l => {
    if (filter === 'high_risk') return l.suspectScore > 50 || l.verdict === 'HIGH_RISK';
    if (filter === 'blocked') return l.status === 'BLOCKED_FRAUD' || l.status === 'FAILED';
    if (filter === 'safe') return l.status === 'SUCCESS' && l.suspectScore <= 35;
    return true;
  });

  return (
    <div className="space-y-6">
      {/* HIGH RISK FRAUD ALERT BANNER FOR CEO */}
      {activeAlert && (
        <div className="bg-gradient-to-r from-red-950 via-rose-900 to-slate-900 border-2 border-red-500/80 text-white p-6 rounded-3xl shadow-2xl animate-in slide-in-from-top duration-300 relative overflow-hidden">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="p-3.5 bg-red-500/20 text-red-400 rounded-2xl border border-red-500/40 animate-pulse">
                <AlertOctagon className="w-8 h-8" />
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="bg-red-500 text-white font-black text-[9px] uppercase px-2.5 py-0.5 rounded-full">
                    ALERTA DE SEGURANÇA IMEDIATO
                  </span>
                  <span className="text-xs text-red-200 font-mono">
                    Score de Fraude: <strong className="text-white text-sm">{activeAlert.suspectScore}%</strong>
                  </span>
                </div>
                <h3 className="font-black text-lg text-white">
                  Tentativa Suspeita Detetada pelo FingerprintJS Pro
                </h3>
                <p className="text-xs text-rose-100 font-medium">
                  Identificador: <strong className="font-mono text-white">{activeAlert.email}</strong> • Dispositivo ID: <span className="font-mono text-xs text-yellow-300">{activeAlert.visitorId}</span>
                  {activeAlert.reason && ` • Motivo: ${activeAlert.reason}`}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 self-end sm:self-center">
              <button
                onClick={() => setActiveAlert(null)}
                className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white text-xs font-black uppercase rounded-xl transition cursor-pointer"
              >
                Reconhecer Alerta
              </button>
            </div>
          </div>
        </div>
      )}

      {clearedNotice && (
        <div className="bg-emerald-600 text-white p-4 rounded-2xl text-xs font-black text-center flex items-center justify-center gap-2 shadow-lg animate-fade-in">
          <CheckCircle2 className="w-4 h-4" /> Registos de segurança limpos com sucesso para nova hospedagem!
        </div>
      )}

      {/* EXECUTIVE FINGERPRINTJS PRO SOC PANEL */}
      <div className="bg-white rounded-[2.5rem] p-8 border border-slate-100 shadow-xl space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-6 border-b border-slate-100">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center border border-emerald-100">
              <Fingerprint className="w-8 h-8" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-xl font-black text-slate-900 tracking-tight">
                  Resumo de Acessos & Inteligência de Dispositivos (FingerprintJS Pro)
                </h3>
                <span className="bg-emerald-100 text-emerald-800 text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full">
                  Online & Ativo
                </span>
              </div>
              <p className="text-xs text-slate-500 font-medium mt-0.5">
                Rastreamento em tempo real de Visitor IDs, fraud scores, prevenção de clonagem e bots maliciosos.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleManualScan}
              disabled={analyzing}
              className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider flex items-center gap-1.5 transition shadow-sm disabled:opacity-50 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${analyzing ? 'animate-spin' : ''}`} />
              {analyzing ? 'Analisando...' : 'Verificar Dispositivo'}
            </button>

            <button
              onClick={handleClearSecurityLogs}
              className="bg-slate-100 hover:bg-rose-50 hover:text-rose-700 text-slate-600 px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider flex items-center gap-1.5 transition cursor-pointer"
              title="Limpar todos os logs"
            >
              <Trash2 className="w-3.5 h-3.5" /> Limpar Logs
            </button>
          </div>
        </div>

        {/* METRICS ROW */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-5 bg-slate-50 rounded-2xl border border-slate-100 space-y-1">
            <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5 text-blue-500" /> Total Tentativas
            </span>
            <p className="text-2xl font-black text-slate-800">{totalAttempts}</p>
            <p className="text-[10px] text-slate-400 font-medium">Registadas na plataforma</p>
          </div>

          <div className="p-5 bg-emerald-50/70 rounded-2xl border border-emerald-100 space-y-1">
            <span className="text-[10px] font-black uppercase text-emerald-600 tracking-wider flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5" /> Acessos Seguros
            </span>
            <p className="text-2xl font-black text-emerald-900">{safeCount}</p>
            <p className="text-[10px] text-emerald-600 font-medium">Verificados sem anomalias</p>
          </div>

          <div className="p-5 bg-rose-50/70 rounded-2xl border border-rose-100 space-y-1">
            <span className="text-[10px] font-black uppercase text-rose-600 tracking-wider flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5" /> Alto Risco / Fraude
            </span>
            <p className="text-2xl font-black text-rose-900">{highRiskCount}</p>
            <p className="text-[10px] text-rose-600 font-medium">Scores superiores a 50%</p>
          </div>

          <div className="p-5 bg-slate-950 text-white rounded-2xl space-y-1">
            <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-emerald-400" /> Índice Médio de Risco
            </span>
            <p className="text-2xl font-black text-emerald-400">{avgRiskScore}%</p>
            <p className="text-[10px] text-slate-400 font-medium">Algoritmo FingerprintJS Pro</p>
          </div>
        </div>

        {/* FILTER BAR & LOGS TABLE */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
              <button
                onClick={() => setFilter('all')}
                className={`px-3 py-1.5 text-xs font-black rounded-lg uppercase tracking-wider transition ${
                  filter === 'all' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                Todos ({logs.length})
              </button>
              <button
                onClick={() => setFilter('high_risk')}
                className={`px-3 py-1.5 text-xs font-black rounded-lg uppercase tracking-wider transition ${
                  filter === 'high_risk' ? 'bg-rose-600 text-white' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                🚨 Alto Risco ({highRiskCount})
              </button>
              <button
                onClick={() => setFilter('blocked')}
                className={`px-3 py-1.5 text-xs font-black rounded-lg uppercase tracking-wider transition ${
                  filter === 'blocked' ? 'bg-red-600 text-white' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                Bloqueados ({blockedCount})
              </button>
              <button
                onClick={() => setFilter('safe')}
                className={`px-3 py-1.5 text-xs font-black rounded-lg uppercase tracking-wider transition ${
                  filter === 'safe' ? 'bg-emerald-600 text-white' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                Seguros ({safeCount})
              </button>
            </div>

            <span className="text-xs text-slate-400 font-medium">
              Sincronização em tempo real com Proxy de Cibersegurança
            </span>
          </div>

          {/* LOGS LIST */}
          <div className="border border-slate-100 rounded-2xl overflow-hidden">
            {filteredLogs.length === 0 ? (
              <div className="p-8 text-center text-slate-400 space-y-2 bg-slate-50/50">
                <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto" />
                <p className="font-bold text-sm text-slate-700">Nenhum registo sob este critério de segurança.</p>
                <p className="text-xs text-slate-400">As tentativas de acesso serão auditadas e apresentadas aqui automaticamente.</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100 max-h-96 overflow-y-auto">
                {filteredLogs.map((log) => {
                  const isHighRisk = log.suspectScore > 50 || log.verdict === 'HIGH_RISK' || log.status === 'BLOCKED_FRAUD';
                  return (
                    <div
                      key={log.id}
                      className={`p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 transition ${
                        isHighRisk ? 'bg-rose-50/50 hover:bg-rose-50' : 'bg-white hover:bg-slate-50/80'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div
                          className={`p-2.5 rounded-xl shrink-0 mt-0.5 ${
                            isHighRisk
                              ? 'bg-rose-100 text-rose-700'
                              : log.status === 'SUCCESS'
                              ? 'bg-emerald-100 text-emerald-700'
                              : 'bg-amber-100 text-amber-700'
                          }`}
                        >
                          <Fingerprint className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-black text-xs text-slate-900">{log.email}</span>
                            {log.role && (
                              <span className="text-[9px] font-black uppercase bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">
                                {log.role}
                              </span>
                            )}
                            <span
                              className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full ${
                                log.status === 'SUCCESS'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : log.status === 'BLOCKED_FRAUD'
                                  ? 'bg-red-100 text-red-800 font-black'
                                  : 'bg-amber-100 text-amber-800'
                              }`}
                            >
                              {log.status === 'BLOCKED_FRAUD' ? 'Bloqueado (Fraude)' : log.status === 'SUCCESS' ? 'Acesso Permitido' : 'Falha Credenciais'}
                            </span>
                          </div>
                          <p className="text-xs text-slate-500 font-mono mt-1">
                            VisitorId: <span className="text-slate-700 font-bold">{log.visitorId}</span>
                            {log.reason && <span className="text-rose-600 font-sans block sm:inline sm:ml-2">({log.reason})</span>}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-4 self-end sm:self-center shrink-0">
                        <div className="text-right">
                          <span
                            className={`text-xs font-black block font-mono ${
                              isHighRisk ? 'text-red-600' : 'text-emerald-600'
                            }`}
                          >
                            Score: {log.suspectScore}% ({log.verdict || (isHighRisk ? 'HIGH_RISK' : 'SAFE')})
                          </span>
                          <span className="text-[10px] text-slate-400">
                            {new Date(log.timestamp).toLocaleTimeString('pt-AO')}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
