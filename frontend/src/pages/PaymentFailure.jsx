import { Link, useLocation } from "react-router-dom";
import { AlertTriangle, ArrowLeft } from "lucide-react";
import Button from "../components/common/Button";

const PaymentFailure = () => {
  const location = useLocation();
  const { reason, orderId, productId } = location.state || {};

  return (
    <div className="max-w-xl mx-auto px-4 sm:px-6 py-16 sm:py-24">
      <div className="bg-[#FDFBF7] border border-[#E4DDD0] rounded-sm p-8 sm:p-12 text-center">
        <div className="w-14 h-14 mx-auto mb-5 rounded-full bg-[#FDF2EF] border border-[#E8C5BC] flex items-center justify-center text-[#A84432]">
          <AlertTriangle className="w-7 h-7" />
        </div>

        <p className="text-[11px] uppercase tracking-[0.18em] text-[#A84432] font-semibold mb-2">
          Payment Incomplete
        </p>
        <h1 className="font-serif text-4xl font-medium text-[#2C2520] mb-3">
          Payment Not Completed
        </h1>
        <p className="text-sm text-[#5C5147] leading-relaxed mb-6">
          {reason || "Your payment could not be verified or was declined by the payment provider."}
        </p>

        {orderId && (
          <div className="bg-[#F2ECE1] border border-[#E2D9CB] rounded-sm px-4 py-3 text-xs text-[#5C5147] mb-8">
            Order Reference: <span className="font-mono text-[#2C2520]">{orderId}</span>
          </div>
        )}

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          {productId ? (
            <Link to={`/products/${productId}`} className="w-full sm:w-auto">
              <Button className="w-full">
                <ArrowLeft className="w-4 h-4" />
                Return to Product
              </Button>
            </Link>
          ) : null}
          <Link to="/marketplace" className="w-full sm:w-auto">
            <Button variant="outline" className="w-full">
              Browse Marketplace
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default PaymentFailure;
