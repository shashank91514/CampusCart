import { useState, useRef, useEffect } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  ChevronDown,
  LogOut,
  Menu,
  PlusCircle,
  Search,
  Sparkles,
  Store,
  User,
  X,
  Package
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { PRODUCT_CATEGORIES } from "../../utils/constants";

const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [catOpen, setCatOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const catRef = useRef(null);
  const profileRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (catRef.current && !catRef.current.contains(e.target)) {
        setCatOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    setMobileOpen(false);
    if (trimmed) {
      navigate(`/marketplace?search=${encodeURIComponent(trimmed)}`);
    } else {
      navigate("/marketplace");
    }
  };

  const handleLogout = () => {
    setProfileOpen(false);
    setMobileOpen(false);
    logout();
    navigate("/");
  };

  const navLinkClass = ({ isActive }) =>
    `text-xs uppercase tracking-[0.12em] font-medium transition-colors ${
      isActive ? "text-[#C66B4E]" : "text-[#4A4038] hover:text-[#C66B4E]"
    }`;

  return (
    <header className="sticky top-0 z-40 bg-[#FAF7F2]/95 backdrop-blur-sm border-b border-[#E4DDD0]">
      {/* Top subtle campus banner */}
      <div className="bg-[#F2ECE1] border-b border-[#E4DDD0] py-1.5 px-4 text-center">
        <p className="text-[11px] uppercase tracking-[0.16em] text-[#5C5147]">
          Verified Student Marketplace · AKTU Campus Exchange
        </p>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="h-16 sm:h-18 flex items-center justify-between gap-4">
          {/* Brand */}
          <Link
            to="/"
            className="flex items-center gap-2.5 shrink-0"
            onClick={() => setMobileOpen(false)}
          >
            <span className="font-serif text-2xl sm:text-[28px] font-semibold tracking-tight text-[#2C2520]">
              Campus<span className="text-[#C66B4E] italic font-normal">Cart</span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-7">
            <NavLink to="/" end className={navLinkClass}>
              Home
            </NavLink>
            <NavLink to="/marketplace" className={navLinkClass}>
              Marketplace
            </NavLink>

            {/* Categories Dropdown */}
            <div className="relative" ref={catRef}>
              <button
                type="button"
                onClick={() => setCatOpen((prev) => !prev)}
                className="flex items-center gap-1 text-xs uppercase tracking-[0.12em] font-medium text-[#4A4038] hover:text-[#C66B4E] transition-colors cursor-pointer"
              >
                Categories
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform ${catOpen ? "rotate-180" : ""}`}
                />
              </button>
              {catOpen && (
                <div className="absolute left-0 mt-3 w-52 bg-[#FDFBF7] border border-[#D8CEBE] rounded-sm shadow-lg py-2 z-50">
                  {PRODUCT_CATEGORIES.map((category) => (
                    <Link
                      key={category}
                      to={`/marketplace?category=${encodeURIComponent(category)}`}
                      onClick={() => setCatOpen(false)}
                      className="block px-4 py-2 text-sm text-[#4A4038] hover:bg-[#F2ECE1] hover:text-[#C66B4E] transition-colors"
                    >
                      {category}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <NavLink to="/ai-assistant" className={navLinkClass}>
              <span className="inline-flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#C66B4E]" />
                AI Assistant
              </span>
            </NavLink>
          </nav>

          {/* Desktop Search + Auth */}
          <div className="hidden md:flex items-center gap-4">
            <form onSubmit={handleSearchSubmit} className="relative w-56 xl:w-64">
              <Search className="w-3.5 h-3.5 text-[#8A7E72] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search items..."
                aria-label="Search marketplace"
                className="w-full bg-[#F2ECE1]/70 border border-[#DED5C5] rounded-sm pl-8 pr-3 py-1.5 text-xs text-[#2C2520] placeholder-[#8A7E72] focus:outline-none focus:border-[#C66B4E] focus:bg-white transition-colors"
              />
            </form>

            {isAuthenticated ? (
              <div className="flex items-center gap-3">
                <Link
                  to="/add-product"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#C66B4E] text-white hover:bg-[#AD563B] text-[11px] font-medium uppercase tracking-[0.09em] rounded-sm transition-colors"
                >
                  <PlusCircle className="w-3.5 h-3.5" />
                  Sell Item
                </Link>

                {/* User Menu */}
                <div className="relative" ref={profileRef}>
                  <button
                    type="button"
                    onClick={() => setProfileOpen((prev) => !prev)}
                    className="flex items-center gap-2 px-2.5 py-1.5 border border-[#DDD3C3] bg-[#FDFBF7] hover:border-[#2C2520] rounded-sm transition-colors cursor-pointer"
                  >
                    {user?.profileImage ? (
                      <img
                        src={user.profileImage}
                        alt={user.name}
                        className="w-6 h-6 rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-6 h-6 rounded-full bg-[#E6DEC8] flex items-center justify-center text-[11px] font-semibold text-[#2C2520]">
                        {user?.name?.[0]?.toUpperCase() || "S"}
                      </div>
                    )}
                    <span className="text-xs font-medium text-[#2C2520] max-w-[100px] truncate">
                      {user?.name?.split(" ")[0]}
                    </span>
                    <ChevronDown className="w-3.5 h-3.5 text-[#6E6359]" />
                  </button>

                  {profileOpen && (
                    <div className="absolute right-0 mt-2.5 w-52 bg-[#FDFBF7] border border-[#D8CEBE] rounded-sm shadow-lg py-1.5 z-50">
                      <div className="px-4 py-2 border-b border-[#EDE6DA]">
                        <p className="text-xs font-semibold text-[#2C2520] truncate">
                          {user?.name}
                        </p>
                        <p className="text-[11px] text-[#7C7065] truncate">{user?.email}</p>
                      </div>
                      <Link
                        to="/profile"
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-sm text-[#4A4038] hover:bg-[#F2ECE1]"
                      >
                        <User className="w-4 h-4 text-[#7C7065]" />
                        My Profile
                      </Link>
                      <Link
                        to="/my-listings"
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-sm text-[#4A4038] hover:bg-[#F2ECE1]"
                      >
                        <Package className="w-4 h-4 text-[#7C7065]" />
                        My Listings
                      </Link>
                      <Link
                        to="/add-product"
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-sm text-[#4A4038] hover:bg-[#F2ECE1]"
                      >
                        <Store className="w-4 h-4 text-[#7C7065]" />
                        Add Product
                      </Link>
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-[#A84432] hover:bg-[#FDF2EF] border-t border-[#EDE6DA] mt-1 cursor-pointer"
                      >
                        <LogOut className="w-4 h-4" />
                        Logout
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2.5">
                <Link
                  to="/login"
                  className="px-3.5 py-2 text-xs font-medium uppercase tracking-[0.09em] text-[#2C2520] hover:text-[#C66B4E] transition-colors"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 bg-[#2C2520] text-[#FAF7F2] hover:bg-[#413730] text-xs font-medium uppercase tracking-[0.09em] rounded-sm transition-colors"
                >
                  Register
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Hamburger */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden p-2 text-[#2C2520] hover:bg-[#F2ECE1] rounded-sm cursor-pointer"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-[#E4DDD0] bg-[#FAF7F2] px-4 py-5 space-y-5">
          <form onSubmit={handleSearchSubmit} className="relative">
            <Search className="w-4 h-4 text-[#8A7E72] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search marketplace..."
              className="w-full bg-[#FDFBF7] border border-[#D8CEBE] rounded-sm pl-9 pr-3 py-2 text-sm text-[#2C2520]"
            />
          </form>

          <div className="flex flex-col space-y-3">
            <NavLink to="/" end className={navLinkClass} onClick={() => setMobileOpen(false)}>
              Home
            </NavLink>
            <NavLink
              to="/marketplace"
              className={navLinkClass}
              onClick={() => setMobileOpen(false)}
            >
              Marketplace
            </NavLink>
            <NavLink
              to="/ai-assistant"
              className={navLinkClass}
              onClick={() => setMobileOpen(false)}
            >
              AI Assistant
            </NavLink>
          </div>

          <div>
            <p className="text-[11px] uppercase tracking-[0.14em] text-[#8A7E72] mb-2">
              Categories
            </p>
            <div className="flex flex-wrap gap-2">
              {PRODUCT_CATEGORIES.map((category) => (
                <Link
                  key={category}
                  to={`/marketplace?category=${encodeURIComponent(category)}`}
                  onClick={() => setMobileOpen(false)}
                  className="px-3 py-1 bg-[#F2ECE1] text-xs text-[#4A4038] rounded-sm hover:text-[#C66B4E]"
                >
                  {category}
                </Link>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-[#E4DDD0]">
            {isAuthenticated ? (
              <div className="space-y-2.5">
                <div className="pb-2">
                  <p className="text-sm font-medium text-[#2C2520]">{user?.name}</p>
                  <p className="text-xs text-[#7C7065]">{user?.college}</p>
                </div>
                <Link
                  to="/add-product"
                  onClick={() => setMobileOpen(false)}
                  className="block w-full text-center py-2.5 bg-[#C66B4E] text-white text-xs uppercase tracking-[0.09em] font-medium rounded-sm"
                >
                  Add Product
                </Link>
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    to="/my-listings"
                    onClick={() => setMobileOpen(false)}
                    className="text-center py-2 border border-[#D8CEBE] text-xs uppercase tracking-[0.08em] text-[#2C2520] rounded-sm"
                  >
                    My Listings
                  </Link>
                  <Link
                    to="/profile"
                    onClick={() => setMobileOpen(false)}
                    className="text-center py-2 border border-[#D8CEBE] text-xs uppercase tracking-[0.08em] text-[#2C2520] rounded-sm"
                  >
                    Profile
                  </Link>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full py-2 text-xs uppercase tracking-[0.08em] text-[#A84432] border border-[#E8C5BC] rounded-sm cursor-pointer"
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="text-center py-2.5 border border-[#D8CEBE] text-xs uppercase tracking-[0.09em] font-medium text-[#2C2520] rounded-sm"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="text-center py-2.5 bg-[#2C2520] text-[#FAF7F2] text-xs uppercase tracking-[0.09em] font-medium rounded-sm"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
