import { AppLayout } from './components/layout/AppLayout'
import { useSimulation } from './hooks/useSimulation'

export function App(): JSX.Element {
  const simulation = useSimulation()

  return <AppLayout {...simulation} />
}
