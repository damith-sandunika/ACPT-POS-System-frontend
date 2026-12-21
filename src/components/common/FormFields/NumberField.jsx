import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'

export function NumberField({
  control,
  name,
  label,
  description,
  placeholder,
  step = 'any',
  min,
  max,
  disabled = false,
  autoFocus = false,
  prefix,
  suffix,
  className,
}) {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem className={className}>
          {label && <FormLabel>{label}</FormLabel>}
          <FormControl>
            <div className="relative flex items-center">
              {prefix && (
                <span className="pointer-events-none absolute left-2.5 text-xs font-medium text-muted-foreground">
                  {prefix}
                </span>
              )}
              <Input
                {...field}
                type="number"
                step={step}
                min={min}
                max={max}
                disabled={disabled}
                autoFocus={autoFocus}
                placeholder={placeholder}
                value={field.value ?? ''}
                onChange={(e) => {
                  const val = e.target.value
                  field.onChange(val === '' ? '' : Number(val))
                }}
                className={prefix ? 'pl-9' : suffix ? 'pr-10' : undefined}
              />
              {suffix && (
                <span className="pointer-events-none absolute right-2.5 text-xs font-medium text-muted-foreground">
                  {suffix}
                </span>
              )}
            </div>
          </FormControl>
          {description && <FormDescription>{description}</FormDescription>}
          <FormMessage />
        </FormItem>
      )}
    />
  )
}
