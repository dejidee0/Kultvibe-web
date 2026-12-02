// Sample content label for whole pages (SRS XCT-14).
export default function PreviewNotice({ className = '' }: { className?: string }) {
  return (
    <p data-preview-notice className={`flex items-center gap-2 border-b border-line bg-graphite px-4 py-2.5 text-xs leading-relaxed text-chalk-muted lg:px-6 ${className}`}>
      <span className="rounded-ink bg-line px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.1em] text-chalk">Preview</span>
      Sample streams, tournaments and players show what KultVibe will look like at launch.
    </p>
  )
}
