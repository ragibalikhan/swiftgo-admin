// src/components/Modal.js

import React from 'react';
import ReactDOM from 'react-dom'; // <-- IMPORT REACTDOM
import './Modal.css';

const Modal = ({ isOpen, onClose, title, children, large }) => {
  if (!isOpen) return null;

  // This is the Portal. It renders the modal's JSX into a different
  // part of the DOM, completely outside the main React app root.
  return ReactDOM.createPortal(
    <>
      <div className="modal-overlay" onClick={onClose} />
      <div className={`modal-container ${large ? 'modal-large' : ''}`}>
        <div className="modal-header">
          <h2>{title}</h2>
          <button onClick={onClose} className="modal-close-button">
            ×
          </button>
        </div>
        <div className="modal-body">{children}</div>
      </div>
    </>,
    document.getElementById('modal-root') // The DOM element to attach to
  );
};

export default Modal;