import subprocess
import shutil
import os
import logging
from pathlib import Path
from typing import List, Optional

logger = logging.getLogger("ffmpeg")

def is_ffmpeg_available() -> bool:
    """Check if ffmpeg command line tool is installed and available."""
    return shutil.which("ffmpeg") is not None

def run_ffmpeg_cmd(cmd: List[str]) -> bool:
    """Helper function to execute FFmpeg CLI subprocess."""
    if not is_ffmpeg_available():
        raise RuntimeError("FFmpeg is not installed or not added to system PATH.")
    
    full_cmd = ["ffmpeg", "-y"] + cmd
    logger.info(f"Running FFmpeg command: {' '.join(full_cmd)}")
    
    try:
        result = subprocess.run(
            full_cmd,
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            text=True,
            check=True
        )
        return True
    except subprocess.CalledProcessError as e:
        logger.error(f"FFmpeg command failed. Command: {' '.join(e.cmd)}")
        logger.error(f"Exit code: {e.returncode}")
        logger.error(f"Stderr: {e.stderr}")
        raise RuntimeError(f"FFmpeg processing error: {e.stderr.strip().splitlines()[-1] if e.stderr else str(e)}")

# ==========================================
# Video Tools Helpers
# ==========================================

def convert_video(input_path: str, output_path: str) -> bool:
    """Convert video format (e.g., MP4, MOV, AVI, MKV, WEBM to MP4/MOV/etc.)."""
    # -c:v libx264 -c:a aac is highly compatible
    cmd = ["-i", input_path, "-c:v", "libx264", "-c:a", "aac", "-strict", "experimental", output_path]
    return run_ffmpeg_cmd(cmd)

def compress_video(input_path: str, output_path: str, crf: int = 28) -> bool:
    """Compress video using Constant Rate Factor (CRF). Lower CRF = better quality, higher CRF = higher compression."""
    # Standard CRF for x264 is 18-28. 28 is a good default for compression.
    cmd = ["-i", input_path, "-vcodec", "libx264", "-crf", str(crf), "-acodec", "aac", output_path]
    return run_ffmpeg_cmd(cmd)

def resize_video(input_path: str, output_path: str, width: int, height: int) -> bool:
    """Resize video to a specific width and height."""
    # scale filter: -vf scale=w:h. If width or height is -1, it keeps aspect ratio.
    scale_str = f"scale={width}:{height}"
    cmd = ["-i", input_path, "-vf", scale_str, "-c:a", "copy", output_path]
    return run_ffmpeg_cmd(cmd)

def change_resolution(input_path: str, output_path: str, resolution: str) -> bool:
    """Change video resolution (e.g. '1280x720', '1920x1080', '640x480')."""
    try:
        w, h = map(int, resolution.lower().split("x"))
    except ValueError:
        raise ValueError("Resolution must be in the format WxH (e.g., 1280x720).")
    return resize_video(input_path, output_path, w, h)

def trim_video(input_path: str, output_path: str, start_time: str, duration: Optional[str] = None, end_time: Optional[str] = None) -> bool:
    """
    Trim video.
    start_time: HH:MM:SS or SS.ms
    duration: seconds or HH:MM:SS (mutually exclusive with end_time)
    end_time: HH:MM:SS or SS.ms
    """
    cmd = ["-ss", start_time, "-i", input_path]
    if duration:
        cmd += ["-t", duration]
    elif end_time:
        cmd += ["-to", end_time]
    
    # -c copy does fast direct stream copy (no re-encoding), but might not align on keyframes
    # For precise cutting, we re-encode
    cmd += ["-c:v", "libx264", "-c:a", "aac", output_path]
    return run_ffmpeg_cmd(cmd)

def merge_videos(input_paths: List[str], output_path: str) -> bool:
    """Merge/Concatenate multiple videos of the same format."""
    if not input_paths:
        raise ValueError("No input files provided for merging.")
    
    # Create temp text file for concat demuxer
    temp_list_file = Path(output_path).parent / "concat_list.txt"
    try:
        with open(temp_list_file, "w", encoding="utf-8") as f:
            for path in input_paths:
                # Absolute path with forward slashes is safest for FFmpeg
                abs_path = os.path.abspath(path).replace("\\", "/")
                f.write(f"file '{abs_path}'\n")
        
        cmd = ["-f", "concat", "-safe", "0", "-i", str(temp_list_file), "-c", "copy", output_path]
        success = run_ffmpeg_cmd(cmd)
        return success
    finally:
        if temp_list_file.exists():
            os.remove(temp_list_file)

