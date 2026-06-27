"use client";

import React, { useState } from "react";
import { 
  FileText, 
  FileSpreadsheet, 
  Presentation, 
  Image as ImageIcon,
  Combine,
  Scissors,
  FileDown,
  RotateCw,
  Layers,
  Trash2,
  Download,
  Lock,
  Unlock,
  Eye,
  Scan,
  Upload, 
  Sliders, 
  HelpCircle, 
  ArrowLeft,
  Settings,
  ChevronRight,
  Plus,
  ArrowUp,
  ArrowDown
} from "lucide-react";
import FilePickerModal from "@/components/FilePickerModal";
import JobStatusTracker from "@/components/JobStatusTracker";
import api from "@/lib/api";

const PDF_TOOLS = [
  {
    id: "pdf_to_word",
    name: "PDF to Word",
    desc: "Convert PDF documents to editable Microsoft Word files.",
    category: "pdf",
    group: "from-pdf",
    requiresFile: true,
    themeColor: "blue"
  },
  {
    id: "pdf_to_excel",
    name: "PDF to Excel",
    desc: "Extract tables from PDF to Microsoft Excel sheets.",
    category: "pdf",
    group: "from-pdf",
    requiresFile: true,
    themeColor: "emerald"
  },
  {
    id: "pdf_to_powerpoint",
    name: "PDF to PowerPoint",
    desc: "Convert PDF slides to PowerPoint presentations.",
    category: "pdf",
    group: "from-pdf",
    requiresFile: true,
    themeColor: "orange"
  },
  {
    id: "pdf_to_image",
    name: "PDF to Image",
    desc: "Convert PDF pages into high-quality PNG or JPG images.",
    category: "pdf",
    group: "from-pdf",
    requiresFile: true,
    themeColor: "purple",
    params: [
      {
        name: "format",
        label: "Output Format",
        type: "select",
        options: ["png", "jpg"],
        default: "png"
      }
    ]
  },
  {
    id: "word_to_pdf",
    name: "Word to PDF",
    desc: "Convert docx documents to high-fidelity PDF format.",
    category: "pdf",
    pickerCategory: "all",
    group: "to-pdf",
    requiresFile: true,
    themeColor: "blue"
  },
  {
    id: "excel_to_pdf",
    name: "Excel to PDF",
    desc: "Convert spreadsheet workbooks directly to PDF files.",
    category: "pdf",
    pickerCategory: "all",
    group: "to-pdf",
    requiresFile: true,
    themeColor: "emerald"
  },
  {
    id: "powerpoint_to_pdf",
    name: "PowerPoint to PDF",
    desc: "Convert presentation slides into PDF files.",
    category: "pdf",
    pickerCategory: "all",
    group: "to-pdf",
    requiresFile: true,
    themeColor: "orange"
  },
  {
    id: "image_to_pdf",
    name: "Images to PDF",
    desc: "Compile multiple JPEG/PNG images into a single PDF document.",
    category: "images",
    group: "to-pdf",
    requiresFile: true,
    multi: true,
    themeColor: "purple"
  },
  {
    id: "merge_pdf",
    name: "Merge PDFs",
    desc: "Combine multiple PDF files into a single document.",
    category: "pdf",
    group: "utilities",
    requiresFile: true,
    multi: true,
    themeColor: "indigo"
  },
  {
    id: "split_pdf",
    name: "Split PDF",
    desc: "Extract all pages of a PDF into a zip archive.",
    category: "pdf",
    group: "utilities",
    requiresFile: true,
    themeColor: "teal"
  },
  {
    id: "compress_pdf",
    name: "Compress PDF",
    desc: "Reduce PDF file size while maintaining layout quality.",
    category: "pdf",
    group: "utilities",
    requiresFile: true,
    themeColor: "rose"
  },
  {
    id: "rotate_pdf",
    name: "Rotate PDF",
    desc: "Rotate pages inside a PDF file.",
    category: "pdf",
    group: "utilities",
    requiresFile: true,
    themeColor: "cyan",
    params: [
      {
        name: "rotation",
        label: "Rotation (Degrees)",
        type: "select",
        options: ["90", "180", "270"],
        default: "90"
      }
    ]
  },
  {
    id: "reorder_pages",
    name: "Reorder Pages",
    desc: "Rearrange the sequence of pages in a PDF document.",
    category: "pdf",
    group: "utilities",
    requiresFile: true,
    themeColor: "indigo",
    params: [
      {
        name: "page_order",
        label: "Page Order (Comma-separated 0-indexed, e.g. 0,2,1)",
        type: "text",
        placeholder: "0, 2, 1",
        default: ""
      }
    ]
  },
  {
    id: "delete_pages",
    name: "Delete Pages",
    desc: "Remove specific pages from a PDF document.",
    category: "pdf",
    group: "utilities",
    requiresFile: true,
    themeColor: "rose",
    params: [
      {
        name: "pages_to_delete",
        label: "Pages to Delete (Comma-separated 0-indexed, e.g. 1,3)",
        type: "text",
        placeholder: "1, 3",
        default: ""
      }
    ]
  },
  {
    id: "extract_pages",
    name: "Extract Pages",
    desc: "Extract specific pages into a new PDF document.",
    category: "pdf",
    group: "utilities",
    requiresFile: true,
    themeColor: "teal",
    params: [
      {
        name: "pages_to_extract",
        label: "Pages to Extract (Comma-separated 0-indexed, e.g. 0,2)",
        type: "text",
        placeholder: "0, 2",
        default: ""
      }
    ]
  },
  {
    id: "protect_pdf",
    name: "Protect PDF",
    desc: "Encrypt PDF files with a secure password.",
    category: "pdf",
    group: "utilities",
    requiresFile: true,
    themeColor: "rose",
    params: [
      {
        name: "password",
        label: "Password",
        type: "password",
        placeholder: "Enter password",
        default: ""
      }
    ]
  },
  {
    id: "unlock_pdf",
    name: "Unlock PDF",
    desc: "Remove password security from protected PDF files.",
    category: "pdf",
    group: "utilities",
    requiresFile: true,
    themeColor: "emerald",
    params: [
      {
        name: "password",
        label: "Password",
        type: "password",
        placeholder: "Enter password",
        default: ""
      }
    ]
  },
  {
    id: "watermark_pdf",
    name: "Watermark PDF",
    desc: "Add a text watermark stamp across PDF pages.",
    category: "pdf",
    group: "utilities",
    requiresFile: true,
    themeColor: "blue",
    params: [
      {
        name: "watermark_text",
        label: "Watermark Text",
        type: "text",
        placeholder: "Confidential",
        default: "MarketBytes"
      }
    ]
  },
  {
    id: "ocr_pdf",
    name: "OCR PDF",
    desc: "Convert scanned PDFs into searchable documents.",
    category: "pdf",
    group: "utilities",
    requiresFile: true,
    themeColor: "indigo",
    params: [
      {
        name: "lang",
        label: "OCR Language",
        type: "select",
        options: ["eng", "spa", "fra", "deu"],
        default: "eng"
      }
    ]
  }
];

