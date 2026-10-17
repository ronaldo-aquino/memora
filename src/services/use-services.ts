import { useContext } from 'react'
import { ServicesContext } from './services-context'

export function useServices() {
  const services = useContext(ServicesContext)
  if (!services) throw new Error('useServices must be used within AppProviders')
  return services
}
