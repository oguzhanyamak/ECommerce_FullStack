import { Link } from 'react-router-dom'
import { PageShell } from '@/components/common/PageShell'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { routes } from '@/constants/routes'

export function AdminUsersPage() {
  return (
    <PageShell title="Kullanıcı Yönetimi" description="Kullanıcı listesi ve rol atama yakında eklenecek.">
      <Card>
        <CardContent className="space-y-4 p-6">
          <p className="text-sm text-muted-foreground">
            Şu an kullanıcı kayıtları API üzerinden yönetilemiyor. Rol atama işlemleri Operasyonlar sekmesinden
            görüntülenebilir.
          </p>
          <Button asChild variant="outline">
            <Link to={routes.admin}>Panele Dön</Link>
          </Button>
        </CardContent>
      </Card>
    </PageShell>
  )
}
