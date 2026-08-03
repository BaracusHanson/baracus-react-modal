import { useState } from 'react';
import { Modal } from '../src/Modal';

export default function App() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div style={{ fontFamily: 'sans-serif', padding: '2rem' }}>
      <h1>baracus-react-modal playground</h1>
      <button type="button" onClick={() => setIsOpen(true)}>
        Open modal
      </button>

      <Modal isOpen={isOpen} onClose={() => setIsOpen(false)} title="Employee Created!">
        <p>The employee record has been saved successfully.</p>
        <button type="button" onClick={() => setIsOpen(false)}>
          Close
        </button>
      </Modal>
    </div>
  );
}
