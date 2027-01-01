type InboxFrameProps = {
  children: React.ReactNode
}

export function InboxFrame({ children }: InboxFrameProps) {
  return (
    <div className="flex h-[calc(100svh-3rem-var(--mail-tray,0rem))] min-h-0 w-full gap-2 md:h-[calc(100svh-var(--mail-tray,0rem))] md:p-2">
      {children}
    </div>
  )
}
