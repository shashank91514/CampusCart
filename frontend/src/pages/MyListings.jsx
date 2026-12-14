import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { CheckCircle2, Edit3, ImageOff, PlusCircle, Trash2 } from "lucide-react";
import {
  deleteProduct,
  getMyListings,
  markProductAsSold
} from "../services/productService";
import { getErrorMessage } from "../services/api";
import { formatPrice } from "../utils/constants";
import Loader from "../components/common/Loader";
import Button from "../components/common/Button";
import EmptyState from "../components/common/EmptyState";
import ErrorMessage from "../components/common/ErrorMessage";
import ConfirmationModal from "../components/common/ConfirmationModal";

const MyListings = () => {
  const location = useLocation();
  const [notice, setNotice] = useState(location.state?.notice || "");

  const [products, setProducts] = useState([]);
  const [statusFilter, setStatusFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [modalState, setModalState] = useState({ type: null, product: null });
  const [actionLoading, setActionLoading] = useState(false);

  const loadListings = async () => {
    try {
      setLoading(true);
      setError("");
      const data = await getMyListings();
      setProducts(data.products || []);
    } catch (err) {
      setError(getErrorMessage(err, "Failed to load your listings."));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadListings();
  }, []);

  const handleConfirm = async () => {
    const { type, product } = modalState;
    if (!type || !product) return;

    try {
      setActionLoading(true);
      setError("");

      if (type === "delete") {
        await deleteProduct(product._id);
        setProducts((prev) => prev.filter((item) => item._id !== product._id));
        setNotice(`"${product.title}" was deleted.`);
      } else if (type === "sold") {
        const res = await markProductAsSold(product._id);
        setProducts((prev) =>
          prev.map((item) => (item._id === product._id ? res.product : item))
        );
        setNotice(`"${product.title}" is now marked as Sold.`);
      }
      setModalState({ type: null, product: null });
    } catch (err) {
      setError(getErrorMessage(err, "Could not update listing."));
      setModalState({ type: null, product: null });
    } finally {
      setActionLoading(false);
    }
  };

  const filteredProducts =
    statusFilter === "All"
      ? products
      : products.filter((p) => p.status === statusFilter);

  const availableCount = products.filter((p) => p.status === "Available").length;
  const soldCount = products.filter((p) => p.status === "Sold").length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E4DDD0] pb-7 mb-8">
        <div>
          <p className="text-[11px] uppercase tracking-[0.18em] text-[#C66B4E] font-semibold mb-1.5">
            Seller Dashboard
          </p>
          <h1 className="font-serif text-4xl font-medium text-[#2C2520]">My Listings</h1>
          <p className="text-sm text-[#6E6359] mt-1">
            {availableCount} Available · {soldCount} Sold
          </p>
        </div>

        <Link to="/add-product">
          <Button>
            <PlusCircle className="w-4 h-4" />
            Add New Product
          </Button>
        </Link>
      </div>

      {notice && (
        <div className="mb-6 flex items-center justify-between bg-[#EFF5F0] border border-[#C6DBC9] text-[#3B5943] rounded-sm px-4 py-3 text-sm">
          <span>{notice}</span>
          <button
            type="button"
            onClick={() => setNotice("")}
            className="text-xs underline ml-4 cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      <ErrorMessage message={error} className="mb-6" />

      {/* Status Filter Tabs (Only Available / Sold) */}
      <div className="flex items-center gap-2 mb-7">
        {["All", "Available", "Sold"].map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setStatusFilter(tab)}
            className={`px-4 py-1.5 text-xs uppercase tracking-[0.1em] rounded-sm border transition-colors cursor-pointer ${
              statusFilter === tab
                ? "bg-[#2C2520] text-[#FAF7F2] border-[#2C2520]"
                : "bg-[#FDFBF7] text-[#5C5147] border-[#D8CEBE] hover:border-[#2C2520]"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {loading ? (
        <Loader label="Loading your listings..." />
      ) : filteredProducts.length === 0 ? (
        <EmptyState
          title={
            products.length === 0
              ? "You haven't listed any products yet"
              : `No ${statusFilter.toLowerCase()} listings`
          }
          description={
            products.length === 0
              ? "Turn unused textbooks, gadgets, or dorm pieces into cash for fellow students."
              : "Switch tabs above to view your other listings."
          }
          action={
            products.length === 0 ? (
              <Link to="/add-product">
                <Button>Create First Listing</Button>
              </Link>
            ) : null
          }
        />
      ) : (
        <div className="space-y-4">
          {filteredProducts.map((product) => {
            const isAvailable = product.status === "Available";
            return (
              <div
                key={product._id}
                className="bg-[#FDFBF7] border border-[#E4DDD0] rounded-sm p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-5"
              >
                <div className="flex items-start sm:items-center gap-4">
                  <div className="w-24 h-20 rounded-sm overflow-hidden bg-[#EFE9DD] border border-[#E2D9CB] shrink-0">
                    {product.images?.[0] ? (
                      <img
                        src={product.images[0]}
                        alt={product.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-[#9C9083]">
                        <ImageOff className="w-5 h-5" />
                      </div>
                    )}
                  </div>

                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`px-2 py-0.5 text-[10px] uppercase tracking-[0.12em] font-semibold rounded-sm border ${
                          isAvailable
                            ? "bg-[#EFF5F0] text-[#3B5943] border-[#C6DBC9]"
                            : "bg-[#2C2520] text-[#FAF7F2] border-[#2C2520]"
                        }`}
                      >
                        {product.status}
                      </span>
                      <span className="text-[11px] uppercase tracking-[0.1em] text-[#8A7E72]">
                        {product.category} · {product.condition}
                      </span>
                    </div>

                    <h3 className="font-serif text-xl font-medium text-[#2C2520]">
                      {isAvailable ? (
                        <Link
                          to={`/products/${product._id}`}
                          className="hover:text-[#C66B4E] transition-colors"
                        >
                          {product.title}
                        </Link>
                      ) : (
                        product.title
                      )}
                    </h3>

                    <p className="text-sm font-semibold text-[#2C2520]">
                      {formatPrice(product.price)}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 md:shrink-0">
                  {isAvailable ? (
                    <>
                      <Link to={`/products/${product._id}`}>
                        <Button variant="ghost" size="sm">
                          View
                        </Button>
                      </Link>
                      <Link to={`/edit-product/${product._id}`}>
                        <Button variant="outline" size="sm">
                          <Edit3 className="w-3.5 h-3.5" />
                          Edit
                        </Button>
                      </Link>
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => setModalState({ type: "sold", product })}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Mark Sold
                      </Button>
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => setModalState({ type: "delete", product })}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Delete
                      </Button>
                    </>
                  ) : (
                    <span className="text-xs uppercase tracking-[0.1em] text-[#7C7065] px-3 py-1.5 bg-[#F2ECE1] rounded-sm">
                      Sold Item
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ConfirmationModal
        isOpen={Boolean(modalState.type)}
        title={modalState.type === "delete" ? "Delete Listing" : "Mark Item as Sold"}
        message={
          modalState.type === "delete"
            ? `Permanently delete "${modalState.product?.title}"?`
            : `Mark "${modalState.product?.title}" as Sold? This cannot be undone.`
        }
        confirmText={modalState.type === "delete" ? "Delete" : "Mark Sold"}
        variant={modalState.type === "delete" ? "danger" : "primary"}
        loading={actionLoading}
        onConfirm={handleConfirm}
        onCancel={() => setModalState({ type: null, product: null })}
      />
    </div>
  );
};

export default MyListings;
