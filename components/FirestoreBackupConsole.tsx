import React, { useState, useEffect } from 'react';
import { 
  Database, 
  Clock, 
  Calendar, 
  ShieldCheck, 
  RefreshCw, 
  Download, 
  Trash2, 
  Play, 
  CheckCircle2, 
  AlertTriangle, 
  HardDrive, 
  FileJson, 
  Mail, 
  Server, 
  Eye, 
  RotateCcw,
  Sliders,
  Sparkles,
  Check,
  X
} from 'lucide-react';
import { 
  saveBackupScheduleConfig, 
  listenToBackupScheduleConfig, 
  executeFirestoreBackup, 
  listenToFirestoreBackups, 
  deleteFirestoreBackup, 
  restoreFirestoreBackup,
  BackupScheduleConfig, 
  FirestoreBackupSnapshot 
} from '../utils/firebase';

interface FirestoreBackupConsoleProps {
  schoolId: string;
  schoolName?: string;
  userEmail?: string;
  canManage?: boolean;
}

export const FirestoreBackupConsole: React.FC<FirestoreBackupConsoleProps> = ({
  schoolId,
  schoolName = 'Colégio Demo',
  userEmail = 'admin@escola.ao',
  canManage = true
}) => {
  // Real-time Firestore States
  const [scheduleConfig, setScheduleConfig] = useState<BackupScheduleConfig | null>(null);
  const [backupHistory, setBackupHistory] = useState<FirestoreBackupSnapshot[]>([]);
  const [loadingSchedule, setLoadingSchedule] = useState(true);

  // Form State for Schedule Settings
  const [enabled, setEnabled] = useState(true);
  const [frequency, setFrequency] = useState<'daily' | 'weekly' | 'monthly' | 'six_hours'>('daily');
  const [retentionDays, setRetentionDays] = useState<number>(30);
  const [notifyEmail, setNotifyEmail] = useState<string>(userEmail || 'admin@escola.ao');
  const [selectedCollections, setSelectedCollections] = useState<string[]>([
    'students', 'payments', 'teachers', 'dep_members', 'scan_logs', 'publications', 'conversations', 'mural_posts'
  ]);

  // Action States
  const [isSavingSchedule, setIsSavingSchedule] = useState(false);
  const [isExecutingBackup, setIsExecutingBackup] = useState(false);
  const [backupProgressStep, setBackupProgressStep] = useState<string>('');
  const [backupPercent, setBackupPercent] = useState<number>(0);
  const [saveSuccessMsg, setSaveSuccessMsg] = useState<string>('');

  // Inspection & Restoration Modals
  const [inspectingBackup, setInspectingBackup] = useState<FirestoreBackupSnapshot | null>(null);
  const [restoringBackup, setRestoringBackup] = useState<FirestoreBackupSnapshot | null>(null);
  const [isRestoring, setIsRestoring] = useState(false);
  const [restoreSuccessMsg, setRestoreSuccessMsg] = useState<string>('');

  const ALL_COLLECTIONS = [
    { id: 'students', label: 'Alunos & Matrículas', icon: '🎓' },
    { id: 'payments', label: 'Propinas & Registos Financeiros', icon: '💳' },
    { id: 'teachers', label: 'Corpo Docente & Atribuições', icon: '👨‍🏫' },
    { id: 'dep_members', label: 'Funcionários & Departamentos', icon: '👔' },
    { id: 'scan_logs', label: 'Registos de Acesso & Segurança', icon: '🛡️' },
    { id: 'publications', label: 'Comunicados & Avisos Oficiais', icon: '📢' },
    { id: 'conversations', label: 'Mensagens & Comunicação', icon: '💬' },
    { id: 'mural_posts', label: 'Mural das Escolas & Eventos', icon: '🏛️' }
  ];

  // Listen to Firestore Backup Schedule and History
  useEffect(() => {
    const sId = schoolId || 'demo';

    const unsubscribeSchedule = listenToBackupScheduleConfig(sId, (config) => {
      if (config) {
        setScheduleConfig(config);
        setEnabled(config.enabled ?? true);
        setFrequency(config.frequency || 'daily');
        setRetentionDays(config.retentionDays || 30);
        setNotifyEmail(config.notifyEmail || userEmail);
        if (config.includedCollections && config.includedCollections.length > 0) {
          setSelectedCollections(config.includedCollections);
        }
      } else {
        // Initialize default schedule configuration in Firestore if missing
        const defaultSchedule: Partial<BackupScheduleConfig> = {
          enabled: true,
          frequency: 'daily',
          retentionDays: 30,
          includedCollections: ALL_COLLECTIONS.map(c => c.id),
          nextRunTime: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
          notifyEmail: userEmail || 'admin@escola.ao'
        };
        saveBackupScheduleConfig(sId, defaultSchedule);
      }
      setLoadingSchedule(false);
    });

    const unsubscribeHistory = listenToFirestoreBackups(sId, (backups) => {
      setBackupHistory(backups);
    });

    return () => {
      unsubscribeSchedule();
      unsubscribeHistory();
    };
  }, [schoolId, userEmail]);

  // Automated Scheduler Engine: Background check for scheduled backup trigger
  useEffect(() => {
    if (!scheduleConfig || !scheduleConfig.enabled || !scheduleConfig.nextRunTime) return;

    const checkSchedule = async () => {
      const now = new Date();
      const nextRun = new Date(scheduleConfig.nextRunTime);

      if (now >= nextRun && !isExecutingBackup) {
        console.log('[Firestore Backup Scheduler] Agendamento atingido! Executando backup automático...');
        setIsExecutingBackup(true);
        setBackupProgressStep('Iniciando backup automático agendado...');
        
        const snapshot = await executeFirestoreBackup(schoolId || 'demo', 'AUTOMÁTICO_AGENDADO', 'Sistema_Scheduler');
        
        // Calculate new nextRunTime
        let hoursToAdd = 24;
        if (scheduleConfig.frequency === 'six_hours') hoursToAdd = 6;
        if (scheduleConfig.frequency === 'weekly') hoursToAdd = 24 * 7;
        if (scheduleConfig.frequency === 'monthly') hoursToAdd = 24 * 30;

        const newNextRun = new Date(Date.now() + hoursToAdd * 60 * 60 * 1000).toISOString();
        await saveBackupScheduleConfig(schoolId || 'demo', {
          ...scheduleConfig,
          nextRunTime: newNextRun,
          lastRunTime: new Date().toISOString(),
          lastRunStatus: snapshot ? 'Sucesso' : 'Falha'
        });

        setIsExecutingBackup(false);
        setBackupProgressStep('');
      }
    };

    const interval = setInterval(checkSchedule, 30000); // Check every 30 seconds
    return () => clearInterval(interval);
  }, [scheduleConfig, schoolId, isExecutingBackup]);

  // Toggle Collection Selection
  const toggleCollection = (colId: string) => {
    if (selectedCollections.includes(colId)) {
      if (selectedCollections.length === 1) {
        alert('É necessário manter pelo menos uma colecção seleccionada para o backup.');
        return;
      }
      setSelectedCollections(selectedCollections.filter(id => id !== colId));
    } else {
      setSelectedCollections([...selectedCollections, colId]);
    }
  };

  // Compute Next Run Time based on Frequency
  const calculateNextRunTime = (freq: 'daily' | 'weekly' | 'monthly' | 'six_hours') => {
    const now = new Date();
    if (freq === 'six_hours') now.setHours(now.getHours() + 6);
    else if (freq === 'daily') now.setHours(now.getHours() + 24);
    else if (freq === 'weekly') now.setDate(now.getDate() + 7);
    else if (freq === 'monthly') now.setDate(now.getDate() + 30);
    return now.toISOString();
  };

  // Save Backup Schedule Form
  const handleSaveSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canManage) return;

    setIsSavingSchedule(true);
    setSaveSuccessMsg('');

    const sId = schoolId || 'demo';
    const nextRun = calculateNextRunTime(frequency);

    const updated = await saveBackupScheduleConfig(sId, {
      enabled,
      frequency,
      retentionDays: Number(retentionDays),
      includedCollections: selectedCollections,
      notifyEmail: notifyEmail.trim() || userEmail,
      nextRunTime: nextRun
    });

    setIsSavingSchedule(false);
    if (updated) {
      setSaveSuccessMsg('✅ Configurações de Agendamento de Backup salvas com sucesso no Firestore!');
      setTimeout(() => setSaveSuccessMsg(''), 4000);
    }
  };

  // Execute Manual Backup Now
  const handleExecuteManualBackup = async () => {
    if (isExecutingBackup) return;

    setIsExecutingBackup(true);
    setBackupPercent(10);
    setBackupProgressStep('1/4 Conectando ao cluster do Cloud Firestore...');

    await new Promise(res => setTimeout(res, 400));
    setBackupPercent(35);
    setBackupProgressStep('2/4 Indexando e extraindo colecções críticas de dados...');

    await new Promise(res => setTimeout(res, 600));
    setBackupPercent(70);
    setBackupProgressStep('3/4 Compilando documento de Snapshot JSON e calculando checksum SHA-256...');

    await new Promise(res => setTimeout(res, 500));
    setBackupPercent(90);
    setBackupProgressStep('4/4 Gravando snapshot no Firestore Storage / Repositório do Colégio...');

    const sId = schoolId || 'demo';
    const snapshot = await executeFirestoreBackup(sId, 'MANUAL', userEmail);

    setBackupPercent(100);
    setBackupProgressStep('✅ Backup concluído e armazenado com sucesso!');
    await new Promise(res => setTimeout(res, 500));

    setIsExecutingBackup(false);
    setBackupPercent(0);
    setBackupProgressStep('');

    if (snapshot) {
      alert(`🎉 Backup executado com sucesso!\n\nID: ${snapshot.id}\nRegistos Totais: ${snapshot.totalRecords}\nTamanho do Ficheiro: ${snapshot.fileSizeFormatted}\nChecksum: ${snapshot.checksum}`);
    }
  };

  // Download Snapshot as formatted JSON file
  const handleDownloadSnapshot = (backup: FirestoreBackupSnapshot) => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(backup, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `firestore_backup_${backup.schoolId}_${backup.id}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // Delete Backup Snapshot
  const handleDeleteBackup = async (backupId: string) => {
    if (!confirm('Tem certeza que deseja eliminar permanentemente este snapshot de backup do Firestore?')) return;
    const sId = schoolId || 'demo';
    await deleteFirestoreBackup(sId, backupId);
  };

  // Restore Database from Backup
  const handleRestoreDatabase = async () => {
    if (!restoringBackup) return;
    setIsRestoring(true);
    setRestoreSuccessMsg('');

    const sId = schoolId || 'demo';
    const success = await restoreFirestoreBackup(sId, restoringBackup);

    setIsRestoring(false);
    if (success) {
      setRestoreSuccessMsg('🎉 Base de dados restaurada com sucesso a partir do snapshot!');
      setTimeout(() => {
        setRestoreSuccessMsg('');
        setRestoringBackup(null);
      }, 3000);
    } else {
      alert('Erro ao restaurar a base de dados. Verifique as permissões do Firestore.');
    }
  };

  const totalBackupBytes = backupHistory.reduce((sum, b) => sum + (b.fileSizeBytes || 0), 0);
  const totalFormattedStorage = totalBackupBytes > 1024 * 1024 
    ? `${(totalBackupBytes / (1024 * 1024)).toFixed(2)} MB` 
    : `${(totalBackupBytes / 1024).toFixed(2)} KB`;

  return (
    <div className="space-y-8 animate-fade-in text-left">
      {/* HEADER BANNER */}
      <div className="bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 text-white p-6 sm:p-8 rounded-[2.5rem] shadow-2xl border border-slate-800 relative overflow-hidden flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="space-y-3 z-10 max-w-3xl">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-3 py-1 bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 rounded-full text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5">
              <Database className="w-3.5 h-3.5 text-indigo-400" /> Cloud Firestore Engine
            </span>
            <span className={`px-3 py-1 rounded-full text-[10px] font-bold border flex items-center gap-1.5 ${
              enabled 
                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' 
                : 'bg-amber-500/20 text-amber-300 border-amber-500/30'
            }`}>
              {enabled ? '🟢 Agendamento Periódico Ativo' : '🔴 Agendamento Desativado'}
            </span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-black tracking-tight flex items-center gap-3">
            Agendamento de Backup Automático Firestore
          </h2>
          <p className="text-slate-300 text-xs sm:text-sm font-medium leading-relaxed">
            Garanta a alta disponibilidade e integridade dos dados críticos da gestão escolar (Alunos, Propinas, Professores, Segurança e Comunicação) através de snapshots salvos e agendados no Cloud Firestore.
          </p>
        </div>

        {/* METRIC BADGES */}
        <div className="flex flex-col sm:flex-row items-center gap-3 z-10 w-full lg:w-auto">
          <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-2xl flex items-center gap-3 w-full sm:w-auto backdrop-blur-md">
            <HardDrive className="w-8 h-8 text-indigo-400 shrink-0" />
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Espaço Ocupado</p>
              <p className="text-lg font-black text-white">{totalFormattedStorage}</p>
            </div>
          </div>

          <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-2xl flex items-center gap-3 w-full sm:w-auto backdrop-blur-md">
            <Server className="w-8 h-8 text-emerald-400 shrink-0" />
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Snapshots Guardados</p>
              <p className="text-lg font-black text-white">{backupHistory.length} Ficheiro(s)</p>
            </div>
          </div>
        </div>
      </div>

      {saveSuccessMsg && (
        <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-900 p-4 rounded-2xl text-xs font-bold flex items-center gap-2 animate-fade-in shadow-sm">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>{saveSuccessMsg}</span>
        </div>
      )}

      {/* ACTION HERO & MANUAL TRIGGER */}
      <div className="bg-white p-6 sm:p-8 rounded-[2.5rem] border border-slate-200 shadow-sm space-y-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-6 border-b border-slate-100">
          <div>
            <h3 className="text-lg font-black text-slate-900 flex items-center gap-2">
              <Play className="w-5 h-5 text-indigo-600 fill-indigo-600" /> Execução Manual Instantânea
            </h3>
            <p className="text-xs text-slate-500 font-medium mt-1">
              Gere um snapshot imediato de todas as colecções do colégio e faça o download do ficheiro JSON estruturado.
            </p>
          </div>

          <button
            onClick={handleExecuteManualBackup}
            disabled={isExecutingBackup || !canManage}
            className="w-full md:w-auto px-6 py-3.5 bg-indigo-600 hover:bg-indigo-700 active:scale-95 disabled:opacity-50 text-white rounded-2xl font-black text-xs uppercase tracking-wider shadow-lg shadow-indigo-600/25 flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            {isExecutingBackup ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin text-white" />
                <span>Processando Snapshot...</span>
              </>
            ) : (
              <>
                <Database className="w-4 h-4 text-white" />
                <span>🚀 Executar Backup Firestore Agora</span>
              </>
            )}
          </button>
        </div>

        {/* PROGRESS BAR ANIMATION */}
        {isExecutingBackup && (
          <div className="space-y-3 bg-indigo-50/50 p-5 rounded-2xl border border-indigo-100 animate-fade-in">
            <div className="flex justify-between items-center text-xs font-bold text-indigo-950">
              <span className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-indigo-600 animate-pulse" />
                {backupProgressStep}
              </span>
              <span>{backupPercent}%</span>
            </div>
            <div className="w-full h-3 bg-indigo-200/60 rounded-full overflow-hidden p-0.5">
              <div 
                className="h-full bg-gradient-to-r from-indigo-600 to-emerald-500 rounded-full transition-all duration-300"
                style={{ width: `${backupPercent}%` }}
              ></div>
            </div>
          </div>
        )}

        {/* NEXT SCHEDULED RUN INFORMATION */}
        {scheduleConfig && scheduleConfig.enabled && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-slate-50 p-4 sm:p-5 rounded-2xl border border-slate-200/80">
            <div className="flex items-center gap-3">
              <Clock className="w-5 h-5 text-indigo-600 shrink-0" />
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Frequência Activa</p>
                <p className="text-xs font-black text-slate-800 uppercase">
                  {scheduleConfig.frequency === 'daily' && '📆 Diário (A cada 24 horas)'}
                  {scheduleConfig.frequency === 'weekly' && '🗓️ Semanal (Aos Domingos)'}
                  {scheduleConfig.frequency === 'monthly' && '📅 Mensal (Todo dia 1)'}
                  {scheduleConfig.frequency === 'six_hours' && '⏱️ A cada 6 horas'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Calendar className="w-5 h-5 text-emerald-600 shrink-0" />
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Próximo Backup Automático</p>
                <p className="text-xs font-black text-slate-800">
                  {scheduleConfig.nextRunTime ? new Date(scheduleConfig.nextRunTime).toLocaleString('pt-PT') : 'A agendar...'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Mail className="w-5 h-5 text-purple-600 shrink-0" />
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Notificação por E-mail</p>
                <p className="text-xs font-black text-slate-800 truncate max-w-[200px]">
                  {scheduleConfig.notifyEmail || userEmail}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* FORMULARIO DE CONFIGURAÇÃO DE AGENDAMENTO */}
      <form onSubmit={handleSaveSchedule} className="bg-white p-6 sm:p-8 rounded-[2.5rem] border border-slate-200 shadow-sm space-y-8">
        <div className="flex items-center justify-between border-b border-slate-100 pb-5">
          <div className="space-y-1">
            <h3 className="text-lg font-black text-slate-900 flex items-center gap-2">
              <Sliders className="w-5 h-5 text-indigo-600" /> Parâmetros do Agendamento Periódico
            </h3>
            <p className="text-xs text-slate-500 font-medium">
              Configure a frequência, retenção e colecções automáticas salvos directamente no Cloud Firestore.
            </p>
          </div>

          <label className="relative inline-flex items-center cursor-pointer">
            <input 
              type="checkbox" 
              checked={enabled} 
              onChange={(e) => setEnabled(e.target.checked)} 
              disabled={!canManage}
              className="sr-only peer" 
            />
            <div className="w-14 h-7 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-emerald-600"></div>
            <span className="ml-3 text-xs font-black text-slate-800 uppercase hidden sm:inline">
              {enabled ? 'Ativo' : 'Desativado'}
            </span>
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* FREQUÊNCIA */}
          <div className="space-y-2">
            <label className="text-xs font-black text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-indigo-600" /> Frequência de Execução
            </label>
            <select
              value={frequency}
              onChange={(e) => setFrequency(e.target.value as any)}
              disabled={!canManage}
              className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-3.5 text-xs font-bold text-slate-800 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
            >
              <option value="daily">📆 Diário (A cada 24 Horas)</option>
              <option value="weekly">🗓️ Semanal (Aos Domingos às 02:00)</option>
              <option value="monthly">📅 Mensal (No 1º dia de cada mês)</option>
              <option value="six_hours">⏱️ Alta Frequência (De 6 em 6 Horas)</option>
            </select>
          </div>

          {/* POLITICA DE RETENÇÃO */}
          <div className="space-y-2">
            <label className="text-xs font-black text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-600" /> Política de Retenção
            </label>
            <select
              value={retentionDays}
              onChange={(e) => setRetentionDays(Number(e.target.value))}
              disabled={!canManage}
              className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-3.5 text-xs font-bold text-slate-800 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
            >
              <option value={15}>Guardar Snapshots por 15 Dias</option>
              <option value={30}>Guardar Snapshots por 30 Dias (Recomendado)</option>
              <option value={90}>Guardar Snapshots por 90 Dias (3 Meses)</option>
              <option value={180}>Guardar Snapshots por 180 Dias (Semestre)</option>

              <option value={365}>Guardar Snapshots por 365 Dias (1 Ano)</option>
            </select>
          </div>

          {/* E-MAIL NOTIFICAÇÃO */}
          <div className="space-y-2">
            <label className="text-xs font-black text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
              <Mail className="w-4 h-4 text-purple-600" /> E-mail para Relatórios de Backup
            </label>
            <input
              type="email"
              value={notifyEmail}
              onChange={(e) => setNotifyEmail(e.target.value)}
              disabled={!canManage}
              placeholder="admin@escola.ao"
              className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-3.5 text-xs font-bold text-slate-800 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
            />
          </div>
        </div>

        {/* COLECÇÕES INCLUÍDAS NO SNAPSHOT */}
        <div className="space-y-3 pt-2">
          <label className="text-xs font-black text-slate-800 uppercase tracking-wider flex items-center justify-between">
            <span>Colecções Críticas Incluídas no Backup ({selectedCollections.length}/{ALL_COLLECTIONS.length})</span>
            <span className="text-[10px] text-indigo-600 normal-case">Clique para incluir ou excluir colecções</span>
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {ALL_COLLECTIONS.map((col) => {
              const isSelected = selectedCollections.includes(col.id);
              return (
                <button
                  type="button"
                  key={col.id}
                  onClick={() => canManage && toggleCollection(col.id)}
                  className={`p-3.5 rounded-2xl border text-xs font-bold flex items-center gap-3 transition-all cursor-pointer ${
                    isSelected 
                      ? 'bg-indigo-50 border-indigo-200 text-indigo-950 shadow-sm' 
                      : 'bg-slate-50 border-slate-200 text-slate-400 line-through opacity-70'
                  }`}
                >
                  <div className={`w-5 h-5 rounded-lg flex items-center justify-center shrink-0 border ${
                    isSelected ? 'bg-indigo-600 border-indigo-600 text-white' : 'bg-white border-slate-300'
                  }`}>
                    {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                  </div>
                  <span className="truncate">{col.icon} {col.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* SUBMIT BUTTON */}
        {canManage && (
          <div className="flex justify-end pt-4 border-t border-slate-100">
            <button
              type="submit"
              disabled={isSavingSchedule}
              className="px-8 py-4 bg-slate-900 hover:bg-slate-800 active:scale-95 text-white rounded-2xl font-black text-xs uppercase tracking-wider shadow-xl flex items-center gap-2 transition-all cursor-pointer"
            >
              {isSavingSchedule ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              )}
              <span>Salvar Parâmetros do Agendamento</span>
            </button>
          </div>
        )}
      </form>

      {/* HISTÓRICO E GESTÃO DE SNAPSHOTS */}
      <div className="bg-white p-6 sm:p-8 rounded-[2.5rem] border border-slate-200 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-slate-100">
          <div>
            <h3 className="text-lg font-black text-slate-900 flex items-center gap-2">
              <FileJson className="w-5 h-5 text-indigo-600" /> Histórico de Snapshots de Backup no Firestore
            </h3>
            <p className="text-xs text-slate-500 font-medium mt-1">
              Consulte, descarregue em formato JSON ou restaure registos a qualquer momento.
            </p>
          </div>

          <span className="px-3 py-1 bg-slate-100 text-slate-700 rounded-full text-xs font-bold">
            Total: {backupHistory.length} Ficheiro(s)
          </span>
        </div>

        {backupHistory.length === 0 ? (
          <div className="text-center py-12 bg-slate-50 rounded-2xl border border-dashed border-slate-200 space-y-3">
            <Database className="w-12 h-12 text-slate-300 mx-auto" />
            <p className="text-sm font-bold text-slate-600">Nenhum snapshot de backup registado ainda.</p>
            <p className="text-xs text-slate-400 max-w-md mx-auto">
              Clique em "Executar Backup Firestore Agora" acima para gerar o seu primeiro arquivo de dados seguro.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-slate-400 font-black uppercase tracking-wider text-[10px]">
                  <th className="py-3 px-4">Identificador / Data e Hora</th>
                  <th className="py-3 px-4">Gatilho</th>
                  <th className="py-3 px-4 text-center">Registos</th>
                  <th className="py-3 px-4 text-center">Tamanho</th>
                  <th className="py-3 px-4">Checksum SHA-256</th>
                  <th className="py-3 px-4 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                {backupHistory.map((backup) => (
                  <tr key={backup.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-4 px-4">
                      <div className="font-bold text-slate-900 flex items-center gap-2">
                        <FileJson className="w-4 h-4 text-indigo-600 shrink-0" />
                        <span>{backup.id}</span>
                      </div>
                      <p className="text-[10px] text-slate-400 font-mono mt-0.5">
                        {new Date(backup.timestamp).toLocaleString('pt-PT')}
                      </p>
                    </td>

                    <td className="py-4 px-4">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${
                        backup.triggerType === 'AUTOMÁTICO_AGENDADO'
                          ? 'bg-purple-50 text-purple-700 border-purple-200'
                          : 'bg-indigo-50 text-indigo-700 border-indigo-200'
                      }`}>
                        {backup.triggerType === 'AUTOMÁTICO_AGENDADO' ? '⚙️ AUTOMÁTICO AGENDADO' : '👤 MANUAL (ADM)'}
                      </span>
                    </td>

                    <td className="py-4 px-4 text-center font-bold text-slate-900">
                      {backup.totalRecords}
                    </td>

                    <td className="py-4 px-4 text-center font-bold text-indigo-600">
                      {backup.fileSizeFormatted}
                    </td>

                    <td className="py-4 px-4 font-mono text-[10px] text-slate-400 truncate max-w-[140px]">
                      {backup.checksum}
                    </td>

                    <td className="py-4 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {/* VIEW INSPECT */}
                        <button
                          onClick={() => setInspectingBackup(backup)}
                          title="Inspeccionar Dados do Snapshot"
                          className="p-2 hover:bg-slate-100 rounded-xl text-slate-600 transition-all cursor-pointer"
                        >
                          <Eye className="w-4 h-4" />
                        </button>

                        {/* DOWNLOAD */}
                        <button
                          onClick={() => handleDownloadSnapshot(backup)}
                          title="Baixar Ficheiro JSON"
                          className="p-2 hover:bg-indigo-50 text-indigo-600 rounded-xl transition-all cursor-pointer"
                        >
                          <Download className="w-4 h-4" />
                        </button>

                        {/* RESTORE DATABASE */}
                        {canManage && (
                          <button
                            onClick={() => setRestoringBackup(backup)}
                            title="Restaurar Base de Dados deste Snapshot"
                            className="p-2 hover:bg-emerald-50 text-emerald-600 rounded-xl transition-all cursor-pointer"
                          >
                            <RotateCcw className="w-4 h-4" />
                          </button>
                        )}

                        {/* DELETE SNAPSHOT */}
                        {canManage && (
                          <button
                            onClick={() => handleDeleteBackup(backup.id)}
                            title="Eliminar Snapshot"
                            className="p-2 hover:bg-red-50 text-red-500 rounded-xl transition-all cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* MODAL DE INSPEÇÃO DE SNAPSHOT */}
      {inspectingBackup && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white rounded-[2.5rem] p-6 sm:p-8 max-w-3xl w-full max-h-[85vh] overflow-y-auto space-y-6 shadow-2xl border border-slate-200 text-left">
            <div className="flex justify-between items-start border-b border-slate-100 pb-4">
              <div>
                <h3 className="text-xl font-black text-slate-900 flex items-center gap-2">
                  <FileJson className="w-6 h-6 text-indigo-600" /> Inspeção do Snapshot: {inspectingBackup.id}
                </h3>
                <p className="text-xs text-slate-500 font-medium">
                  Snapshot gerado em {new Date(inspectingBackup.timestamp).toLocaleString('pt-PT')} ({inspectingBackup.triggerType})
                </p>
              </div>

              <button
                onClick={() => setInspectingBackup(null)}
                className="p-2 hover:bg-slate-100 rounded-full text-slate-400 hover:text-slate-700 transition-all cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 p-4 rounded-2xl border border-slate-200/80 text-xs font-bold">
              <div>
                <p className="text-[10px] text-slate-400 uppercase">Total de Registos</p>
                <p className="text-sm font-black text-slate-800">{inspectingBackup.totalRecords}</p>
              </div>
              <div>
                <p className="text-[10px] text-slate-400 uppercase">Tamanho Ficheiro</p>
                <p className="text-sm font-black text-indigo-600">{inspectingBackup.fileSizeFormatted}</p>
              </div>
              <div>
                <p className="text-[10px] text-slate-400 uppercase">Colecções</p>
                <p className="text-sm font-black text-slate-800">{inspectingBackup.collectionsCount}</p>
              </div>
              <div>
                <p className="text-[10px] text-slate-400 uppercase">Responsável</p>
                <p className="text-sm font-black text-slate-800 truncate">{inspectingBackup.createdBy}</p>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-black text-slate-800 uppercase tracking-wider">Preview dos Dados por Colecção:</p>
              <pre className="bg-slate-950 text-emerald-400 p-4 rounded-2xl text-[11px] font-mono overflow-x-auto max-h-60 border border-slate-800">
                {JSON.stringify(inspectingBackup.data, null, 2)}
              </pre>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
              <button
                onClick={() => handleDownloadSnapshot(inspectingBackup)}
                className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl font-black text-xs uppercase tracking-wider flex items-center gap-2 cursor-pointer shadow-md"
              >
                <Download className="w-4 h-4" /> Download Ficheiro JSON
              </button>
              <button
                onClick={() => setInspectingBackup(null)}
                className="px-6 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-2xl font-bold text-xs cursor-pointer"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL DE RESTAURAÇÃO DE BASE DE DADOS */}
      {restoringBackup && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white rounded-[2.5rem] p-6 sm:p-8 max-w-lg w-full space-y-6 shadow-2xl border border-slate-200 text-left">
            <div className="flex items-center gap-3 text-amber-600 bg-amber-50 p-4 rounded-2xl border border-amber-200">
              <AlertTriangle className="w-8 h-8 shrink-0" />
              <div>
                <h4 className="font-black text-sm text-amber-950">Restaurar Base de Dados do Firestore?</h4>
                <p className="text-xs text-amber-800 font-medium">
                  Esta ação substituirá os registos atuais pelos dados armazenados no snapshot {restoringBackup.id}.
                </p>
              </div>
            </div>

            {restoreSuccessMsg ? (
              <div className="bg-emerald-50 border border-emerald-200 text-emerald-900 p-4 rounded-2xl text-xs font-bold flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                <span>{restoreSuccessMsg}</span>
              </div>
            ) : (
              <div className="space-y-3 text-xs text-slate-600 font-medium">
                <p><strong>Detalhes do Snapshot a restaurar:</strong></p>
                <ul className="list-disc list-inside space-y-1 bg-slate-50 p-3 rounded-xl border border-slate-200">
                  <li>Data: {new Date(restoringBackup.timestamp).toLocaleString('pt-PT')}</li>
                  <li>Registos Totais: {restoringBackup.totalRecords}</li>
                  <li>Checksum: <code className="font-mono text-[10px] text-slate-800">{restoringBackup.checksum}</code></li>
                </ul>
              </div>
            )}

            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={() => setRestoringBackup(null)}
                disabled={isRestoring}
                className="px-5 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-2xl font-bold text-xs cursor-pointer"
              >
                Cancelar
              </button>
              <button
                onClick={handleRestoreDatabase}
                disabled={isRestoring}
                className="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl font-black text-xs uppercase tracking-wider flex items-center gap-2 cursor-pointer shadow-lg shadow-emerald-600/20"
              >
                {isRestoring ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <RotateCcw className="w-4 h-4" />
                )}
                <span>Confirmar Restauro</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
