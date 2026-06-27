"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Mail, Lock, User, AlertCircle, Loader2, CheckCircle2 } from "lucide-react";
import useAuthStore from "@/store/useAuthStore";

const registerSchema = z.object({
  fullName: z.string().min(2, "Full name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  confirmPassword: z.string().min(6, "Confirm password must match password"),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});

export default function Register() {
  const router = useRouter();
  const registerUser = useAuthStore((state) => state.register);
  const [localError, setLocalError] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data) => {
    setLocalError("");
    try {
      await registerUser(data.email, data.password, data.fullName);
      setIsSuccess(true);
      // Wait 3 seconds and redirect to login
      setTimeout(() => {
        router.push("/auth/login");
      }, 2500);
    } catch (err) {
      setLocalError(err.message || "Registration failed. Please try again.");
    }
  };

  return (
    <div className="relative min-h-screen bg-[#f5f7fa] flex items-center justify-center p-6">
      {/* Background Glow */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] bg-[#00A389]/5 rounded-full blur-[100px] pointer-events-none" />

      <div className="w-full max-w-md">
        {/* Header Logo */}
        <div className="flex flex-col items-center mb-8">
          <Link href="/" className="flex items-center gap-3 mb-2">
            <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-[#00A389] text-white font-extrabold text-lg shadow-sm">
              V
            </div>
            <span className="font-extrabold text-2xl tracking-tight text-[#222222]">
              Ventic
            </span>
          </Link>
          <p className="text-sm text-gray-500">Create your digital utility workspace account</p>
        </div>

        {/* Card Panel */}
        <div className="bg-white p-8 rounded-2xl border border-[#eaecef] shadow-lg relative overflow-hidden">
          {isSuccess ? (
            <div className="text-center py-8">
              <div className="w-16 h-16 bg-[#e6f6f3] border border-[#00A389]/20 rounded-full flex items-center justify-center text-[#00A389] mx-auto mb-6">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold mb-2 text-[#222222]">Account Created!</h3>
              <p className="text-sm text-gray-500">
                Your account was setup successfully. Redirecting you to the sign in page...
              </p>
              <div className="mt-6">
                <Loader2 className="w-5 h-5 animate-spin text-[#00A389] mx-auto" />
              </div>
            </div>
          ) : (
            <>
              {localError && (
                <div className="p-3 mb-6 bg-red-50 border border-red-200 rounded-xl flex items-start gap-2 text-sm text-red-600">
                  <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                  <span>{localError}</span>
                </div>
              )}

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="text"
                      placeholder="John Doe"
                      className="w-full pl-10 pr-4 py-3 bg-[#f8f9fa] border border-[#eaecef] focus:border-[#00A389] focus:bg-white rounded-xl text-sm text-[#222222] focus:outline-none focus:shadow-[0_0_0_3px_rgba(0,163,137,0.1)] transition-all"
                      {...register("fullName")}
                    />
                  </div>
                  {errors.fullName && (
                    <p className="text-xs text-red-500 mt-1.5">{errors.fullName.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="email"
                      placeholder="name@company.com"
                      className="w-full pl-10 pr-4 py-3 bg-[#f8f9fa] border border-[#eaecef] focus:border-[#00A389] focus:bg-white rounded-xl text-sm text-[#222222] focus:outline-none focus:shadow-[0_0_0_3px_rgba(0,163,137,0.1)] transition-all"
                      {...register("email")}
                    />
                  </div>
                  {errors.email && (
                    <p className="text-xs text-red-500 mt-1.5">{errors.email.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="password"
                      placeholder="••••••••"
                      className="w-full pl-10 pr-4 py-3 bg-[#f8f9fa] border border-[#eaecef] focus:border-[#00A389] focus:bg-white rounded-xl text-sm text-[#222222] focus:outline-none focus:shadow-[0_0_0_3px_rgba(0,163,137,0.1)] transition-all"
                      {...register("password")}
                    />
                  </div>
                  {errors.password && (
                    <p className="text-xs text-red-500 mt-1.5">{errors.password.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="password"
                      placeholder="••••••••"
                      className="w-full pl-10 pr-4 py-3 bg-[#f8f9fa] border border-[#eaecef] focus:border-[#00A389] focus:bg-white rounded-xl text-sm text-[#222222] focus:outline-none focus:shadow-[0_0_0_3px_rgba(0,163,137,0.1)] transition-all"
                      {...register("confirmPassword")}
                    />
                  </div>
                  {errors.confirmPassword && (
                    <p className="text-xs text-red-500 mt-1.5">{errors.confirmPassword.message}</p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3 bg-[#00A389] hover:bg-[#009378] text-white rounded-xl text-sm font-semibold shadow-lg shadow-[#00A389]/20 transition-all flex items-center justify-center gap-2 hover:scale-101 disabled:opacity-50 disabled:pointer-events-none btn-premium"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Creating Account...
                    </>
                  ) : (
                    "Create Account"
                  )}
                </button>
              </form>

              <div className="mt-8 pt-6 border-t border-[#eaecef] text-center text-sm text-gray-500">
                Already have an account?{" "}
                <Link
                  href="/auth/login"
                  className="font-semibold text-[#00A389] hover:text-[#009378] transition"
                >
                  Sign in
                </Link>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
