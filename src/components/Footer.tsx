import React from 'react';
import { Download, MessageCircle } from 'lucide-react';
import type { RouteView, StoreSettings } from '../types';
import { normalizeWhatsappNumber } from '../lib/format';
import { BrandLogo } from './BrandLogo';

interface FooterProps {
  settings: StoreSettings;
  onNavigate: (next: RouteView) => void;
  onDownloadHtml: () => void;
  downloadingHtml?: boolean;
}

export const Footer: React.FC<FooterProps> = ({ settings, onNavigate, onDownloadHtml, downloadingHtml }) => {
  const waHref = `https://wa.me/${normalizeWhatsappNumber(settings.whatsappNumber)}?text=${encodeURIComponent(
    `Assalam-o-Alaikum ${settings.brandName}, I have an inquiry about your calculators.`
  )}`;

  return (
    <footer className="bg-ink text-slate-300 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-slate-800/90">
          <div className="md:col-span-5">
            <button
              type="button"
              onClick={() => onNavigate({ page: 'home' })}
              className="mb-4 inline-flex items-center cursor-pointer"
              aria-label={`${settings.brandName} Home`}
            >
              <BrandLogo logoUrl={settings.logoUrl} brandName={settings.brandName} variant="dark" size="lg" />
            </button>
            <p className="text-sm text-slate-400 leading-relaxed max-w-sm mt-3">
              Specialist online calculator storefront stocking scientific, desktop, printing, financial, graphing, engineering, and accounting models across Pakistan.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-royal-700 hover:bg-royal-600 rounded-lg transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Order via WhatsApp</span>
              </a>
              <button
                type="button"
                onClick={onDownloadHtml}
                disabled={downloadingHtml}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-200 border border-slate-700 hover:border-slate-500 hover:text-white rounded-lg transition-colors cursor-pointer disabled:opacity-60"
              >
                <Download className="w-4 h-4" />
                <span>{downloadingHtml ? 'Preparing...' : 'Download HTML'}</span>
              </button>
            </div>
          </div>

          <div className="md:col-span-2">
            <h3 className="text-xs font-semibold text-white tracking-wider uppercase mb-4">Store</h3>
            <ul className="space-y-2.5 text-sm">
              <li><button type="button" onClick={() => onNavigate({ page: 'home' })} className="hover:text-white transition-colors cursor-pointer">Home</button></li>
              <li><button type="button" onClick={() => onNavigate({ page: 'catalog' })} className="hover:text-white transition-colors cursor-pointer">All Calculators</button></li>
              <li><button type="button" onClick={() => onNavigate({ page: 'categories' })} className="hover:text-white transition-colors cursor-pointer">Categories</button></li>
              <li><button type="button" onClick={() => onNavigate({ page: 'cart' })} className="hover:text-white transition-colors cursor-pointer">Shopping Cart</button></li>
            </ul>
          </div>

          <div className="md:col-span-2">
            <h3 className="text-xs font-semibold text-white tracking-wider uppercase mb-4">Company</h3>
            <ul className="space-y-2.5 text-sm">
              <li><button type="button" onClick={() => onNavigate({ page: 'about' })} className="hover:text-white transition-colors cursor-pointer">About Us</button></li>
              <li><button type="button" onClick={() => onNavigate({ page: 'contact' })} className="hover:text-white transition-colors cursor-pointer">Contact Us</button></li>
              <li><button type="button" onClick={() => onNavigate({ page: 'admin' })} className="hover:text-white transition-colors cursor-pointer">Admin Dashboard</button></li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <h3 className="text-xs font-semibold text-white tracking-wider uppercase mb-4">Contact</h3>
            <ul className="space-y-2 text-sm text-slate-400">
              <li className="text-slate-200 tabular-nums">{settings.phone}</li>
              <li>{settings.email}</li>
              <li>{settings.address}, {settings.city}</li>
              <li>{settings.hours}</li>
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-400">
          <div className="space-y-1">
            <p>© {new Date().getFullYear()} {settings.brandName}. All rights reserved.</p>
            <p className="text-slate-500">
              Items labeled “DEMO PRICE” show sample PKR demonstration prices only and are not verified selling prices.
            </p>
          </div>
          <p className="text-slate-200 font-medium whitespace-nowrap">
            Presented by Ahmad Rajput and Abdullah Baloch.
          </p>
        </div>
      </div>
    </footer>
  );
};
