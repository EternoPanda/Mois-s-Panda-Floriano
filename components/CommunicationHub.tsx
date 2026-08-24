import React, { useState, useEffect, useRef } from 'react';
import { 
  Send, Image as ImageIcon, FileText, Video, Mic, MapPin, Smile, Paperclip, 
  Search, Pin, Archive, Star, ThumbsUp, Heart, MessageSquare, Share2, Bookmark, 
  UserCheck, Bell, Plus, Filter, Globe, Building2, User as UserIcon, Users, Shield, 
  Calendar, Clock, Eye, Check, CheckCheck, MoreVertical, Edit3, Trash2, 
  AlertCircle, ChevronRight, Award, Trophy, Sparkles, CheckCircle2, X, Play,
  HelpCircle, BarChart2, Download, ExternalLink, MessageCircle
} from 'lucide-react';
import type { User, School, Teacher, Student } from '../types';
import { UserRole } from '../types';
import { 
  listenToConversations, saveConversationToFirestore, listenToMessages, 
  sendMessageToFirestore, updateMessageInFirestore, listenToPublications, 
  savePublicationToFirestore, listenToMuralPosts, saveMuralPostToFirestore, 
  listenToPartnerships, sendPartnershipRequestToFirestore, listenToNotifications, 
  createNotificationInFirestore 
} from '../utils/firebase';

interface CommunicationHubProps {
  currentUser: User;
  schools?: School[];
  teachers?: Teacher[];
  students?: Student[];
  onOpenDirectChat?: (targetId: string, targetName: string) => void;
}

