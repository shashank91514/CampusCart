const VARIANT_CLASSES = {
  primary:
    "bg-[#C66B4E] text-white border border-[#C66B4E] hover:bg-[#AD563B] hover:border-[#AD563B] focus-visible:ring-2 focus-visible:ring-[#C66B4E]/40",
  secondary:
    "bg-[#2C2520] text-[#FAF7F2] border border-[#2C2520] hover:bg-[#413730] hover:border-[#413730] focus-visible:ring-2 focus-visible:ring-[#2C2520]/30",
  outline:
    "bg-transparent text-[#2C2520] border border-[#D4C9B8] hover:border-[#2C2520] hover:bg-[#F2ECE1]/60 focus-visible:ring-2 focus-visible:ring-[#2C2520]/20",
  ghost:
    "bg-transparent text-[#6E6359] border border-transparent hover:text-[#2C2520] hover:bg-[#F2ECE1] focus-visible:ring-2 focus-visible:ring-[#2C2520]/20",
  danger:
    "bg-[#A84432] text-white border border-[#A84432] hover:bg-[#8E3728] hover:border-[#8E3728] focus-visible:ring-2 focus-visible:ring-[#A84432]/40"
};

const SIZE_CLASSES = {
  sm: "px-3.5 py-2 text-xs tracking-wide",
  md: "px-5 py-2.5 text-sm tracking-wide",
  lg: "px-7 py-3.5 text-sm tracking-wider"
};

const Button = ({
  children,
  variant = "primary",
  size = "md",
  type = "button",
  className = "",
  disabled = false,
  loading = false,
  ...props
}) => {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-2 font-medium uppercase tracking-[0.08em] rounded-sm transition-colors duration-200 cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed focus:outline-none ${VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary} ${SIZE_CLASSES[size] || SIZE_CLASSES.md} ${className}`}
      {...props}
    >
      {loading && (
        <span className="inline-block w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin" />
      )}
      {children}
    </button>
  );
};

export default Button;
