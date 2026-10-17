import { useContext, useEffect } from 'react'
import { PageHeaderContext, type PageHeader } from './page-header-context'

export function usePageHeader(header: PageHeader | null) {
  const context = useContext(PageHeaderContext)
  const setHeader = context?.setHeader

  useEffect(() => {
    if (!setHeader) return
    setHeader(header)
    return () => setHeader(null)
  }, [setHeader, header])
}
