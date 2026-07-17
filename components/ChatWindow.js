'use client';

import { useEffect, useRef, useState } from 'react';
import { useSession } from 'next-auth/react';
import { Send } from 'lucide-react';
import { getPusherClient } from '@/lib/pusher';
import { format } from 'date-fns';

function initials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();
}

export default function ChatWindow({ conversationId, otherUser }) {
  const { data: session } = useSession();
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const bottomRef = useRef(null);

  useEffect(() => {
    let active = true;
    let pusher;
    let channel;

    fetch(`/api/messages?conversationId=${conversationId}`)
      .then(async (response) => {
        const data = await response.json().catch(() => []);
        return response.ok && Array.isArray(data) ? data : [];
      })
      .then((data) => active && setMessages(data));

    try {
      pusher = getPusherClient();
      channel = pusher.subscribe(`private-conversation-${conversationId}`);
      channel.bind('message:new', (msg) => {
        setMessages((prev) => (prev.some((item) => item._id === msg._id) ? prev : [...prev, msg]));
      });
    } catch {
      pusher = null;
      channel = null;
    }

    return () => {
      active = false;
      channel?.unbind_all();
      pusher?.unsubscribe(`private-conversation-${conversationId}`);
    };
  }, [conversationId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  async function send(e) {
    e.preventDefault();
    if (!text.trim()) return;
    const body = text;
    setText('');
    const response = await fetch('/api/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ conversationId, text: body }),
    });
    const message = await response.json().catch(() => null);
    if (response.ok && message?._id) {
      setMessages((prev) => (prev.some((item) => item._id === message._id) ? prev : [...prev, message]));
    }
  }

  return (
    <div className="flex flex-col h-[70vh] bg-white rounded-card border border-ink/10 shadow-card">
      <div className="border-b border-ink/10 px-4 py-3 flex items-center gap-2.5">
        <span className="grid w-8 h-8 place-items-center rounded-full bg-sage/15 text-sage-dark text-[11px] font-display">
          {initials(otherUser?.name)}
        </span>
        <p className="font-display font-medium text-sm">{otherUser?.name}</p>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
        {messages.map((m) => {
          const mine = m.sender === session?.user?.id;
          return (
            <div key={m._id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[75%] rounded-2xl px-3.5 py-2 text-sm ${mine ? 'bg-ink text-paper rounded-br-sm' : 'bg-paper text-ink rounded-bl-sm'}`}>
                <p>{m.text}</p>
                <p className={`text-[10px] mt-1 ${mine ? 'text-paper/50' : 'text-ink-dim'}`}>
                  {m.createdAt ? format(new Date(m.createdAt), 'h:mm a') : ''}
                </p>
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={send} className="border-t border-ink/10 p-3 flex gap-2">
        <input
          className="input flex-1"
          placeholder="Type a message…"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <button className="btn-primary !px-4"><Send size={16} /></button>
      </form>
    </div>
  );
}
