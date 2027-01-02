"use client";

import { useState } from "react";
import { Download, Loader2, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

/** 9 × 13 cm, the standard hanging-badge size, in millimetres. */
const CARD_WIDTH_MM = 90;
const CARD_HEIGHT_MM = 130;

export function ExhibitorCardActions({
  cardIds,
  fileName,
  labels,
}: {
  cardIds: string[];
  fileName: string;
  labels: {
    download: string;
    print: string;
    generating: string;
    pdfError: string;
  };
}) {
  const [busy, setBusy] = useState(false);

  async function downloadPdf() {
    if (busy || cardIds.length === 0) return;
    setBusy(true);
    try {
      const [{ toJpeg }, { jsPDF }] = await Promise.all([
        import("html-to-image"),
        import("jspdf"),
      ]);

      // Each badge is rasterised by the browser (shaped Arabic, embedded fonts,
      // the logo) and then placed full-bleed on its own 90 × 130 mm page, so
      // what prints is exactly the card on screen.
      //
      // 2.1× is about 200 dpi on paper, which is sharp for an office printer,
      // and JPEG at 0.95 keeps a card near 90 KB instead of the megabyte a
      // full-colour PNG costs, so a whole exhibitor list still fits in one
      // small file.
      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: [CARD_WIDTH_MM, CARD_HEIGHT_MM],
        compress: true,
      });

      let placed = 0;
      for (const id of cardIds) {
        const element = document.getElementById(id);
        if (!element) continue;
        const dataUrl = await toJpeg(element, {
          pixelRatio: 2.1,
          quality: 0.95,
          cacheBust: true,
          backgroundColor: "#ffffff",
        });
        if (placed > 0) pdf.addPage([CARD_WIDTH_MM, CARD_HEIGHT_MM], "portrait");
        pdf.addImage(dataUrl, "JPEG", 0, 0, CARD_WIDTH_MM, CARD_HEIGHT_MM, undefined, "FAST");
        placed += 1;
      }

      if (placed === 0) throw new Error("no cards rendered");
      pdf.save(`${fileName}.pdf`);
    } catch (error) {
      console.error("[exhibitor-card] pdf failed", error);
      toast.error(labels.pdfError);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="no-print flex flex-wrap gap-2">
      <Button type="button" variant="gold" onClick={downloadPdf} disabled={busy} className="gap-2">
        {busy ? (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        ) : (
          <Download className="h-4 w-4" aria-hidden="true" />
        )}
        {busy ? labels.generating : labels.download}
      </Button>
      <Button type="button" variant="outline" onClick={() => window.print()} className="gap-2">
        <Printer className="h-4 w-4" aria-hidden="true" />
        {labels.print}
      </Button>
    </div>
  );
}