const getToolIcon = (id) => {
  switch (id) {
    case "pdf_to_word":
    case "word_to_pdf":
      return <FileText className="w-5 h-5" />;
    case "pdf_to_excel":
    case "excel_to_pdf":
      return <FileSpreadsheet className="w-5 h-5" />;
    case "pdf_to_powerpoint":
    case "powerpoint_to_pdf":
      return <Presentation className="w-5 h-5" />;
    case "pdf_to_image":
    case "image_to_pdf":
      return <ImageIcon className="w-5 h-5" />;
    case "merge_pdf":
      return <Combine className="w-5 h-5" />;
    case "split_pdf":
      return <Scissors className="w-5 h-5" />;
    case "compress_pdf":
      return <FileDown className="w-5 h-5" />;
    case "rotate_pdf":
      return <RotateCw className="w-5 h-5" />;
    case "reorder_pages":
      return <Layers className="w-5 h-5" />;
    case "delete_pages":
      return <Trash2 className="w-5 h-5" />;
    case "extract_pages":
      return <Download className="w-5 h-5" />;
    case "protect_pdf":
      return <Lock className="w-5 h-5" />;
    case "unlock_pdf":
      return <Unlock className="w-5 h-5" />;
    case "watermark_pdf":
      return <Eye className="w-5 h-5" />;
    case "ocr_pdf":
      return <Scan className="w-5 h-5" />;
    default:
      return <FileText className="w-5 h-5" />;
  }
};

