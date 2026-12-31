type ShowcasePanelProps = {
  title: string
  description: string
  promise: string
  children: React.ReactNode
}

export function ShowcasePanel({
  title,
  description,
  promise,
  children,
}: ShowcasePanelProps) {
  return (
    <aside className="sticky top-0 hidden h-svh flex-col justify-between gap-8 overflow-hidden bg-showcase py-12 text-secondary-foreground lg:flex xl:py-16">
      <div className="flex flex-col gap-5 px-10 motion-safe:animate-in motion-safe:duration-700 motion-safe:fade-in motion-safe:slide-in-from-bottom-4 xl:px-14">
        <h2 className="site-title max-w-xl">{title}</h2>
        <p className="site-lead max-w-md">{description}</p>
      </div>
      {children}
      <p className="site-body px-10 xl:px-14">{promise}</p>
    </aside>
  )
}
