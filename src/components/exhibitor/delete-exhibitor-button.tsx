"use client";

import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export function DeleteExhibitorButton({
  label,
  confirmText,
}: {
  label: string;
  confirmText: string;
}) {
  return (
    <Button
      type="submit"
      variant="outline"
      size="sm"
      className="gap-1.5 text-red-700 hover:border-red-300 hover:bg-red-50"
      onClick={(event) => {
        if (!window.confirm(confirmText)) event.preventDefault();
      }}
    >
      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
      {label}
    </Button>
  );
}
