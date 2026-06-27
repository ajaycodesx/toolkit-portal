"use client";

import React, { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";
import { 
  AreaChart, 
  Area, 
  LineChart,
  Line, 
  BarChart, 
  Bar, 
  PieChart, 
  Pie, 
  Cell, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from "recharts";
import { 
  Calendar as CalendarIcon, 
  SlidersHorizontal, 
  TrendingUp, 
  Music,
  FileText,
  Image as ImageIcon,
  Video,
  QrCode,
  File,
  Download,
  Trash2,
  Loader2,
  HardDrive,
  Database,
  Cpu,
  RefreshCw
} from "lucide-react";

export default function ToolkitDashboard() {
  const [isMounted, setIsMounted] = useState(false);
  const [activeDonutTab, setActiveDonutTab] = useState("count");
  
  useEffect(() => {
    setIsMounted(true);
  }, []);

  const { data: stats, isLoading: statsLoading, refetch: refetchStats } = useQuery({
    queryKey: ["storage-stats"],
    queryFn: async () => {
      const res = await api.get("/assets/stats");
      return res.data;
    },
    refetchInterval: 30000,
  });

  const { data: assets, isLoading: assetsLoading, refetch: refetchAssets } = useQuery({
    queryKey: ["recent-assets"],
    queryFn: async () => {
      const res = await api.get("/assets", { params: { limit: 10 } });
      return res.data;
    },
    refetchInterval: 15000,
  });

  const { data: jobs, isLoading: jobsLoading, refetch: refetchJobs } = useQuery({
    queryKey: ["recent-jobs"],
    queryFn: async () => {
      const res = await api.get("/jobs", { params: { limit: 50 } });
      return res.data;
    },
    refetchInterval: 5000,
  });

  const formatBytes = (bytes, decimals = 2) => {
    if (!bytes) return "0 Bytes";
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ["Bytes", "KB", "MB", "GB", "TB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + " " + sizes[i];
  };

  const formatDate = (dateString) => {
    if (!dateString) return "";
    return new Date(dateString).toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  const timeAgo = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    return date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
  };

  const handleDeleteAsset = async (uuid) => {
    if (!window.confirm("Are you sure you want to permanently delete this file and all its conversion records?")) return;

    try {
      await api.delete(`/assets/${uuid}`);
      refetchStats();
      refetchAssets();
      refetchJobs();
    } catch (err) {
      alert(err.response?.data?.detail || "Failed to delete file");
    }
  };

  const handleDownload = async (uuid, filename) => {
    try {
      const res = await api.get(`/assets/${uuid}/download`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      console.error("Failed to download file:", err);
      alert("Error downloading physical file. It might have been cleared.");
    }
  };

  const getFileIcon = (cat) => {
    const cleanCat = cat?.toLowerCase();
    if (cleanCat === "pdf") return <FileText className="w-5 h-5 text-[#FF3E6C]" />;
    if (cleanCat === "images" || cleanCat === "image") return <ImageIcon className="w-5 h-5 text-[#00A389]" />;
    if (cleanCat === "videos" || cleanCat === "video") return <Video className="w-5 h-5 text-blue-500" />;
    if (cleanCat === "audio") return <Music className="w-5 h-5 text-amber-500" />;
    if (cleanCat === "qr") return <QrCode className="w-5 h-5 text-purple-500" />;
    return <File className="w-5 h-5 text-gray-400" />;
  };

  const getCategoryLabel = (cat) => {
    const cleanCat = cat?.toLowerCase();
    if (cleanCat === "pdf") return "PDF Document";
    if (cleanCat === "images" || cleanCat === "image") return "Image Asset";
    if (cleanCat === "videos" || cleanCat === "video") return "Video Clip";
    if (cleanCat === "audio") return "Audio Track";
    if (cleanCat === "qr") return "QR Code";
    return "Other / Temp";
  };

  const getToolLabel = (category, type) => {
    const cat = category?.toLowerCase();
    const t = type?.toLowerCase();
    let prefix = "";
    if (cat === "pdf") prefix = "PDF";
    else if (cat === "image") prefix = "Image";
    else if (cat === "video") prefix = "Video";
    else if (cat === "audio") prefix = "Audio";
    else if (cat === "qr") prefix = "QR";

    let toolName = type;
    if (t === "pdf_to_images") toolName = "to Image Converter";
    else if (t === "images_to_pdf") toolName = "to PDF Compiler";
    else if (t === "compress") toolName = "Compression Engine";
    else if (t === "convert") toolName = "Format Transcoder";
    else if (t === "watermark") toolName = "Watermark Stamping";
    else if (t === "extract_audio") toolName = "Audio Stream Stripper";
    else if (t === "generate") toolName = "Custom Generator";
    
    return prefix ? `${prefix} ${toolName}` : toolName;
  };

  const getRevenueChartData = () => {
    const days = [];
    const now = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(now.getDate() - i);
      const dateStr = d.toLocaleDateString(undefined, { weekday: 'short' });
      const dateKey = d.toDateString();
      days.push({ month: dateStr, dateKey, sales: 0, revenue: 0 });
    }
    
    if (assets) {
      assets.forEach(asset => {
        const assetDate = new Date(asset.created_at).toDateString();
        const found = days.find(d => d.dateKey === assetDate);
        if (found) found.sales += 1;
      });
    }
    
    if (jobs) {
      jobs.forEach(job => {
        const jobDate = new Date(job.created_at).toDateString();
        const found = days.find(d => d.dateKey === jobDate);
        if (found) found.revenue += 1;
      });
    }

    const totalSales = days.reduce((acc, curr) => acc + curr.sales, 0);
    const totalRevenue = days.reduce((acc, curr) => acc + curr.revenue, 0);

    if (totalSales === 0 && totalRevenue === 0) {
      return [
        { month: "Mon", sales: 2, revenue: 3 },
        { month: "Tue", sales: 4, revenue: 5 },
        { month: "Wed", sales: 3, revenue: 2 },
        { month: "Thu", sales: 6, revenue: 7 },
        { month: "Fri", sales: 5, revenue: 4 },
        { month: "Sat", sales: 8, revenue: 9 },
        { month: "Sun", sales: 6, revenue: 8 }
      ];
    }
    return days;
  };

  const getAssetsSparkline = () => {
    const data = getRevenueChartData();
    return data.map(d => ({ y: d.sales + 1 }));
  };

  const getStorageSparkline = () => {
    const data = getRevenueChartData();
    let sum = 1;
    return data.map(d => {
      sum += d.sales * 10;
      return { y: sum };
    });
  };

  const getJobsSparkline = () => {
    const data = getRevenueChartData();
    return data.map(d => ({ y: d.revenue + 1 }));
  };

  const getDonutData = () => {
    if (!stats || !stats.by_category) {
      return [
        { name: "PDF Documents", value: 1, color: "#FF3E6C" },
        { name: "Images", value: 1, color: "#00A389" },
        { name: "Videos", value: 1, color: "#3B82F6" },
      ];
    }
    
    const categories = ["pdf", "images", "videos", "audio", "qr", "temp"];
    const colors = {
      pdf: "#FF3E6C",
      images: "#00A389",
      videos: "#3B82F6",
      audio: "#EAB308",
      qr: "#8B5CF6",
      temp: "#9CA3AF",
    };
    
    const displayNames = {
      pdf: "PDF Documents",
      images: "Images",
      videos: "Videos",
      audio: "Audio Tracks",
      qr: "QR Codes",
      temp: "Other Temp Files",
    };

    const data = categories
      .map(cat => {
        const catData = stats.by_category[cat] || { count: 0, size: 0 };
        const val = activeDonutTab === "size" ? catData.size : catData.count;
        return {
          name: displayNames[cat] || cat.toUpperCase(),
          value: val,
          color: colors[cat] || "#6B7280"
        };
      })
      .filter(item => item.value > 0);

    if (data.length === 0) {
      return [
        { name: "PDF Documents", value: 1, color: "#FF3E6C" },
        { name: "Images", value: 1, color: "#00A389" },
        { name: "Videos", value: 1, color: "#3B82F6" },
      ];
    }
    return data;
  };

  const getDonutTotal = () => {
    const data = getDonutData();
    const sum = data.reduce((acc, curr) => acc + curr.value, 0);
    if (activeDonutTab === "size") {
      return formatBytes(sum);
    }
    return sum.toLocaleString();
  };

  const totalJobsCount = jobs?.length || 0;
  const completedJobsCount = jobs?.filter(j => j.status === "Completed").length || 0;
  const activeJobsCount = jobs?.filter(j => ["Pending", "Processing"].includes(j.status)).length || 0;
  const completionRate = totalJobsCount > 0 ? Math.round((completedJobsCount / totalJobsCount) * 100) : 100;

  const maxUploadBytes = 524288000;
  const percentUsed = Math.min(100, ((stats?.total_size || 0) / maxUploadBytes) * 100);

  return (
    <div className="space-y-6 w-full pb-10">
      
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl md:text-3xl font-extrabold text-[#222222]">Dashboard</h2>
          <p className="text-[13px] text-gray-400 font-semibold mt-0.5">Manage digital assets, media conversions, and storage channels</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-2 bg-white border border-[#eaecef] rounded-xl text-[12px] font-bold text-gray-700 shadow-2xs">
            <CalendarIcon className="w-4.5 h-4.5 text-[#00A389]" />
            <div className="text-left leading-none">
              <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Today's Date</span>
              <span className="text-[12px] font-bold text-gray-700 mt-0.5 block">
                {new Date().toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        
        <div className="bg-white border border-slate-100 rounded-3xl p-5 shadow-[0_8px_30px_rgb(0,0,0,0.015)] flex flex-col justify-between h-38 relative overflow-hidden transition-all duration-300 hover:translate-y-[-4px] hover:shadow-[0_12px_40px_rgba(0,163,137,0.04)] hover:border-[#00A389]/20 group">
          <div className="flex items-center justify-between z-10 w-full">
            <span className="text-[12px] font-bold text-gray-400 uppercase tracking-wider">Total Assets</span>
            <div className="w-8 h-8 rounded-lg bg-[#00A389]/10 text-[#00A389] flex items-center justify-center transition-transform duration-300 group-hover:scale-110">
              <Database className="w-4 h-4" />
            </div>
          </div>
          
          <div className="z-10 mt-1 flex items-baseline gap-1.5">
            <span className="text-[34px] font-black text-[#222222] tracking-tight leading-none">
              {statsLoading ? "..." : (stats?.file_count || 0)}
            </span>
            <span className="text-[#00A389] text-[12px] font-bold flex items-center gap-0.5">▲ <span className="text-[10px] text-gray-400 font-bold uppercase">Live</span></span>
          </div>
          
          <div className="z-10 text-[11px] font-bold text-gray-400">
            Files stored in workspace
          </div>
          
          <div className="absolute bottom-0 left-0 right-0 h-14 w-full">
            {isMounted && (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={getAssetsSparkline()} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="greenWavy" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#00A389" stopOpacity={0.15}/>
                      <stop offset="95%" stopColor="#00A389" stopOpacity={0.01}/>
                    </linearGradient>
                  </defs>
                  <Area type="monotone" dataKey="y" stroke="#00A389" strokeWidth={2.5} fillOpacity={1} fill="url(#greenWavy)" />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="bg-white border border-slate-100 rounded-3xl p-5 shadow-[0_8px_30px_rgb(0,0,0,0.015)] flex flex-col justify-between h-38 relative overflow-hidden transition-all duration-300 hover:translate-y-[-4px] hover:shadow-[0_12px_40px_rgba(255,62,108,0.04)] hover:border-[#FF3E6C]/20 group">
          <div className="flex items-center justify-between z-10 w-full">
            <span className="text-[12px] font-bold text-gray-400 uppercase tracking-wider">Storage Used</span>
            <div className="w-8 h-8 rounded-lg bg-[#FF3E6C]/10 text-[#FF3E6C] flex items-center justify-center transition-transform duration-300 group-hover:scale-110">
              <HardDrive className="w-4 h-4" />
            </div>
          </div>
          
          <div className="z-10 mt-1 flex items-baseline gap-1.5">
            <span className="text-[28px] font-black text-[#222222] tracking-tight leading-none">
              {statsLoading ? "..." : formatBytes(stats?.total_size || 0, 1)}
            </span>
          </div>
          
          <div className="z-10 text-[11px] font-bold text-gray-400">
            {percentUsed.toFixed(1)}% of 500 MB capacity
          </div>
          
          <div className="absolute bottom-0 left-0 right-0 h-14 w-full">
            {isMounted && (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={getStorageSparkline()} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="pinkWavy" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#FF3E6C" stopOpacity={0.15}/>
                      <stop offset="95%" stopColor="#FF3E6C" stopOpacity={0.01}/>
                    </linearGradient>
                  </defs>
                  <Area type="monotone" dataKey="y" stroke="#FF3E6C" strokeWidth={2.5} fillOpacity={1} fill="url(#pinkWavy)" />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="bg-white border border-slate-100 rounded-3xl p-5 shadow-[0_8px_30px_rgb(0,0,0,0.015)] flex flex-col justify-between h-38 relative overflow-hidden transition-all duration-300 hover:translate-y-[-4px] hover:shadow-[0_12px_40px_rgba(255,62,108,0.04)] hover:border-[#FF3E6C]/20 group">
          <div className="flex items-center justify-between z-10 w-full">
            <span className="text-[12px] font-bold text-gray-400 uppercase tracking-wider">Conversions</span>
            <div className="w-8 h-8 rounded-lg bg-[#FF3E6C]/10 text-[#FF3E6C] flex items-center justify-center transition-transform duration-300 group-hover:scale-110">
              <Cpu className="w-4 h-4" />
            </div>
          </div>
          
          <div className="z-10 mt-1 flex items-baseline gap-1.5">
            <span className="text-[34px] font-black text-[#222222] tracking-tight leading-none">
              {jobsLoading ? "..." : completedJobsCount}
            </span>
            <span className="text-[#00A389] text-[12px] font-bold">▲ Live</span>
          </div>
          
          <div className="z-10 text-[11px] font-bold text-gray-400">
            Succeeded conversion jobs
          </div>
          
          <div className="absolute bottom-1 left-2 right-2 h-12">
            {isMounted && (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={getJobsSparkline()} barSize={6}>
                  <Bar dataKey="y" fill="#FF3E6C" radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="bg-white border border-slate-100 rounded-3xl p-5 shadow-[0_8px_30px_rgb(0,0,0,0.015)] flex items-center justify-between h-38 relative overflow-hidden transition-all duration-300 hover:translate-y-[-4px] hover:shadow-[0_12px_40px_rgba(0,163,137,0.04)] hover:border-[#00A389]/20 group">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-[12px] font-bold text-gray-400 uppercase tracking-wider">Active Queue</span>
              <div className="w-6 h-6 rounded-md bg-[#00A389]/10 text-[#00A389] flex items-center justify-center animate-spin-slow">
                <RefreshCw className="w-3.5 h-3.5" />
              </div>
            </div>
            <h3 className="text-[34px] font-black text-[#222222] tracking-tight leading-none">
              {jobsLoading ? "..." : activeJobsCount}
            </h3>
            <span className="text-[11px] text-[#00A389] font-bold flex items-center gap-1 mt-1">
              {completionRate}% success rate
            </span>
          </div>

          <div className="relative w-18 h-18 shrink-0 flex items-center justify-center">
            <svg className="w-full h-full transform -rotate-90">
              <circle cx="36" cy="36" r="28" stroke="#eaecef" strokeWidth="5" fill="transparent" />
              <circle cx="36" cy="36" r="28" stroke="#00A389" strokeWidth="5" fill="transparent" 
                strokeDasharray={175.9}
                strokeDashoffset={175.9 * (1 - completionRate / 100)}
                strokeLinecap="round"
                className="transition-all duration-500"
              />
            </svg>
            <span className="absolute text-[13px] font-black text-[#222222]">{completionRate}%</span>
          </div>
        </div>

      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        <div className="lg:col-span-5 bg-white border border-slate-100 rounded-[24px] p-6 flex flex-col justify-between shadow-2xs">
          <div>
            <div className="flex items-center justify-between gap-4 mb-4">
              <h3 className="text-[14px] font-extrabold text-[#222222] uppercase tracking-wider">Asset Allocation</h3>
              
              <div className="flex items-center gap-1 bg-gray-50 border border-[#eaecef] p-0.5 rounded-lg text-[11px] font-bold text-gray-500 uppercase tracking-wide">
                <button 
                  onClick={() => setActiveDonutTab("count")}
                  className={`px-3 py-1 rounded-md transition ${activeDonutTab === "count" ? "bg-[#00A389]/10 text-[#00A389]" : "hover:text-gray-900"}`}
                >
                  File Count
                </button>
                <button 
                  onClick={() => setActiveDonutTab("size")}
                  className={`px-3 py-1 rounded-md transition ${activeDonutTab === "size" ? "bg-[#00A389]/10 text-[#00A389]" : "hover:text-gray-900"}`}
                >
                  Storage Size
                </button>
              </div>
            </div>

            <div className="flex items-center justify-center h-48 relative">
              {isMounted && (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={getDonutData()}
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={75}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {getDonutData().map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              )}
              <div className="absolute text-center flex flex-col items-center max-w-[120px] truncate">
                <span className="text-xl xl:text-2xl font-black text-[#222222] leading-none">{getDonutTotal()}</span>
                <span className="text-[11px] text-gray-400 uppercase font-black tracking-wider mt-1 block">Total Stored</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 pt-4 border-t border-gray-100 text-center">
            {getDonutData().map((item, idx) => (
              <div key={idx} className="flex flex-col items-center">
                <div className="flex items-center gap-1.5 mb-1 justify-center">
                  <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                  <span className="text-[12px] text-gray-400 font-extrabold truncate max-w-[80px]">{item.name}</span>
                </div>
                <span className="text-[14px] font-black text-[#222222]">
                  {activeDonutTab === "size" ? formatBytes(item.value, 0) : item.value.toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-7 bg-[#00A389] text-white rounded-[24px] p-6 flex flex-col justify-between relative overflow-hidden group shadow-xs">
          <div className="absolute right-0 top-0 -mt-16 -mr-16 w-64 h-64 bg-white/10 rounded-full blur-2xl pointer-events-none" />
          <div className="absolute left-1/3 bottom-0 -mb-20 w-48 h-48 bg-white/5 rounded-full blur-2xl pointer-events-none" />
          
          <div className="flex items-center justify-between mb-4 z-10">
            <div>
              <span className="text-xs font-bold text-emerald-100 uppercase tracking-widest block">Active Media Engine</span>
              <h3 className="text-[38px] font-black leading-none mt-1.5">
                {statsLoading ? "..." : formatBytes(stats?.total_size || 0, 1)}
                <span className="text-xs text-emerald-100 font-normal ml-1">in library</span>
              </h3>
            </div>
            
            <div className="flex items-center gap-1 text-[11px] font-bold text-white bg-emerald-700/30 border border-emerald-500/20 px-2.5 py-1 rounded-full">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>SaaS Sandbox Mode</span>
            </div>
          </div>

          <p className="text-[14px] text-emerald-100 leading-relaxed max-w-lg mb-6 z-10">
            Use the PDF, Image, Video, and Audio tools to run automated format conversions, compress size, or generate codes directly on our isolated local engine.
          </p>

          <div className="flex justify-end w-full z-10">
            <div className="w-28 h-12 shrink-0">
              {isMounted && (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={[{y: 10}, {y: 20}, {y: 15}, {y: 30}, {y: 28}, {y: 45}]}>
                    <Line type="monotone" dataKey="y" stroke="#ffffff" strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        </div>

      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        <div className="lg:col-span-12 bg-white border border-slate-100 rounded-[24px] p-6 flex flex-col justify-between shadow-[0_8px_30px_rgb(0,0,0,0.015)] transition-all duration-300 hover:shadow-[0_12px_40px_rgba(0,0,0,0.025)]">
          <div>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-[12px] font-bold text-gray-400 uppercase tracking-wider">Recent Workspace Assets</h3>
                <p className="text-[12px] text-gray-400 font-semibold mt-0.5">Physical files saved in your secure sandbox repository</p>
              </div>
              <button onClick={() => refetchAssets()} className="p-1 hover:bg-gray-50 rounded-lg text-gray-400 transition" title="Refresh Assets">
                <SlidersHorizontal className="w-4.5 h-4.5" />
              </button>
            </div>

            <div className="space-y-4">
              {assetsLoading ? (
                <div className="py-10 text-center flex flex-col items-center justify-center gap-3 text-gray-400">
                  <Loader2 className="w-8 h-8 animate-spin text-[#00A389]" />
                  <span className="text-[13px] font-semibold">Loading files library...</span>
                </div>
              ) : !assets || assets.length === 0 ? (
                <div className="py-12 border border-dashed border-[#eaecef] rounded-2xl text-center text-gray-400 flex flex-col items-center justify-center">
                  <File className="w-10 h-10 text-gray-300 mb-2.5" />
                  <p className="text-[14px] font-bold text-gray-700">No assets uploaded yet</p>
                  <p className="text-[12px] text-gray-400 max-w-xs mt-1">Select "Upload New File" or run tools to auto-generate asset records.</p>
                </div>
              ) : (
                assets.slice(0, 5).map((asset) => (
                  <div key={asset.uuid} className="flex flex-col sm:flex-row items-start sm:items-center gap-4 p-4 border border-gray-100 rounded-2xl group hover:border-[#00A389]/20 hover:shadow-[0_4px_20px_rgba(0,163,137,0.03)] hover:translate-x-1 transition duration-300">
                    <div className="w-12 h-12 rounded-xl bg-gray-50 border border-gray-100 flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-105">
                      {getFileIcon(asset.category)}
                    </div>
                    
                    <div className="flex-1 space-y-1 min-w-0">
                      <h4 className="text-[15px] font-bold text-[#222222] truncate leading-snug group-hover:text-[#00A389] transition duration-200">
                        {asset.original_name}
                      </h4>
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] font-bold text-gray-400">
                        <span className="font-extrabold text-[#00A389] bg-[#e6f6f3] px-2.5 py-0.5 rounded-full uppercase tracking-wider text-[10px]">
                          {getCategoryLabel(asset.category)}
                        </span>
                        <span className="flex items-center gap-1.5 text-gray-500">
                          <HardDrive className="w-3.5 h-3.5 text-gray-400" /> {formatBytes(asset.file_size)}
                        </span>
                        <span className="font-bold text-gray-400/80">
                          Uploaded {timeAgo(asset.created_at)}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 w-full sm:w-auto justify-end pt-2 sm:pt-0">
                      <button 
                        onClick={() => handleDownload(asset.uuid, asset.original_name)}
                        className="p-2 bg-gray-50 border border-slate-200 hover:bg-gray-100 hover:text-gray-900 rounded-lg text-gray-500 hover:scale-105 transition"
                        title="Download Asset"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => handleDeleteAsset(asset.uuid)}
                        className="p-2 bg-rose-50/50 border border-rose-100 hover:bg-rose-100 text-rose-600 rounded-lg hover:scale-105 transition"
                        title="Delete File"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {assets && assets.length > 5 && (
            <div className="mt-6 text-center">
              <span className="text-[13px] font-semibold text-gray-400">
                Displaying 5 of {assets.length} uploaded assets
              </span>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        <div className="lg:col-span-12 bg-white border border-slate-100 rounded-[24px] p-6 flex flex-col justify-between h-[380px] shadow-[0_8px_30px_rgb(0,0,0,0.015)] transition-all duration-300 hover:shadow-[0_12px_40px_rgba(0,0,0,0.025)]">
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
              <div>
                <h3 className="text-[12px] font-bold text-gray-400 uppercase tracking-wider">Workspace Activity</h3>
                <p className="text-[11px] text-gray-400 font-semibold mt-0.5">Asset additions and background processing workload metrics</p>
              </div>
            </div>

            <div className="h-60 w-full">
              {isMounted && (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={getRevenueChartData()} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#00A389" stopOpacity={0.15}/>
                        <stop offset="95%" stopColor="#00A389" stopOpacity={0.01}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eaecef" />
                    <XAxis dataKey="month" stroke="#9ca3af" fontSize={11} tickLine={false} axisLine={false} />
                    <YAxis stroke="#9ca3af" fontSize={11} tickLine={false} axisLine={false} />
                    <Tooltip 
                      contentStyle={{ background: "#ffffff", borderRadius: "12px", border: "1px solid #eaecef", fontSize: "11px", color: "#222222" }}
                    />
                    <Area type="monotone" dataKey="sales" stroke="#00A389" strokeWidth={3} fillOpacity={1} fill="url(#colorSales)" name="Uploaded Files" />
                    <Area type="monotone" dataKey="revenue" stroke="#FF3E6C" strokeWidth={2.5} fillOpacity={0} name="Executed Conversions" />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        </div>

      </div>

      <footer className="pt-6 border-t border-slate-100 text-center text-[12px] text-gray-400 font-semibold">
        MarketBytes TOOLKIT &bull; High Performance Media Pipeline Engine &copy; 2026
      </footer>

    </div>
  );
}
