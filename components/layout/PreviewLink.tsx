'use client'

import Link from 'next/link'
import type { ComponentProps } from 'react'

type PreviewLinkProps = Omit<ComponentProps<typeof Link>, 'href'> & {
  to: string
}

export default function PreviewLink({ to, ...props }: PreviewLinkProps) {
  return <Link href={to} {...props} />
}
