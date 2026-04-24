# HR Workflow Designer

A production-style HR workflow builder built with Vite, React 18, TypeScript, React Flow, Zustand, Tailwind CSS, React Hook Form, Zod, and MSW.

## How To Run

```bash
npm install
npm run dev
```

To verify the production build:

```bash
npm run build
```

## Architecture Overview

The application is split by responsibility so the workflow canvas, editor forms, data layer, and simulation layer can evolve independently.

```text
src/
  types/             Shared workflow and simulation domain types
  store/             Zustand workflow and UI stores
  api/               Fetch wrappers for automations and simulation endpoints
  mocks/             MSW worker and request handlers
  hooks/             Workflow, form, simulation, and drag/drop hooks
  components/
    canvas/          React Flow canvas and canvas toolbar
    nodes/           Custom workflow node renderers
    sidebar/         Draggable palette and import/export controls
    forms/           Node-specific editor forms and controlled field helpers
    simulation/      Validation list, execution log, and simulation drawer
    layout/          Top-level app shell and header
  utils/             Graph validation, auto-layout, and workflow serialization
  App.tsx            App composition
  main.tsx           App bootstrap and MSW startup
```

## Design Decisions

### Why Zustand

Zustand keeps canvas state, selection state, validation state, import/export, and history in one predictable place without boilerplate reducers. That made React Flow integration and node auto-save much simpler.

### Why MSW

The app needs realistic API behavior without a backend. MSW lets the automation catalog and workflow simulation behave like real network endpoints while staying local and deterministic during development.

### Form Architecture

Each node type has its own Zod schema and React Hook Form instance. Shared controlled helpers (`KeyValueEditor` and `DynamicParamFields`) keep complex inputs reusable, while `useNodeForm` centralizes blur-based auto-save behavior.

### Validation Strategy

Validation runs both client-side and in the mocked simulation endpoint. Client validation drives inline node badges and the panel warnings. The simulation API performs workflow-level guards before returning execution steps.

## What Was Completed

- Full three-panel dark UI with header, left palette, central React Flow canvas, right form editor, and collapsible bottom simulation panel
- Custom Start, Task, Approval, Automated Step, and End nodes with distinct icons, colors, handles, selection styling, and validation badges
- Zustand workflow store with add/update/delete/select/import/export/validate behavior plus undo/redo history
- Drag-and-drop node creation from the sidebar into the React Flow canvas
- Node-specific editor forms with React Hook Form + Zod validation and auto-save on blur
- MSW-backed automation catalog and workflow simulation endpoints
- Workflow graph validation for start/end rules, cycles, disconnected nodes, and missing task titles
- JSON export/download and JSON import from file
- Auto-layout support with dagre
- Real-time styled simulation log with validation summary and execution statuses

## What I’d Add With More Time

- Persist workflows to local storage or a real backend
- Rich edge rules with branch conditions and approval outcomes
- Keyboard shortcuts for undo/redo, duplicate node, and quick add
- Playwright-based end-to-end tests for drag/drop, editing, and simulation
- Chunk splitting and route-level lazy loading to reduce the current build warning size

## Notes

- The project uses Tailwind CSS via `@tailwindcss/vite`.
- MSW starts automatically in development mode from `src/main.tsx`.
