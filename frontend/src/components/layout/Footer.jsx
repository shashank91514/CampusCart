import { Link } from "react-router-dom";
import { PRODUCT_CATEGORIES } from "../../utils/constants";

const Footer = () => {
  return (
    <footer className="bg-[#F2ECE1] border-t border-[#E2D9CB] mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          {/* Brand Column */}
          <div className="md:col-span-5 space-y-4">
            <Link to="/" className="inline-block">
              <span className="font-serif text-3xl font-semibold tracking-tight text-[#2C2520]">
                Campus<span className="text-[#C66B4E] italic font-normal">Cart</span>
              </span>
            </Link>
            <p className="text-sm text-[#5C5147] leading-relaxed max-w-sm">
              A trusted student-to-student marketplace for AKTU-affiliated campuses. Buy, sell,
              and pass along quality textbooks, electronics, and dorm essentials within your
              college community.
            </p>
          </div>

          {/* Categories */}
          <div className="md:col-span-4">
            <h4 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#2C2520] mb-4">
              Shop Categories
            </h4>
            <ul className="grid grid-cols-2 gap-y-2.5 gap-x-4">
              {PRODUCT_CATEGORIES.map((category) => (
                <li key={category}>
                  <Link
                    to={`/marketplace?category=${encodeURIComponent(category)}`}
                    className="text-sm text-[#5C5147] hover:text-[#C66B4E] transition-colors"
                  >
                    {category}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Explore & Account */}
          <div className="md:col-span-3">
            <h4 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#2C2520] mb-4">
              Marketplace
            </h4>
            <ul className="space-y-2.5">
              <li>
                <Link
                  to="/marketplace"
                  className="text-sm text-[#5C5147] hover:text-[#C66B4E] transition-colors"
                >
                  Browse All Items
                </Link>
              </li>
              <li>
                <Link
                  to="/add-product"
                  className="text-sm text-[#5C5147] hover:text-[#C66B4E] transition-colors"
                >
                  Sell a Product
                </Link>
              </li>
              <li>
                <Link
                  to="/ai-assistant"
                  className="text-sm text-[#5C5147] hover:text-[#C66B4E] transition-colors"
                >
                  AI Shopping Assistant
                </Link>
              </li>
              <li>
                <Link
                  to="/profile"
                  className="text-sm text-[#5C5147] hover:text-[#C66B4E] transition-colors"
                >
                  Student Profile
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-[#DED5C5] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#7C7065]">
          <p>© {new Date().getFullYear()} CampusCart. Built for student communities.</p>
          <p>Verified College Email Access · Razorpay Protected Checkout</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
