import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ImagePlus, X } from "lucide-react";
import { createProduct } from "../services/productService";
import { getErrorMessage } from "../services/api";
import { PRODUCT_CATEGORIES, PRODUCT_CONDITIONS } from "../utils/constants";
import Input from "../components/common/Input";
import Button from "../components/common/Button";
import ErrorMessage from "../components/common/ErrorMessage";

const MAX_IMAGES = 5;
const MAX_FILE_SIZE = 5 * 1024 * 1024;

const AddProduct = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    price: "",
    category: PRODUCT_CATEGORIES[0],
    condition: PRODUCT_CONDITIONS[1]
  });

  const [selectedFiles, setSelectedFiles] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const urls = selectedFiles.map((file) => URL.createObjectURL(file));
    setPreviews(urls);
    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [selectedFiles]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (error) setError("");
  };

  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    setError("");
    const combined = [...selectedFiles, ...files];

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

    setSelectedFiles(combined);
    e.target.value = "";
  };

  const handleRemoveImage = (index) => {
    setSelectedFiles((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const title = formData.title.trim();
    const description = formData.description.trim();
    const priceNum = Number(formData.price);

    if (!title || !description || formData.price === "" || !formData.category || !formData.condition) {
      setError("Please provide all required product details.");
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
    selectedFiles.forEach((file) => payload.append("images", file));

    try {
      setLoading(true);
      const res = await createProduct(payload);
      navigate(`/products/${res.product._id}`);
    } catch (err) {
      setError(getErrorMessage(err, "Failed to create product listing."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
      <div className="mb-8">
        <p className="text-[11px] uppercase tracking-[0.18em] text-[#C66B4E] font-semibold mb-2">
          Seller Studio
        </p>
        <h1 className="font-serif text-4xl font-medium text-[#2C2520]">
          List a Product
        </h1>
        <p className="text-sm text-[#6E6359] mt-1.5">
          Share clear details and photos so fellow students know exactly what they are buying.
        </p>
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
            placeholder="e.g. Engineering Mathematics Volume 1 (B.Tech)"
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
              placeholder="Describe the edition, age, accessories included, or any minor wear..."
              className="w-full bg-[#FDFBF7] border border-[#D8CEBE] rounded-sm px-3.5 py-2.5 text-sm text-[#2C2520] placeholder-[#A4988B] focus:outline-none focus:border-[#C66B4E] focus:bg-white transition-colors"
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
              placeholder="450"
              required
            />

            <div>
              <label
                htmlFor="category"
                className="block text-xs font-semibold uppercase tracking-[0.08em] text-[#5C5147] mb-2"
              >
                Category <span className="text-[#C66B4E]">*</span>
              </label>
              <select
                id="category"
                name="category"
                value={formData.category}
                onChange={handleChange}
                className="w-full bg-[#FDFBF7] border border-[#D8CEBE] rounded-sm px-3.5 py-2.5 text-sm text-[#2C2520] focus:outline-none focus:border-[#C66B4E] focus:bg-white"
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
                Condition <span className="text-[#C66B4E]">*</span>
              </label>
              <select
                id="condition"
                name="condition"
                value={formData.condition}
                onChange={handleChange}
                className="w-full bg-[#FDFBF7] border border-[#D8CEBE] rounded-sm px-3.5 py-2.5 text-sm text-[#2C2520] focus:outline-none focus:border-[#C66B4E] focus:bg-white"
              >
                {PRODUCT_CONDITIONS.map((cond) => (
                  <option key={cond} value={cond}>
                    {cond}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Image Upload */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-[0.08em] text-[#5C5147] mb-2">
              Product Photos (up to 5, max 5 MB each)
            </label>

            <label className="flex flex-col items-center justify-center border border-dashed border-[#CBBFA9] bg-[#F5F0E6]/60 hover:bg-[#F2ECE1] rounded-sm px-4 py-8 cursor-pointer transition-colors">
              <ImagePlus className="w-6 h-6 text-[#C66B4E] mb-2" />
              <span className="text-sm font-medium text-[#2C2520]">
                Click to choose images
              </span>
              <span className="text-xs text-[#7C7065] mt-1">
                {selectedFiles.length} / {MAX_IMAGES} selected
              </span>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleFileSelect}
                className="hidden"
              />
            </label>

            {previews.length > 0 && (
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-3 mt-4">
                {previews.map((src, idx) => (
                  <div
                    key={idx}
                    className="relative aspect-square rounded-sm overflow-hidden border border-[#D8CEBE] bg-[#EFE9DD]"
                  >
                    <img
                      src={src}
                      alt={`Selected preview ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveImage(idx)}
                      aria-label="Remove selected image"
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
            <Button type="submit" size="lg" loading={loading} className="flex-1">
              Publish Listing
            </Button>
            <Button
              type="button"
              variant="outline"
              size="lg"
              onClick={() => navigate(-1)}
              disabled={loading}
            >
              Cancel
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddProduct;
