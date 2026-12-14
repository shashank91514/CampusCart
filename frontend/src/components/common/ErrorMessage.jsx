import { AlertCircle } from "lucide-react";

const ErrorMessage = ({ message, className = "" }) => {
  if (!message) return null;

  return (
    <div
      role="alert"
      className={`flex items-start gap-2.5 bg-[#FDF2EF] border border-[#E8C5BC] text-[#8E3728] rounded-sm px-4 py-3 text-sm ${className}`}
    >
      <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
      <span>{message}</span>
    </div>
  );
};

export default ErrorMessage;
