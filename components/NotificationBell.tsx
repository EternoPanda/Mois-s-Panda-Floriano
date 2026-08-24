import React, { useState, useEffect, useRef } from 'react';
import { Bell, X, MessageSquare, Megaphone, Calendar, CheckCheck } from 'lucide-react';
import { User, Message, UserRole } from '../types';

interface NotificationBellProps {
  user: User;
}

export const NotificationBell: React.FC<NotificationBellProps> = ({ user }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState<Message[]>([]);
  const popoverRef = useRef<HTMLDivElement>(null);

  // Close dropdown on clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const loadNotifications = () => {
    try {
      const messages: Message[] = JSON.parse(localStorage.getItem('teu_futuro_messages') || '[]');
      const dismissedIds: string[] = JSON.parse(localStorage.getItem(`tf_dismissed_notifications_${user.id}`) || '[]');

      const activeNotifications = messages.filter((msg) => {
        // Skip dismissed
        if (dismissedIds.includes(msg.id)) return false;

        // 1. Direct Chats to the user that are unread
        if (msg.type === 'chat' && msg.toId === user.id && !msg.read) {
          return true;
        }

        // 2. School-wide announcements/events matching user role
        if (msg.type === 'announcement' || msg.type === 'event') {
          // If the message is specific to a school, and user belongs to this school
          const matchesSchool = msg.schoolId === user.schoolId || msg.isGlobal;
          if (!matchesSchool) return false;

          // Audience check
          if (user.role === UserRole.STUDENT) {
            return msg.targetAudience === 'Students' || msg.targetAudience === 'All';
          }
          if (user.role === UserRole.GUARDIAN) {
            return msg.targetAudience === 'Parents' || msg.targetAudience === 'All';
          }
          if (user.role === UserRole.TEACHER) {
            return msg.targetAudience === 'All' || !msg.targetAudience;
          }
          if (user.role === UserRole.SCHOOL || user.role === UserRole.MEMBER || (user as any).isMember) {
            return true; // Staff / Departments / School Admins see all announcements/events/system alerts
          }
        }

        return false;
      });

      // Sort with newest first
      activeNotifications.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
      setNotifications(activeNotifications);
    } catch (e) {
      console.error("Error loading notifications:", e);
    }
  };

  useEffect(() => {
    loadNotifications();
    const interval = setInterval(loadNotifications, 5000); // Poll for real-time updates
    return () => clearInterval(interval);
  }, [user?.id]);

  const handleMarkAsRead = (msgId: string) => {
    try {
      const messages: Message[] = JSON.parse(localStorage.getItem('teu_futuro_messages') || '[]');
      const updatedMessages = messages.map((m) => {
        if (m.id === msgId) {
          return { ...m, read: true };
        }
        return m;
      });
      localStorage.setItem('teu_futuro_messages', JSON.stringify(updatedMessages));

      // Also record in dismissed list for safety
      const dismissedIds: string[] = JSON.parse(localStorage.getItem(`tf_dismissed_notifications_${user.id}`) || '[]');
      if (!dismissedIds.includes(msgId)) {
        dismissedIds.push(msgId);
        localStorage.setItem(`tf_dismissed_notifications_${user.id}`, JSON.stringify(dismissedIds));
      }

      loadNotifications();
    } catch (e) {
      console.error(e);
    }
  };

  const handleMarkAllAsRead = () => {
    try {
      const messages: Message[] = JSON.parse(localStorage.getItem('teu_futuro_messages') || '[]');
      const dismissedIds: string[] = JSON.parse(localStorage.getItem(`tf_dismissed_notifications_${user.id}`) || '[]');

      const activeIds = notifications.map(n => n.id);
      
      // Update read status for direct chats in active list
      const updatedMessages = messages.map((m) => {
        if (activeIds.includes(m.id) && m.type === 'chat') {
          return { ...m, read: true };
        }
        return m;
      });
      localStorage.setItem('teu_futuro_messages', JSON.stringify(updatedMessages));

      // Add all active IDs to dismissed
      const newDismissed = Array.from(new Set([...dismissedIds, ...activeIds]));
      localStorage.setItem(`tf_dismissed_notifications_${user.id}`, JSON.stringify(newDismissed));

      setNotifications([]);
    } catch (e) {
      console.error(e);
    }
  };

  const getNotificationIcon = (type: 'announcement' | 'event' | 'chat') => {
    switch (type) {
      case 'chat':
        return <MessageSquare className="w-4 h-4 text-blue-500" />;
      case 'announcement':
        return <Megaphone className="w-4 h-4 text-orange-500" />;
      case 'event':
        return <Calendar className="w-4 h-4 text-green-500" />;
      default:
        return <Bell className="w-4 h-4 text-gray-500" />;
    }
  };

  const formatTime = (isoString: string) => {
    try {
      const d = new Date(isoString);
      return d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) + ' - ' + d.toLocaleDateString('pt-BR');
    } catch {
      return '';
    }
  };

  return (
    <div className="relative" ref={popoverRef}>
      {/* Bell Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2.5 bg-slate-50 hover:bg-slate-100 rounded-full border border-slate-150 transition active:scale-95 text-slate-600 hover:text-green-600 focus:outline-none"
        title="Notificações"
      >
        <Bell className="w-5 h-5" />
        {notifications.length > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[9px] font-black w-5 h-5 rounded-full flex items-center justify-center animate-pulse border-2 border-white shadow-md">
            {notifications.length}
          </span>
        )}
      </button>

      {/* Dropdown Popover */}
      {isOpen && (
        <div className="absolute right-0 mt-3 w-80 md:w-96 bg-white rounded-3xl shadow-2xl border border-gray-100 overflow-hidden z-50 animate-in fade-in slide-in-from-top-3 duration-200">
          <div className="p-5 bg-gray-50 border-b border-gray-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-base">🔔</span>
              <span className="font-black text-xs uppercase tracking-wider text-slate-700">Notificações</span>
            </div>
            {notifications.length > 0 && (
              <button
                onClick={handleMarkAllAsRead}
                className="text-[10px] text-green-600 hover:text-green-700 font-black uppercase flex items-center gap-1 transition"
              >
                <CheckCheck className="w-3.5 h-3.5" /> Limpar tudo
              </button>
            )}
          </div>

          <div className="max-h-96 overflow-y-auto divide-y divide-gray-50">
            {notifications.length === 0 ? (
              <div className="p-10 text-center text-slate-400 space-y-2">
                <div className="text-3xl">🎉</div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Sem Novas Notificações</p>
                <p className="text-[10px] text-slate-400">Você está em dia com todas as atualizações e mensagens da escola!</p>
              </div>
            ) : (
              notifications.map((n) => (
                <div
                  key={n.id}
                  className="p-4 hover:bg-slate-50/70 transition flex items-start justify-between gap-4"
                >
                  <div className="flex gap-3 items-start">
                    <div className="p-2 bg-slate-100 rounded-xl mt-0.5 flex-shrink-0">
                      {getNotificationIcon(n.type)}
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-black text-[9px] text-slate-400 uppercase tracking-widest">
                          {n.type === 'chat' ? 'Mensagem Direta' : n.type === 'announcement' ? 'Comunicado' : 'Evento'}
                        </span>
                        <span className="w-1 h-1 rounded-full bg-slate-300"></span>
                        <span className="font-bold text-[9px] text-slate-500">
                          {n.senderName}
                        </span>
                      </div>
                      <p className="text-sm font-bold text-slate-800 mt-1 leading-snug">
                        {n.content}
                      </p>
                      <span className="text-[9px] text-slate-400 font-bold block mt-1.5">
                        {formatTime(n.date)}
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={() => handleMarkAsRead(n.id)}
                    className="p-1 bg-slate-50 hover:bg-red-50 hover:text-red-500 text-slate-400 rounded-lg transition"
                    title="Descartar"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
          
          <div className="p-4 bg-gray-50 text-center border-t border-gray-100">
            <p className="text-[9px] text-slate-400 uppercase font-black tracking-widest">
              Teu Futuro • Gestão Inteligente
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
