"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Mail, ArrowLeft, Check, Loader2 } from "lucide-react";

export default function ForgotPassword() {
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    setLoading(true);
    // Simulate sending email reset link
    setTimeout(() => {
      setLoading(false);
      setSubmitted(true);
    }, 1200);
  };

  return (
    <div className="relative min-h-screen bg-[#f5f7fa] flex items-center justify-center p-6 font-sans">
      {/* Glow */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] bg-[#00A389]/5 rounded-full blur-[100px] pointer-events-none" />

      <div className="w-full max-w-md">
        
        {/* Header */}
        <div className="flex flex-col items-center mb-8">
          <Link href="/" className="flex items-center gap-3 mb-2">
            <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-[#00A389] text-white font-extrabold text-lg shadow-sm">
              V
            </div>
            <span className="font-extrabold text-2xl tracking-tight text-[#222222]">
              Ventic
            </span>
          </Link>
          <p className="text-sm text-gray-500">Password Reset Request Portal</p>
        </div>

        {/* Card */}
        <div className="bg-white p-8 rounded-2xl border border-[#eaecef] shadow-lg relative overflow-hidden">
          {submitted ? (
            <div className="text-center py-6 space-y-4">
              <div className="w-12 h-12 bg-[#e6f6f3] border border-[#00A389]/20 rounded-full flex items-center justify-center text-[#00A389] mx-auto">
                <Check className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-[#222222]">Reset Email Sent!</h3>
              <p className="text-xs text-gray-500 leading-relaxed">
                If the email address <strong>{email}</strong> is registered on our platform, you will receive a reset link shortly.
              </p>
              <div className="pt-4">
                <Link
                  href="/auth/login"
                  className="text-xs font-semibold text-[#00A389] hover:text-[#009378] flex items-center justify-center gap-1 hover:underline"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> Back to Sign In
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <p className="text-xs text-gray-500 leading-normal">
                Enter your registered email address. We will verify and send a secure token link to reset your account password.
              </p>

              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@company.com"
                    className="w-full pl-10 pr-4 py-3 bg-[#f8f9fa] border border-[#eaecef] focus:border-[#00A389] focus:bg-white rounded-xl text-sm text-[#222222] focus:outline-none focus:shadow-[0_0_0_3px_rgba(0,163,137,0.1)] transition-all"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-[#00A389] hover:bg-[#009378] text-white rounded-xl text-sm font-semibold shadow-lg shadow-[#00A389]/20 flex items-center justify-center gap-2 transition btn-premium"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Sending Reset Link...
                  </>
                ) : (
                  "Request Password Reset"
                )}
              </button>

              <div className="text-center pt-2">
                <Link
                  href="/auth/login"
                  className="text-xs font-semibold text-gray-500 hover:text-[#00A389] flex items-center justify-center gap-1 transition"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> Back to Sign In
                </Link>
              </div>
            </form>
          )}
        </div>

      </div>
    </div>
  );
}
