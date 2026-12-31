import { useTranslations } from "next-intl"
import { EnvelopeMascot } from "@/components/shared/envelope-mascot"
import { POST_BOXES } from "@/modules/onboarding/constants"
import { PostBox } from "@/modules/onboarding/ui/components/post-box"

export function PostBoxWall() {
  const t = useTranslations("onboarding.showcase")

  return (
    <div
      aria-hidden="true"
      className="-mx-10 grid max-h-104 min-h-0 flex-1 grid-cols-5 grid-rows-3 gap-2 motion-safe:animate-in motion-safe:duration-700 motion-safe:fade-in"
    >
      <div className="col-span-2 col-start-3 row-span-2 row-start-1 flex min-h-0 flex-col items-center justify-center gap-4 rounded-[4px] bg-background p-4 text-foreground">
        <EnvelopeMascot mood="idle" className="h-3/5" />
        <span className="site-eyebrow">{t("ownBox")}</span>
      </div>
      {POST_BOXES.map((box) => (
        <PostBox key={box.number} {...box} />
      ))}
    </div>
  )
}
