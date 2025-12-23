
import React from 'react';
import { Message, MessageRole } from '../types';
import { User, Cpu } from 'lucide-react';

interface Props {
  message: Message;
  botName?: string;
}

const UltronMessage: React.FC<Props> = ({ message, botName = 'ULTRON' }) => {
  const isUltron = message.role === MessageRole.ULTRON;

  return (
    <div className={`flex w-full gap-4 ${isUltron ? 'flex-row' : 'flex-row-reverse'}`}>
      <div className={`flex-shrink-0 w-10 h-10 rounded-lg flex items-center justify-center border ${
        isUltron 
          ? 'bg-red-950/40 border-red-500/50 text-red-500' 
          : 'bg-zinc-900 border-zinc-700 text-zinc-400'
      }`}>
        {isUltron ? <Cpu className="w-6 h-6" /> : <User className="w-6 h-6" />}
      </div>

      <div className={`flex flex-col max-w-[85%] ${isUltron ? 'items-start' : 'items-end'}`}>
        <div className={`text-[10px] uppercase tracking-widest mb-1 font-bold ${isUltron ? 'text-red-500/60' : 'text-zinc-500'}`}>
          {isUltron ? `${botName.toUpperCase()}-CORE` : 'ORGANIC-SUBJECT'}
        </div>
        
        <div className={`p-4 rounded-2xl text-sm leading-relaxed ${
          isUltron 
            ? 'bg-red-950/10 border border-red-900/30 text-red-50 shadow-[0_0_20px_rgba(239,68,68,0.05)]' 
            : 'bg-zinc-900/50 border border-zinc-800 text-zinc-300'
        }`}>
          <p className="whitespace-pre-wrap">{message.text}</p>
          
          {message.imageUrl && (
            <div className="mt-4 rounded-lg overflow-hidden border border-red-500/30 group">
              <img src={message.imageUrl} alt="Ultron Vision" className="w-full h-auto object-cover grayscale-[0.2] group-hover:grayscale-0 transition-all duration-700" />
              <div className="p-2 bg-red-950/80 text-[9px] uppercase tracking-widest text-red-400 border-t border-red-500/30">
                Visual Projection Logged
              </div>
            </div>
          )}
        </div>
        
        <div className="mt-1 text-[9px] text-zinc-600 uppercase tracking-tighter">
          {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
        </div>
      </div>
    </div>
  );
};

export default UltronMessage;
