export enum AIState {
    IDLE = 'IDLE',
    LISTENING = 'LISTENING',
    THINKING = 'THINKING',
    SPEAKING = 'SPEAKING',
}

export interface ChainOfReasonStep {
    id: string;
    step: string;
    description: string;
    confidence: number;
    status: 'pending' | 'active' | 'completed';
}

export interface MemoryNode {
    id: string;
    concept: string;
    connections: string[];
    activationLevel: number; // 0 to 1
}

export interface EthicsPrinciple {
    name: string;
    weight: number;
    description: string;
    status: 'safe' | 'warning' | 'critical';
}

// --- Dashboard Types ---
export type DashboardType = 'simple' | 'complex_system';

export interface DashboardMetric {
    label: string;
    value: string;
    trend?: string;
    status?: 'neutral' | 'positive' | 'negative';
}

export interface DashboardData {
    title: string;
    metrics: DashboardMetric[];
}

// Architecture Node
export interface ArchNode {
    id: string;
    label: string;
    type: 'frontend' | 'gateway' | 'service' | 'db' | 'external';
    status: 'healthy' | 'warning' | 'down';
}

// Transaction Step
export interface FlowStep {
    id: string;
    label: string;
    actor: string;
    status: 'completed' | 'processing' | 'pending' | 'failed';
    timestamp?: string;
}

export interface ComplexDashboardData {
    title: string;
    subtitle?: string;
    metrics: DashboardMetric[];
    architecture?: {
        layers: {
            name: string;
            nodes: ArchNode[];
        }[];
    };
    transactionFlow?: FlowStep[];
    alerts?: { time: string; message: string; type: 'info' | 'warning' | 'critical' }[];
}

export interface Message {
    id: string;
    sender: 'user' | 'ai' | 'system';
    text: string;
    timestamp: Date;
    attachment?: string; 
    dashboard?: ComplexDashboardData | DashboardData; // Updated to support complex data
}

export interface Reminder {
    id: string;
    task: string;
    dueTime: Date;
}

export interface Triad {
    delta: number;   
    infinity: number; 
    theta: number;    
}

export type ModuleType = 'core' | 'memory' | 'ethics' | 'reasoning' | 'creativity' | 'triad' | 'dashboard_full';

export interface SystemMetrics {
    cpuLoad: number;
    memoryUsage: number;
    emotionalState: string;
    selfConfidence: number;
}