import { PackageOpen } from "lucide-react";

const EmptyState = ({
  icon: Icon = PackageOpen,
  title = "Nothing here yet",
  description = "Check back soon or try adjusting your filters.",
  action = null
}) => {
  return (
    <div className="bg-[#FDFBF7] border border-[#E4DDD0] rounded-sm px-6 py-14 text-center max-w-xl mx-auto">
      <div className="w-12 h-12 mx-auto mb-4 rounded-full bg-[#F2ECE1] flex items-center justify-center text-[#8A7968]">
        <Icon className="w-5 h-5" />
      </div>
      <h3 className="font-serif text-2xl font-medium text-[#2C2520] mb-2">
        {title}
      </h3>
      <p className="text-sm text-[#6E6359] leading-relaxed mb-6">{description}</p>
      {action && <div className="flex justify-center">{action}</div>}
    </div>
  );
};

export default EmptyState;
