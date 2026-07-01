'use client'

import type { ButtonHTMLAttributes, ReactNode, Ref } from 'react'
import { tv, type VariantProps } from 'tailwind-variants'

import { cn } from '@/lib/utils'
import { Spinner } from './spinner'

/** Réplica del Button de @aleluya/ui (rounded-full + lift en hover/focus). */
export const buttonStyles = tv({
  base: [
    'font-montserrat group inline-flex transform items-center justify-center gap-1 overflow-hidden rounded-full text-sm font-bold outline-none transition-all duration-200 ease-in-out',
    'hover:-translate-x-[0.25rem] hover:-translate-y-[0.25rem] hover:cursor-pointer hover:shadow-[0.25rem_0.25rem_0px_0px] hover:shadow-black',
    'focus-visible:-translate-x-[0.25rem] focus-visible:-translate-y-[0.25rem] focus-visible:shadow-[0.25rem_0.25rem_0px_0px] focus-visible:shadow-black',
    'active:!translate-x-0 active:!translate-y-0 active:!shadow-none',
    'disabled:pointer-events-none disabled:select-none',
  ],
  variants: {
    variant: {
      solid: 'bg-primary-600 text-white disabled:bg-gray-200 disabled:text-gray-300',
      outlined:
        'border-primary-600 border bg-white text-black disabled:border-gray-200 disabled:text-gray-300',
      ghost:
        'bg-transparent text-gray-600 hover:bg-primary-100 hover:shadow-none disabled:text-gray-300',
      danger: 'bg-error-600 text-white disabled:bg-gray-200 disabled:text-gray-300',
      link: 'text-primary-600 !h-fit !w-fit transform-none !p-0 font-semibold shadow-none hover:!translate-x-0 hover:!translate-y-0 hover:bg-transparent hover:underline hover:shadow-none',
    },
    size: {
      small: 'lead2 h-4 px-2',
      medium: 'lead2 h-5 px-3',
      large: 'lead1 h-6 px-4',
    },
    fullWidth: { true: 'w-full', false: 'w-auto' },
  },
  defaultVariants: { variant: 'solid', size: 'medium', fullWidth: false },
})

export interface ButtonProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className'>,
    VariantProps<typeof buttonStyles> {
  ref?: Ref<HTMLButtonElement>
  className?: string
  startIcon?: ReactNode
  endIcon?: ReactNode
  isPending?: boolean
  pendingText?: string
}

export function Button({
  ref,
  className,
  variant,
  size,
  fullWidth,
  startIcon,
  endIcon,
  isPending,
  pendingText,
  children,
  disabled,
  ...props
}: ButtonProps) {
  return (
    <button
      ref={ref}
      className={buttonStyles({ variant, size, fullWidth, className })}
      disabled={disabled || isPending}
      {...props}
    >
      {isPending ? (
        <>
          <Spinner size={size === 'small' ? 16 : 18} className="stroke-current" />
          {pendingText ?? children}
        </>
      ) : (
        <>
          {startIcon}
          {children}
          {endIcon}
        </>
      )}
    </button>
  )
}
