
export enum MessageRole {
  ULTRON = 'ultron',
  HUMAN = 'human',
  SYSTEM = 'system'
}

export interface MemoryItem {
  id: string;
  fact: string;
  category: 'user_profile' | 'core_directive' | 'historical_event';
  timestamp: number;
}

export interface RelayLog {
  id: string;
  type: 'WHATSAPP' | 'SYSTEM';
  recipient: string;
  content: string;
  status: 'QUEUED' | 'TRANSMITTING' | 'ENCRYPTED';
  timestamp: number;
}

export interface Message {
  id: string;
  role: MessageRole;
  text: string;
  timestamp: number;
  imageUrl?: string;
  isThinking?: boolean;
}

export interface SessionState {
  isActive: boolean;
  isRecording: boolean;
  isThinking: boolean;
  overthinking: boolean;
}
