import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        void: "rgb(var(--void) / <alpha-value>)",
        coal: "rgb(var(--coal) / <alpha-value>)",
        ember: "rgb(var(--ember) / <alpha-value>)",
        flare: "rgb(var(--flare) / <alpha-value>)",
        sakura: "rgb(var(--sakura) / <alpha-value>)",
        cream: "rgb(var(--cream) / <alpha-value>)",
        mist: "rgb(var(--mist) / <alpha-value>)",
        white: "rgb(var(--white) / <alpha-value>)",
        black: "rgb(var(--black) / <alpha-value>)",
      },
      opacity: {
        4: "0.04",
        6: "0.06",
        8: "0.08",
        12: "0.12",
        13: "0.13",
        14: "0.14",
        15: "0.15",
        18: "0.18",
        22: "0.22",
        24: "0.24",
        35: "0.35",
        45: "0.45",
        55: "0.55",
        65: "0.65",
        85: "0.85",
        88: "0.88",
        92: "0.92",
        96: "0.96",
        97: "0.97",
      },
      fontFamily: {
        display: ["Sora", "system-ui", "sans-serif"],
        body: ["Sora", "system-ui", "sans-serif"],
        mono: ["'JetBrains Mono'", "ui-monospace", "monospace"],
      },
      keyframes: {
        floaty: {
          "0%,100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-12px)" },
        },
        drift: {
          "0%": { transform: "translate3d(0,0,0) scale(1)" },
          "50%": { transform: "translate3d(28px,-22px,0) scale(1.12)" },
          "100%": { transform: "translate3d(-18px,20px,0) scale(0.94)" },
        },
        pulseGlow: {
          "0%,100%": { opacity: "0.45", transform: "scale(1)" },
          "50%": { opacity: "0.9", transform: "scale(1.06)" },
        },
        pulseRing: {
          "0%": { transform: "scale(0.85)", opacity: "0.75" },
          "70%": { transform: "scale(1.55)", opacity: "0" },
          "100%": { transform: "scale(1.55)", opacity: "0" },
        },
        marquee: {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        popIn: {
          "0%": { transform: "scale(0.92) translateY(8px)", opacity: "0" },
          "100%": { transform: "scale(1) translateY(0)", opacity: "1" },
        },
        riseIn: {
          "0%": { transform: "translateY(14px)", opacity: "0" },
          "100%": { transform: "translateY(0)", opacity: "1" },
        },
        spinSlow: { to: { transform: "rotate(360deg)" } },
      },
      animation: {
        floaty: "floaty 6s ease-in-out infinite",
        drift: "drift 22s ease-in-out infinite",
        pulseGlow: "pulseGlow 5s ease-in-out infinite",
        pulseRing: "pulseRing 2.8s ease-out infinite",
        marquee: "marquee 32s linear infinite",
        shimmer: "shimmer 2.6s linear infinite",
        popIn: "popIn 0.5s cubic-bezier(0.2,0.7,0.2,1) both",
        riseIn: "riseIn 0.7s cubic-bezier(0.2,0.7,0.2,1) both",
        spinSlow: "spinSlow 24s linear infinite",
      },
    },
  },
  plugins: [],
};

export default config;
