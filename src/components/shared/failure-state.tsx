"use client"

import {
  EnvelopeMascot,
  type MascotMood,
} from "@/components/shared/envelope-mascot"
import { PostmarkRing } from "@/components/shared/postmark-ring"
import { useWanderingGaze } from "@/hooks/use-wandering-gaze"
import { cn } from "@/lib/utils"

type FailureStateProps = {
  digits?: readonly [string, string]
  mood: MascotMood
  ringText: string
  title: string
  description: string
  reference?: string
  children: React.ReactNode
}

const DIGIT_CLASS_NAME =
  "font-heading text-[clamp(7rem,25vw,19rem)] leading-none tracking-[-0.06em] motion-safe:animate-in motion-safe:duration-700 motion-safe:fill-mode-both motion-safe:fade-in"

export function FailureState({
  digits,
  mood,
  ringText,
  title,
  description,
  reference,
  children,
}: FailureStateProps) {
  const gaze = useWanderingGaze(mood === "watching")

  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-8 px-5 py-10 text-center sm:gap-10">
      <div
        aria-hidden="true"
        className="flex items-center justify-center gap-[1.5vw] select-none"
      >
        {digits && (
          <span
            className={cn(
              DIGIT_CLASS_NAME,
              "motion-safe:slide-in-from-left-24"
            )}
          >
            {digits[0]}
          </span>
        )}
        <div
          className={
            digits ? "size-[clamp(7.5rem,25vw,18rem)]" : "size-48 sm:size-56"
          }
        >
          <PostmarkRing text={ringText} isJammed={mood !== "watching"}>
            <EnvelopeMascot mood={mood} gaze={gaze} className="h-[46%]" />
          </PostmarkRing>
        </div>
        {digits && (
          <span
            className={cn(
              DIGIT_CLASS_NAME,
              "motion-safe:slide-in-from-right-24"
            )}
          >
            {digits[1]}
          </span>
        )}
      </div>
      <div className="flex max-w-xl flex-col items-center gap-3 motion-safe:animate-in motion-safe:delay-300 motion-safe:duration-700 motion-safe:fill-mode-both motion-safe:fade-in motion-safe:slide-in-from-bottom-4">
        <h1 className={digits ? "site-title" : "site-form-title"}>{title}</h1>
        <p className="site-body text-muted-foreground">{description}</p>
        {reference && (
          <p className="text-sm text-muted-foreground">{reference}</p>
        )}
      </div>
      <div className="flex flex-wrap justify-center gap-2.5 motion-safe:animate-in motion-safe:delay-500 motion-safe:duration-700 motion-safe:fill-mode-both motion-safe:fade-in">
        {children}
      </div>
    </div>
  )
}
