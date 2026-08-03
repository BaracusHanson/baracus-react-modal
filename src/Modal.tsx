import { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useFocusTrap } from './useFocusTrap';
import './Modal.css';

export interface ModalProps {
  /** Whether the modal is currently visible. The component renders nothing when `false`. */
  isOpen: boolean;
  /** Called when the user asks to close the modal (overlay click, Escape key, or the close button). */
  onClose: () => void;
  /** Content rendered inside the modal body. */
  children: React.ReactNode;
  /** Optional heading rendered at the top of the modal and wired to `aria-labelledby`. */
  title?: string;
  /** Accessible name for the dialog when no `title` is provided. Falls back to `aria-label`. */
  ariaLabel?: string;
  /** Whether clicking the dark overlay behind the modal closes it. Defaults to `true`. */
  closeOnOverlayClick?: boolean;
  /** Whether pressing Escape closes the modal. Defaults to `true`. */
  closeOnEsc?: boolean;
  /** Whether to render the built-in "×" close button in the header. Defaults to `true`. */
  showCloseButton?: boolean;
  /** Extra class name applied to the modal box, for one-off style overrides. */
  className?: string;
  /** Element to focus when the modal opens, instead of the first focusable child. */
  initialFocusRef?: React.RefObject<HTMLElement | null>;
}

/**
 * An accessible, dependency-free modal dialog rendered via a React portal.
 *
 * Traps keyboard focus while open, restores focus to the triggering element
 * on close, locks page scroll, and exposes `role="dialog"` / `aria-modal`
 * semantics out of the box. See the README for usage examples.
 */
export function Modal({
  isOpen,
  onClose,
  children,
  title,
  ariaLabel,
  closeOnOverlayClick = true,
  closeOnEsc = true,
  showCloseButton = true,
  className,
  initialFocusRef,
}: ModalProps) {
  const boxRef = useRef<HTMLDivElement>(null);
  const titleId = useId();

  useFocusTrap(boxRef, isOpen, initialFocusRef);

  useEffect(() => {
    if (!isOpen) return;

    document.body.classList.add('baracus-modal-scroll-lock');
    return () => {
      document.body.classList.remove('baracus-modal-scroll-lock');
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || !closeOnEsc) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose();
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, closeOnEsc, onClose]);

  if (!isOpen) return null;

  function handleOverlayClick(event: React.MouseEvent<HTMLDivElement>) {
    if (event.target === event.currentTarget && closeOnOverlayClick) {
      onClose();
    }
  }

  const modalRoot = getOrCreateModalRoot();

  return createPortal(
    <div className="baracus-modal-overlay" onClick={handleOverlayClick}>
      <div
        ref={boxRef}
        className={['baracus-modal-box', className].filter(Boolean).join(' ')}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
        aria-label={!title ? ariaLabel : undefined}
      >
        {(title || showCloseButton) && (
          <div className="baracus-modal-header">
            {title && (
              <h2 id={titleId} className="baracus-modal-title">
                {title}
              </h2>
            )}
            {showCloseButton && (
              <button
                type="button"
                className="baracus-modal-close"
                aria-label="Close"
                onClick={onClose}
              >
                ×
              </button>
            )}
          </div>
        )}
        <div className="baracus-modal-body">{children}</div>
      </div>
    </div>,
    modalRoot,
  );
}

function getOrCreateModalRoot(): HTMLElement {
  const existing = document.getElementById('modal-root');
  if (existing) return existing;

  const root = document.createElement('div');
  root.id = 'modal-root';
  document.body.appendChild(root);
  return root;
}
