import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Input } from '@/components/ui/input'

type NumberSettingProps = {
  id: string
  label: string
  value: number
  min: number
  max: number
  disabled?: boolean
  onSave: (value: number) => void
}

export function NumberSetting({ id, label, value, min, max, disabled, onSave }: NumberSettingProps) {
  const { t } = useTranslation()
  const [draft, setDraft] = useState(String(value))
  const [invalid, setInvalid] = useState(false)

  const commit = () => {
    const parsed = Number(draft)
    const valid = draft.trim() !== '' && Number.isInteger(parsed) && parsed >= min && parsed <= max
    setInvalid(!valid)
    if (valid && parsed !== value) onSave(parsed)
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <Input
        id={id}
        type="number"
        inputMode="numeric"
        aria-label={label}
        aria-invalid={invalid}
        aria-describedby={invalid ? `${id}-error` : undefined}
        min={min}
        max={max}
        disabled={disabled}
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        onBlur={commit}
        onKeyDown={(event) => event.key === 'Enter' && commit()}
        className="h-11 w-24 rounded-[10px] text-center text-[15px] md:text-[15px]"
      />
      {invalid && (
        <span id={`${id}-error`} role="alert" className="text-right text-[12.5px] font-medium text-destructive">
          {t('validation.numberRange', { min, max })}
        </span>
      )}
    </div>
  )
}
