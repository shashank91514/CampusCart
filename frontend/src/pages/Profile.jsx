import { Link } from "react-router-dom";
import {
  Building2,
  Edit3,
  Eye,
  EyeOff,
  GraduationCap,
  Mail,
  Package,
  Phone,
  ShieldCheck,
  User as UserIcon
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import Button from "../components/common/Button";

const Profile = () => {
  const { user } = useAuth();

  if (!user) return null;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <p className="text-[11px] uppercase tracking-[0.18em] text-[#C66B4E] font-semibold mb-1.5">
            Student Account
          </p>
          <h1 className="font-serif text-4xl font-medium text-[#2C2520]">My Profile</h1>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/my-listings">
            <Button variant="outline" size="sm">
              <Package className="w-4 h-4" />
              My Listings
            </Button>
          </Link>
          <Link to="/edit-profile">
            <Button size="sm">
              <Edit3 className="w-4 h-4" />
              Edit Profile
            </Button>
          </Link>
        </div>
      </div>

      <div className="bg-[#FDFBF7] border border-[#E4DDD0] rounded-sm overflow-hidden">
        {/* Top Profile Banner */}
        <div className="bg-[#F2ECE1] border-b border-[#E2D9CB] px-6 sm:px-8 py-7 flex flex-col sm:flex-row items-start sm:items-center gap-5">
          {user.profileImage ? (
            <img
              src={user.profileImage}
              alt={user.name}
              className="w-20 h-20 rounded-full object-cover border-2 border-white shadow-sm"
            />
          ) : (
            <div className="w-20 h-20 rounded-full bg-[#E4DDD0] border-2 border-white flex items-center justify-center text-[#5C5147]">
              <UserIcon className="w-8 h-8" />
            </div>
          )}

          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="font-serif text-3xl font-medium text-[#2C2520]">{user.name}</h2>
              {user.isEmailVerified && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-[#EFF5F0] text-[#3B5943] border border-[#C6DBC9] text-[10px] uppercase tracking-[0.1em] font-semibold rounded-sm">
                  <ShieldCheck className="w-3 h-3" />
                  Verified Email
                </span>
              )}
            </div>
            <p className="text-sm text-[#5C5147] mt-1">{user.email}</p>
          </div>
        </div>

        {/* Details Grid */}
        <div className="p-6 sm:p-8 grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="flex items-start gap-3">
            <Building2 className="w-4 h-4 text-[#C66B4E] mt-1 shrink-0" />
            <div>
              <p className="text-[11px] uppercase tracking-[0.12em] text-[#7C7065] font-medium">
                College
              </p>
              <p className="text-sm text-[#2C2520] font-medium mt-0.5">{user.college}</p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <GraduationCap className="w-4 h-4 text-[#C66B4E] mt-1 shrink-0" />
            <div>
              <p className="text-[11px] uppercase tracking-[0.12em] text-[#7C7065] font-medium">
                Course
              </p>
              <p className="text-sm text-[#2C2520] font-medium mt-0.5">{user.course}</p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Mail className="w-4 h-4 text-[#C66B4E] mt-1 shrink-0" />
            <div>
              <p className="text-[11px] uppercase tracking-[0.12em] text-[#7C7065] font-medium">
                College Email
              </p>
              <p className="text-sm text-[#2C2520] font-medium mt-0.5">{user.email}</p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Phone className="w-4 h-4 text-[#C66B4E] mt-1 shrink-0" />
            <div>
              <p className="text-[11px] uppercase tracking-[0.12em] text-[#7C7065] font-medium">
                Phone Number
              </p>
              <p className="text-sm text-[#2C2520] font-medium mt-0.5">
                {user.phoneNumber || "Not added yet"}
              </p>
              <p className="inline-flex items-center gap-1 text-xs text-[#6E6359] mt-1">
                {user.isPhoneNumberPublic ? (
                  <>
                    <Eye className="w-3.5 h-3.5 text-[#4A6B53]" />
                    Visible on your product listings
                  </>
                ) : (
                  <>
                    <EyeOff className="w-3.5 h-3.5 text-[#8A7E72]" />
                    Hidden from buyers
                  </>
                )}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
