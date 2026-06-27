"use client";

import React from "react";
import Link from "next/link";
import { 
  ArrowRight, 
  Shield, 
  Zap, 
  Cpu, 
  Layers,
  Sparkles,
  Heart,
  Users,
  Compass
} from "lucide-react";

export default function AboutPage() {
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

      {/* Hero Header */}
      <section className="relative pt-20 pb-12 px-6 text-center max-w-4xl mx-auto z-10">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-purple-200 bg-purple-50 text-[#78397a] text-xs font-semibold mb-6 shadow-sm">
          <Compass className="w-3.5 h-3.5" />
          <span>Our Vision & Philosophy</span>
        </div>
        
        <h1 className="font-display text-4xl md:text-6xl font-bold tracking-tight leading-none mb-6 text-slate-900">
          About MarketBytes Toolkit
        </h1>
        
        <p className="text-sm md:text-md text-slate-550 max-w-2xl mx-auto leading-relaxed font-medium">
          MarketBytes Toolkit was built to solve a critical issue in digital workflows: security. Many online utilities upload your private files, documents, and videos to external third-party cloud services for conversion. We think differently.
        </p>
      </section>

      {/* Core Principles */}
      <section className="max-w-6xl mx-auto px-6 py-12 w-full z-10 relative">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          <div className="glass-card p-6 bg-white border border-[#eaecef] rounded-3xl space-y-4">
            <div className="w-10 h-10 rounded-xl bg-purple-50 text-[#78397a] border border-purple-100 flex items-center justify-center">
              <Shield className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-lg text-slate-800">100% Privacy Sandbox</h3>
            <p className="text-xs text-slate-500 leading-relaxed font-medium">
              We process all documents inside an isolated local server sandbox. Files are automatically deleted every hour, leaving absolutely no traces.
            </p>
          </div>

          <div className="glass-card p-6 bg-white border border-[#eaecef] rounded-3xl space-y-4">
            <div className="w-10 h-10 rounded-xl bg-purple-50 text-[#78397a] border border-purple-100 flex items-center justify-center">
              <Zap className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-lg text-slate-800">Sub-second Operations</h3>
            <p className="text-xs text-slate-500 leading-relaxed font-medium">
              Using compiled, native command-line tools like FFmpeg, Ghostscript, and LibreOffice ensures maximum speeds for your video, audio, and PDF compressions.
            </p>
          </div>

          <div className="glass-card p-6 bg-white border border-[#eaecef] rounded-3xl space-y-4">
            <div className="w-10 h-10 rounded-xl bg-purple-50 text-[#78397a] border border-purple-100 flex items-center justify-center">
              <Cpu className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-lg text-slate-800">Advanced Pipelines</h3>
            <p className="text-xs text-slate-500 leading-relaxed font-medium">
              Our backend database models cleanly link children conversions with parent uploads, offering clean workflows and batch conversion tracking.
            </p>
          </div>

        </div>
      </section>

      {/* Middle banner: stats */}
      <section className="border-t border-b border-[#eaecef] bg-white py-14 px-6 relative z-10">
        <div className="max-w-4xl mx-auto flex flex-col md:flex-row items-center justify-around gap-8 text-center">
          <div>
            <h4 className="text-3xl font-black text-[#78397a]">50+</h4>
            <p className="text-xs text-slate-450 uppercase font-bold tracking-wider mt-1">Total Digital Utilities</p>
          </div>
          <div className="h-8 w-px bg-[#eaecef] hidden md:block" />
          <div>
            <h4 className="text-3xl font-black text-[#78397a]">100%</h4>
            <p className="text-xs text-slate-450 uppercase font-bold tracking-wider mt-1">Local Sandbox Execution</p>
          </div>
          <div className="h-8 w-px bg-[#eaecef] hidden md:block" />
          <div>
            <h4 className="text-3xl font-black text-[#78397a]">1 Hr</h4>
            <p className="text-xs text-slate-450 uppercase font-bold tracking-wider mt-1">Automatic Asset purging</p>
          </div>
        </div>
      </section>

      {/* CTA section */}
      <section className="py-20 text-center max-w-3xl mx-auto px-6 z-10">
        <h2 className="text-2xl md:text-3xl font-bold mb-4 text-slate-900">Elevate Your Daily Workflows</h2>
        <p className="text-xs text-slate-500 max-w-lg mx-auto mb-8 font-medium">
          Create a free sandbox account now and start processing your files with total privacy and maximum hardware performance.
        </p>
        <Link
          href="/auth/register"
          className="inline-flex items-center gap-2 px-6 py-3 bg-[#78397a] hover:bg-[#68316a] text-white rounded-xl text-xs font-bold transition shadow-md hover:scale-102"
        >
          Create Account Now <ArrowRight className="w-4 h-4" />
        </Link>
      </section>

      {/* Footer */}
      <footer className="mt-auto border-t border-[#eaecef] py-12 px-6 bg-[#f4f5f8] relative z-10">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6 text-xs text-slate-500 font-semibold">
          <div>
            &copy; {new Date().getFullYear()} MarketBytes. All rights reserved.
          </div>
          <div className="flex gap-6">
            <Link href="/" className="hover:text-[#78397a] transition-colors">Home</Link>
            <Link href="/contact" className="hover:text-[#78397a] transition-colors">Contact</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
