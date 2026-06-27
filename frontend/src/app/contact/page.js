"use client";

import React, { useState } from "react";
import Link from "next/link";
import { 
  ArrowRight, 
  Mail, 
  MapPin, 
  Phone, 
  Send,
  Layers,
  CheckCircle2,
  HelpCircle
} from "lucide-react";

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: ""
  });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    // In local sandbox, we just show a mock success state
    setFormData({ name: "", email: "", subject: "", message: "" });
  };

  return (
    <div className="relative min-h-screen bg-[#f4f5f8] text-[#2d3748] flex flex-col font-sans selection:bg-[#78397a]/10 selection:text-[#78397a]">
      
      {/* Background Animated Light Aurora Glows */}
      <div className="absolute top-[-10%] left-[-10%] w-[60%] h-[50%] bg-[#78397a]/5 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-[20%] right-[-10%] w-[55%] h-[60%] bg-[#78397a]/5 rounded-full blur-[160px] pointer-events-none" />

      {/* Decorative grid pattern */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(120,57,122,0.015)_1px,transparent_1px),linear-gradient(to_bottom,rgba(120,57,122,0.015)_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] pointer-events-none" />

      {/* Navigation Header */}
      <header className="sticky top-0 z-50 border-b border-[#eaecef] bg-white/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <div className="p-1.5 bg-[#78397a] rounded-xl text-white shadow-md">
              <Layers className="w-5 h-5" />
            </div>
            <span className="font-display text-lg font-bold tracking-tight text-slate-800">
              MarketBytes Toolkit
            </span>
          </Link>
          <div className="flex items-center gap-6 text-slate-500 font-medium">
            <Link href="/" className="text-sm hover:text-slate-800 transition duration-200">
              Home
            </Link>
            <Link href="/about" className="text-sm hover:text-slate-800 transition duration-200">
              About
            </Link>
            <Link href="/auth/login" className="text-sm hover:text-slate-800 transition duration-200">
              Sign In
            </Link>
            <Link 
              href="/auth/register" 
              className="btn-premium px-5 py-2 text-sm bg-[#78397a] hover:bg-[#68316a] rounded-xl text-white shadow-md hover:scale-102 transition-all duration-300"
            >
              Get Started
            </Link>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <div className="max-w-5xl mx-auto px-6 py-16 w-full z-10 grid grid-cols-1 md:grid-cols-12 gap-10 flex-1">
        
        {/* Info Column (5 cols) */}
        <div className="md:col-span-5 space-y-6 flex flex-col justify-center">
          <div>
            <h1 className="font-display text-3xl md:text-5xl font-bold tracking-tight leading-none text-slate-900">
              Get in Touch
            </h1>
            <p className="text-xs text-slate-500 mt-3 font-semibold leading-relaxed">
              Have questions about local deployments, custom workflows, or enterprise licenses? Reach out to us.
            </p>
          </div>

          <div className="space-y-4 pt-6">
            <div className="flex gap-4 items-center">
              <div className="w-10 h-10 rounded-xl bg-purple-50 text-[#78397a] border border-purple-100 flex items-center justify-center shrink-0">
                <Mail className="w-4.5 h-4.5" />
              </div>
              <div>
                <span className="text-[10px] text-gray-400 font-bold uppercase block">Email Address</span>
                <span className="text-xs font-bold text-slate-700">support@marketbytes.com</span>
              </div>
            </div>

            <div className="flex gap-4 items-center">
              <div className="w-10 h-10 rounded-xl bg-purple-50 text-[#78397a] border border-purple-100 flex items-center justify-center shrink-0">
                <Phone className="w-4.5 h-4.5" />
              </div>
              <div>
                <span className="text-[10px] text-gray-400 font-bold uppercase block">Phone Support</span>
                <span className="text-xs font-bold text-slate-700">+1 (555) 123-4567</span>
              </div>
            </div>

            <div className="flex gap-4 items-center">
              <div className="w-10 h-10 rounded-xl bg-purple-50 text-[#78397a] border border-purple-100 flex items-center justify-center shrink-0">
                <MapPin className="w-4.5 h-4.5" />
              </div>
              <div>
                <span className="text-[10px] text-gray-400 font-bold uppercase block">Headquarters</span>
                <span className="text-xs font-bold text-slate-700">San Francisco, California</span>
              </div>
            </div>
          </div>
        </div>

        {/* Contact Form Column (7 cols) */}
        <div className="md:col-span-7 bg-white border border-[#eaecef] rounded-[32px] p-6 md:p-8 shadow-xs flex flex-col justify-center">
          {submitted ? (
            <div className="text-center py-10 space-y-3.5 animate-in fade-in duration-200">
              <div className="w-14 h-14 bg-emerald-50 text-emerald-500 border border-emerald-100 rounded-full flex items-center justify-center mx-auto shadow-sm">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <h3 className="font-extrabold text-[18px] text-slate-800">Message Received!</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
                Thank you for reaching out. We will review your support ticket and get back to you within 24 hours.
              </p>
              <button 
                onClick={() => setSubmitted(false)}
                className="mt-4 px-4 py-2 border border-[#eaecef] hover:bg-gray-50 rounded-xl text-xs font-bold text-slate-700 transition"
              >
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <span className="text-xs font-bold text-gray-700">Your Name</span>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Enter name"
                    className="w-full px-3.5 py-2.5 bg-[#f8f9fa] border border-[#eaecef] rounded-xl text-xs focus:outline-none focus:bg-white focus:border-[#78397a] transition font-semibold"
                  />
                </div>
                <div className="space-y-1">
                  <span className="text-xs font-bold text-gray-700">Email Address</span>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="name@example.com"
                    className="w-full px-3.5 py-2.5 bg-[#f8f9fa] border border-[#eaecef] rounded-xl text-xs focus:outline-none focus:bg-white focus:border-[#78397a] transition font-semibold"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <span className="text-xs font-bold text-gray-700">Subject</span>
                <input
                  type="text"
                  required
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  placeholder="Subject of message"
                  className="w-full px-3.5 py-2.5 bg-[#f8f9fa] border border-[#eaecef] rounded-xl text-xs focus:outline-none focus:bg-white focus:border-[#78397a] transition font-semibold"
                />
              </div>

              <div className="space-y-1">
                <span className="text-xs font-bold text-gray-700">Message</span>
                <textarea
                  required
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  placeholder="Describe your inquiry..."
                  rows={4}
                  className="w-full px-3.5 py-2.5 bg-[#f8f9fa] border border-[#eaecef] rounded-xl text-xs focus:outline-none focus:bg-white focus:border-[#78397a] transition font-semibold"
                />
              </div>

              <div className="pt-4 border-t border-gray-100 flex items-center justify-between">
                <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider flex items-center gap-1">
                  <HelpCircle className="w-3.5 h-3.5" /> Fast replies guaranteed
                </span>
                
                <button
                  type="submit"
                  className="px-6 py-3 bg-[#78397a] hover:bg-[#68316a] text-white rounded-xl text-[13px] font-bold shadow-xs transition duration-200 flex items-center gap-1.5 cursor-pointer"
                >
                  <Send className="w-4 h-4" /> Send Message
                </button>
              </div>
            </form>
          )}
        </div>

      </div>

      {/* Footer */}
      <footer className="border-t border-[#eaecef] py-12 px-6 bg-[#f4f5f8] relative z-10">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6 text-xs text-slate-500 font-semibold">
          <div>
            &copy; {new Date().getFullYear()} MarketBytes. All rights reserved.
          </div>
          <div className="flex gap-6">
            <Link href="/" className="hover:text-[#78397a] transition-colors">Home</Link>
            <Link href="/about" className="hover:text-[#78397a] transition-colors">About</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
