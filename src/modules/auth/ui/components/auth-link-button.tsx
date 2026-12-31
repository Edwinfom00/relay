import Link from "next/link"
import { Button } from "@/components/ui/button"

type AuthLinkButtonProps = {
  href: string
  children: React.ReactNode
}

export function AuthLinkButton({ href, children }: AuthLinkButtonProps) {
  return (
    <Button
      variant="secondary"
      className="h-10 w-full rounded-md"
      nativeButton={false}
      render={<Link href={href} />}
    >
      {children}
    </Button>
  )
}
