'use client';

import { useState } from 'react';
import { useGenerate } from '@/hooks/useGenerate';

const SAMPLE_PROMPTS = [
  {
    title: 'YouTube Intro',
    text: 'Create a cinematic YouTube intro with fade and zoom animations. Show text "Welcome to My Channel" in bold white font, centered. Use a dark blue background. Duration: 5 seconds.',
    icon: '🎬',
  },
  {
    title: 'Kinetic Typography',
    text: 'Make kinetic typography for the phrase "Build Amazing Things". Each word appears one by one with a slide-up animation. Large bold text, white color, dark background. Duration: 8 seconds.',
    icon: '✍️',
  },
  {
    title: 'Emoji Reaction',
    text: 'Create an emoji reaction scene with a large fire emoji that bounces in, then text "Great Job!" fades in below it. Bright orange background. Duration: 4 seconds.',
    icon: '😊',
  },
  {
    title: 'Animated Subtitle',
    text: 'Create a subtitle-style animation with word-by-word highlighting. Text: "This is an animated subtitle demo with word highlighting." Each word pops as it appears. Dark background, white text. Duration: 6 seconds.',
    icon: '💬',
  },
  {
    title: 'Product Launch',
    text: 'Create a cinematic intro for a product launch. Start with a dark background, zoom in the text "Introducing" then fade to the main title "Product Name 2024" with a subtitle "The Future is Here". Use elegant fade and zoom transitions. Duration: 6 seconds.',
    icon: '🚀',
  },
  {
    title: 'Outro / End Screen',
    text: 'Create a YouTube outro sequence. Show "Thanks for Watching!" with a fade-in animation, then a smaller subtitle "Like & Subscribe" slides up from below. Dark background. Duration: 5 seconds.',
    icon: '🎞️',
  },
];

export function SamplePrompts() {
  const { generate, isLoading } = useGenerate();
  const [collapsed, setCollapsed] = useState(false);

  const handleUsePrompt = async (prompt: string) => {
    try {
      await generate(prompt);
    } catch {
      // Error is handled in PromptInput
    }
  };

  if (collapsed) {
    return (
      <div className="rounded-lg border border-neutral-800 bg-neutral-900 p-3">
        <button onClick={() => setCollapsed(false)} className="text-sm text-emerald-500 hover:text-emerald-400">
          + Show sample prompts
        </button>
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-neutral-800 bg-neutral-900 p-4">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-neutral-200">Sample Prompts</h3>
        <button onClick={() => setCollapsed(true)} className="text-xs text-neutral-600 hover:text-neutral-400">
          Hide
        </button>
      </div>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {SAMPLE_PROMPTS.map((sample) => (
          <button
            key={sample.title}
            onClick={() => handleUsePrompt(sample.text)}
            disabled={isLoading}
            className="flex gap-3 rounded-lg border border-neutral-800 bg-neutral-950 p-3 text-left transition-colors hover:border-neutral-600 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span className="mt-0.5 text-lg">{sample.icon}</span>
            <div className="min-w-0 flex-1">
              <h4 className="text-sm font-medium text-neutral-200">{sample.title}</h4>
              <p className="mt-0.5 line-clamp-2 text-xs text-neutral-500">{sample.text}</p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
