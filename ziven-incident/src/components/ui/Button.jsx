/**
 * Botón reutilizable.
 * variant: 'primary' | 'outline' | 'ghost'
 * as: 'button' (por defecto) o 'a'
 */
export default function Button({
  as: Tag = 'button',
  variant = 'primary',
  block = false,
  className = '',
  children,
  ...props
}) {
  const classes = ['btn', `btn--${variant}`, block && 'btn--block', className].filter(Boolean).join(' ');
  const extra = Tag === 'button' && !props.type ? { type: 'button' } : {};
  return (
    <Tag className={classes} {...extra} {...props}>
      {children}
    </Tag>
  );
}
