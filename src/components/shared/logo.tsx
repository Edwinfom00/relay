import { LOGO_MARK_PATH, LOGO_WORDMARK_PATH } from "./logo-paths"
import { cn } from "@/lib/utils"

const LOGO_NAME = "Relay"

const LOGO_DEFAULT_SIZE = 32

const LOGO_VARIANTS = {
  full: {
    viewBox: "2 0 91 32",
    paths: [LOGO_MARK_PATH, LOGO_WORDMARK_PATH],
  },
  mark: {
    viewBox: "0 0 32 32",
    paths: [LOGO_MARK_PATH],
  },
  wordmark: {
    viewBox: "37 0 56 32",
    paths: [LOGO_WORDMARK_PATH],
  },
} as const

export type LogoVariant = keyof typeof LOGO_VARIANTS

type LogoProps = Omit<
  React.ComponentProps<"svg">,
  "children" | "viewBox" | "width" | "height"
> & {
  variant?: LogoVariant
  size?: number
}

export function Logo({
  variant = "full",
  size = LOGO_DEFAULT_SIZE,
  className,
  ...props
}: LogoProps) {
  const { viewBox, paths } = LOGO_VARIANTS[variant]

  return (
    <svg
      role="img"
      aria-label={LOGO_NAME}
      viewBox={viewBox}
      height={size}
      fill="currentColor"
      className={cn("w-auto shrink-0", className)}
      {...props}
    >
      {paths.map((path) => (
        <path key={path} d={path} />
      ))}
    </svg>
  )
}
