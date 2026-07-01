import type {
  InputHTMLAttributes,
  LabelHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from 'react'

import { cn } from '@/lib/utils'

const baseControl =
  'w-full rounded-[0.25rem] border border-gray-200 bg-white px-3 py-2 body2 text-gray-600 outline-none transition-colors placeholder:text-gray-300 focus:border-primary-600 disabled:bg-gray-100 disabled:text-gray-300'

export function Label({
  className,
  children,
  ...props
}: LabelHTMLAttributes<HTMLLabelElement> & { children: ReactNode }) {
  return (
    <label className={cn('lead2 mb-1 block text-gray-600', className)} {...props}>
      {children}
    </label>
  )
}

export function Input({
  className,
  ...props
}: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn(baseControl, className)} {...props} />
}

export function Textarea({
  className,
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea className={cn(baseControl, 'min-h-24 resize-y', className)} {...props} />
  )
}

export function Select({
  className,
  children,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select className={cn(baseControl, 'cursor-pointer', className)} {...props}>
      {children}
    </select>
  )
}

export function Field({
  label,
  htmlFor,
  error,
  hint,
  children,
}: {
  label?: string
  htmlFor?: string
  error?: string
  hint?: string
  children: ReactNode
}) {
  return (
    <div className="w-full">
      {label ? <Label htmlFor={htmlFor}>{label}</Label> : null}
      {children}
      {hint && !error ? <p className="small mt-1 text-gray-300">{hint}</p> : null}
      {error ? <p className="small mt-1 text-error-600">{error}</p> : null}
    </div>
  )
}
