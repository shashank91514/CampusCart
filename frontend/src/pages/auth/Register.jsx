import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { registerUser } from "../../services/authService";
import { getErrorMessage } from "../../services/api";
import Input from "../../components/common/Input";
import Button from "../../components/common/Button";
import ErrorMessage from "../../components/common/ErrorMessage";

const Register = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    college: "",
    course: ""
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (error) setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const trimmed = {
      name: formData.name.trim(),
      email: formData.email.trim(),
      password: formData.password,
      college: formData.college.trim(),
      course: formData.course.trim()
    };

    if (!trimmed.name || !trimmed.email || !trimmed.password || !trimmed.college || !trimmed.course) {
      setError("Please fill in all required fields.");
      return;
    }

    if (trimmed.password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }

    try {
      setLoading(true);
      const data = await registerUser(trimmed);
      navigate("/verify-otp", {
        state: {
          email: data?.user?.email || trimmed.email,
          message: data?.message
        }
      });
    } catch (err) {
      setError(getErrorMessage(err, "Unable to complete registration."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
        {/* Left Editorial Panel */}
        <div className="lg:col-span-5 bg-[#F2ECE1] border border-[#E2D9CB] rounded-sm p-8 sm:p-10 flex flex-col justify-between">
          <div>
            <p className="text-[11px] uppercase tracking-[0.18em] text-[#C66B4E] font-semibold mb-3">
              Student Membership
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl font-medium text-[#2C2520] leading-tight mb-5">
              Join your campus exchange.
            </h1>
            <p className="text-sm text-[#5C5147] leading-relaxed">
              CampusCart connects students across AKTU-affiliated campuses. Verify your
              official college email once to list items, browse safely, and check out with
              protected payments.
            </p>
          </div>

          <div className="mt-10 pt-6 border-t border-[#DED5C5] flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-[#4A6B53] shrink-0 mt-0.5" />
            <p className="text-xs text-[#5C5147] leading-relaxed">
              Every member is verified via official college email OTP so you always trade with
              fellow students.
            </p>
          </div>
        </div>

        {/* Right Form */}
        <div className="lg:col-span-7 bg-[#FDFBF7] border border-[#E4DDD0] rounded-sm p-7 sm:p-10">
          <h2 className="font-serif text-3xl font-medium text-[#2C2520] mb-1">
            Create Student Account
          </h2>
          <p className="text-sm text-[#6E6359] mb-6">
            Already verified?{" "}
            <Link to="/login" className="text-[#C66B4E] hover:underline font-medium">
              Sign in here
            </Link>
          </p>

          <ErrorMessage message={error} className="mb-6" />

          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            <Input
              label="Full Name"
              name="name"
              type="text"
              value={formData.name}
              onChange={handleChange}
              placeholder="e.g. Aarav Sharma"
              required
            />

            <Input
              label="Official College Email"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="yourname@kiet.edu"
              hint="Must match your college's official email domain."
              required
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <Input
                  label="College Name"
                  name="college"
                  type="text"
                  list="college-suggestions"
                  value={formData.college}
                  onChange={handleChange}
                  placeholder="KIET Group of Institutions"
                  required
                />
                <datalist id="college-suggestions">
                  <option value="KIET Group of Institutions" />
                </datalist>
              </div>

              <Input
                label="Course / Branch"
                name="course"
                type="text"
                value={formData.course}
                onChange={handleChange}
                placeholder="e.g. B.Tech CSE"
                required
              />
            </div>

            <Input
              label="Password"
              name="password"
              type="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="At least 6 characters"
              required
            />

            <Button type="submit" size="lg" loading={loading} className="w-full mt-2">
              Register & Send OTP
              <ArrowRight className="w-4 h-4" />
            </Button>
          </form>
        </div>
      </div>
    </section>
  );
};

export default Register;
