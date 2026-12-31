type AuthHeaderProps = {
  title: string
  description: React.ReactNode
}

export function AuthHeader({ title, description }: AuthHeaderProps) {
  return (
    <div className="flex flex-col gap-2">
      <h1 className="site-form-title">{title}</h1>
      <p className="site-body wrap-anywhere text-muted-foreground">{description}</p>
    </div>
  )
}
