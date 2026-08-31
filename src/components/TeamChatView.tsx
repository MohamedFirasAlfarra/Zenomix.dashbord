import React, { useState, useRef, useEffect } from 'react';
import { 
  MessageSquare, 
  Send, 
  Hash, 
  Lock, 
  Paperclip, 
  Smile, 
  Users, 
  Search, 
  ShieldCheck, 
  Briefcase, 
  Circle,
  Image,
  CheckCheck,
  ChevronLeft
} from './icons';
import { useApp } from '../context/AppContext';

export const TeamChatView: React.FC = () => {
  const { 
    t, 
    channels, 
    messages, 
    sendMessage, 
    currentUser, 
    employees, 
    activeCompany 
  } = useApp();

  /**
   * Auf Mobilgeräten passen Kanalliste und Nachrichtenverlauf nicht
   * nebeneinander. Vorher wurden beide untereinander gestapelt und haben
   * sich die Höhe streitig gemacht – der Verlauf war praktisch unsichtbar.
   * Jetzt: eine Ansicht zur Zeit, mit Zurück-Schaltfläche.
   */
  const [mobilePane, setMobilePane] = useState<'list' | 'conversation'>('list');

  const [activeChannelId, setActiveChannelId] = useState<string>('chan-1');
  const [activeDirectUserId, setActiveDirectUserId] = useState<string | null>(null);
  const [messageInput, setMessageInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const companyChannels = channels.filter(c => c.companyId === activeCompany.id);
  const companyEmployees = employees.filter(e => e.companyId === activeCompany.id && e.id !== currentUser.id);

  const activeChannel = companyChannels.find(c => c.id === activeChannelId);
  const activeDirectUser = companyEmployees.find(e => e.id === activeDirectUserId);

  const currentMessages = messages.filter(m => {
    if (activeDirectUserId) {
      return (
        (m.senderId === currentUser.id && m.directRecipientId === activeDirectUserId) ||
        (m.senderId === activeDirectUserId && m.directRecipientId === currentUser.id)
      );
    }
    return m.channelId === activeChannelId;
  });

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [currentMessages]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageInput.trim()) return;

    if (activeDirectUserId) {
      sendMessage(undefined, activeDirectUserId, messageInput);
    } else {
      sendMessage(activeChannelId, undefined, messageInput);
    }
    setMessageInput('');
  };

  return (
    <div id="zenomix-chat-view" className="flex h-[calc(100dvh-11rem)] min-h-[26rem] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs md:h-[calc(100dvh-12rem)] md:flex-row">
      {/* Left Sidebar: Channels & Direct Messages */}
      <div className={`${mobilePane === "list" ? "flex" : "hidden"} w-full shrink-0 flex-col border-r border-slate-200 bg-slate-50/70 md:flex md:w-80`}>
        {/* Chat Title */}
        <div className="p-4 border-b border-slate-200/80 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-xs">
              <MessageSquare className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900">{t('teamChatTitle')}</h2>
              <p className="text-[11px] text-slate-500">{activeCompany.name}</p>
            </div>
          </div>
        </div>

        {/* Scrollable Channels & DMs */}
        <div className="flex-1 overflow-y-auto p-3 space-y-4">
          {/* Public Channels */}
          <div>
            <div className="px-2 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              {t('channels')} ({companyChannels.length})
            </div>
            <div className="space-y-1 mt-1">
              {companyChannels.map(channel => {
                const isActive = !activeDirectUserId && activeChannelId === channel.id;
                return (
                  <button
                    key={channel.id}
                    onClick={() => {
                      setActiveDirectUserId(null);
                      setActiveChannelId(channel.id);
                      setMobilePane('conversation');
                    }}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
                      isActive 
                        ? 'bg-blue-600 text-white font-semibold shadow-xs' 
                        : 'text-slate-700 hover:bg-slate-200/60'
                    }`}
                  >
                    {channel.isPrivate ? <Lock className="w-3.5 h-3.5 shrink-0" /> : <Hash className="w-3.5 h-3.5 shrink-0" />}
                    <span className="truncate flex-1 text-left">{channel.name}</span>
                    {channel.unreadCount > 0 && (
                      <span className="w-2 h-2 rounded-full bg-blue-400" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Direct Messages */}
          <div>
            <div className="px-2 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              {t('directMessages')} ({companyEmployees.length})
            </div>
            <div className="space-y-1 mt-1">
              {companyEmployees.map(emp => {
                const isActive = activeDirectUserId === emp.id;
                return (
                  <button
                    key={emp.id}
                    onClick={() => {
                      setActiveDirectUserId(emp.id);
                      setMobilePane('conversation');
                    }}
                    className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs transition-colors ${
                      isActive 
                        ? 'bg-blue-600 text-white font-semibold shadow-xs' 
                        : 'text-slate-700 hover:bg-slate-200/60'
                    }`}
                  >
                    <div className="relative shrink-0">
                      <img 
                        src={emp.avatar} 
                        alt={emp.firstName} 
                        className="w-7 h-7 rounded-lg object-cover" 
                      />
                      <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white" />
                    </div>
                    <div className="min-w-0 flex-1 text-left">
                      <p className="truncate font-medium">{emp.firstName} {emp.lastName}</p>
                      <p className={`text-[10px] truncate ${isActive ? 'text-blue-100' : 'text-slate-400'}`}>{emp.position}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Right Area: Messages Container */}
      <div className={`${mobilePane === "conversation" ? "flex" : "hidden"} flex-1 flex-col overflow-hidden bg-white md:flex`}>
        {/* Channel / DM Header */}
        <div className="flex shrink-0 items-center justify-between gap-2 border-b border-slate-200 bg-white p-3 sm:p-4">
          <div className="flex min-w-0 items-center gap-2.5">
            <button
              onClick={() => setMobilePane('list')}
              className="compact-touch -ml-1 shrink-0 rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-100 md:hidden"
              aria-label={t('chBackToList')}
            >
              <ChevronLeft className="h-5 w-5 rtl-flip" />
            </button>
            {activeDirectUser ? (
              <>
                <img 
                  src={activeDirectUser.avatar} 
                  alt={activeDirectUser.firstName} 
                  className="w-8 h-8 rounded-lg object-cover" 
                />
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    {activeDirectUser.firstName} {activeDirectUser.lastName}
                  </h3>
                  <span className="text-[10px] text-emerald-600 font-medium flex items-center gap-1">
                    <Circle className="w-2 h-2 fill-current" />
                    {t('online')} • {activeDirectUser.role}
                  </span>
                </div>
              </>
            ) : (
              <>
                <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                  <Hash className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">#{activeChannel?.name}</h3>
                  <p className="text-[11px] text-slate-500">{activeChannel?.description}</p>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Messages Stream */}
        <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4 bg-slate-50/30">
          {currentMessages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-8 text-slate-400">
              <MessageSquare className="w-12 h-12 text-slate-300 mb-2" />
              <p className="text-sm font-semibold text-slate-600">{t('chNoMessages')}</p>
              <p className="text-xs text-slate-400 mt-1">{t('chStart')}</p>
            </div>
          ) : (
            currentMessages.map(msg => {
              const isMe = msg.senderId === currentUser.id;

              return (
                <div 
                  key={msg.id} 
                  className={`flex gap-3 max-w-2xl ${isMe ? 'ml-auto flex-row-reverse' : ''}`}
                >
                  <img 
                    src={msg.senderAvatar} 
                    alt={msg.senderName} 
                    className="w-8 h-8 rounded-xl object-cover shrink-0 ring-1 ring-slate-200 mt-0.5" 
                  />
                  <div className={`space-y-1 ${isMe ? 'items-end' : ''}`}>
                    <div className={`flex items-center gap-2 text-xs ${isMe ? 'justify-end' : ''}`}>
                      <span className="font-bold text-slate-900">{msg.senderName}</span>
                      <span className="text-[10px] text-slate-400 font-mono">{msg.timestamp}</span>
                    </div>
                    <div 
                      className={`p-3.5 rounded-2xl text-xs leading-relaxed shadow-xs ${
                        isMe 
                          ? 'bg-blue-600 text-white rounded-tr-xs' 
                          : 'bg-white text-slate-800 border border-slate-200/80 rounded-tl-xs'
                      }`}
                    >
                      {msg.content}
                    </div>
                  </div>
                </div>
              );
            })
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Bar */}
        <div className="p-3.5 border-t border-slate-200 bg-white">
          <form onSubmit={handleSend} className="flex items-center gap-2">
            <input
              type="text"
              value={messageInput}
              onChange={(e) => setMessageInput(e.target.value)}
              placeholder={t('typeMessage')}
              className="flex-1 px-4 py-2.5 text-xs bg-slate-100/80 border border-slate-200 rounded-2xl focus:bg-white focus:border-blue-500 outline-none transition-all text-slate-800"
            />
            <button
              type="submit"
              disabled={!messageInput.trim()}
              className="p-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white transition-colors shadow-xs"
              title={t('send')}
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
