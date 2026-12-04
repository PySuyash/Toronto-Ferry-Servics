import React, { useState } from 'react';
import { Accessibility, CheckCircle2, ChevronDown, ChevronUp, Mail } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { PublicLayout } from '../../components/layout/PublicLayout';
import { StatusLabel } from '../../components/common/StatusLabel';
import { isValidEmail } from '../../utils/formatters';

const FAQS = [
  {
    category: 'Ferry Operations',
    q: 'How early should passengers arrive at Jack Layton Ferry Terminal?',
    a: 'During peak midday hours (10:30 AM – 2:00 PM), passengers should arrive 25 minutes prior to departure. Pre-booked digital QR ticket holders may proceed directly to Gate B express scanning.',
  },
  {
    category: 'Ferry Operations',
    q: 'Can bicycles and strollers be brought aboard Toronto Island ferries?',
    a: 'Yes. All active municipal vessels include bicycle stern staging racks and level boarding aprons for strollers. Please dismount bikes inside terminal gates.',
  },
  {
    category: 'Booking & Tickets',
    q: 'What happens if I cancel a ferry booking in this system?',
    a: 'Cancelling a confirmed booking immediately restores the reserved seats back to the sailing’s remaining vessel capacity. All transactions in this portal are simulated demo records.',
  },
  {
    category: 'Accessibility',
    q: 'What accessibility accommodations exist at the terminals?',
    a: 'All 4 Island and Mainland terminals feature step-free boarding gangways, tactile paving, accessible washrooms, and Gate A priority boarding lanes.',
  },
];

export const SupportPage = () => {
  const { db, submitContact, setA11yModalOpen } = useApp();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [department, setDepartment] = useState('Ferry Operations');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(null);
  const [openFaq, setOpenFaq] = useState(0);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    if (!name.trim() || !subject.trim() || !message.trim()) {
      setError('Please complete all required fields.');
      return;
    }
    if (!isValidEmail(email)) {
      setError('Please provide a valid email address.');
      return;
    }
    const created = submitContact({ name, email, department, subject, message });
    setSent(created);
    setName('');
    setEmail('');
    setSubject('');
    setMessage('');
  };

  return (
    <PublicLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div>
          <div className="text-xs font-semibold text-[#164E73]">Citizen Services &amp; Accessibility Desk</div>
          <h1 className="mt-1 text-3xl font-bold text-[#12304A]">Contact &amp; Support</h1>
          <p className="mt-1 text-sm text-[#657483] max-w-2xl">
            Submit an inquiry to Toronto PF&amp;R Ferry &amp; Parks Support (Demo), review frequently asked questions, or adjust accessibility preferences.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Contact Form */}
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-6 civic-card bg-white border border-slate-200 rounded-lg p-6 space-y-4"
          >
            <div className="flex items-center gap-2">
              <Mail className="w-5 h-5 text-[#2684B8]" />
              <h2 className="text-lg font-bold text-[#12304A]">Send a Support Inquiry (Demo)</h2>
            </div>

            {error && <p className="text-xs text-[#D94848] font-medium">{error}</p>}
            {sent && (
              <div className="p-3 rounded bg-[#16865C]/10 border border-[#16865C]/30 text-xs text-[#16865C] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>
                  Demo inquiry received for <strong>{sent.department}</strong> ({sent.subject}).
                </span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label htmlFor="c-name" className="block font-semibold text-[#12304A] mb-1">
                  Your Name *
                </label>
                <input
                  id="c-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md"
                />
              </div>
              <div>
                <label htmlFor="c-email" className="block font-semibold text-[#12304A] mb-1">
                  Email Address *
                </label>
                <input
                  id="c-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label htmlFor="c-dept" className="block font-semibold text-[#12304A] mb-1">
                  Department
                </label>
                <select
                  id="c-dept"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md bg-white"
                >
                  <option value="Ferry Operations">Ferry Operations</option>
                  <option value="Ticketing & Refunds">Ticketing &amp; Refunds</option>
                  <option value="Parks & Trails">Parks &amp; Trails</option>
                  <option value="Recreation Programs">Recreation Programs</option>
                  <option value="Accessibility Services">Accessibility Services</option>
                </select>
              </div>
              <div>
                <label htmlFor="c-subj" className="block font-semibold text-[#12304A] mb-1">
                  Subject *
                </label>
                <input
                  id="c-subj"
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md"
                />
              </div>
            </div>

            <div className="text-xs">
              <label htmlFor="c-msg" className="block font-semibold text-[#12304A] mb-1">
                Message *
              </label>
              <textarea
                id="c-msg"
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-md"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 text-xs font-semibold text-white bg-[#12304A] hover:bg-[#164E73] rounded-md"
            >
              Submit Inquiry (Demo)
            </button>

            {db.contactSubmissions.length > 0 && (
              <div className="pt-4 border-t border-slate-100">
                <div className="text-xs font-semibold text-[#12304A] mb-2">Recent Demo Inquiries</div>
                <div className="space-y-2">
                  {db.contactSubmissions.slice(0, 3).map((item) => (
                    <div key={item.id} className="p-2.5 rounded bg-[#F5F7FA] border border-slate-200 text-xs flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="font-semibold text-[#1B2935] truncate">{item.subject}</div>
                        <div className="text-[#657483] truncate">
                          {item.department} · {item.submittedAt}
                        </div>
                      </div>
                      <StatusLabel status={item.status} />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </form>

          {/* FAQs & Accessibility Support */}
          <div className="lg:col-span-6 space-y-6">
            <div className="civic-card bg-white border border-slate-200 rounded-lg p-6">
              <h2 className="text-lg font-bold text-[#12304A] mb-4">Frequently Asked Questions</h2>
              <div className="divide-y divide-slate-200">
                {FAQS.map((faq, idx) => {
                  const isOpen = openFaq === idx;
                  return (
                    <div key={faq.q} className="py-3 first:pt-0 last:pb-0">
                      <button
                        type="button"
                        onClick={() => setOpenFaq(isOpen ? null : idx)}
                        aria-expanded={isOpen}
                        className="w-full text-left flex items-center justify-between gap-3 py-1"
                      >
                        <div>
                          <div className="text-[11px] font-semibold text-[#2684B8]">{faq.category}</div>
                          <div className="text-sm font-semibold text-[#12304A]">{faq.q}</div>
                        </div>
                        {isOpen ? <ChevronUp className="w-4 h-4 shrink-0" /> : <ChevronDown className="w-4 h-4 shrink-0" />}
                      </button>
                      {isOpen && <p className="mt-2 text-xs text-[#657483] leading-relaxed">{faq.a}</p>}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="civic-card bg-[#12304A] text-white rounded-lg p-6">
              <div className="flex items-center gap-2">
                <Accessibility className="w-5 h-5 text-[#13A89E]" />
                <h2 className="text-lg font-bold">Accessibility &amp; Terminal Assistance</h2>
              </div>
              <p className="mt-2 text-xs text-slate-300 leading-relaxed">
                All municipal ferry terminals provide step-free ramps, Gate A priority boarding, and visual/audio schedule displays. Customize portal contrast, text scaling, and reduced motion anytime.
              </p>
              <button
                type="button"
                onClick={() => setA11yModalOpen(true)}
                className="mt-4 px-4 py-2 text-xs font-semibold bg-[#13A89E] hover:bg-[#0f8b83] text-white rounded-md"
              >
                Open Accessibility Display Settings
              </button>
            </div>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
};
