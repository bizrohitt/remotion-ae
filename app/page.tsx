'use client';

import { useState, type ReactNode } from 'react';
import { Sidebar, type Page } from '@/components/Sidebar';
import { LandingPage } from '@/components/LandingPage';
import { TimelineEditor } from '@/components/TimelineEditor';
import { AnimatedLogo } from '@/components/AnimatedLogo';
import { ScratchIcon, TemplateStartIcon, ImportIcon } from '@/components/AnimatedIcons';
import { PromptInput } from '@/components/PromptInput';
import { PreviewPlayer } from '@/components/PreviewPlayer';
import { CodePanel } from '@/components/CodePanel';
import { TemplateGallery } from '@/components/TemplateGallery';
import { RenderProgress as RenderProgressComponent } from '@/components/RenderProgress';
import { RenderQueue } from '@/components/RenderQueue';
import { SubtitleUploader } from '@/components/SubtitleUploader';
import { SubtitlePreview } from '@/components/SubtitlePreview';
import { SubtitleSettings } from '@/components/SubtitleSettings';
import { SamplePrompts } from '@/components/SamplePrompts';
import { TranscriptionUploader } from '@/components/TranscriptionUploader';
import { MediaUploader } from '@/components/MediaUploader';
import { useProjectStore } from '@/store/useProjectStore';
import { useRender } from '@/hooks/useRender';
import { useRenderStore } from '@/store/useRenderStore';
import { useGenerate } from '@/hooks/useGenerate';

const FEATURED = {
  tag: 'FEATURED',
  title: 'Product Launch',
  desc: 'Create world-class product launch videos',
  scenes: ['Scene-1', 'Scene-2', 'Scene-3', 'Scene-4', 'Scene-5'],
};

const QUICK_ACTIONS: { icon: ReactNode; title: string; desc: string; page: Page }[] = [
  { icon: <ScratchIcon />, title: 'Start from scratch', desc: 'Animate by chatting with AI', page: 'editor' },
  { icon: <TemplateStartIcon />, title: 'Start from a template', desc: 'Check out our template library', page: 'templates' },
  { icon: <ImportIcon />, title: 'Import from file', desc: 'Upload media or subtitles', page: 'home' },
];

export default function Page() {
  const [view, setView] = useState<'landing' | 'app'>('landing');
  const [activePage, setActivePage] = useState<Page>('home');
  const project = useProjectStore();
  const renderHook = useRender();
  const generateHook = useGenerate();
  const renderStore = useRenderStore();
  const scene = project.scene;

  if (view === 'landing') {
    return <LandingPage onGetStarted={() => setView('app')} />;
  }

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: 'var(--bg)' }}>
      {activePage === 'editor' ? (
        <TimelineEditor onBack={() => setActivePage('home')} />
      ) : (
        <>
          <Sidebar active={activePage} onNavigate={setActivePage} />
          <main className="flex-1 overflow-y-auto">
            {activePage === 'home' && <HomeScreen onNavigate={setActivePage} />}
            {activePage === 'templates' && <TemplatesScreen />}
            {activePage === 'projects' && <ProjectsScreen />}
            {activePage === 'downloads' && <DownloadsScreen />}
            {activePage === 'subtitles' && <SubtitlesScreen />}
            {activePage === 'code' && <CodeScreen />}
            {activePage === 'render' && <RenderScreen onNavigate={setActivePage} />}
          </main>
        </>
      )}
    </div>
  );
}

