import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { PageShell } from '@/components/common/PageShell'
import { ecommerceApi } from '@/services/api/ecommerceApi'
import { useState } from 'react'

export function AddressesPage() {
  const queryClient = useQueryClient()
  const addressesQuery = useQuery({ queryKey: ['addresses'], queryFn: ecommerceApi.addresses.list })
  const [title, setTitle] = useState('')
  const [fullName, setFullName] = useState('')
  const [phone, setPhone] = useState('')
  const [city, setCity] = useState('')
  const [district, setDistrict] = useState('')
  const [street, setStreet] = useState('')
  const [zipCode, setZipCode] = useState('')
  const [fullAddress, setFullAddress] = useState('')
  const [isDefault, setIsDefault] = useState(false)

  const addMutation = useMutation({
    mutationFn: ecommerceApi.addresses.create,
    onSuccess: async () => {
      toast.success('Address added')
      await queryClient.invalidateQueries({ queryKey: ['addresses'] })
    },
  })
  const removeMutation = useMutation({
    mutationFn: ecommerceApi.addresses.remove,
    onSuccess: async () => {
      toast.success('Address removed')
      await queryClient.invalidateQueries({ queryKey: ['addresses'] })
    },
  })

  return (
    <PageShell title="Addresses" description="Loaded from `AddressesController`">
      <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <Card>
          <CardContent className="space-y-3 p-6">
            {addressesQuery.data?.map((address) => (
              <div key={address.id} className="rounded-md border border-border p-4 text-sm">
                <div className="flex items-center justify-between">
                  <strong>{address.title}</strong>
                  <Button variant="ghost" size="sm" onClick={() => removeMutation.mutate(address.id)}>
                    Remove
                  </Button>
                </div>
                <p>{address.fullName}</p>
                <p>{address.city} / {address.district}</p>
                <p className="text-muted-foreground">{address.fullAddress}</p>
              </div>
            ))}
          </CardContent>
        </Card>
        <Card>
          <CardContent className="space-y-3 p-6">
            <Input placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} />
            <Input placeholder="Full name" value={fullName} onChange={(e) => setFullName(e.target.value)} />
            <Input placeholder="Phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
            <div className="grid gap-3 sm:grid-cols-2">
              <Input placeholder="City" value={city} onChange={(e) => setCity(e.target.value)} />
              <Input placeholder="District" value={district} onChange={(e) => setDistrict(e.target.value)} />
            </div>
            <Input placeholder="Street" value={street} onChange={(e) => setStreet(e.target.value)} />
            <Input placeholder="Zip code" value={zipCode} onChange={(e) => setZipCode(e.target.value)} />
            <Textarea placeholder="Full address" value={fullAddress} onChange={(e) => setFullAddress(e.target.value)} />
            <div className="flex items-center justify-between rounded-md border border-border px-3 py-2">
              <span className="text-sm">Default</span>
              <Switch checked={isDefault} onCheckedChange={setIsDefault} />
            </div>
            <Button
              type="button"
              onClick={() =>
                addMutation.mutate({
                  title,
                  fullName,
                  phone,
                  city,
                  district,
                  street,
                  zipCode,
                  fullAddress,
                  isDefault,
                })
              }
            >
              Add address
            </Button>
          </CardContent>
        </Card>
      </div>
    </PageShell>
  )
}
