export interface Faq {
  id: string;
  question: string;
  answer: string;
  createdAt: any; // Firestore Timestamp
  updatedAt: any;
  authorId: string;
  authorEmail: string;
}

export interface CannedReply {
  id: string;
  title: string;
  content: string;
  createdAt: any;
  updatedAt: any;
  authorId: string;
  authorEmail: string;
}

export interface Review {
  id: string;
  platform: 'Facebook' | 'WhatsApp' | 'Other';
  customerName: string;
  comment: string;
  rating: number; // 1-5
  createdAt: any;
  updatedAt: any;
  authorId: string;
  authorEmail: string;
}

export interface Message {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}