def rotate_video(input_path: str, output_path: str, direction: str) -> bool:
    """
    Rotate video.
    direction: '90_cw' (90 degrees clockwise), '90_ccw' (90 degrees counter-clockwise), '180' (180 degrees)
    """
    # transposition filter: transpose=1 (90 degrees clockwise), transpose=2 (90 ccw), transpose=3 (90 cw & vertical flip), etc.
    # 180 degrees can be done via vflip,hflip or scale=-1:-1 or transpose=1,transpose=1
    if direction == "90_cw":
        vf = "transpose=1"
    elif direction == "90_ccw":
        vf = "transpose=2"
    elif direction == "180":
        vf = "transpose=1,transpose=1"
    else:
        raise ValueError("Invalid direction. Use '90_cw', '90_ccw', or '180'.")
    
    cmd = ["-i", input_path, "-vf", vf, "-c:a", "copy", output_path]
    return run_ffmpeg_cmd(cmd)

def extract_audio(input_path: str, output_path: str) -> bool:
    """Extract audio from video file."""
    # Save as mp3 or wav based on output extension
    cmd = ["-i", input_path, "-vn", "-acodec", "libmp3lame" if output_path.endswith(".mp3") else "pcm_s16le", output_path]
    return run_ffmpeg_cmd(cmd)

def generate_gif(input_path: str, output_path: str, start_time: str = "00:00:00", duration: str = "3", fps: int = 10, width: int = 480) -> bool:
    """Generate animated GIF from a portion of video."""
    # Uses a high-quality two-pass palette filter
    palette = Path(output_path).parent / "palette.png"
    try:
        filters = f"fps={fps},scale={width}:-1:flags=lanczos"
        
        # Pass 1: Generate palette
        run_ffmpeg_cmd([
            "-ss", start_time, "-t", duration, "-i", input_path,
            "-vf", f"{filters},palettegen", palette
        ])
        
        # Pass 2: Generate GIF using palette
        run_ffmpeg_cmd([
            "-ss", start_time, "-t", duration, "-i", input_path,
            "-i", str(palette), "-filter_complex", f"{filters}[x];[x][1:v]paletteuse", output_path
        ])
        return True
    finally:
        if palette.exists():
            os.remove(palette)

def extract_thumbnail(input_path: str, output_path: str, time_offset: str = "00:00:01") -> bool:
    """Extract a single frame/thumbnail from video at specific time offset."""
    cmd = ["-ss", time_offset, "-i", input_path, "-vframes", "1", "-q:v", "2", output_path]
    return run_ffmpeg_cmd(cmd)

# ==========================================
# Audio Tools Helpers
# ==========================================

def convert_audio(input_path: str, output_path: str) -> bool:
    """Convert audio format (e.g., MP3, WAV, AAC, OGG, FLAC)."""
    cmd = ["-i", input_path, output_path]
    return run_ffmpeg_cmd(cmd)

def compress_audio(input_path: str, output_path: str, bitrate: str = "128k") -> bool:
    """Compress audio by adjusting bitrate (e.g. '64k', '128k', '192k')."""
    cmd = ["-i", input_path, "-ab", bitrate, output_path]
    return run_ffmpeg_cmd(cmd)

def trim_audio(input_path: str, output_path: str, start_time: str, duration: Optional[str] = None, end_time: Optional[str] = None) -> bool:
    """Trim audio file."""
    cmd = ["-ss", start_time, "-i", input_path]
    if duration:
        cmd += ["-t", duration]
    elif end_time:
        cmd += ["-to", end_time]
    
    cmd += ["-acodec", "copy" if output_path.split(".")[-1] == input_path.split(".")[-1] else "libmp3lame", output_path]
    return run_ffmpeg_cmd(cmd)

def merge_audios(input_paths: List[str], output_path: str) -> bool:
    """Merge/Concatenate multiple audio files."""
    if not input_paths:
        raise ValueError("No input files provided for merging.")
    
    # Create temp text file for concat demuxer
    temp_list_file = Path(output_path).parent / "concat_audio_list.txt"
    try:
        with open(temp_list_file, "w", encoding="utf-8") as f:
            for path in input_paths:
                abs_path = os.path.abspath(path).replace("\\", "/")
                f.write(f"file '{abs_path}'\n")
        
        cmd = ["-f", "concat", "-safe", "0", "-i", str(temp_list_file), "-c", "copy", output_path]
        success = run_ffmpeg_cmd(cmd)
        return success
    except Exception as e:
        logger.warning(f"Fast stream-copy audio concat failed, attempting re-encoding. Error: {e}")
        # Fallback to filter concat if audio formats differ in sample rate/channels
        inputs = []
        for p in input_paths:
            inputs += ["-i", p]
        
        filter_str = f"concat=n={len(input_paths)}:v=0:a=1[a]"
        cmd = inputs + ["-filter_complex", filter_str, "-map", "[a]", output_path]
        return run_ffmpeg_cmd(cmd)
    finally:
        if temp_list_file.exists():
            os.remove(temp_list_file)