const getThemeClasses = (color) => {
  switch (color) {
    case "blue":
      return {
        iconBg: "bg-blue-50/80 text-blue-500 border-blue-100/50",
        hoverBorder: "hover:border-blue-300 hover:shadow-xs",
        hoverText: "group-hover:text-blue-600",
        accentText: "text-blue-500"
      };
    case "emerald":
      return {
        iconBg: "bg-emerald-50/80 text-emerald-500 border-emerald-100/50",
        hoverBorder: "hover:border-emerald-300 hover:shadow-xs",
        hoverText: "group-hover:text-emerald-600",
        accentText: "text-emerald-500"
      };
    case "orange":
      return {
        iconBg: "bg-orange-50/80 text-orange-500 border-orange-100/50",
        hoverBorder: "hover:border-orange-300 hover:shadow-xs",
        hoverText: "group-hover:text-orange-600",
        accentText: "text-orange-500"
      };
    case "purple":
      return {
        iconBg: "bg-purple-50/80 text-purple-500 border-purple-100/50",
        hoverBorder: "hover:border-purple-300 hover:shadow-xs",
        hoverText: "group-hover:text-purple-600",
        accentText: "text-purple-500"
      };
    case "indigo":
      return {
        iconBg: "bg-indigo-50/80 text-indigo-500 border-indigo-100/50",
        hoverBorder: "hover:border-indigo-300 hover:shadow-xs",
        hoverText: "group-hover:text-indigo-600",
        accentText: "text-indigo-500"
      };
    case "teal":
      return {
        iconBg: "bg-teal-50/80 text-teal-500 border-teal-100/50",
        hoverBorder: "hover:border-teal-300 hover:shadow-xs",
        hoverText: "group-hover:text-teal-600",
        accentText: "text-teal-500"
      };
    case "rose":
      return {
        iconBg: "bg-rose-50/80 text-rose-500 border-rose-100/50",
        hoverBorder: "hover:border-rose-300 hover:shadow-xs",
        hoverText: "group-hover:text-rose-600",
        accentText: "text-rose-500"
      };
    case "cyan":
      return {
        iconBg: "bg-cyan-50/80 text-cyan-500 border-cyan-100/50",
        hoverBorder: "hover:border-cyan-300 hover:shadow-xs",
        hoverText: "group-hover:text-cyan-600",
        accentText: "text-cyan-500"
      };
    default:
      return {
        iconBg: "bg-slate-50/80 text-slate-500 border-slate-100/50",
        hoverBorder: "hover:border-slate-300 hover:shadow-xs",
        hoverText: "group-hover:text-slate-600",
        accentText: "text-slate-500"
      };
  }
};

const getPickerLabel = (tool) => {
  if (!tool) return "Select File";
  if (tool.id === "image_to_pdf") return "Select Images from Library";
  if (tool.id === "word_to_pdf") return "Select Word Document (.docx) from Library";
  if (tool.id === "excel_to_pdf") return "Select Excel Sheet (.xlsx) from Library";
  if (tool.id === "powerpoint_to_pdf") return "Select PowerPoint (.pptx) from Library";
  return "Select PDF File from Library";
};

const getSupportedFilesHint = (tool) => {
  if (!tool) return "";
  if (tool.id === "image_to_pdf") return "Supports PNG, JPG, and WebP images";
  if (tool.id === "word_to_pdf") return "Supports Microsoft Word (.docx) documents";
  if (tool.id === "excel_to_pdf") return "Supports Microsoft Excel (.xlsx) documents";
  if (tool.id === "powerpoint_to_pdf") return "Supports Microsoft PowerPoint (.pptx) documents";
  return "Supports standard PDF documents";
};

