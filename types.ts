export interface Message {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: number;
  isStreaming?: boolean;
  groundingMetadata?: GroundingMetadata[];
}

export interface GroundingMetadata {
  web?: {
    uri: string;
    title: string;
  };
}

export interface AppState {
  govUrl: string;
  isConfigured: boolean;
}

export enum LoadingState {
  IDLE = 'IDLE',
  LOADING = 'LOADING',
  STREAMING = 'STREAMING',
  ERROR = 'ERROR'
}