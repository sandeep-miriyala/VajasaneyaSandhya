'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { ritualsMantras } from '@/data/ritualsMantras';
import { FaRegSmile, FaTimes, FaTrashAlt } from 'react-icons/fa';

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

  // Prepare list of rituals for quick suggestions
  const ritualList = Object.values(ritualsMantras)
    .map((ritual) => `<li>${ritual.title}</li>`)
    .join('\n');

  // On open, load message history or initialize welcome message
  useEffect(() => {
    if (isOpen) {
      const saved = localStorage.getItem(CHAT_HISTORY_KEY);
      if (saved) {
        setMessages(JSON.parse(saved));
      } else {
        setMessages([
          {
            text: ` నమస్కారం! ఆసక్తి ఉన్న అంశం ఎంచుకోండి:\n<br/><ul class="list-disc pl-5 mt-1">${ritualList}</ul>`,
            sender: 'bot',
          },
        ]);
      }
    } else {
      setMessages([]);
      localStorage.removeItem(CHAT_HISTORY_KEY);
    }
  }, [isOpen, ritualList]);

  // Save chat history into localStorage on messages change
  useEffect(() => {
    if (messages.length > 0) {
      localStorage.setItem(CHAT_HISTORY_KEY, JSON.stringify(messages));
    }
  }, [messages]);

  // Scroll smoothly to the newest message (top of reversed list)
  const scrollToTop = useCallback(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  useEffect(() => {
    scrollToTop();
  }, [messages, scrollToTop]);

  // Handle sending user input and generating response
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed) return;

    const userMsg: Message = { text: trimmed, sender: 'user' };
    setMessages((prev) => [userMsg, ...prev]);

    // Default reply with options
    let reply = ` నేను మీ ప్రశ్నకు సరైన సమాధానం ఇవ్వలేకపోయాను.
     క్రిందివిషయాలలో ఒకటి ఎంచుకోండి:\n<br/><ul class="list-disc pl-5 mt-1">${ritualList}</ul>`;

    const lowerInput = trimmed.toLowerCase();

    for (const slug in ritualsMantras) {
      const ritual = ritualsMantras[slug];
      if (ritual.title.toLowerCase().includes(lowerInput) || slug.toLowerCase().includes(lowerInput)) {
        reply = `<strong>🕉️ ${ritual.title}</strong><br/>${ritual.description ?? ''}`;
        break;
      }
    }

    const botMsg: Message = { text: reply, sender: 'bot' };

    setTimeout(() => {
      setMessages((prev) => [botMsg, ...prev]);
    }, 600);

    setInput('');
  };

  // Clear chat messages and localStorage data
  const handleClear = () => {
    setMessages([]);
    localStorage.removeItem(CHAT_HISTORY_KEY);
  };

  return (
    <>
      {/* Button to open chatbot */}
      {!isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label="Open chat"
          title="Open chat"
          className="fixed bottom-6 left-6 z-50 w-14 h-14 rounded-full bg-indigo-600 shadow-lg text-white flex items-center justify-center text-3xl hover:bg-indigo-700 transition"
        >
          <FaRegSmile />
        </button>
      )}

      {/* Chat window panel */}
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Chat with Ritual Assistant"
          className="fixed bottom-4 right-4 md:bottom-8 md:right-8 w-[90vw] max-w-[400px] h-[90vh] md:h-[600px] bg-white dark:bg-gray-900 rounded-xl shadow-xl flex flex-col border border-indigo-600 overflow-hidden"
        >
          {/* Header */}
          <header className="flex items-center justify-between bg-indigo-600 px-4 py-3 rounded-t-xl select-none">
            <h2 className="flex items-center gap-2 text-white text-xl font-semibold">
              <FaRegSmile /> సహాయం
            </h2>
            <div className="flex items-center gap-2">
              <button
                onClick={handleClear}
                aria-label="Clear chat history"
                title="Clear chat"
                className="text-white hover:text-indigo-200 p-2 rounded transition"
              >
                <FaTrashAlt size={20} />
              </button>
              <button
                onClick={() => setIsOpen(false)}
                aria-label="Close chat"
                title="Close chat"
                className="text-white hover:text-indigo-200 p-2 rounded transition"
              >
                <FaTimes size={20} />
              </button>
            </div>
          </header>

          {/* Messages */}
          <main
            ref={messagesEndRef}
            className="flex-1 overflow-y-auto p-4 flex flex-col-reverse space-y-4 scrollbar-thin scrollbar-thumb-indigo-500 scrollbar-track-indigo-100 dark:scrollbar-thumb-indigo-700 dark:scrollbar-track-gray-800"
            role="log"
            aria-live="polite"
          >
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`max-w-[75%] rounded-lg p-3 
                  ${msg.sender === 'user' ? 'bg-indigo-100 self-end text-indigo-900 rounded-br-none' : 'bg-indigo-200 self-start text-indigo-900 rounded-bl-none'}`}
              >
                <div dangerouslySetInnerHTML={{ __html: msg.text }} />
              </div>
            ))}
          </main>

          {/* Input form */}
          <form onSubmit={handleSubmit} className="flex border-t border-indigo-600 px-4 py-3 bg-indigo-50 dark:bg-indigo-900">
            <input
              type="text"
              placeholder="మీ సందేశం ఇక్కడ టైప్ చేయండి..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              required
              aria-label="Message input"
              className="flex-grow rounded px-3 py-2 border border-indigo-400 dark:border-indigo-700 text-indigo-900 dark:text-indigo-100 placeholder-indigo-500 dark:placeholder-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-600"
            />
            <button
              type="submit"
              className="ml-2 rounded bg-indigo-600 px-5 py-2 text-white font-semibold hover:bg-indigo-700 transition"
              aria-label="Send message"
            >
              పంపండి
            </button>
          </form>
        </div>
      )}
    </>
  );
}
