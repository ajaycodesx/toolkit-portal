"use client";

import React, { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";
import { 
  X, 
  Search, 
  FileText, 
  Image as ImageIcon, 
  Video, 
  Music, 
  File, 
  Check, 
  HardDrive,
  Calendar
} from "lucide-react";

export default function FilePickerModal({ 
  isOpen, 
  onClose, 
  onSelect, 
  category = "pdf", 
  multi = false,
  selectedUuids = []
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedItems, setSelectedItems] = useState(selectedUuids);

  // Sync selection with prop when modal opens
  useEffect(() => {
    if (isOpen) {
      setSelectedItems(selectedUuids);
    }
  }, [isOpen, selectedUuids]);

  // Fetch library assets
  const { data: assets, isLoading } = useQuery({
    queryKey: ["picker-assets", category],
    queryFn: async () => {
      // If we need custom files, we fetch based on category. 
      // If category is "all" or "temp", it's for files uploaded for quick conversions (e.g. word/excel/pptx)
      const url = category === "all" || category === "temp" ? "/assets" : `/assets?category=${category}`;
      const res = await api.get(url);
      return res.data;
    },
    enabled: isOpen
  });

  if (!isOpen) return null;

  // Filter assets based on search query
  const filteredAssets = assets?.filter(asset => 
    asset.original_name.toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];

  const handleToggleSelect = (uuid) => {
    if (multi) {
      if (selectedItems.includes(uuid)) {
        setSelectedItems(selectedItems.filter(id => id !== uuid));
      } else {
        setSelectedItems([...selectedItems, uuid]);
      }
    } else {
      const selected = assets.find(a => a.uuid === uuid);
      onSelect(selected);
      onClose();
    }
  };

  const handleConfirmMulti = () => {
    const selectedObjects = assets.filter(a => selectedItems.includes(a.uuid));
    onSelect(selectedObjects);
    onClose();
  };

  const formatBytes = (bytes, decimals = 1) => {
    if (!bytes) return "0 Bytes";
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + " " + sizes[i];
  };

  const formatDate = (dateString) => {
    if (!dateString) return "";
    return new Date(dateString).toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      year: "numeric"
    });
  };

  const getFileIconDetails = (cat, isSelected) => {
    switch (cat) {
      case "pdf": 
        return {
          icon: <FileText className="w-5 h-5 text-red-500" />,
          bgClass: isSelected ? "bg-red-500/10 border-red-500/20" : "bg-red-50 border-red-100/50"
        };
      case "images": 
        return {
          icon: <ImageIcon className="w-5 h-5 text-pink-500" />,
          bgClass: isSelected ? "bg-pink-500/10 border-pink-500/20" : "bg-pink-50 border-pink-100/50"
        };
      case "videos": 
        return {
          icon: <Video className="w-5 h-5 text-purple-500" />,
          bgClass: isSelected ? "bg-purple-500/10 border-purple-500/20" : "bg-purple-50 border-purple-100/50"
        };
      case "audio": 
        return {
          icon: <Music className="w-5 h-5 text-emerald-500" />,
          bgClass: isSelected ? "bg-emerald-500/10 border-emerald-500/20" : "bg-emerald-50 border-emerald-100/50"
        };
      default: 
        return {
          icon: <File className="w-5 h-5 text-zinc-900" />,
          bgClass: isSelected ? "bg-[#00A389]/10 border-[#00A389]/20" : "bg-zinc-50 border-zinc-100"
        };
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-md transition-opacity duration-300 animate-in fade-in"
        onClick={onClose}
      />
      
      {/* Modal Box */}
      <div className="relative w-full max-w-2xl h-[550px] flex flex-col rounded-[24px] border border-zinc-200/80 bg-white/95 backdrop-blur-xl shadow-[0_24px_60px_rgba(0,0,0,0.12)] overflow-hidden z-10 animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-zinc-200 bg-zinc-50">
          <div>
            <h3 className="font-extrabold text-[17px] text-zinc-950">Select File from Library</h3>
            <p className="text-xs text-zinc-950 font-bold mt-0.5">Select from your previously uploaded workspace files</p>
          </div>
          <button 
            onClick={onClose}
            className="p-2 text-zinc-500 hover:text-black hover:bg-zinc-100 rounded-xl transition duration-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Filter / Search bar */}
        <div className="p-4 border-b border-zinc-200/80 bg-white flex gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-3.5 w-4 h-4 text-zinc-500" />
            <input
              type="text"
              placeholder="Search files by name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-zinc-50 border border-zinc-200 hover:border-zinc-300 focus:border-[#00A389]/60 focus:ring-4 focus:ring-[#00A389]/10 rounded-xl text-sm focus:outline-none text-black placeholder-zinc-400 transition-all duration-200"
            />
          </div>
        </div>

        {/* File List */}
        <div className="flex-1 p-4 overflow-y-auto space-y-2.5 bg-zinc-50/50">
          {isLoading ? (
            <div className="h-full flex flex-col items-center justify-center gap-3 text-zinc-950">
              <div className="w-8 h-8 border-2 border-[#00A389] border-t-transparent rounded-full animate-spin" />
              <span className="text-xs font-bold text-zinc-950">Loading assets library...</span>
            </div>
          ) : filteredAssets.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center text-zinc-950 p-6">
              <File className="w-12 h-12 text-zinc-300 mb-3 animate-pulse" />
              <p className="text-sm font-extrabold text-zinc-950">No assets found</p>
              <p className="text-xs text-zinc-700 mt-1 font-bold max-w-[280px] leading-relaxed">
                Upload files on the dashboard first, or adjust your filter query.
              </p>
            </div>
          ) : (
            filteredAssets.map((asset) => {
              const isSelected = selectedItems.includes(asset.uuid);
              const { icon, bgClass } = getFileIconDetails(asset.category, isSelected);
              
              return (
                <div 
                  key={asset.uuid}
                  onClick={() => handleToggleSelect(asset.uuid)}
                  className={`flex items-center justify-between p-3.5 rounded-xl border cursor-pointer transition-all duration-200 ${
                    isSelected 
                      ? "bg-[#00A389]/[0.04] border-[#00A389]/60 shadow-[0_2px_8px_-3px_rgba(0,163,137,0.12)]" 
                      : "bg-white border-zinc-200 hover:border-zinc-300 hover:bg-zinc-50/50 shadow-xs"
                  }`}
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className={`p-2.5 rounded-xl border shrink-0 transition-colors duration-200 ${bgClass}`}>
                      {icon}
                    </div>
                    <div className="min-w-0">
                      <p className={`text-[13px] font-extrabold truncate pr-6 transition-colors duration-150 ${
                        isSelected ? "text-[#00A389]" : "text-zinc-950"
                      }`}>
                        {asset.original_name}
                      </p>
                      <div className="flex items-center gap-3 text-[10px] text-zinc-600 mt-1 font-bold">
                        <span className="flex items-center gap-1 capitalize">
                          <HardDrive className="w-3.5 h-3.5 text-zinc-400" /> {asset.category} &bull; {formatBytes(asset.file_size)}
                        </span>
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-zinc-400" /> {formatDate(asset.created_at)}
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  {/* Selection Indicator */}
                  {multi ? (
                    <div className={`w-5 h-5 rounded-md border flex items-center justify-center transition-all duration-200 ${
                      isSelected 
                        ? "bg-[#00A389] border-[#00A389] text-white shadow-sm shadow-[#00A389]/20" 
                        : "border-zinc-300 bg-white"
                    }`}>
                      {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                    </div>
                  ) : (
                    isSelected && (
                      <div className="w-6 h-6 rounded-full bg-[#00A389]/10 text-[#00A389] flex items-center justify-center animate-in zoom-in-75 duration-150">
                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                      </div>
                    )
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Footer for Multi-Select */}
        {multi && (
          <div className="p-4 border-t border-zinc-200 bg-zinc-50 flex items-center justify-between">
            <span className="text-xs text-zinc-950 font-extrabold">
              {selectedItems.length} {selectedItems.length === 1 ? "file" : "files"} selected
            </span>
            <div className="flex gap-2">
              <button 
                onClick={onClose}
                className="px-4 py-2 bg-white border border-zinc-200 hover:bg-zinc-50 rounded-xl text-xs font-bold text-zinc-950 transition duration-150"
              >
                Cancel
              </button>
              <button 
                onClick={handleConfirmMulti}
                disabled={selectedItems.length === 0}
                className="px-5 py-2.5 bg-gradient-to-r from-[#00A389] to-[#00d0b0] hover:from-[#00927a] hover:to-[#00c0a2] disabled:opacity-50 text-white rounded-xl text-xs font-black shadow-md shadow-[#00A389]/10 hover:shadow-[#00A389]/20 transition-all duration-200"
              >
                Confirm Selection
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
