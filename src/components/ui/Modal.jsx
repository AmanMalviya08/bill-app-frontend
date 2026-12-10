import React from 'react';
import BsModal from 'react-bootstrap/Modal';
import Button from './Button';

export const Modal = ({
  show,
  onClose,
  title,
  children,
  footer,
  size = 'md',
  centered = true,
}) => {
  return (
    <BsModal show={show} onHide={onClose} size={size} centered={centered}>
      {title && (
        <BsModal.Header closeButton className="bg-navy text-white border-0">
          <BsModal.Title className="h5 mb-0">{title}</BsModal.Title>
        </BsModal.Header>
      )}
      <BsModal.Body>{children}</BsModal.Body>
      {footer && <BsModal.Footer className="border-top-0 pt-0">{footer}</BsModal.Footer>}
    </BsModal>
  );
};

export const ConfirmModal = ({
  show,
  onClose,
  onConfirm,
  title = 'Confirm Delete',
  message = 'Are you sure you want to delete this item? This action cannot be undone.',
  confirmText = 'Delete',
  cancelText = 'Cancel',
  variant = 'danger',
  loading = false,
}) => {
  return (
    <Modal
      show={show}
      onClose={onClose}
      title={title}
      size="sm"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={loading}>
            {cancelText}
          </Button>
          <Button variant={variant} onClick={onConfirm} loading={loading}>
            {confirmText}
          </Button>
        </>
      }
    >
      <p className="mb-0 text-secondary">{message}</p>
    </Modal>
  );
};

export default Modal;
