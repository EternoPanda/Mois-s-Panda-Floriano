import React, { useState, useEffect, useRef } from 'react';
import { 
  Camera, 
  Image as ImageIcon, 
  Plus, 
  Trash2, 
  Calendar, 
  Tag, 
  Sparkles, 
  X, 
  Maximize2, 
  Filter, 
  Search, 
  Download,
  Share2,
  CheckCircle,
  AlertCircle,
  RefreshCw
} from 'lucide-react';

export interface GalleryItem {
  id: string;
  title: string;
  category: 'Atividade Extracurricular' | 'Evento Cultural' | 'Desporto Escolar' | 'Feira de Ciências' | 'Excursão' | 'Solenidade' | 'Outro';
  date: string;
  description: string;
  imageUrl: string; // Base64 or URL
  location?: string;
  levelApplicability?: string;
  createdAt: string;
  uploadedBy?: string;
}

interface SchoolGalleryConsoleProps {
  schoolId: string;
  schoolName: string;
  canManage?: boolean;
}

export const SchoolGalleryConsole: React.FC<SchoolGalleryConsoleProps> = ({
  schoolId,
  schoolName,
  canManage = true
}) => {
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('Todas');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [viewingItem, setViewingItem] = useState<GalleryItem | null>(null);

  // Form state
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<GalleryItem['category']>('Atividade Extracurricular');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('Recinto Escolar');
  const [levelApplicability, setLevelApplicability] = useState('Toda a Escola');
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  // Camera state
  const [isCameraActive, setIsCameraActive] = useState<boolean>(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Load gallery items on mount or schoolId change
  useEffect(() => {
    const sId = schoolId || 'demo';
    const saved = localStorage.getItem(`tf_gallery_${sId}`);
    if (saved) {
      try {
        setItems(JSON.parse(saved));
      } catch (e) {
        console.error('Error loading gallery items:', e);
      }
    } else {
      // Default demo items if empty
      const demoItems: GalleryItem[] = [
        {
          id: 'demo-1',
          title: 'Torneio Inter-Escolar de Futebol 2026',
          category: 'Desporto Escolar',
          date: '2026-06-15',
          description: 'A equipa de futebol masculina e feminina consagrou-se campeã provincial com excelente desempenho desportivo.',
          imageUrl: 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=800&auto=format&fit=crop&q=80',
          location: 'Campo Polidesportivo',
          levelApplicability: 'Ensino Secundário & Médio',
          createdAt: new Date().toISOString()
        },
        {
          id: 'demo-2',
          title: 'Feira das Ciências e Tecnologia',
          category: 'Feira de Ciências',
          date: '2026-05-20',
          description: 'Exposição de projetos de robótica, modelos de energias renováveis e experiências químicas elaboradas pelos alunos.',
          imageUrl: 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=800&auto=format&fit=crop&q=80',
          location: 'Pavilhão Principal',
          levelApplicability: 'Toda a Escola',
          createdAt: new Date().toISOString()
        },
        {
          id: 'demo-3',
          title: 'Grupo de Dança Tradicional e Teatro',
          category: 'Atividade Extracurricular',
          date: '2026-04-10',
          description: 'Apresentação cultural em celebração da cultura angolana, promovendo a arte, música e tradição.',
          imageUrl: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=800&auto=format&fit=crop&q=80',
          location: 'Auditório Escolar',
          levelApplicability: 'Toda a Escola',
          createdAt: new Date().toISOString()
        }
      ];
      setItems(demoItems);
      localStorage.setItem(`tf_gallery_${sId}`, JSON.stringify(demoItems));
    }
  }, [schoolId]);

  // Save items to localStorage whenever they change
  const saveGalleryItems = (updated: GalleryItem[]) => {
    const sId = schoolId || 'demo';
    setItems(updated);
    localStorage.setItem(`tf_gallery_${sId}`, JSON.stringify(updated));
  };

  // Start device camera
  const startCamera = async () => {
    try {
      setIsCameraActive(true);
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false
      });
      mediaStreamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
    } catch (err) {
      console.error('Camera access error:', err);
      alert('Não foi possível aceder à câmera do dispositivo. Verifique as permissões do navegador ou utilize o upload de ficheiros.');
      setIsCameraActive(false);
    }
  };

  // Stop device camera
  const stopCamera = () => {
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach(track => track.stop());
      mediaStreamRef.current = null;
    }
    setIsCameraActive(false);
  };

  // Capture snapshot from camera
  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth || 800;
      canvas.height = video.videoHeight || 600;

      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
        setImagePreview(dataUrl);
        stopCamera();
      }
    }
  };

  // Handle file select from input
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          // Compress image via Canvas to avoid memory issues
          const img = new Image();
          img.src = event.target.result as string;
          img.onload = () => {
            const canvas = document.createElement('canvas');
            const maxDim = 1200;
            let width = img.width;
            let height = img.height;

            if (width > height && width > maxDim) {
              height = Math.round((height * maxDim) / width);
              width = maxDim;
            } else if (height > maxDim) {
              width = Math.round((width * maxDim) / height);
              height = maxDim;
            }

            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext('2d');
            if (ctx) {
              ctx.drawImage(img, 0, 0, width, height);
              const compressedBase64 = canvas.toDataURL('image/jpeg', 0.82);
              setImagePreview(compressedBase64);
            }
          };
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Submit new gallery item
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      alert('Por favor, informe o título da atividade ou evento.');
      return;
    }
    if (!imagePreview) {
      alert('Por favor, tire uma foto com a câmera ou selecione uma imagem.');
      return;
    }

    const newItem: GalleryItem = {
      id: `gallery-${Date.now()}`,
      title: title.trim(),
      category,
      date,
      description: description.trim(),
      imageUrl: imagePreview,
      location: location.trim(),
      levelApplicability,
      createdAt: new Date().toISOString()
    };

    saveGalleryItems([newItem, ...items]);

    // Reset form
    setTitle('');
    setDescription('');
    setImagePreview(null);
    setIsModalOpen(false);
    stopCamera();
  };

  // Delete item
  const handleDelete = (id: string) => {
    if (confirm('Tem certeza de que deseja remover esta foto/evento da galeria?')) {
      const updated = items.filter(item => item.id !== id);
      saveGalleryItems(updated);
      if (viewingItem?.id === id) {
        setViewingItem(null);
      }
    }
  };

  // Filter items
  const filteredItems = items.filter(item => {
    const matchesCategory = selectedCategory === 'Todas' || item.category === selectedCategory;
    const matchesSearch = item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          item.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          (item.location && item.location.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  const categories = [
    'Todas',
    'Atividade Extracurricular',
    'Evento Cultural',
    'Desporto Escolar',
    'Feira de Ciências',
    'Excursão',
    'Solenidade',
    'Outro'
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      {/* HEADER SECTION */}
      <div className="bg-gradient-to-br from-slate-900 via-slate-850 to-indigo-950 text-white p-6 sm:p-8 rounded-[2.5rem] shadow-xl border border-slate-800 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-green-500/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="space-y-2 z-10">
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 bg-green-500/20 text-green-400 border border-green-500/30 rounded-full text-[10px] font-black uppercase tracking-wider">
              📸 Registo Visual & Memórias
            </span>
            <span className="px-2.5 py-1 bg-slate-800 text-slate-300 rounded-full text-[10px] font-bold">
              {items.length} Registos
            </span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
            Galeria de Eventos & Atividades Extracurriculares
          </h2>
          <p className="text-slate-300 text-xs sm:text-sm font-medium max-w-2xl leading-relaxed">
            Registe fotografias de feiras científicas, torneios desportivos, peças de teatro e atividades académicas. Capture momentos diretamente com a câmera do dispositivo.
          </p>
        </div>

        {canManage && (
          <button
            onClick={() => {
              setIsModalOpen(true);
              setImagePreview(null);
            }}
            className="px-6 py-3.5 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white rounded-2xl font-black text-xs uppercase tracking-wider shadow-lg shadow-green-950/40 transition-all flex items-center gap-2 shrink-0 cursor-pointer active:scale-95"
          >
            <Camera className="w-4 h-4" /> Nova Foto / Evento
          </button>
        )}
      </div>

      {/* SEARCH AND FILTER BAR */}
      <div className="bg-white p-4 sm:p-6 rounded-3xl border border-slate-200/80 shadow-xs flex flex-col md:flex-row justify-between items-center gap-4">
        {/* Search */}
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
          <input
            type="text"
            placeholder="Pesquisar por título ou descrição..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 outline-none focus:border-indigo-500 transition"
          />
        </div>

        {/* Category Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto pb-2 md:pb-0 scrollbar-none">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-2 rounded-xl text-[11px] font-black uppercase tracking-wider whitespace-nowrap transition cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* GALLERY GRID */}
      {filteredItems.length === 0 ? (
        <div className="bg-white p-12 rounded-[2.5rem] border border-dashed border-slate-300 text-center space-y-4">
          <div className="w-16 h-16 bg-slate-100 text-slate-400 rounded-2xl flex items-center justify-center mx-auto">
            <ImageIcon className="w-8 h-8" />
          </div>
          <div>
            <h3 className="text-base font-black text-slate-800">Nenhum registo encontrado</h3>
            <p className="text-xs text-slate-500 font-medium mt-1">
              {searchTerm || selectedCategory !== 'Todas' 
                ? 'Tente ajustar os filtros ou os termos de pesquisa.' 
                : 'Ainda não existem fotos publicadas na galeria desta escola.'}
            </p>
          </div>
          {canManage && (
            <button
              onClick={() => setIsModalOpen(true)}
              className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-xs transition"
            >
              Adicionar Primeira Foto
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredItems.map((item) => (
            <div
              key={item.id}
              className="group bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col justify-between"
            >
              <div>
                {/* PHOTO CONTAINER */}
                <div className="relative h-56 bg-slate-900 overflow-hidden cursor-pointer" onClick={() => setViewingItem(item)}>
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent opacity-80 group-hover:opacity-90 transition-opacity"></div>

                  {/* CATEGORY BADGE */}
                  <span className="absolute top-3 left-3 px-3 py-1 bg-slate-900/80 backdrop-blur-md text-green-400 border border-slate-700/80 rounded-full text-[10px] font-black uppercase tracking-wider">
                    {item.category}
                  </span>

                  {/* VIEW BUTTON OVERLAY */}
                  <div className="absolute bottom-3 right-3 p-2 bg-white/20 backdrop-blur-md hover:bg-white/40 text-white rounded-xl transition">
                    <Maximize2 className="w-4 h-4" />
                  </div>

                  {/* DATE */}
                  <div className="absolute bottom-3 left-3 flex items-center gap-1.5 text-slate-200 text-[11px] font-bold">
                    <Calendar className="w-3.5 h-3.5 text-green-400" />
                    <span>{new Date(item.date).toLocaleDateString('pt-AO')}</span>
                  </div>
                </div>

                {/* DETAILS */}
                <div className="p-5 space-y-3">
                  <h3 className="text-base font-black text-slate-900 leading-snug line-clamp-2">
                    {item.title}
                  </h3>

                  {item.description && (
                    <p className="text-xs text-slate-600 font-medium leading-relaxed line-clamp-3">
                      {item.description}
                    </p>
                  )}

                  <div className="flex flex-wrap gap-2 pt-1 text-[10px] font-bold text-slate-500">
                    {item.location && (
                      <span className="px-2.5 py-1 bg-slate-100 rounded-lg">
                        📍 {item.location}
                      </span>
                    )}
                    {item.levelApplicability && (
                      <span className="px-2.5 py-1 bg-indigo-50 text-indigo-700 rounded-lg">
                        🎓 {item.levelApplicability}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* CARD FOOTER */}
              <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-xs">
                <button
                  onClick={() => setViewingItem(item)}
                  className="font-bold text-indigo-600 hover:text-indigo-800 transition"
                >
                  Ver em Detalhe →
                </button>

                {canManage && (
                  <button
                    onClick={() => handleDelete(item.id)}
                    className="p-1.5 text-slate-400 hover:text-rose-600 transition rounded-lg hover:bg-rose-50"
                    title="Eliminar este registo"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* UPLOAD / CAMERA MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-[2.5rem] max-w-2xl w-full p-6 sm:p-8 shadow-2xl space-y-6 relative border border-slate-200 my-8">
            <button
              onClick={() => {
                setIsModalOpen(false);
                stopCamera();
              }}
              className="absolute top-6 right-6 p-2 text-slate-400 hover:text-slate-800 rounded-full hover:bg-slate-100 transition"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-1 border-b border-slate-100 pb-4">
              <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full font-black text-[10px] uppercase tracking-wider">
                📸 Captura de Imagem do Dispositivo
              </span>
              <h3 className="text-xl font-black text-slate-900">
                Registar Nova Atividade ou Evento Escolar
              </h3>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* CAMERA / IMAGE UPLOAD AREA */}
              <div className="space-y-2">
                <label className="text-xs font-black uppercase text-slate-700 tracking-wider block">
                  Fotografia da Atividade <span className="text-rose-500">*</span>
                </label>

                {/* LIVE CAMERA VIEW */}
                {isCameraActive ? (
                  <div className="relative rounded-2xl overflow-hidden bg-black border-2 border-green-500 aspect-video flex items-center justify-center">
                    <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
                    <canvas ref={canvasRef} className="hidden" />

                    <div className="absolute bottom-4 inset-x-0 flex justify-center gap-3">
                      <button
                        type="button"
                        onClick={capturePhoto}
                        className="px-6 py-3 bg-green-600 hover:bg-green-700 text-white font-black text-xs uppercase tracking-wider rounded-xl shadow-lg flex items-center gap-2 cursor-pointer"
                      >
                        <Camera className="w-4 h-4" /> Capturar Foto Agora
                      </button>
                      <button
                        type="button"
                        onClick={stopCamera}
                        className="px-4 py-3 bg-slate-900/80 text-white font-bold text-xs rounded-xl backdrop-blur-md cursor-pointer"
                      >
                        Cancelar
                      </button>
                    </div>
                  </div>
                ) : imagePreview ? (
                  /* IMAGE PREVIEW */
                  <div className="relative rounded-2xl overflow-hidden border border-slate-200 aspect-video bg-slate-900 group">
                    <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition flex items-center justify-center gap-3">
                      <button
                        type="button"
                        onClick={startCamera}
                        className="px-4 py-2 bg-green-600 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                      >
                        <Camera className="w-4 h-4" /> Tirar Outra Foto
                      </button>
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                      >
                        <ImageIcon className="w-4 h-4" /> Escolher Ficheiro
                      </button>
                    </div>
                  </div>
                ) : (
                  /* ACTION SELECTION BUTTONS */
                  <div className="grid sm:grid-cols-2 gap-4">
                    <button
                      type="button"
                      onClick={startCamera}
                      className="p-6 border-2 border-dashed border-green-500/60 bg-green-50/50 hover:bg-green-50 text-green-800 rounded-2xl flex flex-col items-center justify-center text-center space-y-2 transition cursor-pointer"
                    >
                      <div className="w-12 h-12 bg-green-600 text-white rounded-2xl flex items-center justify-center shadow-md">
                        <Camera className="w-6 h-6" />
                      </div>
                      <span className="font-black text-xs uppercase tracking-wider">Usar Câmera do Dispositivo</span>
                      <span className="text-[10px] text-slate-500 font-medium">Tirar fotografia em tempo real</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="p-6 border-2 border-dashed border-indigo-200 bg-indigo-50/30 hover:bg-indigo-50 text-indigo-900 rounded-2xl flex flex-col items-center justify-center text-center space-y-2 transition cursor-pointer"
                    >
                      <div className="w-12 h-12 bg-indigo-600 text-white rounded-2xl flex items-center justify-center shadow-md">
                        <ImageIcon className="w-6 h-6" />
                      </div>
                      <span className="font-black text-xs uppercase tracking-wider">Escolher da Galeria</span>
                      <span className="text-[10px] text-slate-500 font-medium">Ficheiros JPG, PNG ou WEBP</span>
                    </button>
                  </div>
                )}

                <input
                  type="file"
                  ref={fileInputRef}
                  accept="image/*"
                  capture="environment"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </div>

              {/* TITLE & CATEGORY */}
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-black uppercase text-slate-700">Título / Nome da Atividade <span className="text-rose-500">*</span></label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: Torneio de Xadrez ou Feira do Livro"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold outline-none focus:border-indigo-600"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-black uppercase text-slate-700">Categoria</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as any)}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold outline-none focus:border-indigo-600"
                  >
                    <option value="Atividade Extracurricular">Atividade Extracurricular</option>
                    <option value="Evento Cultural">Evento Cultural</option>
                    <option value="Desporto Escolar">Desporto Escolar</option>
                    <option value="Feira de Ciências">Feira de Ciências</option>
                    <option value="Excursão">Excursão</option>
                    <option value="Solenidade">Solenidade / Formatura</option>
                    <option value="Outro">Outro</option>
                  </select>
                </div>
              </div>

              {/* DATE, LOCATION & LEVEL */}
              <div className="grid sm:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-black uppercase text-slate-700">Data</label>
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold outline-none focus:border-indigo-600"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-black uppercase text-slate-700">Local da Atividade</label>
                  <input
                    type="text"
                    placeholder="Ex: Campo Escolar, Auditório"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold outline-none focus:border-indigo-600"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-black uppercase text-slate-700">Nível Abrangido</label>
                  <select
                    value={levelApplicability}
                    onChange={(e) => setLevelApplicability(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold outline-none focus:border-indigo-600"
                  >
                    <option value="Toda a Escola">Toda a Escola</option>
                    <option value="Iniciação">Iniciação</option>
                    <option value="Ensino Primário">Ensino Primário</option>
                    <option value="Ensino Secundário">Ensino Secundário</option>
                    <option value="Médio">Ensino Médio</option>
                  </select>
                </div>
              </div>

              {/* DESCRIPTION */}
              <div className="space-y-1">
                <label className="text-xs font-black uppercase text-slate-700">Descrição / Resumo do Evento</label>
                <textarea
                  rows={3}
                  placeholder="Escreva brevemente o que aconteceu nesta atividade extracurricular ou evento..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium outline-none focus:border-indigo-600"
                />
              </div>

              {/* SUBMIT BUTTON */}
              <div className="pt-2 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setIsModalOpen(false);
                    stopCamera();
                  }}
                  className="px-5 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-6 py-3 bg-green-600 hover:bg-green-700 text-white rounded-xl text-xs font-black uppercase tracking-wider shadow-md transition cursor-pointer"
                >
                  Guardar e Publicar Foto
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* FULL-SCREEN VIEW MODAL */}
      {viewingItem && (
        <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-slate-900 text-white rounded-[2.5rem] max-w-3xl w-full overflow-hidden shadow-2xl border border-slate-800 space-y-6 my-8">
            <div className="relative max-h-[60vh] bg-black flex items-center justify-center">
              <img src={viewingItem.imageUrl} alt={viewingItem.title} className="max-h-[60vh] w-auto object-contain" />
              <button
                onClick={() => setViewingItem(null)}
                className="absolute top-4 right-4 p-2 bg-slate-900/80 text-white rounded-full hover:bg-slate-800 transition backdrop-blur-md"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 sm:p-8 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="px-3 py-1 bg-green-500/20 text-green-400 border border-green-500/30 rounded-full text-xs font-black uppercase tracking-wider">
                  {viewingItem.category}
                </span>
                <span className="text-xs text-slate-400 font-bold flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-green-400" /> {new Date(viewingItem.date).toLocaleDateString('pt-AO')}
                </span>
              </div>

              <h2 className="text-2xl font-black text-white">{viewingItem.title}</h2>

              {viewingItem.description && (
                <p className="text-sm text-slate-300 leading-relaxed font-medium">
                  {viewingItem.description}
                </p>
              )}

              <div className="flex flex-wrap gap-3 pt-2 text-xs font-bold text-slate-400">
                {viewingItem.location && <span>📍 Local: {viewingItem.location}</span>}
                {viewingItem.levelApplicability && <span>🎓 Nível: {viewingItem.levelApplicability}</span>}
              </div>

              <div className="pt-4 border-t border-slate-800 flex justify-between items-center">
                <button
                  onClick={() => {
                    const link = document.createElement('a');
                    link.href = viewingItem.imageUrl;
                    link.download = `${viewingItem.title.replace(/\s+/g, '_')}.jpg`;
                    link.click();
                  }}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer"
                >
                  <Download className="w-4 h-4" /> Descarregar Foto
                </button>

                {canManage && (
                  <button
                    onClick={() => handleDelete(viewingItem.id)}
                    className="px-4 py-2 bg-rose-950/80 hover:bg-rose-900 text-rose-300 rounded-xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer border border-rose-800"
                  >
                    <Trash2 className="w-4 h-4" /> Eliminar
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
