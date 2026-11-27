import React, { useState, useEffect } from 'react';
import { Search, Maximize2, X, ChevronLeft, ChevronRight, ImageOff } from 'lucide-react';
import { LAB_SCREENSHOTS, ScreenshotItem } from '../data/labData';

const TASKS: Array<'All' | 'Task 1' | 'Task 2' | 'Task 3' | 'Task 4'> = [
  'All',
  'Task 1',
  'Task 2',
  'Task 3',
  'Task 4',
];

export const EvidenceGallery: React.FC = () => {
  const [taskFilter, setTaskFilter] = useState<'All' | 'Task 1' | 'Task 2' | 'Task 3' | 'Task 4'>(
    'All'
  );
  const [query, setQuery] = useState('');
  const [activeShot, setActiveShot] = useState<ScreenshotItem | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const filtered = LAB_SCREENSHOTS.filter((shot) => {
    const matchesTask = taskFilter === 'All' || shot.task === taskFilter;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      shot.title.toLowerCase().includes(q) ||
      shot.caption.toLowerCase().includes(q) ||
      shot.timestamp.includes(q);
    return matchesTask && matchesQuery;
  });

  useEffect(() => {
    if (!activeShot) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveShot(null);
      } else if (e.key === 'ArrowRight') {
        const idx = filtered.findIndex((s) => s.id === activeShot.id);
        if (idx >= 0 && idx < filtered.length - 1) setActiveShot(filtered[idx + 1]);
      } else if (e.key === 'ArrowLeft') {
        const idx = filtered.findIndex((s) => s.id === activeShot.id);
        if (idx > 0) setActiveShot(filtered[idx - 1]);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeShot, filtered]);

  const activeIdx = activeShot ? filtered.findIndex((s) => s.id === activeShot.id) : -1;

  return (
    <section aria-labelledby="evidence-heading" className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h2 id="evidence-heading" className="text-2xl font-semibold tracking-tight text-slate-900">
            Lab Execution Evidence
          </h2>
          <p className="mt-1 max-w-2xl text-sm text-slate-600">
            All 40 timestamped Google Cloud Console, Cloud Shell, and SSH terminal captures
            recorded during lab execution on Nov 27, 2026.
          </p>
        </div>

        <div
          role="group"
          aria-label="Filter screenshots by lab task"
          className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-slate-200 bg-white p-1"
        >
          {TASKS.map((task) => {
            const count =
              task === 'All'
                ? LAB_SCREENSHOTS.length
                : LAB_SCREENSHOTS.filter((s) => s.task === task).length;
            return (
              <button
                key={task}
                type="button"
                onClick={() => setTaskFilter(task)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                  taskFilter === task
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                {task} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Search Bar */}
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-sm">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search captures (e.g. ifconfig, privatenet, nic1)..."
            aria-label="Search lab screenshots"
            className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
          />
        </div>
        <span className="font-mono text-xs text-slate-500 tabular-nums">
          Showing {filtered.length} of {LAB_SCREENSHOTS.length} captures
        </span>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
          <p className="text-sm text-slate-600">No screenshots match your current search.</p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setTaskFilter('All');
            }}
            className="mt-3 rounded-lg border border-slate-200 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((shot) => {
            const hasFailed = failedImages[shot.id];
            return (
              <button
                key={shot.id}
                type="button"
                onClick={() => setActiveShot(shot)}
                className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white text-left transition-colors hover:border-slate-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
              >
                <div className="relative aspect-16/10 w-full overflow-hidden border-b border-slate-100 bg-slate-900">
                  {hasFailed ? (
                    <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-slate-100 p-4 text-slate-500">
                      <ImageOff className="h-5 w-5" aria-hidden="true" />
                      <span className="text-xs font-medium">{shot.title}</span>
                    </div>
                  ) : (
                    <img
                      src={shot.src}
                      alt={`${shot.title} — ${shot.caption}`}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedImages((prev) => ({ ...prev, [shot.id]: true }))
                      }
                      className="h-full w-full object-cover object-top transition-transform duration-200 group-hover:scale-[1.02]"
                    />
                  )}
                  <span className="absolute right-2.5 bottom-2.5 inline-flex items-center gap-1 rounded-md bg-slate-950/75 px-2 py-1 text-[11px] font-medium text-white opacity-0 transition-opacity group-hover:opacity-100">
                    <Maximize2 className="h-3 w-3" aria-hidden="true" />
                    Inspect
                  </span>
                </div>

                <div className="flex flex-1 flex-col p-4">
                  <div className="flex items-center gap-2 font-mono text-[11px] text-slate-500 tabular-nums">
                    <span>#{String(shot.index).padStart(2, '0')}</span>
                    <span aria-hidden="true">·</span>
                    <span>{shot.task}</span>
                    <span aria-hidden="true">·</span>
                    <span>{shot.timestamp}</span>
                  </div>
                  <h3 className="mt-1.5 font-display text-sm font-semibold text-slate-900">
                    {shot.title}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-600">
                    {shot.caption}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Lightbox Modal */}
      {activeShot && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeShot.title}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 sm:p-6"
          onClick={() => setActiveShot(null)}
        >
          <div
            className="flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-xl border border-slate-800 bg-slate-900 text-slate-100"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 border-b border-slate-800 px-5 py-3.5">
              <div>
                <div className="flex items-center gap-2 font-mono text-xs text-slate-400 tabular-nums">
                  <span>Capture #{String(activeShot.index).padStart(2, '0')}</span>
                  <span aria-hidden="true">·</span>
                  <span>{activeShot.task}</span>
                  <span aria-hidden="true">·</span>
                  <span>{activeShot.timestamp}</span>
                </div>
                <h3 className="mt-0.5 font-display text-base font-semibold text-white">
                  {activeShot.title}
                </h3>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={activeIdx <= 0}
                  onClick={() => activeIdx > 0 && setActiveShot(filtered[activeIdx - 1])}
                  aria-label="Previous screenshot"
                  className="rounded-lg border border-slate-700 p-2 text-slate-300 hover:bg-slate-800 disabled:opacity-40"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  disabled={activeIdx < 0 || activeIdx >= filtered.length - 1}
                  onClick={() =>
                    activeIdx < filtered.length - 1 && setActiveShot(filtered[activeIdx + 1])
                  }
                  aria-label="Next screenshot"
                  className="rounded-lg border border-slate-700 p-2 text-slate-300 hover:bg-slate-800 disabled:opacity-40"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setActiveShot(null)}
                  aria-label="Close lightbox"
                  className="rounded-lg border border-slate-700 p-2 text-slate-300 hover:bg-slate-800"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-auto bg-slate-950 p-3 sm:p-5">
              <img
                src={activeShot.src}
                alt={activeShot.title}
                referrerPolicy="no-referrer"
                className="mx-auto max-h-[68vh] w-auto rounded-lg border border-slate-800 object-contain"
              />
            </div>

            <div className="border-t border-slate-800 px-5 py-3 text-xs text-slate-300">
              {activeShot.caption}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
