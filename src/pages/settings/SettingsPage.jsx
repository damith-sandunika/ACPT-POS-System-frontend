import { useEffect } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2, Save } from 'lucide-react'
import { toast } from 'sonner'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Form } from '@/components/ui/form'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { PageHeader } from '@/components/common/PageHeader'
import { ErrorState } from '@/components/common/ErrorState'
import { NumberField, TextareaField, TextField } from '@/components/common/FormFields'
import { settingsSchema } from '@/schemas/settingsSchemas'
import { useSettings, useUpdateSettings } from '@/hooks/queries/useSettings'
import { applyServerErrors } from '@/lib/formErrors'

export function SettingsPage() {
  const { data: settings, isLoading, isError, error, refetch } = useSettings()
  const updateMutation = useUpdateSettings()

  const form = useForm({
    resolver: zodResolver(settingsSchema),
    defaultValues: {
      shopName: '',
      shopAddress: '',
      shopPhone: '',
      receiptFooter: '',
      serviceChargePercent: 10,
      maxCashierDiscountPercent: 20,
    },
  })

  useEffect(() => {
    if (settings) {
      form.reset({
        shopName: settings.shopName ?? '',
        shopAddress: settings.shopAddress ?? '',
        shopPhone: settings.shopPhone ?? '',
        receiptFooter: settings.receiptFooter ?? '',
        serviceChargePercent: settings.serviceChargePercent ?? 10,
        maxCashierDiscountPercent: settings.maxCashierDiscountPercent ?? 20,
      })
    }
  }, [settings, form])

  const watched = useWatch({ control: form.control })

  const onSubmit = async (values) => {
    try {
      await updateMutation.mutateAsync({
        shopName: values.shopName,
        shopAddress: values.shopAddress?.trim() || '',
        shopPhone: values.shopPhone?.trim() || '',
        receiptFooter: values.receiptFooter?.trim() || '',
        serviceChargePercent: Number(values.serviceChargePercent),
        maxCashierDiscountPercent: Number(values.maxCashierDiscountPercent),
      })
      toast.success('Settings saved successfully')
    } catch (err) {
      applyServerErrors(err, form.setError, 'Failed to save settings')
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Shop Settings"
        description="Configure receipt branding, dine-in service charge, and cashier discount limits."
      />

      {isLoading ? (
        <div className="grid gap-6 lg:grid-cols-3">
          <Skeleton className="h-96 rounded-xl lg:col-span-2" />
          <Skeleton className="h-72 rounded-xl" />
        </div>
      ) : isError ? (
        <ErrorState message={error?.message || 'Failed to load settings'} onRetry={refetch} />
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 lg:col-span-2">
              <Card className="rounded-xl">
                <CardHeader>
                  <CardTitle className="text-base">Shop &amp; Receipt Details</CardTitle>
                  <CardDescription>
                    Printed on every 80mm thermal customer receipt.
                  </CardDescription>
                </CardHeader>
                <CardContent className="grid gap-4 sm:grid-cols-2">
                  <TextField
                    control={form.control}
                    name="shopName"
                    label="Shop Name"
                    placeholder="e.g. Lanka Spice Kitchen"
                    className="sm:col-span-2"
                  />
                  <TextField
                    control={form.control}
                    name="shopPhone"
                    label="Phone Number"
                    placeholder="e.g. 011 234 5678"
                  />
                  <TextField
                    control={form.control}
                    name="shopAddress"
                    label="Address"
                    placeholder="e.g. No. 12, Galle Road, Colombo 03"
                  />
                  <TextareaField
                    control={form.control}
                    name="receiptFooter"
                    label="Receipt Footer Message"
                    placeholder="Thank you! Come again."
                    rows={3}
                    className="sm:col-span-2"
                  />
                </CardContent>
              </Card>

              <Card className="rounded-xl">
                <CardHeader>
                  <CardTitle className="text-base">POS &amp; Billing Rules</CardTitle>
                  <CardDescription>
                    Default percentages applied across new orders.
                  </CardDescription>
                </CardHeader>
                <CardContent className="grid gap-4 sm:grid-cols-2">
                  <NumberField
                    control={form.control}
                    name="serviceChargePercent"
                    label="Dine-In Service Charge (%)"
                    suffix="%"
                    min={0}
                    max={100}
                    step="0.01"
                    description="Applied automatically to Dine-In orders only."
                  />
                  <NumberField
                    control={form.control}
                    name="maxCashierDiscountPercent"
                    label="Max Cashier Discount (%)"
                    suffix="%"
                    min={0}
                    max={100}
                    step="0.01"
                    description="Cashiers cannot exceed this effective discount; Admins have no limit."
                  />
                </CardContent>
              </Card>

              <div className="flex justify-end">
                <Button type="submit" size="lg" disabled={updateMutation.isPending}>
                  {updateMutation.isPending ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <Save className="size-4" />
                  )}
                  Save Settings
                </Button>
              </div>
            </form>
          </Form>

          {/* Live 80mm Receipt Header/Footer Preview */}
          <Card className="rounded-xl h-fit">
            <CardHeader>
              <CardTitle className="text-base">Receipt Preview (80mm)</CardTitle>
              <CardDescription>Live preview of your printed header &amp; footer</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="mx-auto max-w-[270px] rounded-lg border bg-white p-4 font-mono text-[11px] leading-snug text-black shadow-xs">
                <div className="text-center">
                  <div className="text-sm font-bold uppercase">
                    {watched.shopName || 'YOUR SHOP NAME'}
                  </div>
                  {watched.shopAddress && (
                    <div className="mt-0.5 text-[10px]">{watched.shopAddress}</div>
                  )}
                  {watched.shopPhone && (
                    <div className="text-[10px]">Tel: {watched.shopPhone}</div>
                  )}
                </div>
                <div className="my-2 border-t border-dashed border-black" />
                <div className="flex justify-between text-[10px]">
                  <span>Chicken Kottu x2</span>
                  <span>2,400.00</span>
                </div>
                <div className="flex justify-between text-[10px]">
                  <span>Service ({watched.serviceChargePercent ?? 0}%)</span>
                  <span>
                    {((2400 * Number(watched.serviceChargePercent ?? 0)) / 100).toLocaleString(
                      'en-US',
                      { minimumFractionDigits: 2, maximumFractionDigits: 2 }
                    )}
                  </span>
                </div>
                <div className="my-2 border-t border-dashed border-black" />
                <div className="whitespace-pre-line text-center text-[10px]">
                  {watched.receiptFooter || 'Thank you! Come again.'}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}
