import { X } from "lucide-react";
import Button from "./Button";

const ConfirmationModal = ({
  isOpen,
  title = "Confirm Action",
  message = "Are you sure you want to continue?",
  confirmText = "Confirm",
  cancelText = "Cancel",
  variant = "danger",
  loading = false,
  onConfirm,
  onCancel
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#2C2520]/50 px-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="bg-[#FAF7F2] border border-[#D8CEBE] rounded-sm max-w-md w-full p-6 shadow-lg">
        <div className="flex items-start justify-between gap-4 mb-3">
          <h3 className="font-serif text-2xl font-medium text-[#2C2520]">{title}</h3>
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="text-[#7C7065] hover:text-[#2C2520] p-1 cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-sm text-[#5C5147] leading-relaxed mb-6">{message}</p>

        <div className="flex items-center justify-end gap-3">
          <Button variant="outline" size="sm" onClick={onCancel} disabled={loading}>
            {cancelText}
          </Button>
          <Button variant={variant} size="sm" onClick={onConfirm} loading={loading}>
            {confirmText}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmationModal;
