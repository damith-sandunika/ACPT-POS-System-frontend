import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

export function SelectField({
  control,
  name,
  label,
  description,
  placeholder = 'Select an option',
  options = [],
  disabled = false,
  className,
}) {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => {
        const stringVal = field.value !== undefined && field.value !== null ? String(field.value) : ''
        const selectedOption = options.find((opt) => String(opt.value) === stringVal)

        return (
          <FormItem className={className}>
            {label && <FormLabel>{label}</FormLabel>}
            <FormControl>
              <Select
                value={stringVal}
                disabled={disabled}
                onValueChange={(val) => {
                  const match = options.find((opt) => String(opt.value) === String(val))
                  field.onChange(match ? match.value : val)
                }}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder={placeholder}>
                    {selectedOption ? selectedOption.label : placeholder}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {options.map((opt) => (
                    <SelectItem key={String(opt.value)} value={String(opt.value)}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FormControl>
            {description && <FormDescription>{description}</FormDescription>}
            <FormMessage />
          </FormItem>
        )
      }}
    />
  )
}
