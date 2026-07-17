interface ComingSoonProps {
  title: string
  description: string
}

export function ComingSoon({ title, description }: ComingSoonProps) {
  return (
    <div className="relative overflow-hidden rounded-xl border border-dashed border-slate-300 bg-slate-50 p-5 opacity-70">
      <span className="absolute right-3 top-3 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-700">
        Próximamente
      </span>
      <h3 className="text-sm font-semibold text-slate-600">{title}</h3>
      <p className="mt-1 text-sm text-slate-500">{description}</p>
    </div>
  )
}
