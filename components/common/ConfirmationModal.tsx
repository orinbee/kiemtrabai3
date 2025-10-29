import React from 'react';

interface ConfirmationModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
  confirmText?: string;
  cancelText?: string;
}

const ConfirmationModal: React.FC<ConfirmationModalProps> = ({
  isOpen,
  title,
  message,
  onConfirm,
  onCancel,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
}) => {
  if (!isOpen) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-[100] p-4 animate-fade-in"
      onClick={onCancel} // Close on backdrop click
    >
      <div
        className="bg-gradient-to-br from-indigo-600 to-purple-700 p-6 md:p-8 rounded-3xl shadow-2xl max-w-sm w-full relative border border-white/20 animate-pop-in"
        onClick={(e) => e.stopPropagation()} // Prevent closing when clicking inside the modal
      >
        <h3 className="text-2xl font-bold text-yellow-300 mb-4 text-center">{title}</h3>
        <p className="text-center text-indigo-100 mb-6">{message}</p>
        <div className="flex justify-center gap-4">
          <button
            onClick={onCancel}
            className="bg-white/20 text-white font-bold py-3 px-8 rounded-full text-lg shadow-lg hover:bg-white/30 transform hover:scale-105 transition-all duration-300"
          >
            {cancelText}
          </button>
          <button
            onClick={onConfirm}
            className="bg-red-500 text-white font-bold py-3 px-8 rounded-full text-lg shadow-lg hover:bg-red-400 transform hover:scale-105 transition-all duration-300"
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmationModal;
