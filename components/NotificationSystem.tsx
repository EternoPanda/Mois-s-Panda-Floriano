import React, { useState, useEffect } from 'react';
import { Message, User } from '../types';

interface NotificationSystemProps {
  user: User | null;
}

export const NotificationSystem: React.FC<NotificationSystemProps> = ({ user }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [readNotifications, setReadNotifications] = useState<string[]>([]);

  useEffect(() => {
    const loadMessages = () => {
      const msgs = JSON.parse(localStorage.getItem('teu_futuro_messages') || '[]');
      setMessages(msgs);
      const read = JSON.parse(localStorage.getItem(`tf_read_notifs_${user?.id || 'demo'}`) || '[]');
      setReadNotifications(read);
    };

    loadMessages();
    const interval = setInterval(loadMessages, 5000);
    return () => clearInterval(interval);
  }, [user?.id]);

  // Determine relative notifications
  const relevantNotifications = React.useMemo(() => {
    if (!user) return [];

    const list: Array<{ id: string; title: string; body: string; date: string; icon: string; unread: boolean }> = [];

    // 1. School announcements & events
    const announcements = messages.filter(m => 
      (m.schoolId === user.schoolId || m.isGlobal) && 
      (m.type === 'announcement' || m.type === 'event')
    );

    announcements.forEach(a => {
      const isRead = readNotifications.includes(a.id);
      list.push({
        id: a.id,
        title: a.type === 'event' ? '📅 Novo Evento Escolar' : '📢 Comunicado Oficial',
        body: a.content,
        date: a.date,
        icon: a.type === 'event' ? '📅' : '📢',
        unread: !isRead
      });
    });

    // 2. Direct Chat Messages (received)
    const chatMsgs = messages.filter(m => m.type === 'chat' && m.toId === user.id);
    chatMsgs.forEach(m => {
      const isRead = readNotifications.includes(m.id);
      list.push({
        id: m.id,
        title: `✉️ Mensagem de ${m.senderName}`,
        body: m.content,
        date: m.date,
        icon: '✉️',
        unread: !isRead
      });
    });

    // Sort by date descending
    return list.sort((a, b) => b.date.localeCompare(a.date));
  }, [messages, readNotifications, user]);

  const unreadCount = relevantNotifications.filter(n => n.unread).length;

  const handleMarkAllRead = () => {
    if (!user) return;
    const allIds = relevantNotifications.map(n => n.id);
    setReadNotifications(allIds);
    localStorage.setItem(`tf_read_notifs_${user.id}`, JSON.stringify(allIds));
  };

  const handleToggleRead = (id: string) => {
    if (!user) return;
    let next;
    if (readNotifications.includes(id)) {
      next = readNotifications.filter(x => x !== id);
    } else {
      next = [...readNotifications, id];
    }
    setReadNotifications(next);
    localStorage.setItem(`tf_read_notifs_${user.id}`, JSON.stringify(next));
  };

  return (
    <div className="relative z-50">
      {/* BELL BUTTON */}
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-3.5 bg-white hover:bg-gray-100 rounded-2xl border border-gray-100 shadow-sm transition-all flex items-center justify-center cursor-pointer"
        id="notification-bell-btn"
      >
        <span className="text-xl">🔔</span>
        {unreadCount > 0 && (
          <span className="absolute -top-1.5 -right-1.5 bg-red-500 text-white font-black text-[9px] w-5 h-5 rounded-full flex items-center justify-center animate-bounce shadow-md border-2 border-white">
            {unreadCount}
          </span>
        )}
      </button>

      {/* DROPDOWN */}
      {isOpen && (
        <>
          {/* Backdrop to close */}
          <div className="fixed inset-0 z-40 cursor-default" onClick={() => setIsOpen(false)}></div>

          <div className="absolute right-0 mt-3 w-80 bg-white rounded-[2rem] shadow-2xl border border-gray-100 p-5 z-50 animate-in fade-in slide-in-from-top-3 duration-200">
            <div className="flex justify-between items-center border-b pb-3 mb-3">
              <div>
                <h4 className="font-black text-xs text-gray-900 uppercase tracking-wider">Notificações</h4>
                <p className="text-[9px] text-gray-400 font-bold uppercase mt-0.5">{unreadCount} Novas Alertas</p>
              </div>
              {unreadCount > 0 && (
                <button 
                  onClick={handleMarkAllRead}
                  className="text-[9px] font-black text-indigo-600 hover:underline uppercase"
                >
                  Ler todas
                </button>
              )}
            </div>

            <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
              {relevantNotifications.length === 0 ? (
                <div className="py-8 text-center text-gray-400 space-y-1">
                  <span className="text-2xl block">✨</span>
                  <p className="text-[11px] font-bold">Sem notificações recentes.</p>
                  <p className="text-[9px] text-gray-300">Tudo em ordem na sua conta!</p>
                </div>
              ) : (
                relevantNotifications.map(n => (
                  <div 
                    key={n.id} 
                    onClick={() => handleToggleRead(n.id)}
                    className={`p-3 rounded-xl border transition-all cursor-pointer text-left ${
                      n.unread 
                        ? 'bg-indigo-50/50 border-indigo-100/50 hover:bg-indigo-50' 
                        : 'bg-gray-50/40 border-gray-100 hover:bg-gray-50'
                    }`}
                  >
                    <div className="flex justify-between items-start gap-2">
                      <div className="flex gap-2 items-start">
                        <span className="text-xs mt-0.5">{n.icon}</span>
                        <div>
                          <p className={`text-[11px] leading-tight ${n.unread ? 'font-black text-gray-900' : 'font-bold text-gray-600'}`}>
                            {n.title}
                          </p>
                          <p className="text-[10px] text-gray-400 mt-1 line-clamp-2 leading-relaxed font-medium">
                            {n.body}
                          </p>
                          <p className="text-[8px] text-gray-300 font-mono font-bold uppercase mt-1">
                            {new Date(n.date).toLocaleDateString()} • {new Date(n.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </p>
                        </div>
                      </div>
                      {n.unread && (
                        <span className="w-2 h-2 rounded-full bg-indigo-600 shrink-0 mt-1"></span>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
            
            <div className="border-t pt-3 mt-3 text-center">
              <p className="text-[8px] font-black text-gray-300 uppercase tracking-widest">Painel Teu Futuro</p>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
