import { cn } from "@/lib/utils"

type SentenceRevealProps = {
  isShown: boolean
  children: React.ReactNode
}

export function SentenceReveal({ isShown, children }: SentenceRevealProps) {
  return (
    <div
      inert={!isShown}
      className={cn(
        "grid w-full transition-[grid-template-rows,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
        isShown ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
      )}
    >
      <div className="overflow-hidden">
        <div className="px-1 pt-3 pb-1 sm:pt-4">{children}</div>
      </div>
    </div>
  )
}