export const CommunicationHub: React.FC<CommunicationHubProps> = ({
  currentUser,
  schools = [],
  teachers = [],
  students = [],
  onOpenDirectChat
}) => {
  // Active Main Module Tab: 'publication' | 'chat' | 'mural' | 'notifications'
  const [activeTab, setActiveTab] = useState<'publication' | 'chat' | 'mural' | 'notifications'>('chat');

  // Firestore & Real-time State
  const [conversations, setConversations] = useState<any[]>([]);
  const [activeConvId, setActiveConvId] = useState<string | null>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [publications, setPublications] = useState<any[]>([]);
  const [muralPosts, setMuralPosts] = useState<any[]>([]);
  const [partnerships, setPartnerships] = useState<any[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);

  // Search & Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [chatFilter, setChatFilter] = useState<'all' | 'ceo' | 'schools' | 'teachers' | 'guardians' | 'groups' | 'archived'>('all');
  const [pubFilter, setPubFilter] = useState<string>('todos');

  // New Publication Form State
  const [pubTitle, setPubTitle] = useState('');
  const [pubDesc, setPubDesc] = useState('');
  const [pubMediaUrl, setPubMediaUrl] = useState('');
  const [pubVideoUrl, setPubVideoUrl] = useState('');
  const [pubPdfUrl, setPubPdfUrl] = useState('');
  const [pubLinkUrl, setPubLinkUrl] = useState('');
  const [pubEventDate, setPubEventDate] = useState('');
  const [pubEventTime, setPubEventTime] = useState('');
  const [pubEventLocation, setPubEventLocation] = useState('');
  const [pubCategory, setPubCategory] = useState('Comunicado');
  const [pubTargetAudience, setPubTargetAudience] = useState('Toda a Escola');
  const [selectedSchoolsForPub, setSelectedSchoolsForPub] = useState<string[]>([]);
  const [pubStatus, setPubStatus] = useState<'published' | 'draft' | 'scheduled'>('published');

  // Chat Input State
  const [messageText, setMessageText] = useState('');
  const [attachmentType, setAttachmentType] = useState<'none' | 'image' | 'pdf' | 'doc' | 'excel' | 'ppt' | 'video' | 'audio' | 'location'>('none');
  const [attachmentUrl, setAttachmentUrl] = useState('');
  const [attachmentName, setAttachmentName] = useState('');
  const [replyingTo, setReplyingTo] = useState<any | null>(null);
  const [editingMessage, setEditingMessage] = useState<any | null>(null);
  const [isRecordingAudio, setIsRecordingAudio] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showAttachmentMenu, setShowAttachmentMenu] = useState(false);
  const [isTyping, setIsTyping] = useState(false);

  // New Chat Modal
  const [showNewChatModal, setShowNewChatModal] = useState(false);
  const [newChatType, setNewChatType] = useState<'direct' | 'group'>('direct');
  const [newChatTitle, setNewChatTitle] = useState('');
  const [selectedParticipants, setSelectedParticipants] = useState<string[]>([]);

  // Mural Post Modal & Partnership Modal
  const [showMuralModal, setShowMuralModal] = useState(false);
  const [muralTitle, setMuralTitle] = useState('');
  const [muralContent, setMuralContent] = useState('');
  const [muralCategory, setMuralCategory] = useState('Evento');
  const [muralMediaUrl, setMuralMediaUrl] = useState('');
  const [muralEventDate, setMuralEventDate] = useState('');
  const [muralEventLocation, setMuralEventLocation] = useState('');
  const [muralOrganizer, setMuralOrganizer] = useState('');

  // School Profile & Partnership Modal
  const [selectedSchoolProfile, setSelectedSchoolProfile] = useState<School | null>(null);
  const [showPartnerModal, setShowPartnerModal] = useState(false);
  const [partnerMessage, setPartnerMessage] = useState('');

  // Audio Recording Ref Timer
  const audioTimerRef = useRef<any>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Load Firestore collections on mount
  useEffect(() => {
    const unsubConv = listenToConversations((data) => {
      setConversations(data);
      if (data.length > 0) {
        setActiveConvId((prev) => prev || data[0].id);
      }
    });

    const unsubPubs = listenToPublications((data) => setPublications(data));
    const unsubMural = listenToMuralPosts((data) => setMuralPosts(data));
    const unsubPartners = listenToPartnerships((data) => setPartnerships(data));
    const unsubNotifs = listenToNotifications(currentUser?.id || 'demo', (data) => setNotifications(data));

    return () => {
      unsubConv();
      unsubPubs();
      unsubMural();
      unsubPartners();
      unsubNotifs();
    };
  }, [currentUser?.id]);

  // Load messages when active conversation changes
  useEffect(() => {
    if (!activeConvId) return;
    const unsubMsg = listenToMessages(activeConvId, (data) => {
      setMessages(data);
      setTimeout(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    });
    return () => unsubMsg();
  }, [activeConvId]);

  // Handle Audio Recording Timer
  useEffect(() => {
    if (isRecordingAudio) {
      audioTimerRef.current = setInterval(() => {
        setRecordingSeconds((prev) => prev + 1);
      }, 1000);
    } else {
      clearInterval(audioTimerRef.current);
      setRecordingSeconds(0);
    }
    return () => clearInterval(audioTimerRef.current);
  }, [isRecordingAudio]);

  // Handle sending message
  const handleSendMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!activeConvId || (!messageText.trim() && attachmentType === 'none' && !isRecordingAudio)) return;

    let finalMediaUrl = attachmentUrl;
    let finalMediaType = attachmentType;

    if (isRecordingAudio) {
      finalMediaType = 'audio';
      finalMediaUrl = `https://actions.google.com/sounds/v1/ambiences/rain_heavy.ogg`; // Realistic preview audio
      setIsRecordingAudio(false);
    }

    if (editingMessage) {
      await updateMessageInFirestore(activeConvId, editingMessage.id, {
        text: messageText,
        edited: true
      });
      setEditingMessage(null);
      setMessageText('');
      return;
    }

    const newMessagePayload = {
      senderId: currentUser.id,
      senderName: currentUser.name,
      senderRole: currentUser.role,
      text: messageText,
      mediaType: finalMediaType,
      mediaUrl: finalMediaUrl,
      fileName: attachmentName,
      replyTo: replyingTo ? { id: replyingTo.id, text: replyingTo.text, senderName: replyingTo.senderName } : null,
      reactions: {},
      status: 'sent',
      edited: false,
      deleted: false,
      timestamp: new Date().toISOString()
    };

    await sendMessageToFirestore(activeConvId, newMessagePayload);

    setMessageText('');
    setAttachmentType('none');
    setAttachmentUrl('');
    setAttachmentName('');
    setReplyingTo(null);
    setShowAttachmentMenu(false);
  };

  // Create new conversation
  const handleCreateConversation = async () => {
    if (newChatType === 'group' && !newChatTitle.trim()) return;
    if (selectedParticipants.length === 0) return;

    const participantList = [currentUser.id, ...selectedParticipants];
    const newConv = {
      type: newChatType,
      title: newChatType === 'group' ? newChatTitle : '',
      participants: participantList,
      lastMessage: 'Conversa iniciada',
      lastMessageTime: new Date().toISOString(),
      pinnedBy: [],
      archivedBy: [],
      createdAt: new Date().toISOString()
    };

    const createdId = await saveConversationToFirestore(newConv);
    if (createdId) {
      setActiveConvId(createdId);
      setShowNewChatModal(false);
      setNewChatTitle('');
      setSelectedParticipants([]);
    }
  };

  // Create new publication
  const handleCreatePublication = async (status: 'published' | 'draft' | 'scheduled') => {
    if (!pubTitle.trim() || !pubDesc.trim()) return;

    const newPub = {
      title: pubTitle,
      description: pubDesc,
      mediaType: pubMediaUrl ? 'image' : pubVideoUrl ? 'video' : pubPdfUrl ? 'pdf' : 'none',
      mediaUrl: pubMediaUrl,
      videoUrl: pubVideoUrl,
      pdfUrl: pubPdfUrl,
      linkUrl: pubLinkUrl,
      eventDate: pubEventDate,
      eventTime: pubEventTime,
      eventLocation: pubEventLocation,
      category: pubCategory,
      targetAudience: pubTargetAudience,
      targetSchoolIds: selectedSchoolsForPub,
      authorId: currentUser.id,
      authorName: currentUser.name,
      authorRole: currentUser.role,
      schoolId: currentUser.schoolId || 'global',
      status: status,
      createdAt: new Date().toISOString(),
      viewsCount: 1,
      likesCount: 0,
      likedBy: [],
      commentsCount: 0,
      interestedCount: 0,
      interestedUserIds: []
    };

    await savePublicationToFirestore(newPub);

    // Create Notification
    await createNotificationInFirestore({
      userId: 'all',
      title: `Nova Publicação: ${pubTitle}`,
      message: `${currentUser.name} publicou um novo comunicado (${pubCategory}).`,
      type: 'publication'
    });

    alert(status === 'published' ? 'Publicação efetuada com sucesso!' : 'Publicação guardada!');
    setPubTitle('');
    setPubDesc('');
    setPubMediaUrl('');
    setPubVideoUrl('');
    setPubPdfUrl('');
    setPubLinkUrl('');
    setPubEventDate('');
    setPubEventTime('');
    setPubEventLocation('');
  };

  // Create Mural Post
  const handleCreateMuralPost = async () => {
    if (!muralTitle.trim() || !muralContent.trim()) return;

    const newPost = {
      schoolId: currentUser.schoolId || currentUser.id,
      schoolName: currentUser.name,
      schoolLogo: currentUser.avatarUrl || 'https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=150',
      province: 'Luanda',
      municipality: 'Belas',
      title: muralTitle,
      content: muralContent,
      category: muralCategory,
      mediaUrl: muralMediaUrl,
      eventDate: muralEventDate,
      eventLocation: muralEventLocation,
      organizer: muralOrganizer || currentUser.name,
      likes: 0,
      likedBy: [],
      commentsCount: 0,
      interestedCount: 0,
      interestedBy: [],
      createdAt: new Date().toISOString()
    };

    await saveMuralPostToFirestore(newPost);
    setShowMuralModal(false);
    setMuralTitle('');
    setMuralContent('');
    setMuralMediaUrl('');
    setMuralEventDate('');
    setMuralEventLocation('');
  };

  // React to Mural Post / Publication (Like)
  const handleToggleLikeMural = async (post: any) => {
    const isLiked = post.likedBy?.includes(currentUser.id);
    const updatedLikedBy = isLiked 
      ? (post.likedBy || []).filter((id: string) => id !== currentUser.id)
      : [...(post.likedBy || []), currentUser.id];
    
    await saveMuralPostToFirestore({
      ...post,
      likes: updatedLikedBy.length,
      likedBy: updatedLikedBy
    });
  };

  // Demonstrate Interest in Mural Event ("Tenho Interesse")
  const handleDemonstrateInterest = async (post: any) => {
    const hasInterest = post.interestedBy?.includes(currentUser.id);
    const updatedInterested = hasInterest
      ? (post.interestedBy || []).filter((id: string) => id !== currentUser.id)
      : [...(post.interestedBy || []), currentUser.id];

    await saveMuralPostToFirestore({
      ...post,
      interestedCount: updatedInterested.length,
      interestedBy: updatedInterested
    });
  };

  // Send Partnership Request
  const handleSendPartnership = async () => {
    if (!selectedSchoolProfile || !partnerMessage.trim()) return;

    await sendPartnershipRequestToFirestore({
      fromSchoolId: currentUser.schoolId || currentUser.id,
      fromSchoolName: currentUser.name,
      toSchoolId: selectedSchoolProfile.id,
      toSchoolName: selectedSchoolProfile.name,
      message: partnerMessage,
      status: 'pending'
    });

    await createNotificationInFirestore({
      userId: selectedSchoolProfile.id,
      title: 'Nova Solicitação de Parceria',
      message: `${currentUser.name} enviou um convite de parceria institucional.`,
      type: 'partnership'
    });

    alert(`Solicitação de parceria enviada para ${selectedSchoolProfile.name}!`);
    setShowPartnerModal(false);
    setPartnerMessage('');
  };

  // Filtered Conversations
  const filteredConversations = conversations.filter((conv) => {
    const matchesSearch = conv.title?.toLowerCase().includes(searchQuery.toLowerCase()) || 
      conv.lastMessage?.toLowerCase().includes(searchQuery.toLowerCase());
    if (chatFilter === 'archived') return matchesSearch && conv.archivedBy?.includes(currentUser.id);
    if (conv.archivedBy?.includes(currentUser.id)) return false;
    if (chatFilter === 'groups') return matchesSearch && conv.type === 'group';
    return matchesSearch;
  });

  const activeConv = conversations.find((c) => c.id === activeConvId);

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col font-sans">
      {/* Top Banner Header */}
      <div className="bg-gradient-to-r from-emerald-950 via-slate-900 to-emerald-950 border-b border-emerald-800/40 p-4 md:p-6 shadow-xl">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <div className="p-3 bg-emerald-500/20 border border-emerald-500/40 rounded-xl text-emerald-400">
                <MessageSquare className="w-7 h-7" />
              </div>
              <div>
                <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-white flex items-center gap-2">
                  Central de Comunicação <span className="text-xs bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded-full border border-emerald-500/30">Teu Futuro</span>
                </h1>
                <p className="text-sm text-slate-400 mt-0.5">
                  Centro de comunicação seguro, instantâneo e institucional para Escolas, CEO, Professores, Alunos e Encarregados.
                </p>
              </div>
            </div>
          </div>

          {/* User Profile & Security Badge */}
          <div className="flex items-center gap-3 bg-slate-800/80 p-2.5 rounded-xl border border-slate-700/60 text-xs">
            <div className="w-10 h-10 rounded-full bg-emerald-600 flex items-center justify-center font-bold text-white shadow-md">
              {currentUser.name.substring(0, 2).toUpperCase()}
            </div>
            <div>
              <p className="font-semibold text-slate-200">{currentUser.name}</p>
              <p className="text-emerald-400 font-mono text-[11px] flex items-center gap-1">
                <Shield className="w-3 h-3" /> Perfil: {currentUser.role}
              </p>
            </div>
          </div>
        </div>

        {/* Navigation Tabs Bar */}
        <div className="max-w-7xl mx-auto mt-6 flex items-center gap-2 border-b border-slate-800 pb-0 overflow-x-auto scrollbar-none">
          <button
            onClick={() => setActiveTab('chat')}
            className={`flex items-center gap-2 px-5 py-3 font-semibold text-sm rounded-t-xl transition-all border-b-2 whitespace-nowrap ${
              activeTab === 'chat'
                ? 'bg-slate-800/90 text-emerald-400 border-emerald-500 shadow-md'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40 border-transparent'
            }`}
          >
            <MessageCircle className="w-4 h-4" />
            💬 Chat Privado
            {conversations.length > 0 && (
              <span className="ml-1 bg-emerald-500/20 text-emerald-300 text-xs px-2 py-0.5 rounded-full border border-emerald-500/30 font-mono">
                {conversations.length}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('publication')}
            className={`flex items-center gap-2 px-5 py-3 font-semibold text-sm rounded-t-xl transition-all border-b-2 whitespace-nowrap ${
              activeTab === 'publication'
                ? 'bg-slate-800/90 text-emerald-400 border-emerald-500 shadow-md'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40 border-transparent'
            }`}
          >
            <Send className="w-4 h-4" />
            📢 Nova Publicação
          </button>

          <button
            onClick={() => setActiveTab('mural')}
            className={`flex items-center gap-2 px-5 py-3 font-semibold text-sm rounded-t-xl transition-all border-b-2 whitespace-nowrap ${
              activeTab === 'mural'
                ? 'bg-slate-800/90 text-emerald-400 border-emerald-500 shadow-md'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40 border-transparent'
            }`}
          >
            <Building2 className="w-4 h-4" />
            🏫 Mural das Escolas
            {muralPosts.length > 0 && (
              <span className="ml-1 bg-blue-500/20 text-blue-300 text-xs px-2 py-0.5 rounded-full border border-blue-500/30 font-mono">
                {muralPosts.length}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('notifications')}
            className={`flex items-center gap-2 px-5 py-3 font-semibold text-sm rounded-t-xl transition-all border-b-2 whitespace-nowrap ${
              activeTab === 'notifications'
                ? 'bg-slate-800/90 text-emerald-400 border-emerald-500 shadow-md'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40 border-transparent'
            }`}
          >
            <Bell className="w-4 h-4" />
            🔔 Central de Notificações
            {notifications.filter(n => !n.read).length > 0 && (
              <span className="ml-1 bg-rose-500 text-white text-xs px-2 py-0.5 rounded-full font-bold">
                {notifications.filter(n => !n.read).length}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Main Content Body */}
      <div className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6">
        
        {/* ========================================= */}
        {/* 1. MODULE: NOVA PUBLICAÇÃO */}
        {/* ========================================= */}
        {activeTab === 'publication' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Create Publication Form */}
            <div className="lg:col-span-7 bg-slate-800/80 rounded-2xl p-6 border border-slate-700/80 shadow-2xl space-y-5">
              <div className="flex items-center justify-between pb-4 border-b border-slate-700">
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <Send className="w-5 h-5 text-emerald-400" />
                  Criar Comunicado ou Evento
                </h2>
                <span className="text-xs bg-slate-700 text-slate-300 px-3 py-1 rounded-full font-mono">
                  Autor: {currentUser.name}
                </span>
              </div>

              {/* Form Inputs */}
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Título da Publicação *</label>
                  <input
                    type="text"
                    value={pubTitle}
                    onChange={(e) => setPubTitle(e.target.value)}
                    placeholder="Ex: Feira de Ciências e Tecnologia 2026..."
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500 transition-all"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Descrição Detalhada *</label>
                  <textarea
                    rows={4}
                    value={pubDesc}
                    onChange={(e) => setPubDesc(e.target.value)}
                    placeholder="Escreva a descrição completa do comunicado ou evento..."
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500 transition-all"
                  />
                </div>

                {/* Media Links Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1 flex items-center gap-1">
                      <ImageIcon className="w-3.5 h-3.5 text-emerald-400" /> Link de Imagem
                    </label>
                    <input
                      type="text"
                      value={pubMediaUrl}
                      onChange={(e) => setPubMediaUrl(e.target.value)}
                      placeholder="https://exemplo.com/imagem.png"
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1 flex items-center gap-1">
                      <Video className="w-3.5 h-3.5 text-blue-400" /> Link de Vídeo (Opcional)
                    </label>
                    <input
                      type="text"
                      value={pubVideoUrl}
                      onChange={(e) => setPubVideoUrl(e.target.value)}
                      placeholder="https://youtube.com/watch?v=..."
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1 flex items-center gap-1">
                      <FileText className="w-3.5 h-3.5 text-amber-400" /> Anexo PDF / Doc (Opcional)
                    </label>
                    <input
                      type="text"
                      value={pubPdfUrl}
                      onChange={(e) => setPubPdfUrl(e.target.value)}
                      placeholder="https://exemplo.com/documento.pdf"
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1 flex items-center gap-1">
                      <ExternalLink className="w-3.5 h-3.5 text-purple-400" /> Link Externo (Opcional)
                    </label>
                    <input
                      type="text"
                      value={pubLinkUrl}
                      onChange={(e) => setPubLinkUrl(e.target.value)}
                      placeholder="https://site.com/inscricao"
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                {/* Event Schedule Info */}
                <div className="p-4 bg-slate-900/60 rounded-xl border border-slate-700/60 space-y-3">
                  <span className="text-xs font-bold text-emerald-400 flex items-center gap-1">
                    <Calendar className="w-4 h-4" /> Detalhes do Evento (Se aplicável)
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[11px] text-slate-400">Data do Evento</label>
                      <input
                        type="date"
                        value={pubEventDate}
                        onChange={(e) => setPubEventDate(e.target.value)}
                        className="w-full bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-400">Hora</label>
                      <input
                        type="time"
                        value={pubEventTime}
                        onChange={(e) => setPubEventTime(e.target.value)}
                        className="w-full bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-400">Local</label>
                      <input
                        type="text"
                        value={pubEventLocation}
                        onChange={(e) => setPubEventLocation(e.target.value)}
                        placeholder="Ex: Anfiteatro Principal"
                        className="w-full bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white"
                      />
                    </div>
                  </div>
                </div>

                {/* Category & Target Audience Selection */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Categoria</label>
                    <select
                      value={pubCategory}
                      onChange={(e) => setPubCategory(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                    >
                      <option value="Comunicado">Comunicado</option>
                      <option value="Evento">Evento</option>
                      <option value="Concurso">Concurso</option>
                      <option value="Feira">Feira</option>
                      <option value="Reunião">Reunião</option>
                      <option value="Atividade Cultural">Atividade Cultural</option>
                      <option value="Atividade Desportiva">Atividade Desportiva</option>
                      <option value="Aviso">Aviso</option>
                      <option value="Outro">Outro</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Público-alvo</label>
                    <select
                      value={pubTargetAudience}
                      onChange={(e) => setPubTargetAudience(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                    >
                      <option value="Apenas Alunos">○ Apenas Alunos</option>
                      <option value="Apenas Encarregados">○ Apenas Encarregados</option>
                      <option value="Apenas Professores">○ Apenas Professores</option>
                      <option value="Apenas Funcionários">○ Apenas Funcionários</option>
                      <option value="Toda a Escola">○ Toda a Escola</option>
                      {currentUser.role === UserRole.CEO && (
                        <>
                          <option value="Todas as Escolas">🌐 Todas as Escolas (Apenas CEO)</option>
                          <option value="Escolas Selecionadas">🏫 Escolas Selecionadas (Apenas CEO)</option>
                        </>
                      )}
                    </select>
                  </div>
                </div>

                {/* CEO Multi-School Selector if Escolas Selecionadas */}
                {currentUser.role === UserRole.CEO && pubTargetAudience === 'Escolas Selecionadas' && (
                  <div className="p-3 bg-slate-900 rounded-xl border border-slate-700 space-y-2">
                    <p className="text-xs font-semibold text-emerald-400">Selecionar Escolas Destinatárias:</p>
                    <div className="max-h-32 overflow-y-auto space-y-1">
                      {schools.map((s) => (
                        <label key={s.id} className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer hover:text-white">
                          <input
                            type="checkbox"
                            checked={selectedSchoolsForPub.includes(s.id)}
                            onChange={(e) => {
                              if (e.target.checked) setSelectedSchoolsForPub([...selectedSchoolsForPub, s.id]);
                              else setSelectedSchoolsForPub(selectedSchoolsForPub.filter((id) => id !== s.id));
                            }}
                            className="rounded text-emerald-500 focus:ring-emerald-500"
                          />
                          {s.name} ({s.province || 'Luanda'})
                        </label>
                      ))}
                    </div>
                  </div>
                )}

                {/* Submit Action Buttons */}
                <div className="pt-3 flex flex-wrap items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => handleCreatePublication('draft')}
                    className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-slate-200 text-xs font-semibold rounded-xl transition-all"
                  >
                    Guardar como Rascunho
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCreatePublication('published')}
                    className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-emerald-900/50 flex items-center gap-2 transition-all"
                  >
                    <Send className="w-4 h-4" /> Publicar Agora
                  </button>
                </div>
              </div>
            </div>

            {/* List of Existing Publications / Feed */}
            <div className="lg:col-span-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <Eye className="w-5 h-5 text-emerald-400" /> Publicações Recentes
                </h3>
                <span className="text-xs text-slate-400">{publications.length} registos</span>
              </div>

              <div className="space-y-4 max-h-[700px] overflow-y-auto pr-1">
                {publications.length === 0 ? (
                  <div className="p-8 text-center bg-slate-800/40 rounded-2xl border border-slate-700/50">
                    <Send className="w-10 h-10 text-slate-600 mx-auto mb-2" />
                    <p className="text-sm text-slate-400">Nenhuma publicação efetuada ainda.</p>
                  </div>
                ) : (
                  publications.map((pub) => (
                    <div key={pub.id} className="bg-slate-800/90 rounded-2xl p-5 border border-slate-700 shadow-xl space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="text-[10px] uppercase font-bold bg-emerald-500/20 text-emerald-300 px-2.5 py-0.5 rounded-full border border-emerald-500/30">
                            {pub.category}
                          </span>
                          <h4 className="text-base font-bold text-white mt-1.5">{pub.title}</h4>
                        </div>
                        <span className="text-[11px] text-slate-400 font-mono">
                          {new Date(pub.createdAt).toLocaleDateString('pt-PT')}
                        </span>
                      </div>

                      <p className="text-xs text-slate-300 line-clamp-3">{pub.description}</p>

                      {pub.mediaUrl && (
                        <img src={pub.mediaUrl} alt={pub.title} className="w-full h-40 object-cover rounded-xl border border-slate-700" />
                      )}

                      {pub.eventDate && (
                        <div className="p-2.5 bg-slate-900/80 rounded-xl border border-slate-700/80 flex items-center gap-3 text-xs text-slate-300">
                          <Calendar className="w-4 h-4 text-emerald-400" />
                          <span>{pub.eventDate} às {pub.eventTime || '09:00'} - 📍 {pub.eventLocation || 'Instalações da Escola'}</span>
                        </div>
                      )}

                      <div className="pt-2 border-t border-slate-700/60 flex items-center justify-between text-xs text-slate-400">
                        <span>🎯 Público: <strong className="text-slate-200">{pub.targetAudience}</strong></span>
                        <div className="flex items-center gap-3">
                          <span className="flex items-center gap-1"><Eye className="w-3.5 h-3.5 text-slate-400" /> {pub.viewsCount || 1}</span>
                          <span className="flex items-center gap-1"><ThumbsUp className="w-3.5 h-3.5 text-emerald-400" /> {pub.likesCount || 0}</span>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* ========================================= */}
        {/* 2. MODULE: CHAT PRIVADO */}
        {/* ========================================= */}
        {activeTab === 'chat' && (
          <div className="bg-slate-800/90 rounded-2xl border border-slate-700/80 shadow-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[720px]">
            
            {/* Sidebar Conversation List */}
            <div className="lg:col-span-4 border-r border-slate-700/80 flex flex-col bg-slate-900/60">
              {/* Sidebar Header & Search */}
              <div className="p-4 border-b border-slate-700/80 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-white text-base flex items-center gap-2">
                    <MessageCircle className="w-5 h-5 text-emerald-400" /> Conversas
                  </h3>
                  <button
                    onClick={() => setShowNewChatModal(true)}
                    className="p-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl shadow-lg transition-all flex items-center gap-1 text-xs font-bold"
                  >
                    <Plus className="w-4 h-4" /> Nova
                  </button>
                </div>

                {/* Search Bar */}
                <div className="relative">
                  <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Pesquisar conversas ou mensagens..."
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl pl-9 pr-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                {/* Filter Pills */}
                <div className="flex items-center gap-1 overflow-x-auto pb-1 scrollbar-none text-xs">
                  <button
                    onClick={() => setChatFilter('all')}
                    className={`px-3 py-1 rounded-full whitespace-nowrap transition-all ${
                      chatFilter === 'all' ? 'bg-emerald-500/20 text-emerald-400 font-bold border border-emerald-500/30' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    Todas
                  </button>
                  <button
                    onClick={() => setChatFilter('groups')}
                    className={`px-3 py-1 rounded-full whitespace-nowrap transition-all ${
                      chatFilter === 'groups' ? 'bg-emerald-500/20 text-emerald-400 font-bold border border-emerald-500/30' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    Grupos
                  </button>
                  <button
                    onClick={() => setChatFilter('archived')}
                    className={`px-3 py-1 rounded-full whitespace-nowrap transition-all ${
                      chatFilter === 'archived' ? 'bg-emerald-500/20 text-emerald-400 font-bold border border-emerald-500/30' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    Arquivadas
                  </button>
                </div>
              </div>

              {/* Conversations Stream */}
              <div className="flex-1 overflow-y-auto divide-y divide-slate-800/60">
                {filteredConversations.length === 0 ? (
                  <div className="p-8 text-center text-slate-400 space-y-2">
                    <MessageSquare className="w-10 h-10 text-slate-600 mx-auto" />
                    <p className="text-xs">Nenhuma conversa encontrada.</p>
                    <button
                      onClick={() => setShowNewChatModal(true)}
                      className="mt-2 text-xs text-emerald-400 hover:underline font-semibold"
                    >
                      Iniciar nova conversa
                    </button>
                  </div>
                ) : (
                  filteredConversations.map((conv) => {
                    const isActive = conv.id === activeConvId;
                    return (
                      <div
                        key={conv.id}
                        onClick={() => setActiveConvId(conv.id)}
                        className={`p-3.5 flex items-center gap-3 cursor-pointer transition-all hover:bg-slate-800/60 ${
                          isActive ? 'bg-slate-800 border-l-4 border-emerald-500' : ''
                        }`}
                      >
                        <div className="relative">
                          <div className="w-11 h-11 rounded-full bg-emerald-700/40 border border-emerald-500/30 flex items-center justify-center font-bold text-emerald-300">
                            {conv.type === 'group' ? <Users className="w-5 h-5" /> : (conv.title?.[0] || 'C').toUpperCase()}
                          </div>
                          <span className="w-3 h-3 bg-emerald-500 border-2 border-slate-900 rounded-full absolute bottom-0 right-0"></span>
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between mb-0.5">
                            <h4 className="text-sm font-semibold text-white truncate">
                              {conv.title || (conv.type === 'group' ? 'Grupo Institucional' : 'Conversa Directa')}
                            </h4>
                            <span className="text-[10px] text-slate-400">
                              {conv.lastMessageTime ? new Date(conv.lastMessageTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                            </span>
                          </div>
                          <p className="text-xs text-slate-400 truncate">{conv.lastMessage || 'Sem mensagens'}</p>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Active Conversation Chat Window */}
            <div className="lg:col-span-8 flex flex-col bg-slate-900/90 relative">
              {activeConv ? (
                <>
                  {/* Chat Window Header */}
                  <div className="p-4 bg-slate-800/90 border-b border-slate-700/80 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-emerald-600/30 border border-emerald-500/40 flex items-center justify-center font-bold text-emerald-300">
                        {activeConv.type === 'group' ? <Users className="w-5 h-5" /> : <User className="w-5 h-5" />}
                      </div>
                      <div>
                        <h3 className="font-bold text-white text-sm">
                          {activeConv.title || 'Conversa Directa'}
                        </h3>
                        <p className="text-[11px] text-emerald-400 flex items-center gap-1">
                          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                          Online • Canal seguro encriptado
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 text-slate-400">
                      <button className="p-2 hover:bg-slate-700/60 rounded-xl text-slate-300 transition-all" title="Fixar Conversa">
                        <Pin className="w-4 h-4" />
                      </button>

                      <button className="p-2 hover:bg-slate-700/60 rounded-xl text-slate-300 transition-all" title="Arquivar Conversa">
                        <Archive className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Messages Stream */}
                  <div className="flex-1 p-4 overflow-y-auto space-y-4 max-h-[500px]">
                    {messages.length === 0 ? (
                      <div className="py-16 text-center text-slate-500 space-y-2">
                        <MessageSquare className="w-12 h-12 text-slate-700 mx-auto" />
                        <p className="text-xs">Nenhuma mensagem trocada ainda. Escreva a primeira mensagem abaixo!</p>
                      </div>
                    ) : (
                      messages.map((msg) => {
                        const isMe = msg.senderId === currentUser.id;
                        return (
                          <div key={msg.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                            <div className="flex items-center gap-1.5 text-[10px] text-slate-400 mb-1 px-1">
                              <span className="font-semibold text-slate-300">{msg.senderName}</span>
                              <span className="bg-slate-800 text-slate-400 px-1.5 py-0.5 rounded text-[9px]">
                                {msg.senderRole}
                              </span>
                              <span>•</span>
                              <span>{new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                            </div>

                            <div
                              className={`max-w-md rounded-2xl p-3.5 shadow-lg space-y-2 relative group ${
                                isMe
                                  ? 'bg-emerald-700 text-white rounded-tr-none'
                                  : 'bg-slate-800 text-slate-100 rounded-tl-none border border-slate-700'
                              }`}
                            >
                              {/* Reply Preview */}
                              {msg.replyTo && (
                                <div className="p-2 bg-black/20 rounded-lg text-xs border-l-2 border-amber-400 mb-2">
                                  <p className="font-bold text-amber-300 text-[10px]">{msg.replyTo.senderName}</p>
                                  <p className="truncate text-[11px] opacity-90">{msg.replyTo.text}</p>
                                </div>
                              )}

                              {/* Text Message */}
                              {msg.text && <p className="text-xs leading-relaxed whitespace-pre-wrap">{msg.text}</p>}

                              {/* Media Attachments */}
                              {msg.mediaType === 'image' && msg.mediaUrl && (
                                <img src={msg.mediaUrl} alt="Anexo" className="rounded-xl max-h-56 object-cover border border-black/20" />
                              )}

                              {msg.mediaType === 'audio' && (
                                <div className="flex items-center gap-3 p-2 bg-black/30 rounded-xl">
                                  <button className="p-2 bg-emerald-500 rounded-full text-white">
                                    <Play className="w-4 h-4" />
                                  </button>
                                  <div className="flex-1">
                                    <p className="text-[10px] font-mono text-emerald-300">Mensagem de Áudio</p>
                                    <div className="w-full bg-slate-700 h-1 rounded-full mt-1">
                                      <div className="bg-emerald-400 h-1 rounded-full w-2/3"></div>
                                    </div>
                                  </div>
                                </div>
                              )}

                              {msg.mediaType === 'pdf' && (
                                <div className="flex items-center gap-3 p-2.5 bg-black/20 rounded-xl">
                                  <FileText className="w-6 h-6 text-amber-400" />
                                  <div className="flex-1 min-w-0">
                                    <p className="text-xs font-semibold truncate">{msg.fileName || 'Documento.pdf'}</p>
                                    <span className="text-[10px] opacity-75">Ficheiro PDF</span>
                                  </div>
                                </div>
                              )}

                              {/* Status Indicators */}
                              <div className="flex items-center justify-end gap-1 text-[10px] opacity-75 pt-1">
                                {msg.edited && <span className="italic mr-1">(editado)</span>}
                                {isMe && <CheckCheck className="w-3.5 h-3.5 text-emerald-300" />}
                              </div>

                              {/* Hover Quick Action Toolbar */}
                              <div className="absolute right-2 -top-3 hidden group-hover:flex items-center gap-1 bg-slate-900 border border-slate-700 rounded-lg p-1 shadow-xl text-xs z-10">
                                <button
                                  onClick={() => setReplyingTo(msg)}
                                  className="p-1 hover:bg-slate-800 rounded text-slate-300"
                                  title="Responder"
                                >
                                  ↩
                                </button>
                                {isMe && (
                                  <button
                                    onClick={() => {
                                      setEditingMessage(msg);
                                      setMessageText(msg.text);
                                    }}
                                    className="p-1 hover:bg-slate-800 rounded text-slate-300"
                                    title="Editar"
                                  >
                                    <Edit3 className="w-3 h-3" />
                                  </button>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })
                    )}
                    <div ref={messagesEndRef} />
                  </div>

                  {/* Replying Banner */}
                  {replyingTo && (
                    <div className="px-4 py-2 bg-slate-800/90 border-t border-slate-700 flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <span className="text-emerald-400 font-bold">A responder a {replyingTo.senderName}:</span>
                        <span className="text-slate-300 truncate max-w-md">{replyingTo.text}</span>
                      </div>
                      <button onClick={() => setReplyingTo(null)} className="text-slate-400 hover:text-white">
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  )}

                  {/* Attachment Preview Banner */}
                  {attachmentType !== 'none' && (
                    <div className="px-4 py-2 bg-slate-800/90 border-t border-slate-700 flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <span className="text-amber-400 font-bold">Anexo ({attachmentType}):</span>
                        <span className="text-slate-300 truncate max-w-xs">{attachmentName || attachmentUrl}</span>
                      </div>
                      <button onClick={() => setAttachmentType('none')} className="text-slate-400 hover:text-white">
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  )}

                  {/* Chat Input Toolbar */}
                  <form onSubmit={handleSendMessage} className="p-3 bg-slate-800/90 border-t border-slate-700 flex items-center gap-2">
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => setShowAttachmentMenu(!showAttachmentMenu)}
                        className="p-2.5 bg-slate-700 hover:bg-slate-600 rounded-xl text-slate-200 transition-all"
                      >
                        <Paperclip className="w-4 h-4" />
                      </button>

                      {/* Attachment Menu Popup */}
                      {showAttachmentMenu && (
                        <div className="absolute bottom-12 left-0 w-48 bg-slate-900 border border-slate-700 rounded-2xl p-2 shadow-2xl space-y-1 z-30 text-xs">
                          <button
                            type="button"
                            onClick={() => {
                              const url = prompt('Cole o URL da imagem:');
                              if (url) {
                                setAttachmentType('image');
                                setAttachmentUrl(url);
                                setAttachmentName('Imagem.jpg');
                              }
                              setShowAttachmentMenu(false);
                            }}
                            className="w-full flex items-center gap-2 p-2 hover:bg-slate-800 rounded-xl text-slate-200"
                          >
                            <ImageIcon className="w-4 h-4 text-emerald-400" /> Imagem
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const url = prompt('Cole o URL do PDF:');
                              if (url) {
                                setAttachmentType('pdf');
                                setAttachmentUrl(url);
                                setAttachmentName('Documento.pdf');
                              }
                              setShowAttachmentMenu(false);
                            }}
                            className="w-full flex items-center gap-2 p-2 hover:bg-slate-800 rounded-xl text-slate-200"
                          >
                            <FileText className="w-4 h-4 text-amber-400" /> Ficheiro PDF / Word
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setAttachmentType('location');
                              setAttachmentUrl('https://maps.google.com/?q=-8.8383,13.2344');
                              setAttachmentName('Luanda, Angola');
                              setShowAttachmentMenu(false);
                            }}
                            className="w-full flex items-center gap-2 p-2 hover:bg-slate-800 rounded-xl text-slate-200"
                          >
                            <MapPin className="w-4 h-4 text-rose-400" /> Localização
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Audio Record Button */}
                    <button
                      type="button"
                      onClick={() => setIsRecordingAudio(!isRecordingAudio)}
                      className={`p-2.5 rounded-xl transition-all ${
                        isRecordingAudio ? 'bg-rose-600 text-white animate-pulse' : 'bg-slate-700 hover:bg-slate-600 text-slate-200'
                      }`}
                      title="Gravar Mensagem de Áudio"
                    >
                      <Mic className="w-4 h-4" />
                    </button>

                    {isRecordingAudio ? (
                      <div className="flex-1 bg-slate-900 border border-rose-500/50 rounded-xl px-4 py-2 text-xs text-rose-400 font-mono flex items-center justify-between">
                        <span className="flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping"></span>
                          A gravar áudio... ({recordingSeconds}s)
                        </span>
                        <button type="button" onClick={() => setIsRecordingAudio(false)} className="text-slate-400 hover:text-white">
                          Cancelar
                        </button>
                      </div>
                    ) : (
                      <input
                        type="text"
                        value={messageText}
                        onChange={(e) => setMessageText(e.target.value)}
                        placeholder="Escreva uma mensagem..."
                        className="flex-1 bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                      />
                    )}

                    <button
                      type="submit"
                      className="p-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl shadow-lg transition-all flex items-center justify-center"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  </form>
                </>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-slate-500 space-y-3">
                  <MessageSquare className="w-16 h-16 text-slate-700" />
                  <p className="text-sm">Selecione uma conversa ao lado para visualizar o histórico de mensagens.</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ========================================= */}
        {/* 3. MODULE: MURAL DAS ESCOLAS */}
        {/* ========================================= */}
        {activeTab === 'mural' && (
          <div className="space-y-6">
            {/* Mural Header Banner */}
            <div className="bg-gradient-to-r from-blue-950 via-slate-900 to-indigo-950 rounded-2xl p-6 border border-blue-800/40 shadow-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                  <Building2 className="w-6 h-6 text-blue-400" />
                  Mural das Escolas (Rede Social Institucional)
                </h2>
                <p className="text-xs text-slate-300 mt-1">
                  Espaço exclusivo para partilha de projetos, feiras científicas, concursos escolares e parcerias entre instituições.
                </p>
              </div>

              <button
                onClick={() => setShowMuralModal(true)}
                className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-blue-900/50 flex items-center gap-2 transition-all whitespace-nowrap"
              >
                <Plus className="w-4 h-4" /> Nova Publicação no Mural
              </button>
            </div>

            {/* Mural Stream Cards */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-8 space-y-6">
                {muralPosts.length === 0 ? (
                  <div className="p-12 text-center bg-slate-800/40 rounded-2xl border border-slate-700/60">
                    <Building2 className="w-12 h-12 text-slate-600 mx-auto mb-2" />
                    <p className="text-sm text-slate-400">Nenhuma publicação no Mural das Escolas ainda.</p>
                  </div>
                ) : (
                  muralPosts.map((post) => {
                    const isLiked = post.likedBy?.includes(currentUser.id);
                    const isInterested = post.interestedBy?.includes(currentUser.id);
                    return (
                      <div key={post.id} className="bg-slate-800/90 rounded-2xl p-6 border border-slate-700/80 shadow-2xl space-y-4">
                        {/* School Author Header */}
                        <div className="flex items-center justify-between pb-3 border-b border-slate-700/60">
                          <div className="flex items-center gap-3">
                            <img src={post.schoolLogo} alt={post.schoolName} className="w-11 h-11 rounded-full object-cover border-2 border-blue-500/40" />
                            <div>
                              <h4 className="font-bold text-white text-sm">{post.schoolName}</h4>
                              <p className="text-[11px] text-slate-400">📍 {post.province}, {post.municipality} • {new Date(post.createdAt).toLocaleDateString('pt-PT')}</p>
                            </div>
                          </div>

                          <span className="text-[10px] uppercase font-bold bg-blue-500/20 text-blue-300 px-3 py-1 rounded-full border border-blue-500/30">
                            {post.category}
                          </span>
                        </div>

                        {/* Post Title & Content */}
                        <div>
                          <h3 className="text-lg font-bold text-white mb-2">{post.title}</h3>
                          <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-wrap">{post.content}</p>
                        </div>

                        {post.mediaUrl && (
                          <img src={post.mediaUrl} alt={post.title} className="w-full h-64 object-cover rounded-xl border border-slate-700" />
                        )}

                        {/* Event Details Badge */}
                        {post.eventDate && (
                          <div className="p-3 bg-slate-900/80 rounded-xl border border-slate-700 flex flex-wrap items-center justify-between gap-3 text-xs">
                            <div className="flex items-center gap-2 text-slate-200">
                              <Calendar className="w-4 h-4 text-blue-400" />
                              <span>Data: <strong>{post.eventDate}</strong></span>
                              <span>• 📍 {post.eventLocation}</span>
                            </div>

                            <button
                              onClick={() => handleDemonstrateInterest(post)}
                              className={`px-4 py-1.5 rounded-xl font-bold text-xs transition-all flex items-center gap-1.5 ${
                                isInterested ? 'bg-amber-500 text-slate-950' : 'bg-blue-600 hover:bg-blue-500 text-white'
                              }`}
                            >
                              <Star className="w-3.5 h-3.5" />
                              {isInterested ? 'Tenho Interesse ✓' : 'Tenho Interesse'} ({post.interestedCount || 0})
                            </button>
                          </div>
                        )}

                        {/* Action Buttons Row */}
                        <div className="pt-3 border-t border-slate-700/60 flex flex-wrap items-center justify-between gap-3 text-xs">
                          <div className="flex items-center gap-4">
                            <button
                              onClick={() => handleToggleLikeMural(post)}
                              className={`flex items-center gap-1.5 font-semibold transition-all ${
                                isLiked ? 'text-emerald-400' : 'text-slate-400 hover:text-white'
                              }`}
                            >
                              <ThumbsUp className="w-4 h-4" /> {post.likes || 0}
                            </button>

                            <span className="flex items-center gap-1.5 text-slate-400">
                              <MessageSquare className="w-4 h-4" /> {post.commentsCount || 0} comentários
                            </span>
                          </div>

                          <button
                            onClick={() => {
                              setSelectedSchoolProfile(schools.find(s => s.id === post.schoolId) || {
                                id: post.schoolId,
                                name: post.schoolName,
                                email: 'contacto@escola.ao',
                                whatsapp: '+244 923 000 000',
                                status: 'active',
                                plan: 'Profissional',
                                createdAt: new Date().toISOString(),
                                province: post.province,
                                municipality: post.municipality
                              });
                              setShowPartnerModal(true);
                            }}
                            className="px-3.5 py-1.5 bg-slate-700 hover:bg-slate-600 text-slate-200 rounded-xl font-semibold flex items-center gap-1.5 transition-all"
                          >
                            <Users className="w-3.5 h-3.5 text-emerald-400" /> Solicitar Parceria
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Networking Sidebar */}
              <div className="lg:col-span-4 space-y-4">
                <div className="bg-slate-800/90 rounded-2xl p-5 border border-slate-700/80 shadow-2xl space-y-4">
                  <h3 className="font-bold text-white text-base flex items-center gap-2">
                    <Globe className="w-5 h-5 text-emerald-400" /> Escolas Registadas
                  </h3>

                  <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
                    {schools.length === 0 ? (
                      <p className="text-xs text-slate-400">Nenhuma outra escola registada no momento.</p>
                    ) : (
                      schools.map((s) => (
                        <div key={s.id} className="p-3 bg-slate-900/60 rounded-xl border border-slate-700/60 space-y-2">
                          <div className="flex items-center justify-between">
                            <h4 className="font-semibold text-white text-xs">{s.name}</h4>
                            <span className="text-[10px] bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded font-mono">
                              {s.province || 'Luanda'}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-400 truncate">Plano: {s.plan}</p>

                          <div className="flex items-center justify-end gap-2 pt-1">
                            <button
                              onClick={() => {
                                setSelectedSchoolProfile(s);
                                setShowPartnerModal(true);
                              }}
                              className="px-2.5 py-1 bg-emerald-600/80 hover:bg-emerald-500 text-white text-[10px] font-bold rounded-lg transition-all"
                            >
                              Solicitar Parceria
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================= */}
        {/* 4. MODULE: CENTRAL DE NOTIFICAÇÕES */}
        {/* ========================================= */}
        {activeTab === 'notifications' && (
          <div className="bg-slate-800/90 rounded-2xl p-6 border border-slate-700/80 shadow-2xl space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-700">
              <div>
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <Bell className="w-5 h-5 text-emerald-400" />
                  Central de Notificações
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Receba avisos instantâneos de novas mensagens, eventos, publicações, notas e pagamentos.
                </p>
              </div>

              <span className="text-xs bg-slate-700 text-slate-300 px-3 py-1 rounded-full font-mono">
                {notifications.length} notificações
              </span>
            </div>

            <div className="space-y-3">
              {notifications.length === 0 ? (
                <div className="p-12 text-center text-slate-500">
                  <Bell className="w-12 h-12 text-slate-700 mx-auto mb-2" />
                  <p className="text-xs">Sem notificações no momento.</p>
                </div>
              ) : (
                notifications.map((notif) => (
                  <div
                    key={notif.id}
                    className={`p-4 rounded-xl border transition-all flex items-start gap-4 ${
                      notif.read ? 'bg-slate-900/40 border-slate-800 text-slate-400' : 'bg-slate-800 border-emerald-500/40 text-slate-100 shadow-lg'
                    }`}
                  >
                    <div className="p-2.5 bg-emerald-500/20 text-emerald-400 rounded-xl">
                      <Bell className="w-5 h-5" />
                    </div>

                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <h4 className="font-bold text-sm text-white">{notif.title}</h4>
                        <span className="text-[10px] text-slate-400 font-mono">
                          {new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <p className="text-xs text-slate-300">{notif.message}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

      </div>

      {/* ========================================= */}
      {/* MODAL: NOVA CONVERSA */}
      {/* ========================================= */}
      {showNewChatModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-slate-800 border border-slate-700 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-700">
              <h3 className="font-bold text-white text-base">Iniciar Nova Conversa</h3>
              <button onClick={() => setShowNewChatModal(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Tipo de Conversa</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setNewChatType('direct')}
                    className={`p-2.5 rounded-xl text-xs font-bold transition-all ${
                      newChatType === 'direct' ? 'bg-emerald-600 text-white' : 'bg-slate-900 text-slate-400'
                    }`}
                  >
                    Directa (1 para 1)
                  </button>
                  <button
                    type="button"
                    onClick={() => setNewChatType('group')}
                    className={`p-2.5 rounded-xl text-xs font-bold transition-all ${
                      newChatType === 'group' ? 'bg-emerald-600 text-white' : 'bg-slate-900 text-slate-400'
                    }`}
                  >
                    Grupo Interno
                  </button>
                </div>
              </div>

              {newChatType === 'group' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Nome do Grupo *</label>
                  <input
                    type="text"
                    value={newChatTitle}
                    onChange={(e) => setNewChatTitle(e.target.value)}
                    placeholder="Ex: Departamento Pedagógico"
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Selecionar Destinatário / Membros</label>
                <div className="max-h-48 overflow-y-auto space-y-1 bg-slate-900 rounded-xl p-2 border border-slate-700">
                  {/* CEO option */}
                  <label className="flex items-center gap-2 text-xs text-slate-200 p-1.5 hover:bg-slate-800 rounded-lg cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selectedParticipants.includes('ceo')}
                      onChange={(e) => {
                        if (e.target.checked) setSelectedParticipants([...selectedParticipants, 'ceo']);
                        else setSelectedParticipants(selectedParticipants.filter(id => id !== 'ceo'));
                      }}
                    />
                    👑 CEO - Direção Geral Teu Futuro
                  </label>

                  {/* Schools list */}
                  {schools.map(s => (
                    <label key={s.id} className="flex items-center gap-2 text-xs text-slate-200 p-1.5 hover:bg-slate-800 rounded-lg cursor-pointer">
                      <input
                        type="checkbox"
                        checked={selectedParticipants.includes(s.id)}
                        onChange={(e) => {
                          if (e.target.checked) setSelectedParticipants([...selectedParticipants, s.id]);
                          else setSelectedParticipants(selectedParticipants.filter(id => id !== s.id));
                        }}
                      />
                      🏫 {s.name} ({s.province || 'Luanda'})
                    </label>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-2 flex justify-end gap-2">
              <button onClick={() => setShowNewChatModal(false)} className="px-4 py-2 bg-slate-700 text-slate-300 text-xs rounded-xl">
                Cancelar
              </button>
              <button onClick={handleCreateConversation} className="px-5 py-2 bg-emerald-600 text-white font-bold text-xs rounded-xl">
                Iniciar Conversa
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================= */}
      {/* MODAL: NOVA PUBLICAÇÃO MURAL */}
      {/* ========================================= */}
      {showMuralModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-slate-800 border border-slate-700 rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-700">
              <h3 className="font-bold text-white text-base">Nova Publicação no Mural das Escolas</h3>
              <button onClick={() => setShowMuralModal(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Título do Evento / Projeto *</label>
                <input
                  type="text"
                  value={muralTitle}
                  onChange={(e) => setMuralTitle(e.target.value)}
                  placeholder="Ex: Realizaremos uma Feira Científica..."
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Conteúdo da Publicação *</label>
                <textarea
                  rows={3}
                  value={muralContent}
                  onChange={(e) => setMuralContent(e.target.value)}
                  placeholder="Descreva a atividade, os objetivos e como outras escolas podem participar..."
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 mb-1">Data do Evento</label>
                  <input
                    type="date"
                    value={muralEventDate}
                    onChange={(e) => setMuralEventDate(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 mb-1">Local</label>
                  <input
                    type="text"
                    value={muralEventLocation}
                    onChange={(e) => setMuralEventLocation(e.target.value)}
                    placeholder="Luanda, Belas"
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 mb-1">Link de Imagem Ilustrativa</label>
                <input
                  type="text"
                  value={muralMediaUrl}
                  onChange={(e) => setMuralMediaUrl(e.target.value)}
                  placeholder="https://exemplo.com/banner.jpg"
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white"
                />
              </div>
            </div>

            <div className="pt-2 flex justify-end gap-2">
              <button onClick={() => setShowMuralModal(false)} className="px-4 py-2 bg-slate-700 text-slate-300 text-xs rounded-xl">
                Cancelar
              </button>
              <button onClick={handleCreateMuralPost} className="px-5 py-2 bg-blue-600 text-white font-bold text-xs rounded-xl">
                Publicar no Mural
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================= */}
      {/* MODAL: SOLICITAR PARCERIA / PERFIL DA ESCOLA */}
      {/* ========================================= */}
      {showPartnerModal && selectedSchoolProfile && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-slate-800 border border-slate-700 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-700">
              <h3 className="font-bold text-white text-base">Solicitar Parceria Institucional</h3>
              <button onClick={() => setShowPartnerModal(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-3 bg-slate-900 rounded-xl border border-slate-700 space-y-2 text-xs">
              <h4 className="font-bold text-emerald-400 text-sm">{selectedSchoolProfile.name}</h4>
              <p className="text-slate-300">📍 Localização: {selectedSchoolProfile.province || 'Luanda'}, {selectedSchoolProfile.municipality || 'Angola'}</p>
              <p className="text-slate-300">📧 Contacto: {selectedSchoolProfile.email}</p>
              <p className="text-slate-300">📱 WhatsApp: {selectedSchoolProfile.whatsapp}</p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Proposta de Parceria *</label>
              <textarea
                rows={4}
                value={partnerMessage}
                onChange={(e) => setPartnerMessage(e.target.value)}
                placeholder="Escreva a sua mensagem e proposta de colaboração..."
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>

            <div className="pt-2 flex justify-end gap-2">
              <button onClick={() => setShowPartnerModal(false)} className="px-4 py-2 bg-slate-700 text-slate-300 text-xs rounded-xl">
                Cancelar
              </button>
              <button onClick={handleSendPartnership} className="px-5 py-2 bg-emerald-600 text-white font-bold text-xs rounded-xl">
                Enviar Convite de Parceria
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default CommunicationHub;
