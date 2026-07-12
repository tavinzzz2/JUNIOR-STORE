'use client'

interface QuantitySelectorProps {
  value:    number
  max:      number
  onChange: (value: number) => void
}

export function QuantitySelector({ value, max, onChange }: QuantitySelectorProps) {
  return (
    <div className="flex items-center border border-slate-300 rounded-lg overflow-hidden w-fit">
      <button
        onClick={() => onChange(Math.max(1, value - 1))}
        disabled={value <= 1}
        className="w-10 h-10 flex items-center justify-center text-slate-600
                   hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed
                   transition-colors"
        aria-label="Diminuir quantidade"
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16"
             viewBox="0 0 24 24" fill="none" stroke="currentColor"
             strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M5 12h14" />
        </svg>
      </button>

      <span className="w-12 text-center text-sm font-semibold text-slate-900
                       border-x border-slate-300 py-2 select-none">
        {value}
      </span>

      <button
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={value >= max}
        className="w-10 h-10 flex items-center justify-center text-slate-600
                   hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed
                   transition-colors"
        aria-label="Aumentar quantidade"
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16"
             viewBox="0 0 24 24" fill="none" stroke="currentColor"
             strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M5 12h14" /><path d="M12 5v14" />
        </svg>
      </button>
    </div>
  )
}
