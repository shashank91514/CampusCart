import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import { updateUserProfile } from "../services/authService";
import { getErrorMessage } from "../services/api";
import { useAuth } from "../context/AuthContext";
import Input from "../components/common/Input";
import Button from "../components/common/Button";
import ErrorMessage from "../components/common/ErrorMessage";

const EditProfile = () => {
  const { user, updateLocalUser } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: user?.name || "",
    college: user?.college || "",
    course: user?.course || "",
    profileImage: user?.profileImage || "",
    phoneNumber: user?.phoneNumber || "",
    isPhoneNumberPublic: Boolean(user?.isPhoneNumberPublic)
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value
    }));
    if (error) setError("");
    if (success) setSuccess("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    const cleanName = formData.name.trim();
    const cleanCollege = formData.college.trim();
    const cleanCourse = formData.course.trim();
    const cleanPhone = formData.phoneNumber.trim();
    const cleanImage = formData.profileImage.trim();

    if (!cleanName || !cleanCollege || !cleanCourse) {
      setError("Name, college, and course cannot be empty.");
      return;
    }

    if (cleanPhone) {
      const phoneRegex = /^\+?[0-9\s()-]{7,20}$/;
      const digits = cleanPhone.replace(/\D/g, "").length;
      if (!phoneRegex.test(cleanPhone) || digits < 7 || digits > 15) {
        setError("Please provide a valid phone number (7–15 digits).");
        return;
      }
    }

    try {
      setLoading(true);
      const data = await updateUserProfile({
        name: cleanName,
        college: cleanCollege,
        course: cleanCourse,
        profileImage: cleanImage,
        phoneNumber: cleanPhone,
        isPhoneNumberPublic: Boolean(formData.isPhoneNumberPublic)
      });

      updateLocalUser(data.user);
      setSuccess(data.message || "Profile updated successfully.");
      setTimeout(() => navigate("/profile"), 800);
    } catch (err) {
      setError(getErrorMessage(err, "Unable to update profile."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
      <Link
        to="/profile"
        className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.12em] text-[#7C7065] hover:text-[#C66B4E] mb-3"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        Back to Profile
      </Link>
      <h1 className="font-serif text-4xl font-medium text-[#2C2520] mb-8">Edit Profile</h1>

      <div className="bg-[#FDFBF7] border border-[#E4DDD0] rounded-sm p-6 sm:p-9">
        <ErrorMessage message={error} className="mb-6" />

        {success && (
          <div className="mb-6 flex items-center gap-2.5 bg-[#EFF5F0] border border-[#C6DBC9] text-[#3B5943] rounded-sm px-4 py-3 text-sm">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{success}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          <Input
            label="Full Name"
            name="name"
            type="text"
            value={formData.name}
            onChange={handleChange}
            required
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <Input
              label="College"
              name="college"
              type="text"
              value={formData.college}
              onChange={handleChange}
              hint="Must match your registered email domain."
              required
            />

            <Input
              label="Course"
              name="course"
              type="text"
              value={formData.course}
              onChange={handleChange}
              required
            />
          </div>

          <Input
            label="Profile Image URL"
            name="profileImage"
            type="url"
            value={formData.profileImage}
            onChange={handleChange}
            placeholder="https://..."
          />

          <Input
            label="Phone Number"
            name="phoneNumber"
            type="tel"
            value={formData.phoneNumber}
            onChange={handleChange}
            placeholder="+91 9876543210"
          />

          <label className="flex items-start gap-3 p-4 bg-[#F2ECE1]/70 border border-[#E2D9CB] rounded-sm cursor-pointer">
            <input
              type="checkbox"
              name="isPhoneNumberPublic"
              checked={formData.isPhoneNumberPublic}
              onChange={handleChange}
              className="mt-1 accent-[#C66B4E] w-4 h-4 cursor-pointer"
            />
            <div>
              <p className="text-sm font-medium text-[#2C2520]">
                Show my phone number on my product listings
              </p>
              <p className="text-xs text-[#6E6359] mt-0.5">
                When disabled, interested buyers can still reach you via your college email.
              </p>
            </div>
          </label>

          <div className="pt-3 flex flex-col sm:flex-row gap-3">
            <Button type="submit" size="lg" loading={loading} className="flex-1">
              Save Profile
            </Button>
            <Button
              type="button"
              variant="outline"
              size="lg"
              onClick={() => navigate("/profile")}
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

export default EditProfile;
