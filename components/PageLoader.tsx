
"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

const MIN_VISIBLE_MS = 500;
const MAX_WAIT_MS = 4000;
const ROUTE_VISIBLE_MS = 450;
const FADE_MS = 400;

export default function PageLoader() {
  const pathname = usePathname();

  const [visible, setVisible] = useState(true);
  const [mounted, setMounted] = useState(true);
  const firstRun = useRef(true);

  useEffect(() => {
    if (visible) {
      const previous = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = previous;
      };
    }
  }, [visible]);

  useEffect(() => {
    if (visible) {
      setMounted(true);
      return;
    }

    const t = window.setTimeout(() => setMounted(false), FADE_MS);
    return () => window.clearTimeout(t);
  }, [visible]);

  useEffect(() => {
    const timers: number[] = [];

    const hide = (delay: number) => {
      timers.push(window.setTimeout(() => setVisible(false), delay));
    };

    if (firstRun.current) {
      firstRun.current = false;

      const started = performance.now();

      const finish = () => {
        const elapsed = performance.now() - started;
        hide(Math.max(0, MIN_VISIBLE_MS - elapsed));
      };

      if (document.readyState === "complete") {
        finish();
      } else {
        window.addEventListener("load", finish, { once: true });
        timers.push(window.setTimeout(finish, MAX_WAIT_MS));
      }

      return () => {
        window.removeEventListener("load", finish);
        timers.forEach((t) => window.clearTimeout(t));
      };
    }

    setVisible(true);
    hide(ROUTE_VISIBLE_MS);

    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [pathname]);

  if (!mounted) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-hidden={!visible}
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-[var(--background,#ffffff)]"
      style={{
        opacity: visible ? 1 : 0,
        pointerEvents: visible ? "auto" : "none",
        transition: `opacity ${FADE_MS}ms ease`,
      }}
    >
      <div className="flex flex-col items-center justify-center">
        <div className="codm-loader-wrap">
          <span aria-hidden="true" className="codm-loader-glow" />

          <img
            src="/loader-icon.png"
            alt="CODM"
            width={72}
            height={86}
            className="codm-loader-icon"
            draggable={false}
          />
        </div>

        <p className="codm-loading-text">
          Loading<span className="codm-loading-dots"></span>
        </p>
      </div>

      <style>{`
        .codm-loader-wrap {
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
          width: 120px;
          height: 120px;
        }

        .codm-loader-icon {
          position: relative;
          z-index: 1;
          width: 72px;
          height: auto;
          user-select: none;
          animation: codmLoaderPulse 1.4s ease-in-out infinite;
        }

        .codm-loader-glow {
          position: absolute;
          inset: 10px;
          border-radius: 999px;
          background: radial-gradient(
            circle,
            rgba(109, 74, 255, 0.35),
            transparent 70%
          );
          filter: blur(14px);
          animation: codmLoaderGlow 1.4s ease-in-out infinite;
        }

        .codm-loading-text {
          margin-top: 8px;
          font-size: 14px;
          font-weight: 500;
          letter-spacing: 2px;
          color: var(--foreground, #26372d);
          text-transform: uppercase;
        }

        .codm-loading-dots::after {
          content: "";
          display: inline-block;
          width: 18px;
          text-align: left;
          animation: codmDots 1.4s steps(4, end) infinite;
        }

        @keyframes codmDots {
          0% { content: ""; }
          25% { content: "."; }
          50% { content: ".."; }
          75%, 100% { content: "..."; }
        }

        @keyframes codmLoaderPulse {
          0%, 100% {
            transform: scale(0.92);
            opacity: 0.75;
          }
          50% {
            transform: scale(1.06);
            opacity: 1;
          }
        }

        @keyframes codmLoaderGlow {
          0%, 100% {
            transform: scale(0.85);
            opacity: 0.5;
          }
          50% {
            transform: scale(1.15);
            opacity: 1;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .codm-loader-icon,
          .codm-loader-glow,
          .codm-loading-dots::after {
            animation: none;
          }
        }
      `}</style>
    </div>
  );
}
