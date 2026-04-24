declare module 'dagre' {
  interface DagreNode {
    height: number
    width: number
    x?: number
    y?: number
  }

  interface DagreGraphConfig {
    marginx: number
    marginy: number
    nodesep: number
    rankdir: 'TB' | 'BT' | 'LR' | 'RL'
    ranksep: number
  }

  interface DagreGraphInstance {
    node(name: string): DagreNode | undefined
    setDefaultEdgeLabel(factory: () => object): void
    setEdge(source: string, target: string): void
    setGraph(config: DagreGraphConfig): void
    setNode(name: string, node: DagreNode): void
  }

  interface DagreModule {
    graphlib: {
      Graph: new () => DagreGraphInstance
    }
    layout(graph: DagreGraphInstance): void
  }

  const dagre: DagreModule
  export default dagre
}
