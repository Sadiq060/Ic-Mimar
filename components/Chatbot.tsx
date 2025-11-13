import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage } from '../types';
import Spinner from './Spinner';

interface ChatbotProps {
  messages: ChatMessage[];
  onSubmit: (message: string) => void;
  isLoading: boolean;
  isDisabled: boolean;
}

const Chatbot: React.FC<ChatbotProps> = ({ messages, onSubmit, isLoading, isDisabled }) => {
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(scrollToBottom, [messages]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() && !isLoading && !isDisabled) {
      onSubmit(input);
      setInput('');
    }
  };

  return (
    <div className={`flex flex-col h-full bg-gray-50 rounded-lg p-4 transition-opacity duration-300 ${isDisabled ? 'opacity-50' : 'opacity-100'}`}>
      <div className="flex-1 overflow-y-auto mb-4 pr-2">
        <div className="flex flex-col space-y-4">
          {messages.map((msg, index) => (
            <div key={index} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-xs md:max-w-md lg:max-w-lg px-4 py-2 rounded-xl ${msg.role === 'user' ? 'bg-black text-white' : 'bg-gray-200 text-black'}`}>
                <p className="whitespace-pre-wrap">{msg.content}</p>
                {msg.links && msg.links.length > 0 && (
                  <div className="mt-2 border-t border-gray-300 pt-2">
                    <p className="text-sm font-bold text-black mb-1">Kaynaklar:</p>
                    <ul className="space-y-1">
                      {msg.links.map((link, i) => (
                        <li key={i}>
                          <a href={link.uri} target="_blank" rel="noopener noreferrer" className="text-sm text-black hover:underline break-all">
                            {link.title || link.uri}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex justify-start">
               <div className="max-w-xs md:max-w-md lg:max-w-lg px-4 py-2 rounded-xl bg-gray-200 text-black flex items-center">
                  <Spinner className="w-5 h-5 mr-2 text-black" />
                  <span>Düşünüyor...</span>
               </div>
            </div>
          )}
        </div>
        <div ref={messagesEndRef} />
      </div>
      <form onSubmit={handleSubmit} className="flex items-center">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={isDisabled ? "Başlamak için bir stil seçin" : "Halıyı mavi yap..."}
          className="flex-1 bg-white border border-gray-300 rounded-l-lg p-3 focus:outline-none focus:ring-2 focus:ring-black text-gray-800 placeholder-gray-500"
          disabled={isLoading || isDisabled}
        />
        <button type="submit" className="bg-black text-white px-6 py-3 rounded-r-lg font-semibold hover:bg-gray-800 transition-colors disabled:bg-gray-500" disabled={isLoading || isDisabled}>
          Gönder
        </button>
      </form>
    </div>
  );
};

export default Chatbot;