"use client"

import { useState } from "react"
import { ChevronDownIcon } from "lucide-react"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import {
  SidebarGroup,
  SidebarGroupLabel,
  useSidebar,
} from "@/components/ui/sidebar"
import { cn } from "@/lib/utils"

type NavGroupProps = {
  label: string
  tag?: string
  action?: React.ReactNode
  className?: string
  children: React.ReactNode
}

export function NavGroup({
  label,
  tag,
  action,
  className,
  children,
}: NavGroupProps) {
  const { state, isMobile } = useSidebar()
  const [isOpen, setIsOpen] = useState(true)
  const isIconOnly = state === "collapsed" && !isMobile

  return (
    <Collapsible open={isOpen || isIconOnly} onOpenChange={setIsOpen}>
      <SidebarGroup className={cn("px-3 py-1", className)}>
        <SidebarGroupLabel
          render={<CollapsibleTrigger disabled={isIconOnly} />}
          className="app-meta group/label w-full gap-1 px-2.5 font-normal text-muted-foreground transition-[margin,opacity,color] hover:text-sidebar-foreground"
        >
          {label}
          <ChevronDownIcon
            aria-hidden="true"
            className="size-3.5! -rotate-90 transition-transform duration-300 ease-[cubic-bezier(0.34,1.3,0.64,1)] group-data-panel-open/label:rotate-0 motion-reduce:transition-none"
          />
          {tag && <span className="ml-auto">{tag}</span>}
        </SidebarGroupLabel>
        {action}
        <CollapsibleContent className="h-(--collapsible-panel-height) overflow-hidden transition-[height,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] data-ending-style:h-0 data-ending-style:opacity-0 data-starting-style:h-0 data-starting-style:opacity-0 motion-reduce:transition-none">
          {children}
        </CollapsibleContent>
      </SidebarGroup>
    </Collapsible>
  )
}
