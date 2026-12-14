import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  CheckCircle2,
  Edit3,
  ImageOff,
  Mail,
  Phone,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  User as UserIcon
} from "lucide-react";
import {
  deleteProduct,
  getProductById,
  markProductAsSold
} from "../services/productService";
import { getSellerDetails } from "../services/authService";
import {
  createPaymentOrder,
  reportPaymentFailed,
  verifyPayment
} from "../services/paymentService";
import { getErrorMessage } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { formatPrice } from "../utils/constants";
import Loader from "../components/common/Loader";
import Button from "../components/common/Button";
import ErrorMessage from "../components/common/ErrorMessage";
import ConfirmationModal from "../components/common/ConfirmationModal";

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();

  const [product, setProduct] = useState(null);
  const [seller, setSeller] = useState(null);
  const [selectedImage, setSelectedImage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [paymentLoading, setPaymentLoading] = useState(false);

  const [confirmType, setConfirmType] = useState(null); // "delete" | "sold" | null
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    let active = true;

    const loadDetails = async () => {
      try {
        setLoading(true);
        setError("");
        const data = await getProductById(id);
        if (!active) return;

        const fetchedProduct = data.product;
        setProduct(fetchedProduct);
        setSelectedImage(0);

        const sellerId = fetchedProduct?.seller?._id || fetchedProduct?.seller;
        if (sellerId) {
          try {
            const sellerData = await getSellerDetails(sellerId);
            if (active) setSeller(sellerData.seller);
          } catch {
            // Fallback to populated seller summary if public seller fetch fails
            if (active && typeof fetchedProduct.seller === "object") {
              setSeller(fetchedProduct.seller);
            }
          }
        }
      } catch (err) {
        if (!active) return;
        setError(getErrorMessage(err, "Unable to load product details."));
      } finally {
        if (active) setLoading(false);
      }
    };

    loadDetails();
    return () => {
      active = false;
    };
  }, [id]);

  const sellerId = product?.seller?._id || product?.seller;
  const isOwner = Boolean(isAuthenticated && user?._id && sellerId && user._id === sellerId);
  const isAvailable = product?.status === "Available";

  const handleBuyNow = async () => {
    setActionError("");

    if (!isAuthenticated) {
      navigate("/login", { state: { from: { pathname: `/products/${id}` } } });
      return;
    }

    if (!window.Razorpay) {
      setActionError("Razorpay checkout script failed to load. Please refresh and try again.");
      return;
    }

    try {
      setPaymentLoading(true);
      const orderData = await createPaymentOrder(product._id);
      const order = orderData.order;

      const options = {
        key: order.key || import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: order.amount,
        currency: order.currency || "INR",
        name: "CampusCart",
        description: product.title,
        order_id: order.orderId,
        prefill: {
          name: user?.name || "",
          email: user?.email || ""
        },
        theme: {
          color: "#C66B4E"
        },
        handler: async (response) => {
          try {
            const verifyRes = await verifyPayment({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature
            });

            if (verifyRes?.result?.refundRequired) {
              navigate("/payment-failure", {
                state: {
                  reason: verifyRes.message,
                  orderId: response.razorpay_order_id,
                  productId: product._id
                }
              });
              return;
            }

            navigate("/payment-success", {
              state: {
                productTitle: product.title,
                amount: product.price,
                result: verifyRes.result,
                message: verifyRes.message
              }
            });
          } catch (verifyErr) {
            navigate("/payment-failure", {
              state: {
                reason: getErrorMessage(verifyErr, "Payment verification failed."),
                orderId: response.razorpay_order_id,
                productId: product._id
              }
            });
          }
        },
        modal: {
          ondismiss: () => {
            setPaymentLoading(false);
          }
        }
      };

      const razorpayInstance = new window.Razorpay(options);

      razorpayInstance.on("payment.failed", async (response) => {
        const failureOrderId = response?.error?.metadata?.order_id;
        const failurePaymentId = response?.error?.metadata?.payment_id;
        const description = response?.error?.description || "Your payment could not be completed.";

        if (failureOrderId && failurePaymentId) {
          try {
            await reportPaymentFailed({
              razorpay_order_id: failureOrderId,
              razorpay_payment_id: failurePaymentId
            });
          } catch {
            // Proceed to failure screen even if logging failed
          }
        }

        navigate("/payment-failure", {
          state: {
            reason: description,
            orderId: failureOrderId || order.orderId,
            productId: product._id
          }
        });
      });

      razorpayInstance.open();
      setPaymentLoading(false);
    } catch (err) {
      setActionError(getErrorMessage(err, "Could not initiate payment."));
      setPaymentLoading(false);
    }
  };

  const handleConfirmAction = async () => {
    if (!confirmType || !product) return;

    try {
      setActionLoading(true);
      setActionError("");

      if (confirmType === "delete") {
        await deleteProduct(product._id);
        navigate("/my-listings", {
          state: { notice: `"${product.title}" has been deleted.` }
        });
      } else if (confirmType === "sold") {
        const res = await markProductAsSold(product._id);
        setProduct(res.product);
      }
      setConfirmType(null);
    } catch (err) {
      setActionError(getErrorMessage(err, "Unable to complete action."));
      setConfirmType(null);
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return <Loader fullPage label="Loading product details..." />;
  }

  if (error || !product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 space-y-6">
        <ErrorMessage message={error || "Product not found."} />
        <Link
          to="/marketplace"
          className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.12em] font-semibold text-[#2C2520] hover:text-[#C66B4E]"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Marketplace
        </Link>
      </div>
    );
  }

  const images = product.images || [];
  const activeImg = images[selectedImage] || "";

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      {/* Breadcrumb */}
      <div className="mb-8 flex items-center gap-2 text-xs uppercase tracking-[0.12em] text-[#7C7065]">
        <Link to="/marketplace" className="hover:text-[#C66B4E] inline-flex items-center gap-1.5">
          <ArrowLeft className="w-3.5 h-3.5" />
          Marketplace
        </Link>
        <span>/</span>
        <Link
          to={`/marketplace?category=${encodeURIComponent(product.category)}`}
          className="hover:text-[#C66B4E]"
        >
          {product.category}
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
        {/* Image Gallery */}
        <div className="lg:col-span-7 space-y-4">
          <div className="aspect-[4/3] bg-[#EFE9DD] border border-[#E2D9CB] rounded-sm overflow-hidden">
            {activeImg ? (
              <img
                src={activeImg}
                alt={product.title}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center text-[#9C9083] gap-2">
                <ImageOff className="w-10 h-10 stroke-[1.5]" />
                <span className="text-xs uppercase tracking-[0.14em]">No Product Photos</span>
              </div>
            )}
          </div>

          {images.length > 1 && (
            <div className="grid grid-cols-5 gap-3">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSelectedImage(idx)}
                  className={`aspect-square rounded-sm overflow-hidden border transition-all cursor-pointer ${
                    selectedImage === idx
                      ? "border-[#C66B4E] ring-1 ring-[#C66B4E]"
                      : "border-[#E2D9CB] opacity-75 hover:opacity-100"
                  }`}
                >
                  <img
                    src={img}
                    alt={`${product.title} preview ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Info + Seller + Actions */}
        <div className="lg:col-span-5 space-y-6">
          <div className="space-y-3 border-b border-[#E4DDD0] pb-6">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="px-2.5 py-1 text-[11px] uppercase tracking-[0.12em] font-medium bg-[#F2ECE1] text-[#5C5147] border border-[#DFD5C5] rounded-sm">
                {product.category}
              </span>
              <span className="px-2.5 py-1 text-[11px] uppercase tracking-[0.12em] font-medium bg-[#FDFBF7] text-[#5C5147] border border-[#DFD5C5] rounded-sm">
                Condition: {product.condition}
              </span>
              <span
                className={`px-2.5 py-1 text-[11px] uppercase tracking-[0.12em] font-semibold rounded-sm border ${
                  isAvailable
                    ? "bg-[#EFF5F0] text-[#3B5943] border-[#C6DBC9]"
                    : "bg-[#2C2520] text-[#FAF7F2] border-[#2C2520]"
                }`}
              >
                {product.status}
              </span>
            </div>

            <h1 className="font-serif text-3xl sm:text-4xl font-medium text-[#2C2520] leading-tight">
              {product.title}
            </h1>

            <p className="text-2xl sm:text-3xl font-semibold text-[#2C2520]">
              {formatPrice(product.price)}
            </p>
          </div>

          {/* Description */}
          <div>
            <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#7C7065] mb-2">
              Item Description
            </h2>
            <p className="text-sm text-[#4A4038] leading-relaxed whitespace-pre-line">
              {product.description}
            </p>
          </div>

          <ErrorMessage message={actionError} />

          {/* Purchase / Owner Actions */}
          <div className="pt-2 space-y-3">
            {isOwner ? (
              <div className="space-y-3">
                {isAvailable ? (
                  <>
                    <div className="grid grid-cols-2 gap-3">
                      <Link to={`/edit-product/${product._id}`}>
                        <Button variant="secondary" className="w-full">
                          <Edit3 className="w-4 h-4" />
                          Edit
                        </Button>
                      </Link>
                      <Button
                        variant="outline"
                        onClick={() => setConfirmType("sold")}
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        Mark Sold
                      </Button>
                    </div>
                    <Button
                      variant="danger"
                      className="w-full"
                      onClick={() => setConfirmType("delete")}
                    >
                      <Trash2 className="w-4 h-4" />
                      Delete Listing
                    </Button>
                  </>
                ) : (
                  <p className="text-xs text-[#6E6359] bg-[#F2ECE1] border border-[#E2D9CB] rounded-sm px-4 py-3">
                    This listing is marked as Sold.
                  </p>
                )}
              </div>
            ) : isAvailable ? (
              <Button
                size="lg"
                className="w-full"
                loading={paymentLoading}
                onClick={handleBuyNow}
              >
                <ShoppingBag className="w-4 h-4" />
                {isAuthenticated ? "Buy Now with Razorpay" : "Login to Buy Now"}
              </Button>
            ) : (
              <div className="bg-[#F2ECE1] border border-[#DFD5C5] text-[#5C5147] text-sm px-4 py-3 rounded-sm">
                This item has already been sold.
              </div>
            )}
          </div>

          {/* Seller Information Card */}
          {seller && (
            <div className="bg-[#F2ECE1]/75 border border-[#E2D9CB] rounded-sm p-5 space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-[11px] uppercase tracking-[0.14em] text-[#7C7065] font-semibold">
                  Seller Details
                </p>
                <span className="inline-flex items-center gap-1 text-[11px] text-[#4A6B53] font-medium">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Verified Student
                </span>
              </div>

              <div className="flex items-center gap-3.5">
                {seller.profileImage ? (
                  <img
                    src={seller.profileImage}
                    alt={seller.name}
                    className="w-12 h-12 rounded-full object-cover border border-[#D8CEBE]"
                  />
                ) : (
                  <div className="w-12 h-12 rounded-full bg-[#E4DDD0] flex items-center justify-center text-[#5C5147]">
                    <UserIcon className="w-5 h-5" />
                  </div>
                )}

                <div>
                  <p className="font-serif text-xl font-medium text-[#2C2520] leading-tight">
                    {seller.name}
                  </p>
                  <p className="text-xs text-[#6E6359] mt-0.5">
                    {seller.course ? `${seller.course} · ` : ""}
                    {seller.college}
                  </p>
                </div>
              </div>

              {/* Contact Seller */}
              {(seller.email || seller.phoneNumber) && (
                <div className="pt-3 border-t border-[#DFD5C5] space-y-2">
                  <p className="text-[11px] uppercase tracking-[0.12em] text-[#7C7065] font-medium">
                    Contact Seller
                  </p>
                  <div className="flex flex-wrap gap-2.5">
                    {seller.email && (
                      <a
                        href={`mailto:${seller.email}?subject=${encodeURIComponent(
                          `CampusCart Inquiry: ${product.title}`
                        )}`}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#FDFBF7] border border-[#D8CEBE] hover:border-[#C66B4E] text-xs text-[#2C2520] rounded-sm transition-colors"
                      >
                        <Mail className="w-3.5 h-3.5 text-[#C66B4E]" />
                        {seller.email}
                      </a>
                    )}
                    {seller.phoneNumber && (
                      <a
                        href={`tel:${seller.phoneNumber}`}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#FDFBF7] border border-[#D8CEBE] hover:border-[#C66B4E] text-xs text-[#2C2520] rounded-sm transition-colors"
                      >
                        <Phone className="w-3.5 h-3.5 text-[#C66B4E]" />
                        {seller.phoneNumber}
                      </a>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Confirmation Modal for Delete / Mark Sold */}
      <ConfirmationModal
        isOpen={Boolean(confirmType)}
        title={confirmType === "delete" ? "Delete Listing" : "Mark Item as Sold"}
        message={
          confirmType === "delete"
            ? `Are you sure you want to permanently delete "${product.title}"? This action cannot be undone.`
            : `Mark "${product.title}" as Sold? Buyers will no longer be able to purchase or view this item in active listings.`
        }
        confirmText={confirmType === "delete" ? "Delete" : "Mark as Sold"}
        variant={confirmType === "delete" ? "danger" : "primary"}
        loading={actionLoading}
        onConfirm={handleConfirmAction}
        onCancel={() => setConfirmType(null)}
      />
    </div>
  );
};

export default ProductDetails;
