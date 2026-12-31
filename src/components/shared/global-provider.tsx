"use client"

import { ThemeProvider } from "next-themes"
import { DirectionProvider } from "@/components/ui/direction"
import { Toaster } from "@/components/ui/sonner"
import { TooltipProvider } from "@/components/ui/tooltip"

type GlobalProviderProps = {
  children: React.ReactNode
}

export function GlobalProvider({ children }: GlobalProviderProps) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      <DirectionProvider direction="ltr">
        <TooltipProvider>
          {children}
          <Toaster
            richColors
            position="top-right"
            toastOptions={{ classNames: { toast: "cn-toast rounded-md!" } }}
          />
        </TooltipProvider>
      </DirectionProvider>
    </ThemeProvider>
  )
}
