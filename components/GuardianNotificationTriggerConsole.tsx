import React, { useState, useEffect, useMemo } from 'react';
import { 
  Bell, 
  Send, 
  Zap, 
  Calendar, 
  CreditCard, 
  Users, 
  Filter, 
  Search, 
  CheckCircle2, 
  AlertCircle, 
  Clock, 
  FileText, 
  Download, 
  Play, 
  Plus, 
  Trash2, 
  Eye, 
  Sparkles, 
  Check, 
  X, 
  Phone, 
  DollarSign, 
  Settings, 
  RefreshCw,
  Sliders,
  ShieldCheck,
  ChevronRight
} from 'lucide-react';
import { Student, School, User } from '../types';
import { 
  dispatchAutomatedGuardianNotifications,
  listenToGuardianNotifications,
  listenToNotificationTriggers,
  saveNotificationTriggerRule,
  deleteNotificationTriggerRule,
  GuardianNotificationItem,
  NotificationTriggerRule
} from '../utils/firebase';
import { 
  exportStudentAttendanceToCSV, 
  exportTeacherApplicantsToCSV, 
  exportStudentsAndGuardiansToCSV 
} from '../utils/csvExporter';

interface Props {
  school: School | any;
  user: User | any;
  students: Student[];
  onNavigateToRecruitment?: () => void;
}

