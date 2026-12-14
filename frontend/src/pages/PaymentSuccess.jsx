import { Link, useLocation } from "react-router-dom";
import { CheckCircle2, ArrowRight } from "lucide-react";
import { formatPrice } from "../utils/constants";
import Button from "../components/common/Button";

const PaymentSuccess = () => {
  const location = useLocation();
  const { productTitle, amount, result, message } = location.state || {};

  return (
    <div className="max-w-xl mx-auto px-4 sm:px-6 py-16 sm:py-24">
      <div className="bg-[#FDFBF7] border border-[#E4DDD0] rounded-sm p-8 sm:p-12 text-center">
        <div className="w-14 h-14 mx-auto mb-5 rounded-full bg-[#EFF5F0] border border-[#C6DBC9] flex items-center justify-center text-[#3B5943]">
          <CheckCircle2 className="w-7 h-7" />
        </div>

        <p className="text-[11px] uppercase tracking-[0.18em] text-[#4A6B53] font-semibold mb-2">
          Order Confirmed
        </p>
        <h1 className="font-serif text-4xl font-medium text-[#2C2520] mb-3">
          Payment Verified
        </h1>
        <p className="text-sm text-[#5C5147] leading-relaxed mb-8">
          {message ||
            "Your payment has been verified with Razorpay and the listing has been marked as Sold."}
        </p>

        {(productTitle || result?.paymentId) && (
          <div className="bg-[#F2ECE1] border border-[#E2D9CB] rounded-sm p-5 text-left space-y-2.5 mb-8 text-sm">
            {productTitle && (
              <div className="flex justify-between gap-4">
                <span className="text-[#6E6359]">Item</span>
                <span className="font-medium text-[#2C2520] text-right">{productTitle}</span>
              </div>
            )}
            {amount !== undefined && (
              <div className="flex justify-between gap-4">
                <span className="text-[#6E6359]">Amount Paid</span>
                <span className="font-semibold text-[#2C2520]">{formatPrice(amount)}</span>
              </div>
            )}
            {result?.paymentId && (
              <div className="flex justify-between gap-4">
                <span className="text-[#6E6359]">Payment Reference</span>
                <span className="font-mono text-xs text-[#2C2520]">{result.paymentId}</span>
              </div>
            )}
            {result?.paymentStatus && (
              <div className="flex justify-between gap-4">
                <span className="text-[#6E6359]">Status</span>
                <span className="font-medium text-[#3B5943]">{result.paymentStatus}</span>
              </div>
            )}
          </div>
        )}

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link to="/marketplace" className="w-full sm:w-auto">
            <Button className="w-full">
              Continue Browsing
              <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
          <Link to="/" className="w-full sm:w-auto">
            <Button variant="outline" className="w-full">
              Back to Home
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default PaymentSuccess;
