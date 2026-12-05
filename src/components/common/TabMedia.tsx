import { cn } from '@/utils/cn'
import type { MediaShot } from '@/data/agentMedia'

export function TabMedia({
  media,
  className,
}: {
  media: MediaShot
  className?: string
  /** @deprecated Kept for call-site compatibility; layout is fixed for readability. */
  compact?: boolean
}) {
  return (
    <figure
      className={cn(
        'grid w-full max-w-full overflow-hidden rounded-xl border border-border bg-white shadow-card sm:grid-cols-[minmax(0,14rem)_1fr]',
        className,
      )}
    >
      <div className="relative h-36 w-full sm:h-full sm:min-h-[9.5rem]">
        <img
          src={media.src}
          alt={media.alt}
          loading="lazy"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
      </div>
      <figcaption className="flex flex-col justify-center gap-1 px-4 py-3 sm:px-5 sm:py-4">
        <p className="font-display text-sm font-semibold text-navy sm:text-base">{media.caption}</p>
        <p className="text-xs leading-relaxed text-steel sm:text-[13px]">{media.alt}</p>
      </figcaption>
    </figure>
  )
}

export function AgentHeroBanner({
  media,
  eyebrow,
  title,
}: {
  media: MediaShot
  eyebrow: string
  title: string
}) {
  return (
    <figure className="group relative w-full max-w-full overflow-hidden rounded-xl border border-border shadow-elevated">
      <img
        src={media.src}
        alt={media.alt}
        loading="eager"
        decoding="async"
        className="h-44 w-full object-cover object-center transition duration-500 group-hover:scale-[1.02] sm:h-52"
      />
      <figcaption className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-navy/88 via-navy/25 to-transparent px-5 py-4 sm:px-6 sm:py-5">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-orange">{eyebrow}</p>
        <p className="mt-1 font-display text-lg font-semibold text-white sm:text-xl">{title}</p>
        <p className="mt-1 max-w-2xl text-sm text-white/80">{media.caption}</p>
      </figcaption>
    </figure>
  )
}
