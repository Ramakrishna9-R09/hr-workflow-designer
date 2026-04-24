import { create } from 'zustand'

interface UiState {
  isSimulationOpen: boolean
  openSimulation: () => void
  closeSimulation: () => void
  toggleSimulation: () => void
}

export const useUiStore = create<UiState>((set) => ({
  closeSimulation: () => set({ isSimulationOpen: false }),
  isSimulationOpen: true,
  openSimulation: () => set({ isSimulationOpen: true }),
  toggleSimulation: () =>
    set((state) => ({ isSimulationOpen: !state.isSimulationOpen })),
}))
