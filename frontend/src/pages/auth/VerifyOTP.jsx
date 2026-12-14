import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { MailCheck } from "lucide-react";
import { verifyEmailOTP } from "../../services/authService";
import { getErrorMessage } from "../../services/api";
import Input from "../../components/common/Input";
import Button from "../../components/common/Button";
import ErrorMessage from "../../components/common/ErrorMessage";

const VerifyOTP = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const initialEmail = location.state?.email || "";
  const infoMessage = location.state?.message || "";

  const [email, setEmail] = useState(initialEmail);
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const cleanEmail = email.trim();
    const cleanOtp = otp.trim();

    if (!cleanEmail || !cleanOtp) {
      setError("Please enter both your college email and the 6-digit OTP.");
      return;
    }

    try {
      setLoading(true);
      const data = await verifyEmailOTP({ email: cleanEmail, otp: cleanOtp });
      navigate("/login", {
        state: {
          verifiedMessage: data?.message || "Email verified successfully. You can now sign in.",
          email: cleanEmail
        }
      });
    } catch (err) {
      setError(getErrorMessage(err, "OTP verification failed."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="max-w-lg mx-auto px-4 sm:px-6 py-14 sm:py-20">
      <div className="bg-[#FDFBF7] border border-[#E4DDD0] rounded-sm p-8 sm:p-10">
        <div className="w-12 h-12 rounded-full bg-[#F2ECE1] flex items-center justify-center text-[#C66B4E] mb-5">
          <MailCheck className="w-5 h-5" />
        </div>

        <h1 className="font-serif text-3xl sm:text-4xl font-medium text-[#2C2520] mb-2">
          Verify your email
        </h1>
        <p className="text-sm text-[#6E6359] leading-relaxed mb-6">
          {infoMessage ||
            "Enter the 6-digit verification code sent to your college email address. The OTP remains valid for 5 minutes."}
        </p>

        <ErrorMessage message={error} className="mb-5" />

        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          <Input
            label="College Email"
            name="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="yourname@kiet.edu"
            required
          />

          <Input
            label="6-Digit OTP"
            name="otp"
            type="text"
            inputMode="numeric"
            maxLength={6}
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
            placeholder="Enter 6-digit code"
            className="tracking-widest"
            required
          />

          <Button type="submit" size="lg" loading={loading} className="w-full">
            Verify Email
          </Button>
        </form>

        <div className="mt-6 pt-5 border-t border-[#EDE6DA] flex items-center justify-between text-xs text-[#6E6359]">
          <Link to="/register" className="hover:text-[#C66B4E] underline">
            Back to Register
          </Link>
          <Link to="/login" className="hover:text-[#C66B4E] underline">
            Go to Login
          </Link>
        </div>
      </div>
    </section>
  );
};

export default VerifyOTP;
