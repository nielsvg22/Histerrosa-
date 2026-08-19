import type { ReactNode } from 'react'
import { Logo } from './Logo'

interface AppShellProps {
  children: ReactNode
  showHeader?: boolean
  headerRight?: ReactNode
}

export function AppShell({ children, showHeader = true, headerRight }: AppShellProps) {
  return (
    <div className="relative mx-auto flex min-h-screen max-w-md flex-col safe-x">
      {showHeader && (
        <header className="safe-top flex items-center justify-between py-4">
          <Logo />
          {headerRight}
        </header>
      )}
      <main className="flex flex-1 flex-col">{children}</main>
    </div>
  )
}
