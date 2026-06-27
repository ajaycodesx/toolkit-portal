"use client";

import React, { useState } from "react";
import { 
  Video, 
  Upload, 
  Sliders, 
  HelpCircle, 
  ArrowLeft,
  Settings,
  ChevronRight,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown
} from "lucide-react";
import FilePickerModal from "@/components/FilePickerModal";
import JobStatusTracker from "@/components/JobStatusTracker";
import api from "@/lib/api";

const VIDEO_TOOLS = [
  { id: "mp4_to_mov", name: "MP4 to MOV", desc: "Convert standard MP4 videos to Apple QuickTime MOV files.", requiresFile: true },
  { id: "mov_to_mp4", name: "MOV to MP4", desc: "Transcode QuickTime MOV files into standard MP4 format.", requiresFile: true },
  { id: "avi_to_mp4", name: "AVI to MP4", desc: "Convert older AVI video clips into highly compatible MP4s.", requiresFile: true },
  { id: "mkv_to_mp4", name: "MKV to MP4", desc: "Remux or convert MKV files into highly portable MP4 containers.", requiresFile: true },
  { id: "webm_to_mp4", name: "WebM to MP4", desc: "Convert web-native WebM videos to MP4 format.", requiresFile: true },
  { id: "compress_video", name: "Compress Video", desc: "Reduce video file size by adjusting compression levels (CRF).", requiresFile: true, params: [{ name: "crf", label: "Compression (CRF 18-35, Higher = smaller)", type: "number", placeholder: "28", default: "28" }] },
  { id: "resize_video", name: "Resize Video", desc: "Scale video dimensions to a custom resolution.", requiresFile: true, params: [{ name: "width", label: "Width (px)", type: "number", placeholder: "640", default: "640" }, { name: "height", label: "Height (px)", type: "number", placeholder: "480", default: "480" }] },
  { id: "change_resolution", name: "Change Resolution", desc: "Scale video files to standard HD/SD dimensions.", requiresFile: true, params: [{ name: "resolution", label: "Preset Resolution", type: "select", options: ["1920x1080", "1280x720", "854x480", "640x360"], default: "1280x720" }] },
  { id: "trim_video", name: "Trim Video", desc: "Cut or trim a video segment by time boundaries.", requiresFile: true, params: [{ name: "start_time", label: "Start Time (HH:MM:SS)", type: "text", placeholder: "00:00:00", default: "00:00:00" }, { name: "duration", label: "Duration (seconds)", type: "number", placeholder: "10", default: "" }, { name: "end_time", label: "Or End Time (HH:MM:SS)", type: "text", placeholder: "00:00:10", default: "" }] },
  { id: "merge_videos", name: "Merge Videos", desc: "Merge multiple video files together sequentially.", requiresFile: true, multi: true },
  { id: "rotate_video", name: "Rotate Video", desc: "Rotate video orientations.", requiresFile: true, params: [{ name: "direction", label: "Rotation", type: "select", options: ["90_cw", "90_ccw", "180"], default: "90_cw" }] },
  { id: "extract_audio", name: "Extract Audio", desc: "Extract the sound layer and save it as an MP3 asset.", requiresFile: true },
  { id: "generate_gif", name: "Generate GIF", desc: "Compile a segment of video into an animated GIF image.", requiresFile: true, params: [{ name: "start_time", label: "Start Time (HH:MM:SS)", type: "text", placeholder: "00:00:00", default: "00:00:00" }, { name: "duration", label: "Duration (seconds)", type: "number", placeholder: "3", default: "3" }] },
  { id: "extract_thumbnail", name: "Extract Thumbnail", desc: "Capture a static JPEG preview frame from a video timeline.", requiresFile: true, params: [{ name: "time_offset", label: "Frame Time Offset (HH:MM:SS)", type: "text", placeholder: "00:00:01", default: "00:00:01" }] }
];

