import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ShieldCheck, Sparkles, Tag } from "lucide-react";
import heroLifestyle from "../assets/hero-lifestyle.jpg";
import { CATEGORY_DETAILS } from "../utils/categoryImages";
import { getProducts } from "../services/productService";
import { getErrorMessage } from "../services/api";
import ProductCard from "../components/products/ProductCard";
import { ProductCardSkeleton } from "../components/common/Loader";
import EmptyState from "../components/common/EmptyState";
import ErrorMessage from "../components/common/ErrorMessage";

const Home = () => {
  const [recentProducts, setRecentProducts] = useState([]);
  const [exploreProducts, setExploreProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const loadProducts = async () => {
      try {
        setLoading(true);
        setError("");
        const data = await getProducts({ sortBy: "newest", page: 1, limit: 8 });
        if (!active) return;
        const list = data?.products || [];
        setRecentProducts(list.slice(0, 4));
        setExploreProducts(list);
      } catch (err) {
        if (!active) return;
        setError(getErrorMessage(err, "Unable to load campus listings right now."));
      } finally {
        if (active) setLoading(false);
      }
    };

    loadProducts();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div>
      {/* Hero Section */}
      <section className="border-b border-[#E4DDD0] bg-[#F5F0E6]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-5 space-y-6">
              <p className="text-[11px] uppercase tracking-[0.2em] text-[#C66B4E] font-semibold">
                Curated Campus Exchange
              </p>
              <h1 className="font-serif text-4xl sm:text-5xl lg:text-[56px] font-medium text-[#2C2520] leading-[1.08]">
                Find Something Good. Give Something More.
              </h1>
              <p className="text-base text-[#5C5147] leading-relaxed max-w-md">
                A thoughtful marketplace for AKTU campus students to pass on textbooks,
                electronics, dorm furniture, and everyday essentials to peers you trust.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <Link
                  to="/marketplace"
                  className="inline-flex items-center gap-2 px-6 py-3.5 bg-[#2C2520] text-[#FAF7F2] hover:bg-[#413730] text-xs font-medium uppercase tracking-[0.12em] rounded-sm transition-colors"
                >
                  Browse Marketplace
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/add-product"
                  className="inline-flex items-center gap-2 px-6 py-3.5 border border-[#C66B4E] text-[#C66B4E] hover:bg-[#C66B4E] hover:text-white text-xs font-medium uppercase tracking-[0.12em] rounded-sm transition-colors"
                >
                  Sell Your Product
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="relative aspect-[16/10] rounded-sm overflow-hidden border border-[#E2D9CB] bg-[#EAE2D4]">
                <img
                  src={heroLifestyle}
                  alt="Sunlit student study space with textbooks and desk essentials"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Value Pillars Strip */}
      <section className="border-b border-[#E4DDD0] bg-[#FAF7F2]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center md:text-left">
            <div className="flex items-center justify-center md:justify-start gap-3">
              <ShieldCheck className="w-5 h-5 text-[#C66B4E] shrink-0" />
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#2C2520]">
                  Verified Student Emails
                </p>
                <p className="text-xs text-[#6E6359]">Trade within your official campus network</p>
              </div>
            </div>
            <div className="flex items-center justify-center md:justify-start gap-3">
              <Tag className="w-5 h-5 text-[#C66B4E] shrink-0" />
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#2C2520]">
                  Transparent Pricing
                </p>
                <p className="text-xs text-[#6E6359]">Honest conditions & Razorpay checkout</p>
              </div>
            </div>
            <div className="flex items-center justify-center md:justify-start gap-3">
              <Sparkles className="w-5 h-5 text-[#C66B4E] shrink-0" />
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#2C2520]">
                  AI Shopping Guide
                </p>
                <p className="text-xs text-[#6E6359]">Ask Gemini to match live campus listings</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-9">
          <div>
            <p className="text-[11px] uppercase tracking-[0.18em] text-[#8A7E72] font-medium mb-1.5">
              Shop by Department
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-medium text-[#2C2520]">
              Explore Categories
            </h2>
          </div>
          <Link
            to="/marketplace"
            className="text-xs uppercase tracking-[0.12em] font-semibold text-[#C66B4E] hover:text-[#2C2520] inline-flex items-center gap-1.5 transition-colors"
          >
            All Listings <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
          {CATEGORY_DETAILS.map((category) => (
            <Link
              key={category.name}
              to={`/marketplace?category=${encodeURIComponent(category.name)}`}
              className="group bg-[#FDFBF7] border border-[#E4DDD0] rounded-sm overflow-hidden hover:border-[#C6B49B] transition-all"
            >
              <div className="aspect-[4/3] overflow-hidden bg-[#EFE9DD]">
                <img
                  src={category.image}
                  alt={category.name}
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div className="p-4">
                <h3 className="font-serif text-xl font-medium text-[#2C2520] group-hover:text-[#C66B4E] transition-colors">
                  {category.name}
                </h3>
                <p className="text-xs text-[#6E6359] mt-0.5 line-clamp-1">{category.subtitle}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Recently Listed Products */}
      <section className="bg-[#F2ECE1]/70 border-y border-[#E4DDD0] py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-9">
            <div>
              <p className="text-[11px] uppercase tracking-[0.18em] text-[#8A7E72] font-medium mb-1.5">
                Just Arrived
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-medium text-[#2C2520]">
                Recently Listed Products
              </h2>
            </div>
            <Link
              to="/marketplace?sortBy=newest"
              className="text-xs uppercase tracking-[0.12em] font-semibold text-[#C66B4E] hover:text-[#2C2520] inline-flex items-center gap-1.5 transition-colors"
            >
              View Latest <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <ErrorMessage message={error} className="mb-6" />

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[...Array(4)].map((_, i) => (
                <ProductCardSkeleton key={i} />
              ))}
            </div>
          ) : recentProducts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {recentProducts.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          ) : (
            <EmptyState
              title="No recent listings yet"
              description="Be the first student on campus to list textbooks, gadgets, or dorm essentials."
              action={
                <Link
                  to="/add-product"
                  className="px-5 py-2.5 bg-[#C66B4E] text-white text-xs uppercase tracking-[0.1em] font-medium rounded-sm hover:bg-[#AD563B] transition-colors"
                >
                  Create First Listing
                </Link>
              }
            />
          )}
        </div>
      </section>

      {/* Explore Available Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-9">
          <div>
            <p className="text-[11px] uppercase tracking-[0.18em] text-[#8A7E72] font-medium mb-1.5">
              Campus Collection
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-medium text-[#2C2520]">
              Explore Available Products
            </h2>
          </div>
          <Link
            to="/marketplace"
            className="text-xs uppercase tracking-[0.12em] font-semibold text-[#C66B4E] hover:text-[#2C2520] inline-flex items-center gap-1.5 transition-colors"
          >
            Browse Full Catalog <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(8)].map((_, i) => (
              <ProductCardSkeleton key={i} />
            ))}
          </div>
        ) : exploreProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {exploreProducts.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        ) : (
          <EmptyState
            title="The marketplace is ready for listings"
            description="No products are currently listed. Post an item you no longer need or check back soon."
            action={
              <Link
                to="/marketplace"
                className="px-5 py-2.5 border border-[#2C2520] text-[#2C2520] text-xs uppercase tracking-[0.1em] font-medium rounded-sm hover:bg-[#2C2520] hover:text-white transition-colors"
              >
                Open Marketplace
              </Link>
            }
          />
        )}
      </section>

      {/* Editorial AI Assistant Promo */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-6">
        <div className="bg-[#2C2520] text-[#FAF7F2] rounded-sm px-8 py-12 sm:px-14 sm:py-14 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
          <div className="max-w-xl space-y-3">
            <p className="text-[11px] uppercase tracking-[0.18em] text-[#E09B84] font-medium flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5" />
              Powered by Gemini
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-medium">
              Need help finding the right item on campus?
            </h2>
            <p className="text-sm text-[#CFC6BA] leading-relaxed">
              Ask our AI Shopping Assistant about available textbooks, electronics, or dorm
              pieces and get answers grounded directly in live CampusCart listings.
            </p>
          </div>
          <Link
            to="/ai-assistant"
            className="shrink-0 inline-flex items-center gap-2 px-6 py-3.5 bg-[#C66B4E] text-white hover:bg-[#AD563B] text-xs font-medium uppercase tracking-[0.12em] rounded-sm transition-colors"
          >
            Ask AI Assistant
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Home;
