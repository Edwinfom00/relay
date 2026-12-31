import { cn } from "@/lib/utils"

type TwoToneHeadingProps = {
  as: "h1" | "h2"
  title: string
  titleMuted: string
  className?: string
}

export function TwoToneHeading({
  as: Heading,
  title,
  titleMuted,
  className,
}: TwoToneHeadingProps) {
  return (
    <Heading className={cn("flex flex-col", className)}>
      <span>{title} </span>
      <span className="text-muted-foreground">{titleMuted}</span>
    </Heading>
  )
}