export default function VideoTools() {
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

  const handleMoveFile = (idx, direction) => {
    const newFiles = [...selectedFiles];
    if (direction === "up" && idx > 0) {
      const temp = newFiles[idx];
      newFiles[idx] = newFiles[idx - 1];
      newFiles[idx - 1] = temp;
    } else if (direction === "down" && idx < newFiles.length - 1) {
      const temp = newFiles[idx];
      newFiles[idx] = newFiles[idx + 1];
      newFiles[idx + 1] = temp;
    }
    setSelectedFiles(newFiles);
  };

  const handleSubmit = async () => {
    setError(null);
    setSubmitting(true);

    if (selectedFiles.length === 0) {
      setError("Please select at least one source file.");
      setSubmitting(false);
      return;
    }

    try {
      const requestParams = { ...params };

      if (requestParams.crf) requestParams.crf = parseInt(requestParams.crf);
      if (requestParams.width) requestParams.width = parseInt(requestParams.width);
      if (requestParams.height) requestParams.height = parseInt(requestParams.height);
      if (requestParams.duration) requestParams.duration = parseInt(requestParams.duration);

      if (activeTool.multi) {
        requestParams.asset_ids = selectedFiles.map(f => f.id);
        const res = await api.post("/jobs/submit", {
          tool_category: "video",
          tool_type: activeTool.id,
          source_asset_uuid: null,
          params: requestParams
        });
        setJobUuids([res.data.uuid]);
      } else {
        const uuids = [];
        await Promise.all(
          selectedFiles.map(async (file) => {
            const res = await api.post("/jobs/submit", {
              tool_category: "video",
              tool_type: activeTool.id,
              source_asset_uuid: file.uuid,
              params: requestParams
            });
            uuids.push(res.data.uuid);
          })
        );
        setJobUuids(uuids);
      }
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to submit video processing job.");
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
            {activeTool ? `${activeTool.name} Workspace` : "Video Tools"}
          </h2>
          <p className="text-[13px] text-gray-400 font-semibold mt-0.5">
            {activeTool ? activeTool.desc : "Run high-fidelity FFmpeg transcodings, crops, audio extraction, and compilations"}
          </p>
        </div>
      </div>

      {!activeTool ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {VIDEO_TOOLS.map((tool) => (
            <div 
              key={tool.id}
              onClick={() => handleSelectTool(tool)}
              className="bg-white border border-[#eaecef] p-5 rounded-2xl cursor-pointer group hover:border-[#00A389]/35 hover:shadow-xs transition duration-350 flex flex-col justify-between h-44"
            >
              <div>
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-500 border border-blue-100 flex items-center justify-center mb-4 group-hover:scale-105 transition-transform duration-250">
                  <Video className="w-5 h-5" />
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
                Source Video File(s)
              </label>

              <div className="space-y-3">
                <button
                  onClick={() => setIsPickerOpen(true)}
                  className="w-full border-2 border-dashed border-[#eaecef] hover:border-[#00A389]/40 bg-gray-50/50 hover:bg-[#e6f6f3]/10 py-5 rounded-2xl flex flex-col items-center justify-center gap-1.5 text-gray-400 hover:text-[#00A389] transition duration-300"
                >
                  <Plus className="w-6 h-6 animate-pulse-slow" />
                  <span className="text-xs font-bold uppercase tracking-wider">Choose Video(s) from Library</span>
                </button>

                {selectedFiles.length > 0 && (
                  <div className="border border-[#eaecef] rounded-xl overflow-hidden divide-y divide-[#eaecef]">
                    {selectedFiles.map((f, i) => (
                      <div key={f.uuid} className="flex items-center justify-between p-3 bg-white hover:bg-gray-55 transition">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="text-xs font-bold text-gray-400 bg-gray-100 w-5 h-5 rounded-full flex items-center justify-center shrink-0">{i + 1}</span>
                          <span className="text-xs font-semibold text-gray-700 truncate max-w-xs">{f.original_name}</span>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button onClick={() => handleMoveFile(i, "up")} disabled={i === 0} className="p-1 hover:bg-gray-100 rounded text-gray-400 disabled:opacity-30"><ArrowUp className="w-3.5 h-3.5" /></button>
                          <button onClick={() => handleMoveFile(i, "down")} disabled={i === selectedFiles.length - 1} className="p-1 hover:bg-gray-100 rounded text-gray-400 disabled:opacity-30"><ArrowDown className="w-3.5 h-3.5" /></button>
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
                  <Video className="w-10 h-10 text-gray-250 mb-3" />
                  <p className="text-xs font-bold text-gray-700">No Operation running</p>
                  <p className="text-[11px] text-gray-400 mt-1 max-w-xs leading-relaxed">
                    Choose a source video, configure trimming/resolutions/presets, and start processing.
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
        category="videos"
        multi={true}
        selectedUuids={selectedFiles.map(f => f.uuid)}
      />

    </div>
  );
}
