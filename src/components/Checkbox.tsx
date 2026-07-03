import { useEffect, useRef } from 'react'

type CheckboxProps = {
  value: string
  index: number
  activeIndex: number
  onChange: (index: number, value: string) => void
  onBackspace: (index: number) => void
  onFocusIndex: (index: number) => void
}

function Checkbox({
  value,
  index,
  activeIndex,
  onChange,
  onBackspace,
  onFocusIndex,
}: CheckboxProps) {
  const inputRef = useRef<HTMLInputElement | null>(null)

  useEffect(() => {
    if (index === activeIndex) {
      inputRef.current?.focus()
    }
  }, [activeIndex, index])

  return (
    <input
      ref={inputRef}
      type="text"
      inputMode="numeric"
      maxLength={1}
      value={value}
      onChange={(event) => onChange(index, event.target.value.replace(/\D/g, '').slice(0, 1))}
      onKeyDown={(event) => {
        if (event.key === 'Backspace' && !value) {
          onBackspace(index)
        }
      }}
      onFocus={() => onFocusIndex(index)}
      className="h-14 w-full min-w-0 rounded-2xl border border-sky-200 bg-white text-center text-lg font-semibold text-slate-900 outline-none transition focus:border-sky-400 focus:ring-4 focus:ring-sky-100 sm:h-16"
    />
  )
}

export default Checkbox
