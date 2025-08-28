'use client';

import { useState, useEffect, useRef } from 'react';
import { rituals } from '@/data/rituals';

interface Message {
  text: string;
  sender: 'user' | 'bot';
}

export default function Chatbot() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isChatOpen, setIsChatOpen] = useState(false);

  // Keep a ref for scrolling to top (newest message)
  const messagesStartRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isChatOpen) {
      setMessages([
        {
          text:
            '🙏 నమస్కారం! వాజసనేయీ సంధ్యా గురించి ఏమి తెలుసుకోవాలని ఉంది? దయచేసి "యాజ్ఞవల్క్య ప్రార్థన", "మానస స్నానము", "ప్రాణాయామము", "సంకల్పము", "మంత్రాచమనము", "సంధ్యావందనం", "ఆఘమర్షనము", "అర్ఘ్య ప్రదానము", "సంధ్యాతర్పణము", "సూర్యోపస్థానము", "ప్రదక్షిణ బ్రాహ్మణము", "గాయత్రీ జపము", "ప్రార్థనము", "నమస్కారము & న్యాసము", "ధ్యానము", "జపమంత్రము", "ముద్రలు", "గాయత్రీ తర్పణము", "దిగ్దేవతా నమస్కారము", "ఉద్వాసనము", "జపనివేదనము", "అభివాదనము", "శుభాకాంక్ష" లేదా "అంతిమ ప్రార్థన మరియు సమర్పణ" వంటి పేర్లతో ప్రయత్నించండి.',
          sender: 'bot',
        },
      ]);
    }
  }, [isChatOpen]);

  // Scroll to top (newest message) on messages change
  useEffect(() => {
    if (messagesStartRef.current) {
      messagesStartRef.current.scrollIntoView({ block: 'start', behavior: 'smooth' });
    }
  }, [messages]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMessage: Message = { text: input, sender: 'user' };
    setMessages((prev) => [userMessage, ...prev]); // prepend user message

    let botResponseText =
      '🙏 క్షమించండి, మీ ప్రశ్న అర్థం కాలేదు. దయచేసి "యాజ్ఞవల్క్య ప్రార్థన", "మానస స్నానము", "ప్రాణాయామము", "సంకల్పము", "మంత్రాచమనము", "సంధ్యావందనం", "ఆఘమర్షనము", "అర్ఘ్య ప్రదానము", "సంధ్యాతర్పణము", "సూర్యోపస్థానము", "ప్రదక్షిణ బ్రాహ్మణము", "గాయత్రీ జపము", "ప్రార్థనము", "నమస్కారము &న్యాసము", "ధ్యానము", "జపమంత్రము", "ముద్రలు", "గాయత్రీ తర్పణము", "దిగ్దేవతా నమస్కారము", "ఉద్వాసనము", "జపనివేదనము", "అభివాదనము", "శుభాకాంక్ష" లేదా "అంతిమ ప్రార్థన మరియు సమర్పణ" వంటి పేర్లతో ప్రయత్నించండి.';

    const normalizedInput = input.toLowerCase();

    for (const slug in rituals) {
      const ritual = rituals[slug];
      const normalizedTitle = ritual.title.toLowerCase();

      if (
        normalizedInput.includes(normalizedTitle) ||
        normalizedInput.includes(slug.toLowerCase())
      ) {
        botResponseText = `🕉️ **${ritual.title}**:\n\n${ritual.description}`;

        if (
          ritual.preliminaryVerses &&
          Array.isArray(ritual.preliminaryVerses) &&
          ritual.preliminaryVerses.length > 0
        ) {
          botResponseText += '\n\n**శ్లోకాలు ఉదాహరణలు:**\n';
          ritual.preliminaryVerses.slice(0, 2).forEach((verse) => {
            botResponseText += `\n- ${verse.verse.replace(/<\/?strong>/g, '')}`;
          });
        }
        break;
      }
    }

    const botResponse: Message = { text: botResponseText, sender: 'bot' };
    setTimeout(() => {
      setMessages((prev) => [botResponse, ...prev]); // prepend bot response
    }, 800);

    setInput('');
  };

  return (
    <>
      {/* Open Chat Button on LEFT */}
      {!isChatOpen && (
        <button
          onClick={() => setIsChatOpen(true)}
          className="fixed bottom-4 left-4 bg-[#b8860b] text-white w-12 h-12 rounded-full shadow-lg flex items-center justify-center text-2xl font-bold z-50 hover:bg-[#a97407] transition-colors"
          aria-label="Open Sanidhya chatbot"
        >
          ?
        </button>
      )}

      {/* Chat Panel */}
      {isChatOpen && (
        <div className="fixed top-0 left-0 h-full w-[320px] bg-[#fffaf0] dark:bg-zinc-800 rounded-r-lg shadow-2xl z-50 border-r border-yellow-800 flex flex-col">
          <div className="bg-[#8b4513] text-white px-4 py-3 font-semibold flex justify-between items-center">
            <span>🕉️ శ్లోకసహాయుడు</span>
            <button
              onClick={() => setIsChatOpen(false)}
              className="text-xl hover:text-yellow-200"
              aria-label="Close chatbot"
            >
              ×
            </button>
          </div>

          <div className="flex-1 p-3 overflow-y-auto flex flex-col gap-2 whitespace-pre-line">
            {/* Scroll target at the top for newest message */}
            <div ref={messagesStartRef} />
            {messages.map((msg, index) => (
              <div
                key={index}
                className={`p-2 rounded-lg max-w-[90%] ${
                  msg.sender === 'user'
                    ? 'bg-[#fddc9a] self-start text-left'
                    : 'bg-[#f0e1c2] self-start'
                }`}
                dangerouslySetInnerHTML={{ __html: msg.text }}
              />
            ))}
          </div>

          <form onSubmit={handleSendMessage} className="p-3 border-t border-yellow-800">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="w-full p-2 rounded-lg border border-yellow-600 text-sm bg-white text-gray-800 focus:outline-none focus:ring-2 focus:ring-yellow-500"
              placeholder="మీ ప్రశ్నను ఇక్కడ టైప్ చేయండి..."
              aria-label="Chat input"
              autoFocus
            />
          </form>
        </div>
      )}
    </>
  );
}
