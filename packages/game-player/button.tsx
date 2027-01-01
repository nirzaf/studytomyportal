import type { ComponentPropsWithRef } from 'react';

export function LearningButton({
  className,
  variant = 'primary',
  type = 'button',
  ...props
}: ComponentPropsWithRef<'button'> & { variant?: 'primary' | 'secondary' }) {
  return (
    <button
      {...props}
      className={className ? `ls-button ${className}` : 'ls-button'}
      type={type}
      data-variant={variant}
    />
  );
}
