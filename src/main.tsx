import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import { App } from './App'
import './index.css'

function renderApp(rootElement: HTMLElement): void {
  createRoot(rootElement).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
}

function renderBootstrapError(error: unknown): void {
  const rootElement = document.getElementById('root')

  if (!rootElement) {
    return
  }

  const message =
    error instanceof Error
      ? error.message
      : 'The application failed to start.'

  createRoot(rootElement).render(
    <StrictMode>
      <div className="flex min-h-screen items-center justify-center bg-gray-950 px-6 text-gray-100">
        <div className="w-full max-w-lg rounded-2xl border border-red-500/30 bg-gray-900/85 p-6 shadow-glow">
          <p className="text-xs font-semibold uppercase tracking-[0.35em] text-red-200/80">
            Startup Error
          </p>
          <h1 className="mt-3 text-2xl font-semibold text-white">
            HR Workflow Designer couldn&apos;t finish booting.
          </h1>
          <p className="mt-3 text-sm leading-6 text-gray-300">
            {message}
          </p>
          <p className="mt-4 text-sm text-gray-400">
            Refresh the page once, then check the browser console if the issue
            persists.
          </p>
        </div>
      </div>
    </StrictMode>,
  )
}

async function enableMocking(): Promise<void> {
  if (!import.meta.env.DEV) {
    return
  }

  try {
    const { worker } = await import('./mocks/browser')

    await worker.start({
      onUnhandledRequest: 'bypass',
    })
  } catch (error) {
    console.warn('MSW failed to start. Continuing without request mocking.', error)
  }
}

async function bootstrap(): Promise<void> {
  try {
    await enableMocking()

    const rootElement = document.getElementById('root')

    if (!rootElement) {
      throw new Error('Unable to find the root element.')
    }

    renderApp(rootElement)
  } catch (error) {
    console.error('Application bootstrap failed.', error)
    renderBootstrapError(error)
  }
}

void bootstrap()
