import { useNavigate } from 'react-router-dom'
import { Compass } from 'lucide-react'
import { AppShell } from '../components/AppShell'
import { ErrorState } from '../components/ErrorState'
import { Button } from '../components/ui/Button'

export function NotFoundPage() {
  const navigate = useNavigate()
  return (
    <AppShell showHeader={false}>
      <div className="flex flex-1 flex-col items-center justify-center safe-top safe-bottom">
        <ErrorState
          icon={<Compass className="h-7 w-7" />}
          title="Pagina niet gevonden"
          message="Deze pagina bestaat niet."
          action={
            <Button size="md" onClick={() => navigate('/')}>
              Terug naar start
            </Button>
          }
        />
      </div>
    </AppShell>
  )
}
