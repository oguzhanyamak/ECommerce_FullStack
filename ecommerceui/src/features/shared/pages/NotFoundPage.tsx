import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { routes } from '@/constants/routes'

export function NotFoundPage() {
  return (
    <div className="grid min-h-screen place-items-center px-4">
      <div className="space-y-4 text-center">
        <h1 className="text-3xl font-semibold">Page not found</h1>
        <p className="text-sm text-muted-foreground">
          The requested route does not exist in this shell.
        </p>
        <Button asChild>
          <Link to={routes.home}>Go home</Link>
        </Button>
      </div>
    </div>
  )
}