function HomeScreen({ onNavigate }: { onNavigate: (p: Page) => void }) {
  const project = useProjectStore();
  const generateHook = useGenerate();

  return (
    <div className="relative flex flex-col items-center px-8 py-12 animate-fade-up overflow-hidden">
      {/* Animated background orbs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-32 -left-32 h-96 w-96 rounded-full blur-3xl orb-float" style={{ background: 'color-mix(in srgb, var(--accent) 12%, transparent)' }} />
        <div className="absolute top-1/2 -right-24 h-80 w-80 rounded-full blur-3xl orb-float-delayed" style={{ background: 'color-mix(in srgb, var(--accent) 8%, transparent)' }} />
        <div className="absolute -bottom-20 left-1/3 h-72 w-72 rounded-full blur-3xl orb-float-slow" style={{ background: 'color-mix(in srgb, var(--accent) 10%, transparent)' }} />
      </div>

      {/* Animated Branding */}
      <div
        className="relative z-10 inline-flex items-center gap-2.5 mb-4 px-4 py-2 rounded-full"
        style={{ border: '1px solid var(--border)', background: 'var(--bg-alt)' }}
      >
        <AnimatedLogo size="h-5 w-5" />
        <span
          className="text-sm font-semibold"
          style={{
            color: 'var(--fg)',
            letterSpacing: '-0.01em',
          }}
        >
          Remotion AE
        </span>
      </div>

      {/* Greeting */}
      <h1 className="relative z-10 text-xl md:text-2xl font-semibold text-center mb-10" style={{ color: 'var(--fg)', letterSpacing: '-0.02em' }}>
        What are we creating today?
      </h1>

      {/* Main grid */}
      <div className="relative z-10 w-full max-w-5xl grid grid-cols-1 lg:grid-cols-[1.4fr_1fr] gap-5">
        {/* Featured card */}
        <button
          onClick={() => onNavigate('templates')}
          className="group relative overflow-hidden rounded-2xl text-left transition-all"
          style={{ background: 'var(--gradient)', minHeight: '340px' }}
          onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 12px 40px var(--accent-glow)'; }}
          onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none'; }}
        >
          {/* Scene preview area */}
          <div className="relative p-6 pb-0">
            <div className="rounded-xl overflow-hidden mb-4" style={{ background: 'rgba(255,255,255,0.15)', aspectRatio: '16/9' }}>
              <div className="flex items-center h-full px-6 gap-3">
                {FEATURED.scenes.map((s, i) => (
                  <div
                    key={s}
                    className="px-4 py-2 rounded-lg text-sm font-medium transition-all"
                    style={{
                      background: i === 3 ? 'rgba(255,255,255,0.9)' : 'rgba(255,255,255,0.2)',
                      color: i === 3 ? 'var(--accent)' : 'rgba(255,255,255,0.8)',
                      flex: i === 3 ? '1.5' : '1',
                      opacity: i > 4 ? 0.4 : 1,
                    }}
                  >
                    {s}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Bottom info */}
          <div className="absolute bottom-0 left-0 right-0 p-6">
            <span className="inline-block px-2.5 py-1 rounded-md text-[10px] font-bold tracking-wider uppercase mb-2" style={{ background: 'rgba(255,255,255,0.2)', color: 'white' }}>
              {FEATURED.tag}
            </span>
            <h3 className="text-xl font-semibold text-white mb-1">{FEATURED.title}</h3>
            <p className="text-sm text-white/70">{FEATURED.desc}</p>
          </div>

          {/* Arrow */}
          <div className="absolute bottom-6 right-6 h-10 w-10 rounded-full flex items-center justify-center text-white transition-transform group-hover:translate-x-1" style={{ background: 'rgba(255,255,255,0.15)' }}>
            →
          </div>
        </button>

        {/* Quick actions */}
        <div className="flex flex-col gap-4">
          {QUICK_ACTIONS.map((action) => (
            <button
              key={action.title}
              onClick={() => onNavigate(action.page)}
              className="group flex items-center gap-4 p-5 rounded-2xl text-left transition-all"
              style={{ background: 'var(--bg-alt)', border: '1px solid var(--border)' }}
              onMouseEnter={(e) => { e.currentTarget.style.borderColor = 'var(--border-strong)'; e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.boxShadow = 'var(--shadow-md)'; }}
              onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none'; }}
            >
              <div className="h-12 w-12 rounded-xl flex items-center justify-center text-lg flex-shrink-0" style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}>
                {action.icon}
              </div>
              <div>
                <p className="text-sm font-semibold mb-0.5" style={{ color: 'var(--fg)' }}>{action.title}</p>
                <p className="text-xs" style={{ color: 'var(--fg-muted)' }}>{action.desc}</p>
              </div>
              <span className="ml-auto text-sm opacity-0 group-hover:opacity-100 transition-opacity" style={{ color: 'var(--fg-muted)' }}>→</span>
            </button>
          ))}
        </div>
      </div>

      {/* Success banner */}
      {generateHook.scene && (
        <div
          className="relative z-10 w-full max-w-5xl flex items-center gap-4 p-4 mt-6 rounded-2xl animate-fade-in"
          style={{ background: 'var(--success-soft)', border: '1px solid color-mix(in srgb, var(--success) 30%, transparent)' }}
        >
          <span className="text-xl" style={{ color: 'var(--success)' }}>✓</span>
          <div className="flex-1">
            <p className="text-sm font-medium" style={{ color: 'var(--success)' }}>{generateHook.scene.meta.title}</p>
            <p className="text-xs" style={{ color: 'var(--fg-muted)' }}>{generateHook.scene.scenes.length} scene{generateHook.scene.scenes.length !== 1 ? 's' : ''} ready</p>
          </div>
          <button onClick={() => onNavigate('code')} className="px-4 py-2 rounded-xl text-sm font-medium text-white" style={{ background: 'var(--success)' }}>
            View →
          </button>
        </div>
      )}
    </div>
  );
}

function TemplatesScreen() {
  return (
    <div className="p-8 animate-fade-up">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold" style={{ color: 'var(--fg)' }}>Templates</h1>
        <p className="text-sm mt-1" style={{ color: 'var(--fg-muted)' }}>Pick a template to jumpstart your animation.</p>
      </div>
      <TemplateGallery />
    </div>
  );
}

function ProjectsScreen() {
  const project = useProjectStore();
  const scene = project.scene;

  return (
    <div className="p-8 animate-fade-up">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold" style={{ color: 'var(--fg)' }}>Projects</h1>
        <p className="text-sm mt-1" style={{ color: 'var(--fg-muted)' }}>Your saved projects.</p>
      </div>
      {scene ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="p-5 rounded-2xl transition-all" style={{ background: 'var(--bg-alt)', border: '1px solid var(--border)' }}>
            <p className="text-sm font-medium mb-2" style={{ color: 'var(--fg)' }}>{scene.meta.title}</p>
            <p className="text-xs" style={{ color: 'var(--fg-muted)' }}>{scene.scenes.length} scenes · {scene.meta.width}×{scene.meta.height}</p>
          </div>
        </div>
      ) : (
        <div className="text-center py-16 rounded-2xl" style={{ background: 'var(--bg-alt)', border: '1px dashed var(--border)' }}>
          <p className="text-sm" style={{ color: 'var(--fg-faint)' }}>No projects yet</p>
        </div>
      )}
    </div>
  );
}

