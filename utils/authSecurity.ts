/**
 * Teu Futuro Digital — Módulo de Segurança de Autenticação & FingerprintJS Pro
 * Monitora tentativas de login suspeitas, identifica dispositivos e previne fraudes.
 */

export interface FraudDetectionResult {
  allowed: boolean;
  verdict: 'SAFE' | 'SUSPICIOUS' | 'HIGH_RISK';
  suspectScore: number;
  visitorId: string;
  botDetected: boolean;
  vpnDetected: boolean;
  summary: string;
  source: 'fingerprintjs_pro' | 'simulated_local';
  timestamp: string;
  details?: any;
}

export interface LoginAttemptLog {
  id: string;
  timestamp: string;
  email: string;
  role?: string;
  schoolId?: string;
  status: 'SUCCESS' | 'FAILED' | 'BLOCKED_FRAUD';
  visitorId: string;
  suspectScore: number;
  verdict: string;
  ip?: string;
  userAgent?: string;
  reason?: string;
}

/**
 * Gera ou recupera um identificador persistente e único para o dispositivo atual.
 */
export function getDeviceVisitorId(): string {
  const storageKey = 'tf_device_visitor_id';
  let visitorId = localStorage.getItem(storageKey);
  if (!visitorId) {
    const screenData = `${window.screen.width}x${window.screen.height}_${window.screen.colorDepth}`;
    const rand = Math.random().toString(36).substring(2, 12);
    const hash = btoa(`${navigator.userAgent}_${screenData}_${rand}`).replace(/[^a-zA-Z0-9]/g, '').substring(0, 24);
    visitorId = `vis_${hash}`;
    localStorage.setItem(storageKey, visitorId);
  }
  return visitorId;
}

/**
 * Executa a análise de integridade e antifraude via FingerprintJS Pro no backend Express.
 */
export async function verifyAuthRisk(params: {
  email: string;
  role?: string;
  schoolId?: string;
  context?: string;
}): Promise<FraudDetectionResult> {
  const visitorId = getDeviceVisitorId();

  try {
    const response = await fetch('/api/security/fraud-detection', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        visitorId,
        requestId: `auth_${Date.now()}`,
        context: params.context || 'login_verification',
        userAgent: navigator.userAgent,
      }),
    });

    if (!response.ok) {
      throw new Error(`Falha na verificação de fraude: HTTP ${response.status}`);
    }

    const payload = await response.json();
    const data = payload?.data || {};

    const suspectScore = typeof data.suspectScore === 'number' ? data.suspectScore : 5;
    const botDetected = data?.bot?.result === 'detected' || (data?.bot?.probability && data.bot.probability > 0.7);
    const vpnDetected = !!data?.vpn?.result;

    let verdict: 'SAFE' | 'SUSPICIOUS' | 'HIGH_RISK' = 'SAFE';
    if (suspectScore > 65 || botDetected) {
      verdict = 'HIGH_RISK';
    } else if (suspectScore > 35 || vpnDetected) {
      verdict = 'SUSPICIOUS';
    }

    // Permitido se não for categorizado como alto risco severo
    const allowed = verdict !== 'HIGH_RISK';

    return {
      allowed,
      verdict,
      suspectScore,
      visitorId: data.visitorId || visitorId,
      botDetected: !!botDetected,
      vpnDetected: !!vpnDetected,
      summary: data.summary || (allowed ? 'Autenticação autorizada.' : 'Atividade com elevado risco de anomalia.'),
      source: payload.source || 'fingerprintjs_pro',
      timestamp: data.timestamp || new Date().toISOString(),
      details: data,
    };
  } catch (error: any) {
    console.warn('Fallback na verificação FingerprintJS Pro:', error);
    // Modo de resiliência: não bloqueia o utilizador legítimo por indisponibilidade momentânea
    return {
      allowed: true,
      verdict: 'SAFE',
      suspectScore: 10,
      visitorId,
      botDetected: false,
      vpnDetected: false,
      summary: 'Verificação em modo de contingência local.',
      source: 'simulated_local',
      timestamp: new Date().toISOString(),
    };
  }
}

/**
 * Regista o histórico da tentativa de login no log de auditoria e segurança.
 */
export function recordLoginAttempt(attempt: Omit<LoginAttemptLog, 'id' | 'timestamp'>): LoginAttemptLog {
  const sId = attempt.schoolId || 'global';
  const storageKey = `tf_login_attempts_${sId}`;
  
  const newLog: LoginAttemptLog = {
    ...attempt,
    id: `log_auth_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    timestamp: new Date().toISOString(),
  };

  try {
    const raw = localStorage.getItem(storageKey);
    const logs: LoginAttemptLog[] = raw ? JSON.parse(raw) : [];
    const updated = [newLog, ...logs.slice(0, 49)]; // Guarda as 50 mais recentes
    localStorage.setItem(storageKey, JSON.stringify(updated));

    // Espelho global para supervisão do CEO
    const globalRaw = localStorage.getItem('tf_login_attempts_global');
    const globalLogs: LoginAttemptLog[] = globalRaw ? JSON.parse(globalRaw) : [];
    localStorage.setItem('tf_login_attempts_global', JSON.stringify([newLog, ...globalLogs.slice(0, 99)]));
  } catch (e) {
    console.error('Erro ao guardar log de tentativa de login:', e);
  }

  return newLog;
}

/**
 * Obtém número de falhas recentes de login no dispositivo para prevenção de brute force.
 */
export function getRecentFailedAttemptsCount(email?: string): number {
  try {
    const raw = localStorage.getItem('tf_login_attempts_global');
    if (!raw) return 0;
    const logs: LoginAttemptLog[] = JSON.parse(raw);
    const tenMinutesAgo = Date.now() - 10 * 60 * 1000;
    
    return logs.filter(log => {
      const isRecent = new Date(log.timestamp).getTime() > tenMinutesAgo;
      const isFailed = log.status === 'FAILED' || log.status === 'BLOCKED_FRAUD';
      const matchesEmail = !email || log.email.toLowerCase() === email.toLowerCase();
      return isRecent && isFailed && matchesEmail;
    }).length;
  } catch {
    return 0;
  }
}
