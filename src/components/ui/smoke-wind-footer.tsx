"use client";

import { useRef, useState } from "react";
import type { CSSProperties, FormEvent, MouseEvent } from "react";
import DepotOrderButton from "./depot-order-button";
import GravityHeadline, { type GravityHeadlineHandle } from "./gravity-headline";

export const WORD = "LEGACY";

export function isEmail(v: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());
}

export type FooterLink = {
  label: string;
  href?: string;
  onClick?: (e: MouseEvent<HTMLAnchorElement>) => void;
};

export type FooterColumn = {
  title: string;
  links: FooterLink[];
};

export type SmokeWindFooterProps = {
  word?: string;
  brand?: string;
  height?: number | string;
  heading?: string;
  cta?: string;
  email?: string;
  subscribeLabel?: string;
  placeholder?: string;
  columns?: FooterColumn[];
  onSubscribe?: (email: string) => void;
  onBackToTop?: (e: MouseEvent<HTMLAnchorElement>) => void;
  className?: string;
};

const DEFAULT_COLUMNS: FooterColumn[] = [
  {
    title: "Clubs",
    links: [
      { label: "Find a Club", href: "#clubs" },
      { label: "Signature Classes", href: "#classes" },
      { label: "Our Trainers", href: "#trainers" },
      { label: "Membership Plans", href: "#membership" },
    ],
  },
  {
    title: "Membership",
    links: [
      { label: "Membership Tiers", href: "#membership" },
      { label: "Personal Training", href: "#trainers" },
      { label: "Start Free Trial", href: "#contact" },
      { label: "Book a Visit", href: "#contact" },
    ],
  },
  {
    title: "Explore",
    links: [
      { label: "Photo Gallery", href: "#legacy-filmstrip" },
      { label: "Video Reels", href: "#helix-showcase" },
      { label: "Nutrition", href: "#training" },
      { label: "Contact & Location", href: "#contact" },
    ],
  },
];