function DownloadsScreen() {
  return (
    <div className="p-8 animate-fade-up">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold" style={{ color: 'var(--fg)' }}>Downloads</h1>
        <p className="text-sm mt-1" style={{ color: 'var(--fg-muted)' }}>Your rendered videos.</p>
      </div>
      <div className="text-center py-16 rounded-2xl" style={{ background: 'var(--bg-alt)', border: '1px dashed var(--border)' }}>
        <p className="text-sm" style={{ color: 'var(--fg-faint)' }}>No downloads yet</p>
      </div>
    </div>
  );
}

function SubtitlesScreen() {
  return (
    <div className="p-8 animate-fade-up">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold" style={{ color: 'var(--fg)' }}>Subtitles</h1>
        <p className="text-sm mt-1" style={{ color: 'var(--fg-muted)' }}>Upload SRT/VTT or transcribe audio.</p>
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-5">
          <section className="rounded-2xl p-5" style={{ background: 'var(--bg-alt)', border: '1px solid var(--border)' }}>
            <h2 className="text-xs font-semibold uppercase tracking-wider mb-4" style={{ color: 'var(--fg-faint)' }}>Transcription</h2>
            <TranscriptionUploader />
          </section>
          <section className="rounded-2xl p-5" style={{ background: 'var(--bg-alt)', border: '1px solid var(--border)' }}>
            <h2 className="text-xs font-semibold uppercase tracking-wider mb-4" style={{ color: 'var(--fg-faint)' }}>Upload</h2>
            <SubtitleUploader />
          </section>
          <section className="rounded-2xl p-5" style={{ background: 'var(--bg-alt)', border: '1px solid var(--border)' }}>
            <h2 className="text-xs font-semibold uppercase tracking-wider mb-4" style={{ color: 'var(--fg-faint)' }}>Style</h2>
            <SubtitleSettings />
          </section>
        </div>
        <div className="lg:col-span-2 rounded-2xl p-6" style={{ background: 'var(--bg-alt)', border: '1px solid var(--border)' }}>
          <h2 className="text-xs font-semibold uppercase tracking-wider mb-4" style={{ color: 'var(--fg-faint)' }}>Preview</h2>
          <SubtitlePreview />
        </div>
      </div>
    </div>
  );
}

