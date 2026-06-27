import os
import time
import uuid
import logging
import shutil
from pathlib import Path
from datetime import datetime
from concurrent.futures import ThreadPoolExecutor
from sqlalchemy.orm import Session
from typing import Optional, Dict, Any, List
from app.core.config import settings
from app.core.database import SessionLocal
from app.models.asset import Asset
from app.repositories.job import JobRepository
from app.repositories.asset import AssetRepository
from app.schemas.job import ConversionJobCreate, ConversionJobUpdate
from app.services.asset import AssetService
from app.services.pdf import PDFService
from app.services.image import ImageService
from app.services.video import VideoService
from app.services.audio import AudioService

logger = logging.getLogger("job_runner")
# Global ThreadPoolExecutor for background jobs
job_executor = ThreadPoolExecutor(max_workers=4)

class JobService:
    @staticmethod
    def create_job(db: Session, user_id: int, tool_category: str, tool_type: str, source_asset_id: Optional[int] = None) -> Any:
        job_uuid = str(uuid.uuid4())
        job_in = ConversionJobCreate(
            uuid=job_uuid,
            user_id=user_id,
            tool_category=tool_category,
            tool_type=tool_type,
            source_asset_id=source_asset_id,
            status="Pending"
        )
        return JobRepository.create(db, job_in)

    @classmethod
    def start_background_job(cls, job_uuid: str, params: Dict[str, Any]):
        """Submits the job execution to the background ThreadPoolExecutor."""
        job_executor.submit(cls.execute_job_task, job_uuid, params)

    @classmethod
    def execute_job_task(cls, job_uuid: str, params: Dict[str, Any]):
        """
        Background task execution wrapper. Sets up a fresh database session,
        runs the tool processing, handles result asset registration and updates status.
        """
        db = SessionLocal()
        job = JobRepository.get_by_uuid(db, job_uuid)
        if not job:
            db.close()
            return
            
        logger.info(f"Starting job task: UUID={job_uuid}, Type={job.tool_type}")
        
        # Update job status to Processing
        start_time = time.time()
        JobRepository.update(db, job, ConversionJobUpdate(
            status="Processing",
            started_at=datetime.utcnow()
        ))
        
        try:
            # Get parent/source asset
            source_asset = None
            if job.source_asset_id:
                source_asset = AssetRepository.get_by_id(db, job.source_asset_id)
                
            # Perform conversion/manipulation
            target_asset = cls.process_tool(db, job, source_asset, params)
            
            processing_time = time.time() - start_time
            JobRepository.update(db, job, ConversionJobUpdate(
                status="Completed",
                target_asset_id=target_asset.id if target_asset else None,
                completed_at=datetime.utcnow(),
                processing_time=processing_time
            ))
            logger.info(f"Completed job task successfully: UUID={job_uuid} in {processing_time:.2f}s")
            
        except Exception as e:
            processing_time = time.time() - start_time
            error_msg = str(e)
            logger.error(f"Failed job task: UUID={job_uuid}. Error: {error_msg}")
            JobRepository.update(db, job, ConversionJobUpdate(
                status="Failed",
                error_message=error_msg,
                completed_at=datetime.utcnow(),
                processing_time=processing_time
            ))
        finally:
            db.close()

    @classmethod
    def process_tool(cls, db: Session, job: Any, source_asset: Optional[Any], params: Dict[str, Any]) -> Optional[Any]:
        """
        Router that executes the specific operation and returns the resulting asset.
        """
        tool_type = job.tool_type.lower()
        tool_cat = job.tool_category.lower()
        
        # Prepare output path in chronological folders
        now = datetime.now()
        out_category = "pdf" if tool_cat == "pdf" else ("images" if tool_cat == "image" else ("videos" if tool_cat == "video" else "audio"))
        out_dir = Path(settings.UPLOAD_PATH) / out_category / now.strftime("%Y/%m/%d")
        out_dir.mkdir(parents=True, exist_ok=True)
        
        out_uuid = str(uuid.uuid4())
        
        # ----------------------------------------------------
        # PDF Tools
        # ----------------------------------------------------
        if tool_cat == "pdf":
            if not source_asset and tool_type not in ["merge_pdf", "image_to_pdf"]:
                raise ValueError("Source asset is required for this operation.")
                
            if tool_type == "pdf_to_word":
                out_path = str(out_dir / f"{out_uuid}_converted.docx")
                PDFService.pdf_to_word(source_asset.file_path, out_path)
                return AssetService.create_derived_asset(
                    db, source_asset, out_path, "pdf", "converted", 
                    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
                    f"{Path(source_asset.original_name).stem}.docx", job.user_id
                )
                
            elif tool_type == "pdf_to_excel":
                out_path = str(out_dir / f"{out_uuid}_converted.xlsx")
                PDFService.pdf_to_excel(source_asset.file_path, out_path)
                return AssetService.create_derived_asset(
                    db, source_asset, out_path, "pdf", "converted",
                    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                    f"{Path(source_asset.original_name).stem}.xlsx", job.user_id
                )
                
            elif tool_type == "pdf_to_powerpoint":
                out_path = str(out_dir / f"{out_uuid}_converted.pptx")
                PDFService.pdf_to_powerpoint(source_asset.file_path, out_path)
                return AssetService.create_derived_asset(
                    db, source_asset, out_path, "pdf", "converted",
                    "application/vnd.openxmlformats-officedocument.presentationml.presentation",
                    f"{Path(source_asset.original_name).stem}.pptx", job.user_id
                )
                
            elif tool_type == "pdf_to_image":
                # Returns multi images - we zip them up as child asset
                image_format = params.get("format", "png")
                pages_dir = out_dir / f"{out_uuid}_pages"
                pages = PDFService.pdf_to_image(source_asset.file_path, str(pages_dir), image_format)
                
                # Zip the output directory
                zip_path = out_dir / f"{out_uuid}_images.zip"
                shutil.make_archive(str(zip_path.with_suffix("")), 'zip', str(pages_dir))
                
                # Clean up extracted temp pages folder
                shutil.rmtree(pages_dir)
                
                return AssetService.create_derived_asset(
                    db, source_asset, str(zip_path), "pdf", "converted",
                    "application/zip", f"{Path(source_asset.original_name).stem}_images.zip", job.user_id
                )
                
            elif tool_type == "word_to_pdf":
                out_path = str(out_dir / f"{out_uuid}_converted.pdf")
                PDFService.word_to_pdf(source_asset.file_path, out_path)
                return AssetService.create_derived_asset(
                    db, source_asset, out_path, "pdf", "converted", "application/pdf",
                    f"{Path(source_asset.original_name).stem}.pdf", job.user_id
                )
                
            elif tool_type == "excel_to_pdf":
                out_path = str(out_dir / f"{out_uuid}_converted.pdf")
                PDFService.excel_to_pdf(source_asset.file_path, out_path)
                return AssetService.create_derived_asset(
                    db, source_asset, out_path, "pdf", "converted", "application/pdf",
                    f"{Path(source_asset.original_name).stem}.pdf", job.user_id
                )
                
            elif tool_type == "powerpoint_to_pdf":
                out_path = str(out_dir / f"{out_uuid}_converted.pdf")
                PDFService.powerpoint_to_pdf(source_asset.file_path, out_path)
                return AssetService.create_derived_asset(
                    db, source_asset, out_path, "pdf", "converted", "application/pdf",
                    f"{Path(source_asset.original_name).stem}.pdf", job.user_id
                )
                
            elif tool_type == "merge_pdf":
                # Needs multiple input asset UUIDs/IDs
                asset_ids = params.get("asset_ids", [])
                source_assets = db.query(Asset).filter(Asset.id.in_(asset_ids)).all()
                # Sort according to the specified array order
                asset_dict = {a.id: a for a in source_assets}
                sorted_assets = [asset_dict[aid] for aid in asset_ids if aid in asset_dict]
                
                input_paths = [a.file_path for a in sorted_assets]
                out_path = str(out_dir / f"{out_uuid}_merged.pdf")
                
                PDFService.merge_pdfs(input_paths, out_path)
                
                # Save as child of the first asset
                parent = sorted_assets[0]
                derived = AssetService.create_derived_asset(
                    db, parent, out_path, "pdf", "merged", "application/pdf",
                    "merged_document.pdf", job.user_id
                )
                
                # Add relations for others
                for sibling in sorted_assets[1:]:
                    AssetRepository.create_relation(db, sibling.id, derived.id, "merged")
                return derived
                
            elif tool_type == "split_pdf":
                pages_dir = out_dir / f"{out_uuid}_split"
                pages = PDFService.split_pdf(source_asset.file_path, str(pages_dir))
                
                zip_path = out_dir / f"{out_uuid}_split.zip"
                shutil.make_archive(str(zip_path.with_suffix("")), 'zip', str(pages_dir))
                shutil.rmtree(pages_dir)
                
                return AssetService.create_derived_asset(
                    db, source_asset, str(zip_path), "pdf", "split", "application/zip",
                    f"{Path(source_asset.original_name).stem}_pages.zip", job.user_id
                )
                
            elif tool_type == "compress_pdf":
                out_path = str(out_dir / f"{out_uuid}_compressed.pdf")
                PDFService.compress_pdf(source_asset.file_path, out_path)
                return AssetService.create_derived_asset(
                    db, source_asset, out_path, "pdf", "compressed", "application/pdf",
                    f"{Path(source_asset.original_name).stem}_compressed.pdf", job.user_id
                )
                
            elif tool_type == "rotate_pdf":
                rotation = int(params.get("rotation", 90))
                out_path = str(out_dir / f"{out_uuid}_rotated.pdf")
                PDFService.rotate_pdf(source_asset.file_path, out_path, rotation)
                return AssetService.create_derived_asset(
                    db, source_asset, out_path, "pdf", "rotated", "application/pdf",
                    source_asset.original_name, job.user_id
                )
                
            elif tool_type == "reorder_pages":
                page_order = params.get("page_order", []) # 0-indexed list
                out_path = str(out_dir / f"{out_uuid}_reordered.pdf")
                PDFService.reorder_pages(source_asset.file_path, out_path, page_order)
                return AssetService.create_derived_asset(
                    db, source_asset, out_path, "pdf", "reordered", "application/pdf",
                    source_asset.original_name, job.user_id
                )
                
            elif tool_type == "delete_pages":
                pages_to_delete = params.get("pages_to_delete", []) # 0-indexed list
                out_path = str(out_dir / f"{out_uuid}_modified.pdf")
                PDFService.delete_pages(source_asset.file_path, out_path, pages_to_delete)
                return AssetService.create_derived_asset(
                    db, source_asset, out_path, "pdf", "page_deleted", "application/pdf",
                    source_asset.original_name, job.user_id
                )
                
            elif tool_type == "extract_pages":
                pages_to_extract = params.get("pages_to_extract", []) # 0-indexed list
                out_path = str(out_dir / f"{out_uuid}_extracted.pdf")
                PDFService.extract_pages(source_asset.file_path, out_path, pages_to_extract)
                return AssetService.create_derived_asset(
                    db, source_asset, out_path, "pdf", "extracted", "application/pdf",
                    f"{Path(source_asset.original_name).stem}_extracted.pdf", job.user_id
                )
                
            elif tool_type == "protect_pdf":
                password = params.get("password", "")
                out_path = str(out_dir / f"{out_uuid}_protected.pdf")
                PDFService.protect_pdf(source_asset.file_path, out_path, password)
                return AssetService.create_derived_asset(
                    db, source_asset, out_path, "pdf", "protected", "application/pdf",
                    source_asset.original_name, job.user_id
                )
                
            elif tool_type == "unlock_pdf":
                password = params.get("password", "")
                out_path = str(out_dir / f"{out_uuid}_unlocked.pdf")
                PDFService.unlock_pdf(source_asset.file_path, out_path, password)
                return AssetService.create_derived_asset(
                    db, source_asset, out_path, "pdf", "unlocked", "application/pdf",
                    source_asset.original_name, job.user_id
                )
                
            elif tool_type == "watermark_pdf":
                watermark_text = params.get("watermark_text", "MarketBytes")
                out_path = str(out_dir / f"{out_uuid}_watermarked.pdf")
                PDFService.watermark_pdf(source_asset.file_path, out_path, watermark_text)
                return AssetService.create_derived_asset(
                    db, source_asset, out_path, "pdf", "watermarked", "application/pdf",
                    source_asset.original_name, job.user_id
                )
                
            elif tool_type == "ocr_pdf":
                lang = params.get("lang", "eng")
                out_path = str(out_dir / f"{out_uuid}_ocr.pdf")
                PDFService.ocr_pdf(source_asset.file_path, out_path, lang)
                return AssetService.create_derived_asset(
                    db, source_asset, out_path, "pdf", "ocr", "application/pdf",
                    f"{Path(source_asset.original_name).stem}_ocr.pdf", job.user_id
                )
                
            elif tool_type == "image_to_pdf":
                asset_ids = params.get("asset_ids", [])
                source_assets = db.query(Asset).filter(Asset.id.in_(asset_ids)).all()
                asset_dict = {a.id: a for a in source_assets}
                sorted_assets = [asset_dict[aid] for aid in asset_ids if aid in asset_dict]
                
                input_paths = [a.file_path for a in sorted_assets]
                out_path = str(out_dir / f"{out_uuid}_images.pdf")
                
                PDFService.image_to_pdf(input_paths, out_path)
                
                parent = sorted_assets[0]
                derived = AssetService.create_derived_asset(
                    db, parent, out_path, "pdf", "converted", "application/pdf",
                    "images_converted.pdf", job.user_id
                )
                for sibling in sorted_assets[1:]:
                    AssetRepository.create_relation(db, sibling.id, derived.id, "converted")
                return derived

        # ----------------------------------------------------
        # Image Tools
        # ----------------------------------------------------
        elif tool_cat == "image":
            if not source_asset:
                raise ValueError("Source asset is required for image operations.")
                
            if tool_type in ["jpg_to_png", "png_to_jpg", "webp_to_jpg", "webp_to_png", "bmp_to_jpg", "tiff_to_jpg", "svg_to_png"]:
                target_format = tool_type.split("_to_")[-1] # "png" or "jpg"
                mime_map = {"png": "image/png", "jpg": "image/jpeg", "jpeg": "image/jpeg"}
                mime = mime_map.get(target_format, "image/png")
                
                out_path = str(out_dir / f"{out_uuid}_converted.{target_format}")
                ImageService.convert_format(source_asset.file_path, out_path)
                return AssetService.create_derived_asset(
                    db, source_asset, out_path, "images", "converted", mime,
                    f"{Path(source_asset.original_name).stem}.{target_format}", job.user_id
                )
                
            elif tool_type == "compress_image":
                quality = int(params.get("quality", 70))
                ext = Path(source_asset.file_name).suffix.lower()
                out_path = str(out_dir / f"{out_uuid}_compressed{ext}")
                ImageService.compress_image(source_asset.file_path, out_path, quality)
                return AssetService.create_derived_asset(
                    db, source_asset, out_path, "images", "compressed", source_asset.mime_type,
                    f"{Path(source_asset.original_name).stem}_compressed{ext}", job.user_id
                )
                
            elif tool_type == "resize_image":
                w = int(params.get("width", 800))
                h = int(params.get("height", 600))
                ext = Path(source_asset.file_name).suffix.lower()
                out_path = str(out_dir / f"{out_uuid}_resized{ext}")
                ImageService.resize_image(source_asset.file_path, out_path, w, h)
                return AssetService.create_derived_asset(
                    db, source_asset, out_path, "images", "resized", source_asset.mime_type,
                    source_asset.original_name, job.user_id
                )
                
            elif tool_type == "crop_image":
                left = int(params.get("left", 0))
                top = int(params.get("top", 0))
                right = int(params.get("right", 100))
                bottom = int(params.get("bottom", 100))
                ext = Path(source_asset.file_name).suffix.lower()
                out_path = str(out_dir / f"{out_uuid}_cropped{ext}")
                ImageService.crop_image(source_asset.file_path, out_path, left, top, right, bottom)
                return AssetService.create_derived_asset(
                    db, source_asset, out_path, "images", "cropped", source_asset.mime_type,
                    source_asset.original_name, job.user_id
                )
                
            elif tool_type == "rotate_image":
                degrees = float(params.get("degrees", 90))
                ext = Path(source_asset.file_name).suffix.lower()
                out_path = str(out_dir / f"{out_uuid}_rotated{ext}")
                ImageService.rotate_image(source_asset.file_path, out_path, degrees)
                return AssetService.create_derived_asset(
                    db, source_asset, out_path, "images", "rotated", source_asset.mime_type,
                    source_asset.original_name, job.user_id
                )
                
            elif tool_type == "remove_background":
                out_path = str(out_dir / f"{out_uuid}_nobg.png")
                ImageService.remove_background(source_asset.file_path, out_path)
                return AssetService.create_derived_asset(
                    db, source_asset, out_path, "images", "no_background", "image/png",
                    f"{Path(source_asset.original_name).stem}_nobg.png", job.user_id
                )
                
            elif tool_type == "add_watermark":
                watermark_text = params.get("watermark_text", "MarketBytes")
                ext = Path(source_asset.file_name).suffix.lower()
                out_path = str(out_dir / f"{out_uuid}_watermarked{ext}")
                ImageService.add_watermark(source_asset.file_path, out_path, watermark_text)
                return AssetService.create_derived_asset(
                    db, source_asset, out_path, "images", "watermarked", source_asset.mime_type,
                    source_asset.original_name, job.user_id
                )
                
            elif tool_type == "convert_to_grayscale":
                ext = Path(source_asset.file_name).suffix.lower()
                out_path = str(out_dir / f"{out_uuid}_gray{ext}")
                ImageService.convert_to_grayscale(source_asset.file_path, out_path)
                return AssetService.create_derived_asset(
                    db, source_asset, out_path, "images", "grayscale", source_asset.mime_type,
                    f"{Path(source_asset.original_name).stem}_gray{ext}", job.user_id
                )

        # ----------------------------------------------------
        # Video Tools
        # ----------------------------------------------------
        elif tool_cat == "video":
            if not source_asset and tool_type != "merge_videos":
                raise ValueError("Source asset is required for video operations.")
                
            if tool_type in ["mp4_to_mov", "mov_to_mp4", "avi_to_mp4", "mkv_to_mp4", "webm_to_mp4"]:
                target_format = tool_type.split("_to_")[-1] # "mp4" or "mov"
                out_path = str(out_dir / f"{out_uuid}_converted.{target_format}")
                VideoService.convert(source_asset.file_path, out_path)
                return AssetService.create_derived_asset(
                    db, source_asset, out_path, "videos", "converted", f"video/{target_format}",
                    f"{Path(source_asset.original_name).stem}.{target_format}", job.user_id
                )
                
            elif tool_type == "compress_video":
                crf = int(params.get("crf", 28))
                out_path = str(out_dir / f"{out_uuid}_compressed.mp4")
                VideoService.compress(source_asset.file_path, out_path, crf)
                return AssetService.create_derived_asset(
                    db, source_asset, out_path, "videos", "compressed", "video/mp4",
                    f"{Path(source_asset.original_name).stem}_compressed.mp4", job.user_id
                )
                
            elif tool_type == "resize_video":
                w = int(params.get("width", 640))
                h = int(params.get("height", 480))
                out_path = str(out_dir / f"{out_uuid}_resized.mp4")
                VideoService.resize(source_asset.file_path, out_path, w, h)
                return AssetService.create_derived_asset(
                    db, source_asset, out_path, "videos", "resized", "video/mp4",
                    source_asset.original_name, job.user_id
                )
                
            elif tool_type == "change_resolution":
                resolution = params.get("resolution", "1280x720")
                out_path = str(out_dir / f"{out_uuid}_resolution.mp4")
                VideoService.change_resolution(source_asset.file_path, out_path, resolution)
                return AssetService.create_derived_asset(
                    db, source_asset, out_path, "videos", "resolution_changed", "video/mp4",
                    source_asset.original_name, job.user_id
                )
                
            elif tool_type == "trim_video" or tool_type == "cut_video":
                start = params.get("start_time", "00:00:00")
                duration = params.get("duration")
                end = params.get("end_time")
                out_path = str(out_dir / f"{out_uuid}_trimmed.mp4")
                VideoService.trim(source_asset.file_path, out_path, start, duration, end)
                return AssetService.create_derived_asset(
                    db, source_asset, out_path, "videos", "trimmed", "video/mp4",
                    f"{Path(source_asset.original_name).stem}_trimmed.mp4", job.user_id
                )
                
            elif tool_type == "merge_videos":
                asset_ids = params.get("asset_ids", [])
                source_assets = db.query(Asset).filter(Asset.id.in_(asset_ids)).all()
                asset_dict = {a.id: a for a in source_assets}
                sorted_assets = [asset_dict[aid] for aid in asset_ids if aid in asset_dict]
                
                input_paths = [a.file_path for a in sorted_assets]
                out_path = str(out_dir / f"{out_uuid}_merged.mp4")
                
                VideoService.merge(input_paths, out_path)
                
                parent = sorted_assets[0]
                derived = AssetService.create_derived_asset(
                    db, parent, out_path, "videos", "merged", "video/mp4",
                    "merged_video.mp4", job.user_id
                )
                for sibling in sorted_assets[1:]:
                    AssetRepository.create_relation(db, sibling.id, derived.id, "merged")
                return derived
                
            elif tool_type == "rotate_video":
                direction = params.get("direction", "90_cw")
                out_path = str(out_dir / f"{out_uuid}_rotated.mp4")
                VideoService.rotate(source_asset.file_path, out_path, direction)
                return AssetService.create_derived_asset(
                    db, source_asset, out_path, "videos", "rotated", "video/mp4",
                    source_asset.original_name, job.user_id
                )
                
            elif tool_type == "extract_audio":
                out_path = str(out_dir / f"{out_uuid}_extracted.mp3")
                VideoService.extract_audio(source_asset.file_path, out_path)
                return AssetService.create_derived_asset(
                    db, source_asset, out_path, "audio", "extracted_audio", "audio/mpeg",
                    f"{Path(source_asset.original_name).stem}_audio.mp3", job.user_id
                )
                
            elif tool_type == "generate_gif":
                start = params.get("start_time", "00:00:00")
                duration = params.get("duration", "3")
                out_path = str(out_dir / f"{out_uuid}_animated.gif")
                VideoService.generate_gif(source_asset.file_path, out_path, start, duration)
                return AssetService.create_derived_asset(
                    db, source_asset, out_path, "images", "generated_gif", "image/gif",
                    f"{Path(source_asset.original_name).stem}.gif", job.user_id
                )
                
            elif tool_type == "extract_thumbnail":
                time_offset = params.get("time_offset", "00:00:01")
                # Save into storage/thumbnails
                thumb_dir = Path(settings.UPLOAD_PATH) / "thumbnails"
                thumb_dir.mkdir(parents=True, exist_ok=True)
                out_path = str(thumb_dir / f"thumb_{source_asset.uuid}.jpg")
                
                VideoService.extract_thumbnail(source_asset.file_path, out_path, time_offset)
                return AssetService.create_derived_asset(
                    db, source_asset, out_path, "images", "extracted_thumbnail", "image/jpeg",
                    f"{Path(source_asset.original_name).stem}_thumb.jpg", job.user_id
                )

        # ----------------------------------------------------
        # Audio Tools
        # ----------------------------------------------------
        elif tool_cat == "audio":
            if not source_asset and tool_type != "merge_audio":
                raise ValueError("Source asset is required for audio operations.")
                
            if tool_type in ["mp3_to_wav", "wav_to_mp3", "aac_to_mp3", "ogg_to_mp3", "flac_to_mp3"]:
                target_format = tool_type.split("_to_")[-1] # "mp3" or "wav"
                mime = "audio/mpeg" if target_format == "mp3" else "audio/wav"
                out_path = str(out_dir / f"{out_uuid}_converted.{target_format}")
                AudioService.convert(source_asset.file_path, out_path)
                return AssetService.create_derived_asset(
                    db, source_asset, out_path, "audio", "converted", mime,
                    f"{Path(source_asset.original_name).stem}.{target_format}", job.user_id
                )
                
            elif tool_type == "compress_audio":
                bitrate = params.get("bitrate", "128k")
                ext = Path(source_asset.file_name).suffix.lower()
                out_path = str(out_dir / f"{out_uuid}_compressed{ext}")
                AudioService.compress(source_asset.file_path, out_path, bitrate)
                return AssetService.create_derived_asset(
                    db, source_asset, out_path, "audio", "compressed", source_asset.mime_type,
                    f"{Path(source_asset.original_name).stem}_compressed{ext}", job.user_id
                )
                
            elif tool_type == "adjust_bitrate":
                bitrate = params.get("bitrate", "192k")
                ext = Path(source_asset.file_name).suffix.lower()
                out_path = str(out_dir / f"{out_uuid}_adjusted{ext}")
                AudioService.compress(source_asset.file_path, out_path, bitrate)
                return AssetService.create_derived_asset(
                    db, source_asset, out_path, "audio", "bitrate_adjusted", source_asset.mime_type,
                    source_asset.original_name, job.user_id
                )
                
            elif tool_type == "trim_audio":
                start = params.get("start_time", "00:00:00")
                duration = params.get("duration")
                end = params.get("end_time")
                ext = Path(source_asset.file_name).suffix.lower()
                out_path = str(out_dir / f"{out_uuid}_trimmed{ext}")
                AudioService.trim(source_asset.file_path, out_path, start, duration, end)
                return AssetService.create_derived_asset(
                    db, source_asset, out_path, "audio", "trimmed", source_asset.mime_type,
                    f"{Path(source_asset.original_name).stem}_trimmed{ext}", job.user_id
                )
                
            elif tool_type == "merge_audio":
                asset_ids = params.get("asset_ids", [])
                source_assets = db.query(Asset).filter(Asset.id.in_(asset_ids)).all()
                asset_dict = {a.id: a for a in source_assets}
                sorted_assets = [asset_dict[aid] for aid in asset_ids if aid in asset_dict]
                
                input_paths = [a.file_path for a in sorted_assets]
                # Default output format matching first input
                ext = Path(sorted_assets[0].file_name).suffix.lower()
                out_path = str(out_dir / f"{out_uuid}_merged{ext}")
                
                AudioService.merge(input_paths, out_path)
                
                parent = sorted_assets[0]
                derived = AssetService.create_derived_asset(
                    db, parent, out_path, "audio", "merged", parent.mime_type,
                    f"merged_audio{ext}", job.user_id
                )
                for sibling in sorted_assets[1:]:
                    AssetRepository.create_relation(db, sibling.id, derived.id, "merged")
                return derived
                
            elif tool_type == "split_audio":
                duration_sec = int(params.get("duration_sec", 30))
                chunks_dir = out_dir / f"{out_uuid}_split"
                chunks = AudioService.split(source_asset.file_path, str(chunks_dir), duration_sec)
                
                zip_path = out_dir / f"{out_uuid}_split.zip"
                shutil.make_archive(str(zip_path.with_suffix("")), 'zip', str(chunks_dir))
                shutil.rmtree(chunks_dir)
                
                return AssetService.create_derived_asset(
                    db, source_asset, str(zip_path), "audio", "split", "application/zip",
                    f"{Path(source_asset.original_name).stem}_chunks.zip", job.user_id
                )
                
            elif tool_type == "extract_audio_from_video":
                out_path = str(out_dir / f"{out_uuid}_extracted.mp3")
                VideoService.extract_audio(source_asset.file_path, out_path)
                return AssetService.create_derived_asset(
                    db, source_asset, out_path, "audio", "extracted_audio", "audio/mpeg",
                    f"{Path(source_asset.original_name).stem}_audio.mp3", job.user_id
                )

        raise ValueError(f"Unsupported tool type {tool_type} under category {tool_cat}")
