import { useFieldArray } from 'react-hook-form'
import { Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { FormField, FormItem, FormMessage } from '@/components/ui/form'

export function PortionsEditor({ form }) {
  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: 'portions',
  })

  const handleAdd = () => {
    append({
      name: '',
      sellingPrice: '',
      costPrice: 0,
      recipeMultiplier: 1,
      displayOrder: fields.length,
      active: true,
    })
  }

  return (
    <div className="space-y-3 rounded-xl border bg-muted/25 p-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h4 className="text-sm font-medium">Portions (optional)</h4>
          <p className="text-xs text-muted-foreground">
            e.g. Regular, Large, Full — each with its own price (Rs.) and recipe multiplier.
          </p>
        </div>
        <Button type="button" variant="outline" size="sm" onClick={handleAdd}>
          <Plus className="size-3.5" />
          Add Portion
        </Button>
      </div>

      {fields.length === 0 ? (
        <p className="rounded-lg border border-dashed py-3 text-center text-xs text-muted-foreground">
          No portions configured. Item will use its base selling and cost price.
        </p>
      ) : (
        <div className="space-y-2">
          {fields.map((field, index) => (
            <div
              key={field.id}
              className="grid grid-cols-1 gap-2 rounded-lg border bg-card p-2.5 sm:grid-cols-[1.2fr_100px_95px_85px_auto_auto] sm:items-start"
            >
              <FormField
                control={form.control}
                name={`portions.${index}.name`}
                render={({ field: f }) => (
                  <FormItem>
                    <Input {...f} placeholder="e.g. Large" className="h-8 text-xs" />
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name={`portions.${index}.sellingPrice`}
                render={({ field: f }) => (
                  <FormItem>
                    <Input
                      type="number"
                      step="0.01"
                      min="0.01"
                      placeholder="Sell Rs."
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
                name={`portions.${index}.costPrice`}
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
                name={`portions.${index}.recipeMultiplier`}
                render={({ field: f }) => (
                  <FormItem>
                    <Input
                      type="number"
                      step="0.1"
                      min="0.1"
                      placeholder="×1.0"
                      title="Recipe multiplier (e.g. 1.5 for Large)"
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
                name={`portions.${index}.active`}
                render={({ field: f }) => (
                  <FormItem className="flex h-8 items-center">
                    <Switch
                      checked={Boolean(f.value)}
                      onCheckedChange={f.onChange}
                      aria-label="Portion active"
                    />
                  </FormItem>
                )}
              />

              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label="Remove portion"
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
