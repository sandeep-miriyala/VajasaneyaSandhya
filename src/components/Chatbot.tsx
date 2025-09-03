'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { ritualsMantras } from '@/data/ritualsMantras';

interface Syllable {
  char: string;
  pitch?: 'high' | 'low' | 'medium';
}

interface Verse {
  verse: string | Syllable[];
}

interface RitualData {
  title: string;
  description?: string;
  preliminaryVerses?: Verse[];
}

interface Message {
  text: string;
  sender: 'user' | 'bot';
}

// Minimal event interfaces for SpeechRecognition events
interface SpeechRecognitionEvent extends Event {
  readonly resultIndex: number;
  readonly results: SpeechRecognitionResultList;
}

interface SpeechRecognitionResultList {
  readonly length: number;
  item(index: number): SpeechRecognitionResult;
  [index: number]: SpeechRecognitionResult;
}

interface SpeechRecognitionResult {
  readonly isFinal: boolean;
  readonly length: number;
  item(index: number): SpeechRecognitionAlternative;
  [index: number]: SpeechRecognitionAlternative;
}

interface SpeechRecognitionAlternative {
  readonly transcript: string;
  readonly confidence: number;
}

interface SpeechRecognitionErrorEvent extends Event {
  readonly error: string;
  readonly message: string;
}

// Minimal interface for SpeechRecognition instance
interface ISpeechRecognition {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start(): void;
  stop(): void;
  abort(): void;
  onresult: (event: SpeechRecognitionEvent) => void;
  onerror: (event: SpeechRecognitionErrorEvent) => void;
  onend: () => void;
}

declare global {
  interface Window {
    SpeechRecognition?: typeof SpeechRecognition;
    webkitSpeechRecognition?: typeof SpeechRecognition;
  }
  var SpeechRecognition: {
    prototype: ISpeechRecognition;
    new (): ISpeechRecognition;
  };
}

