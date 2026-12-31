import { DialogClose, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"

type ComposerFormProps = {
  onSubmit: React.FormEventHandler<HTMLFormElement>
  isPending: boolean
  pills?: React.ReactNode
  details?: React.ReactNode
  footnote?: React.ReactNode
  cancelLabel: string
  submitLabel: string
  pendingLabel: string
  children: React.ReactNode
}

export function ComposerForm({
  onSubmit,
  isPending,
  pills,
  details,
  footnote,
  cancelLabel,
  submitLabel,
  pendingLabel,
  children,
}: ComposerFormProps) {
  return (
    <form
      noValidate
      method="post"
      onSubmit={onSubmit}
      className="flex min-h-0 flex-1 flex-col"
    >
      <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-5 pt-2 pb-4">
        {children}
        {pills && (
          <div className="flex shrink-0 flex-wrap items-center gap-1.5">
            {pills}
          </div>
        )}
        {details}
      </div>
      <DialogFooter className="m-0 shrink-0 flex-row items-center justify-end gap-2 rounded-b-md bg-transparent px-4 py-3">
        {footnote && (
          <div className="app-meta mr-auto flex min-w-0 items-center gap-2 text-muted-foreground">
            {footnote}
          </div>
        )}
        <DialogClose
          disabled={isPending}
          render={
            <Button
              variant="outline"
              size="sm"
              className="rounded-md max-sm:hidden"
            />
          }
        >
          {cancelLabel}
        </DialogClose>
        <Button
          type="submit"
          size="sm"
          className="rounded-md max-sm:h-9 max-sm:px-4"
          disabled={isPending}
        >
          {isPending && <Spinner data-icon="inline-start" />}
          {isPending ? pendingLabel : submitLabel}
        </Button>
      </DialogFooter>
    </form>
  )
}
