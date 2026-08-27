import React, { useState, useRef, useEffect, useCallback } from 'react';
import { 
  Camera, 
  SwitchCamera, 
  RotateCw, 
  Maximize2, 
  Sliders, 
  Sparkles, 
  FileText, 
  Check, 
  Trash2, 
  Plus, 
  Download, 
  Upload, 
  Eye, 
  Zap, 
  ZapOff, 
  X, 
  Image as ImageIcon, 
  Layers, 
  RefreshCw, 
  ShieldCheck,
  Printer,
  ChevronRight,
  AlertCircle,
  FileCheck2,
  Share2
} from 'lucide-react';
import { 
  SchoolDocument, 
  SchoolDocumentCategory, 
  ScannedPage, 
  UserRole,
  Student 
} from '../types';
import { offlineStorage } from '../utils/offlineStorage';

export interface DocumentCameraScannerProps {
  schoolId: string;
  currentUser?: {
    id: string;
    name: string;
    role: UserRole;
  };
  initialCategory?: SchoolDocumentCategory;
  targetStudent?: {
    id: string;
    name: string;
    grade?: string;
  };
  studentsList?: Student[];
  onDocumentSaved?: (doc: SchoolDocument) => void;
  onClose?: () => void;
  isModal?: boolean;
}

export type ScanAspect = 'a4' | 'id_card' | 'receipt' | 'free';
export type ScanFilter = 'original' | 'document_bw' | 'magic_color' | 'grayscale';

export const DOCUMENT_CATEGORIES: { key: SchoolDocumentCategory; label: string; icon: string }[] = [
  { key: 'bi_passaporte', label: 'Bilhete de Identidade (B.I.) / Passaporte', icon: '🪪' },
  { key: 'certificado_habilitacoes', label: 'Certificado de Habilitações / Declaração', icon: '📜' },
  { key: 'atestado_medico', label: 'Atestado Médico / Cartão de Vacinas', icon: '🏥' },
  { key: 'comprovativo_pagamento', label: 'Comprovativo de Pagamento / Recibo de Propina', icon: '💳' },
  { key: 'trabalho_prova', label: 'Resolução de Prova / Trabalho Escolar', icon: '📝' },
  { key: 'foto_tipo_passe', label: 'Fotografia Tipo Passe', icon: '👤' },
  { key: 'justificativo_falta', label: 'Justificativo de Falta', icon: '📋' },
  { key: 'contrato_declaracao', label: 'Termo de Compromisso / Declaração', icon: '✍️' },
  { key: 'outro', label: 'Outro Documento Escolar', icon: '📁' },
];

