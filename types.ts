export interface GroundingChunk {
    web?: {
        uri?: string;
        title?: string;
    };
    maps?: {
        uri?: string;
        title?: string;
        source?: string;
    };
}

export interface SchoolData {
    schoolName: string;
    markdownReport: string;
    groundingChunks: GroundingChunk[];
}

export interface Message {
    role: 'user' | 'model';
    text: string;
    isThinking?: boolean;
}