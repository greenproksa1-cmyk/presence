"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

/**
 * Keeps a single line of text on one line by shrinking it until it fits.
 *
 * The badge prints the exhibitor's name on one line whatever its length: the
 * text is measured after the webfont has loaded, and only shrinks when it has
 * to, down to `minMm` and no further.
 */
export function FitLine({
  text,
  maxMm,
  minMm,
  className,
  style,
}: {
  text: string;
  maxMm: number;
  minMm: number;
  className?: string;
  style?: CSSProperties;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [size, setSize] = useState(maxMm);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    let frame = 0;
    const fit = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const parent = el.parentElement;
        if (!parent) return;
        // Keep a safety margin on both sides so a glyph is never trimmed.
        const available = parent.clientWidth * 0.96;
        if (!available) return;

        // scrollWidth is unreliable for a clipped RTL line (Chrome reports the
        // visible width when the overflow is on the left), so the text is
        // measured on an off-screen probe with the same font.
        const computed = getComputedStyle(el);
        const probe = document.createElement("span");
        probe.textContent = el.textContent ?? "";
        probe.style.cssText = "position:absolute;left:-9999px;top:0;visibility:hidden;pointer-events:none;white-space:nowrap";
        probe.style.fontFamily = computed.fontFamily;
        probe.style.fontWeight = computed.fontWeight;
        probe.style.fontStyle = computed.fontStyle;
        probe.style.letterSpacing = computed.letterSpacing;
        probe.style.fontSize = `${maxMm}mm`;
        parent.appendChild(probe);
        let needed = probe.getBoundingClientRect().width;
        parent.removeChild(probe);

        if (!needed) {
          const range = document.createRange();
          range.selectNodeContents(el);
          needed = range.getBoundingClientRect().width;
        }
        if (!needed) return;

        const next = needed > available ? Math.max(minMm, (maxMm * available) / needed) : maxMm;
        setSize(Number(next.toFixed(2)));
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
  }, [text, maxMm, minMm]);

  return (
    <span
      ref={ref}
      className={className}
      style={{
        ...style,
        display: "block",
        fontSize: `${size}mm`,
        whiteSpace: "nowrap",
        overflow: "hidden",
      }}
    >
      {text}
    </span>
  );
}