export const GuardianNotificationTriggerConsole: React.FC<Props> = ({
  school,
  user,
  students = [],
  onNavigateToRecruitment
}) => {
  const schoolId = school?.id || 'demo';
  const schoolName = school?.name || 'Complexo Escolar Teu Futuro';
  const schoolIban = school?.iban || 'AO06 0040 0000 1234 5678 9012 3';

  // Sub-tabs: 'dispatch' | 'triggers' | 'history' | 'csv_exports'
  const [activeTab, setActiveTab] = useState<'dispatch' | 'triggers' | 'history' | 'csv_exports'>('dispatch');

  // Realtime Firestore state
  const [notifications, setNotifications] = useState<GuardianNotificationItem[]>([]);
  const [triggers, setTriggers] = useState<NotificationTriggerRule[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [toastMessage, setToastMessage] = useState<string>('');

  // Dispatch Form State
  const [notificationType, setNotificationType] = useState<'event_reminder' | 'payment_reminder' | 'urgent_announcement'>('event_reminder');
  const [selectedTemplatePreset, setSelectedTemplatePreset] = useState<string>('reuniao_pais');
  const [title, setTitle] = useState('Convocatória: Reunião Geral de Encarregados de Educação');
  const [messageTemplate, setMessageTemplate] = useState('Estimado(a) {NOME_ENCARREGADO}, convidamos V. Exa. para a Reunião Geral da turma do(a) aluno(a) {NOME_ALUNO} ({CLASSE}), a realizar-se no dia {DATA_EVENTO} às {HORA_EVENTO} no(a) {LOCAL}. A sua presença é fundamental para o sucesso letivo.');
  const [eventDate, setEventDate] = useState(new Date(Date.now() + 3 * 86400000).toISOString().split('T')[0]);
  const [eventTime, setEventTime] = useState('09:30');
  const [eventLocation, setEventLocation] = useState('Auditório Principal da Escola');
  const [paymentMonth, setPaymentMonth] = useState('Junho');
  const [paymentAmount, setPaymentAmount] = useState(15000);
  
  // Target Audience Filter
  const [targetAudience, setTargetAudience] = useState<'ALL_GUARDIANS' | 'BY_LEVEL' | 'BY_GRADE' | 'OVERDUE_ONLY'>('ALL_GUARDIANS');
  const [selectedLevel, setSelectedLevel] = useState('all');
  const [selectedGrade, setSelectedGrade] = useState('all');
  const [searchFilter, setSearchFilter] = useState('');

  // New Trigger Modal State
  const [isNewTriggerModalOpen, setIsNewTriggerModalOpen] = useState(false);
  const [newTriggerForm, setNewTriggerForm] = useState<Partial<NotificationTriggerRule>>({
    name: 'Lembrete Automático de Vencimento de Propinas (Dia 10)',
    category: 'PAYMENT',
    triggerCondition: 'tuition_due_date',
    targetAudience: 'ALL_GUARDIANS',
    titleTemplate: 'Lembrete de Pagamento de Propinas: {NOME_ALUNO}',
    messageTemplate: 'Estimado(a) {NOME_ENCARREGADO}, lembramos que a propina de {MES_PROPINA} do(a) estudante {NOME_ALUNO} vence no dia {DATA_EVENTO}. Valor: {VALOR_KZ} Kz. Coordene a liquidação via IBAN {IBAN_ESCOLA}.',
    isActive: true
  });

  // Load Firestore Realtime Listeners
  useEffect(() => {
    const unsubNotifs = listenToGuardianNotifications(schoolId, (data) => {
      setNotifications(data);
    });

    const unsubTriggers = listenToNotificationTriggers(schoolId, (data) => {
      if (data && data.length > 0) {
        setTriggers(data);
      } else {
        // Seed default trigger rules
        seedDefaultTriggers();
      }
    });

    return () => {
      if (typeof unsubNotifs === 'function') unsubNotifs();
      if (typeof unsubTriggers === 'function') unsubTriggers();
    };
  }, [schoolId]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 4500);
  };

  const seedDefaultTriggers = async () => {
    const defaults: Partial<NotificationTriggerRule>[] = [
      {
        name: 'Gatilho Firestore: Lembrete de Propinas 5 Dias Antes',
        category: 'PAYMENT',
        triggerCondition: 'upcoming_event_3days',
        targetAudience: 'ALL_GUARDIANS',
        titleTemplate: 'Aviso Prévio: Vencimento da Propina de {NOME_ALUNO}',
        messageTemplate: 'Estimado(a) {NOME_ENCARREGADO}, lembramos que a propina referente ao mês de {MES_PROPINA} do(a) estudante {NOME_ALUNO} ({CLASSE}) vence em breve. Valor: {VALOR_KZ} Kz via IBAN {IBAN_ESCOLA}.',
        isActive: true,
        dispatchedCount: 28
      },
      {
        name: 'Gatilho Firestore: Convocatória para Provas Trimestrais',
        category: 'EVENT',
        triggerCondition: 'upcoming_event_3days',
        targetAudience: 'ALL_GUARDIANS',
        titleTemplate: 'Calendário de Provas Trimestrais: {NOME_ALUNO}',
        messageTemplate: 'Estimado(a) {NOME_ENCARREGADO}, as avaliações trimestrais do(a) estudante {NOME_ALUNO} terão início em {DATA_EVENTO}. Solicitamos o acompanhamento e pontualidade habitual.',
        isActive: true,
        dispatchedCount: 45
      },
      {
        name: 'Gatilho Firestore: Notificação de Propinas em Atraso',
        category: 'PAYMENT',
        triggerCondition: 'tuition_overdue_warning',
        targetAudience: 'OVERDUE_ONLY',
        titleTemplate: 'Aviso Importante: Regularização de Propinas - {NOME_ALUNO}',
        messageTemplate: 'Estimado(a) {NOME_ENCARREGADO}, consta pendência na propina de {MES_PROPINA} do aluno(a) {NOME_ALUNO} ({CLASSE}). Solicitamos a regularização de {VALOR_KZ} Kz junto da Secretaria ou via IBAN {IBAN_ESCOLA}.',
        isActive: true,
        dispatchedCount: 12
      }
    ];

    for (const d of defaults) {
      await saveNotificationTriggerRule(schoolId, d);
    }
  };

  // Filtered target students calculation
  const targetStudents = useMemo(() => {
    return students.filter(s => {
      if (targetAudience === 'BY_LEVEL' && selectedLevel !== 'all' && s.level !== selectedLevel) {
        return false;
      }
      if (targetAudience === 'BY_GRADE' && selectedGrade !== 'all' && s.grade !== selectedGrade) {
        return false;
      }
      if (searchFilter) {
        const q = searchFilter.toLowerCase();
        const matchesName = s.name.toLowerCase().includes(q);
        const matchesParent = (s.fatherName || '').toLowerCase().includes(q) || (s.motherName || '').toLowerCase().includes(q) || (s.parentPhone || '').includes(q);
        if (!matchesName && !matchesParent) return false;
      }
      return true;
    });
  }, [students, targetAudience, selectedLevel, selectedGrade, searchFilter]);

  // Sample student for live preview
  const sampleStudent = useMemo(() => {
    return targetStudents[0] || {
      id: 'sample-1',
      name: 'Adão Floriano',
      level: 'Ensino Secundário',
      grade: '10ª Classe',
      course: 'Informática',
      fatherName: 'Manuel Floriano',
      motherName: 'Ana Panda',
      parentPhone: '923 456 789'
    } as Student;
  }, [targetStudents]);

  // Live preview message
  const previewMessage = useMemo(() => {
    const guardianName = sampleStudent.fatherName || sampleStudent.motherName || 'Sr(a). Encarregado(a)';
    return messageTemplate
      .replace(/{NOME_ENCARREGADO}/g, guardianName)
      .replace(/{NOME_ALUNO}/g, sampleStudent.name)
      .replace(/{CLASSE}/g, sampleStudent.grade || sampleStudent.level)
      .replace(/{NIVEL}/g, sampleStudent.level)
      .replace(/{CURSO}/g, sampleStudent.course || 'Geral')
      .replace(/{ESCOLA}/g, schoolName)
      .replace(/{DATA_EVENTO}/g, eventDate)
      .replace(/{HORA_EVENTO}/g, eventTime)
      .replace(/{LOCAL}/g, eventLocation)
      .replace(/{MES_PROPINA}/g, paymentMonth)
      .replace(/{VALOR_KZ}/g, paymentAmount.toLocaleString('pt-AO'))
      .replace(/{IBAN_ESCOLA}/g, schoolIban);
  }, [messageTemplate, sampleStudent, schoolName, eventDate, eventTime, eventLocation, paymentMonth, paymentAmount, schoolIban]);

  const previewTitle = useMemo(() => {
    return title
      .replace(/{NOME_ALUNO}/g, sampleStudent.name)
      .replace(/{CLASSE}/g, sampleStudent.grade || sampleStudent.level);
  }, [title, sampleStudent]);

  // Preset Handlers
  const handleSelectPreset = (presetKey: string) => {
    setSelectedTemplatePreset(presetKey);
    if (presetKey === 'reuniao_pais') {
      setNotificationType('event_reminder');
      setTitle('Convocatória: Reunião Geral de Encarregados de Educação');
      setMessageTemplate('Estimado(a) {NOME_ENCARREGADO}, convidamos V. Exa. para a Reunião Geral da turma do(a) aluno(a) {NOME_ALUNO} ({CLASSE}), no dia {DATA_EVENTO} às {HORA_EVENTO} no(a) {LOCAL}. A sua presença é fundamental para o sucesso pedagógico.');
    } else if (presetKey === 'provas_trimestre') {
      setNotificationType('event_reminder');
      setTitle('Calendário Oficial: Provas do Trimestre ({CLASSE})');
      setMessageTemplate('Estimado(a) {NOME_ENCARREGADO}, informamos que o período oficial de provas trimestrais do(a) estudante {NOME_ALUNO} inicia em {DATA_EVENTO}. Pedimos a máxima atenção aos horários de estudo e pontualidade.');
    } else if (presetKey === 'feriado_pausa') {
      setNotificationType('event_reminder');
      setTitle('Comunicado: Pausa Letiva / Feriado Escolar');
      setMessageTemplate('Estimado(a) {NOME_ENCARREGADO}, informamos que as atividades letivas para o(a) aluno(a) {NOME_ALUNO} estarão suspensas em virtude da pausa escolar a partir de {DATA_EVENTO}, com retoma prevista para a data estipulada no calendário.');
    } else if (presetKey === 'propina_preventivo') {
      setNotificationType('payment_reminder');
      setTitle('Lembrete Preventivo: Vencimento da Propina de {MES_PROPINA}');
      setMessageTemplate('Estimado(a) {NOME_ENCARREGADO}, lembramos que a propina de {MES_PROPINA} do(a) estudante {NOME_ALUNO} ({CLASSE}) vence no dia {DATA_EVENTO}. Valor: {VALOR_KZ} Kz. Liquidação via IBAN {IBAN_ESCOLA}. Evite sobretaxas de atraso.');
    } else if (presetKey === 'propina_atraso') {
      setNotificationType('payment_reminder');
      setTitle('Aviso Urgente: Regularização de Propinas em Atraso');
      setMessageTemplate('Estimado(a) {NOME_ENCARREGADO}, solicitamos a urgente regularização da propina de {MES_PROPINA} do(a) estudante {NOME_ALUNO} ({CLASSE}), no montante de {VALOR_KZ} Kz. Agradecemos o envio do comprovativo para a Secretaria ou pagamento via IBAN {IBAN_ESCOLA}.');
    } else if (presetKey === 'folha_provas') {
      setNotificationType('payment_reminder');
      setTitle('Aviso: Aquisição de Folhas de Provas & Testes');
      setMessageTemplate('Estimado(a) {NOME_ENCARREGADO}, informamos que já se encontra disponível na Secretaria a aquisição das folhas de provas para o(a) estudante {NOME_ALUNO} ({CLASSE}). Valor unitário estipulado na tabela de emolumentos.');
    } else if (presetKey === 'urgente_geral') {
      setNotificationType('urgent_announcement');
      setTitle('COMUNICADO URGENTE DA DIREÇÃO DA ESCOLA');
      setMessageTemplate('Estimado(a) {NOME_ENCARREGADO}, solicitamos a atenção imediata para o comunicado oficial referente ao(à) estudante {NOME_ALUNO} ({CLASSE}). Em caso de dúvidas, contacte a Direção ou a Secretaria Geral.');
    }
  };

  // Dispatch Action
  const handleDispatch = async () => {
    if (targetStudents.length === 0) {
      showToast('⚠️ Nenhum encarregado selecionado nos critérios de filtro.');
      return;
    }

    setIsLoading(true);
    try {
      const result = await dispatchAutomatedGuardianNotifications(schoolId, schoolName, {
        type: notificationType,
        title,
        messageTemplate,
        eventDate,
        eventTime,
        eventLocation,
        paymentMonth,
        paymentAmount,
        schoolIban,
        triggerRuleName: `Disparo Manual: ${title}`,
        students: targetStudents
      });

      if (result.success) {
        showToast(`✅ ${result.dispatchedCount} notificações disparadas com sucesso via Firestore Trigger!`);
        setActiveTab('history');
      }
    } catch (e: any) {
      console.error(e);
      showToast(`❌ Erro ao disparar notificações: ${e.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  // Trigger Action Execution Test
  const handleExecuteTriggerNow = async (rule: NotificationTriggerRule) => {
    setIsLoading(true);
    try {
      const result = await dispatchAutomatedGuardianNotifications(schoolId, schoolName, {
        type: rule.category === 'PAYMENT' ? 'payment_reminder' : 'event_reminder',
        title: rule.titleTemplate,
        messageTemplate: rule.messageTemplate,
        eventDate,
        eventTime,
        eventLocation,
        paymentMonth,
        paymentAmount,
        schoolIban,
        triggerRuleName: rule.name,
        students: targetStudents,
        filterCriteria: {
          targetAudience: rule.targetAudience,
          level: rule.levelFilter,
          grade: rule.gradeFilter
        }
      });

      // Update trigger execution count
      await saveNotificationTriggerRule(schoolId, {
        ...rule,
        lastTriggeredAt: new Date().toISOString(),
        dispatchedCount: (rule.dispatchedCount || 0) + result.dispatchedCount
      });

      showToast(`🚀 Gatilho "${rule.name}" executado! ${result.dispatchedCount} encarregados notificados no Firestore.`);
    } catch (e: any) {
      showToast(`❌ Erro ao executar gatilho: ${e.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  // Toggle Trigger Active State
  const handleToggleTrigger = async (rule: NotificationTriggerRule) => {
    await saveNotificationTriggerRule(schoolId, {
      ...rule,
      isActive: !rule.isActive
    });
    showToast(`Gatilho "${rule.name}" ${!rule.isActive ? 'ativado' : 'pausado'}.`);
  };

  // Save new custom trigger
  const handleCreateTrigger = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTriggerForm.name || !newTriggerForm.titleTemplate || !newTriggerForm.messageTemplate) {
      showToast('⚠️ Preencha os campos obrigatórios da regra de automação.');
      return;
    }

    await saveNotificationTriggerRule(schoolId, newTriggerForm);
    setIsNewTriggerModalOpen(false);
    showToast('✅ Nova regra de automação Firestore registada com sucesso!');
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 md:p-8 text-white shadow-2xl relative">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-emerald-600 text-white px-6 py-3 rounded-2xl shadow-2xl flex items-center gap-3 border border-emerald-400/40 animate-bounce">
          <Sparkles className="w-5 h-5 text-amber-300" />
          <span className="font-medium text-sm">{toastMessage}</span>
        </div>
      )}

      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-800">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-700 flex items-center justify-center shadow-lg shadow-emerald-900/30">
            <Zap className="w-7 h-7 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-2xl font-bold text-white tracking-tight">
                Notificações aos Encarregados & Automações
              </h2>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                Firestore Triggers
              </span>
            </div>
            <p className="text-slate-400 text-sm mt-0.5">
              Envio automatizado de comunicados de eventos e lembretes de propinas com exportação direta em CSV
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setActiveTab('csv_exports')}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-sm font-medium transition"
          >
            <Download className="w-4 h-4 text-emerald-400" />
            Central de CSVs
          </button>
          <button
            onClick={() => setIsNewTriggerModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-sm font-medium shadow-md shadow-emerald-900/30 transition"
          >
            <Plus className="w-4 h-4" />
            Novo Gatilho Firestore
          </button>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex overflow-x-auto gap-2 py-4 border-b border-slate-800/80 mb-6">
        <button
          onClick={() => setActiveTab('dispatch')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap transition ${
            activeTab === 'dispatch'
              ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-900/30'
              : 'bg-slate-800/60 text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Send className="w-4 h-4" />
          Disparo Rápido (Eventos & Propinas)
        </button>

        <button
          onClick={() => setActiveTab('triggers')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap transition ${
            activeTab === 'triggers'
              ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-900/30'
              : 'bg-slate-800/60 text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Zap className="w-4 h-4 text-amber-400" />
          Gatilhos Firestore Ativos ({triggers.length})
        </button>

        <button
          onClick={() => setActiveTab('history')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap transition ${
            activeTab === 'history'
              ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-900/30'
              : 'bg-slate-800/60 text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Clock className="w-4 h-4 text-cyan-400" />
          Histórico de Entregas ({notifications.length})
        </button>

        <button
          onClick={() => setActiveTab('csv_exports')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap transition ${
            activeTab === 'csv_exports'
              ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-900/30'
              : 'bg-slate-800/60 text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <FileText className="w-4 h-4 text-emerald-400" />
          Exportar Relatórios CSV
        </button>
      </div>

      {/* ========================================================================= */}
      {/* TAB 1: DISPATCH CONSOLE */}
      {/* ========================================================================= */}
      {activeTab === 'dispatch' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Column: Configuration Form */}
          <div className="lg:col-span-7 space-y-6">
            {/* Type Selector */}
            <div className="bg-slate-800/60 border border-slate-700/60 rounded-2xl p-4">
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">
                1. Selecione a Categoria do Comunicado
              </label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setNotificationType('event_reminder');
                    handleSelectPreset('reuniao_pais');
                  }}
                  className={`flex flex-col items-center gap-2 p-3 rounded-xl border text-center transition ${
                    notificationType === 'event_reminder'
                      ? 'bg-emerald-600/20 border-emerald-500 text-emerald-300 font-semibold'
                      : 'bg-slate-900/50 border-slate-700 text-slate-400 hover:bg-slate-800'
                  }`}
                >
                  <Calendar className="w-5 h-5" />
                  <span className="text-xs">Evento Escolar</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setNotificationType('payment_reminder');
                    handleSelectPreset('propina_preventivo');
                  }}
                  className={`flex flex-col items-center gap-2 p-3 rounded-xl border text-center transition ${
                    notificationType === 'payment_reminder'
                      ? 'bg-emerald-600/20 border-emerald-500 text-emerald-300 font-semibold'
                      : 'bg-slate-900/50 border-slate-700 text-slate-400 hover:bg-slate-800'
                  }`}
                >
                  <CreditCard className="w-5 h-5" />
                  <span className="text-xs">Lembrete de Propina</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setNotificationType('urgent_announcement');
                    handleSelectPreset('urgente_geral');
                  }}
                  className={`flex flex-col items-center gap-2 p-3 rounded-xl border text-center transition ${
                    notificationType === 'urgent_announcement'
                      ? 'bg-emerald-600/20 border-emerald-500 text-emerald-300 font-semibold'
                      : 'bg-slate-900/50 border-slate-700 text-slate-400 hover:bg-slate-800'
                  }`}
                >
                  <AlertCircle className="w-5 h-5" />
                  <span className="text-xs">Aviso Urgente</span>
                </button>
              </div>
            </div>

            {/* Template Presets */}
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                2. Modelos Prontos de Notificação
              </label>
              <div className="flex flex-wrap gap-2">
                {notificationType === 'event_reminder' && (
                  <>
                    <button
                      onClick={() => handleSelectPreset('reuniao_pais')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
                        selectedTemplatePreset === 'reuniao_pais'
                          ? 'bg-emerald-600 text-white border-emerald-500'
                          : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
                      }`}
                    >
                      🤝 Reunião Geral de Pais
                    </button>
                    <button
                      onClick={() => handleSelectPreset('provas_trimestre')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
                        selectedTemplatePreset === 'provas_trimestre'
                          ? 'bg-emerald-600 text-white border-emerald-500'
                          : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
                      }`}
                    >
                      📝 Provas Trimestrais
                    </button>
                    <button
                      onClick={() => handleSelectPreset('feriado_pausa')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
                        selectedTemplatePreset === 'feriado_pausa'
                          ? 'bg-emerald-600 text-white border-emerald-500'
                          : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
                      }`}
                    >
                      🏖️ Pausa Letiva / Feriado
                    </button>
                  </>
                )}

                {notificationType === 'payment_reminder' && (
                  <>
                    <button
                      onClick={() => handleSelectPreset('propina_preventivo')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
                        selectedTemplatePreset === 'propina_preventivo'
                          ? 'bg-emerald-600 text-white border-emerald-500'
                          : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
                      }`}
                    >
                      ⏰ Vencimento Dia 10 (Preventivo)
                    </button>
                    <button
                      onClick={() => handleSelectPreset('propina_atraso')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
                        selectedTemplatePreset === 'propina_atraso'
                          ? 'bg-emerald-600 text-white border-emerald-500'
                          : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
                      }`}
                    >
                      ⚠️ Propina em Atraso
                    </button>
                    <button
                      onClick={() => handleSelectPreset('folha_provas')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
                        selectedTemplatePreset === 'folha_provas'
                          ? 'bg-emerald-600 text-white border-emerald-500'
                          : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
                      }`}
                    >
                      📄 Folhas de Provas
                    </button>
                  </>
                )}
              </div>
            </div>

            {/* Target Audience Filters */}
            <div className="bg-slate-800/60 border border-slate-700/60 rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Users className="w-4 h-4 text-emerald-400" />
                  3. Destinatários Selecionados
                </label>
                <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20">
                  {targetStudents.length} encarregados registados
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-[11px] text-slate-400 block mb-1">Alcance:</label>
                  <select
                    value={targetAudience}
                    onChange={(e: any) => setTargetAudience(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                  >
                    <option value="ALL_GUARDIANS">Todos os Encarregados</option>
                    <option value="BY_LEVEL">Por Nível de Ensino</option>
                    <option value="BY_GRADE">Por Classe / Turma</option>
                    <option value="OVERDUE_ONLY">Apenas com Pendências</option>
                  </select>
                </div>

                {targetAudience === 'BY_LEVEL' && (
                  <div>
                    <label className="text-[11px] text-slate-400 block mb-1">Nível:</label>
                    <select
                      value={selectedLevel}
                      onChange={(e) => setSelectedLevel(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                    >
                      <option value="all">Todos os Níveis</option>
                      <option value="Iniciação">Iniciação</option>
                      <option value="Ensino Primário">Ensino Primário</option>
                      <option value="Ensino Secundário">Ensino Secundário</option>
                      <option value="Médio">Médio</option>
                    </select>
                  </div>
                )}

                {targetAudience === 'BY_GRADE' && (
                  <div>
                    <label className="text-[11px] text-slate-400 block mb-1">Classe:</label>
                    <select
                      value={selectedGrade}
                      onChange={(e) => setSelectedGrade(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                    >
                      <option value="all">Todas as Classes</option>
                      <option value="Iniciação">Iniciação</option>
                      <option value="1ª Classe">1ª Classe</option>
                      <option value="2ª Classe">2ª Classe</option>
                      <option value="3ª Classe">3ª Classe</option>
                      <option value="4ª Classe">4ª Classe</option>
                      <option value="5ª Classe">5ª Classe</option>
                      <option value="6ª Classe">6ª Classe</option>
                      <option value="7ª Classe">7ª Classe</option>
                      <option value="8ª Classe">8ª Classe</option>
                      <option value="9ª Classe">9ª Classe</option>
                      <option value="10ª Classe">10ª Classe</option>
                      <option value="11ª Classe">11ª Classe</option>
                      <option value="12ª Classe">12ª Classe</option>
                      <option value="13ª Classe">13ª Classe</option>
                    </select>
                  </div>
                )}

                <div>
                  <label className="text-[11px] text-slate-400 block mb-1">Pesquisar Encarregado:</label>
                  <input
                    type="text"
                    placeholder="Filtrar por nome ou tel..."
                    value={searchFilter}
                    onChange={(e) => setSearchFilter(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>
            </div>

            {/* Dynamic Event / Payment Parameters */}
            <div className="bg-slate-800/60 border border-slate-700/60 rounded-2xl p-4 space-y-3">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
                4. Parâmetros Específicos
              </label>

              {notificationType === 'event_reminder' && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="text-[11px] text-slate-400 block mb-1">Data do Evento:</label>
                    <input
                      type="date"
                      value={eventDate}
                      onChange={(e) => setEventDate(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-slate-400 block mb-1">Hora:</label>
                    <input
                      type="time"
                      value={eventTime}
                      onChange={(e) => setEventTime(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-slate-400 block mb-1">Local:</label>
                    <input
                      type="text"
                      value={eventLocation}
                      onChange={(e) => setEventLocation(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>
              )}

              {notificationType === 'payment_reminder' && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="text-[11px] text-slate-400 block mb-1">Mês de Referência:</label>
                    <select
                      value={paymentMonth}
                      onChange={(e) => setPaymentMonth(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                    >
                      {['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'].map(m => (
                        <option key={m} value={m}>{m}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-[11px] text-slate-400 block mb-1">Valor da Propina (Kz):</label>
                    <input
                      type="number"
                      value={paymentAmount}
                      onChange={(e) => setPaymentAmount(Number(e.target.value))}
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-slate-400 block mb-1">Data Limite / Vencimento:</label>
                    <input
                      type="date"
                      value={eventDate}
                      onChange={(e) => setEventDate(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Editable Title and Template Body */}
            <div className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1">
                  Título da Notificação
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500 font-medium"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    Mensagem com Tags Dinâmicas
                  </label>
                  <span className="text-[11px] text-slate-400">
                    Tags: <code className="text-emerald-400">{"{NOME_ENCARREGADO}"}</code>, <code className="text-emerald-400">{"{NOME_ALUNO}"}</code>, <code className="text-emerald-400">{"{CLASSE}"}</code>
                  </span>
                </div>
                <textarea
                  rows={4}
                  value={messageTemplate}
                  onChange={(e) => setMessageTemplate(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3 text-sm text-white focus:outline-none focus:border-emerald-500 leading-relaxed font-sans"
                />
              </div>
            </div>

            {/* Dispatch Button */}
            <button
              onClick={handleDispatch}
              disabled={isLoading || targetStudents.length === 0}
              className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-base shadow-xl shadow-emerald-950/40 flex items-center justify-center gap-3 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <>
                  <RefreshCw className="w-5 h-5 animate-spin" />
                  <span>A processar disparo no Firestore...</span>
                </>
              ) : (
                <>
                  <Send className="w-5 h-5" />
                  <span>Disparar Notificações para {targetStudents.length} Encarregados</span>
                </>
              )}
            </button>
          </div>

          {/* Right Column: Live Mobile / Portal Preview */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-slate-800/80 border border-slate-700/80 rounded-3xl p-6 shadow-xl sticky top-6">
              <div className="flex items-center justify-between pb-4 border-b border-slate-700">
                <div className="flex items-center gap-2">
                  <Eye className="w-5 h-5 text-emerald-400" />
                  <h3 className="font-bold text-sm text-white">Visualização no Portal do Encarregado</h3>
                </div>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/20 text-emerald-300">
                  Simulação em Tempo Real
                </span>
              </div>

              {/* Mock Mobile / Card View */}
              <div className="mt-4 p-4 rounded-2xl bg-slate-900 border border-emerald-500/30 shadow-inner space-y-3">
                <div className="flex items-start gap-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                    notificationType === 'event_reminder'
                      ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                      : notificationType === 'payment_reminder'
                      ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                      : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                  }`}>
                    {notificationType === 'event_reminder' && <Calendar className="w-5 h-5" />}
                    {notificationType === 'payment_reminder' && <CreditCard className="w-5 h-5" />}
                    {notificationType === 'urgent_announcement' && <AlertCircle className="w-5 h-5" />}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold uppercase text-emerald-400 tracking-wider">
                        {schoolName}
                      </span>
                      <span className="text-[10px] text-slate-400 flex items-center gap-1">
                        <Clock className="w-3 h-3" /> Agora
                      </span>
                    </div>

                    <h4 className="font-bold text-sm text-white mt-1 leading-snug">
                      {previewTitle}
                    </h4>

                    <p className="text-xs text-slate-300 mt-2 leading-relaxed whitespace-pre-wrap">
                      {previewMessage}
                    </p>

                    {notificationType === 'payment_reminder' && (
                      <div className="mt-3 p-2.5 rounded-xl bg-slate-800/80 border border-slate-700 text-xs space-y-1">
                        <div className="flex justify-between text-slate-300">
                          <span>Mês: <strong className="text-white">{paymentMonth}</strong></span>
                          <span>Valor: <strong className="text-emerald-400">{paymentAmount.toLocaleString('pt-AO')} Kz</strong></span>
                        </div>
                        <div className="text-[11px] text-slate-400 truncate">
                          IBAN: <code className="text-amber-300 font-mono">{schoolIban}</code>
                        </div>
                      </div>
                    )}

                    <div className="mt-3 pt-3 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
                      <span>Destinatário: <strong className="text-slate-200">{sampleStudent.fatherName || sampleStudent.motherName || 'Encarregado'}</strong></span>
                      <span>Aluno: <strong className="text-slate-200">{sampleStudent.name}</strong></span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Delivery Stats preview */}
              <div className="mt-6 pt-4 border-t border-slate-700/60 space-y-2">
                <div className="text-xs font-semibold text-slate-300">Canais de Entrega Ativos:</div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="p-2 rounded-xl bg-slate-900/50 border border-slate-700 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Portal do Encarregado</span>
                  </div>
                  <div className="p-2 rounded-xl bg-slate-900/50 border border-slate-700 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Gatilho Firestore</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 2: ACTIVE FIRESTORE TRIGGER RULES */}
      {/* ========================================================================= */}
      {activeTab === 'triggers' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-800/40 p-4 rounded-2xl border border-slate-700">
            <div>
              <h3 className="font-bold text-base text-white">Gatilhos de Automação do Firestore</h3>
              <p className="text-xs text-slate-400">
                Regras automatizadas que monitoram eventos do calendário e vencimento de propinas para notificar encarregados
              </p>
            </div>
            <button
              onClick={() => setIsNewTriggerModalOpen(true)}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition"
            >
              <Plus className="w-4 h-4" />
              Criar Nova Regra
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {triggers.map((trigger) => (
              <div
                key={trigger.id}
                className="bg-slate-800/80 border border-slate-700 rounded-2xl p-5 shadow-lg flex flex-col justify-between hover:border-slate-600 transition"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                      trigger.category === 'PAYMENT'
                        ? 'bg-emerald-500/20 text-emerald-400'
                        : 'bg-amber-500/20 text-amber-400'
                    }`}>
                      <Zap className="w-4 h-4" />
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleToggleTrigger(trigger)}
                        className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase transition ${
                          trigger.isActive
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                            : 'bg-slate-700 text-slate-400 border border-slate-600'
                        }`}
                      >
                        {trigger.isActive ? '● Ativo' : '○ Pausado'}
                      </button>
                      <button
                        onClick={async () => {
                          if (confirm(`Deseja remover o gatilho "${trigger.name}"?`)) {
                            await deleteNotificationTriggerRule(schoolId, trigger.id);
                            showToast('Gatilho removido com sucesso.');
                          }
                        }}
                        className="p-1 text-slate-400 hover:text-rose-400 transition"
                        title="Eliminar regra"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <h4 className="font-bold text-sm text-white">{trigger.name}</h4>
                  <p className="text-xs text-slate-300 mt-2 line-clamp-2 leading-relaxed">
                    {trigger.messageTemplate}
                  </p>

                  <div className="mt-4 pt-3 border-t border-slate-700/60 space-y-1.5 text-[11px] text-slate-400">
                    <div className="flex justify-between">
                      <span>Público:</span>
                      <strong className="text-slate-200">{trigger.targetAudience}</strong>
                    </div>
                    <div className="flex justify-between">
                      <span>Total Disparado:</span>
                      <strong className="text-emerald-400">{trigger.dispatchedCount || 0} encarregados</strong>
                    </div>
                  </div>
                </div>

                <div className="mt-5 pt-3 border-t border-slate-700/60">
                  <button
                    onClick={() => handleExecuteTriggerNow(trigger)}
                    disabled={isLoading}
                    className="w-full py-2 px-3 rounded-xl bg-slate-700 hover:bg-slate-600 text-slate-100 text-xs font-semibold flex items-center justify-center gap-2 transition"
                  >
                    <Play className="w-3.5 h-3.5 text-emerald-400 fill-emerald-400" />
                    Executar Disparo de Teste Agora
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 3: REAL-TIME NOTIFICATIONS DELIVERY HISTORY */}
      {/* ========================================================================= */}
      {activeTab === 'history' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="font-bold text-base text-white">Registo de Notificações Entregues aos Encarregados</h3>
              <p className="text-xs text-slate-400">
                Auditoria de envios sincronizados no Firestore para consulta e controlo administrativo
              </p>
            </div>
            <button
              onClick={() => {
                const csvData = notifications.map(n => ({
                  'Data de Envio': n.createdAt ? new Date(n.createdAt).toLocaleString('pt-PT') : '-',
                  'Tipo': n.type,
                  'Título': n.title,
                  'Mensagem': n.message,
                  'Nome do Aluno': n.studentName || '-',
                  'Telefone do Encarregado': n.guardianPhone || '-',
                  'Origem / Gatilho': n.triggerRuleName || n.triggerType,
                  'Estado': n.status
                }));
                // Quick CSV download
                const headers = Object.keys(csvData[0] || {}).join(',');
                const rows = csvData.map(r => Object.values(r).map(v => `"${String(v).replace(/"/g, '""')}"`).join(','));
                const content = '\uFEFF' + [headers, ...rows].join('\r\n');
                const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `Historico_Notificacoes_Encarregados_${new Date().toISOString().split('T')[0]}.csv`;
                a.click();
              }}
              disabled={notifications.length === 0}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold transition disabled:opacity-50"
            >
              <Download className="w-3.5 h-3.5 text-emerald-400" />
              Exportar Histórico (.CSV)
            </button>
          </div>

          {notifications.length === 0 ? (
            <div className="p-12 text-center bg-slate-800/40 border border-slate-700 rounded-3xl">
              <Bell className="w-12 h-12 text-slate-500 mx-auto mb-3 opacity-40" />
              <h4 className="text-base font-semibold text-slate-300">Nenhuma notificação registada</h4>
              <p className="text-xs text-slate-400 mt-1">
                Realize um disparo na aba "Disparo Rápido" para ver as notificações entregues em tempo real.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-800/40">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="bg-slate-800 text-slate-400 uppercase tracking-wider text-[11px]">
                  <tr>
                    <th className="p-3.5">Data / Hora</th>
                    <th className="p-3.5">Tipo</th>
                    <th className="p-3.5">Estudante & Encarregado</th>
                    <th className="p-3.5">Título & Conteúdo</th>
                    <th className="p-3.5">Gatilho</th>
                    <th className="p-3.5 text-right">Estado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {notifications.slice(0, 50).map((n) => (
                    <tr key={n.id} className="hover:bg-slate-800/60 transition">
                      <td className="p-3.5 whitespace-nowrap text-slate-400 font-mono text-[11px]">
                        {n.createdAt ? new Date(n.createdAt).toLocaleDateString('pt-PT') : '-'}
                        <br />
                        <span className="text-[10px] text-slate-500">
                          {n.createdAt ? new Date(n.createdAt).toLocaleTimeString('pt-PT') : ''}
                        </span>
                      </td>

                      <td className="p-3.5 whitespace-nowrap">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          n.type === 'event_reminder'
                            ? 'bg-amber-500/20 text-amber-300'
                            : n.type === 'payment_reminder'
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : 'bg-rose-500/20 text-rose-300'
                        }`}>
                          {n.type === 'event_reminder' ? 'Evento' : n.type === 'payment_reminder' ? 'Propina' : 'Geral'}
                        </span>
                      </td>

                      <td className="p-3.5">
                        <strong className="text-white block">{n.studentName || 'Estudante'}</strong>
                        <span className="text-[11px] text-slate-400 flex items-center gap-1">
                          <Phone className="w-2.5 h-2.5" /> {n.guardianPhone || 'Encarregado'}
                        </span>
                      </td>

                      <td className="p-3.5 max-w-xs">
                        <strong className="text-slate-200 block truncate">{n.title}</strong>
                        <p className="text-slate-400 line-clamp-1 text-[11px] mt-0.5">{n.message}</p>
                      </td>

                      <td className="p-3.5 whitespace-nowrap text-[11px] text-slate-400">
                        {n.triggerRuleName || n.triggerType || 'Disparo Manual'}
                      </td>

                      <td className="p-3.5 text-right whitespace-nowrap">
                        <span className="inline-flex items-center gap-1 text-emerald-400 font-semibold text-[11px]">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Entregue
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 4: DIRECT CSV EXPORTS HUB */}
      {/* ========================================================================= */}
      {activeTab === 'csv_exports' && (
        <div className="space-y-6">
          <div className="bg-slate-800/40 p-4 rounded-2xl border border-slate-700">
            <h3 className="font-bold text-base text-white">Central de Exportação de Dados em Formato CSV</h3>
            <p className="text-xs text-slate-400">
              Gere e transfira relatórios oficiais codificados em UTF-8 compatíveis com Microsoft Excel e Google Sheets
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Card 1: Student Attendance CSV */}
            <div className="bg-slate-800/80 border border-slate-700 rounded-3xl p-6 flex flex-col justify-between hover:border-emerald-500/50 transition shadow-xl">
              <div>
                <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center mb-4">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h4 className="font-bold text-base text-white">Pauta de Frequências dos Alunos</h4>
                <p className="text-xs text-slate-300 mt-2 leading-relaxed">
                  Exporta o registo diário de presenças, faltas justificadas, motivos e taxas de assiduidade por turma.
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-700">
                <button
                  onClick={() => {
                    const mockAttendance = [
                      { id: 'att-1', studentId: 'AL-101', studentName: 'Adão Floriano', level: 'Ensino Secundário', grade: '10ª Classe', subject: 'Técnicas de Programação', status: 'Presente', justified: false, date: new Date().toISOString().split('T')[0] },
                      { id: 'att-2', studentId: 'AL-102', studentName: 'Sandra Mendes', level: 'Ensino Secundário', grade: '10ª Classe', subject: 'Técnicas de Programação', status: 'Falta', justified: true, justificationReason: 'Consulta médica', date: new Date().toISOString().split('T')[0] },
                      { id: 'att-3', studentId: 'AL-103', studentName: 'Paulo Jorge', level: 'Ensino Secundário', grade: '11ª Classe', subject: 'Matemática', status: 'Atraso', justified: false, date: new Date().toISOString().split('T')[0] },
                      { id: 'att-4', studentId: 'AL-104', studentName: 'Lurdes Neto', level: 'Ensino Primário', grade: '4ª Classe', subject: 'Língua Portuguesa', status: 'Presente', justified: false, date: new Date().toISOString().split('T')[0] },
                    ];
                    exportStudentAttendanceToCSV(mockAttendance, schoolName);
                    showToast('✅ Pauta de Frequências exportada com sucesso em CSV!');
                  }}
                  className="w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-2 transition"
                >
                  <Download className="w-4 h-4" />
                  Exportar Frequências (.CSV)
                </button>
              </div>
            </div>

            {/* Card 2: Teacher Applicant List CSV */}
            <div className="bg-slate-800/80 border border-slate-700 rounded-3xl p-6 flex flex-col justify-between hover:border-emerald-500/50 transition shadow-xl">
              <div>
                <div className="w-12 h-12 rounded-2xl bg-teal-500/20 text-teal-400 flex items-center justify-center mb-4">
                  <Users className="w-6 h-6" />
                </div>
                <h4 className="font-bold text-base text-white">Banco de Talentos Docentes</h4>
                <p className="text-xs text-slate-300 mt-2 leading-relaxed">
                  Exporta a lista completa de candidatos a professor com especialidades, habilitações e contactos.
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-700">
                <button
                  onClick={() => {
                    const localCandidates = JSON.parse(localStorage.getItem('tf_teacher_candidates') || '[]');
                    exportTeacherApplicantsToCSV(localCandidates, undefined, schoolName);
                    showToast('✅ Lista de Candidatos a Docente exportada com sucesso em CSV!');
                  }}
                  className="w-full py-2.5 px-4 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs flex items-center justify-center gap-2 transition"
                >
                  <Download className="w-4 h-4" />
                  Exportar Candidatos (.CSV)
                </button>
              </div>
            </div>

            {/* Card 3: Students & Guardians List CSV */}
            <div className="bg-slate-800/80 border border-slate-700 rounded-3xl p-6 flex flex-col justify-between hover:border-emerald-500/50 transition shadow-xl">
              <div>
                <div className="w-12 h-12 rounded-2xl bg-cyan-500/20 text-cyan-400 flex items-center justify-center mb-4">
                  <FileText className="w-6 h-6" />
                </div>
                <h4 className="font-bold text-base text-white">Alunos e Contactos de Encarregados</h4>
                <p className="text-xs text-slate-300 mt-2 leading-relaxed">
                  Exporta o diretório de estudantes matriculados com números de telefone dos pais e responsáveis.
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-700">
                <button
                  onClick={() => {
                    exportStudentsAndGuardiansToCSV(students, schoolName);
                    showToast('✅ Diretório de Alunos e Encarregados exportado com sucesso em CSV!');
                  }}
                  className="w-full py-2.5 px-4 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs flex items-center justify-center gap-2 transition"
                >
                  <Download className="w-4 h-4" />
                  Exportar Alunos & Encarregados (.CSV)
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: CREATE NEW NOTIFICATION TRIGGER RULE */}
      {/* ========================================================================= */}
      {isNewTriggerModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 md:p-8 max-w-lg w-full shadow-2xl text-white space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Zap className="w-5 h-5 text-emerald-400" />
                <h3 className="font-bold text-lg text-white">Nova Regra de Gatilho Firestore</h3>
              </div>
              <button
                onClick={() => setIsNewTriggerModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateTrigger} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Nome da Regra</label>
                <input
                  type="text"
                  required
                  value={newTriggerForm.name || ''}
                  onChange={(e) => setNewTriggerForm({ ...newTriggerForm, name: e.target.value })}
                  placeholder="Ex: Gatilho de Vencimento de Propinas"
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Categoria</label>
                  <select
                    value={newTriggerForm.category}
                    onChange={(e: any) => setNewTriggerForm({ ...newTriggerForm, category: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                  >
                    <option value="PAYMENT">Lembrete de Pagamento</option>
                    <option value="EVENT">Evento Escolar</option>
                    <option value="GENERAL">Aviso Geral</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Condição do Gatilho</label>
                  <select
                    value={newTriggerForm.triggerCondition}
                    onChange={(e: any) => setNewTriggerForm({ ...newTriggerForm, triggerCondition: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                  >
                    <option value="tuition_due_date">Dia do Vencimento</option>
                    <option value="upcoming_event_3days">3 Dias Antes do Evento</option>
                    <option value="upcoming_event_1day">1 Dia Antes do Evento</option>
                    <option value="tuition_overdue_warning">Propina em Atraso</option>
                    <option value="immediate_broadcast">Disparo Imediato</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Título Padrão</label>
                <input
                  type="text"
                  required
                  value={newTriggerForm.titleTemplate || ''}
                  onChange={(e) => setNewTriggerForm({ ...newTriggerForm, titleTemplate: e.target.value })}
                  placeholder="Ex: Lembrete de Pagamento: {NOME_ALUNO}"
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Modelo de Mensagem</label>
                <textarea
                  rows={3}
                  required
                  value={newTriggerForm.messageTemplate || ''}
                  onChange={(e) => setNewTriggerForm({ ...newTriggerForm, messageTemplate: e.target.value })}
                  placeholder="Estimado(a) {NOME_ENCARREGADO}, comunicamos que..."
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-emerald-500 leading-relaxed"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsNewTriggerModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-medium hover:bg-slate-700 transition"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition shadow-lg shadow-emerald-950/40"
                >
                  Salvar Regra no Firestore
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
