
export enum CognitiveLoad {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH'
}

export interface User {
  id: string;
  email: string;
  name: string;
}

export interface TaskMetrics {
  taskId: string;
  taskType: string;
  completionTime: number; // in seconds
  scrollEvents: number;
  clickCount: number;
  idleTime: number; // in seconds
  avgScrollSpeed: number; // px per second
}

export interface SessionResult {
  sessionId: string;
  timestamp: string;
  tasks: TaskMetrics[];
  totalLoadScore: number;
  loadCategory: CognitiveLoad;
}

export interface AppState {
  user: User | null;
  currentStep: 'landing' | 'auth' | 'task' | 'processing' | 'dashboard';
  currentTaskIndex: number;
  sessionResults: SessionResult | null;
}
