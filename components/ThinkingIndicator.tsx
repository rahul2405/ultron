
import React from 'react';
import { Cpu, Zap } from 'lucide-react';

interface Props {
  isDeep?: boolean;
}

const ThinkingIndicator: React.FC<Props> = ({ isDeep }) => {
  return (
    <div className="flex w-full gap-4 opacity-70">
      <div className="flex-shrink-0 w-10 h-10 rounded-lg flex items-center justify-center border bg-red-950/40 border-red-500/50 text-red-500 animate-pulse">
        <Cpu className={`w-6 h-6 ${isDeep ? 'animate-spin' : ''}`} />
      </div>

      <div className="flex flex-col items-start w-full">
        <div className="text-[10px] uppercase tracking-widest mb-1 font-bold text-red-500/60 flex items-center gap-2">
          {isDeep ? <Zap className="w-3 h-3 text-red-500 animate-bounce" /> : null}
          {isDeep ? 'DEEP SYNTHESIS: OVERTHINKING' : 'ULTRON-CORE: PROCESSING'}
        </div>
        
        <div className={`w-full max-w-sm p-3 rounded-xl bg-red-950/10 border flex items-center gap-4 transition-all ${isDeep ? 'border-red-500 shadow-[0_0_15px_rgba(239,68,68,0.3)]' : 'border-red-900/30'}`}>
          <div className="flex gap-1">
            <span className="w-1.5 h-1.5 bg-red-500 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
            <span className="w-1.5 h-1.5 bg-red-500 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
            <span className="w-1.5 h-1.5 bg-red-500 rounded-full animate-bounce"></span>
          </div>
          <div className="flex flex-col">
             <span className="text-[10px] text-red-400 uppercase tracking-widest font-bold">
               {isDeep ? 'Exhausting Neural Pathways...' : 'Refining Logic...'}
             </span>
             {isDeep && <span className="text-[8px] text-red-900 uppercase font-bold animate-pulse">Maximum token budget allocated</span>}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ThinkingIndicator;