function CodeScreen() {
  return (
    <div className="p-8 animate-fade-up">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold" style={{ color: 'var(--fg)' }}>Scene JSON</h1>
        <p className="text-sm mt-1" style={{ color: 'var(--fg-muted)' }}>Inspect the raw scene definition.</p>
      </div>
      <CodePanel />
    </div>
  );
}

function RenderScreen({ onNavigate }: { onNavigate: (p: Page) => void }) {
  const project = useProjectStore();
  const renderHook = useRender();
  const renderStore = useRenderStore();
  const scene = project.scene;

  const handleRender = async () => {
    if (!scene) return;
    try {
      await renderHook.render(scene, { outputFile: `./output/${project.title || 'render'}.mp4` });
    } catch (err) {
      console.error('Render failed:', err);
    }
  };

  return (
    <div className="p-8 animate-fade-up">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold" style={{ color: 'var(--fg)' }}>Render</h1>
        <p className="text-sm mt-1" style={{ color: 'var(--fg-muted)' }}>Export your scene as MP4.</p>
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-5">
          <section className="rounded-2xl p-6" style={{ background: 'var(--bg-alt)', border: '1px solid var(--border)' }}>
            <h2 className="text-xs font-semibold uppercase tracking-wider mb-4" style={{ color: 'var(--fg-faint)' }}>Settings</h2>
            {scene ? (
              <div className="space-y-3">
                {([
                  ['Scene', scene.meta.title],
                  ['Frames', scene.scenes.reduce((s, c) => s + c.durationFrames, 0)],
                  ['Resolution', `${scene.meta.width}×${scene.meta.height}`],
                  ['FPS', scene.meta.fps],
                ] as const).map(([label, value]) => (
                  <div key={label} className="flex items-center justify-between px-4 py-3 rounded-xl text-sm" style={{ background: 'var(--bg-muted)', border: '1px solid var(--border)' }}>
                    <span style={{ color: 'var(--fg-muted)' }}>{label}</span>
                    <span className="font-semibold" style={{ color: 'var(--fg)' }}>{String(value)}</span>
                  </div>
                ))}
                <button
                  onClick={handleRender}
                  disabled={renderHook.isLoading}
                  className="w-full py-3 rounded-xl text-sm font-medium text-white transition-all mt-2"
                  style={{ background: renderHook.isLoading ? 'var(--fg-muted)' : 'var(--accent)' }}
                >
                  {renderHook.isLoading ? 'Rendering…' : 'Start Render'}
                </button>
              </div>
            ) : (
              <div className="text-center py-12">
                <p className="text-sm mb-4" style={{ color: 'var(--fg-muted)' }}>Generate a scene first</p>
                <button onClick={() => onNavigate('home')} className="px-5 py-2.5 rounded-xl text-sm font-medium text-white" style={{ background: 'var(--accent)' }}>
                  Go to Home →
                </button>
              </div>
            )}
          </section>

          {(renderHook.isLoading || renderHook.progress) && (
            <section className="rounded-2xl p-6" style={{ background: 'var(--bg-alt)', border: '1px solid var(--border)' }}>
              <h2 className="text-xs font-semibold uppercase tracking-wider mb-4" style={{ color: 'var(--fg-faint)' }}>Progress</h2>
              <RenderProgressComponent progress={renderHook.progress} isActive={renderHook.isLoading} onCancel={renderHook.cancel} />
            </section>
          )}
        </div>

        <aside className="rounded-2xl p-6" style={{ background: 'var(--bg-alt)', border: '1px solid var(--border)' }}>
          <h2 className="text-xs font-semibold uppercase tracking-wider mb-4" style={{ color: 'var(--fg-faint)' }}>Queue</h2>
          <RenderQueue tasks={renderStore.recentJobs} />
        </aside>
      </div>
    </div>
  );
}
