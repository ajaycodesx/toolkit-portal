"use client";

import React, { useState } from "react";
import { 
  Image as ImageIcon, 
  Upload, 
  Sliders, 
  HelpCircle, 
  ArrowLeft,
  Settings,
  ChevronRight,
  Plus
} from "lucide-react";
import FilePickerModal from "@/components/FilePickerModal";
import JobStatusTracker from "@/components/JobStatusTracker";
import api from "@/lib/api";

const IMAGE_TOOLS = [
  { id: "jpg_to_png", name: "JPG to PNG", desc: "Convert JPG/JPEG images to lossless PNG format.", requiresFile: true },
  { id: "png_to_jpg", name: "PNG to JPG", desc: "Convert PNG images to standard JPEG format.", requiresFile: true },
  { id: "webp_to_jpg", name: "WebP to JPG", desc: "Transcode WebP images to JPEG format.", requiresFile: true },
  { id: "webp_to_png", name: "WebP to PNG", desc: "Transcode WebP images to PNG format.", requiresFile: true },
  { id: "bmp_to_jpg", name: "BMP to JPG", desc: "Convert bitmap images into standard JPEGs.", requiresFile: true },
  { id: "tiff_to_jpg", name: "TIFF to JPG", desc: "Convert high-fidelity TIFF scans to JPEGs.", requiresFile: true },
  { id: "svg_to_png", name: "SVG to PNG", desc: "Rasterize vector SVG files into standard PNGs.", requiresFile: true },
  { id: "compress_image", name: "Compress Image", desc: "Reduce file sizes of JPG/PNG/WebP assets.", requiresFile: true, params: [{ name: "quality", label: "Compression Quality (1-100)", type: "number", placeholder: "70", default: "70" }] },
  { id: "resize_image", name: "Resize Image", desc: "Adjust dimensions of images to exact width and height.", requiresFile: true, params: [{ name: "width", label: "Width (px)", type: "number", placeholder: "800", default: "800" }, { name: "height", label: "Height (px)", type: "number", placeholder: "600", default: "600" }] },
  { id: "crop_image", name: "Crop Image", desc: "Crop specific region inside an image.", requiresFile: true, params: [{ name: "left", label: "Left Margin (px)", type: "number", placeholder: "0", default: "0" }, { name: "top", label: "Top Margin (px)", type: "number", placeholder: "0", default: "0" }, { name: "right", label: "Right Margin (px)", type: "number", placeholder: "100", default: "100" }, { name: "bottom", label: "Bottom Margin (px)", type: "number", placeholder: "100", default: "100" }] },
  { id: "rotate_image", name: "Rotate Image", desc: "Rotate images by custom angles.", requiresFile: true, params: [{ name: "degrees", label: "Degrees", type: "select", options: ["90", "180", "270"], default: "90" }] },
  { id: "remove_background", name: "Remove Background", desc: "Locally remove the backdrop of an image.", requiresFile: true },
  { id: "add_watermark", name: "Add Watermark", desc: "Add overlay text to image assets.", requiresFile: true, params: [{ name: "watermark_text", label: "Watermark Stamp Text", type: "text", placeholder: "Confidential", default: "MarketBytes" }] },
  { id: "convert_to_grayscale", name: "Convert to Grayscale", desc: "Remove all color channels from an image.", requiresFile: true }
];

