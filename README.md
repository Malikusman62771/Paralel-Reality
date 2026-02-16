# Parallel Reality Task Manager

Parallel Reality Task Manager is a deliberately strange — but advanced — React app that forces every task to have three versions (Optimistic, Realistic, Disaster). The app randomly (or manually) switches "reality modes" and the UI, task behavior, deadlines and even auto-complete logic react accordingly.

Key features
- Three-version tasks (Optimistic / Realistic / Disaster)
- Global Reality Context + custom hook for mode switching
- useReducer-based task store with undo/redo history
- Snapshot system (save & restore reality states)
- Drag-and-drop reordering (native HTML5 DnD)
- Animated transitions (Framer Motion)
- Persistence via localStorage

Getting started
1. Install dependencies:

   npm install

   If you encounter peer dependency errors for Framer Motion with React 19, try:

   npm install --legacy-peer-deps

2. Start development server:

   npm run dev

Notes
- The UI uses `framer-motion` for animations; `nanoid` for IDs.
- If you prefer React 18 for full compatibility with the latest Framer Motion release, switch your React version.

Enjoy the chaos — switch realities and watch your tasks behave unpredictably.

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
