type InboxFrameProps = {
  children: React.ReactNode
}

export function InboxFrame({ children }: InboxFrameProps) {
  return (
    <main className="mx-auto flex min-h-svh w-full max-w-6xl flex-col">
      {children}
    </main>
  )
}