export default function SmokeWindFooter({
  word = WORD,
  brand = "Legacy",
  height = "auto",
  heading: _heading,
  cta: _cta,
  email: _email,
  subscribeLabel = "New clubs, training notes, and seasonal drops.",
  placeholder = "you@example.com",
  columns = DEFAULT_COLUMNS,
  onSubscribe,
  onBackToTop,
  className,
}: SmokeWindFooterProps) {
  const formRef = useRef<HTMLFormElement | null>(null);
  const gravityRef = useRef<GravityHeadlineHandle | null>(null);
  const [value, setValue] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [fallen, setFallen] = useState(false);

  void _heading;
  void _cta;
  void _email;

  const upperWord = word.toUpperCase();

  function validateEmail() {
    if (!isEmail(value)) {
      setError(value.trim() ? "Please enter a valid email address." : "Enter your email address.");
      setDone(false);
      return false;
    }
    setError("");
    return true;
  }

  function handleOrder() {
    onSubscribe?.(value.trim());
  }

  function handleDone() {
    setDone(true);
    setValue("");
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!validateEmail()) return;
    formRef.current?.querySelector<HTMLButtonElement>(".dp-cta")?.click();
  }

  const root: CSSProperties = {
    minHeight: height,
    ["--sm-bg" as string]: "#ECE5DB",
    ["--sm-ink" as string]: "#171411",
    ["--sm-mute" as string]: "#5E554B",
    ["--sm-line" as string]: "#CEC3B4",
    ["--sm-accent" as string]: "#D94F12",
    ["--sm-err" as string]: "#C23321",
  };

  return (
    <footer className={"sm-root" + (className ? " " + className : "")} style={root} aria-label="Site footer">
      <style>{CSS}</style>

      <div className={"sm-band" + (columns.length ? "" : " is-solo")}>
        <div className="sm-lead">
          <div className="sm-head-group">
            <GravityHeadline
              ref={gravityRef}
              as="h2"
              text={upperWord}
              trigger="hover"
              delay={0}
              outline
              cursor
              gravity={0.85}
              bounce={0.5}
              jelly={0.62}
              cursorRadius={28}
              onFall={() => setFallen(true)}
              onRebuild={() => setFallen(false)}
              className="h-[168px] sm:h-[200px] w-full max-w-[480px] rounded-none text-[clamp(3.6rem,6.8vw,5.9rem)] font-black leading-none tracking-[-0.045em] text-[#171411]"
              textClassName="px-0 pt-2 text-left"
              style={{ fontFamily: "'Inter', 'Schibsted Grotesk', sans-serif" }}
            />
            <p className="sm-subline">{subscribeLabel}</p>
          </div>

          <form ref={formRef} className="sm-sub" onSubmit={submit} noValidate>
            <div className={"sm-pill" + (error ? " is-err" : "")}>
              <input
                id="sm-email"
                type="email"
                inputMode="email"
                autoComplete="email"
                placeholder={placeholder}
                value={value}
                onChange={(e) => {
                  setValue(e.target.value);
                  if (error) setError("");
                  if (done) setDone(false);
                }}
                aria-invalid={error ? true : undefined}
                aria-describedby="sm-msg"
                className="sm-in"
              />
            </div>
            <div className="sm-sub-btn">
              <DepotOrderButton
                label="Join"
                doneLabel="Joined"
                vanMark={upperWord}
                doneMessage="You're on the list. Welcome to Legacy."
                onBeforeOrder={validateEmail}
                onOrder={handleOrder}
                onDone={handleDone}
              />
            </div>
            <p id="sm-msg" className={"sm-msg" + (error ? " is-err" : "")} role={error ? "alert" : "status"}>
              {error || (done ? "You're on the list." : "")}
            </p>
          </form>
        </div>

        {columns.length > 0 && (
          <nav className="sm-cols" aria-label="Footer">
            {columns.map((c) => (
              <div key={c.title} className="sm-col">
                <h3 className="sm-ct">{c.title}</h3>
                <ul className="sm-ul">
                  {c.links.map((l) => (
                    <li key={l.label}>
                      <a className="sm-a" href={l.href || "#"} onClick={l.onClick}>
                        {l.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        )}
      </div>

      <div className="sm-legal">
        <span>© 2026 {brand}</span>
        <div className="sm-legal-actions">
          {fallen && (
            <button
              type="button"
              className="sm-reset-btn"
              onClick={() => gravityRef.current?.rebuild()}
            >
              Reset
            </button>
          )}
          <a className="sm-a sm-top" href="#heroTrack" onClick={onBackToTop}>
            Back to top ↑
          </a>
        </div>
      </div>
    </footer>
  );
}

const CSS =
  ".sm-root{box-sizing:border-box;position:relative;width:100%;display:flex;flex-direction:column;padding:clamp(44px,5vw,76px) clamp(20px,4.5vw,64px) clamp(20px,2.5vw,32px);background:var(--sm-bg);color:var(--sm-ink);font-family:'Plus Jakarta Sans','Schibsted Grotesk',system-ui,sans-serif;overflow:hidden;container-type:inline-size;border-top:1px solid var(--sm-line)}" +
  ".sm-root *,.sm-root *::before,.sm-root *::after{box-sizing:border-box}" +
  ".sm-band{display:grid;grid-template-columns:minmax(0,1.08fr) minmax(0,1.12fr);gap:40px clamp(32px,5cqw,80px);align-items:start}" +
  ".sm-lead{display:flex;flex-direction:column;gap:20px;min-width:0}" +
  ".sm-head-group{display:flex;flex-direction:column;gap:8px;max-width:520px}" +
  ".sm-subline{margin:0;font-family:'Plus Jakarta Sans',sans-serif;font-size:15px;line-height:23px;font-weight:500;letter-spacing:-.01em;color:var(--sm-mute)}" +
  ".sm-sub{display:flex;flex-direction:column;gap:11px;width:min(368px,100%)}" +
  ".sm-pill{display:flex;align-items:center;height:52px;padding:0;border:1.5px solid #C9BFB0;border-radius:999px;background:#FBF8F3;overflow:hidden;transition:border-color .25s ease,box-shadow .25s ease,background-color .25s ease}" +
  ".sm-pill:focus-within{border-color:#D94F12;background:#FFFFFF;box-shadow:0 0 0 3px rgba(217,79,18,.14)}" +
  ".sm-pill.is-err{border-color:var(--sm-err);box-shadow:0 0 0 3px rgba(194,51,33,.14)}" +
  ".sm-in{flex:1;min-width:0;width:100%;height:100%;padding:0 22px;border:0;border-radius:999px;background:#FBF8F3;color:#171411;font-family:'Plus Jakarta Sans',sans-serif;font-size:14.5px;font-weight:600;letter-spacing:-.01em;outline:none;box-shadow:none;-webkit-appearance:none;appearance:none}" +
  ".sm-in:focus,.sm-in:focus-visible{outline:none;box-shadow:none;background:#FFFFFF}" +
  ".sm-in:-webkit-autofill,.sm-in:-webkit-autofill:hover,.sm-in:-webkit-autofill:focus,.sm-in:-webkit-autofill:active{-webkit-box-shadow:0 0 0 1000px #FBF8F3 inset !important;-webkit-text-fill-color:#171411 !important;caret-color:#171411 !important;border-radius:999px !important;transition:background-color 5000s ease-in-out 0s}" +
  ".sm-in::placeholder{color:#867C70;font-weight:500}" +
  ".sm-sub-btn{width:100%}" +
  ".sm-sub-btn .dp-root{max-width:100%}" +
  ".sm-msg{margin:0;min-height:18px;padding-left:18px;font-family:'IBM Plex Mono',ui-monospace,monospace;font-size:11px;line-height:18px;font-weight:500;letter-spacing:.02em;color:var(--sm-mute)}" +
  ".sm-msg.is-err{color:var(--sm-err)}" +
  ".sm-cols{display:grid;grid-template-columns:repeat(3,max-content);justify-content:end;gap:28px clamp(28px,4.5cqw,68px);padding-top:12px}" +
  ".sm-ct{margin:0 0 16px;font-family:'IBM Plex Mono',ui-monospace,monospace;font-size:11px;line-height:16px;font-weight:500;letter-spacing:.16em;text-transform:uppercase;color:var(--sm-accent);white-space:nowrap}" +
  ".sm-ul{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:12px}" +
  ".sm-a{color:#1B1713;text-decoration:none;font-family:'Plus Jakarta Sans',sans-serif;font-size:15px;line-height:21px;font-weight:700;letter-spacing:-.015em;white-space:nowrap;transition:color .2s ease}" +
  ".sm-a:hover{color:var(--sm-accent)}" +
  ".sm-a:focus-visible,.sm-reset-btn:focus-visible{outline:2px solid var(--sm-accent);outline-offset:3px;border-radius:6px}" +
  ".sm-legal{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px 20px;margin-top:clamp(30px,3.5vw,48px);padding-top:18px;border-top:1px solid var(--sm-line);font-family:'IBM Plex Mono',ui-monospace,monospace;font-size:11.5px;line-height:20px;font-weight:500;letter-spacing:.03em;color:var(--sm-mute)}" +
  ".sm-legal-actions{display:flex;flex-wrap:wrap;align-items:center;gap:14px 20px}" +
  ".sm-reset-btn{padding:4px 12px;border:1.5px solid var(--sm-accent);border-radius:999px;background:transparent;color:var(--sm-accent);font-family:'IBM Plex Mono',ui-monospace,monospace;font-size:11px;font-weight:500;letter-spacing:.08em;text-transform:uppercase;cursor:pointer;transition:background-color .2s ease,color .2s ease}" +
  ".sm-reset-btn:hover{background:var(--sm-accent);color:#FBF8F3}" +
  ".sm-top{font-family:'IBM Plex Mono',ui-monospace,monospace;font-size:11.5px;font-weight:500;letter-spacing:.04em;color:#171411}" +
  "@container (max-width:960px){.sm-band{grid-template-columns:minmax(0,1fr);row-gap:32px}.sm-cols{grid-template-columns:repeat(3,minmax(0,1fr));justify-content:start;padding-top:0;gap:24px 20px}}" +
  "@container (max-width:600px){.sm-cols{grid-template-columns:repeat(2,minmax(0,1fr))}}" +
  "@media (prefers-reduced-motion:reduce){.sm-pill,.sm-a,.sm-reset-btn{transition:none}}";