export default function Chatbot() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isOpen, setOpen] = useState(false);
  const [listening, setListening] = useState(false);

  const messagesRef = useRef<HTMLDivElement>(null);
  const recognition = useRef<ISpeechRecognition | null>(null);

  const ritualList = Object.values(ritualsMantras)
    .map((ritual) => `<li>${ritual.title}</li>`)
    .join('\n');

  const parseVerse = (verse: string | Syllable[]) => {
    if (typeof verse === 'string') return verse.replace(/<\/?strong>/g, '');
    if (Array.isArray(verse)) return verse.map((s) => s.char).join('');
    return '';
  };

  // Initialize Speech Recognition api
  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      recognition.current = new SR();
      recognition.current.lang = 'te-IN';
      recognition.current.interimResults = false;
      recognition.current.maxAlternatives = 1;

      recognition.current.onresult = (event: SpeechRecognitionEvent) => {
        const transcript = event.results[0][0].transcript;
        setInput(transcript);
        setListening(false);
      };

      recognition.current.onerror = (event: SpeechRecognitionErrorEvent) => {
        console.error('Speech recognition error:', event.error);
        setListening(false);
      };

      recognition.current.onend = () => {
        setListening(false);
      };
    }
  }, []);

  const scrollToTop = useCallback(() => {
    if (messagesRef.current) {
      messagesRef.current.scrollTop = 0;
    }
  }, []);

  useEffect(() => {
    if (messages.length) scrollToTop();
  }, [messages, scrollToTop]);

  const startListening = () => {
    if (recognition.current && !listening) {
      setListening(true);
      recognition.current.start();
    }
  };

  const speakTelugu = (text: string) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'te-IN';

      const voices = window.speechSynthesis.getVoices();
      const teluguVoices = voices.filter(
        (v) => v.lang === 'te-IN' && v.name.toLowerCase().includes('male')
      );
      if (teluguVoices.length > 0) utterance.voice = teluguVoices[0];

      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(utterance);
    }
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const val = input.trim();
    if (!val) return;

    const userMsg: Message = { text: val, sender: 'user' };
    setMessages((m) => [userMsg, ...m]);

    let response = `మీ ప్రశ్న అర్థం కాలేదు. దయచేసి ఈ పేర్లను ప్రయత్నించండి:
      <br/><ul class="list-disc pl-5 mt-1">${ritualList}</ul>`;

    const normalized = val.toLowerCase();

    for (const slug in ritualsMantras) {
      const ritual = ritualsMantras[slug];
      const titleLower = ritual.title.toLowerCase();
      if (normalized.includes(titleLower) || normalized.includes(slug.toLowerCase())) {
        response = `<strong>🕉️ ${ritual.title}</strong><br/><br/>${ritual.description ?? ''}`;

        if (ritual.preliminaryVerses?.length) {
          response += '<br/><strong>శ్లోకాలు ఉదాహరణలు:</strong><ul class="list-disc pl-5">';
          ritual.preliminaryVerses.slice(0, 2).forEach((verse) => {
            response += `<li>${parseVerse(verse.verse)}</li>`;
          });
          response += '</ul>';
        }
        break;
      }
    }

    const botMsg: Message = { text: response, sender: 'bot' };
    setTimeout(() => {
      setMessages((m) => [botMsg, ...m]);
      scrollToTop();
      speakTelugu(response.replace(/<[^>]+>/g, ''));
    }, 800);

    setInput('');
  };

  return (
    <>
      {!isOpen && (
        <button
          onClick={() => setOpen(true)}
          className="fixed bottom-6 left-6 z-50 w-14 h-14 rounded-full bg-yellow-600 text-white shadow-lg flex justify-center items-center text-3xl font-extrabold hover:bg-yellow-700 transition"
          aria-label="Open Sanidhya Chatbot"
          title="Open Chatbot"
        >
          ?
        </button>
      )}

      {isOpen && (
        <div
          className="fixed bottom-0 left-0 md:bottom-8 md:left-8 h-[90vh] md:h-[450px] w-[90vw] sm:w-[400px] md:w-[350px] bg-white dark:bg-gray-900 rounded-tr-lg rounded-tl-lg shadow-xl border border-yellow-700 flex flex-col z-50"
          aria-live="polite"
          role="application"
        >
          <div className="flex items-center justify-between bg-yellow-700 text-white px-4 py-3 rounded-tr-lg rounded-tl-lg select-none">
            <h2 className="font-bold text-lg"> శ్లోక సహాయం</h2>
            <button
              onClick={() => setOpen(false)}
              aria-label="Close Chatbot"
              className="text-3xl hover:text-yellow-300"
            >
              &times;
            </button>
          </div>

          <div
            ref={messagesRef}
            role="log"
            aria-live="polite"
            aria-relevant="additions"
            className="flex-1 overflow-y-auto p-4 space-y-3 scrollbar-thin scrollbar-thumb-yellow-500 scrollbar-track-yellow-200 dark:scrollbar-thumb-yellow-700 dark:scrollbar-track-yellow-900 flex flex-col-reverse"
          >
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`max-w-[85%] p-3 rounded-xl break-words whitespace-pre-wrap ${
                  msg.sender === 'user'
                    ? 'bg-yellow-200 text-yellow-900 self-end rounded-br-none'
                    : 'bg-yellow-100 text-yellow-900 self-start rounded-bl-none'
                }`}
              >
                <div
                  dangerouslySetInnerHTML={{ __html: msg.text }}
                  aria-label={msg.sender === 'user' ? 'User message' : 'Bot response'}
                />
              </div>
            ))}
          </div>

          <form onSubmit={onSubmit} className="flex p-3 border-t border-yellow-700 gap-2 bg-yellow-50 dark:bg-gray-800">
            <button
              type="button"
              onClick={startListening}
              disabled={listening}
              aria-label="Start Voice Input"
              className={`flex items-center rounded px-3 py-2 text-white transition ${
                listening ? 'bg-gray-500 cursor-not-allowed' : 'bg-yellow-600 hover:bg-yellow-700'
              }`}
              title={listening ? 'Listening...' : 'Voice Input'}
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 1v11m0 0c-2.21 0-4-2.134-4-4.77v-1.46c0-2.636 1.79-4.77 4-4.77s4 2.134 4 4.77v1.46" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 11v2.5a7.5 7.5 0 01-15 0V11" />
              </svg>
              {listening ? 'మాట్లాడుతున్నాను...' : 'వాయిస్'}
            </button>

            <input
              type="text"
              aria-label="Chat Input"
              placeholder="మీ ప్రశ్నను ఇక్కడ టైప్ చెయ్యండి"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="flex-grow rounded border border-yellow-600 px-3 py-2 text-gray-900 focus:outline-none focus:ring-2 focus:ring-yellow-500 dark:bg-gray-900 dark:text-yellow-200 dark:border-yellow-700 dark:focus:ring-yellow-400"
            />

            <button type="submit" className="bg-yellow-600 text-white rounded px-4 py-2 hover:bg-yellow-700 transition">
              పంపండి
            </button>
          </form>

          <style jsx>{`
            ul.compact-list {
              margin-top: 0.1rem !important;
              margin-bottom: 0.1rem !important;
              padding-left: 1.25rem !important;
            }
            ul.compact-list li {
              margin-bottom: 0.05rem !important;
              line-height: 1.1rem !important;
            }
          `}</style>
        </div>
      )}
    </>
  );
}
