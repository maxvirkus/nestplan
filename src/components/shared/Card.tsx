import type { PropsWithChildren, ReactNode } from 'react'

interface CardProps extends PropsWithChildren {
  title: string
  subtitle?: string
  action?: ReactNode
}

export const Card = ({ title, subtitle, action, children }: CardProps) => {
  return (
    <section className="card">
      <header className="card-header">
        <div>
          <h2>{title}</h2>
          {subtitle ? <p className="card-subtitle">{subtitle}</p> : null}
        </div>
        {action ? <div>{action}</div> : null}
      </header>
      <div className="card-body">{children}</div>
    </section>
  )
}
