type InboxFrameProps = {
  children: React.ReactNode
}

export function InboxFrame({ children }: InboxFrameProps) {
  return (
    <div className="flex h-[calc(100svh-3rem)] min-h-0 w-full gap-2 md:h-svh md:py-2 md:pr-2">
      {children}
    </div>
  )
}
