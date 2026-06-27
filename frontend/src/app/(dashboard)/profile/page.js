"use client";

import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import useAuthStore from "@/store/useAuthStore";
import api from "@/lib/api";
import { 
  User as UserIcon, 
  Mail, 
  Shield, 
  Calendar, 
  Loader2, 
  Save, 
  Lock, 
  HardDrive,
  CheckCircle,
  AlertCircle,
  Sliders
} from "lucide-react";

export default function ProfilePage() {
  return (
    <ProfileMainContent />
  );
}

function ProfileMainContent() {
  const user = useAuthStore((state) => state.user);
  const updateProfile = useAuthStore((state) => state.updateProfile);

  const [fullName, setFullName] = useState(user?.full_name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);

  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ["profile-stats"],
    queryFn: async () => {
      const res = await api.get("/assets/stats");
      return res.data;
    }
  });

  const formatBytes = (bytes, decimals = 1) => {
    if (!bytes) return "0 Bytes";
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + " " + sizes[i];
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSuccessMsg(null);
    setErrorMsg(null);

    if (password) {
      if (password.length < 6) {
        setErrorMsg("Password must be at least 6 characters long.");
        setSaving(false);
        return;
      }
      if (password !== confirmPassword) {
        setErrorMsg("Passwords do not match.");
        setSaving(false);
        return;
      }
    }

    try {
      const updateData = {
        full_name: fullName,
        email: email,
      };
      if (password) {
        updateData.password = password;
      }

      await updateProfile(updateData);
      setSuccessMsg("Profile updated successfully!");
      setPassword("");
      setConfirmPassword("");
    } catch (err) {
      setErrorMsg(err.message || "Failed to update profile details.");
    } finally {
      setSaving(false);
    }
  };

  if (!user) {
    return (
      <div className="py-10 text-center flex flex-col items-center justify-center gap-3 text-gray-400">
        <Loader2 className="w-8 h-8 animate-spin text-[#00A389]" />
        <span className="text-[13px] font-semibold">Loading profile...</span>
      </div>
    );
  }

  const joinDate = user.created_at 
    ? new Date(user.created_at).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })
    : "June 15, 2026";

  return (
    <div className="space-y-6 w-full pb-12">
      <div>
        <h2 className="text-2xl md:text-3xl font-extrabold text-[#222222]">Profile</h2>
        <p className="text-[13px] text-gray-400 font-semibold mt-0.5">Manage your personal account settings, credentials, and track usage</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        <div className="lg:col-span-5 space-y-6">
          
          <div className="bg-white border border-[#eaecef] rounded-[24px] p-6 shadow-2xs text-center flex flex-col items-center">
            <div className="w-20 h-20 rounded-full bg-[#e6f6f3] border-2 border-[#eaecef] flex items-center justify-center text-[#00A389] font-black text-2xl shadow-sm uppercase mb-4">
              {user.full_name?.charAt(0) || user.email.charAt(0)}
            </div>
            
            <h3 className="font-extrabold text-[18px] text-gray-800 leading-snug">{user.full_name || "James P. Sullivan"}</h3>
            <span className="text-xs text-gray-400 font-bold mt-1.5 uppercase bg-gray-50 border border-gray-100 px-3 py-1 rounded-full flex items-center gap-1.5 h-fit">
              <Shield className="w-3.5 h-3.5 text-[#00A389]" /> {user.role || "User"}
            </span>

            <div className="w-full border-t border-gray-100 my-5 pt-4 text-left space-y-3">
              <div className="flex items-center justify-between text-xs text-gray-500 font-bold">
                <span className="flex items-center gap-1.5"><Mail className="w-4 h-4 text-gray-400" /> Email</span>
                <span className="text-gray-800">{user.email}</span>
              </div>
              <div className="flex items-center justify-between text-xs text-gray-500 font-bold">
                <span className="flex items-center gap-1.5"><Calendar className="w-4 h-4 text-gray-400" /> Joined On</span>
                <span className="text-gray-800">{joinDate}</span>
              </div>
            </div>
          </div>

          <div className="bg-white border border-[#eaecef] rounded-[24px] p-6 shadow-2xs">
            <h3 className="font-extrabold text-[14px] text-gray-800 uppercase tracking-wider flex items-center gap-2 border-b border-gray-100 pb-3 mb-4">
              <HardDrive className="w-4 h-4 text-[#FF3E6C]" /> Storage Utilization
            </h3>

            {statsLoading ? (
              <div className="py-6 text-center text-gray-400 flex items-center justify-center gap-2">
                <Loader2 className="w-5 h-5 animate-spin text-[#00A389]" />
                <span className="text-xs font-semibold">Calculating storage...</span>
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between text-xs font-bold text-gray-500 mb-1.5 uppercase">
                    <span>Usage percentage</span>
                    <span className="text-[#00A389]">{Math.min(100, ((stats?.total_size || 0) / 524288000) * 100).toFixed(1)}%</span>
                  </div>
                  <div className="w-full bg-[#eaecef] rounded-full h-1.5">
                    <div 
                      className="h-full rounded-full bg-[#00A389]" 
                      style={{ width: `${Math.min(100, ((stats?.total_size || 0) / 524288000) * 100)}%` }} 
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 text-center">
                  <div className="p-3 bg-gray-50 border border-gray-100 rounded-xl">
                    <span className="text-[10px] text-gray-400 uppercase font-black tracking-wider block">Total Stored</span>
                    <span className="text-[16px] font-black text-gray-800 block mt-1">{formatBytes(stats?.total_size || 0)}</span>
                  </div>
                  <div className="p-3 bg-gray-50 border border-gray-100 rounded-xl">
                    <span className="text-[10px] text-gray-400 uppercase font-black tracking-wider block">File Count</span>
                    <span className="text-[16px] font-black text-gray-800 block mt-1">{stats?.file_count || 0}</span>
                  </div>
                </div>
              </div>
            )}
          </div>

        </div>

        <div className="lg:col-span-7 bg-white border border-[#eaecef] rounded-[24px] p-6 shadow-2xs">
          <h3 className="font-extrabold text-[14px] text-gray-800 uppercase tracking-wider flex items-center gap-2 border-b border-gray-100 pb-3 mb-6">
            <Sliders className="w-4 h-4 text-[#00A389]" /> Edit Profile Settings
          </h3>

          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <span className="text-xs font-bold text-gray-700">Full Name</span>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#f8f9fa] border border-[#eaecef] rounded-xl text-xs focus:outline-none focus:bg-white focus:border-[#00A389] transition font-semibold"
                />
              </div>
              <div className="space-y-1.5">
                <span className="text-xs font-bold text-gray-700">Email Address</span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#f8f9fa] border border-[#eaecef] rounded-xl text-xs focus:outline-none focus:bg-white focus:border-[#00A389] transition font-semibold"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-gray-100 space-y-4">
              <h4 className="font-bold text-xs text-gray-500 uppercase tracking-wider flex items-center gap-1.5">
                <Lock className="w-4 h-4 text-amber-500" /> Change Account Password (Optional)
              </h4>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <span className="text-xs font-bold text-gray-700">New Password</span>
                  <input
                    type="password"
                    placeholder="At least 6 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-[#f8f9fa] border border-[#eaecef] rounded-xl text-xs focus:outline-none focus:bg-white focus:border-[#00A389] transition font-semibold"
                  />
                </div>
                <div className="space-y-1.5">
                  <span className="text-xs font-bold text-gray-700">Confirm New Password</span>
                  <input
                    type="password"
                    placeholder="Match new password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-[#f8f9fa] border border-[#eaecef] rounded-xl text-xs focus:outline-none focus:bg-white focus:border-[#00A389] transition font-semibold"
                  />
                </div>
              </div>
            </div>

            <div className="pt-6 border-t border-gray-100 flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="px-6 py-3 bg-[#00A389] hover:bg-[#008f77] disabled:opacity-50 text-white rounded-xl text-[13px] font-bold shadow-xs transition duration-200 flex items-center gap-1.5 cursor-pointer"
              >
                {saving ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    <span>Save Changes</span>
                  </>
                )}
              </button>
            </div>

            {successMsg && (
              <div className="p-3.5 bg-emerald-50 border border-emerald-100 text-emerald-700 rounded-xl text-xs font-semibold flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" /> {successMsg}
              </div>
            )}

            {errorMsg && (
              <div className="p-3.5 bg-rose-50 border border-rose-100 text-rose-600 rounded-xl text-xs font-semibold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" /> {errorMsg}
              </div>
            )}
          </form>
        </div>

      </div>
    </div>
  );
}
