"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import useAuthStore from "@/store/useAuthStore";
import { 
  LayoutDashboard, 
  FileText, 
  Image as ImageIcon, 
  Video, 
  Music, 
  QrCode, 
  User as UserIcon, 
  ShieldAlert, 
  LogOut,
  Loader2,
  Menu,
  X,
  Search,
  Bell,
  MessageSquare,
  ChevronRight,
  Settings
} from "lucide-react";

export default function DashboardLayout({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const user = useAuthStore((state) => state.user);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isLoading = useAuthStore((state) => state.isLoading);
  const logout = useAuthStore((state) => state.logout);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push("/auth/login");
    }
  }, [isLoading, isAuthenticated, router]);

  const handleLogout = () => {
    logout();
    router.push("/auth/login");
  };

  if (isLoading || !user) {
    return (
      <div className="min-h-screen bg-[#f4f6f9] flex flex-col items-center justify-center text-[#00A389] gap-4">
        <Loader2 className="w-8 h-8 animate-spin" />
        <span className="text-xs font-bold uppercase tracking-wider">Initializing Workload Session...</span>
      </div>
    );
  }

  const renderNavItems = () => {
    const navItems = [
      { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
      { name: "PDF Tools", href: "/pdf", icon: FileText },
      { name: "Image Tools", href: "/image", icon: ImageIcon },
      { name: "Video Tools", href: "/video", icon: Video },
      { name: "Audio Tools", href: "/audio", icon: Music },
      { name: "QR Tools", href: "/qr", icon: QrCode },
      { name: "Profile", href: "/profile", icon: UserIcon },
    ];

    return (
      <div className="space-y-1.5">
        {navItems.map((item, idx) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          return (
            <Link
              key={idx}
              href={item.href}
              className={`flex items-center justify-between px-4 py-3 rounded-xl text-[13px] font-bold transition-all duration-300 group relative ${
                isActive 
                  ? "text-[#00A389] bg-gradient-to-r from-[#00A389]/15 to-[#00A389]/2 border border-[#00A389]/20 shadow-[0_0_12px_rgba(0,163,137,0.12)]" 
                  : "text-slate-700 hover:text-[#00A389] hover:bg-slate-50 hover:translate-x-1"
              }`}
            >
              {isActive && <div className="absolute left-0 top-3.5 bottom-3.5 w-1 bg-[#00A389] rounded-r-full shadow-[0_0_8px_#00A389]" />}
              <div className="flex items-center gap-3">
                <Icon className={`w-5 h-5 transition-transform duration-300 group-hover:scale-110 ${isActive ? "text-[#00A389]" : "text-slate-400 group-hover:text-[#00A389]"}`} />
                <span>{item.name}</span>
              </div>
              <ChevronRight className={`w-4 h-4 transition duration-200 ${isActive ? "text-[#00A389] translate-x-0" : "text-slate-350 opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5"}`} />
            </Link>
          );
        })}

        {user.role === "admin" && (
          <div className="pt-2.5 mt-2.5 border-t border-slate-100">
            <Link
              href="/admin"
              className={`flex items-center justify-between px-4 py-3 rounded-xl text-[13px] font-bold transition-all duration-300 group ${
                pathname.startsWith("/admin")
                  ? "text-rose-600 bg-rose-50 border border-rose-100"
                  : "text-slate-700 hover:bg-rose-50/40 hover:text-rose-600 hover:translate-x-1"
              }`}
            >
              <div className="flex items-center gap-3">
                <ShieldAlert className={`w-5 h-5 transition-transform duration-300 group-hover:scale-110 ${pathname.startsWith("/admin") ? "text-rose-500" : "text-slate-400 group-hover:text-rose-500"}`} />
                <span>Admin Portal</span>
              </div>
              <ChevronRight className={`w-4 h-4 transition duration-200 ${pathname.startsWith("/admin") ? "text-rose-500 translate-x-0" : "text-slate-300 opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5"}`} />
            </Link>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#f4f6f9] text-[#09090b] flex font-sans antialiased">
      
      <aside className="hidden lg:flex w-64 border-r border-slate-100 bg-white/95 backdrop-blur-md flex-col fixed h-screen z-40 shadow-[4px_0_24px_-10px_rgba(0,163,137,0.03)]">
        
        <div className="h-16 flex items-center gap-3 px-6 bg-white border-b border-slate-100/80 select-none">
          <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-gradient-to-tr from-[#00A389] to-[#00d0b0] text-white font-black text-lg shadow-md shadow-[#00A389]/20 transition-transform duration-300 hover:scale-105">
            T
          </div>
          <span className="font-black text-[20px] tracking-widest bg-gradient-to-r from-[#00A389] to-[#05d6b4] bg-clip-text text-transparent uppercase">TOOLKIT</span>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto custom-scrollbar bg-transparent">
          {renderNavItems()}
        </nav>

        <div className="p-4 border-t border-slate-100/80 flex items-center justify-between bg-white">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#00A389]/10 to-[#00d0b0]/15 border border-[#00A389]/10 flex items-center justify-center text-[#00A389] font-bold text-xs uppercase shrink-0 shadow-sm relative overflow-hidden">
              <span>{user.full_name?.charAt(0) || user.email.charAt(0)}</span>
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-xs font-bold text-zinc-950 truncate leading-tight">{user.full_name || "James P. Sullivan"}</span>
              <span className="text-[10px] text-slate-500 truncate leading-none mt-1">{user.email}</span>
            </div>
          </div>
          <button 
            onClick={handleLogout}
            className="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition duration-200"
            title="Log Out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </aside>

      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-black/40 backdrop-blur-xs transition-opacity" onClick={() => setMobileMenuOpen(false)} />
          <aside className="w-64 border-r border-gray-100 bg-white flex flex-col relative z-50 animate-in slide-in-from-left duration-300 shadow-xl">
            <div className="h-16 flex items-center justify-between px-6 border-b border-gray-100 text-[#222222]">
              <div className="flex items-center gap-3">
                <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-gradient-to-tr from-[#00A389] to-[#00d0b0] text-white font-black text-lg shadow-md shadow-[#00A389]/20">
                  T
                </div>
                <span className="font-black text-[20px] tracking-widest bg-gradient-to-r from-[#00A389] to-[#05d6b4] bg-clip-text text-transparent uppercase">TOOLKIT</span>
              </div>
              <button onClick={() => setMobileMenuOpen(false)} className="p-1.5 text-gray-400 hover:text-[#222222] hover:bg-gray-50 rounded-lg transition"><X className="w-5 h-5" /></button>
            </div>
            
            <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto custom-scrollbar">
              {renderNavItems()}
            </nav>

            <div className="p-4 border-t border-gray-100 flex items-center justify-between bg-white">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#00A389]/10 to-[#00d0b0]/15 border border-[#00A389]/10 flex items-center justify-center text-[#00A389] font-bold text-xs uppercase shrink-0 shadow-sm relative overflow-hidden">
                  <span>{user.full_name?.charAt(0) || user.email.charAt(0)}</span>
                </div>
                <div className="flex flex-col min-w-0 text-left">
                  <span className="text-xs font-bold text-[#222222] truncate leading-tight">{user.full_name || "James P. Sullivan"}</span>
                  <span className="text-[10px] text-gray-400 truncate mt-1">{user.email}</span>
                </div>
              </div>
              <button onClick={handleLogout} className="p-2 text-gray-400 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition duration-200"><LogOut className="w-4 h-4" /></button>
            </div>
          </aside>
        </div>
      )}

      <div className="flex-1 lg:pl-64 flex flex-col min-h-screen relative">
        
        <header className="h-16 border-b border-slate-100/80 px-4 lg:px-6 flex items-center justify-between bg-white/80 backdrop-blur-md sticky top-0 z-30 transition-all duration-300 shadow-[0_4px_20px_-4px_rgba(0,163,137,0.03)]">
          <div className="flex items-center gap-4 flex-1">
            <button 
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 text-slate-400 hover:text-[#00A389] hover:bg-[#00A389]/10 rounded-xl transition-all duration-200"
            >
              <Menu className="w-5 h-5" />
            </button>
            
            <div className="hidden md:flex items-center relative w-64 group">
              <input
                type="text"
                placeholder="Search here..."
                className="w-full pl-9 pr-4 py-1.5 bg-slate-50 border border-slate-100 hover:border-slate-200 rounded-xl text-xs text-zinc-950 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-[#00A389]/60 focus:ring-4 focus:ring-[#00A389]/10 transition-all duration-200"
              />
              <Search className="absolute left-3.5 top-2.5 w-3.5 h-3.5 text-slate-400 group-focus-within:text-[#00A389] transition-colors duration-200" />
            </div>
          </div>

          <div className="flex items-center gap-5">
            <div className="flex items-center gap-2">
              <button className="relative p-2 text-gray-400 hover:text-[#00A389] hover:bg-[#e6f6f3] rounded-xl transition-all duration-200 hover:scale-105">
                <Bell className="w-4.5 h-4.5" />
                <span className="absolute top-1 right-1 w-3.5 h-3.5 bg-[#FF3E6C] text-white text-[8px] font-bold rounded-full flex items-center justify-center ring-2 ring-white">3</span>
              </button>

              <button className="relative p-2 text-gray-400 hover:text-[#00A389] hover:bg-[#e6f6f3] rounded-xl transition-all duration-200 hover:scale-105">
                <MessageSquare className="w-4.5 h-4.5" />
                <span className="absolute top-1 right-1 w-3.5 h-3.5 bg-[#FF3E6C] text-white text-[8px] font-bold rounded-full flex items-center justify-center">4</span>
              </button>
            </div>

            <div className="relative">
              <div 
                onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                className="flex items-center gap-3 pl-4 border-l border-slate-100 cursor-pointer select-none group"
              >
                <div className="hidden sm:flex flex-col text-right">
                  <span className="text-xs font-bold text-zinc-950 group-hover:text-[#00A389] transition-colors duration-150 leading-tight">{user.full_name || "James P. Sullivan"}</span>
                  <span className="text-[9px] text-slate-500 font-semibold mt-0.5 uppercase tracking-wider">{user.role || "Super Admin"}</span>
                </div>
                <div className="w-8.5 h-8.5 rounded-xl bg-gradient-to-tr from-[#00A389] to-[#00d0b0] border border-[#00A389]/10 flex items-center justify-center text-xs text-white font-extrabold shrink-0 shadow-sm shadow-[#00A389]/10 group-hover:scale-105 transition-transform duration-200">
                  <span className="uppercase">{user.full_name?.charAt(0) || user.email.charAt(0) || "U"}</span>
                </div>
              </div>
 
              {profileDropdownOpen && (
                <>
                  <div className="fixed inset-0 z-40 cursor-default" onClick={() => setProfileDropdownOpen(false)} />
                  
                  <div className="absolute right-0 mt-2.5 w-60 bg-white border border-slate-100 rounded-2xl shadow-xl shadow-slate-200/50 z-50 py-2 origin-top-right transition-all duration-200 animate-in fade-in-50 slide-in-from-top-2">
                    <div className="px-4 py-2.5 border-b border-slate-100 flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#00A389]/10 to-[#00d0b0]/20 flex items-center justify-center text-sm text-[#00A389] font-extrabold shrink-0">
                        <span className="uppercase">{user.full_name?.charAt(0) || user.email.charAt(0)}</span>
                      </div>
                      <div className="flex flex-col min-w-0">
                        <span className="text-xs font-bold text-zinc-950 truncate">{user.full_name || "James P. Sullivan"}</span>
                        <span className="text-[10px] text-slate-500 truncate mt-0.5">{user.email}</span>
                      </div>
                    </div>

                    <div className="px-1.5 py-1.5 space-y-0.5">
                      <Link 
                        href="/profile"
                        onClick={() => setProfileDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 text-xs font-bold text-zinc-700 rounded-xl hover:bg-slate-50 hover:text-zinc-950 transition-colors duration-150"
                      >
                        <UserIcon className="w-4 h-4 text-slate-400" />
                        <span>My Profile</span>
                      </Link>
                      
                      <Link 
                        href="/profile?tab=settings"
                        onClick={() => setProfileDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 text-xs font-bold text-zinc-700 rounded-xl hover:bg-slate-50 hover:text-zinc-950 transition-colors duration-150"
                      >
                        <Settings className="w-4 h-4 text-slate-400" />
                        <span>Account Settings</span>
                      </Link>
                    </div>
 
                    <div className="border-t border-slate-100 my-1" />

                    <div className="px-1.5">
                      <button 
                        onClick={() => {
                          setProfileDropdownOpen(false);
                          handleLogout();
                        }}
                        className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-bold text-rose-600 rounded-xl hover:bg-rose-50 hover:text-rose-700 transition-colors duration-150"
                      >
                        <LogOut className="w-4 h-4 text-rose-500" />
                        <span>Log Out</span>
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>

          </div>
        </header>

        <main className="flex-1 p-4 lg:p-6 bg-transparent relative z-10">
          {children}
        </main>
      </div>
    </div>
  );
}
