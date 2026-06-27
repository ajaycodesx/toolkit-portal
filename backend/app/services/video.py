from typing import List, Optional
from app.core import ffmpeg

class VideoService:
    @staticmethod
    def convert(input_path: str, output_path: str) -> bool:
        return ffmpeg.convert_video(input_path, output_path)

    @staticmethod
    def compress(input_path: str, output_path: str, crf: int = 28) -> bool:
        return ffmpeg.compress_video(input_path, output_path, crf)

    @staticmethod
    def resize(input_path: str, output_path: str, width: int, height: int) -> bool:
        return ffmpeg.resize_video(input_path, output_path, width, height)

    @staticmethod
    def change_resolution(input_path: str, output_path: str, resolution: str) -> bool:
        return ffmpeg.change_resolution(input_path, output_path, resolution)

    @staticmethod
    def trim(input_path: str, output_path: str, start_time: str, duration: Optional[str] = None, end_time: Optional[str] = None) -> bool:
        return ffmpeg.trim_video(input_path, output_path, start_time, duration, end_time)

    @staticmethod
    def merge(input_paths: List[str], output_path: str) -> bool:
        return ffmpeg.merge_videos(input_paths, output_path)

    @staticmethod
    def rotate(input_path: str, output_path: str, direction: str) -> bool:
        return ffmpeg.rotate_video(input_path, output_path, direction)

    @staticmethod
    def extract_audio(input_path: str, output_path: str) -> bool:
        return ffmpeg.extract_audio(input_path, output_path)

    @staticmethod
    def generate_gif(input_path: str, output_path: str, start_time: str = "00:00:00", duration: str = "3", fps: int = 10, width: int = 480) -> bool:
        return ffmpeg.generate_gif(input_path, output_path, start_time, duration, fps, width)

    @staticmethod
    def extract_thumbnail(input_path: str, output_path: str, time_offset: str = "00:00:01") -> bool:
        return ffmpeg.extract_thumbnail(input_path, output_path, time_offset)
