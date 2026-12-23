import React, { useState } from 'react';
import { CheckCircle2, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import type { User } from 'firebase/auth';
import type { StoreSettings } from '../types';
import { normalizeWhatsappNumber } from '../lib/format';
import { createInquiry } from '../lib/storeService';

interface ContactViewProps {
  settings: StoreSettings;
  user: User | null;
  onSignIn: () => Promise<void>;
}

export const ContactView: React.FC<ContactViewProps> = ({ settings, user, onSignIn }) => {
  const [name, setName] = useState(user?.displayName || '');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState(user?.email || '');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const waHref = `https://wa.me/${normalizeWhatsappNumber(settings.whatsappNumber)}?text=${encodeURIComponent(
    `Assalam-o-Alaikum ${settings.brandName},${name ? ` my name is ${name}.` : ''} ${message || 'I would like to inquire about calculators.'}`
  )}`;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!name.trim() || !email.trim() || !subject.trim() || !message.trim()) {
      setError('Please complete all required fields.');
      return;
    }
    if (!user) {
      setError('Please sign in with Google to save your inquiry, or reach us instantly via WhatsApp.');
      return;
    }
    setSubmitting(true);
    try {
      await createInquiry({ name, phone, email, subject, message });
      setSent(true);
      setSubject('');
      setMessage('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send inquiry right now.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
      <div className="max-w-2xl mb-12">
        <p className="text-xs font-semibold uppercase tracking-widest text-royal-700 mb-2">
          Contact Us
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-950">
          Get in touch with {settings.brandName}
        </h1>
        <p className="text-sm text-slate-600 mt-2 leading-relaxed">
          Reach out for bulk institutional orders, current market selling prices, wholesale quotes, or model availability checks.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-5 space-y-6">
          <div className="space-y-5 border-t border-slate-200 pt-6">
            <div className="flex items-start gap-3.5">
              <Phone className="w-5 h-5 text-royal-700 shrink-0 mt-0.5" />
              <div>
                <h2 className="text-sm font-semibold text-slate-950">Phone & WhatsApp</h2>
                <p className="text-sm text-slate-600 font-mono tabular-nums mt-0.5">{settings.phone}</p>
              </div>
            </div>
            <div className="flex items-start gap-3.5">
              <Mail className="w-5 h-5 text-royal-700 shrink-0 mt-0.5" />
              <div>
                <h2 className="text-sm font-semibold text-slate-950">Email</h2>
                <p className="text-sm text-slate-600 mt-0.5">{settings.email}</p>
              </div>
            </div>
            <div className="flex items-start gap-3.5">
              <MapPin className="w-5 h-5 text-royal-700 shrink-0 mt-0.5" />
              <div>
                <h2 className="text-sm font-semibold text-slate-950">Store Address</h2>
                <p className="text-sm text-slate-600 mt-0.5">{settings.address}, {settings.city}</p>
                <p className="text-xs text-slate-500 mt-1">{settings.hours}</p>
              </div>
            </div>
          </div>

          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 w-full sm:w-auto px-6 py-3 bg-royal-700 hover:bg-royal-800 text-white text-sm font-semibold rounded-lg transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Chat on WhatsApp</span>
          </a>
        </div>

        <div className="lg:col-span-7 bg-slate-50 border border-slate-200 rounded-2xl p-6 sm:p-8">
          {sent ? (
            <div className="py-10 text-center">
              <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto mb-3" />
              <h2 className="font-display text-xl font-bold text-slate-950 mb-1">Inquiry Sent</h2>
              <p className="text-sm text-slate-600 mb-6">
                Our team received your message in the admin inbox and will respond promptly.
              </p>
              <button
                type="button"
                onClick={() => setSent(false)}
                className="px-5 py-2 text-sm font-semibold text-royal-700 border border-royal-700 rounded-lg hover:bg-royal-50 cursor-pointer"
              >
                Send another message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <h2 className="font-display text-lg font-bold text-slate-950">Send an Inquiry</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your Name *"
                  className="h-10 px-3 bg-white border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-royal-700"
                />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Phone / WhatsApp"
                  className="h-10 px-3 bg-white border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-royal-700"
                />
              </div>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email Address *"
                className="w-full h-10 px-3 bg-white border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-royal-700"
              />
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Subject (e.g. Bulk scientific calculators quote) *"
                className="w-full h-10 px-3 bg-white border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-royal-700"
              />
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={4}
                placeholder="Write your message or required calculator models *"
                className="w-full p-3 bg-white border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-royal-700"
              />
              {error && <p className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-lg p-3">{error}</p>}
              <div className="flex flex-wrap gap-3">
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-2.5 bg-slate-950 hover:bg-slate-800 text-white text-sm font-semibold rounded-lg cursor-pointer disabled:opacity-60"
                >
                  {submitting ? 'Sending...' : 'Submit Inquiry'}
                </button>
                {!user && (
                  <button
                    type="button"
                    onClick={onSignIn}
                    className="px-5 py-2.5 border border-slate-300 bg-white hover:bg-slate-100 text-slate-900 text-sm font-semibold rounded-lg cursor-pointer"
                  >
                    Sign in with Google
                  </button>
                )}
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
