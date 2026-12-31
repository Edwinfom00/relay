import { Inter_Tight, Marcellus } from "next/font/google"
import { cn } from "@/lib/utils"

const interTight = Inter_Tight({
  variable: "--font-inter-tight",
  subsets: ["latin"],
})

const marcellus = Marcellus({
  variable: "--font-marcellus",
  subsets: ["latin"],
  weight: "400",
})

type SiteSurfaceProps = {
  children: React.ReactNode
  className?: string
}

export function SiteSurface({ children, className }: SiteSurfaceProps) {
  return (
    <div
      className={cn(
        interTight.variable,
        marcellus.variable,
        "surface-site flex flex-1 flex-col bg-canvas",
        className
      )}
    >
      {children}
    </div>
  )
}
