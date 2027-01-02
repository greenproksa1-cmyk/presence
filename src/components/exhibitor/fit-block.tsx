"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

/**
 * Shrinks its children until they fit the box it is given.
 *
 * The badge has a fixed print size, so a long name, company or position has to
 * give way rather than spill over the card. Everything is measured after the
 * webfont has loaded, and again on resize; if the content already fits nothing
 * is scaled at all.
 */
export function FitBlock({
  children,
  className,
  style,
  minScale = 0.55,
}: {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  minScale?: number;
}) {
  const boxRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const box = boxRef.current;
    const inner = innerRef.current;
    if (!box || !inner) return;

    let frame = 0;
    const fit = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const available = box.clientHeight;
        const needed = inner.scrollHeight;
        if (available <= 0 || needed <= 0) return;
        const next = needed > available ? Math.max(minScale, available / needed) : 1;
        setScale((current) => (Math.abs(current - next) < 0.01 ? current : next));
      });
    };

    fit();
    const timer = window.setTimeout(fit, 400);
    if (typeof document !== "undefined" && "fonts" in document) {
      document.fonts.ready.then(fit).catch(() => undefined);
    }
    window.addEventListener("resize", fit);
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
      window.removeEventListener("resize", fit);
    };
  }, [minScale, children]);

  return (
    <div ref={boxRef} className={className} style={{ ...style, overflow: "hidden" }}>
      <div
        ref={innerRef}
        style={{
          height: "100%",
          transform: `scale(${scale})`,
          transformOrigin: "top right",
        }}
      >
        {children}
      </div>
    </div>
  );
}
