"use client";

import { useEffect, useRef, useState } from "react";
import { useVault } from "@/lib/store";

export function ScrollProgress() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const update = () => {
      const node = ref.current;
      if (!node) return;
      const root = document.documentElement;
      const max = root.scrollHeight - root.clientHeight;
      const progress = max > 0 ? root.scrollTop / max : 0;
      node.style.transform = `scaleX(${progress})`;
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);
  return <div ref={ref} className="scroll-progress" style={{ transform: "scaleX(0)" }} aria-hidden />;
}

export function Reveal({
  children,
  delay = 0,
  className = "",
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          node.classList.add("is-visible");
          observer.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return (
    <div ref={ref} className={`reveal ${className}`} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </div>
  );
}

export function SectionHead({
  kicker,
  title,
  copy,
  action,
}: {
  kicker: string;
  title: React.ReactNode;
  copy?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-col gap-4 md:mb-11 md:flex-row md:items-end md:justify-between">
      <div className="max-w-2xl">
        <span className="kicker">{kicker}</span>
        <h2 className="display mt-3 text-3xl md:text-[2.7rem]">{title}</h2>
        {copy && <p className="mt-3 text-sm leading-relaxed text-mist md:text-[0.95rem]">{copy}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

export function CountUp({
  value,
  suffix = "",
  duration = 1300,
  className = "",
}: {
  value: number;
  suffix?: string;
  duration?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [display, setDisplay] = useState(0);
  const started = useRef(false);
  const latest = useRef(value);

  /* Live counters: if the value changes after the first run, follow it. */
  useEffect(() => {
    latest.current = value;
    if (started.current) setDisplay(value);
  }, [value]);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || started.current) return;
      started.current = true;
      const start = performance.now();
      const tick = (now: number) => {
        const progress = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        // latest ref keeps a value that changed while off-screen from being lost
        setDisplay(Math.round(latest.current * eased));
        if (progress < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, [value, duration]);

  return (
    <span ref={ref} className={className}>
      {display.toLocaleString("en-NG")}
      {suffix}
    </span>
  );
}

export function Marquee({ items }: { items: string[] }) {
  const doubled = [...items, ...items];
  return (
    <div className="relative overflow-hidden border-y border-white/10 bg-black/30 py-3">
      <div className="marquee-track gap-10">
        {doubled.map((item, index) => (
          <span
            key={`${item}-${index}`}
            className="flex shrink-0 items-center gap-10 font-mono text-[10px] uppercase tracking-[0.28em] text-mist"
          >
            {item}
            <span className="h-1 w-1 rounded-full bg-ember" />
          </span>
        ))}
      </div>
    </div>
  );
}

export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  wide = false,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: React.ReactNode;
  wide?: boolean;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[90] flex items-end justify-center p-0 sm:items-center sm:p-6">
      <button
        aria-label="Close dialog"
        onClick={onClose}
        className="absolute inset-0 bg-black/80 backdrop-blur-sm"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`relative z-10 max-h-[92vh] w-full overflow-y-auto rounded-t-3xl border border-white/12 bg-coal p-5 shadow-[0_-20px_80px_rgba(0,0,0,0.6)] sm:rounded-3xl sm:p-7 ${
          wide ? "sm:max-w-3xl" : "sm:max-w-lg"
        }`}
      >
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <h3 className="display text-2xl">{title}</h3>
            {description && <p className="mt-1.5 text-xs leading-relaxed text-mist">{description}</p>}
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-white/15 text-mist transition hover:border-ember hover:text-ember"
          >
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function ProgressBar({ value, max, accent = "#ff4d2e" }: { value: number; max: number; accent?: string }) {
  const pct = max > 0 ? Math.min(100, (value / max) * 100) : 0;
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
      <div
        className="h-full rounded-full transition-all duration-700"
        style={{ width: `${pct}%`, background: `linear-gradient(90deg,${accent},#ffb347)` }}
      />
    </div>
  );
}

export function Avatar({ name, accent = "#ff4d2e" }: { name: string; accent?: string }) {
  return (
    <span
      className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-white/15 text-xs font-extrabold text-cream"
      style={{ background: `linear-gradient(140deg, ${accent}55, rgba(255,255,255,0.04))` }}
    >
      {name
        .split(" ")
        .map((part) => part[0])
        .slice(0, 2)
        .join("")
        .toUpperCase()}
    </span>
  );
}

export function Toasts() {
  const { toasts, dismissToast } = useVault();
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-20 z-[100] flex flex-col items-center gap-2 px-4 md:bottom-8">
      {toasts.map((toast) => (
        <button
          key={toast.id}
          onClick={() => dismissToast(toast.id)}
          className={`pointer-events-auto flex w-full max-w-sm items-center gap-3 rounded-xl border px-4 py-3 text-left text-xs shadow-2xl backdrop-blur-xl ${
            toast.tone === "warn"
              ? "border-ember/40 bg-[#2a100c]/95 text-[#ffb9a8]"
              : toast.tone === "info"
                ? "border-sakura/40 bg-[#151026]/95 text-[#d8c9ff]"
                : "border-emerald-400/30 bg-[#0a1a14]/95 text-[#a9f5cf]"
          }`}
        >
          <span className="text-base">{toast.tone === "warn" ? "!" : toast.tone === "info" ? "i" : "✓"}</span>
          <span className="flex-1">{toast.message}</span>
        </button>
      ))}
    </div>
  );
}

export function StatTile({
  label,
  value,
  hint,
  suffix,
}: {
  label: string;
  value: number | string;
  hint?: string;
  suffix?: string;
}) {
  return (
    <div className="card px-4 py-4">
      <p className="label-mono">{label}</p>
      <p className="display mt-2 text-2xl text-cream md:text-3xl">
        {typeof value === "number" ? <CountUp value={value} suffix={suffix} /> : value}
      </p>
      {hint && <p className="mt-1 text-[11px] text-mist">{hint}</p>}
    </div>
  );
}