export default function ImageTools() {
  const [activeTool, setActiveTool] = useState(null);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [jobUuids, setJobUuids] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [params, setParams] = useState({});

  const handleSelectTool = (tool) => {
    setActiveTool(tool);
    setSelectedFiles([]);
    setJobUuids([]);
    setError(null);
    
    const initialParams = {};
    if (tool.params) {
      tool.params.forEach(p => {
        initialParams[p.name] = p.default || "";
      });
    }
    setParams(initialParams);
  };

  const handleParamChange = (name, val) => {
    setParams({ ...params, [name]: val });
  };

  const handleFileSelected = (fileOrFiles) => {
    const files = Array.isArray(fileOrFiles) ? fileOrFiles : [fileOrFiles];
    setSelectedFiles(files);
    setError(null);
  };

  const handleRemoveMultiFile = (idx) => {
    setSelectedFiles(selectedFiles.filter((_, i) => i !== idx));
  };

  const handleSubmit = async () => {
    setError(null);
    setSubmitting(true);

    if (selectedFiles.length === 0) {
      setError("Please select at least one source image file.");
      setSubmitting(false);
      return;
    }

    try {
      const requestParams = { ...params };
      
      if (requestParams.quality) requestParams.quality = parseInt(requestParams.quality);
      if (requestParams.width) requestParams.width = parseInt(requestParams.width);
      if (requestParams.height) requestParams.height = parseInt(requestParams.height);
      if (requestParams.left) requestParams.left = parseInt(requestParams.left);
      if (requestParams.top) requestParams.top = parseInt(requestParams.top);
      if (requestParams.right) requestParams.right = parseInt(requestParams.right);
      if (requestParams.bottom) requestParams.bottom = parseInt(requestParams.bottom);
      if (activeTool.id === "rotate_image" && requestParams.degrees) {
        requestParams.degrees = parseFloat(requestParams.degrees);
      }

      const uuids = [];
      await Promise.all(
        selectedFiles.map(async (file) => {
          const res = await api.post("/jobs/submit", {
            tool_category: "image",
            tool_type: activeTool.id,
            source_asset_uuid: file.uuid,
            params: requestParams
          });
          uuids.push(res.data.uuid);
        })
      );

      setJobUuids(uuids);
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to submit image processing job.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 w-full pb-12">
      
      <div className="flex items-center gap-4">
        {activeTool && (
          <button 
            onClick={() => setActiveTool(null)}
            className="p-2 border border-[#eaecef] hover:bg-gray-100 bg-white rounded-xl text-gray-500 hover:text-gray-900 transition shadow-2xs"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
        )}
        <div>
          <h2 className="text-2xl md:text-3xl font-extrabold text-[#222222]">
            {activeTool ? `${activeTool.name} Workspace` : "Image Tools"}
          </h2>
          <p className="text-[13px] text-gray-400 font-semibold mt-0.5">
            {activeTool ? activeTool.desc : "Optimize format, size, cropping, and text marking of image files"}
          </p>
        </div>
      </div>

      {!activeTool ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {IMAGE_TOOLS.map((tool) => (
            <div 
              key={tool.id}
              onClick={() => handleSelectTool(tool)}
              className="bg-white border border-[#eaecef] p-5 rounded-2xl cursor-pointer group hover:border-[#00A389]/35 hover:shadow-xs transition duration-350 flex flex-col justify-between h-44"
            >
              <div>
                <div className="w-10 h-10 rounded-xl bg-pink-50 text-[#FF3E6C] border border-pink-100 flex items-center justify-center mb-4 group-hover:scale-105 transition-transform duration-250">
                  <ImageIcon className="w-5 h-5" />
                </div>
                <h3 className="font-extrabold text-gray-800 text-[16px] group-hover:text-[#00A389] transition-colors">
                  {tool.name}
                </h3>
                <p className="text-xs text-gray-400 font-medium leading-relaxed mt-1.5">
                  {tool.desc}
                </p>
              </div>
              
              <div className="flex justify-end pt-3">
                <ChevronRight className="w-4.5 h-4.5 text-gray-300 group-hover:text-[#00A389] group-hover:translate-x-0.5 transition" />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          <div className="lg:col-span-7 bg-white border border-[#eaecef] rounded-[24px] p-6 shadow-2xs space-y-6">
            <h3 className="font-extrabold text-[16px] text-gray-800 uppercase tracking-wider flex items-center gap-2 border-b border-gray-100 pb-3">
              <Sliders className="w-4.5 h-4.5 text-[#00A389]" /> Configure Job Details
            </h3>

            <div className="space-y-3">
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block">
                Source Image(s)
              </label>

              <div className="space-y-3">
                <button
                  onClick={() => setIsPickerOpen(true)}
                  className="w-full border-2 border-dashed border-[#eaecef] hover:border-[#00A389]/40 bg-gray-50/50 hover:bg-[#e6f6f3]/10 py-6 rounded-2xl flex flex-col items-center justify-center gap-2 text-gray-400 hover:text-[#00A389] transition duration-300"
                >
                  <Plus className="w-5 h-5 text-gray-400 hover:text-[#00A389]" />
                  <span className="text-xs font-bold uppercase tracking-wider">Select Image(s) from Library</span>
                </button>

                {selectedFiles.length > 0 && (
                  <div className="border border-slate-100 rounded-xl overflow-hidden divide-y divide-slate-100">
                    {selectedFiles.map((f, i) => (
                      <div key={f.uuid} className="flex items-center justify-between p-3 bg-white hover:bg-slate-50 transition">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="text-xs font-bold text-gray-450 bg-slate-100 w-5 h-5 rounded-full flex items-center justify-center shrink-0">{i + 1}</span>
                          <span className="text-xs font-bold text-gray-700 truncate max-w-xs">{f.original_name}</span>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button onClick={() => handleRemoveMultiFile(i)} className="p-1 hover:bg-rose-50 rounded text-rose-500"><Trash2 className="w-3.5 h-3.5" /></button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {activeTool.params && activeTool.params.length > 0 && (
              <div className="space-y-4 pt-4 border-t border-gray-100">
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block">
                  Operation Parameters
                </label>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {activeTool.params.map((p) => (
                    <div key={p.name} className="space-y-1.5">
                      <span className="text-xs font-bold text-gray-700">{p.label}</span>
                      {p.type === "select" ? (
                        <select
                          value={params[p.name] || ""}
                          onChange={(e) => handleParamChange(p.name, e.target.value)}
                          className="w-full px-3.5 py-2.5 bg-[#f8f9fa] border border-[#eaecef] rounded-xl text-xs text-[#222222] focus:outline-none focus:bg-white focus:border-[#00A389] transition font-bold"
                        >
                          {p.options.map((opt) => (
                            <option key={opt} value={opt}>{opt.toUpperCase()}</option>
                          ))}
                        </select>
                      ) : (
                        <input
                          type={p.type}
                          placeholder={p.placeholder}
                          value={params[p.name] || ""}
                          onChange={(e) => handleParamChange(p.name, e.target.value)}
                          className="w-full px-3.5 py-2.5 bg-[#f8f9fa] border border-[#eaecef] rounded-xl text-xs text-[#222222] placeholder-gray-400 focus:outline-none focus:bg-white focus:border-[#00A389] transition font-semibold"
                        />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="pt-6 border-t border-gray-100 flex items-center justify-between">
              <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider flex items-center gap-1">
                <HelpCircle className="w-3.5 h-3.5" /> Purged automatically hourly
              </span>
              
              <button
                onClick={handleSubmit}
                disabled={submitting || (jobUuids && jobUuids.length > 0)}
                className="px-6 py-3 bg-[#00A389] hover:bg-[#008f77] disabled:opacity-50 text-white rounded-xl text-[13px] font-bold shadow-xs transition duration-200"
              >
                {submitting ? "Submitting jobs..." : "Execute Operation"}
              </button>
            </div>

            {error && (
              <div className="p-3.5 bg-rose-50 border border-rose-100 text-rose-600 rounded-xl text-xs font-semibold">
                {error}
              </div>
            )}
          </div>

          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white border border-[#eaecef] rounded-[24px] p-6 shadow-2xs">
              <h3 className="font-extrabold text-[16px] text-gray-800 uppercase tracking-wider flex items-center gap-2 border-b border-gray-100 pb-3 mb-5">
                <Settings className="w-4.5 h-4.5 text-[#FF3E6C]" /> Processing Console
              </h3>

              {jobUuids && jobUuids.length > 0 ? (
                <JobStatusTracker 
                  jobUuids={jobUuids} 
                  onReset={() => {
                    setJobUuids([]);
                    setSelectedFiles([]);
                  }} 
                />
              ) : (
                <div className="py-14 text-center text-gray-400 flex flex-col items-center justify-center">
                  <ImageIcon className="w-10 h-10 text-gray-250 mb-3" />
                  <p className="text-xs font-bold text-gray-700">No Operation running</p>
                  <p className="text-[11px] text-gray-400 mt-1 max-w-xs leading-relaxed">
                    Select a source image from your assets library, input options, and click "Execute Operation".
                  </p>
                </div>
              )}
            </div>
          </div>

        </div>
      )}

      <FilePickerModal
        isOpen={isPickerOpen}
        onClose={() => setIsPickerOpen(false)}
        onSelect={handleFileSelected}
        category="images"
        multi={true}
        selectedUuids={selectedFiles.map(f => f.uuid)}
      />

    </div>
  );
}
