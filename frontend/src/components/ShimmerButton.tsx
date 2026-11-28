import React from 'react';

interface ShimmerButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  variant?: 'accent' | 'dark';
}

export const ShimmerButton: React.FC<ShimmerButtonProps> = ({
  children,
  variant = 'accent',
  className = '',
  ...props
}) => {
  return (
    <button className={`btn-solid btn-solid--${variant} ${className}`} {...props}>
      {children}
    </button>
  );
};
