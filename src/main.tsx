import type { MouseEvent, ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import App from './App.tsx';
import { ConnectedTrainersCarousel } from './components/ConnectedTrainersCarousel';
import { DartSendButton } from './components/DartSendButton';
import { Pricing } from './components/ui/pricing';
import { LegacyFilmstripSection } from './components/LegacyFilmstripSection';
import { LegacyHelixSection } from './components/LegacyHelixSection';
import { ContactWizardForm } from './components/ContactWizardForm';
import { LegacyLocationMap } from './components/LegacyLocationMap';
import SmokeWindFooter, { type FooterColumn } from './components/ui/smoke-wind-footer';
import './index.css';

const scrollToSection = (selector: string) => (e: MouseEvent<HTMLAnchorElement>) => {
  e.preventDefault();
  if (typeof window.jumpToSelector === 'function') {
    window.jumpToSelector(selector);
    return;
  }
  const target = document.querySelector(selector);
  if (target) {
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
};

const openLegacyModal = (modalName: string) => (e: MouseEvent<HTMLAnchorElement>) => {
  e.preventDefault();
  if (typeof window.openLegacyModal === 'function') {
    window.openLegacyModal(modalName);
    return;
  }
  const trigger = document.querySelector<HTMLButtonElement>(`[data-modal="${modalName}"]`);
  if (trigger) {
    trigger.click();
  } else if (typeof window.jumpToSelector === 'function') {
    window.jumpToSelector('#contact');
  } else {
    document.querySelector('#contact')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
};

const LEGACY_FOOTER_COLUMNS: FooterColumn[] = [
  {
    title: 'Clubs',
    links: [
      { label: 'Find a Club', href: '#clubs', onClick: scrollToSection('#clubs') },
      { label: 'Signature Classes', href: '#classes', onClick: scrollToSection('#classes') },
      { label: 'Our Trainers', href: '#trainers', onClick: scrollToSection('#trainers') },
      { label: 'Membership Plans', href: '#membership', onClick: scrollToSection('#membership') },
    ],
  },
  {
    title: 'Membership',
    links: [
      { label: 'Membership Tiers', href: '#membership', onClick: scrollToSection('#membership') },
      { label: 'Personal Training', href: '#trainers', onClick: scrollToSection('#trainers') },
      { label: 'Start Free Trial', href: '#contact', onClick: openLegacyModal('trial') },
      { label: 'Book a Visit', href: '#contact', onClick: openLegacyModal('tour') },
    ],
  },
  {
    title: 'Explore',
    links: [
      { label: 'Photo Gallery', href: '#legacy-filmstrip', onClick: scrollToSection('#legacy-filmstrip') },
      { label: 'Video Reels', href: '#helix-showcase', onClick: scrollToSection('#helix-showcase') },
      { label: 'Nutrition', href: '#training', onClick: scrollToSection('#training') },
      { label: 'Contact & Location', href: '#contact', onClick: scrollToSection('#contact') },
    ],
  },
];

function mountSafe(el: HTMLElement | null, node: ReactNode, name: string) {
  if (!el) return;
  try {
    createRoot(el).render(node);
  } catch (err) {
    console.error(`Failed to mount ${name}:`, err);
  }
}

mountSafe(document.getElementById('supplements-root') || document.getElementById('root'), <App />, 'App');
mountSafe(document.getElementById('legacy-filmstrip-root'), <LegacyFilmstripSection />, 'LegacyFilmstripSection');
mountSafe(document.getElementById('helix-showcase-root'), <LegacyHelixSection />, 'LegacyHelixSection');
mountSafe(document.getElementById('trainers-carousel-root'), <ConnectedTrainersCarousel autoPlayInterval={6000} />, 'ConnectedTrainersCarousel');
mountSafe(document.getElementById('membership-pricing-root'), <Pricing />, 'Pricing');
mountSafe(document.getElementById('contact-wizard-root'), <ContactWizardForm />, 'ContactWizardForm');
mountSafe(document.getElementById('legacy-location-map-root'), <LegacyLocationMap />, 'LegacyLocationMap');
mountSafe(
  document.getElementById('smoke-wind-footer-root'),
  <SmokeWindFooter
    word="LEGACY"
    brand="Legacy"
    height="auto"
    heading="Train with purpose."
    cta="Book a private tour."
    email="syedmehdi.deve@gmail.com"
    subscribeLabel="Club openings, training notes, and seasonal drops."
    placeholder="Enter your email"
    columns={LEGACY_FOOTER_COLUMNS}
    onBackToTop={(e) => {
      e.preventDefault();
      if (typeof window.jumpToSelector === 'function') {
        window.jumpToSelector('#heroTrack');
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }}
  />,
  'SmokeWindFooter',
);

// Expose DartSendButton mount helper for legacy #pageView full profile overlay
let dartRoot: Root | null = null;
let dartHost: HTMLElement | null = null;

declare global {
  interface Window {
    jumpToSelector?: (selector: string) => void;
    jumpToY?: (y: number, duration?: number) => void;
    openLegacyModal?: (type: string, extra?: Record<string, string>) => void;
    mountDartSendButton?: (
      el: HTMLElement | null,
      opts: { label?: string; sentLabel?: string; theme?: 'dark' | 'light'; onSend?: () => void },
    ) => void;
    unmountDartSendButton?: () => void;
  }
}

window.mountDartSendButton = (el, opts) => {
  if (!el) return;
  if (dartRoot && dartHost !== el) {
    dartRoot.unmount();
    dartRoot = null;
  }
  if (!dartRoot) {
    dartRoot = createRoot(el);
    dartHost = el;
  }
  dartRoot.render(
    <DartSendButton
      label={opts.label || 'Book Session'}
      ariaLabel={opts.label || 'Book session'}
      sentLabel={opts.sentLabel || 'Booked'}
      theme={opts.theme || 'light'}
      compact
      onSend={opts.onSend}
    />,
  );
};

window.unmountDartSendButton = () => {
  if (dartRoot) {
    dartRoot.unmount();
    dartRoot = null;
    dartHost = null;
  }
};
