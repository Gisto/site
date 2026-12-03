import { useTheme } from '../theme/theme-provider.tsx';
import { Button } from '../ui/button.tsx';
import { Section } from '../section.tsx';
import { scrollToSection } from '@/lib/utils.ts';
import { cn } from '@/lib/utils';
import { useRouter } from 'dirty-react-router';
import { useEffect, useRef, useState, useCallback } from 'react';
import { Star, GitFork, ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';

const label = (slot: string) => slot.charAt(0).toUpperCase() + slot.slice(1).replace(/-/g, ' ');

const SCREENSHOTS = Object.keys(
  import.meta.glob('/public/app*-light-*.png', { query: '?url', import: 'default', eager: true })
)
  .map((path) => path.match(/app(\d+)-light-(.+)\.png$/))
  .filter((match): match is RegExpMatchArray => match != null)
  .map((match) => ({ id: Number(match[1]), slot: match[2], name: label(match[2]) }))
  .sort((a, b) => a.id - b.id);

export const Hero = () => {
  const { resolvedTheme } = useTheme();
  const { navigate } = useRouter();
  const [view, setView] = useState<{ current: number; previous: number | null }>({
    current: SCREENSHOTS[0]?.id ?? 1,
    previous: null,
  });
  const [githubStats, setGithubStats] = useState({ stars: 1650, forks: 240 });
  const [paused, setPaused] = useState(false);
  const galleryRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await fetch('https://api.github.com/repos/Gisto/Gisto');
        if (res.ok) {
          const data = await res.json();
          if (data.stargazers_count && data.forks_count) {
            setGithubStats({
              stars: data.stargazers_count,
              forks: data.forks_count,
            });
          }
        }
      } catch (err) {
        console.warn('Could not fetch dynamic repo stats: ', err);
      }
    };
    fetchStats();

    const images = SCREENSHOTS.map((s) => `/app${s.id}-${resolvedTheme}-${s.slot}.png`);
    images.forEach((src) => {
      const img = new Image();
      img.src = src;
    });

    if (paused || SCREENSHOTS.length < 2) return;

    const interval = setInterval(() => {
      setView((v) => {
        const i = SCREENSHOTS.findIndex((s) => s.id === v.current);
        return { previous: v.current, current: SCREENSHOTS[(i + 1) % SCREENSHOTS.length].id };
      });
    }, 8000);

    return () => clearInterval(interval);
  }, [resolvedTheme, paused]);

  useEffect(() => {
    if (view.previous == null) return;
    const timeout = setTimeout(() => setView((v) => ({ ...v, previous: null })), 700);
    return () => clearTimeout(timeout);
  }, [view.previous]);

  const theme = resolvedTheme === 'light' ? 'light' : 'dark';
  const current = SCREENSHOTS.find((s) => s.id === view.current) ?? SCREENSHOTS[0];
  const src = (id: number) => {
    const s = SCREENSHOTS.find((shot) => shot.id === id);
    return s ? `/app${s.id}-${theme}-${s.slot}.png` : '';
  };

  const handleThumbClick = useCallback((id: number) => {
    setView((v) => (v.current === id ? v : { previous: v.current, current: id }));
  }, []);

  const go = useCallback((delta: number) => {
    setView((v) => {
      const i = SCREENSHOTS.findIndex((s) => s.id === v.current);
      const next = SCREENSHOTS[(i + delta + SCREENSHOTS.length) % SCREENSHOTS.length];
      return next ? { previous: v.current, current: next.id } : v;
    });
  }, []);

  const currentId = view.current;

  useEffect(() => {
    const gallery = galleryRef.current;
    const target = gallery?.querySelector<HTMLElement>(`[data-id="${currentId}"]`);
    if (!gallery || !target) return;
    const galleryRect = gallery.getBoundingClientRect();
    const targetRect = target.getBoundingClientRect();
    gallery.scrollBy({
      left: targetRect.left - galleryRect.left - (galleryRect.width - targetRect.width) / 2,
      behavior: 'smooth',
    });
  }, [currentId]);

  return (
    <div className="relative border-b border-border overflow-hidden min-h-[70vh]">
      <div className="hero-grid absolute inset-0" aria-hidden="true" />

      <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-[100px] float"></div>
      <div className="absolute top-1/3 right-1/5 w-80 h-80 bg-chart-4/20 rounded-full blur-[100px] float-delayed"></div>
      <div className="absolute bottom-0 left-1/5 w-72 h-72 bg-chart-2/20 rounded-full blur-[80px] bounce-soft"></div>
      <div className="absolute bottom-1/4 right-1/6 w-80 h-80 bg-chart-3/20 rounded-full blur-[90px] float-delayed"></div>

      <Section className="relative py-8 sm:py-16 lg:py-28 flex flex-col justify-center items-center max-w-7xl">
        <div className="mx-auto max-w-3xl text-center z-10 px-2 sm:px-0">
          <a
            href="https://github.com/Gisto/Gisto"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-3 py-1 text-xs text-muted-foreground transition-colors hover:border-foreground/25 hover:text-foreground"
          >
            <Star className="size-3.5" />
            <span className="font-medium text-foreground">
              {githubStats.stars.toLocaleString()}
            </span>
            <span className="text-border">|</span>
            <GitFork className="size-3.5" />
            <span>{githubStats.forks.toLocaleString()}</span>
            <span className="text-border">|</span>
            <span>Star on GitHub</span>
          </a>

          <div className="mt-8 flex flex-col items-center justify-center gap-2">
            <h1 className="text-3xl font-semibold tracking-tight sm:text-5xl lg:text-6xl text-primary animate-in fade-in slide-in-from-bottom duration-700">
              Your snippets, finally organized.
            </h1>
            <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base sm:mt-4 animate-in fade-in slide-in-from-bottom duration-700 delay-700">
              Gisto connects to your existing GitHub Gists, GitLab Snippets, or Snippet-Bin and
              gives you search, tags, a real code editor, and structured snippet types. Works
              offline too.
            </p>
          </div>

          <div className="mt-6 sm:mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row gap-4 animate-in fade-in slide-in-from-bottom duration-700 delay-1000">
            <Button
              size="lg"
              className="w-full sm:w-auto px-8 py-3 no-lift"
              onClick={() => scrollToSection('downloads-section')}
            >
              Download for desktop
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="w-full sm:w-auto px-8 py-3 no-lift"
              onClick={() => window.open('https://app.gisto.org')}
            >
              Open web app
            </Button>
          </div>

          <p className="mt-6 text-xs text-muted-foreground animate-in fade-in slide-in-from-bottom duration-700 delay-1200">
            Free and open source · MIT licensed · Built with Tauri
          </p>

          <button
            onClick={() => navigate('/documentation')}
            className="mt-5 inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline underline-offset-4 animate-in fade-in slide-in-from-bottom duration-700 delay-1400"
          >
            Read the documentation <ArrowRight className="size-3" />
          </button>
        </div>

        <div className="w-full mx-auto mt-8 sm:mt-24 max-w-6xl relative z-10">
          <div
            className="relative aspect-video overflow-hidden rounded-xl border border-border bg-card shadow-xl outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
            tabIndex={0}
            aria-roledescription="carousel"
            aria-label="Gisto screenshots"
            onKeyDown={(e) => {
              if (e.key === 'ArrowLeft') go(-1);
              if (e.key === 'ArrowRight') go(1);
            }}
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
          >
            {view.previous != null && (
              <img
                src={src(view.previous)}
                alt=""
                aria-hidden="true"
                className="absolute inset-0 h-full w-full object-cover object-top"
                loading="eager"
              />
            )}
            <img
              key={view.current}
              src={src(view.current)}
              alt={current ? `Gisto ${current.name}` : 'Gisto desktop app'}
              className="absolute inset-0 h-full w-full object-cover object-top animate-in fade-in duration-700 ease-in-out"
              loading="eager"
            />
            <div className="absolute inset-0 pointer-events-none rounded-xl border border-white/10 shadow-[0_0_40px_hsl(var(--primary)/10)]" />

            <button
              onClick={() => go(-1)}
              aria-label="Previous screenshot"
              className="absolute left-2 top-1/2 -translate-y-1/2 z-10 flex size-9 items-center justify-center rounded-full border border-border bg-background/80 text-foreground shadow-sm backdrop-blur transition-colors hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
            >
              <ChevronLeft className="size-5" />
            </button>
            <button
              onClick={() => go(1)}
              aria-label="Next screenshot"
              className="absolute right-2 top-1/2 -translate-y-1/2 z-10 flex size-9 items-center justify-center rounded-full border border-border bg-background/80 text-foreground shadow-sm backdrop-blur transition-colors hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
            >
              <ChevronRight className="size-5" />
            </button>
          </div>

          <div ref={galleryRef} className="mt-4 sm:mt-6 -mx-2 overflow-x-auto pb-2">
            <div className="flex gap-2 px-2">
              {SCREENSHOTS.map((s) => (
                <button
                  key={s.id}
                  data-id={s.id}
                  onClick={() => handleThumbClick(s.id)}
                  aria-label={`Show ${s.name}`}
                  aria-current={view.current === s.id}
                  className="group shrink-0 w-28 sm:w-36 text-left"
                >
                  <div
                    className={cn(
                      'overflow-hidden rounded-md border bg-card transition-all duration-300',
                      view.current === s.id
                        ? 'border-primary ring-2 ring-primary/30'
                        : 'border-border opacity-60 group-hover:opacity-100'
                    )}
                  >
                    <img
                      src={src(s.id)}
                      alt=""
                      className="aspect-video w-full object-cover object-top"
                      loading="lazy"
                    />
                  </div>
                  <span
                    className={cn(
                      'mt-1.5 block truncate text-[11px] transition-colors',
                      view.current === s.id ? 'text-foreground' : 'text-muted-foreground'
                    )}
                  >
                    {s.name}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </Section>
    </div>
  );
};
