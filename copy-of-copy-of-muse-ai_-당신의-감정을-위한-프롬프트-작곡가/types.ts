
export interface Emotion {
  name: string;
  color: string; // Tailwind bg color class e.g., 'bg-blue-500'
  accentColor: string; // Tailwind text/border color class e.g., 'text-blue-300'
  gradientStop: string; // for gradients e.g., 'from-blue-500'
}

export interface EmotionSelection {
  name: string;
  intensity: number; // 0-100
}

export type Intent = 'escape' | 'embrace';

export type AppState = 'mixing' | 'selecting_intent' | 'generating' | 'finished';
