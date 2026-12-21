import { useFieldArray } from 'react-hook-form'
import { Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { FormField, FormItem, FormMessage } from '@/components/ui/form'

export function ModifiersEditor({ form }) {
  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: 'modifiers',
  })

  const handleAdd = () => {
    append({
      name: '',
      price: '',
      cost: 0,
      active: true,
    })
  }

  return (
    <div className="space-y-3 rounded-xl border bg-muted/25 p-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h4 className="text-sm font-medium">Add-on Modifiers (optional)</h4>
          <p className="text-xs text-muted-foreground">
            e.g. Extra Cheese (+Rs. 250.00), Extra Egg (+Rs. 120.00).
          </p>
        </div>
        <Button type="button" variant="outline" size="sm" onClick={handleAdd}>
          <Plus className="size-3.5" />
          Add Modifier
        </Button>
      </div>

      {fields.length === 0 ? (
        <p className="rounded-lg border border-dashed py-3 text-center text-xs text-muted-foreground">
          No add-on modifiers configured.
        </p>
      ) : (
        <div className="space-y-2">
          {fields.map((field, index) => (
            <div
              key={field.id}
              className="grid grid-cols-1 gap-2 rounded-lg border bg-card p-2.5 sm:grid-cols-[1.4fr_110px_110px_auto_auto] sm:items-start"
            >
              <FormField
                control={form.control}
                name={`modifiers.${index}.name`}
                render={({ field: f }) => (
                  <FormItem>
                    <Input {...f} placeholder="e.g. Extra Cheese" className="h-8 text-xs" />
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name={`modifiers.${index}.price`}
                render={({ field: f }) => (
                  <FormItem>
                    <Input
                      type="number"
                      step="0.01"
                      min="0"
                      placeholder="+Price Rs."
                      value={f.value ?? ''}
                      onChange={(e) =>
                        f.onChange(e.target.value === '' ? '' : Number(e.target.value))
                      }
                      className="h-8 text-xs"
                    />
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name={`modifiers.${index}.cost`}
                render={({ field: f }) => (
                  <FormItem>
                    <Input
                      type="number"
                      step="0.01"
                      min="0"
                      placeholder="Cost Rs."
                      value={f.value ?? ''}
                      onChange={(e) =>
                        f.onChange(e.target.value === '' ? '' : Number(e.target.value))
                      }
                      className="h-8 text-xs"
                    />
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name={`modifiers.${index}.active`}
                render={({ field: f }) => (
                  <FormItem className="flex h-8 items-center">
                    <Switch
                      checked={Boolean(f.value)}
                      onCheckedChange={f.onChange}
                      aria-label="Modifier active"
                    />
                  </FormItem>
                )}
              />

              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label="Remove modifier"
                onClick={() => remove(index)}
                className="text-muted-foreground hover:text-destructive"
              >
                <Trash2 className="size-4" />
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
