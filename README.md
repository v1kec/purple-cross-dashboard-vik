# Purple Cross - Employee Management Dashboard

Case study project built with Vue 3, TypeScript, Pinia, Vue Router and Tailwind CSS.

## Requirements

- Node.js (LTS version) installed
- npm (comes with Node.js)

## How to run

1. Install dependencies:

```
npm install
```

2. Start the dev server:

```
npm run dev
```

3. Open the URL shown in the terminal (usually http://localhost:5173)

## Other commands

```
npm run build       build for production
npm run type-check  check TypeScript types
npm run preview     preview the production build
```

## Notes

- Sample employee data is in `src/data/employees.json`
- Any changes made in the app (create/edit/delete) are saved to localStorage, so they persist after a refresh
- To reset the data back to the original JSON file, clear localStorage for this site (or run `localStorage.removeItem('purple-cross:employees')` in the browser console) and refresh
