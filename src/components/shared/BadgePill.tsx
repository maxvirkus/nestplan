interface BadgePillProps {
  label: string
  tone?: 'default' | 'success' | 'warn'
}

export const BadgePill = ({ label, tone = 'default' }: BadgePillProps) => {
  return <span className={`badge-pill badge-pill--${tone}`}>{label}</span>
}
