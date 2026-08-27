import React from 'react';
import { X } from 'lucide-react';
import { DocumentCameraScanner, DocumentCameraScannerProps } from './DocumentCameraScanner';

interface DocumentCameraScannerModalProps extends DocumentCameraScannerProps {
  isOpen: boolean;
}

export const DocumentCameraScannerModal: React.FC<DocumentCameraScannerModalProps> = ({
  isOpen,
  onClose,
  ...props
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/75 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-4xl max-h-[95vh] flex flex-col">
        <DocumentCameraScanner
          {...props}
          isModal={true}
          onClose={onClose}
        />
      </div>
    </div>
  );
};

export default DocumentCameraScannerModal;
