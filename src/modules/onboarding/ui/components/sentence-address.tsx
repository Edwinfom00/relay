type SentenceAddressProps = {
  address: string
}

export function SentenceAddress({ address }: SentenceAddressProps) {
  return (
    <span className="min-w-0 text-secondary underline decoration-2 underline-offset-8 wrap-anywhere max-sm:text-[1.7rem] dark:text-foreground">
      {address}
    </span>
  )
}
