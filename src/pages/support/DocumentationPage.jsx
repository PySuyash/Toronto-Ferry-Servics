import React, { useState } from 'react';
import { BookOpen, FileCode2, FileText, Terminal } from 'lucide-react';
import { PublicLayout } from '../../components/layout/PublicLayout';

export const DocumentationPage = () => {
  const [activeDoc, setActiveDoc] = useState('report');

  return (
    <PublicLayout>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        <div>
          <div className="text-xs font-semibold text-[#164E73]">Internship Submission Documentation</div>
          <h1 className="mt-1 text-3xl font-bold text-[#12304A]">Project Report, EDA &amp; Handover Guide</h1>
          <p className="mt-1 text-sm text-[#657483]">
            Complete architectural documentation, simulated exploratory data analysis, and local deployment guide. Markdown source files are also included in <code className="font-mono text-xs">/docs/</code>.
          </p>
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setActiveDoc('report')}
            className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-md border ${
              activeDoc === 'report'
                ? 'bg-[#12304A] text-white border-[#12304A]'
                : 'bg-white text-[#12304A] border-slate-300'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>Project Report (18 Sections)</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveDoc('eda')}
            className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-md border ${
              activeDoc === 'eda'
                ? 'bg-[#12304A] text-white border-[#12304A]'
                : 'bg-white text-[#12304A] border-slate-300'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>Research Paper: EDA &amp; Insights</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveDoc('deployment')}
            className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-md border ${
              activeDoc === 'deployment'
                ? 'bg-[#12304A] text-white border-[#12304A]'
                : 'bg-white text-[#12304A] border-slate-300'
            }`}
          >
            <Terminal className="w-4 h-4" />
            <span>Deployment &amp; Handover</span>
          </button>
        </div>

        <article className="mt-6 civic-card bg-white border border-slate-200 rounded-lg p-6 sm:p-8 space-y-5 text-sm text-[#1B2935] leading-relaxed">
          {activeDoc === 'report' && (
            <>
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <h2 className="text-xl font-bold text-[#12304A]">A. Project Report: Real-Time Ferry Operations &amp; Passenger Management</h2>
                <span className="font-mono text-xs text-[#657483]">/docs/PROJECT_REPORT.md</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="font-bold text-[#12304A]">1–4. Problem &amp; Existing System Analysis</h3>
                  <p className="mt-1 text-xs text-[#657483]">
                    Legacy municipal park and ferry portals separate static timetable PDFs, route notices, and ticketing queues. This system consolidates public citizen services and internal marine dispatch into a unified SPA backed by centralized reactive state.
                  </p>
                </div>
                <div>
                  <h3 className="font-bold text-[#12304A]">5–7. Proposed System &amp; Target Users</h3>
                  <p className="mt-1 text-xs text-[#657483]">
                    Serves Citizens/Tourists, Operations Staff, Administrators, and Senior Management with role-tailored views, accessible navigation, EN/FR localization, and instant demo role switching.
                  </p>
                </div>
                <div>
                  <h3 className="font-bold text-[#12304A]">8–11. Requirements &amp; Architecture</h3>
                  <p className="mt-1 text-xs text-[#657483]">
                    Built with React, JavaScript (ES6+), JSX, Vite, Tailwind CSS, React Router, Lucide, and Recharts. Uses route-level lazy loading, semantic HTML, WCAG-focused contrast, and localStorage persistence with no mandatory external APIs.
                  </p>
                </div>
                <div>
                  <h3 className="font-bold text-[#12304A]">12–18. Data Model, Testing &amp; Conclusion</h3>
                  <p className="mt-1 text-xs text-[#657483]">
                    Normalized JavaScript data schemas govern routes, fleet vessels, schedules, capacity-checked bookings, passengers, alerts, parks, programs, permits, and events. Tested across desktop, tablet, and mobile layouts.
                  </p>
                </div>
              </div>
            </>
          )}

          {activeDoc === 'eda' && (
            <>
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <h2 className="text-xl font-bold text-[#12304A]">B. Research Paper: Exploratory Data Analysis &amp; Recommendations</h2>
                <span className="font-mono text-xs text-[#657483]">/docs/RESEARCH_PAPER_EDA.md</span>
              </div>
              <div className="p-3 rounded bg-[#2684B8]/10 border border-[#2684B8]/25 text-xs text-[#12304A]">
                <strong>Disclosure:</strong> All analytical findings below are computed from simulated demo data for academic/internship evaluation and do not represent official City of Toronto statistics.
              </div>
              <div className="space-y-3 text-xs text-[#657483]">
                <p>
                  <strong className="text-[#12304A]">Route-Wise Demand:</strong> Centre Island accounts for ~51% of simulated seasonal traffic, followed by Hanlan&apos;s Point (~24%), Ward&apos;s Island (~18%), and the Inter-Dock Shuttle (~7%).
                </p>
                <p>
                  <strong className="text-[#12304A]">Peak-Hour Bottlenecks:</strong> Demand peaks between 11:00 AM and 3:00 PM at ~84% fleet capacity utilization, indicating physical ticket-line congestion can be alleviated via Gate B digital QR passes.
                </p>
                <p>
                  <strong className="text-[#12304A]">Recommendations for PF&amp;R:</strong> (1) Expand Gate B express QR scanning for the 68.2% mobile user share, (2) set automated capacity threshold alerts for 220-seat vessels on Ward&apos;s Island, and (3) surface terminal accessibility notes directly inside step-by-step booking.
                </p>
              </div>
            </>
          )}

          {activeDoc === 'deployment' && (
            <>
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <h2 className="text-xl font-bold text-[#12304A]">C. Deployment &amp; Handover Guide</h2>
                <span className="font-mono text-xs text-[#657483]">/docs/DEPLOYMENT_AND_HANDOVER.md</span>
              </div>
              <div className="space-y-3 text-xs text-[#657483]">
                <div className="p-3 rounded bg-[#F5F7FA] border border-slate-200 font-mono text-[#12304A]">
                  <div>npm install</div>
                  <div>npm run dev</div>
                  <div>npm run build</div>
                </div>
                <p>
                  <strong className="text-[#12304A]">Demo Reset &amp; Persistence:</strong> Changes persist in <code className="font-mono">window.localStorage</code>. Evaluators can restore the original seed dataset anytime via <em>Switch Demo Role → Reset Demo Data</em> or inside the <em>Administration Console</em>.
                </p>
                <p>
                  <strong className="text-[#12304A]">Production Handover Note:</strong> Production deployment requires HTTPS, OAuth/SSO authentication, server-side RBAC validation, and replacing <code className="font-mono">localStorageService</code> with a persistent relational backend.
                </p>
              </div>
            </>
          )}

          <div className="pt-4 border-t border-slate-100 flex items-center gap-2 text-xs text-[#657483]">
            <FileCode2 className="w-4 h-4 text-[#13A89E]" />
            <span>Full unabridged Markdown reports are stored in the repository under <code className="font-mono">/docs/</code>.</span>
          </div>
        </article>
      </div>
    </PublicLayout>
  );
};
