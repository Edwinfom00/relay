import {
  EnvelopeMascot,
  type MascotMood,
} from "@/components/shared/envelope-mascot"

type MascotPlateProps = {
  name: string
  mood: MascotMood
  gaze: number
}

export function MascotPlate({ name, mood, gaze }: MascotPlateProps) {
  return (
    <div
      aria-hidden="true"
      className="flex size-full min-h-0 flex-col items-center justify-center gap-4"
    >
      <EnvelopeMascot mood={mood} gaze={gaze} className="h-3/5" />
      <span className="site-heading max-w-full truncate px-2">{name}</span>
    </div>
  )
}
