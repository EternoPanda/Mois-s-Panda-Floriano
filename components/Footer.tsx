import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { GraduationCap, ShieldCheck, FileText, Users, Mail, Phone, MapPin, Heart, Bug, Globe } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { getSystemSupportConfig, SystemSupportConfig } from '../utils/supportConfig';
import { ReportIssueModal } from './ReportIssueModal';
import { getAppLanguage, setAppLanguage, SUPPORTED_LANGUAGES, SupportedLanguage } from '../utils/language';

const Footer: React.FC = () => {
  const { t, i18n } = useTranslation();
  const [supportConfig, setSupportConfig] = useState<SystemSupportConfig>(getSystemSupportConfig());
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [currentLang, setCurrentLang] = useState<SupportedLanguage>(getAppLanguage());

  useEffect(() => {
    const updateSupport = () => setSupportConfig(getSystemSupportConfig());
    const handleLangChange = (e: any) => {
      setCurrentLang(e.detail || getAppLanguage());
    };
    window.addEventListener('system_support_config_updated', updateSupport);
    window.addEventListener('app_language_changed', handleLangChange);
    return () => {
      window.removeEventListener('system_support_config_updated', updateSupport);
      window.removeEventListener('app_language_changed', handleLangChange);
    };
  }, []);

  const handleSelectLang = (code: SupportedLanguage) => {
    setAppLanguage(code);
    setCurrentLang(code);
  };

  return (
    <>
      <footer className="bg-slate-950 text-slate-400 font-sans border-t border-slate-900 pt-16 pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            
            {/* COL 1: BRAND */}
            <div className="space-y-4 md:col-span-1">
              <Link to="/" className="flex items-center gap-2 text-white font-black text-xl tracking-tight">
                <div className="bg-green-600 p-2 rounded-xl text-white">
                  <GraduationCap className="w-6 h-6" />
                </div>
                <span className="text-white">Teu Futuro</span>
              </Link>
              <p className="text-xs text-slate-400 font-medium leading-relaxed">
                {t('footer.brand_desc', 'O ecossistema líder de gestão escolar, secretaria digital e notificações automáticas de propinas em Angola.')}
              </p>
              <div className="pt-2 flex flex-wrap gap-2">
                <span className="inline-block px-3 py-1 bg-slate-900 border border-slate-800 text-slate-300 rounded-full text-[10px] font-black uppercase tracking-wider">
                  {t('common.powered_by', 'Powered by Panda Goods')}
                </span>
                <button
                  onClick={() => setIsReportModalOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1 bg-indigo-950/70 hover:bg-indigo-900 text-indigo-300 hover:text-white border border-indigo-700/50 rounded-full text-[10px] font-black uppercase tracking-wider transition-all active:scale-95 shadow-sm"
                  title="Reportar Erro ou Vulnerabilidade via Bugcrowd API"
                >
                  <Bug className="w-3 h-3 text-indigo-400" />
                  <span>{t('footer.report_problem', 'Reportar Problema')}</span>
                </button>
              </div>
            </div>

            {/* COL 2: INSTITUCIONAL */}
            <div className="space-y-3">
              <h4 className="text-xs font-black text-white uppercase tracking-wider">
                {t('footer.institutional', 'Institucional')}
              </h4>
              <ul className="space-y-2 text-xs font-bold">
                <li>
                  <Link to="/quem-somos" className="hover:text-green-400 transition flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-green-500" /> {t('footer.who_we_are', 'Quem Somos')}
                  </Link>
                </li>
                <li>
                  <Link to="/politica-de-privacidade" className="hover:text-green-400 transition flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" /> {t('footer.privacy_policy', 'Política de Privacidade')}
                  </Link>
                </li>
                <li>
                  <Link to="/termos-de-uso" className="hover:text-green-400 transition flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5 text-indigo-500" /> {t('footer.terms_of_use', 'Termos de Uso')}
                  </Link>
                </li>
              </ul>
            </div>

            {/* COL 3: ACESSO RÁPIDO */}
            <div className="space-y-3">
              <h4 className="text-xs font-black text-white uppercase tracking-wider">
                {t('footer.quick_access', 'Acesso ao Sistema')}
              </h4>
              <ul className="space-y-2 text-xs font-bold">
                <li>
                  <Link to="/login?role=SCHOOL" className="hover:text-white transition">
                    {t('footer.school_admin', '🏫 Direção & Secretaria Escolar')}
                  </Link>
                </li>
                <li>
                  <Link to="/login?role=GUARDIAN" className="hover:text-white transition">
                    {t('footer.guardian_area', '👨‍👩‍👧 Área do Encarregado')}
                  </Link>
                </li>
                <li>
                  <Link to="/login?role=TEACHER" className="hover:text-white transition">
                    {t('footer.teacher_portal', '👨‍🏫 Portal do Professor')}
                  </Link>
                </li>
                <li>
                  <Link to="/login?role=STUDENT" className="hover:text-white transition">
                    {t('footer.student_portal', '🎓 Portal do Estudante')}
                  </Link>
                </li>
              </ul>
            </div>

            {/* COL 4: CONTACTO */}
            <div className="space-y-3">
              <h4 className="text-xs font-black text-white uppercase tracking-wider">
                {t('footer.contact_support', 'Contacto & Suporte')}
              </h4>
              <ul className="space-y-2 text-xs font-medium text-slate-400">
                <li className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-green-500 shrink-0" />
                  <span>Luanda, República de Angola</span>
                </li>
                <li className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-green-500 shrink-0" />
                  <span>+244 {supportConfig.phone}</span>
                </li>
                <li className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-green-500 shrink-0" />
                  <span>{supportConfig.gmail || supportConfig.email}</span>
                </li>
                <li className="pt-2">
                  <button
                    onClick={() => setIsReportModalOpen(true)}
                    className="w-full text-left px-3 py-2 bg-slate-900 hover:bg-slate-850 rounded-xl border border-slate-800 text-[11px] font-bold text-slate-300 hover:text-white transition flex items-center justify-between group"
                  >
                    <span className="flex items-center gap-2">
                      <Bug className="w-3.5 h-3.5 text-indigo-400 group-hover:rotate-12 transition-transform" />
                      {t('footer.report_problem', 'Reportar Falha Técnica')}
                    </span>
                    <span className="text-[9px] font-black uppercase text-indigo-400 bg-indigo-950 px-1.5 py-0.5 rounded border border-indigo-800">
                      {t('footer.bugcrowd_badge', 'Bugcrowd')}
                    </span>
                  </button>
                </li>
              </ul>
            </div>

          </div>

          {/* LANGUAGE SELECTOR BAR IN FOOTER */}
          <div className="border-t border-slate-900/80 pt-6 pb-2 flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-900/40 p-4 rounded-2xl border border-slate-800/50">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-300">
              <Globe className="w-4 h-4 text-emerald-400" />
              <span>{t('footer.change_language', 'Idioma da Interface')}:</span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {SUPPORTED_LANGUAGES.map((lang) => {
                const isActive = currentLang === lang.code;
                return (
                  <button
                    key={lang.code}
                    onClick={() => handleSelectLang(lang.code)}
                    className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer ${
                      isActive
                        ? 'bg-emerald-600 text-white shadow-md shadow-emerald-900/40 border border-emerald-500 scale-105'
                        : 'bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-800'
                    }`}
                  >
                    <span>{lang.flag}</span>
                    <span>{lang.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* BOTTOM COPYRIGHT */}
          <div className="border-t border-slate-900 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-medium text-slate-500">
            <p>© 2026 Teu Futuro & Panda Goods. {t('common.all_rights_reserved', 'Todos os direitos reservados.')}</p>
            <div className="flex items-center gap-4">
              <button
                onClick={() => setIsReportModalOpen(true)}
                className="hover:text-indigo-400 transition flex items-center gap-1 text-[11px] font-bold"
              >
                <Bug className="w-3.5 h-3.5 text-indigo-400" />
                <span>{t('footer.report_problem', 'Reportar Problema')}</span>
              </button>
              <span>•</span>
              <p className="flex items-center gap-1">
                {t('common.made_with_heart', 'Feito com paixão para o Futuro da Educação em Angola.')}
              </p>
            </div>
          </div>

        </div>
      </footer>

      {/* Modal de Reportar Problema Bugcrowd */}
      <ReportIssueModal 
        isOpen={isReportModalOpen} 
        onClose={() => setIsReportModalOpen(false)} 
      />
    </>
  );
};

export default Footer;
