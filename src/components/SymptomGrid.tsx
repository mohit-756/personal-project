import React from 'react';
import { cn } from '@/src/lib/utils';

interface SymptomDef {
  id: string;
  label: string;
  emoji: string;
}

interface SymptomCategory {
  name: string;
  symptoms: SymptomDef[];
}

const SYMPTOM_CATEGORIES: SymptomCategory[] = [
  {
    name: 'Pain',
    symptoms: [
      { id: 'cramps', label: 'Cramps', emoji: '⚡' },
      { id: 'headache', label: 'Headache', emoji: '🤕' },
      { id: 'back-pain', label: 'Back Pain', emoji: '🔙' },
      { id: 'breast-tenderness', label: 'Breast Tender', emoji: '💔' },
      { id: 'joint-pain', label: 'Joint Pain', emoji: '🦴' },
      { id: 'pelvic-pain', label: 'Pelvic Pain', emoji: '🌀' },
    ],
  },
  {
    name: 'Skin',
    symptoms: [
      { id: 'acne', label: 'Acne', emoji: '🔴' },
      { id: 'oily-skin', label: 'Oily Skin', emoji: '💧' },
      { id: 'dry-skin', label: 'Dry Skin', emoji: '🏜️' },
      { id: 'puffiness', label: 'Puffiness', emoji: '🫠' },
    ],
  },
  {
    name: 'Digestion',
    symptoms: [
      { id: 'bloating', label: 'Bloating', emoji: '🎈' },
      { id: 'nausea', label: 'Nausea', emoji: '🤢' },
      { id: 'diarrhea', label: 'Diarrhea', emoji: '🚽' },
      { id: 'constipation', label: 'Constipation', emoji: '🪨' },
      { id: 'appetite-loss', label: 'No Appetite', emoji: '🙅' },
      { id: 'appetite-gain', label: 'Extra Hungry', emoji: '🍩' },
    ],
  },
  {
    name: 'Energy',
    symptoms: [
      { id: 'fatigue', label: 'Fatigue', emoji: '😴' },
      { id: 'insomnia', label: 'Insomnia', emoji: '🌙' },
      { id: 'high-energy', label: 'High Energy', emoji: '⚡' },
      { id: 'brain-fog', label: 'Brain Fog', emoji: '🌫️' },
    ],
  },
  {
    name: 'Emotions',
    symptoms: [
      { id: 'calm', label: 'Calm', emoji: '😌' },
      { id: 'anxious', label: 'Anxious', emoji: '😰' },
      { id: 'sad', label: 'Sad', emoji: '😢' },
      { id: 'irritable', label: 'Irritable', emoji: '😤' },
      { id: 'emotional', label: 'Emotional', emoji: '🥺' },
      { id: 'confident', label: 'Confident', emoji: '😎' },
      { id: 'happy', label: 'Happy', emoji: '😊' },
      { id: 'depressed', label: 'Depressed', emoji: '💙' },
    ],
  },
  {
    name: 'Other',
    symptoms: [
      { id: 'spotting', label: 'Spotting', emoji: '🩸' },
      { id: 'clots', label: 'Clots', emoji: '🔴' },
      { id: 'chills', label: 'Chills', emoji: '🥶' },
      { id: 'sweating', label: 'Sweating', emoji: '🥵' },
      { id: 'dizziness', label: 'Dizziness', emoji: '💫' },
    ],
  },
];

interface SymptomGridProps {
  selected: string[];
  onChange: (selected: string[]) => void;
}

export function SymptomGrid({ selected, onChange }: SymptomGridProps) {
  const toggle = (id: string) => {
    if (selected.includes(id)) {
      onChange(selected.filter(s => s !== id));
    } else {
      onChange([...selected, id]);
    }
  };

  return (
    <div className="space-y-5">
      {SYMPTOM_CATEGORIES.map(cat => (
        <div key={cat.name}>
          <p className="text-xs font-semibold uppercase tracking-widest mb-2.5" style={{ color: 'var(--color-muted)' }}>
            {cat.name}
          </p>
          <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-6 gap-2">
            {cat.symptoms.map(s => {
              const isSelected = selected.includes(s.id);
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => toggle(s.id)}
                  className={cn(
                    'flex flex-col items-center gap-1 p-2.5 rounded-xl border transition-all cursor-pointer text-center',
                    isSelected
                      ? 'border-primary bg-primary/15 glow-primary'
                      : 'border-white/8 bg-surface hover:border-primary/40 hover:bg-surface-elevated'
                  )}
                  style={isSelected ? { borderColor: 'var(--color-primary)' } : {}}
                >
                  <span className="text-xl leading-none">{s.emoji}</span>
                  <span
                    className="text-[10px] leading-tight font-medium"
                    style={{ color: isSelected ? 'var(--color-primary)' : 'var(--color-muted)' }}
                  >
                    {s.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
