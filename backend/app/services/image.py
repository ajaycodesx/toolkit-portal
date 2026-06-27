import os
import io
import math
from pathlib import Path
from typing import List, Tuple, Optional
from PIL import Image, ImageOps, ImageDraw, ImageFont

class ImageService:
    @staticmethod
    def convert_format(input_path: str, output_path: str) -> bool:
        """
        Converts between JPG, PNG, WebP, BMP, TIFF, and SVG.
        """
        input_ext = Path(input_path).suffix.lower()
        output_ext = Path(output_path).suffix.lower()
        
        if input_ext == ".svg":
            # Check if cairosvg is available
            try:
                import cairosvg
                cairosvg.svg2png(url=input_path, write_to=output_path)
                return True
            except ImportError:
                # Fallback: SVG rendering using simple canvas or reportlab if cairosvg is missing
                # Draw a placeholder/not supported image or read raw XML to draw
                raise RuntimeError("cairosvg is required to convert SVG files. SVG-to-PNG was not completed.")
        
        # Open and convert normal formats
        img = Image.open(input_path)
        
        # Handle alpha channel when converting to JPEG (JPEG doesn't support alpha)
        if output_ext in [".jpg", ".jpeg"] and img.mode in ("RGBA", "LA"):
            background = Image.new("RGB", img.size, (255, 255, 255))
            background.paste(img, mask=img.split()[3]) # 3 is alpha
            img = background
            
        img.save(output_path)
        return True

    @staticmethod
    def compress_image(input_path: str, output_path: str, quality: int = 70) -> bool:
        """
        Compresses image. Quality parameter 1-95 (for JPEGs/WebPs).
        """
        img = Image.open(input_path)
        ext = Path(output_path).suffix.lower()
        
        if ext in [".jpg", ".jpeg"]:
            img.save(output_path, "JPEG", optimize=True, quality=quality)
        elif ext == ".webp":
            img.save(output_path, "WEBP", optimize=True, quality=quality)
        elif ext == ".png":
            # PNG is lossless, compression is achieved by quantizing colors
            img = img.quantize(colors=256)
            img.save(output_path, "PNG", optimize=True)
        else:
            img.save(output_path)
            
        return True

    @staticmethod
    def resize_image(input_path: str, output_path: str, width: int, height: int) -> bool:
        img = Image.open(input_path)
        resized_img = img.resize((width, height), Image.Resampling.LANCZOS)
        resized_img.save(output_path)
        return True

    @staticmethod
    def crop_image(input_path: str, output_path: str, left: int, top: int, right: int, bottom: int) -> bool:
        img = Image.open(input_path)
        cropped_img = img.crop((left, top, right, bottom))
        cropped_img.save(output_path)
        return True

    @staticmethod
    def rotate_image(input_path: str, output_path: str, degrees: float) -> bool:
        img = Image.open(input_path)
        # expand=True changes size of image bounds to fit rotated contents
        rotated_img = img.rotate(degrees, expand=True)
        rotated_img.save(output_path)
        return True

    @staticmethod
    def convert_to_grayscale(input_path: str, output_path: str) -> bool:
        img = Image.open(input_path)
        grayscale_img = ImageOps.grayscale(img)
        grayscale_img.save(output_path)
        return True

    @staticmethod
    def remove_background(input_path: str, output_path: str) -> bool:
        """
        Removes background. Tries deep learning model rembg, falls back to Chroma-Key
        color matching if rembg fails or is not installed.
        """
        try:
            from rembg import remove
            with open(input_path, 'rb') as i:
                input_data = i.read()
                output_data = remove(input_data)
            with open(output_path, 'wb') as o:
                o.write(output_data)
            return True
        except Exception as e:
            # Fallback to color key transparency removal (e.g., removing close-to-white/corner background)
            img = Image.open(input_path).convert("RGBA")
            datas = img.getdata()
            
            # Assume top-left pixel color is the background color
            bg_color = datas[0]
            threshold = 35 # tolerance threshold
            
            new_data = []
            for item in datas:
                # Calculate Euclidean distance in RGB space
                dist = math.sqrt(sum((item[i] - bg_color[i]) ** 2 for i in range(3)))
                if dist < threshold:
                    # Replace with transparent pixel
                    new_data.append((255, 255, 255, 0))
                else:
                    new_data.append(item)
                    
            img.putdata(new_data)
            img.save(output_path, "PNG")
            return True

    @staticmethod
    def add_watermark(input_path: str, output_path: str, text: str, position: str = "bottom-right", opacity: float = 0.4) -> bool:
        """
        Adds text watermark to an image.
        """
        base_img = Image.open(input_path).convert("RGBA")
        txt_img = Image.new("RGBA", base_img.size, (255, 255, 255, 0))
        
        # Initialize drawing
        draw = ImageDraw.Draw(txt_img)
        w, h = base_img.size
        
        # Dynamically scale font size based on image width
        font_size = max(16, int(w * 0.04))
        
        # Load font
        try:
            # Try to load a TrueType font if available, fallback to default
            font = ImageFont.truetype("arial.ttf", font_size)
        except IOError:
            font = ImageFont.load_default()
            
        # Get text width/height
        # In newer PIL versions, textlength is preferred
        try:
            text_w = draw.textlength(text, font=font)
            text_h = font_size # Approximate height
        except AttributeError:
            # older PIL fallback
            text_w, text_h = draw.textsize(text, font=font)
            
        # Coordinates based on position
        if position == "center":
            x = (w - text_w) // 2
            y = (h - text_h) // 2
        elif position == "top-left":
            x = 20
            y = 20
        elif position == "top-right":
            x = w - text_w - 20
            y = 20
        elif position == "bottom-left":
            x = 20
            y = h - text_h - 20
        else: # bottom-right
            x = w - text_w - 20
            y = h - text_h - 20
            
        # Draw text with opacity
        fill_color = (255, 255, 255, int(255 * opacity))
        draw.text((x, y), text, fill=fill_color, font=font)
        
        # Composite base and text images
        watermarked_img = Image.alpha_composite(base_img, txt_img)
        
        # Save matching the original format extension
        out_ext = Path(output_path).suffix.lower()
        if out_ext in [".jpg", ".jpeg"]:
            watermarked_img.convert("RGB").save(output_path, "JPEG")
        else:
            watermarked_img.save(output_path, "PNG")
            
        return True

    @classmethod
    def batch_convert(cls, input_paths: List[str], output_paths: List[str]) -> bool:
        """
        Executes format conversion on a list of images.
        """
        if len(input_paths) != len(output_paths):
            raise ValueError("Mismatched list sizes for batch conversion.")
            
        for in_p, out_p in zip(input_paths, output_paths):
            cls.convert_format(in_p, out_p)
        return True

    @classmethod
    def batch_compress(cls, input_paths: List[str], output_paths: List[str], quality: int = 70) -> bool:
        """
        Executes compression on a list of images.
        """
        if len(input_paths) != len(output_paths):
            raise ValueError("Mismatched list sizes for batch compression.")
            
        for in_p, out_p in zip(input_paths, output_paths):
            cls.compress_image(in_p, out_p, quality=quality)
        return True
