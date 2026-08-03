# baracus-react-modal

An accessible, dependency-free React modal dialog component. Converted from
the `jquery-modal` plugin used in [HRnet](https://github.com/OpenClassrooms-Student-Center/P12_Front-end)
as part of a jQuery → React migration.

- Zero runtime dependencies (only `react` / `react-dom` as peers)
- Rendered through a portal, so it always sits above the rest of your app
- Traps keyboard focus while open and restores it to the trigger element on close
- Closes on overlay click and/or `Escape`, both configurable
- Ships plain, namespaced CSS — no styling framework required or assumed

## Install

```bash
npm install baracus-react-modal
```

## Usage

```tsx
import { useState } from 'react';
import { Modal } from 'baracus-react-modal';
import 'baracus-react-modal/dist/style.css';

function EmployeeForm() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button onClick={() => setIsOpen(true)}>Save</button>

      <Modal isOpen={isOpen} onClose={() => setIsOpen(false)} title="Employee Created!">
        <p>The employee record has been saved successfully.</p>
      </Modal>
    </>
  );
}
```

## Props

| Prop                  | Type                              | Default | Description                                                                 |
| --------------------- | ---------------------------------- | ------- | ---------------------------------------------------------------------------- |
| `isOpen`               | `boolean`                          | —       | Whether the modal is visible. Renders nothing when `false`.                  |
| `onClose`              | `() => void`                       | —       | Called on overlay click, `Escape`, or the close button.                      |
| `children`             | `React.ReactNode`                  | —       | Modal body content.                                                          |
| `title`                | `string`                           | —       | Optional heading, wired to `aria-labelledby`.                                |
| `ariaLabel`            | `string`                           | —       | Accessible name used when no `title` is given (sets `aria-label`).           |
| `closeOnOverlayClick`  | `boolean`                          | `true`  | Close when the dark overlay behind the modal is clicked.                     |
| `closeOnEsc`           | `boolean`                          | `true`  | Close when `Escape` is pressed.                                              |
| `showCloseButton`      | `boolean`                          | `true`  | Show the built-in "×" button in the header.                                  |
| `className`            | `string`                           | —       | Extra class applied to the modal box, for one-off style overrides.           |
| `initialFocusRef`      | `React.RefObject<HTMLElement>`     | —       | Element to focus on open, instead of the first focusable child.              |

## Accessibility

- The modal box has `role="dialog"` and `aria-modal="true"`.
- `aria-labelledby` is set automatically when `title` is provided; otherwise pass `ariaLabel`.
- Focus is trapped inside the modal while open: `Tab`/`Shift+Tab` cycle through
  its focusable children and never escape to the page behind it.
- On open, focus moves to `initialFocusRef` if given, otherwise to the first
  focusable element inside the modal.
- On close, focus returns to whatever element had it before the modal opened
  (typically the button that triggered it).
- Page scroll is locked while the modal is open.

## Styling

The component ships a small, namespaced stylesheet (`baracus-modal-*` classes)
that you import once via `baracus-react-modal/dist/style.css`. It does not
depend on Tailwind or any other CSS framework, so it won't conflict with your
app's own styles. Use the `className` prop, or override the `.baracus-modal-*`
classes directly, to customize appearance.

## Local development

```bash
npm install
npm run dev      # Vite playground at dev/App.tsx
npm run test     # Vitest + React Testing Library
npm run build    # builds dist/ (ESM + CJS + type declarations)
```

## License

MIT
