interface AvatarProps {
  name: string
  size?: 'small' | 'medium' | 'large'
  imageUrl?: string
  className?: string
}

export function Avatar({ name, size = 'medium', imageUrl, className = '' }: AvatarProps) {
  const initials = name
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)

  const sizeStyles = {
    small: 'w-8 h-8 text-xs',
    medium: 'w-10 h-10 text-sm',
    large: 'w-16 h-16 text-xl',
  }

  const combinedClassName = `
    ${sizeStyles[size]}
    rounded-full
    bg-gradient-to-r from-purple-400 to-blue-400
    text-white
    font-bold
    flex items-center justify-center
    ${className}
  `.trim()

  if (imageUrl) {
    return (
      <img
        src={imageUrl}
        alt={`${name}'s avatar`}
        className={combinedClassName}
      />
    )
  }

  return (
    <div className={combinedClassName} aria-label={`${name}'s avatar`}>
      {initials}
    </div>
  )
}
