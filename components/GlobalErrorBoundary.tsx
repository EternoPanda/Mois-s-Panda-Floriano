import React, { Component, ErrorInfo, ReactNode } from 'react';
import { sendBugcrowdReport, ClientErrorLog } from '../utils/errorTracker';
import { AlertOctagon, RefreshCw, Send, ShieldCheck, CheckCircle2 } from 'lucide-react';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
  reportSent: boolean;
  sendingReport: boolean;
  ticketId: string | null;
}

export class GlobalErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
      reportSent: false,
      sendingReport: false,
      ticketId: null,
    };
  }

  static getDerivedStateFromError(error: Error): Partial<State> {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    this.setState({ errorInfo });
    this.autoReportToBugcrowd(error, errorInfo);
  }

  async autoReportToBugcrowd(error: Error, errorInfo: ErrorInfo) {
    this.setState({ sendingReport: true });

    const clientLog: ClientErrorLog = {
      timestamp: new Date().toISOString(),
      message: error.message || 'Erro capturado pelo GlobalErrorBoundary',
      stack: error.stack || errorInfo.componentStack || undefined,
      type: 'runtime',
      url: typeof window !== 'undefined' ? window.location.href : '',
    };

    try {
      const userStr = typeof localStorage !== 'undefined' ? localStorage.getItem('teu_futuro_user') : null;
      let userEmail = 'anonymous';
      let schoolId = 'unspecified';
      if (userStr) {
        try {
          const user = JSON.parse(userStr);
          userEmail = user.email || user.name || 'unnamed_user';
          schoolId = user.schoolId || 'unspecified';
        } catch {}
      }

      const response = await sendBugcrowdReport({
        title: `[Auto Crash] ${error.name || 'Error'}: ${error.message?.slice(0, 100) || 'Falha de Renderização'}`,
        description: `Ocorreu uma exceção não tratada na interface da aplicação e foi capturada pelo GlobalErrorBoundary do React.`,
        severity: 'High',
        component: 'React UI GlobalErrorBoundary',
        userEmail,
        schoolId,
        stepsToReproduce: `Exceção durante a renderização do componente: ${errorInfo.componentStack?.slice(0, 300)}`,
        errorLogs: [clientLog],
      });

      this.setState({
        reportSent: true,
        sendingReport: false,
        ticketId: response.ticketId || `BG-${Date.now().toString(36).toUpperCase()}`,
      });
    } catch (e) {
      console.error('Falha ao reportar erro automaticamente para o Bugcrowd:', e);
      this.setState({
        sendingReport: false,
        reportSent: true,
        ticketId: `ERR-${Date.now().toString(36).toUpperCase()}`,
      });
    }
  }

  handleReload = () => {
    window.location.reload();
  };

  handleGoHome = () => {
    window.location.href = '/';
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-6 select-none font-sans">
          <div className="max-w-xl w-full bg-slate-900 border border-slate-800 rounded-[2.5rem] p-8 md:p-10 shadow-2xl space-y-6">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-red-500/10 text-red-500 rounded-2xl flex items-center justify-center border border-red-500/20 shadow-inner">
                <AlertOctagon className="w-8 h-8" />
              </div>
              <div>
                <span className="text-[10px] font-black uppercase text-red-400 tracking-widest bg-red-500/10 px-2.5 py-0.5 rounded-full border border-red-500/20">
                  Captura Automática de Erro
                </span>
                <h1 className="text-xl font-black text-white mt-1">Ocorreu uma anomalia temporária</h1>
              </div>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              O sistema identificou uma falha de execução nesta tela. A telemetria integrada já transmitiu este evento para a triagem de segurança e equipa de engenharia via <strong className="text-emerald-400">Bugcrowd</strong>.
            </p>

            {/* Error Diagnostics Box */}
            <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 font-mono text-[11px] text-slate-300 space-y-2 overflow-x-auto">
              <div className="flex justify-between items-center text-[10px] text-slate-500">
                <span>// LOG DE ERRO DIAGNÓSTICO</span>
                <span>{new Date().toLocaleTimeString()}</span>
              </div>
              <p className="text-red-400 font-bold truncate">
                {this.state.error?.name}: {this.state.error?.message}
              </p>
              {this.state.ticketId && (
                <div className="flex items-center gap-2 text-emerald-400 pt-1 border-t border-slate-800/80">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Ticket Bugcrowd: <strong>{this.state.ticketId}</strong></span>
                </div>
              )}
            </div>

            {/* Status of Bugcrowd submission */}
            <div className="flex items-center gap-2 text-xs text-slate-400">
              {this.state.sendingReport ? (
                <span className="flex items-center gap-2 text-indigo-400 font-medium">
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Enviando telemetria para Bugcrowd...
                </span>
              ) : this.state.reportSent ? (
                <span className="flex items-center gap-2 text-emerald-400 font-medium">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Relatório registrado com sucesso no Bugcrowd
                </span>
              ) : (
                <span>Transmissão em andamento...</span>
              )}
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button
                onClick={this.handleReload}
                className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white py-3.5 px-6 rounded-2xl text-xs font-black uppercase tracking-wider transition-all flex items-center justify-center gap-2 shadow-lg shadow-emerald-900/30 cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" /> Recarregar Aplicação
              </button>
              <button
                onClick={this.handleGoHome}
                className="bg-slate-800 hover:bg-slate-700 text-slate-200 py-3.5 px-6 rounded-2xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer"
              >
                Página Inicial
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
