import type { MailProvider } from "@/components/shared/mail-provider-icon"
import {
  AccessCoupling,
  type CouplingState,
} from "@/modules/onboarding/ui/components/access-coupling"

type AccessStageProps = {
  title: string
  provider: MailProvider
  couplingState: CouplingState
  typedLength?: number
  children: React.ReactNode
}

export function AccessStage({
  title,
  provider,
  couplingState,
  typedLength,
  children,
}: AccessStageProps) {
  return (
    <>
      <div className="flex flex-1 flex-col items-center justify-center gap-6 px-5 py-6 sm:px-8">
        <h1 className="site-lead text-center text-muted-foreground motion-safe:animate-in motion-safe:duration-700 motion-safe:fade-in">
          {title}
        </h1>
        {children}
      </div>
      <AccessCoupling
        provider={provider}
        state={couplingState}
        typedLength={typedLength}
      />
    </>
  )
}
