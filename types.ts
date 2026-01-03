
export type TabType = 'home' | 'image-gen' | 'anime-gen' | 'story-gen' | 'pdf-tool' | 'library-view' | 'upscale' | 'kdp-hub' | 'book-creator' | 'knowledge' | 'license';
export type Language = 'en' | 'ar';
export type PlanType = 'Free' | 'Pro' | 'Premium';

export interface LibraryItem {
  id: string;
  title: string;
  type: 'uncolored' | 'colored' | 'book';
  content: string; 
  date: string;
  dimensions: {
    width: number;
    height: number;
    unit: 'cm' | 'in';
  };
  pages?: string[]; // For full books
  metadata?: KdpMetadata;
}

export interface KdpMetadata {
  title: string;
  description: string;
  keywords: string[];
}

export interface PromptTemplate {
  id: string;
  category: string;
  categoryAr: string;
  prompt: string;
  promptAr: string;
  icon: string;
}

export interface UserProfile {
  name: string;
  email: string;
  points: number;
  pointsMax: number;
  rolloverPoints: number;
  topupPoints: number;
  planType: PlanType;
  language: Language;
  referralCode: string;
  isLoggedIn: boolean;
  avatarUrl?: string;
  dailyGenerations: number;
}

export interface GenerationState {
  loading: boolean;
  error: string | null;
}
