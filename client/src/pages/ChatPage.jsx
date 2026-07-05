// pages/ChatPage.jsx
// Full-page chat interface. Left panel = conversation list. Right panel = active conversation.

import { useState, useEffect, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { chatApi } from '../services/api';
import { useAuthStore } from '../store/authStore';
import { joinConversation, sendMessage, onNewMessage, onMessageHistory } from '../services/socket';
import { PageLoader } from '../components/ui/Feedback';
import { timeAgo } from '../lib/utils';

export default function ChatPage() {
  const { conversationId } = useParams();
  const { user } = useAuthStore();
  const navigate = useNavigate();

  const { data, isLoading } = useQuery({
    queryKey: ['conversations'],
    queryFn:  chatApi.getConversations,
    refetchInterval: 30000,  // Poll for new conversations every 30s
  });

  const conversations = data?.conversations || [];

  // If a conversationId is in the URL but not in the list yet (just created), wait
  useEffect(() => {
    if (conversationId && conversations.length > 0) {
      const found = conversations.find(c => c.id === conversationId);
      if (!found) {
        // Conversation was just created — refetch
      }
    }
  }, [conversationId, conversations]);

  return (
    <div className="max-w-5xl mx-auto px-4 py-4">
      <h1 className="text-xl font-bold text-gray-900 mb-4">Messages</h1>
      <div className="flex gap-4 h-[calc(100vh-12rem)]">
        {/* Sidebar — conversation list */}
        <div className="w-72 shrink-0 card overflow-y-auto">
          {isLoading ? (
            <div className="flex items-center justify-center h-32"><PageLoader /></div>
          ) : conversations.length === 0 ? (
            <div className="p-6 text-center text-sm text-gray-500">
              <p className="text-2xl mb-2">💬</p>
              <p>No conversations yet.</p>
              <Link to="/discover" className="text-sage-600 hover:underline mt-1 block">
                Browse skills to get started
              </Link>
            </div>
          ) : (
            conversations.map((conv) => (
              <button
                key={conv.id}
                onClick={() => navigate(`/chat/${conv.id}`)}
                className={`w-full text-left px-4 py-3 border-b border-sand-100 hover:bg-sand-50 transition-colors ${
                  conversationId === conv.id ? 'bg-sage-50' : ''
                }`}
              >
                <div className="flex items-center justify-between mb-0.5">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-sage-200 flex items-center justify-center text-xs font-medium text-sage-700">
                      {conv.other_user_name?.[0]?.toUpperCase()}
                    </div>
                    <span className="text-sm font-medium text-gray-800">{conv.other_user_name}</span>
                  </div>
                  {conv.unread_count > 0 && (
                    <span className="w-5 h-5 bg-clay-500 text-white rounded-full text-xs flex items-center justify-center font-medium">
                      {conv.unread_count}
                    </span>
                  )}
                </div>
                {conv.last_message_preview && (
                  <p className="text-xs text-gray-400 truncate pl-9">
                    {conv.last_message_preview}
                  </p>
                )}
              </button>
            ))
          )}
        </div>

        {/* Main area */}
        <div className="flex-1 min-w-0">
          {conversationId ? (
            <ConversationPanel
              conversationId={conversationId}
              currentUserId={user.id}
            />
          ) : (
            <div className="card h-full flex items-center justify-center text-center text-gray-400">
              <div>
                <p className="text-4xl mb-2">💬</p>
                <p className="text-sm">Select a conversation to start chatting</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function ConversationPanel({ conversationId, currentUserId }) {
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const bottomRef = useRef(null);

  const { data: historyData, isLoading } = useQuery({
    queryKey: ['messages', conversationId],
    queryFn:  () => chatApi.getMessages(conversationId),
    onSuccess: (data) => setMessages(data.messages || []),
  });

  // Set initial messages from REST fetch
  useEffect(() => {
    if (historyData?.messages) {
      setMessages(historyData.messages);
    }
  }, [historyData]);

  // Join the Socket.io room and listen for new messages
  useEffect(() => {
    joinConversation(conversationId);

    const offNew = onNewMessage(({ message, conversationId: msgConvId }) => {
      if (msgConvId === conversationId) {
        setMessages((prev) => {
          // Avoid duplicates — the sender already has optimistic version
          if (prev.some(m => m.id === message.id)) return prev;
          return [...prev, message];
        });
      }
    });

    return () => {
      offNew();
    };
  }, [conversationId]);

  // Scroll to bottom when messages change
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  function handleSend(e) {
    e.preventDefault();
    const content = inputText.trim();
    if (!content) return;

    setInputText('');
    sendMessage(conversationId, content);
  }

  if (isLoading) return <div className="card h-full flex items-center justify-center"><PageLoader /></div>;

  return (
    <div className="card h-full flex flex-col">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.length === 0 && (
          <div className="text-center text-sm text-gray-400 py-8">
            Start the conversation — introduce yourself and what you're hoping to trade.
          </div>
        )}

        {messages.map((msg) => {
          const isOwn = msg.sender_id === currentUserId;
          return (
            <div key={msg.id} className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}>
              {!isOwn && (
                <div className="w-7 h-7 rounded-full bg-sage-200 flex items-center justify-center text-xs font-medium text-sage-700 mr-2 mt-1 shrink-0">
                  {msg.sender_name?.[0]?.toUpperCase()}
                </div>
              )}
              <div className={`max-w-xs sm:max-w-sm ${isOwn ? 'items-end' : 'items-start'} flex flex-col`}>
                <div className={`px-3 py-2 rounded-2xl text-sm leading-relaxed ${
                  isOwn
                    ? 'bg-sage-600 text-white rounded-tr-sm'
                    : 'bg-sand-100 text-gray-800 rounded-tl-sm'
                }`}>
                  {msg.content}
                </div>
                <span className="text-xs text-gray-400 mt-1 px-1">
                  {timeAgo(msg.created_at)}
                </span>
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="border-t border-sand-200 p-3">
        <form onSubmit={handleSend} className="flex gap-2">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Type a message…"
            className="input flex-1"
            autoComplete="off"
          />
          <button type="submit" disabled={!inputText.trim()} className="btn-primary px-4">
            Send
          </button>
        </form>
      </div>
    </div>
  );
}