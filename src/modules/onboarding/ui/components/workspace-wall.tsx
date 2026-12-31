import { INVITATION_CODE_LENGTH } from "@/lib/invitation-code"
import type { WorkspaceChoice } from "@/modules/onboarding/constants/workspace-choices"
import {
  WALL_CODE_DOOR_DELAY_MS,
  WALL_COLUMNS,
  WALL_DOOR_DELAY_MS,
  WALL_PLATE,
  WALL_ROWS,
} from "@/modules/onboarding/constants/workspace-wall"
import { WallBox } from "@/modules/onboarding/ui/components/wall-box"

type WorkspaceWallProps = {
  choice: WorkspaceChoice
  codeLength: number
  children: React.ReactNode
}

const PLATE_COLUMN = (WALL_PLATE.firstColumn + WALL_PLATE.lastColumn) / 2

const BOXES = Array.from({ length: WALL_COLUMNS * WALL_ROWS }, (_, index) => ({
  column: (index % WALL_COLUMNS) + 1,
  row: Math.floor(index / WALL_COLUMNS) + 1,
}))
  .filter(
    ({ column, row }) =>
      row > WALL_PLATE.lastRow ||
      column < WALL_PLATE.firstColumn ||
      column > WALL_PLATE.lastColumn
  )
  .map(({ column, row }, index) => ({
    column,
    row,
    number: index + 2,
    distance: Math.abs(column - PLATE_COLUMN) + (row - 1),
  }))

function installedReach(choice: WorkspaceChoice, codeLength: number) {
  if (choice === "personal") return 0
  if (choice === "create" || codeLength === INVITATION_CODE_LENGTH) {
    return WALL_COLUMNS
  }
  return codeLength ? codeLength + 1 : 0
}

export function WorkspaceWall({
  choice,
  codeLength,
  children,
}: WorkspaceWallProps) {
  const reach = installedReach(choice, codeLength)

  return (
    <div
      className="relative left-1/2 grid h-[122%] w-max -translate-x-1/2 grid-cols-[repeat(19,clamp(5.25rem,9vw,8.5rem))] grid-rows-3 gap-2 motion-safe:animate-in motion-safe:duration-1000 motion-safe:fill-mode-both motion-safe:fade-in motion-safe:slide-in-from-bottom-40"
    >
      {BOXES.map((box) => (
        <WallBox
          key={box.number}
          {...box}
          isInstalled={box.distance <= reach}
          delayPerBoxMs={
            choice === "join" ? WALL_CODE_DOOR_DELAY_MS : WALL_DOOR_DELAY_MS
          }
        />
      ))}
      <div className="relative col-span-3 col-start-9 row-span-2 row-start-1 min-h-0 overflow-hidden rounded-[4px] border-2 border-secondary bg-background p-4">
        <div
          key={choice === "create" ? "designer" : "mascot"}
          className="size-full motion-safe:animate-in motion-safe:duration-500 motion-safe:fade-in motion-safe:zoom-in-95"
        >
          {children}
        </div>
      </div>
    </div>
  )
}
