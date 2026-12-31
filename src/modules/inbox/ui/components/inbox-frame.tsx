type InboxFrameProps = {
  children: React.ReactNode
}

export function InboxFrame({ children }: InboxFrameProps) {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col">
      {children}
    </div>
  )
}
