import { useRef, useState } from 'react';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Modal } from '../Modal';

afterEach(() => {
  cleanup();
  document.getElementById('modal-root')?.remove();
  document.body.classList.remove('baracus-modal-scroll-lock');
});

describe('Modal', () => {
  it('renders nothing when isOpen is false', () => {
    render(
      <Modal isOpen={false} onClose={() => {}}>
        content
      </Modal>,
    );
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('renders the dialog when isOpen is true', () => {
    render(
      <Modal isOpen onClose={() => {}} title="Greeting">
        Hello
      </Modal>,
    );
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText('Hello')).toBeInTheDocument();
  });

  it('renders into document.body via a portal, outside its own subtree', () => {
    const { container } = render(
      <Modal isOpen onClose={() => {}}>
        content
      </Modal>,
    );
    expect(container.querySelector('[role="dialog"]')).toBeNull();
    expect(document.body.querySelector('[role="dialog"]')).not.toBeNull();
  });

  it('sets aria-modal and aria-labelledby when a title is given', () => {
    render(
      <Modal isOpen onClose={() => {}} title="My Title">
        content
      </Modal>,
    );
    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(dialog).toHaveAttribute('aria-labelledby');
    expect(screen.getByText('My Title').id).toBe(dialog.getAttribute('aria-labelledby'));
  });

  it('falls back to aria-label when no title is given', () => {
    render(
      <Modal isOpen onClose={() => {}} ariaLabel="Confirmation dialog">
        content
      </Modal>,
    );
    expect(screen.getByRole('dialog')).toHaveAttribute('aria-label', 'Confirmation dialog');
  });

  it('calls onClose when the overlay is clicked', () => {
    const onClose = vi.fn();
    render(
      <Modal isOpen onClose={onClose}>
        content
      </Modal>,
    );
    fireEvent.click(screen.getByRole('dialog').parentElement!);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('does not call onClose on overlay click when closeOnOverlayClick is false', () => {
    const onClose = vi.fn();
    render(
      <Modal isOpen onClose={onClose} closeOnOverlayClick={false}>
        content
      </Modal>,
    );
    fireEvent.click(screen.getByRole('dialog').parentElement!);
    expect(onClose).not.toHaveBeenCalled();
  });

  it('does not call onClose when clicking inside the modal box', () => {
    const onClose = vi.fn();
    render(
      <Modal isOpen onClose={onClose}>
        <button>inside</button>
      </Modal>,
    );
    fireEvent.click(screen.getByText('inside'));
    expect(onClose).not.toHaveBeenCalled();
  });

  it('calls onClose when Escape is pressed', () => {
    const onClose = vi.fn();
    render(
      <Modal isOpen onClose={onClose}>
        content
      </Modal>,
    );
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('does not call onClose on Escape when closeOnEsc is false', () => {
    const onClose = vi.fn();
    render(
      <Modal isOpen onClose={onClose} closeOnEsc={false}>
        content
      </Modal>,
    );
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).not.toHaveBeenCalled();
  });

  it('hides the close button when showCloseButton is false', () => {
    render(
      <Modal isOpen onClose={() => {}} title="T" showCloseButton={false}>
        content
      </Modal>,
    );
    expect(screen.queryByRole('button', { name: 'Close' })).not.toBeInTheDocument();
  });

  it('locks and unlocks body scroll while open', () => {
    const { rerender } = render(
      <Modal isOpen onClose={() => {}}>
        content
      </Modal>,
    );
    expect(document.body.classList.contains('baracus-modal-scroll-lock')).toBe(true);

    rerender(
      <Modal isOpen={false} onClose={() => {}}>
        content
      </Modal>,
    );
    expect(document.body.classList.contains('baracus-modal-scroll-lock')).toBe(false);
  });

  it('traps Tab focus within the modal and wraps from last to first', async () => {
    const user = userEvent.setup();
    render(
      <Modal isOpen onClose={() => {}} title="T" showCloseButton={false}>
        <button>first</button>
        <button>last</button>
      </Modal>,
    );

    const first = screen.getByText('first');
    const last = screen.getByText('last');

    last.focus();
    await user.tab();
    expect(document.activeElement).toBe(first);
  });

  it('restores focus to the previously focused element after closing', async () => {
    function Harness() {
      const [open, setOpen] = useState(false);
      const triggerRef = useRef<HTMLButtonElement>(null);
      return (
        <div>
          <button ref={triggerRef} onClick={() => setOpen(true)}>
            open
          </button>
          <Modal isOpen={open} onClose={() => setOpen(false)}>
            <button onClick={() => setOpen(false)}>close</button>
          </Modal>
        </div>
      );
    }

    const user = userEvent.setup();
    render(<Harness />);

    const trigger = screen.getByText('open');
    trigger.focus();
    await user.click(trigger);
    await user.click(screen.getByText('close'));

    expect(document.activeElement).toBe(trigger);
  });
});
