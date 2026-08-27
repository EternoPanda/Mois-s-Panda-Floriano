import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { GraduationCap, ShieldCheck, FileText, Users, Mail, Phone, MapPin, Globe } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { getSystemSupportConfig, SystemSupportConfig } from '../utils/supportConfig';
import { getAppLanguage, setAppLanguage, SUPPORTED_LANGUAGES, SupportedLanguage } from '../utils/language';

// Facebook Icon SVG Component
const FacebookIcon: React.FC<{ className?: string }> = ({ className = "w-4 h-4" }) => (
  <svg className={className} fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
    <path fillRule="evenodd" d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" clipRule="evenodd" />
  </svg>
);

const Footer: React.FC = () => {
  const { t } = useTranslation();
  const [supportConfig, setSupportConfig] = useState<SystemSupportConfig>(getSystemSupportConfig());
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

  const facebookUrl = supportConfig.facebookUrl || 'https://www.facebook.com/profile.php?id=61593766170091&mibextid=wwXIfr&mibextid=wwXIfr';
  const facebookLabel = supportConfig.facebookName || 'Facebook';

  return (
    <footer className="bg-slate-950 text-slate-400 font-sans border-t border-slate-900 pt-16 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          
          {/* COL 1: BRAND */}
          <div className="space-y-4 md:col-span-1">
            <Link to="/" className="inline-block transition-transform hover:scale-105">
              <img 
                src="/logo.png" 
                alt="Teu Futuro - Plataforma Educacional" 
                className="h-12 w-auto object-contain"
                referrerPolicy="no-referrer"
              />
            </Link>
            <p className="text-xs text-slate-400 font-medium leading-relaxed">
              {t('footer.brand_desc', 'O ecossistema líder de gestão escolar, secretaria digital e notificações automáticas de propinas em Angola.')}
            </p>
            <div className="pt-2 flex flex-wrap gap-2">
              <span className="inline-block px-3 py-1 bg-slate-900 border border-slate-800 text-slate-300 rounded-full text-[10px] font-black uppercase tracking-wider">
                {t('common.powered_by', 'Powered by Panda Goods')}
              </span>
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

          {/* COL 4: CONTACTO & SUPORTE */}
          <div className="space-y-3">
            <h4 className="text-xs font-black text-white uppercase tracking-wider">
              {t('footer.contact_support', 'Contacto & Suporte')}
            </h4>
            <ul className="space-y-2.5 text-xs font-medium text-slate-400">
              <li className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-green-500 shrink-0" />
                <span>{supportConfig.address ? `${supportConfig.address}, ${supportConfig.municipalityProvince || 'Luanda'}` : 'Viana, Luanda, República de Angola'}</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-green-500 shrink-0" />
                <a 
                  href={`tel:${supportConfig.phone?.replace(/\s+/g, '') || '+244975391163'}`}
                  className="hover:text-green-400 transition"
                >
                  {supportConfig.phone?.startsWith('+244') ? supportConfig.phone : `+244 ${supportConfig.phone}`}
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-green-500 shrink-0" />
                <a 
                  href={`mailto:${supportConfig.gmail || supportConfig.email || 'contacto@teufuturo.ao'}`}
                  className="hover:text-green-400 transition"
                >
                  {supportConfig.gmail || supportConfig.email}
                </a>
              </li>

              {/* FACEBOOK OFFICIAL LINK */}
              {facebookUrl && (
                <li className="flex items-center gap-2 pt-1">
                  <span className="text-[#1877F2]">
                    <FacebookIcon className="w-4 h-4" />
                  </span>
                  <a
                    href={facebookUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-slate-300 hover:text-[#1877F2] font-bold transition-colors inline-flex items-center gap-1.5 cursor-pointer hover:underline"
                    title="Visitar nossa Página Oficial no Facebook"
                  >
                    <span>{facebookLabel}</span>
                    <span className="text-[10px] text-slate-500 font-normal">↗</span>
                  </a>
                </li>
              )}

              {/* OUTRAS REDES SOCIAIS SE PREENCHIDAS */}
              {supportConfig.instagramUrl && (
                <li className="flex items-center gap-2">
                  <span className="text-pink-500 font-bold">📸</span>
                  <a
                    href={supportConfig.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-slate-300 hover:text-pink-400 font-bold transition-colors inline-flex items-center gap-1.5"
                  >
                    <span>{supportConfig.instagramName || 'Instagram'}</span>
                    <span className="text-[10px] text-slate-500 font-normal">↗</span>
                  </a>
                </li>
              )}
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
            <p className="flex items-center gap-1">
              {t('common.made_with_heart', 'Feito com paixão para o Futuro da Educação em Angola.')}
            </p>
          </div>
        </div>

      </div>
    </footer>
  );
};

export default Footer;
