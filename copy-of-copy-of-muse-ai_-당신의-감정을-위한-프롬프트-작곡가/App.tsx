import React, { useState, useCallback, useMemo } from 'react';
import type { Emotion, EmotionSelection, Intent, AppState } from './types';
import Header from './components/Header';
import EmotionMixer from './components/EmotionMixer';
import IntentSelector from './components/IntentSelector';
import PromptDisplay from './components/PromptDisplay';
import Loader from './components/Loader';
import { generateMusicPrompt } from './services/geminiService';

const ALL_EMOTIONS: Emotion[] = [
  { name: '기쁨', color: 'bg-yellow-400', accentColor: 'text-yellow-300', gradientStop: 'from-yellow-400' },
  { name: '슬픔', color: 'bg-blue-500', accentColor: 'text-blue-300', gradientStop: 'from-blue-500' },
  { name: '분노', color: 'bg-red-600', accentColor: 'text-red-400', gradientStop: 'from-red-600' },
  { name: '희망', color: 'bg-green-400', accentColor: 'text-green-300', gradientStop: 'from-green-400' },
  { name: '공허함', color: 'bg-gray-500', accentColor: 'text-gray-400', gradientStop: 'from-gray-500' },
  { name: '불안', color: 'bg-purple-500', accentColor: 'text-purple-300', gradientStop: 'from-purple-500' },
  { name: '평온', color: 'bg-teal-400', accentColor: 'text-teal-200', gradientStop: 'from-teal-400' },
  { name: '피로', color: 'bg-indigo-700', accentColor: 'text-indigo-400', gradientStop: 'from-indigo-700' },
];

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>('mixing');
  const [selections, setSelections] = useState<EmotionSelection[]>([]);
  const [intent, setIntent] = useState<Intent | null>(null);
  const [prompt, setPrompt] = useState<string>('');
  const [error, setError] = useState<string>('');

  const handleGenerate = useCallback(async (selectedIntent: Intent) => {
    setIntent(selectedIntent);
    setAppState('generating');
    setError('');
    try {
      const result = await generateMusicPrompt(selections, selectedIntent);
      setPrompt(result);
      setAppState('finished');
    } catch (e) {
      console.error(e);
      setError('감정을 작곡하는 데 실패했습니다. 다시 시도해 주세요.');
      setAppState('selecting_intent');
    }
  }, [selections]);

  const handleNext = () => {
    if (selections.length > 0) {
      setAppState('selecting_intent');
    }
  };

  const handleReset = () => {
    setAppState('mixing');
    setSelections([]);
    setIntent(null);
    setPrompt('');
    setError('');
  };

  const backgroundStyle = useMemo(() => {
    if (selections.length === 0) {
      return { background: '#111827' }; // default bg-gray-900
    }
    const colorStops = selections.map(selection => {
      const emotion = ALL_EMOTIONS.find(e => e.name === selection.name);
      return `var(--tw-gradient-from-${emotion?.name.toLowerCase()}-500, ${emotion?.color.replace('bg-', 'from-')}) ${selection.intensity}%`;
    }).join(', ');

    // This is a bit of a trick to use Tailwind colors in a dynamic conic-gradient. We use CSS variables which we assume Tailwind sets up.
    // A more robust solution might need a mapping. For this, we'll construct the gradient with color names.
    const colors = selections.map(s => {
        const emotion = ALL_EMOTIONS.find(e => e.name === s.name);
        if(!emotion) return `gray`;
        return emotion.color.replace('bg-', '').split('-')[0];
    })
    
    // A simplified dynamic gradient
    if (selections.length === 1) {
       const emotion = ALL_EMOTIONS.find(e => e.name === selections[0].name);
       return { background: `radial-gradient(ellipse at center, ${emotion?.gradientStop.replace('from-','')}, #111827 70%)` };
    }
    
    const gradientColors = selections
        .map(s => {
            const emotion = ALL_EMOTIONS.find(e => e.name === s.name);
            return emotion ? emotion.gradientStop.split('-')[1] : 'gray';
        })
        .join(', ');
        
    return { background: `linear-gradient(to bottom right, ${selections.map(s => `var(--color-${s.name.toLowerCase()})`).join(', ')})` };

  }, [selections]);


  return (
    <div className="min-h-screen bg-gray-900 font-sans p-4 sm:p-6 lg:p-8 flex flex-col items-center transition-colors duration-1000" >
      <div className="w-full max-w-4xl mx-auto flex flex-col flex-grow">
        <Header />
        <main className="flex-grow flex flex-col items-center justify-center text-center mt-8">
          {appState === 'mixing' && (
            <EmotionMixer
              allEmotions={ALL_EMOTIONS}
              selections={selections}
              setSelections={setSelections}
              onNext={handleNext}
            />
          )}
          {appState === 'selecting_intent' && (
            <IntentSelector onSelect={handleGenerate} onBack={() => setAppState('mixing')} error={error}/>
          )}
          {appState === 'generating' && <Loader />}
          {appState === 'finished' && <PromptDisplay prompt={prompt} onReset={handleReset} />}
        </main>
      </div>
    </div>
  );
};

export default App;