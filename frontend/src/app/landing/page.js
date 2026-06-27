"use client";

import React from "react";
import Link from "next/link";
import { 
  FileText, 
  Image as ImageIcon, 
  Video, 
  Music, 
  QrCode, 
  ArrowRight, 
  CheckCircle,
  Zap,
  Shield,
  Layers,
  Cpu,
  Sparkles
} from "lucide-react";

export default function Home() {
  const tools = [
    {
      title: "PDF Tools",
      description: "Convert, merge, split, compress, protect, rotate, OCR, and extract pages from PDF documents.",
      icon: FileText,
      color: "from-violet-500 to-indigo-500",
      themeColor: "from-purple-50 to-purple-50/10 hover:border-purple-300 text-[#78397a] bg-purple-50/10",
      accent: "bg-purple-50 text-[#78397a]",
      count: "19 Tools",
    },
    {
      title: "Image Tools",
      description: "Format conversions, compression, cropping, resizing, background removal, watermarks, and batch editing.",
      icon: ImageIcon,
      color: "from-orange-500 to-amber-500",
      themeColor: "from-orange-50 to-orange-50/10 hover:border-orange-300 text-orange-850 bg-orange-50/10",
      accent: "bg-orange-50 text-orange-700",
      count: "15 Tools",
    },
    {
      title: "Video Tools",
      description: "Fast transcodings (MP4, MOV, MKV), compression, resizing, trimming, merging, rotating, and GIF generation.",
      icon: Video,
      color: "from-violet-500 to-purple-500",
      themeColor: "from-violet-50 to-violet-50/10 hover:border-violet-300 text-violet-800 bg-violet-50/10",
      accent: "bg-violet-50 text-violet-700",
      count: "11 Tools",
    },
    {
      title: "Audio Tools",
      description: "Format converter, compression, bitrate adjuster, audio merger, and audio splitter.",
      icon: Music,
      color: "from-teal-500 to-cyan-500",
      themeColor: "from-teal-50 to-teal-50/10 hover:border-teal-300 text-teal-800 bg-teal-50/10",
      accent: "bg-teal-50 text-teal-700",
      count: "7 Tools",
    },
    {
      title: "QR Tools",
      description: "Generate URL, WiFi, text, Google Maps, vCards with customized styling, logo overlays, and SVG/PDF exports.",
      icon: QrCode,
      color: "from-sky-500 to-blue-500",
      themeColor: "from-sky-50 to-sky-50/10 hover:border-sky-300 text-sky-850 bg-sky-50/10",
      accent: "bg-sky-50 text-sky-700",
      count: "9 Variants",
    },
  ];

  return (
    <div className="relative min-h-screen bg-[#f4f5f8] text-[#2d3748] flex flex-col font-sans selection:bg-[#78397a]/10 selection:text-[#78397a]">
      
      {/* Background Animated Light Aurora Glows */}
      <div className="absolute top-[-10%] left-[-10%] w-[60%] h-[50%] bg-[#78397a]/5 rounded-full blur-[140px] pointer-events-none animate-pulse-slow" />
      <div className="absolute bottom-[20%] right-[-10%] w-[55%] h-[60%] bg-[#78397a]/5 rounded-full blur-[160px] pointer-events-none animate-float" />

      {/* Decorative grid pattern */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(120,57,122,0.015)_1px,transparent_1px),linear-gradient(to_bottom,rgba(120,57,122,0.015)_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] pointer-events-none" />

      {/* Navigation Header */}
      <header className="sticky top-0 z-50 border-b border-[#eaecef] bg-white/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-1.5 bg-[#78397a] rounded-xl text-white shadow-md">
              <Layers className="w-5 h-5" />
            </div>
            <span className="font-display text-lg font-bold tracking-tight text-slate-800">
              MarketBytes Toolkit
            </span>
          </div>
          <div className="flex items-center gap-6 text-slate-500 font-medium">
            <Link href="/about" className="text-sm hover:text-slate-800 transition duration-200">
              About
            </Link>
            <Link href="/contact" className="text-sm hover:text-slate-800 transition duration-200">
              Contact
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

      {/* Hero Section */}
      <section className="relative pt-24 pb-28 px-6 text-center max-w-5xl mx-auto z-10">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-purple-200 bg-purple-50 text-[#78397a] text-xs font-semibold mb-8 shadow-sm animate-pulse-slow">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Version 1.0 Release: Workload Aesthetic Admin</span>
        </div>
        
        <h1 className="font-display text-5xl md:text-7xl font-bold tracking-tight leading-[1.08] mb-8 text-slate-900">
          The Premium Workspace for <br />
          <span className="text-gradient">Digital Asset Workflows</span>
        </h1>
        
        <p className="text-md md:text-lg text-slate-550 max-w-3xl mx-auto mb-12 leading-relaxed font-medium">
          Secure, lightning-fast utilities for PDF editing, image enhancement, high-fidelity transcoding, and dynamic QR design. Everything is hosted locally on secure infrastructure—never exposing your files to external APIs.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-5">
          <Link
            href="/auth/register"
            className="w-full sm:w-auto px-8 py-4.5 rounded-2xl bg-[#78397a] hover:bg-[#68316a] text-white shadow-lg flex items-center justify-center gap-2.5 transition-all duration-300 hover:scale-[1.03] btn-premium"
          >
            Create Your Free Account
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/auth/login"
            className="w-full sm:w-auto px-8 py-4.5 rounded-2xl bg-white border border-[#eaecef] hover:border-[#78397a]/30 hover:bg-[#faf8f5]/50 text-slate-700 font-semibold transition duration-300 shadow-sm"
          >
            Access Dashboard
          </Link>
        </div>
      </section>

      {/* Grid Features */}
      <section className="max-w-7xl mx-auto px-6 pb-32 w-full z-10 relative">
        <div className="text-center mb-20">
          <h2 className="font-display text-3xl md:text-5xl font-bold mb-5 tracking-tight text-slate-900">
            Five High-Performance Workspaces
          </h2>
          <p className="text-slate-500 max-w-2xl mx-auto text-sm font-semibold">
            Centralized inside a beautiful glassmorphic panel. Elevate your daily file workflows.
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {tools.map((tool, index) => {
            const Icon = tool.icon;
            return (
              <div 
                key={index} 
                className="glass-card p-7 rounded-3xl flex flex-col justify-between hover:shadow-lg hover:scale-102 bg-white border border-[#eaecef]"
              >
                <div>
                  <div className={`w-11 h-11 rounded-2xl bg-[#78397a]/10 flex items-center justify-center text-[#78397a] mb-6 shadow-sm`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-display text-xl font-bold text-slate-800 mb-2">{tool.title}</h3>
                  <p className="text-xs text-slate-500 leading-relaxed font-medium mb-8">
                    {tool.description}
                  </p>
                </div>
                <div className="flex items-center justify-between pt-5 border-t border-[#eaecef]">
                  <span className={`text-[10px] px-3 py-1 rounded-full ${tool.accent} border border-purple-100 font-semibold`}>
                    {tool.count}
                  </span>
                  <Link 
                    href="/auth/register" 
                    className="text-xs font-semibold text-slate-650 hover:text-[#78397a] flex items-center gap-1.5 transition-colors duration-200 group/link"
                  >
                    Try Workspace
                    <ArrowRight className="w-4 h-4 group-hover/link:translate-x-1 transition-transform" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Trust & Details Section */}
      <section className="border-t border-[#eaecef] bg-white py-24 px-6 relative z-10">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-10">
          
          <div className="flex gap-5">
            <div className="p-3 bg-[#78397a]/5 text-[#78397a] border border-purple-100 h-fit rounded-xl shadow-sm">
              <Shield className="w-6 h-6" />
            </div>
            <div className="space-y-2">
              <h4 className="font-display font-semibold text-lg text-slate-800">Guaranteed Privacy</h4>
              <p className="text-xs text-slate-500 leading-relaxed font-medium">
                Files are strictly processed within our local Ubuntu sandbox. Fully automated cleanup intervals purge all uploaded assets hourly.
              </p>
            </div>
          </div>
          
          <div className="flex gap-5">
            <div className="p-3 bg-[#78397a]/5 text-[#78397a] border border-purple-100 h-fit rounded-xl shadow-sm">
              <Zap className="w-6 h-6" />
            </div>
            <div className="space-y-2">
              <h4 className="font-display font-semibold text-lg text-slate-800">Local Processing Power</h4>
              <p className="text-xs text-slate-500 leading-relaxed font-medium">
                Under the hood compiled command-line utilities (FFmpeg, LibreOffice, Tesseract) run in sub-second tasks to maximize rendering speeds.
              </p>
            </div>
          </div>
          
          <div className="flex gap-5">
            <div className="p-3 bg-[#78397a]/5 text-[#78397a] border border-purple-100 h-fit rounded-xl shadow-sm">
              <Cpu className="w-6 h-6" />
            </div>
            <div className="space-y-2">
              <h4 className="font-display font-semibold text-lg text-slate-800">Clean Relational Models</h4>
              <p className="text-xs text-slate-500 leading-relaxed font-medium">
                Advanced database linking allows child conversions to cleanly inherit parent assets, offering batch operations and clean file tracing.
              </p>
            </div>
          </div>
          
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto border-t border-[#eaecef] py-12 px-6 bg-[#f4f5f8] relative z-10">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6 text-xs text-slate-500 font-semibold">
          <div>
            &copy; {new Date().getFullYear()} MarketBytes. All rights reserved. Built with local security in mind.
          </div>
          <div className="flex gap-6">
            <Link href="/about" className="hover:text-[#78397a] transition-colors">About</Link>
            <Link href="/contact" className="hover:text-[#78397a] transition-colors">Contact</Link>
            <a href="#" className="hover:text-[#78397a] transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-[#78397a] transition-colors">Terms of Service</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
