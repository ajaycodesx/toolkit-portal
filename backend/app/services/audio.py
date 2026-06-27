from typing import List, Optional
from app.core import ffmpeg

class AudioService:
    @staticmethod
    def convert(input_path: str, output_path: str) -> bool:
        return ffmpeg.convert_audio(input_path, output_path)

    @staticmethod
    def compress(input_path: str, output_path: str, bitrate: str = "128k") -> bool:
        return ffmpeg.compress_audio(input_path, output_path, bitrate)

    @staticmethod
    def trim(input_path: str, output_path: str, start_time: str, duration: Optional[str] = None, end_time: Optional[str] = None) -> bool:
        return ffmpeg.trim_audio(input_path, output_path, start_time, duration, end_time)

    @staticmethod
    def merge(input_paths: List[str], output_path: str) -> bool:
        return ffmpeg.merge_audios(input_paths, output_path)

    @staticmethod
    def split(input_path: str, output_dir: str, duration_sec: int) -> List[str]:
        """
        Splits an audio file into chunks of duration_sec seconds.
        """
        # We can implement split by invoking ffmpeg segment muxer
        # ffmpeg -i input.mp3 -f segment -segment_time 30 -c copy output_%03d.mp3
        import shutil
        import os
        from pathlib import Path
        
        if not ffmpeg.is_ffmpeg_available():
            raise RuntimeError("FFmpeg is required for splitting audio files.")
            
        ext = Path(input_path).suffix.lower()
        output_pattern = os.path.join(output_dir, f"chunk_%03d{ext}")
        os.makedirs(output_dir, exist_ok=True)
        
        cmd = [
            "-i", input_path, 
            "-f", "segment", 
            "-segment_time", str(duration_sec), 
            "-c", "copy" if ext == ".mp3" else "libmp3lame", # Stream copy if MP3, otherwise transcode
            output_pattern
        ]
        
        ffmpeg.run_ffmpeg_cmd(cmd)
        
        # Collect all generated segment files
        output_files = sorted([str(p) for p in Path(output_dir).glob(f"chunk_*")])
        return output_files
