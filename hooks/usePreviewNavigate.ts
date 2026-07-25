'use client'

import { useCallback } from 'react'
import { useRouter } from 'next/navigation'

type NavigateOptions = {
  replace?: boolean
  scroll?: boolean
}

export default function usePreviewNavigate() {
  const router = useRouter()

  return useCallback(
    (to: string, options?: NavigateOptions) => {
      if (options?.replace) {
        router.replace(to, { scroll: options.scroll })
      } else {
        router.push(to, { scroll: options?.scroll })
      }
    },
    [router],
  )
}
