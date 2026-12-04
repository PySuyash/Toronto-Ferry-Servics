import React from 'react';
import { Accessibility, Eye, Sparkles, Type, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const AccessibilityModal = () => {
  const { a11y, updateA11y, a11yModalOpen, setA11yModalOpen, t } = useApp();

  if (!a11yModalOpen) return null;

  const scales = [
    { id: 'sm', label: 'Small (14px)' },
    { id: 'md', label: 'Default (16px)' },
    { id: 'lg', label: 'Large (18px)' },
    { id: 'xl', label: 'Extra Large (20px)' },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#12304A]/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="a11y-modal-title"
    >
      <div className="civic-card w-full max-w-md rounded-lg bg-white border border-slate-200 shadow-xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 bg-[#F5F7FA]">
          <div className="flex items-center gap-2">
            <Accessibility className="w-5 h-5 text-[#12304A]" aria-hidden="true" />
            <h2 id="a11y-modal-title" className="text-base font-semibold text-[#12304A]">
              {t.accessibility} Settings
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setA11yModalOpen(false)}
            aria-label="Close accessibility settings"
            className="p-1.5 rounded text-slate-400 hover:text-slate-700 hover:bg-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-5">
          <div>
            <div className="flex items-center gap-2 text-sm font-semibold text-[#1B2935] mb-2">
              <Type className="w-4 h-4 text-[#2684B8]" aria-hidden="true" />
              <span>Display Text Size</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {scales.map((sc) => (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => updateA11y({ textScale: sc.id })}
                  className={`px-3 py-2 text-xs font-medium rounded border transition-colors ${
                    a11y.textScale === sc.id
                      ? 'bg-[#12304A] text-white border-[#12304A]'
                      : 'bg-white text-[#1B2935] border-slate-200 hover:bg-[#F5F7FA]'
                  }`}
                >
                  {sc.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between gap-4 pt-3 border-t border-slate-200">
            <div className="flex items-start gap-2.5">
              <Eye className="w-4 h-4 text-[#2684B8] mt-0.5 shrink-0" aria-hidden="true" />
              <div>
                <div className="text-sm font-semibold text-[#1B2935]">High Contrast Mode</div>
                <div className="text-xs text-[#657483]">Strengthens borders, focus outlines, and text contrast.</div>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={a11y.highContrast}
              onClick={() => updateA11y({ highContrast: !a11y.highContrast })}
              className={`px-3 py-1.5 text-xs font-semibold rounded border transition-colors whitespace-nowrap shrink-0 ${
                a11y.highContrast
                  ? 'bg-[#12304A] text-white border-[#12304A]'
                  : 'bg-white text-[#1B2935] border-slate-300'
              }`}
            >
              {a11y.highContrast ? 'Enabled' : 'Off'}
            </button>
          </div>

          <div className="flex items-center justify-between gap-4 pt-3 border-t border-slate-200">
            <div className="flex items-start gap-2.5">
              <Sparkles className="w-4 h-4 text-[#2684B8] mt-0.5 shrink-0" aria-hidden="true" />
              <div>
                <div className="text-sm font-semibold text-[#1B2935]">Reduce Motion</div>
                <div className="text-xs text-[#657483]">Disables transitions and animated map transitions.</div>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={a11y.reduceMotion}
              onClick={() => updateA11y({ reduceMotion: !a11y.reduceMotion })}
              className={`px-3 py-1.5 text-xs font-semibold rounded border transition-colors whitespace-nowrap shrink-0 ${
                a11y.reduceMotion
                  ? 'bg-[#12304A] text-white border-[#12304A]'
                  : 'bg-white text-[#1B2935] border-slate-300'
              }`}
            >
              {a11y.reduceMotion ? 'Enabled' : 'Off'}
            </button>
          </div>
        </div>

        <div className="px-5 py-3 border-t border-slate-200 bg-[#F5F7FA] flex items-center justify-between">
          <button
            type="button"
            onClick={() => updateA11y({ textScale: 'md', highContrast: false, reduceMotion: false })}
            className="text-xs font-medium text-[#164E73] hover:underline"
          >
            Reset Defaults
          </button>
          <button
            type="button"
            onClick={() => setA11yModalOpen(false)}
            className="px-4 py-1.5 text-xs font-semibold text-white bg-[#12304A] rounded hover:bg-[#164E73]"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