export const DocumentCameraScanner: React.FC<DocumentCameraScannerProps> = ({
  schoolId,
  currentUser = { id: 'u-1', name: 'Utilizador', role: UserRole.SCHOOL_ADMIN },
  initialCategory = 'bi_passaporte',
  targetStudent,
  studentsList = [],
  onDocumentSaved,
  onClose,
  isModal = false,
}) => {
  // Scanner Workflow Steps: 'camera' | 'review' | 'gallery'
  const [viewMode, setViewMode] = useState<'camera' | 'review' | 'gallery'>('camera');

  // Camera stream states
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [stream, setStream] = useState<MediaStream | null>(null);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isCameraActive, setIsCameraActive] = useState<boolean>(false);
  const [hasTorch, setHasTorch] = useState<boolean>(false);
  const [isTorchOn, setIsTorchOn] = useState<boolean>(false);
  const [aspectRatio, setAspectRatio] = useState<ScanAspect>('a4');
  const [shutterTimer, setShutterTimer] = useState<number>(0);
  const [isCountingDown, setIsCountingDown] = useState<boolean>(false);

  // Scanned pages state
  const [pages, setPages] = useState<ScannedPage[]>([]);
  const [activePageIndex, setActivePageIndex] = useState<number>(0);
  const [selectedFilter, setSelectedFilter] = useState<ScanFilter>('magic_color');
  const [currentRotation, setCurrentRotation] = useState<number>(0);

  // Metadata form state
  const [category, setCategory] = useState<SchoolDocumentCategory>(initialCategory);
  const [title, setTitle] = useState<string>('');
  const [selectedStudentId, setSelectedStudentId] = useState<string>(targetStudent?.id || '');
  const [selectedStudentName, setSelectedStudentName] = useState<string>(targetStudent?.name || '');
  const [notes, setNotes] = useState<string>('');
  const [isSaving, setIsSaving] = useState<boolean>(false);

  // Document Vault / History state
  const [savedDocuments, setSavedDocuments] = useState<SchoolDocument[]>([]);
  const [selectedDocPreview, setSelectedDocPreview] = useState<SchoolDocument | null>(null);
  const [searchDocQuery, setSearchDocQuery] = useState<string>('');
  const [filterDocCategory, setFilterDocCategory] = useState<string>('all');

  // Initialize and load saved docs
  const loadSavedDocs = useCallback(async () => {
    try {
      const docs = await offlineStorage.getScannedDocuments(schoolId);
      setSavedDocuments(docs);
    } catch (e) {
      console.error('Erro ao carregar documentos arquivados:', e);
    }
  }, [schoolId]);

  useEffect(() => {
    loadSavedDocs();
  }, [loadSavedDocs]);

  // Set default title when category or target student changes
  useEffect(() => {
    const catObj = DOCUMENT_CATEGORIES.find(c => c.key === category);
    const catLabel = catObj ? catObj.label.split('/')[0].trim() : 'Documento';
    const studentInfo = selectedStudentName ? ` - ${selectedStudentName}` : '';
    const dateStr = new Date().toLocaleDateString('pt-AO');
    setTitle(`${catLabel}${studentInfo} (${dateStr})`);
  }, [category, selectedStudentName]);

  // Camera Start / Stop functions
  const startCamera = useCallback(async () => {
    setCameraError(null);
    try {
      if (stream) {
        stream.getTracks().forEach(t => t.stop());
      }

      const constraints: MediaStreamConstraints = {
        video: {
          facingMode: { ideal: facingMode },
          width: { ideal: 1920, min: 640 },
          height: { ideal: 1080, min: 480 },
        },
        audio: false,
      };

      const mediaStream = await navigator.mediaDevices.getUserMedia(constraints);
      setStream(mediaStream);
      setIsCameraActive(true);

      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        await videoRef.current.play();
      }

      // Check for torch capability
      const videoTrack = mediaStream.getVideoTracks()[0];
      const capabilities = videoTrack.getCapabilities?.() as any;
      if (capabilities && 'torch' in capabilities) {
        setHasTorch(true);
      } else {
        setHasTorch(false);
      }
    } catch (err: any) {
      console.warn('Câmera indisponível ou permissão recusada:', err);
      setIsCameraActive(false);
      setCameraError('Não foi possível aceder à câmera diretamente. Verifique as permissões do navegador ou utilize o envio de arquivo.');
    }
  }, [facingMode]);

  const stopCamera = useCallback(() => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
    setIsCameraActive(false);
  }, [stream]);

  // Manage camera on view mode changes
  useEffect(() => {
    if (viewMode === 'camera') {
      startCamera();
    } else {
      stopCamera();
    }
    return () => {
      stopCamera();
    };
  }, [viewMode, startCamera, stopCamera]);

  // Toggle Torch
  const toggleTorch = async () => {
    if (!stream || !hasTorch) return;
    try {
      const videoTrack = stream.getVideoTracks()[0];
      await (videoTrack as any).applyConstraints({
        advanced: [{ torch: !isTorchOn }],
      });
      setIsTorchOn(!isTorchOn);
    } catch (err) {
      console.error('Erro ao acionar lanterna:', err);
    }
  };

  // Toggle Camera Facing
  const toggleFacingMode = () => {
    setFacingMode(prev => (prev === 'environment' ? 'user' : 'environment'));
  };

  // Apply Document Image Processing Filters on Canvas
  const applyFilterToCanvas = (
    ctx: CanvasRenderingContext2D, 
    width: number, 
    height: number, 
    filter: ScanFilter
  ) => {
    if (filter === 'original') return;

    const imgData = ctx.getImageData(0, 0, width, height);
    const data = imgData.data;

    for (let i = 0; i < data.length; i += 4) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];

      // Luminance
      const luma = 0.299 * r + 0.587 * g + 0.114 * b;

      if (filter === 'grayscale') {
        data[i] = luma;
        data[i + 1] = luma;
        data[i + 2] = luma;
      } else if (filter === 'magic_color') {
        // High-contrast color boost: sharpen text, whiten paper background
        const contrast = 1.35;
        const factor = (259 * (contrast * 100 + 255)) / (255 * (259 - contrast * 100));
        
        let newR = factor * (r - 128) + 128 + 15;
        let newG = factor * (g - 128) + 128 + 15;
        let newB = factor * (b - 128) + 128 + 15;

        // Whiten bright areas (paper background)
        if (luma > 185) {
          newR = Math.min(255, newR + 25);
          newG = Math.min(255, newG + 25);
          newB = Math.min(255, newB + 25);
        }

        data[i] = Math.max(0, Math.min(255, newR));
        data[i + 1] = Math.max(0, Math.min(255, newG));
        data[i + 2] = Math.max(0, Math.min(255, newB));
      } else if (filter === 'document_bw') {
        // High-definition adaptive B&W threshold
        const threshold = 145;
        const val = luma > threshold ? 255 : 0;
        data[i] = val;
        data[i + 1] = val;
        data[i + 2] = val;
      }
    }

    ctx.putImageData(imgData, 0, 0);
  };

  // Capture Snapshot from Video Stream
  const executeCapture = () => {
    if (!videoRef.current) return;
    const video = videoRef.current;
    const canvas = document.createElement('canvas');

    const vWidth = video.videoWidth || 1280;
    const vHeight = video.videoHeight || 720;

    canvas.width = vWidth;
    canvas.height = vHeight;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Draw video frame to canvas
    ctx.drawImage(video, 0, 0, vWidth, vHeight);

    // Apply default magic_color filter for crisp readability
    applyFilterToCanvas(ctx, vWidth, vHeight, 'magic_color');

    const dataUrl = canvas.toDataURL('image/jpeg', 0.88);

    const newPage: ScannedPage = {
      id: `page-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      dataUrl,
      filterApplied: 'magic_color',
      rotation: 0,
      timestamp: new Date().toISOString(),
    };

    setPages(prev => [...prev, newPage]);
    setActivePageIndex(pages.length); // target new page
    setViewMode('review');
  };

  // Trigger Shutter with optional timer
  const handleShutterClick = () => {
    if (shutterTimer > 0) {
      setIsCountingDown(true);
      setTimeout(() => {
        setIsCountingDown(false);
        executeCapture();
      }, shutterTimer * 1000);
    } else {
      executeCapture();
    }
  };

  // Fallback: Handle Image File Selection (Gallery / File Upload)
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = event => {
      const dataUrl = event.target?.result as string;
      if (dataUrl) {
        const newPage: ScannedPage = {
          id: `page-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
          dataUrl,
          filterApplied: 'original',
          rotation: 0,
          timestamp: new Date().toISOString(),
        };
        setPages(prev => [...prev, newPage]);
        setActivePageIndex(pages.length);
        setViewMode('review');
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  // Re-process active page with selected filter or rotation
  const reprocessPage = (filter: ScanFilter, rotationDelta: number = 0) => {
    if (pages.length === 0 || activePageIndex >= pages.length) return;
    const currentPage = pages[activePageIndex];

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const newRotation = (currentPage.rotation || 0) + rotationDelta;
      const normalizedRotation = (newRotation % 360 + 360) % 360;

      if (normalizedRotation === 90 || normalizedRotation === 270) {
        canvas.width = img.height;
        canvas.height = img.width;
      } else {
        canvas.width = img.width;
        canvas.height = img.height;
      }

      ctx.save();
      ctx.translate(canvas.width / 2, canvas.height / 2);
      ctx.rotate((normalizedRotation * Math.PI) / 180);
      ctx.drawImage(img, -img.width / 2, -img.height / 2);
      ctx.restore();

      // Apply filter
      applyFilterToCanvas(ctx, canvas.width, canvas.height, filter);

      const updatedDataUrl = canvas.toDataURL('image/jpeg', 0.88);

      const updatedPages = [...pages];
      updatedPages[activePageIndex] = {
        ...currentPage,
        dataUrl: updatedDataUrl,
        filterApplied: filter,
        rotation: normalizedRotation,
      };

      setPages(updatedPages);
      setSelectedFilter(filter);
      setCurrentRotation(normalizedRotation);
    };
    img.src = currentPage.dataUrl;
  };

  // Delete page
  const handleDeletePage = (index: number) => {
    const updated = pages.filter((_, idx) => idx !== index);
    setPages(updated);
    if (updated.length === 0) {
      setViewMode('camera');
    } else {
      setActivePageIndex(Math.max(0, index - 1));
    }
  };

  // Final Save Document Action
  const handleSaveDocument = async () => {
    if (pages.length === 0) {
      alert('Por favor capture pelo menos uma página do documento.');
      return;
    }
    if (!title.trim()) {
      alert('Por favor insira um título identificativo para o documento.');
      return;
    }

    setIsSaving(true);
    try {
      const catObj = DOCUMENT_CATEGORIES.find(c => c.key === category);
      const catLabel = catObj?.label || 'Documento Geral';

      // Estimate total size
      let totalSizeChars = 0;
      pages.forEach(p => {
        totalSizeChars += p.dataUrl.length;
      });
      const sizeKb = Math.round((totalSizeChars * 0.75) / 1024);

      const newDoc: SchoolDocument = {
        id: `doc-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
        schoolId,
        title: title.trim(),
        category,
        categoryLabel: catLabel,
        studentId: selectedStudentId || undefined,
        studentName: selectedStudentName || undefined,
        uploaderId: currentUser.id,
        uploaderName: currentUser.name,
        uploaderRole: currentUser.role,
        pages,
        notes: notes.trim() || undefined,
        status: currentUser.role === UserRole.SCHOOL_ADMIN || currentUser.role === UserRole.CEO ? 'verified' : 'pending',
        verifiedBy: currentUser.role === UserRole.SCHOOL_ADMIN ? currentUser.name : undefined,
        verifiedAt: currentUser.role === UserRole.SCHOOL_ADMIN ? new Date().toISOString() : undefined,
        createdAt: new Date().toISOString(),
        fileSizeEstimateKb: sizeKb,
        syncStatus: navigator.onLine ? 'synced' : 'pending',
      };

      // Save to local offline storage
      await offlineStorage.saveScannedDocument(newDoc);

      // Enqueue sync action for cloud
      await offlineStorage.enqueueAction({
        type: 'SCAN_DOCUMENT',
        schoolId,
        userId: currentUser.id,
        userName: currentUser.name,
        userRole: currentUser.role,
        title: `Digitalização: ${newDoc.title}`,
        data: newDoc,
      });

      // Reload saved docs
      await loadSavedDocs();

      // Trigger callback
      if (onDocumentSaved) {
        onDocumentSaved(newDoc);
      }

      alert(navigator.onLine 
        ? '✓ Documento digitalizado e arquivado com sucesso no sistema escolar!' 
        : '⚡ Documento arquivado localmente (offline)! Será sincronizado com a nuvem assim que houver internet.'
      );

      // Reset scanner
      setPages([]);
      setViewMode('gallery');
    } catch (err) {
      console.error('Erro ao guardar documento digitalizado:', err);
      alert('Ocorreu um erro ao guardar o documento.');
    } finally {
      setIsSaving(false);
    }
  };

  // Print Document or Single Page
  const handlePrintDocument = (doc: SchoolDocument) => {
    const printWin = window.open('', '_blank');
    if (!printWin) {
      alert('Permita pop-ups para imprimir o documento digitalizado.');
      return;
    }

    const pagesHtml = doc.pages.map((p, idx) => `
      <div style="page-break-after: always; text-align: center; margin-bottom: 20px;">
        <p style="font-size: 10px; color: #64748b; margin-bottom: 8px; text-transform: uppercase;">
          Página ${idx + 1} de ${doc.pages.length} • Digitalizado via Plataforma Teu Futuro
        </p>
        <img src="${p.dataUrl}" style="max-width: 100%; max-height: 90vh; object-fit: contain; border-radius: 4px; box-shadow: 0 2px 8px rgba(0,0,0,0.1);" />
      </div>
    `).join('');

    printWin.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>${doc.title} - Teu Futuro</title>
          <style>
            body { font-family: system-ui, -apple-system, sans-serif; padding: 20px; color: #0f172a; margin: 0; }
            .header { border-bottom: 2px solid #0284c7; padding-bottom: 12px; margin-bottom: 20px; display: flex; justify-content: space-between; align-items: center; }
            h1 { font-size: 16px; margin: 0; text-transform: uppercase; }
            p { font-size: 10px; color: #64748b; margin: 2px 0; }
            @media print {
              .no-print { display: none; }
              body { padding: 0; }
            }
          </style>
        </head>
        <body>
          <div class="header">
            <div>
              <h1>${doc.title}</h1>
              <p>Categoria: <strong>${doc.categoryLabel}</strong> • Aluno: ${doc.studentName || 'Não especificado'}</p>
            </div>
            <div style="text-align: right;">
              <p>Data: ${new Date(doc.createdAt).toLocaleDateString('pt-AO')}</p>
              <p>Digitalizado por: ${doc.uploaderName} (${doc.uploaderRole})</p>
            </div>
          </div>
          ${pagesHtml}
        </body>
      </html>
    `);
    printWin.document.close();
    printWin.focus();
    setTimeout(() => {
      printWin.print();
    }, 500);
  };

  // Download page as JPEG
  const handleDownloadPage = (dataUrl: string, filename: string) => {
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `${filename}.jpg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Filtered archived documents
  const filteredDocs = savedDocuments.filter(doc => {
    const matchesCat = filterDocCategory === 'all' || doc.category === filterDocCategory;
    const matchesSearch = 
      doc.title.toLowerCase().includes(searchDocQuery.toLowerCase()) ||
      (doc.studentName && doc.studentName.toLowerCase().includes(searchDocQuery.toLowerCase())) ||
      doc.uploaderName.toLowerCase().includes(searchDocQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  return (
    <div className={`bg-white rounded-[2.5rem] border border-gray-100 shadow-xl overflow-hidden flex flex-col ${isModal ? 'max-h-[92vh]' : 'min-h-[600px]'}`}>
      {/* Top Header Navigation Bar */}
      <div className="p-4 md:p-6 bg-gray-900 text-white flex items-center justify-between border-b border-gray-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-indigo-600/30 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
            <Camera className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm md:text-base font-black uppercase tracking-wider text-white">
                Scanner & Digitalizador de Documentos
              </h2>
              <span className="bg-indigo-500/20 text-indigo-300 text-[9px] font-bold px-2 py-0.5 rounded-full border border-indigo-500/30 uppercase">
                HD Cam
              </span>
            </div>
            <p className="text-[10px] text-gray-400 font-medium">
              Digitalize bilhetes, atestados, certificados, recibos e provas escolares com alta nitidez
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Mode Switcher Tabs */}
          <div className="bg-gray-800 p-1 rounded-2xl flex text-[10px] font-black uppercase">
            <button
              onClick={() => {
                setViewMode('camera');
              }}
              className={`px-3 py-1.5 rounded-xl transition flex items-center gap-1.5 ${
                viewMode === 'camera' ? 'bg-indigo-600 text-white shadow-sm' : 'text-gray-400 hover:text-white'
              }`}
            >
              <Camera className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Câmera</span>
            </button>

            {pages.length > 0 && (
              <button
                onClick={() => setViewMode('review')}
                className={`px-3 py-1.5 rounded-xl transition flex items-center gap-1.5 ${
                  viewMode === 'review' ? 'bg-indigo-600 text-white shadow-sm' : 'text-gray-400 hover:text-white'
                }`}
              >
                <Sliders className="w-3.5 h-3.5" />
                <span>Edição ({pages.length})</span>
              </button>
            )}

            <button
              onClick={() => {
                loadSavedDocs();
                setViewMode('gallery');
              }}
              className={`px-3 py-1.5 rounded-xl transition flex items-center gap-1.5 ${
                viewMode === 'gallery' ? 'bg-indigo-600 text-white shadow-sm' : 'text-gray-400 hover:text-white'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Arquivo ({savedDocuments.length})</span>
            </button>
          </div>

          {onClose && (
            <button
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-xl transition"
              title="Fechar"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>

      {/* ======================================================== */}
      {/* 1. CAMERA VIEWFINDER & LIVE SCANNER MODE                 */}
      {/* ======================================================== */}
      {viewMode === 'camera' && (
        <div className="flex-1 flex flex-col bg-black relative min-h-[460px]">
          {/* Main Video Viewport */}
          <div className="relative flex-1 flex items-center justify-center overflow-hidden">
            {isCameraActive ? (
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover max-h-[65vh]"
              />
            ) : (
              <div className="p-8 text-center text-gray-400 flex flex-col items-center gap-4">
                <div className="w-16 h-16 rounded-full bg-gray-800 flex items-center justify-center text-gray-400">
                  <Camera className="w-8 h-8" />
                </div>
                <div>
                  <p className="text-xs font-bold text-gray-200">A iniciar sensor da câmera...</p>
                  {cameraError && (
                    <p className="text-[11px] text-rose-400 font-medium mt-2 max-w-md">
                      {cameraError}
                    </p>
                  )}
                </div>
                <div className="flex gap-3 mt-2">
                  <button
                    onClick={startCamera}
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold uppercase transition flex items-center gap-2"
                  >
                    <RefreshCw className="w-4 h-4" /> Tentar Novamente
                  </button>
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="px-4 py-2 bg-gray-800 hover:bg-gray-700 text-white rounded-xl text-xs font-bold uppercase transition flex items-center gap-2"
                  >
                    <Upload className="w-4 h-4" /> Enviar do Arquivo
                  </button>
                </div>
              </div>
            )}

            {/* Document Alignment Frame Overlays */}
            {isCameraActive && (
              <div className="absolute inset-0 pointer-events-none flex items-center justify-center p-6">
                <div
                  className={`border-2 border-dashed border-indigo-400/80 rounded-2xl relative shadow-[0_0_0_9999px_rgba(0,0,0,0.45)] transition-all duration-300 ${
                    aspectRatio === 'a4'
                      ? 'w-[75%] max-w-sm aspect-[1/1.414]'
                      : aspectRatio === 'id_card'
                      ? 'w-[88%] max-w-md aspect-[1.58/1]'
                      : aspectRatio === 'receipt'
                      ? 'w-[80%] max-w-xs aspect-square'
                      : 'w-[90%] h-[80%]'
                  }`}
                >
                  {/* Corner Target Markers */}
                  <div className="absolute -top-1 -left-1 w-6 h-6 border-t-4 border-l-4 border-indigo-400 rounded-tl-lg" />
                  <div className="absolute -top-1 -right-1 w-6 h-6 border-t-4 border-r-4 border-indigo-400 rounded-tr-lg" />
                  <div className="absolute -bottom-1 -left-1 w-6 h-6 border-b-4 border-l-4 border-indigo-400 rounded-bl-lg" />
                  <div className="absolute -bottom-1 -right-1 w-6 h-6 border-b-4 border-r-4 border-indigo-400 rounded-br-lg" />

                  {/* Guide Label */}
                  <div className="absolute top-3 left-1/2 -translate-x-1/2 bg-black/60 backdrop-blur-md px-3 py-1 rounded-full text-[9px] font-black uppercase text-indigo-300 tracking-wider">
                    {aspectRatio === 'a4' && 'Enquadre a folha A4 / Documento'}
                    {aspectRatio === 'id_card' && 'Enquadre o B.I. / Cartão'}
                    {aspectRatio === 'receipt' && 'Enquadre o Comprovativo'}
                    {aspectRatio === 'free' && 'Enquadramento Livre'}
                  </div>
                </div>
              </div>
            )}

            {/* Countdown Overlay */}
            {isCountingDown && (
              <div className="absolute inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center z-20">
                <div className="text-white text-6xl font-black animate-ping">
                  {shutterTimer}
                </div>
              </div>
            )}
          </div>

          {/* Top In-Camera Controls Bar */}
          <div className="absolute top-4 left-4 right-4 flex items-center justify-between z-10 pointer-events-auto">
            {/* Aspect Ratio Selector */}
            <div className="bg-black/60 backdrop-blur-md p-1 rounded-2xl flex gap-1 border border-white/10 text-[9px] font-black uppercase text-white">
              <button
                onClick={() => setAspectRatio('a4')}
                className={`px-2.5 py-1 rounded-xl transition ${aspectRatio === 'a4' ? 'bg-indigo-600 text-white' : 'hover:bg-white/10 text-gray-300'}`}
              >
                A4
              </button>
              <button
                onClick={() => setAspectRatio('id_card')}
                className={`px-2.5 py-1 rounded-xl transition ${aspectRatio === 'id_card' ? 'bg-indigo-600 text-white' : 'hover:bg-white/10 text-gray-300'}`}
              >
                B.I.
              </button>
              <button
                onClick={() => setAspectRatio('receipt')}
                className={`px-2.5 py-1 rounded-xl transition ${aspectRatio === 'receipt' ? 'bg-indigo-600 text-white' : 'hover:bg-white/10 text-gray-300'}`}
              >
                Recibo
              </button>
              <button
                onClick={() => setAspectRatio('free')}
                className={`px-2.5 py-1 rounded-xl transition ${aspectRatio === 'free' ? 'bg-indigo-600 text-white' : 'hover:bg-white/10 text-gray-300'}`}
              >
                Livre
              </button>
            </div>

            {/* Torch & Camera Switch Buttons */}
            <div className="flex items-center gap-2">
              {hasTorch && (
                <button
                  onClick={toggleTorch}
                  className={`p-2.5 rounded-2xl backdrop-blur-md border transition ${
                    isTorchOn ? 'bg-amber-500 text-black border-amber-400' : 'bg-black/60 text-white border-white/10'
                  }`}
                  title={isTorchOn ? 'Desligar Lanterna' : 'Ligar Lanterna'}
                >
                  {isTorchOn ? <Zap className="w-4 h-4" /> : <ZapOff className="w-4 h-4" />}
                </button>
              )}

              <button
                onClick={toggleFacingMode}
                className="p-2.5 bg-black/60 hover:bg-black/80 text-white rounded-2xl backdrop-blur-md border border-white/10 transition"
                title="Alternar Câmera (Frente/Trás)"
              >
                <SwitchCamera className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Bottom Shutter & Capture Bar */}
          <div className="p-4 md:p-6 bg-gradient-to-t from-black via-black/90 to-transparent flex items-center justify-around z-10">
            {/* Gallery Upload Trigger */}
            <button
              onClick={() => fileInputRef.current?.click()}
              className="p-3.5 bg-white/10 hover:bg-white/20 text-white rounded-2xl backdrop-blur-md border border-white/10 flex flex-col items-center gap-1 transition"
              title="Carregar Imagem"
            >
              <Upload className="w-5 h-5" />
              <span className="text-[9px] font-bold uppercase">Arquivo</span>
            </button>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileUpload}
              accept="image/*"
              className="hidden"
            />

            {/* Shutter Button */}
            <button
              onClick={handleShutterClick}
              disabled={!isCameraActive}
              className="w-18 h-18 rounded-full border-4 border-white bg-indigo-600 hover:bg-indigo-500 active:scale-95 disabled:opacity-50 transition shadow-2xl flex items-center justify-center text-white"
              title="Capturar Foto do Documento"
            >
              <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center">
                <Camera className="w-6 h-6" />
              </div>
            </button>

            {/* Pages Counter / Review Button */}
            {pages.length > 0 ? (
              <button
                onClick={() => setViewMode('review')}
                className="relative p-3.5 bg-indigo-600/30 hover:bg-indigo-600/50 text-indigo-300 rounded-2xl backdrop-blur-md border border-indigo-500/30 flex flex-col items-center gap-1 transition"
              >
                <span className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-indigo-500 text-white rounded-full text-[10px] font-black flex items-center justify-center shadow-md">
                  {pages.length}
                </span>
                <Sliders className="w-5 h-5" />
                <span className="text-[9px] font-bold uppercase">Editar</span>
              </button>
            ) : (
              <div className="w-14" />
            )}
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* 2. DOCUMENT REVIEW, FILTERS & METADATA SAVE MODE         */}
      {/* ======================================================== */}
      {viewMode === 'review' && pages.length > 0 && (
        <div className="flex-1 flex flex-col lg:flex-row overflow-y-auto">
          {/* Left Preview & Page Editing Stage */}
          <div className="lg:w-3/5 p-4 md:p-6 bg-gray-950 flex flex-col items-center justify-between border-b lg:border-b-0 lg:border-r border-gray-800">
            {/* Active Image Viewer */}
            <div className="w-full flex-1 flex items-center justify-center p-2 min-h-[300px] max-h-[55vh]">
              <img
                src={pages[activePageIndex]?.dataUrl}
                alt={`Página ${activePageIndex + 1}`}
                className="max-w-full max-h-[50vh] object-contain rounded-xl shadow-2xl border border-gray-800"
              />
            </div>

            {/* Filter & Enhancement Toolbar */}
            <div className="w-full mt-4 space-y-3">
              <div className="flex items-center justify-between text-white border-t border-gray-800/80 pt-3">
                <span className="text-[10px] font-black uppercase text-gray-400 tracking-wider flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                  Filtros de Tratamento Digital:
                </span>
                <div className="flex gap-2">
                  <button
                    onClick={() => reprocessPage(selectedFilter, 90)}
                    className="px-2.5 py-1 bg-gray-800 hover:bg-gray-700 text-gray-200 rounded-xl text-[9px] font-bold uppercase flex items-center gap-1 transition"
                    title="Girar 90 Graus"
                  >
                    <RotateCw className="w-3 h-3" /> Rodar
                  </button>
                  <button
                    onClick={() => handleDeletePage(activePageIndex)}
                    className="px-2.5 py-1 bg-rose-900/40 hover:bg-rose-900/70 text-rose-300 rounded-xl text-[9px] font-bold uppercase flex items-center gap-1 transition"
                    title="Apagar Página"
                  >
                    <Trash2 className="w-3 h-3" /> Eliminar
                  </button>
                </div>
              </div>

              {/* Filter Pills */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <button
                  onClick={() => reprocessPage('magic_color', 0)}
                  className={`p-2 rounded-xl text-[10px] font-black uppercase tracking-wider transition border flex items-center justify-center gap-1.5 ${
                    selectedFilter === 'magic_color'
                      ? 'bg-indigo-600 text-white border-indigo-400 shadow-md'
                      : 'bg-gray-900 text-gray-300 border-gray-800 hover:bg-gray-800'
                  }`}
                >
                  <Sparkles className="w-3 h-3 text-amber-300" />
                  Realce Inteligente
                </button>

                <button
                  onClick={() => reprocessPage('document_bw', 0)}
                  className={`p-2 rounded-xl text-[10px] font-black uppercase tracking-wider transition border flex items-center justify-center gap-1.5 ${
                    selectedFilter === 'document_bw'
                      ? 'bg-indigo-600 text-white border-indigo-400 shadow-md'
                      : 'bg-gray-900 text-gray-300 border-gray-800 hover:bg-gray-800'
                  }`}
                >
                  <FileText className="w-3 h-3 text-cyan-300" />
                  P&B Nítido
                </button>

                <button
                  onClick={() => reprocessPage('grayscale', 0)}
                  className={`p-2 rounded-xl text-[10px] font-black uppercase tracking-wider transition border flex items-center justify-center gap-1.5 ${
                    selectedFilter === 'grayscale'
                      ? 'bg-indigo-600 text-white border-indigo-400 shadow-md'
                      : 'bg-gray-900 text-gray-300 border-gray-800 hover:bg-gray-800'
                  }`}
                >
                  Cinzentos
                </button>

                <button
                  onClick={() => reprocessPage('original', 0)}
                  className={`p-2 rounded-xl text-[10px] font-black uppercase tracking-wider transition border flex items-center justify-center gap-1.5 ${
                    selectedFilter === 'original'
                      ? 'bg-indigo-600 text-white border-indigo-400 shadow-md'
                      : 'bg-gray-900 text-gray-300 border-gray-800 hover:bg-gray-800'
                  }`}
                >
                  Original
                </button>
              </div>

              {/* Multi-Page Thumbnails Strip */}
              <div className="flex items-center gap-2 overflow-x-auto p-2 bg-gray-900/60 rounded-2xl border border-gray-800/80">
                {pages.map((p, idx) => (
                  <div
                    key={p.id}
                    onClick={() => setActivePageIndex(idx)}
                    className={`relative shrink-0 w-14 h-18 rounded-xl overflow-hidden cursor-pointer border-2 transition ${
                      activePageIndex === idx
                        ? 'border-indigo-500 ring-2 ring-indigo-500/30 scale-105'
                        : 'border-gray-800 opacity-60 hover:opacity-100'
                    }`}
                  >
                    <img src={p.dataUrl} alt={`Página ${idx + 1}`} className="w-full h-full object-cover" />
                    <span className="absolute bottom-0 inset-x-0 bg-black/80 text-white text-[8px] font-black text-center py-0.5">
                      Pág {idx + 1}
                    </span>
                  </div>
                ))}

                {/* Add Next Page Button */}
                <button
                  onClick={() => setViewMode('camera')}
                  className="shrink-0 w-14 h-18 rounded-xl border-2 border-dashed border-gray-700 hover:border-indigo-400 hover:bg-indigo-500/10 text-gray-400 hover:text-indigo-300 flex flex-col items-center justify-center gap-1 transition text-[9px] font-bold uppercase"
                  title="Digitalizar Outra Página"
                >
                  <Plus className="w-4 h-4" />
                  + Pág
                </button>
              </div>
            </div>
          </div>

          {/* Right Form & Metadata Panel */}
          <div className="lg:w-2/5 p-6 space-y-5 bg-white flex flex-col justify-between">
            <div className="space-y-4">
              <div className="border-b pb-3">
                <span className="text-[9px] font-black uppercase text-indigo-600 tracking-wider">
                  Etapa 2 • Indexação Escolar
                </span>
                <h3 className="text-base font-black text-gray-900 uppercase">
                  Identificação do Documento
                </h3>
                <p className="text-[10px] text-gray-400 font-bold">
                  Classifique e associe este arquivo ao aluno ou processo escolar
                </p>
              </div>

              {/* Document Category Selector */}
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase text-gray-400 tracking-wider">
                  Tipo / Categoria de Documento *
                </label>
                <select
                  value={category}
                  onChange={e => setCategory(e.target.value as SchoolDocumentCategory)}
                  className="w-full p-3 bg-gray-50 border border-gray-200 rounded-2xl text-xs font-bold text-gray-800 outline-none focus:border-indigo-500 transition"
                >
                  {DOCUMENT_CATEGORIES.map(cat => (
                    <option key={cat.key} value={cat.key}>
                      {cat.icon} {cat.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Title */}
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase text-gray-400 tracking-wider">
                  Título do Documento *
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  placeholder="Ex: B.I. - João Manuel (2026)"
                  className="w-full p-3 bg-gray-50 border border-gray-200 rounded-2xl text-xs font-bold text-gray-800 outline-none focus:border-indigo-500 transition"
                />
              </div>

              {/* Student Association (Optional/Configurable) */}
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase text-gray-400 tracking-wider">
                  Associar a Aluno (Opcional)
                </label>
                {studentsList.length > 0 ? (
                  <select
                    value={selectedStudentId}
                    onChange={e => {
                      const sId = e.target.value;
                      setSelectedStudentId(sId);
                      const std = studentsList.find(s => s.id === sId);
                      setSelectedStudentName(std?.name || '');
                    }}
                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-2xl text-xs font-bold text-gray-800 outline-none focus:border-indigo-500 transition"
                  >
                    <option value="">-- Documento Geral da Escola (Sem aluno) --</option>
                    {studentsList.map(std => (
                      <option key={std.id} value={std.id}>
                        {std.name} ({std.grade})
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    type="text"
                    value={selectedStudentName}
                    onChange={e => setSelectedStudentName(e.target.value)}
                    placeholder="Nome do aluno ou interveniente..."
                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-2xl text-xs font-bold text-gray-800 outline-none focus:border-indigo-500 transition"
                  />
                )}
              </div>

              {/* Notes */}
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase text-gray-400 tracking-wider">
                  Observações / Notas da Secretaria ou Aluno
                </label>
                <textarea
                  value={notes}
                  onChange={e => setNotes(e.target.value)}
                  placeholder="Ex: Documento entregue presencialmente ou digitalizado para renovação de matrícula."
                  rows={3}
                  className="w-full p-3 bg-gray-50 border border-gray-200 rounded-2xl text-xs font-medium text-gray-800 outline-none focus:border-indigo-500 transition resize-none"
                />
              </div>

              {/* Status Info Box */}
              <div className="p-3 bg-indigo-50 rounded-2xl border border-indigo-100 flex items-center justify-between text-[10px]">
                <div className="flex items-center gap-2 text-indigo-900 font-bold">
                  <ShieldCheck className="w-4 h-4 text-indigo-600" />
                  <span>{pages.length} Página(s) Capturada(s)</span>
                </div>
                <span className="text-gray-500 font-medium">
                  {navigator.onLine ? 'Nuvem + Offline Sync' : 'Armazenamento Offline ⚡'}
                </span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-2 pt-4 border-t border-gray-100">
              <button
                onClick={handleSaveDocument}
                disabled={isSaving}
                className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 active:scale-[0.99] text-white rounded-2xl text-xs font-black uppercase tracking-wider shadow-xl transition flex items-center justify-center gap-2"
              >
                {isSaving ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    A Arquivar Documento...
                  </>
                ) : (
                  <>
                    <Check className="w-4 h-4" />
                    Arquivar & Enviar Documento
                  </>
                )}
              </button>

              <div className="flex gap-2">
                <button
                  onClick={() => setViewMode('camera')}
                  className="flex-1 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl text-[10px] font-bold uppercase transition flex items-center justify-center gap-1.5"
                >
                  <Camera className="w-3.5 h-3.5" /> + Tirar Mais Fotos
                </button>
                <button
                  onClick={() => {
                    if (pages[activePageIndex]) {
                      handleDownloadPage(pages[activePageIndex].dataUrl, title || 'documento');
                    }
                  }}
                  className="px-3 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl text-[10px] font-bold uppercase transition flex items-center justify-center gap-1.5"
                  title="Baixar Foto Ativa"
                >
                  <Download className="w-3.5 h-3.5" /> Baixar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* 3. ARCHIVED SCHOOL DOCUMENTS VAULT & GALLERY             */}
      {/* ======================================================== */}
      {viewMode === 'gallery' && (
        <div className="flex-1 p-4 md:p-6 space-y-6 overflow-y-auto bg-gray-50">
          {/* Header & Filter Controls */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-4 rounded-2xl border border-gray-100 shadow-sm">
            <div>
              <h3 className="text-sm font-black text-gray-900 uppercase">
                Arquivo Digital de Documentos Escolares
              </h3>
              <p className="text-[10px] text-gray-400 font-bold">
                Total de {savedDocuments.length} documentos digitalizados na instituição
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
              <input
                type="text"
                value={searchDocQuery}
                onChange={e => setSearchDocQuery(e.target.value)}
                placeholder="Pesquisar por título, aluno..."
                className="p-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-bold text-gray-800 outline-none focus:border-indigo-500 w-full sm:w-56"
              />

              <select
                value={filterDocCategory}
                onChange={e => setFilterDocCategory(e.target.value)}
                className="p-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-bold text-gray-800 outline-none focus:border-indigo-500"
              >
                <option value="all">Todas Categorias</option>
                {DOCUMENT_CATEGORIES.map(c => (
                  <option key={c.key} value={c.key}>
                    {c.label}
                  </option>
                ))}
              </select>

              <button
                onClick={() => setViewMode('camera')}
                className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-black uppercase tracking-wider flex items-center gap-1.5 transition shadow-sm"
              >
                <Plus className="w-4 h-4" /> Novo Scan
              </button>
            </div>
          </div>

          {/* Documents Grid */}
          {filteredDocs.length === 0 ? (
            <div className="p-12 text-center bg-white rounded-3xl border border-gray-100 flex flex-col items-center gap-3">
              <div className="w-16 h-16 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <FileText className="w-8 h-8" />
              </div>
              <h4 className="text-sm font-black text-gray-800 uppercase">
                Nenhum documento encontrado
              </h4>
              <p className="text-xs text-gray-400 max-w-sm">
                Utilize a câmera para digitalizar o primeiro documento (B.I., atestados, recibos ou trabalhos).
              </p>
              <button
                onClick={() => setViewMode('camera')}
                className="mt-2 px-5 py-2.5 bg-indigo-600 text-white rounded-xl text-xs font-black uppercase transition"
              >
                Abrir Câmera do Scanner
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredDocs.map(doc => (
                <div
                  key={doc.id}
                  className="bg-white rounded-3xl border border-gray-100 p-5 shadow-sm hover:shadow-md transition flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    {/* Header Badge */}
                    <div className="flex items-start justify-between gap-2">
                      <span className="px-2.5 py-1 bg-indigo-50 text-indigo-700 rounded-full text-[9px] font-black uppercase">
                        {doc.categoryLabel.split('/')[0]}
                      </span>
                      <span className={`px-2 py-0.5 rounded-md text-[8px] font-black uppercase ${
                        doc.status === 'verified' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                      }`}>
                        {doc.status === 'verified' ? '✓ Validado' : 'Pendente'}
                      </span>
                    </div>

                    {/* Thumbnail Preview */}
                    {doc.pages?.[0]?.dataUrl && (
                      <div
                        onClick={() => setSelectedDocPreview(doc)}
                        className="w-full h-36 bg-gray-900 rounded-2xl overflow-hidden cursor-pointer relative group border border-gray-100 flex items-center justify-center"
                      >
                        <img
                          src={doc.pages[0].dataUrl}
                          alt={doc.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                        />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition flex items-center justify-center text-white text-xs font-bold gap-1">
                          <Eye className="w-4 h-4" /> Visualizar ({doc.pages.length} pág)
                        </div>
                        {doc.pages.length > 1 && (
                          <span className="absolute bottom-2 right-2 bg-black/75 text-white text-[9px] font-black px-2 py-0.5 rounded-md">
                            {doc.pages.length} Págs
                          </span>
                        )}
                      </div>
                    )}

                    <div>
                      <h4 className="font-black text-gray-900 text-xs line-clamp-1">{doc.title}</h4>
                      {doc.studentName && (
                        <p className="text-[10px] text-gray-600 font-bold mt-0.5">
                          Aluno: {doc.studentName}
                        </p>
                      )}
                      <p className="text-[9px] text-gray-400 font-medium mt-1">
                        Digitalizado em {new Date(doc.createdAt).toLocaleDateString('pt-AO')} • Por {doc.uploaderName}
                      </p>
                    </div>
                  </div>

                  {/* Actions Footer */}
                  <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                    <button
                      onClick={() => setSelectedDocPreview(doc)}
                      className="px-3 py-1.5 bg-gray-50 hover:bg-gray-100 text-gray-700 rounded-xl text-[9px] font-black uppercase transition flex items-center gap-1"
                    >
                      <Eye className="w-3 h-3" /> Ver
                    </button>
                    <div className="flex gap-1.5">
                      <button
                        onClick={() => handlePrintDocument(doc)}
                        className="p-1.5 bg-gray-50 hover:bg-gray-100 text-gray-600 rounded-xl transition"
                        title="Imprimir"
                      >
                        <Printer className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => {
                          if (doc.pages[0]) {
                            handleDownloadPage(doc.pages[0].dataUrl, doc.title);
                          }
                        }}
                        className="p-1.5 bg-gray-50 hover:bg-gray-100 text-gray-600 rounded-xl transition"
                        title="Descarregar"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ======================================================== */}
      {/* 4. FULLSCREEN DOCUMENT PREVIEW MODAL                     */}
      {/* ======================================================== */}
      {selectedDocPreview && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-white rounded-[2.5rem] max-w-3xl w-full max-h-[90vh] flex flex-col overflow-hidden shadow-2xl animate-in fade-in zoom-in duration-200">
            <div className="p-5 bg-gray-900 text-white flex items-center justify-between">
              <div>
                <span className="bg-indigo-500/20 text-indigo-300 text-[9px] font-black uppercase px-2 py-0.5 rounded-md">
                  {selectedDocPreview.categoryLabel}
                </span>
                <h3 className="text-sm font-black text-white mt-1">
                  {selectedDocPreview.title}
                </h3>
              </div>
              <button
                onClick={() => setSelectedDocPreview(null)}
                className="p-2 text-gray-400 hover:text-white rounded-xl"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto flex-1 space-y-6 bg-gray-50">
              <div className="space-y-4">
                {selectedDocPreview.pages.map((pg, idx) => (
                  <div key={pg.id} className="bg-white p-4 rounded-2xl border border-gray-200 shadow-sm text-center">
                    <p className="text-[10px] font-black uppercase text-gray-400 mb-2">
                      Página {idx + 1} de {selectedDocPreview.pages.length}
                    </p>
                    <img
                      src={pg.dataUrl}
                      alt={`Página ${idx + 1}`}
                      className="max-h-[60vh] mx-auto object-contain rounded-xl border border-gray-100 shadow-md"
                    />
                  </div>
                ))}
              </div>

              {selectedDocPreview.notes && (
                <div className="p-4 bg-white rounded-2xl border border-gray-200 text-xs text-gray-700">
                  <p className="text-[9px] font-black uppercase text-gray-400 mb-1">Notas:</p>
                  {selectedDocPreview.notes}
                </div>
              )}
            </div>

            <div className="p-4 bg-white border-t border-gray-100 flex items-center justify-between">
              <span className="text-[10px] text-gray-400 font-bold">
                Arquivado por {selectedDocPreview.uploaderName}
              </span>
              <div className="flex gap-2">
                <button
                  onClick={() => handlePrintDocument(selectedDocPreview)}
                  className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl text-xs font-bold uppercase transition flex items-center gap-1.5"
                >
                  <Printer className="w-4 h-4" /> Imprimir
                </button>
                <button
                  onClick={() => setSelectedDocPreview(null)}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-black uppercase transition"
                >
                  Concluído
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DocumentCameraScanner;
