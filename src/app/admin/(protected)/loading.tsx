export default function AdminLoading() {
  return (
    <div className="container-page flex min-h-[40vh] items-center justify-center py-16" role="status" aria-live="polite">
      <div className="flex flex-col items-center gap-3">
        <span className="h-8 w-8 animate-spin rounded-full border-[3px] border-navy-200 border-t-gold-500" aria-hidden="true" />
        <span className="text-sm text-muted">جارٍ التحميل…</span>
      </div>
    </div>
  );
}
