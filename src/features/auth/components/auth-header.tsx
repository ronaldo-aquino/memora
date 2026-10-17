type AuthHeaderProps = {
  title: string
  description?: string
}

export function AuthHeader({ title, description }: AuthHeaderProps) {
  return (
    <div>
      <h1 className="font-heading text-[26px] leading-tight font-semibold tracking-tight min-[700px]:text-3xl">
        {title}
      </h1>
      {description && <p className="mt-1.5 text-muted-foreground">{description}</p>}
    </div>
  )
}
