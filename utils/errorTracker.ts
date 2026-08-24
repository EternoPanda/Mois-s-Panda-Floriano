/**
 * Teu Futuro Digital — Coletor de Erros & Telemetria Front-End (Bugcrowd Integration)
 * Captura erros de runtime, exceções não tratadas e envia relatórios estruturados.
 */

export interface ClientErrorLog {
  timestamp: string;
  message: string;
  source?: string;
  lineno?: number;
  colno?: number;
  stack?: string;
  type: 'runtime' | 'unhandled_rejection' | 'custom_report';
  url: string;
}

export interface BugcrowdReportPayload {
  title: string;
  description: string;
  severity: 'Critical' | 'High' | 'Medium' | 'Low';
  stepsToReproduce?: string;
  component?: string;
  userEmail?: string;
  schoolId?: string;
  errorLogs?: ClientErrorLog[];
  systemMetadata?: {
    userAgent: string;
    screenResolution: string;
    language: string;
    url: string;
    online: boolean;
  };
}

export interface BugcrowdSubmissionResponse {
  success: boolean;
  configured: boolean;
  ticketId: string;
  message: string;
  source: 'bugcrowd_api' | 'simulated_local';
  data?: any;
}

// Armazenamento em memória dos últimos erros do front-end
const capturedLogs: ClientErrorLog[] = [];
const MAX_LOGS = 20;

/**
 * Inicializa os ouvintes globais de erro no navegador.
 */
export function initFrontendErrorTracker() {
  if (typeof window === 'undefined') return;

  // 1. Erros de script JS
  window.addEventListener('error', (event) => {
    const errorLog: ClientErrorLog = {
      timestamp: new Date().toISOString(),
      message: event.message || 'Erro desconhecido de execução',
      source: event.filename,
      lineno: event.lineno,
      colno: event.colno,
      stack: event.error?.stack,
      type: 'runtime',
      url: window.location.href,
    };
    pushLog(errorLog);
  });

  // 2. Rejeições de Promises não tratadas
  window.addEventListener('unhandledrejection', (event) => {
    const errorLog: ClientErrorLog = {
      timestamp: new Date().toISOString(),
      message: event.reason?.message || String(event.reason || 'Unhandled Promise Rejection'),
      stack: event.reason?.stack,
      type: 'unhandled_rejection',
      url: window.location.href,
    };
    pushLog(errorLog);
  });
}

function pushLog(log: ClientErrorLog) {
  capturedLogs.unshift(log);
  if (capturedLogs.length > MAX_LOGS) {
    capturedLogs.pop();
  }
}

/**
 * Retorna os logs de erro capturados recentemente no front-end.
 */
export function getRecentFrontendErrorLogs(): ClientErrorLog[] {
  return [...capturedLogs];
}

/**
 * Obtém os metadados do sistema/dispositivo do utilizador para inclusão no relatório.
 */
export function getSystemDiagnostics() {
  if (typeof window === 'undefined') {
    return {
      userAgent: 'Server-side',
      screenResolution: 'N/A',
      language: 'pt-AO',
      url: '',
      online: true,
    };
  }

  return {
    userAgent: navigator.userAgent,
    screenResolution: `${window.screen.width}x${window.screen.height} (${window.devicePixelRatio || 1}x DPR)`,
    language: navigator.language || 'pt-PT',
    url: window.location.href,
    online: navigator.onLine,
  };
}

/**
 * Envia o relatório de erro/vulnerabilidade para o endpoint seguro da Bugcrowd.
 */
export async function sendBugcrowdReport(report: BugcrowdReportPayload): Promise<BugcrowdSubmissionResponse> {
  const fullPayload = {
    ...report,
    systemMetadata: report.systemMetadata || getSystemDiagnostics(),
    errorLogs: report.errorLogs || getRecentFrontendErrorLogs(),
  };

  try {
    const response = await fetch('/api/security/bugcrowd-report', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(fullPayload),
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Erro ao submeter para Bugcrowd: HTTP ${response.status} - ${errText}`);
    }

    const resData = await response.json();

    // Guardar cópia do relatório submetido no histórico local
    try {
      const savedKey = 'tf_bugcrowd_user_submissions';
      const prev = JSON.parse(localStorage.getItem(savedKey) || '[]');
      const newEntry = {
        id: resData.ticketId || `BG-SUB-${Date.now()}`,
        title: report.title,
        severity: report.severity,
        timestamp: new Date().toISOString(),
        status: 'SUBMITTED',
      };
      localStorage.setItem(savedKey, JSON.stringify([newEntry, ...prev.slice(0, 19)]));
    } catch {}

    return resData;
  } catch (error: any) {
    console.error('Falha ao enviar relatório Bugcrowd:', error);
    return {
      success: false,
      configured: false,
      ticketId: `ERR-${Date.now()}`,
      message: error?.message || 'Falha ao conectar com o serviço de relatórios.',
      source: 'simulated_local',
    };
  }
}
