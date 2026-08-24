import { changeAppLanguage } from './i18n';

export type SupportedLanguage = 'PT' | 'EN' | 'FR';

export interface LanguageInfo {
  code: SupportedLanguage;
  name: string;
  flag: string;
}

export const SUPPORTED_LANGUAGES: LanguageInfo[] = [
  { code: 'PT', name: 'Português (AO / PT)', flag: '🇵🇹' },
  { code: 'EN', name: 'English (US / UK)', flag: '🇬🇧' },
  { code: 'FR', name: 'Français (FR)', flag: '🇫🇷' }
];

export const getAppLanguage = (): SupportedLanguage => {
  try {
    const saved = localStorage.getItem('tf_app_language');
    if (saved && ['PT', 'EN', 'FR'].includes(saved)) {
      return saved as SupportedLanguage;
    }
  } catch (e) {}
  return 'PT';
};

export const setAppLanguage = (lang: SupportedLanguage) => {
  changeAppLanguage(lang);
};

// Comprehensive UI Translations dictionary for Portuguese, English, and French
export const translations = {
  PT: {
    home: 'Início',
    features: 'Recursos',
    about: 'Sobre Nós',
    contact: 'Contacto',
    support: 'Suporte',
    login: 'Entrar',
    logout: 'Sair',
    dashboard: 'Painel',
    my_area: 'Minha Área',
    back_to_dashboard: 'Voltar ao Painel',
    academic_config: 'Config. Académica',
    settings: 'Definições',
    language: 'Idioma',
    support_phone: 'Telefone de Suporte',
    gmail_support: 'Email / Gmail de Suporte',
    save: 'Guardar Alterações',
    cancel: 'Cancelar',
    read_only_notice: 'Modo de Visualização: Apenas o Administrador do Colégio tem permissão para editar.',
    access_identifier: 'Identificador de Acesso',
    access_placeholder: 'E-mail, Nº de Cartão ou Telemóvel',
    password: 'Palavra-passe',
    forgot_password: 'Esqueci minha senha',
    enter_system: 'Entrar no Sistema',
    protected_by: 'Sessão Protegida por FingerprintJS Pro',
    request_demo: 'Solicitar Demonstração Gratuita',
    educational_platform: 'Plataforma Educacional',
    students: 'Alunos',
    teachers: 'Professores',
    schools: 'Escolas',
    grades: 'Notas & Pautas',
    attendance: 'Presenças',
    finance: 'Financeiro & Propinas',
    audit: 'Auditoria',
    security: 'Cibersegurança',
    clear_activity_logs: 'Limpar Todos os Registos de Atividade',
    clear_logs_confirm: 'Tem certeza que deseja apagar todos os registos e logs para hospedagem limpa?',
    clear_logs_success: 'Todos os registos e históricos de atividade foram limpos com sucesso!',
    security_score: 'Pontuação de Segurança',
    device_fingerprint: 'Impressão Digital do Dispositivo (Visitor ID)',
    risk_level: 'Nível de Risco',
    safe: 'Seguro',
    suspicious: 'Suspeito',
    high_risk: 'Alto Risco'
  },
  EN: {
    home: 'Home',
    features: 'Features',
    about: 'About Us',
    contact: 'Contact',
    support: 'Support',
    login: 'Login',
    logout: 'Logout',
    dashboard: 'Dashboard',
    my_area: 'My Area',
    back_to_dashboard: 'Back to Dashboard',
    academic_config: 'Academic Config',
    settings: 'Settings',
    language: 'Language',
    support_phone: 'Support Phone',
    gmail_support: 'Support Email / Gmail',
    save: 'Save Changes',
    cancel: 'Cancel',
    read_only_notice: 'View Mode Only: Only the School Administrator is permitted to edit.',
    access_identifier: 'Access Identifier',
    access_placeholder: 'Email, Card ID or Phone Number',
    password: 'Password',
    forgot_password: 'Forgot my password',
    enter_system: 'Sign In to System',
    protected_by: 'Session Protected by FingerprintJS Pro',
    request_demo: 'Request Free Demo',
    educational_platform: 'Educational Platform',
    students: 'Students',
    teachers: 'Teachers',
    schools: 'Schools',
    grades: 'Grades & Report Cards',
    attendance: 'Attendance',
    finance: 'Finance & Tuition',
    audit: 'Audit Logs',
    security: 'Cybersecurity',
    clear_activity_logs: 'Clear All Activity Logs',
    clear_logs_confirm: 'Are you sure you want to delete all activity logs to start clean for hosting?',
    clear_logs_success: 'All activity records and audit logs have been successfully cleared!',
    security_score: 'Security Score',
    device_fingerprint: 'Device Fingerprint (Visitor ID)',
    risk_level: 'Risk Level',
    safe: 'Safe',
    suspicious: 'Suspicious',
    high_risk: 'High Risk'
  },
  FR: {
    home: 'Accueil',
    features: 'Fonctionnalités',
    about: 'À propos',
    contact: 'Contact',
    support: 'Support',
    login: 'Connexion',
    logout: 'Déconnexion',
    dashboard: 'Tableau de bord',
    my_area: 'Mon Espace',
    back_to_dashboard: 'Retour au tableau de bord',
    academic_config: 'Config. Académique',
    settings: 'Paramètres',
    language: 'Langue',
    support_phone: 'Téléphone de Support',
    gmail_support: 'Email / Gmail de Support',
    save: 'Enregistrer',
    cancel: 'Annuler',
    read_only_notice: 'Mode Affichage Seul: Seul l’administrateur de l’école est autorisé à modifier.',
    access_identifier: 'Identifiant d’accès',
    access_placeholder: 'E-mail, N° de Carte ou Téléphone',
    password: 'Mot de passe',
    forgot_password: 'Mot de passe oublié',
    enter_system: 'Se connecter au système',
    protected_by: 'Session protégée par FingerprintJS Pro',
    request_demo: 'Demander une démonstration gratuite',
    educational_platform: 'Plateforme Éducative',
    students: 'Élèves',
    teachers: 'Enseignants',
    schools: 'Écoles',
    grades: 'Notes & Bulletins',
    attendance: 'Présences',
    finance: 'Finances & Frais de scolarité',
    audit: 'Journaux d’audit',
    security: 'Cybersécurité',
    clear_activity_logs: 'Effacer tous les journaux d’activité',
    clear_logs_confirm: 'Êtes-vous sûr de vouloir supprimer tous les journaux d’activité pour héberger le site à neuf ?',
    clear_logs_success: 'Tous les journaux et registres d’activité ont été effacés avec succès !',
    security_score: 'Score de sécurité',
    device_fingerprint: 'Empreinte de l’appareil (Visitor ID)',
    risk_level: 'Niveau de risque',
    safe: 'Sécurisé',
    suspicious: 'Suspect',
    high_risk: 'Risque élevé'
  }
};

export const t = (key: keyof typeof translations['PT'], lang?: SupportedLanguage): string => {
  const activeLang = lang || getAppLanguage();
  return (translations[activeLang] as any)?.[key] || (translations['PT'] as any)?.[key] || (key as string);
};
