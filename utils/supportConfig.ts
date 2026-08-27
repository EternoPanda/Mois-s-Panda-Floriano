import { doc, getDoc, setDoc, onSnapshot } from 'firebase/firestore';
import { db } from './firebase';

export interface SystemSupportConfig {
  phone: string;
  whatsapp: string;
  phoneAvailability: string;
  email: string;
  gmail: string;
  emailResponseTime: string;
  supportHours: string;
  address: string;
  municipalityProvince: string;
  partnerHeadline: string;
  partnerSubtext: string;
  // Redes Sociais & Presença Digital
  facebookName: string;
  facebookUrl: string;
  instagramName: string;
  instagramUrl: string;
  linkedinName: string;
  linkedinUrl: string;
  youtubeName: string;
  youtubeUrl: string;
  twitterName: string;
  twitterUrl: string;
}

export const DEFAULT_SUPPORT_CONFIG: SystemSupportConfig = {
  phone: '+244 975 391 163',
  whatsapp: '+244 975 391 163',
  phoneAvailability: 'Disponível de Segunda a Sábado, das 8h às 18h',
  email: 'contacto@teufuturo.ao',
  gmail: 'contacto@teufuturo.ao',
  emailResponseTime: 'Respondemos em até 24 horas úteis',
  supportHours: 'Segunda a Sábado, das 8h às 18h (Suporte Oficial Teu Futuro)',
  address: 'Edifício Panda Floriano, 2º Andar',
  municipalityProvince: 'Viana, Luanda, Angola',
  partnerHeadline: 'Estamos prontos para atender a sua escola e tirar as suas dúvidas',
  partnerSubtext: 'Seja um parceiro do ecossistema Teu Futuro e impulsione a captação de novos alunos, simplifique a cobrança de propinas e melhore a relação com os encarregados de educação.',
  facebookName: 'Facebook',
  facebookUrl: 'https://www.facebook.com/profile.php?id=61593766170091&mibextid=wwXIfr&mibextid=wwXIfr',
  instagramName: 'Instagram',
  instagramUrl: '',
  linkedinName: 'LinkedIn',
  linkedinUrl: '',
  youtubeName: 'YouTube',
  youtubeUrl: '',
  twitterName: 'X (Twitter)',
  twitterUrl: ''
};

export const getSystemSupportConfig = (): SystemSupportConfig => {
  try {
    const saved = localStorage.getItem('tf_system_support_config');
    if (saved) {
      const parsed = JSON.parse(saved);
      return {
        ...DEFAULT_SUPPORT_CONFIG,
        ...parsed,
        phone: parsed.phone || '+244 975 391 163',
        whatsapp: parsed.whatsapp || parsed.phone || '+244 975 391 163',
        email: parsed.email || 'contacto@teufuturo.ao',
        gmail: parsed.gmail || parsed.email || 'contacto@teufuturo.ao',
        address: parsed.address || 'Edifício Panda Floriano, 2º Andar',
        municipalityProvince: parsed.municipalityProvince || 'Viana, Luanda, Angola',
        partnerHeadline: parsed.partnerHeadline || DEFAULT_SUPPORT_CONFIG.partnerHeadline,
        partnerSubtext: parsed.partnerSubtext || DEFAULT_SUPPORT_CONFIG.partnerSubtext,
        phoneAvailability: parsed.phoneAvailability || DEFAULT_SUPPORT_CONFIG.phoneAvailability,
        emailResponseTime: parsed.emailResponseTime || DEFAULT_SUPPORT_CONFIG.emailResponseTime,
        facebookName: parsed.facebookName || DEFAULT_SUPPORT_CONFIG.facebookName,
        facebookUrl: parsed.facebookUrl || DEFAULT_SUPPORT_CONFIG.facebookUrl,
        instagramName: parsed.instagramName || DEFAULT_SUPPORT_CONFIG.instagramName,
        instagramUrl: parsed.instagramUrl !== undefined ? parsed.instagramUrl : DEFAULT_SUPPORT_CONFIG.instagramUrl,
        linkedinName: parsed.linkedinName || DEFAULT_SUPPORT_CONFIG.linkedinName,
        linkedinUrl: parsed.linkedinUrl !== undefined ? parsed.linkedinUrl : DEFAULT_SUPPORT_CONFIG.linkedinUrl,
        youtubeName: parsed.youtubeName || DEFAULT_SUPPORT_CONFIG.youtubeName,
        youtubeUrl: parsed.youtubeUrl !== undefined ? parsed.youtubeUrl : DEFAULT_SUPPORT_CONFIG.youtubeUrl,
        twitterName: parsed.twitterName || DEFAULT_SUPPORT_CONFIG.twitterName,
        twitterUrl: parsed.twitterUrl !== undefined ? parsed.twitterUrl : DEFAULT_SUPPORT_CONFIG.twitterUrl
      };
    }
  } catch (e) {
    console.error('Error reading support config:', e);
  }
  return DEFAULT_SUPPORT_CONFIG;
};

export const saveSystemSupportConfig = async (config: SystemSupportConfig) => {
  localStorage.setItem('tf_system_support_config', JSON.stringify(config));
  window.dispatchEvent(new Event('system_support_config_updated'));

  // Also sync to Firestore
  try {
    const configRef = doc(db, 'system_settings', 'support_config');
    await setDoc(configRef, {
      ...config,
      updatedAt: new Date().toISOString()
    }, { merge: true });
  } catch (error) {
    console.warn("Could not persist support config to Firestore:", error);
  }
};

export const fetchSupportConfigFromFirestore = async (): Promise<SystemSupportConfig> => {
  try {
    const configRef = doc(db, 'system_settings', 'support_config');
    const snap = await getDoc(configRef);
    if (snap.exists()) {
      const data = snap.data() as Partial<SystemSupportConfig>;
      const merged: SystemSupportConfig = {
        ...DEFAULT_SUPPORT_CONFIG,
        ...data
      };
      localStorage.setItem('tf_system_support_config', JSON.stringify(merged));
      window.dispatchEvent(new Event('system_support_config_updated'));
      return merged;
    }
  } catch (error) {
    console.warn("Error fetching support config from Firestore:", error);
  }
  return getSystemSupportConfig();
};

export const listenToSupportConfig = (callback: (config: SystemSupportConfig) => void) => {
  const handleLocalUpdate = () => {
    callback(getSystemSupportConfig());
  };

  window.addEventListener('system_support_config_updated', handleLocalUpdate);
  window.addEventListener('storage', handleLocalUpdate);

  // Initial local delivery
  callback(getSystemSupportConfig());

  // Listen to Firestore real-time updates
  try {
    const configRef = doc(db, 'system_settings', 'support_config');
    const unsub = onSnapshot(configRef, (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.data() as Partial<SystemSupportConfig>;
        const merged: SystemSupportConfig = {
          ...DEFAULT_SUPPORT_CONFIG,
          ...data
        };
        try {
          localStorage.setItem('tf_system_support_config', JSON.stringify(merged));
        } catch (e) {
          // ignore
        }
        callback(merged);
      }
    }, (err) => {
      console.warn("Firestore support config listener error (fallback to local):", err);
    });

    return () => {
      window.removeEventListener('system_support_config_updated', handleLocalUpdate);
      window.removeEventListener('storage', handleLocalUpdate);
      if (typeof unsub === 'function') {
        unsub();
      }
    };
  } catch (err) {
    return () => {
      window.removeEventListener('system_support_config_updated', handleLocalUpdate);
      window.removeEventListener('storage', handleLocalUpdate);
    };
  }
};
