import { useMemo } from 'react'
import { useFieldArray, useWatch } from 'react-hook-form'
import { Plus, Trash2, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { MoneyText } from '@/components/common/MoneyText'
import { FormField, FormItem, FormMessage } from '@/components/ui/form'

export function RecipeEditor({ form, ingredients = [] }) {
  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: 'recipe',
  })

  const watchedRecipe = useWatch({ control: form.control, name: 'recipe' })
  const recipeValues = useMemo(() => watchedRecipe ?? [], [watchedRecipe])

  const ingredientMap = useMemo(() => {
    const map = new Map()
    ingredients.forEach((ing) => map.set(Number(ing.id), ing))
    return map
  }, [ingredients])

  const selectedIds = useMemo(
    () => new Set(recipeValues.map((r) => Number(r?.ingredientId)).filter(Boolean)),
    [recipeValues]
  )

  const suggestedCost = useMemo(() => {
    return recipeValues.reduce((sum, row) => {
      const ing = ingredientMap.get(Number(row?.ingredientId))
      const qty = Number(row?.quantity ?? 0)
      if (!ing || !Number.isFinite(qty) || qty <= 0) return sum
      return sum + qty * Number(ing.unitCost ?? 0)
    }, 0)
  }, [recipeValues, ingredientMap])

  const handleAddRow = () => {
    const nextAvailable = ingredients.find((ing) => !selectedIds.has(Number(ing.id)))
    append({
      ingredientId: nextAvailable ? nextAvailable.id : '',
      quantity: '',
    })
  }

  return (
    <div className="space-y-3 rounded-xl border bg-muted/25 p-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h4 className="text-sm font-medium">Recipe (per 1 portion)</h4>
          <p className="text-xs text-muted-foreground">
            Ingredients deducted automatically when this item is ordered.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleAddRow}
          disabled={ingredients.length === 0 || selectedIds.size >= ingredients.length}
        >
          <Plus className="size-3.5" />
          Add Ingredient
        </Button>
      </div>

      {fields.length === 0 ? (
        <p className="rounded-lg border border-dashed py-4 text-center text-xs text-muted-foreground">
          No recipe ingredients added yet.
        </p>
      ) : (
        <div className="space-y-2">
          {fields.map((field, index) => {
            const currentId = Number(recipeValues[index]?.ingredientId)
            const currentIng = ingredientMap.get(currentId)
            const qty = Number(recipeValues[index]?.quantity ?? 0)
            const lineCost =
              currentIng && Number.isFinite(qty) && qty > 0
                ? qty * Number(currentIng.unitCost ?? 0)
                : 0

            return (
              <div
                key={field.id}
                className="grid grid-cols-1 gap-2 rounded-lg border bg-card p-2.5 sm:grid-cols-[1fr_130px_100px_auto] sm:items-start"
              >
                <FormField
                  control={form.control}
                  name={`recipe.${index}.ingredientId`}
                  render={({ field: ingField }) => {
                    const strVal = ingField.value ? String(ingField.value) : ''
                    const selected = ingredientMap.get(Number(ingField.value))
                    return (
                      <FormItem>
                        <Select
                          value={strVal}
                          onValueChange={(val) => ingField.onChange(Number(val))}
                        >
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder="Select ingredient">
                              {selected ? `${selected.name} (${selected.unit})` : 'Select ingredient'}
                            </SelectValue>
                          </SelectTrigger>
                          <SelectContent>
                            {ingredients.map((ing) => {
                              const alreadyUsed =
                                selectedIds.has(Number(ing.id)) && Number(ing.id) !== currentId
                              return (
                                <SelectItem
                                  key={ing.id}
                                  value={String(ing.id)}
                                  disabled={alreadyUsed}
                                >
                                  {ing.name} ({ing.unit})
                                </SelectItem>
                              )
                            })}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )
                  }}
                />

                <FormField
                  control={form.control}
                  name={`recipe.${index}.quantity`}
                  render={({ field: qtyField }) => (
                    <FormItem>
                      <div className="relative flex items-center">
                        <Input
                          type="number"
                          step="0.001"
                          min="0"
                          placeholder="Qty"
                          value={qtyField.value ?? ''}
                          onChange={(e) =>
                            qtyField.onChange(e.target.value === '' ? '' : Number(e.target.value))
                          }
                          className="pr-10"
                        />
                        {currentIng && (
                          <span className="pointer-events-none absolute right-2 text-[11px] font-medium text-muted-foreground">
                            {currentIng.unit}
                          </span>
                        )}
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="flex h-8 items-center justify-end text-xs font-medium text-muted-foreground">
                  <MoneyText amount={lineCost} />
                </div>

                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Remove ingredient"
                  onClick={() => remove(index)}
                  className="text-muted-foreground hover:text-destructive"
                >
                  <Trash2 className="size-4" />
                </Button>
              </div>
            )
          })}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-2.5 text-sm">
        <div className="flex items-center gap-2">
          <span className="text-muted-foreground">Suggested Cost (from recipe):</span>
          <MoneyText amount={suggestedCost} className="font-semibold text-foreground" />
        </div>
        {suggestedCost > 0 && (
          <Button
            type="button"
            variant="secondary"
            size="xs"
            onClick={() =>
              form.setValue('costPrice', Number(suggestedCost.toFixed(2)), { shouldValidate: true })
            }
          >
            <Sparkles className="size-3" />
            Use as Cost Price
          </Button>
        )}
      </div>
    </div>
  )
}
