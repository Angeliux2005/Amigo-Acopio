interface ComingSoonProps {
  title: string
  description: string
}

export function ComingSoon({ title, description }: ComingSoonProps) {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-dashed border-white/15 bg-white/[0.02] p-5">
      <span className="absolute right-4 top-4 rounded-full bg-white/10 px-2.5 py-0.5 text-xs font-semibold text-slate-300">
        Próximamente
      </span>
      <h3 className="text-sm font-semibold text-slate-300">{title}</h3>
      <p className="mt-1 text-sm text-slate-500">{description}</p>
    </div>
  )
}
