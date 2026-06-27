"use client";

import React, { useEffect, useState } from "react";
import api from "@/lib/api";
import { 
  Loader2, 
  CheckCircle, 
  XCircle, 
  Clock, 
  Download, 
  FileText, 
  RefreshCw
} from "lucide-react";

export default function JobStatusTracker({ jobUuid, jobUuids, onReset }) {
  const uuids = jobUuids || (jobUuid ? [jobUuid] : []);
  const [jobsData, setJobsData] = useState({});
  const [loading, setLoading] = useState(true);
  const [errors, setErrors] = useState({});
  const [secondsElapsed, setSecondsElapsed] = useState(0);

  useEffect(() => {
    if (uuids.length === 0) return;

    setLoading(true);
    setErrors({});
    setSecondsElapsed(0);
    setJobsData({});

    let timer;
    let pollInterval;

    const fetchAllJobsStatus = async () => {
      let allCompleted = true;
      const updatedData = { ...jobsData };
      const updatedErrors = { ...errors };

      await Promise.all(
        uuids.map(async (uuid) => {
          // If already completed or failed, skip polling for this uuid
          if (jobsData[uuid] && (jobsData[uuid].status === "Completed" || jobsData[uuid].status === "Failed")) {
            return;
          }

          try {
            const res = await api.get(`/jobs/${uuid}`);
            const currentJob = res.data;
            updatedData[uuid] = currentJob;

            if (currentJob.status !== "Completed" && currentJob.status !== "Failed") {
              allCompleted = false;
            }
          } catch (err) {
            updatedErrors[uuid] = err.response?.data?.detail || "Failed to retrieve job status.";
            // Consider failed if fetch error occurs
            updatedData[uuid] = { status: "Failed", error_message: updatedErrors[uuid] };
          }
        })
      );

      setJobsData(updatedData);
      setErrors(updatedErrors);

      // Check if overall finished
      const activeUuids = uuids.filter(uuid => {
        const status = updatedData[uuid]?.status;
        return status !== "Completed" && status !== "Failed";
      });

      if (activeUuids.length === 0) {
        clearInterval(pollInterval);
        clearInterval(timer);
        setLoading(false);
      }
    };

    // Initial fetch
    fetchAllJobsStatus();

    // Start timer for duration
    timer = setInterval(() => {
      setSecondsElapsed((prev) => prev + 1);
    }, 1000);

    // Poll every 1.5 seconds
    pollInterval = setInterval(fetchAllJobsStatus, 1500);

    return () => {
      clearInterval(pollInterval);
      clearInterval(timer);
    };
  }, [JSON.stringify(uuids)]);

  const formatBytes = (bytes, decimals = 1) => {
    if (!bytes) return "0 Bytes";
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + " " + sizes[i];
  };

  const getJobProgress = (job) => {
    if (!job) return 0;
    if (job.status === "Completed") return 100;
    if (job.status === "Failed") return 0;
    if (job.status === "Processing") return Math.min(95, Math.floor((secondsElapsed / 10) * 100));
    if (job.status === "Pending") return 5;
    return 0;
  };

  // Compute overall progress
  const totalJobs = uuids.length;
  const overallProgress = totalJobs > 0 
    ? Math.floor(uuids.reduce((acc, uuid) => acc + getJobProgress(jobsData[uuid]), 0) / totalJobs)
    : 0;

  const handleDownload = async (asset) => {
    try {
      const res = await api.get(`/assets/${asset.uuid}/download`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', asset.original_name);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      console.error("Failed to download file:", err);
      alert("Error downloading physical file. It might have been cleared.");
    }
  };

  return (
    <div className="glass-card p-6 rounded-2xl border border-zinc-200/80 bg-white/50 shadow-xl space-y-6 animate-in fade-in zoom-in-95 duration-200">
      
      {/* Top Status Banner */}
      <div className="flex items-center justify-between pb-4 border-b border-zinc-200">
        <div>
          <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider block">Job Monitor</span>
          <span className="text-[11px] font-mono text-zinc-950 mt-1 block">
            {totalJobs === 1 ? `UUID: ${uuids[0]}` : `Batch Job (${totalJobs} files)`}
          </span>
        </div>
        
        <div className="text-right">
          <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider block">Duration</span>
          <span className="text-xs text-zinc-950 font-bold mt-1 block">
            {secondsElapsed}s
          </span>
        </div>
      </div>

      {/* Main Progress Indicator */}
      <div className="space-y-2">
        <div className="flex justify-between items-center text-xs font-bold text-zinc-900">
          <span>Overall Conversion Progress</span>
          <span>{overallProgress}%</span>
        </div>
        <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden relative border border-slate-200/50">
          <div 
            className="bg-[#00A389] h-2.5 rounded-full transition-all duration-500 ease-out shadow-[0_0_8px_rgba(0,163,137,0.5)]" 
            style={{ width: `${overallProgress}%` }}
          />
        </div>
      </div>

      {/* List of Jobs */}
      <div className="space-y-4 max-h-[280px] overflow-y-auto pr-1">
        {uuids.map((uuid, index) => {
          const job = jobsData[uuid];
          const status = job?.status || "Pending";
          const progress = getJobProgress(job);

          return (
            <div key={uuid} className="p-3.5 rounded-xl border border-zinc-200 bg-white shadow-xs space-y-2.5">
              <div className="flex items-center justify-between gap-3 min-w-0">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="p-2 bg-slate-100 text-zinc-900 rounded-lg shrink-0">
                    <FileText className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-zinc-950 truncate max-w-[200px]">
                      {job?.source_asset?.original_name || `File ${index + 1}`}
                    </p>
                    <span className="text-[9px] text-zinc-500 font-semibold block mt-0.5">
                      Status: {status}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {status === "Pending" && <Clock className="w-4 h-4 text-zinc-400 animate-pulse" />}
                  {status === "Processing" && <Loader2 className="w-4 h-4 text-[#00A389] animate-spin" />}
                  {status === "Failed" && <XCircle className="w-4 h-4 text-rose-500" />}
                  {status === "Completed" && <CheckCircle className="w-4 h-4 text-emerald-500" />}

                  {status === "Completed" && job?.target_asset && (
                    <button
                      onClick={() => handleDownload(job.target_asset)}
                      className="p-1.5 bg-[#00A389]/10 hover:bg-[#00A389]/20 text-[#00A389] rounded-lg transition"
                      title="Download File"
                    >
                      <Download className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Individual job micro-progress bar */}
              {status !== "Completed" && status !== "Failed" && (
                <div className="w-full bg-slate-100 rounded-full h-1 overflow-hidden">
                  <div 
                    className="bg-[#00A389] h-1 rounded-full transition-all duration-300"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              )}

              {status === "Failed" && (
                <p className="text-[10px] text-rose-500 font-mono leading-relaxed bg-rose-50 p-2 rounded-lg border border-rose-100">
                  Error: {job?.error_message || "An unknown conversion error occurred."}
                </p>
              )}
            </div>
          );
        })}
      </div>

      {/* Action Footer */}
      {!loading && onReset && (
        <div className="pt-4 border-t border-zinc-200 flex justify-end gap-2.5">
          <button
            onClick={onReset}
            className="w-full py-3 bg-zinc-950 hover:bg-zinc-900 hover:text-white text-zinc-100 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-sm"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Run Another Operation
          </button>
        </div>
      )}

    </div>
  );
}
