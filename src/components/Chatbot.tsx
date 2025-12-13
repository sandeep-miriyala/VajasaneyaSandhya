'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { ritualsMantras } from '@/data/ritualsMantras';

// MUI Icons
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutline';
import CloseIcon from '@mui/icons-material/Close';
import DeleteSweepIcon from '@mui/icons-material/DeleteSweep';
import SendIcon from '@mui/icons-material/Send';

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

  /* ✅ Dynamic ritual titles (NO hardcoding) */
  const ritualTitles = Object.values(ritualsMantras).map(
    (ritual) => ritual.title
  );

  /* ---------- Scroll to bottom ---------- */
  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(scrollToBottom, [messages, scrollToBottom]);

  /* ---------- Load / Reset chat ---------- */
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
          text: `🙏 నమస్కారం! పై నుండి ఒక సంధ్యావందన అంశాన్ని ఎంచుకోండి.`,
          sender: 'bot',
        },
      ]);
    }
  }, [isOpen]);

  /* ---------- Persist history ---------- */
  useEffect(() => {
    if (messages.length > 0) {
      localStorage.setItem(CHAT_HISTORY_KEY, JSON.stringify(messages));
    }
  }, [messages]);

  /* ---------- Core send logic (used everywhere) ---------- */
  const sendMessage = (text: string) => {
    const userMsg: Message = { text, sender: 'user' };
    setMessages((prev) => [userMsg, ...prev]);

    let reply = `
      నేను మీ ప్రశ్న అర్థం చేసుకోలేకపోయాను.<br/>
      దయచేసి సంధ్యావందన అంశాన్ని ఎంచుకోండి.
    `;

    const lower = text.toLowerCase();

    for (const slug in ritualsMantras) {
      const ritual = ritualsMantras[slug];
      if (
        ritual.title.toLowerCase().includes(lower) ||
        slug.toLowerCase().includes(lower)
      ) {
        reply = `
          <strong>🕉️ ${ritual.title}</strong><br/>
          ${ritual.description ?? ''}
        `;
        break;
      }
    }

    const botMsg: Message = { text: reply, sender: 'bot' };

    setTimeout(() => {
      setMessages((prev) => [botMsg, ...prev]);
    }, 400);
  };

  /* ---------- Form submit ---------- */
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    sendMessage(input.trim());
    setInput('');
  };

  /* ---------- Clear ---------- */
  const handleClear = () => {
    setMessages([]);
    localStorage.removeItem(CHAT_HISTORY_KEY);
  };

  return (
    <>
      {/* ✅ LEFT SIDE FAB */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="
            fixed bottom-5 left-5 z-50
            w-14 h-14 rounded-full
            bg-indigo-600 text-white
            flex items-center justify-center
            shadow-xl hover:scale-110 transition
          "
        >
          <ChatBubbleOutlineIcon fontSize="large" />
        </button>
      )}

      {/* ✅ CHAT WINDOW – LEFT SIDE */}
      {isOpen && (
        <div
          className="
            fixed bottom-0 left-0
            w-full sm:w-[380px]
            h-[100dvh] sm:h-[600px]
            bg-white dark:bg-gray-900
            rounded-none sm:rounded-tr-2xl
            shadow-2xl border-r border-indigo-600
            flex flex-col overflow-hidden
            z-[9999]
          "
        >
          {/* HEADER */}
          <header className="flex justify-between items-center bg-indigo-600 px-4 py-3 text-white">
            <h2 className="font-bold flex items-center gap-2">
              <ChatBubbleOutlineIcon /> సంభాషణ
            </h2>

            <div className="flex gap-2">
              <button onClick={handleClear}>
                <DeleteSweepIcon />
              </button>
              <button onClick={() => setIsOpen(false)}>
                <CloseIcon />
              </button>
            </div>
          </header>

          {/* ✅ DYNAMIC RITUAL SUGGESTIONS */}
          <div className="px-3 py-2 border-b bg-indigo-50 flex gap-2 overflow-x-auto">
            {ritualTitles.map((title) => (
              <button
                key={title}
                onClick={() => sendMessage(title)}
                className="
                  whitespace-nowrap px-3 py-1
                  rounded-full text-sm
                  bg-white border border-indigo-300
                  hover:bg-indigo-100 transition
                "
              >
                {title}
              </button>
            ))}
          </div>

          {/* MESSAGES */}
          <main
            className="
              flex-1 overflow-y-auto
              p-4 flex flex-col-reverse gap-3
            "
          >
            <div ref={messagesEndRef} />

            {messages.map((msg, i) => (
              <div
                key={i}
                className={`
                  max-w-[80%] p-3 rounded-lg shadow text-sm
                  ${
                    msg.sender === 'user'
                      ? 'self-end bg-indigo-100 text-indigo-900 rounded-br-none'
                      : 'self-start bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-gray-100 rounded-bl-none'
                  }
                `}
              >
                <div dangerouslySetInnerHTML={{ __html: msg.text }} />
              </div>
            ))}
          </main>

          {/* INPUT */}
          <form
            onSubmit={handleSubmit}
            className="
              flex items-center gap-2
              border-t border-indigo-600
              px-3 py-3 bg-gray-50 dark:bg-gray-800
            "
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="మీ సందేశం టైప్ చేయండి..."
              className="
                flex-grow px-3 py-2 rounded-lg
                border border-gray-300 dark:border-gray-700
                bg-white dark:bg-gray-900
                focus:outline-none focus:ring-2 focus:ring-indigo-600
              "
            />

            <button
              type="submit"
              className="
                p-2 rounded-lg bg-indigo-600 text-white
                hover:bg-indigo-700 transition
              "
            >
              <SendIcon fontSize="small" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
