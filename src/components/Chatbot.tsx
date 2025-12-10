'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { ritualsMantras } from '@/data/ritualsMantras';

// Material UI Icons
import ChatBubbleOutlineIcon from "@mui/icons-material/ChatBubbleOutline";
import CloseIcon from "@mui/icons-material/Close";
import DeleteSweepIcon from "@mui/icons-material/DeleteSweep";
import SendIcon from "@mui/icons-material/Send";

interface Message {
  text: string;
  sender: 'user' | 'bot';
}

const CHAT_HISTORY_KEY = 'ritual_chatbot_history';

export default function Chatbot() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isOpen, setIsOpen] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const ritualList = Object.values(ritualsMantras)
    .map((ritual) => `<li>${ritual.title}</li>`)
    .join('\n');

  // Load initial messages
  useEffect(() => {
    if (!isOpen) {
      setMessages([]);
      localStorage.removeItem(CHAT_HISTORY_KEY);
      return;
    }

    const saved = localStorage.getItem(CHAT_HISTORY_KEY);
    if (saved) {
      setMessages(JSON.parse(saved));
    } else {
      setMessages([
        {
          text: `🙏 నమస్కారం! క్రింది అంశాలలో ఒకటి ఎంచుకోండి:<br/>
          <ul class="list-disc pl-5 mt-1">${ritualList}</ul>`,
          sender: 'bot',
        },
      ]);
    }
  }, [isOpen, ritualList]);

  // Save chat history
  useEffect(() => {
    if (messages.length > 0) {
      localStorage.setItem(CHAT_HISTORY_KEY, JSON.stringify(messages));
    }
  }, [messages]);

  // Auto-scroll to bottom
  const scrollToTop = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(scrollToTop, [messages, scrollToTop]);

  // Handle sending
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed) return;

    const userMsg: Message = { text: trimmed, sender: 'user' };
    setMessages((prev) => [userMsg, ...prev]);

    let reply = `
      నేను మీ ప్రశ్న అర్థం చేసుకోలేకపోయాను.<br/>
      క్రింది అంశాల్లో ఒకటి ఎంచుకోండి:<br/>
      <ul class="list-disc pl-5 mt-1">${ritualList}</ul>`;

    const lowerInput = trimmed.toLowerCase();

    for (const slug in ritualsMantras) {
      const ritual = ritualsMantras[slug];
      if (
        ritual.title.toLowerCase().includes(lowerInput) ||
        slug.toLowerCase().includes(lowerInput)
      ) {
        reply = `<strong>🕉️ ${ritual.title}</strong><br/>${ritual.description ?? ''}`;
        break;
      }
    }

    const botMsg: Message = { text: reply, sender: 'bot' };

    setTimeout(() => {
      setMessages((prev) => [botMsg, ...prev]);
    }, 500);

    setInput('');
  };

  // Clear Chat
  const handleClear = () => {
    setMessages([]);
    localStorage.removeItem(CHAT_HISTORY_KEY);
  };

  return (
    <>
      {/* Floating Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-5 left-5 z-50 w-14 h-14 flex items-center justify-center
                     rounded-full bg-indigo-600 text-white shadow-xl hover:scale-110 transition-all"
        >
          <ChatBubbleOutlineIcon fontSize="large" />
        </button>
      )}

      {/* CHAT WINDOW */}
      {isOpen && (
        <div
          className="
          fixed bottom-0 right-0 
          w-full sm:w-[380px]
          h-[100dvh] sm:h-[600px]
          bg-white dark:bg-gray-900
          rounded-none sm:rounded-2xl
          shadow-2xl border border-indigo-600
          flex flex-col overflow-hidden
          z-[9999]"
        >
          {/* Header */}
          <header className="flex items-center justify-between bg-indigo-600 px-4 py-3 text-white">
            <h2 className="text-lg font-bold flex items-center gap-2">
              <ChatBubbleOutlineIcon /> సంభాషణ
            </h2>

            <div className="flex gap-2">
              <button onClick={handleClear} className="hover:text-indigo-200 transition">
                <DeleteSweepIcon />
              </button>
              <button onClick={() => setIsOpen(false)} className="hover:text-indigo-200 transition">
                <CloseIcon />
              </button>
            </div>
          </header>

          {/* Messages */}
          <main
            ref={messagesEndRef}
            className="flex-1 overflow-y-auto p-4 flex flex-col-reverse gap-3 
                       scrollbar-thin scrollbar-thumb-indigo-500 dark:scrollbar-thumb-indigo-700"
          >
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`max-w-[80%] p-3 rounded-lg shadow 
                text-sm leading-relaxed
                ${
                  msg.sender === 'user'
                    ? 'self-end bg-indigo-100 text-indigo-900 rounded-br-none'
                    : 'self-start bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-gray-100 rounded-bl-none'
                }`}
              >
                <div dangerouslySetInnerHTML={{ __html: msg.text }} />
              </div>
            ))}
          </main>

          {/* Input Box */}
          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-indigo-600 px-3 py-3 
                       bg-gray-50 dark:bg-gray-800"
          >
            <input
              type="text"
              placeholder="మీ సందేశం టైప్ చేయండి..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="flex-grow px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 
                         bg-white dark:bg-gray-900 text-gray-900 dark:text-white
                         focus:outline-none focus:ring-2 focus:ring-indigo-600"
            />

            <button
              type="submit"
              className="p-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg shadow transition"
            >
              <SendIcon fontSize="small" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
