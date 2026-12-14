import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { CheckCircle2, ArrowRight } from "lucide-react";
import { loginUser } from "../../services/authService";
import { getErrorMessage } from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import Input from "../../components/common/Input";
import Button from "../../components/common/Button";
import ErrorMessage from "../../components/common/ErrorMessage";

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const verifiedMessage = location.state?.verifiedMessage || "";
  const prefilledEmail = location.state?.email || "";
  const redirectTo = location.state?.from?.pathname || "/";

  const [email, setEmail] = useState(prefilledEmail);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const needsVerification = error.toLowerCase().includes("verify your email");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const cleanEmail = email.trim();
    if (!cleanEmail || !password) {
      setError("Please enter your email and password.");
      return;
    }

    try {
      setLoading(true);
      const data = await loginUser({ email: cleanEmail, password });
      login(data.token, data.user);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(getErrorMessage(err, "Unable to sign in."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="max-w-lg mx-auto px-4 sm:px-6 py-14 sm:py-20">
      <div className="bg-[#FDFBF7] border border-[#E4DDD0] rounded-sm p-8 sm:p-10">
        <p className="text-[11px] uppercase tracking-[0.18em] text-[#C66B4E] font-semibold mb-2">
          Welcome Back
        </p>
        <h1 className="font-serif text-4xl font-medium text-[#2C2520] mb-2">
          Sign in to CampusCart
        </h1>
        <p className="text-sm text-[#6E6359] mb-6">
          New to CampusCart?{" "}
          <Link to="/register" className="text-[#C66B4E] hover:underline font-medium">
            Create a student account
          </Link>
        </p>

        {verifiedMessage && (
          <div className="mb-5 flex items-start gap-2.5 bg-[#EFF5F0] border border-[#C6DBC9] text-[#3B5943] rounded-sm px-4 py-3 text-sm">
            <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" />
            <span>{verifiedMessage}</span>
          </div>
        )}

        <ErrorMessage message={error} className="mb-5" />

        {needsVerification && (
          <div className="mb-5 text-xs">
            <Link
              to="/verify-otp"
              state={{ email: email.trim() }}
              className="text-[#C66B4E] font-medium underline"
            >
              Verify your email OTP now →
            </Link>
          </div>
        )}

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
            label="Password"
            name="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
            required
          />

          <Button type="submit" size="lg" loading={loading} className="w-full">
            Sign In
            <ArrowRight className="w-4 h-4" />
          </Button>
        </form>
      </div>
    </section>
  );
};

export default Login;
