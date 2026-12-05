export function DemoBanner({ children }: { children?: string }) {
  return (
    <div className="mb-5 rounded-xl border border-[#b7d0e0] bg-[#eaf3f9] px-4 py-3 text-sm text-[#275a78]">
      {children ??
        'Interactive demo with sample data. Click buttons to see how each feature works — nothing is sent to a server.'}
    </div>
  )
}
