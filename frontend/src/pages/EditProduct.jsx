import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ImagePlus, X, ArrowLeft } from "lucide-react";
import { getProductById, updateProduct } from "../services/productService";
import { getErrorMessage } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { PRODUCT_CATEGORIES, PRODUCT_CONDITIONS } from "../utils/constants";
import Loader from "../components/common/Loader";
import Input from "../components/common/Input";
import Button from "../components/common/Button";
import ErrorMessage from "../components/common/ErrorMessage";

const MAX_IMAGES = 5;
const MAX_FILE_SIZE = 5 * 1024 * 1024;

const EditProduct = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    price: "",
    category: PRODUCT_CATEGORIES[0],
    condition: PRODUCT_CONDITIONS[0]
  });
  const [existingImages, setExistingImages] = useState([]);
  const [newFiles, setNewFiles] = useState([]);
  const [newPreviews, setNewPreviews] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const loadProduct = async () => {
      try {
        setLoading(true);
        const data = await getProductById(id);
        if (!active) return;

        const p = data.product;
        const ownerId = p?.seller?._id || p?.seller;
        if (user?._id && ownerId && user._id !== ownerId) {
          setLoadError("You do not have permission to edit this listing.");
          return;
        }

        setFormData({
          title: p.title || "",
          description: p.description || "",
          price: p.price !== undefined ? String(p.price) : "",
          category: p.category || PRODUCT_CATEGORIES[0],
          condition: p.condition || PRODUCT_CONDITIONS[0]
        });
        setExistingImages(p.images || []);
      } catch (err) {
        if (active) setLoadError(getErrorMessage(err, "Unable to load product."));
      } finally {
        if (active) setLoading(false);
      }
    };

    loadProduct();
    return () => {
      active = false;
    };
  }, [id, user?._id]);

  useEffect(() => {
    const urls = newFiles.map((file) => URL.createObjectURL(file));
    setNewPreviews(urls);
    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [newFiles]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (error) setError("");
  };

  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    setError("");
    const combined = [...newFiles, ...files];
    if (combined.length > MAX_IMAGES) {
      setError(`You can upload a maximum of ${MAX_IMAGES} images.`);
      e.target.value = "";
      return;
    }

    for (const file of files) {
      if (!file.type.startsWith("image/")) {
        setError("Only image files are allowed.");
        e.target.value = "";
        return;
      }
      if (file.size > MAX_FILE_SIZE) {
        setError(`"${file.name}" exceeds the 5 MB image limit.`);
        e.target.value = "";
        return;
      }
    }

    setNewFiles(combined);
    e.target.value = "";
  };

  const handleRemoveNewImage = (index) => {
    setNewFiles((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const title = formData.title.trim();
    const description = formData.description.trim();
    const priceNum = Number(formData.price);

    if (!title || !description) {
      setError("Title and description cannot be empty.");
      return;
    }

    if (!Number.isFinite(priceNum) || priceNum < 1) {
      setError("Product price must be at least ₹1.");
      return;
    }

    const payload = new FormData();
    payload.append("title", title);
    payload.append("description", description);
    payload.append("price", String(priceNum));
    payload.append("category", formData.category);
    payload.append("condition", formData.condition);
    newFiles.forEach((file) => payload.append("images", file));

    try {
      setSaving(true);
      await updateProduct(id, payload);
      navigate(`/products/${id}`);
    } catch (err) {
      setError(getErrorMessage(err, "Failed to update listing."));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <Loader fullPage label="Loading listing..." />;
  }

  if (loadError) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 space-y-5">
        <ErrorMessage message={loadError} />
        <Link
          to="/my-listings"
          className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.12em] font-semibold text-[#2C2520] hover:text-[#C66B4E]"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to My Listings
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
      <div className="mb-8">
        <Link
          to={`/products/${id}`}
          className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.12em] text-[#7C7065] hover:text-[#C66B4E] mb-3"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Product
        </Link>
        <h1 className="font-serif text-4xl font-medium text-[#2C2520]">Edit Listing</h1>
      </div>

      <div className="bg-[#FDFBF7] border border-[#E4DDD0] rounded-sm p-6 sm:p-9">
        <ErrorMessage message={error} className="mb-6" />

        <form onSubmit={handleSubmit} className="space-y-6" noValidate>
          <Input
            label="Product Title"
            name="title"
            type="text"
            value={formData.title}
            onChange={handleChange}
            required
          />

          <div>
            <label
              htmlFor="description"
              className="block text-xs font-semibold uppercase tracking-[0.08em] text-[#5C5147] mb-2"
            >
              Description <span className="text-[#C66B4E]">*</span>
            </label>
            <textarea
              id="description"
              name="description"
              rows={4}
              value={formData.description}
              onChange={handleChange}
              className="w-full bg-[#FDFBF7] border border-[#D8CEBE] rounded-sm px-3.5 py-2.5 text-sm text-[#2C2520] focus:outline-none focus:border-[#C66B4E] focus:bg-white"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <Input
              label="Price (₹)"
              name="price"
              type="number"
              min="1"
              step="1"
              value={formData.price}
              onChange={handleChange}
              required
            />

            <div>
              <label
                htmlFor="category"
                className="block text-xs font-semibold uppercase tracking-[0.08em] text-[#5C5147] mb-2"
              >
                Category
              </label>
              <select
                id="category"
                name="category"
                value={formData.category}
                onChange={handleChange}
                className="w-full bg-[#FDFBF7] border border-[#D8CEBE] rounded-sm px-3.5 py-2.5 text-sm text-[#2C2520]"
              >
                {PRODUCT_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="condition"
                className="block text-xs font-semibold uppercase tracking-[0.08em] text-[#5C5147] mb-2"
              >
                Condition
              </label>
              <select
                id="condition"
                name="condition"
                value={formData.condition}
                onChange={handleChange}
                className="w-full bg-[#FDFBF7] border border-[#D8CEBE] rounded-sm px-3.5 py-2.5 text-sm text-[#2C2520]"
              >
                {PRODUCT_CONDITIONS.map((cond) => (
                  <option key={cond} value={cond}>
                    {cond}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Existing Images */}
          {existingImages.length > 0 && (
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#5C5147] mb-2">
                Current Images
              </p>
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
                {existingImages.map((imgUrl, idx) => (
                  <div
                    key={idx}
                    className="aspect-square rounded-sm overflow-hidden border border-[#E2D9CB] bg-[#EFE9DD]"
                  >
                    <img
                      src={imgUrl}
                      alt={`Existing product ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Optional New Images */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-[0.08em] text-[#5C5147] mb-1">
              Replace Photos (optional)
            </label>
            <p className="text-xs text-[#7C7065] mb-3">
              Uploading new photos replaces the current images above. Leave empty to keep existing
              photos.
            </p>

            <label className="flex flex-col items-center justify-center border border-dashed border-[#CBBFA9] bg-[#F5F0E6]/60 hover:bg-[#F2ECE1] rounded-sm px-4 py-6 cursor-pointer transition-colors">
              <ImagePlus className="w-5 h-5 text-[#C66B4E] mb-1.5" />
              <span className="text-xs font-medium text-[#2C2520]">
                Choose replacement images ({newFiles.length} / {MAX_IMAGES})
              </span>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleFileSelect}
                className="hidden"
              />
            </label>

            {newPreviews.length > 0 && (
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-3 mt-4">
                {newPreviews.map((src, idx) => (
                  <div
                    key={idx}
                    className="relative aspect-square rounded-sm overflow-hidden border border-[#C66B4E] bg-[#EFE9DD]"
                  >
                    <img
                      src={src}
                      alt={`Replacement preview ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveNewImage(idx)}
                      aria-label="Remove replacement image"
                      className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-[#2C2520]/85 text-white flex items-center justify-center hover:bg-[#A84432] cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="pt-2 flex flex-col sm:flex-row gap-3">
            <Button type="submit" size="lg" loading={saving} className="flex-1">
              Save Changes
            </Button>
            <Button
              type="button"
              variant="outline"
              size="lg"
              onClick={() => navigate(`/products/${id}`)}
              disabled={saving}
            >
              Cancel
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditProduct;
