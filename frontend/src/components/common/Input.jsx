const Input = ({
  label,
  id,
  error,
  hint,
  className = "",
  inputClassName = "",
  required = false,
  ...props
}) => {
  const inputId = id || props.name;

  return (
    <div className={`w-full ${className}`}>
      {label && (
        <label
          htmlFor={inputId}
          className="block text-xs font-semibold uppercase tracking-[0.08em] text-[#5C5147] mb-2"
        >
          {label}
          {required && <span className="text-[#C66B4E] ml-1">*</span>}
        </label>
      )}
      <input
        id={inputId}
        className={`w-full bg-[#FDFBF7] border ${
          error ? "border-[#A84432]" : "border-[#D8CEBE]"
        } rounded-sm px-3.5 py-2.5 text-sm text-[#2C2520] placeholder-[#A4988B] transition-colors focus:outline-none focus:border-[#C66B4E] focus:bg-white disabled:bg-[#F2ECE1] disabled:text-[#8A7E72] ${inputClassName}`}
        {...props}
      />
      {hint && !error && <p className="mt-1.5 text-xs text-[#7C7065]">{hint}</p>}
      {error && <p className="mt-1.5 text-xs text-[#A84432]">{error}</p>}
    </div>
  );
};

export default Input;