export default function PdfTools() {
  const [activeTool, setActiveTool] = useState(null);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("from-pdf");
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

      if (activeTool.multi) {
        // Naturally multi-file (Merge PDF / Images to PDF) -> Single job
        if (activeTool.id === "reorder_pages" && requestParams.page_order) {
          requestParams.page_order = requestParams.page_order.split(",").map(x => parseInt(x.trim())).filter(x => !isNaN(x));
        }
        if (activeTool.id === "delete_pages" && requestParams.pages_to_delete) {
          requestParams.pages_to_delete = requestParams.pages_to_delete.split(",").map(x => parseInt(x.trim())).filter(x => !isNaN(x));
        }
        if (activeTool.id === "extract_pages" && requestParams.pages_to_extract) {
          requestParams.pages_to_extract = requestParams.pages_to_extract.split(",").map(x => parseInt(x.trim())).filter(x => !isNaN(x));
        }
        if (activeTool.id === "rotate_pdf" && requestParams.rotation) {
          requestParams.rotation = parseInt(requestParams.rotation);
        }

        requestParams.asset_ids = selectedFiles.map(f => f.id);
        const res = await api.post("/jobs/submit", {
          tool_category: "pdf",
          tool_type: activeTool.id,
          source_asset_uuid: null,
          params: requestParams
        });
        setJobUuids([res.data.uuid]);
      } else {
        // Batch conversion of multiple files -> Separate concurrent jobs
        const uuids = [];
        await Promise.all(
          selectedFiles.map(async (file) => {
            const fileParams = { ...requestParams };
            if (activeTool.id === "reorder_pages" && fileParams.page_order) {
              fileParams.page_order = fileParams.page_order.split(",").map(x => parseInt(x.trim())).filter(x => !isNaN(x));
            }
            if (activeTool.id === "delete_pages" && fileParams.pages_to_delete) {
              fileParams.pages_to_delete = fileParams.pages_to_delete.split(",").map(x => parseInt(x.trim())).filter(x => !isNaN(x));
            }
            if (activeTool.id === "extract_pages" && fileParams.pages_to_extract) {
              fileParams.pages_to_extract = fileParams.pages_to_extract.split(",").map(x => parseInt(x.trim())).filter(x => !isNaN(x));
            }
            if (activeTool.id === "rotate_pdf" && fileParams.rotation) {
              fileParams.rotation = parseInt(fileParams.rotation);
            }

            const res = await api.post("/jobs/submit", {
              tool_category: "pdf",
              tool_type: activeTool.id,
              source_asset_uuid: file.uuid,
              params: fileParams
            });
            uuids.push(res.data.uuid);
          })
        );
        setJobUuids(uuids);
      }
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to submit operations job.");
    } finally {
      setSubmitting(false);
    }
  };

  const filteredTools = PDF_TOOLS.filter(t => t.group === activeTab);

  return (
    <div className="space-y-6 w-full pb-12">
      <div className="flex items-center gap-4">
        {activeTool && (
          <button 
            onClick={() => setActiveTool(null)}
            className="p-2 border border-slate-100 hover:bg-slate-50 bg-white rounded-xl text-gray-500 hover:text-gray-900 transition shadow-xs"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
        )}
        <div>
          <h2 className="text-2xl md:text-3xl font-extrabold text-[#222222]">
            {activeTool ? `${activeTool.name} Workspace` : "PDF Tools"}
          </h2>
          <p className="text-[13px] text-gray-400 font-bold mt-0.5">
            {activeTool ? activeTool.desc : "Run high-performance operations on your PDF documents"}
          </p>
        </div>
      </div>

      {!activeTool ? (
        <div className="space-y-6">
          <div className="w-full bg-white border border-slate-100 rounded-2xl p-1.5 flex gap-1 shadow-xs">
            {[
              { key: "from-pdf", label: "Convert from PDF", icon: FileDown, count: PDF_TOOLS.filter(t => t.group === "from-pdf").length },
              { key: "to-pdf", label: "Convert to PDF", icon: Upload, count: PDF_TOOLS.filter(t => t.group === "to-pdf").length },
              { key: "utilities", label: "PDF Utilities", icon: Layers, count: PDF_TOOLS.filter(t => t.group === "utilities").length }
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`flex-1 py-3 px-4 rounded-xl text-[13px] font-extrabold transition-all duration-300 flex items-center justify-center gap-2.5 relative ${
                    isActive
                      ? "bg-gradient-to-b from-[#00A389]/[0.06] to-[#00A389]/[0.02] text-[#00A389] shadow-sm border border-[#00A389]/15"
                      : "text-gray-400 hover:text-gray-600 hover:bg-slate-50/80"
                  }`}
                >
                  <Icon className={`w-4 h-4 transition-all duration-300 ${isActive ? "text-[#00A389]" : "text-gray-300"}`} />
                  <span className="hidden sm:inline">{tab.label}</span>
                  <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md transition-all duration-300 ${
                    isActive ? "bg-[#00A389]/10 text-[#00A389]" : "bg-slate-100 text-gray-400"
                  }`}>{tab.count}</span>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTools.map((tool) => {
              const theme = getThemeClasses(tool.themeColor);
              return (
                <div 
                  key={tool.id}
                  onClick={() => handleSelectTool(tool)}
                  className={`bg-white border border-slate-100 p-5 rounded-2xl cursor-pointer group ${theme.hoverBorder} hover:-translate-y-0.5 transition-all duration-300 flex flex-col justify-between h-44`}
                >
                  <div>
                    <div className={`w-10 h-10 rounded-xl border flex items-center justify-center mb-4 transition-transform duration-300 group-hover:scale-105 ${theme.iconBg}`}>
                      {getToolIcon(tool.id)}
                    </div>
                    <h3 className={`font-extrabold text-gray-800 text-[15px] transition-colors ${theme.hoverText}`}>
                      {tool.name}
                    </h3>
                    <p className="text-xs text-gray-400 font-bold leading-relaxed mt-1.5">
                      {tool.desc}
                    </p>
                  </div>
                  <div className="flex justify-end pt-3">
                    <ChevronRight className={`w-4.5 h-4.5 text-gray-300 transition-transform group-hover:translate-x-0.5 ${theme.hoverText}`} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 bg-white border border-slate-100 rounded-[24px] p-6 shadow-xs space-y-6">
            <h3 className="font-extrabold text-[15px] text-gray-800 uppercase tracking-wider flex items-center gap-2 border-b border-slate-100 pb-3">
              <Sliders className="w-4.5 h-4.5 text-[#00A389]" /> Configure Job Details
            </h3>

            <div className="space-y-3">
              <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wider block">
                Source Document(s)
              </label>

              <div className="space-y-3">
                <div className="space-y-3">
                  <button
                    onClick={() => setIsPickerOpen(true)}
                    className="w-full border border-dashed border-slate-200 hover:border-[#00A389] bg-slate-50/50 hover:bg-[#e6f6f3]/10 py-6 rounded-2xl flex flex-col items-center justify-center gap-2 text-gray-400 hover:text-[#00A389] transition duration-300"
                  >
                    <Plus className="w-5 h-5 text-gray-400 hover:text-[#00A389]" />
                    <span className="text-xs font-bold uppercase tracking-wider">{getPickerLabel(activeTool)}</span>
                  </button>

                  {selectedFiles.length > 0 && (
                    <div className="border border-slate-100 rounded-xl overflow-hidden divide-y divide-slate-100">
                      {selectedFiles.map((f, i) => (
                        <div key={f.uuid} className="flex items-center justify-between p-3 bg-white hover:bg-slate-50 transition">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span className="text-xs font-bold text-gray-400 bg-slate-100 w-5 h-5 rounded-full flex items-center justify-center shrink-0">{i + 1}</span>
                            <span className="text-xs font-bold text-gray-700 truncate max-w-xs">{f.original_name}</span>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <button onClick={() => handleMoveFile(i, "up")} disabled={i === 0} className="p-1 hover:bg-slate-100 rounded text-gray-400 disabled:opacity-30"><ArrowUp className="w-3.5 h-3.5" /></button>
                            <button onClick={() => handleMoveFile(i, "down")} disabled={i === selectedFiles.length - 1} className="p-1 hover:bg-slate-100 rounded text-gray-400 disabled:opacity-30"><ArrowDown className="w-3.5 h-3.5" /></button>
                            <button onClick={() => handleRemoveMultiFile(i)} className="p-1 hover:bg-rose-50 rounded text-rose-500"><Trash2 className="w-3.5 h-3.5" /></button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {activeTool.params && activeTool.params.length > 0 && (
              <div className="space-y-4 pt-4 border-t border-slate-100">
                <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wider block">
                  Operation Parameters
                </label>
                
                <div className="grid grid-cols-1 gap-4">
                  {activeTool.params.map((p) => (
                    <div key={p.name} className="space-y-1.5">
                      <span className="text-xs font-bold text-gray-700">{p.label}</span>
                      {p.type === "select" ? (
                        <select
                          value={params[p.name] || ""}
                          onChange={(e) => handleParamChange(p.name, e.target.value)}
                          className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-100 rounded-xl text-xs text-[#222222] focus:outline-none focus:bg-white focus:border-[#00A389] transition font-bold"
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
                          className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-100 rounded-xl text-xs text-[#222222] placeholder-gray-400 focus:outline-none focus:bg-white focus:border-[#00A389] transition font-bold"
                        />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="pt-6 border-t border-slate-100 flex items-center justify-between">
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
              <div className="p-3.5 bg-rose-50 border border-rose-100 text-rose-600 rounded-xl text-xs font-bold">
                {error}
              </div>
            )}
          </div>

          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white border border-slate-100 rounded-[24px] p-6 shadow-xs">
              <h3 className="font-extrabold text-[15px] text-gray-800 uppercase tracking-wider flex items-center gap-2 border-b border-slate-100 pb-3 mb-5">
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
                  <FileText className="w-10 h-10 text-gray-200 mb-3" />
                  <p className="text-xs font-bold text-gray-700">No Operation running</p>
                  <p className="text-[11px] text-gray-400 mt-1 max-w-xs leading-relaxed font-bold">
                    Select a document, set parameters, and click "Execute Operation" to initiate sandbox tasks.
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
        category={activeTool?.pickerCategory || activeTool?.category || "pdf"}
        multi={true}
        selectedUuids={selectedFiles.map(f => f.uuid)}
      />
    </div>
  );
}
