const Loader = ({ label = "Loading...", fullPage = false }) => {
  return (
    <div
      className={`flex flex-col items-center justify-center gap-3 ${
        fullPage ? "min-h-[60vh]" : "py-12"
      }`}
    >
      <div className="w-8 h-8 border-2 border-[#E2D9CB] border-t-[#C66B4E] rounded-full animate-spin" />
      {label && (
        <p className="text-xs uppercase tracking-[0.14em] text-[#7C7065] font-medium">
          {label}
        </p>
      )}
    </div>
  );
};

export const ProductCardSkeleton = () => (
  <div className="bg-[#FDFBF7] border border-[#E6DEC8] rounded-sm overflow-hidden animate-pulse">
    <div className="aspect-[4/3] bg-[#EDE5D8]" />
    <div className="p-4 space-y-2.5">
      <div className="h-3 bg-[#EDE5D8] w-1/3 rounded-sm" />
      <div className="h-4 bg-[#E6DEC8] w-4/5 rounded-sm" />
      <div className="h-4 bg-[#EDE5D8] w-1/4 rounded-sm" />
    </div>
  </div>
);

export default Loader;
