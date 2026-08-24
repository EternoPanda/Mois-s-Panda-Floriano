import React, { useState, useEffect, useRef } from 'react';
import { Camera, Upload, X, Check, RotateCcw, Sparkles, User as UserIcon } from 'lucide-react';
import { User, UserRole, School, Student, Teacher } from '../types';

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: User | null;
  onUpdateUser: (updatedUser: User) => void;
}

const ProfileModal: React.FC<ProfileModalProps> = ({ isOpen, onClose, user, onUpdateUser }) => {
  const [displayName, setDisplayName] = useState('');
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [stream, setStream] = useState<MediaStream | null>(null);

  const videoRef = useRef<HTMLVideoElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load current user details when modal opens
  useEffect(() => {
    if (isOpen && user) {
      setDisplayName(user.name);
      setPreviewUrl(user.avatarUrl || null);
      setError('');
      setSuccess('');
    }
  }, [isOpen, user]);

  // Clean up stream on unmount or close
  useEffect(() => {
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [stream]);

  if (!isOpen || !user) return null;

  const startCamera = async () => {
    setError('');
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { width: 400, height: 400, facingMode: 'user' }
      });
      setStream(mediaStream);
      setCameraActive(true);
      // Wait for next render cycle so videoRef is bound
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
        }
      }, 100);
    } catch (err) {
      console.error('Camera access error:', err);
      setError('Não foi possível aceder à câmara. Verifique se concedeu permissão.');
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
    setCameraActive(false);
  };

  const capturePhoto = () => {
    if (videoRef.current) {
      const canvas = document.createElement('canvas');
      canvas.width = 400;
      canvas.height = 400;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        // Draw centered frame from video
        ctx.drawImage(videoRef.current, 0, 0, 400, 400);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
        setPreviewUrl(dataUrl);
        stopCamera();
      }
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        setError('O ficheiro é demasiado grande. Limite de 2MB.');
        return;
      }
      setError('');
      const reader = new FileReader();
      reader.onload = () => {
        setPreviewUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = () => {
    if (!displayName.trim()) {
      setError('O nome de exibição não pode estar vazio.');
      return;
    }

    const updatedUser: User = {
      ...user,
      name: displayName,
      avatarUrl: previewUrl || undefined
    };

    // 1. Sync session in App level
    onUpdateUser(updatedUser);

    // 2. Sync to respective data sources in localStorage based on role
    try {
      if (user.role === UserRole.SCHOOL && user.schoolId) {
        const schools: School[] = JSON.parse(localStorage.getItem('teu_futuro_schools') || '[]');
        const updatedSchools = schools.map(s => 
          s.id === user.schoolId ? { ...s, name: displayName } : s
        );
        localStorage.setItem('teu_futuro_schools', JSON.stringify(updatedSchools));
      } else if (user.role === UserRole.TEACHER && user.schoolId) {
        const teachers: Teacher[] = JSON.parse(localStorage.getItem(`tf_teachers_${user.schoolId}`) || '[]');
        const updatedTeachers = teachers.map(t => 
          t.id === user.id ? { ...t, name: displayName } : t
        );
        localStorage.setItem(`tf_teachers_${user.schoolId}`, JSON.stringify(updatedTeachers));
      } else if (user.role === UserRole.STUDENT && user.schoolId) {
        const students: Student[] = JSON.parse(localStorage.getItem(`tf_students_${user.schoolId}`) || '[]');
        const updatedStudents = students.map(s => 
          s.id === user.id ? { ...s, name: displayName } : s
        );
        localStorage.setItem(`tf_students_${user.schoolId}`, JSON.stringify(updatedStudents));
      }
      
      setSuccess('Perfil atualizado com sucesso!');
      setTimeout(() => {
        onClose();
        stopCamera();
      }, 1500);
    } catch (err) {
      setError('Erro ao salvar as alterações do perfil.');
      console.error(err);
    }
  };

  const handleClose = () => {
    stopCamera();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 backdrop-blur-md p-4 animate-fade-in">
      <div className="bg-white w-full max-w-lg rounded-[2.5rem] p-8 md:p-10 shadow-2xl border border-slate-100 flex flex-col relative max-h-[90vh] overflow-y-auto">
        
        {/* Header */}
        <div className="flex justify-between items-start mb-6">
          <div>
            <h2 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
              <Sparkles className="w-6 h-6 text-green-500 animate-pulse" />
              Editar Perfil
            </h2>
            <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">
              Personalize a sua identidade no Teu Futuro
            </p>
          </div>
          <button 
            onClick={handleClose} 
            className="text-slate-300 hover:text-slate-600 hover:bg-slate-100 p-2 rounded-full transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Form Content */}
        <div className="space-y-6 flex-grow">
          
          {/* Avatar Section */}
          <div className="flex flex-col items-center">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 block self-start">
              Foto de Perfil
            </label>
            
            <div className="relative w-44 h-44 rounded-[2rem] overflow-hidden border-4 border-slate-100 bg-slate-50 flex items-center justify-center group shadow-md">
              {cameraActive ? (
                <video 
                  ref={videoRef} 
                  autoPlay 
                  playsInline 
                  className="w-full h-full object-cover scale-x-[-1]" 
                />
              ) : previewUrl ? (
                <img 
                  src={previewUrl} 
                  alt="Avatar" 
                  className="w-full h-full object-cover" 
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="text-slate-300 flex flex-col items-center">
                  <UserIcon className="w-16 h-16 stroke-[1.5]" />
                  <span className="text-[10px] font-bold mt-1 text-slate-400">Sem Foto</span>
                </div>
              )}

              {/* Camera Live Indicator */}
              {cameraActive && (
                <div className="absolute top-3 left-3 bg-red-500 text-white text-[8px] font-black px-2 py-1 rounded-full uppercase flex items-center gap-1 animate-pulse">
                  <span className="w-1.5 h-1.5 bg-white rounded-full"></span>
                  LIVESTREAM
                </div>
              )}
            </div>

            {/* Photo Actions */}
            <div className="mt-4 flex flex-wrap gap-2 justify-center w-full">
              {cameraActive ? (
                <>
                  <button 
                    type="button" 
                    onClick={capturePhoto} 
                    className="bg-green-600 text-white px-4 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 hover:bg-green-700 transition shadow-md active:scale-95"
                  >
                    <Check className="w-4 h-4" /> Capturar Foto
                  </button>
                  <button 
                    type="button" 
                    onClick={stopCamera} 
                    className="bg-slate-100 text-slate-600 px-4 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 hover:bg-slate-200 transition"
                  >
                    <RotateCcw className="w-4 h-4" /> Cancelar
                  </button>
                </>
              ) : (
                <>
                  <button 
                    type="button" 
                    onClick={startCamera} 
                    className="bg-slate-900 text-white px-4 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 hover:bg-slate-800 transition shadow-sm active:scale-95"
                  >
                    <Camera className="w-4 h-4" /> Tirar Foto com Câmara
                  </button>
                  
                  <button 
                    type="button" 
                    onClick={() => fileInputRef.current?.click()} 
                    className="bg-white border border-slate-200 text-slate-700 px-4 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 hover:bg-slate-50 transition shadow-sm"
                  >
                    <Upload className="w-4 h-4" /> Carregar Imagem
                  </button>
                </>
              )}
              
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileChange} 
                accept="image/*" 
                className="hidden" 
              />
            </div>
          </div>

          {/* Name Field */}
          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block ml-1">
              Nome de Exibição
            </label>
            <input 
              type="text" 
              placeholder="Digite o seu nome..." 
              className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl font-bold outline-none focus:ring-2 focus:ring-green-500 focus:bg-white transition-all text-slate-800"
              value={displayName}
              onChange={e => setDisplayName(e.target.value)}
              disabled={cameraActive}
            />
          </div>

          {/* Email / Role (Read-only for security) */}
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
              <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1 block">Acesso / Identificador</label>
              <div className="font-mono text-xs font-bold text-slate-600 truncate">{user.email}</div>
            </div>
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
              <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1 block">Função / Nível</label>
              <div className="text-xs font-black text-slate-700 uppercase">{user.role}</div>
            </div>
          </div>

          {/* Message Banner */}
          {error && (
            <div className="bg-red-50 text-red-600 p-4 rounded-2xl text-[10px] font-black text-center border border-red-100 uppercase animate-pulse">
              {error}
            </div>
          )}

          {success && (
            <div className="bg-emerald-50 text-emerald-600 p-4 rounded-2xl text-[10px] font-black text-center border border-emerald-100 uppercase">
              {success}
            </div>
          )}

        </div>

        {/* Footer Save Button */}
        <div className="mt-8 pt-4 border-t flex justify-end gap-2">
          <button 
            onClick={handleClose} 
            className="px-6 py-3 text-slate-400 font-bold text-xs uppercase hover:text-slate-600 transition"
          >
            Cancelar
          </button>
          <button 
            onClick={handleSave} 
            disabled={cameraActive}
            className="px-8 py-3 bg-green-600 hover:bg-green-700 text-white font-black rounded-xl text-xs uppercase shadow-lg disabled:opacity-40 disabled:cursor-not-allowed transition active:scale-95"
          >
            Guardar Perfil
          </button>
        </div>

      </div>
    </div>
  );
};

export default ProfileModal;
