import io
import os
import segno
import qrcode
from PIL import Image, ImageDraw
from pathlib import Path
from typing import Optional, Dict, Any

class QRService:
    @staticmethod
    def generate_qr_data(qr_type: str, data: Dict[str, Any]) -> str:
        """
        Formats structured data into standard QR payload strings.
        """
        qr_type = qr_type.lower()
        if qr_type == "url":
            return data.get("url", "")
            
        elif qr_type == "text":
            return data.get("text", "")
            
        elif qr_type == "email":
            email = data.get("email", "")
            subject = data.get("subject", "")
            body = data.get("body", "")
            return f"mailto:{email}?subject={subject}&body={body}"
            
        elif qr_type == "phone":
            phone = data.get("phone", "")
            return f"tel:{phone}"
            
        elif qr_type == "sms":
            phone = data.get("phone", "")
            message = data.get("message", "")
            return f"smsto:{phone}:{message}"
            
        elif qr_type == "whatsapp":
            phone = data.get("phone", "").replace("+", "").replace(" ", "")
            message = data.get("message", "")
            # Encode whatsapp URL
            import urllib.parse
            encoded_message = urllib.parse.quote(message)
            return f"https://wa.me/{phone}?text={encoded_message}"
            
        elif qr_type == "wifi":
            ssid = data.get("ssid", "")
            password = data.get("password", "")
            encryption = data.get("encryption", "WPA") # WPA, WEP, or nopass
            if not encryption:
                encryption = "nopass"
            return f"WIFI:S:{ssid};T:{encryption};P:{password};;"
            
        elif qr_type == "google_maps":
            lat = data.get("latitude", "")
            lng = data.get("longitude", "")
            return f"https://www.google.com/maps/search/?api=1&query={lat},{lng}"
            
        elif qr_type == "vcard":
            name = data.get("name", "")
            org = data.get("org", "")
            title = data.get("title", "")
            phone = data.get("phone", "")
            email = data.get("email", "")
            url = data.get("url", "")
            
            vcard_lines = [
                "BEGIN:VCARD",
                "VERSION:3.0",
                f"N:{name}",
                f"FN:{name}",
                f"ORG:{org}" if org else "",
                f"TITLE:{title}" if title else "",
                f"TEL;TYPE=WORK,VOICE:{phone}" if phone else "",
                f"EMAIL;TYPE=PREF,INTERNET:{email}" if email else "",
                f"URL:{url}" if url else "",
                "END:VCARD"
            ]
            return "\n".join([line for line in vcard_lines if line])
            
        else:
            raise ValueError(f"Unknown QR code type: {qr_type}")

    @classmethod
    def generate_custom_qr(
        cls,
        payload: str,
        output_format: str, # "png", "svg", "pdf"
        dark_color: str = "#000000",
        light_color: str = "#ffffff",
        style: str = "square", # "square", "rounded"
        logo_path: Optional[str] = None,
        scale: int = 10
    ) -> bytes:
        """
        Generates a custom styled QR code. Supports background colors, rounded modules, and logo overlays.
        """
        output_format = output_format.lower()
        
        # We can use Segno for rendering and colors
        # Hex colors in Segno can be passed as strings
        qr = segno.make(payload, error='h') # 'h' error correction (30%) is required if logo is added
        
        # Rounding modules style (Segno doesn't have native round dots on output_format="svg" directly, 
        # but we can do rounded dots via PIL image representation for PNG)
        if style == "rounded" and output_format == "png":
            # Let's render standard PNG with rounded pixels via PIL
            # Generate basic qr with segno and convert to PIL, or use qrcode library
            qr_pil = qrcode.QRCode(
                version=None,
                error_correction=qrcode.constants.ERROR_CORRECT_H,
                box_size=scale,
                border=4
            )
            qr_pil.add_data(payload)
            qr_pil.make(fit=True)
            
            # Create a base PIL image for QR code
            matrix = qr_pil.modules
            width = len(matrix)
            img_w = width * scale + (8 * scale) # modules + border
            
            qr_img = Image.new("RGBA", (img_w, img_w), light_color)
            draw = ImageDraw.Draw(qr_img)
            
            # Parse colors
            # Hex to RGB
            def hex_to_rgb(hex_str):
                hex_str = hex_str.lstrip("#")
                return tuple(int(hex_str[i:i+2], 16) for i in (0, 2, 4))
            
            try:
                fill_color = hex_to_rgb(dark_color)
            except Exception:
                fill_color = (0, 0, 0)
                
            border_offset = 4 * scale
            for r in range(width):
                for c in range(width):
                    if matrix[r][c]:
                        # Draw a rounded circle/dot instead of square
                        x = c * scale + border_offset
                        y = r * scale + border_offset
                        # Add a tiny padding to look nice, or draw circle
                        draw.ellipse([x, y, x + scale - 1, y + scale - 1], fill=fill_color)
            
            # Overlay Logo if provided
            if logo_path and os.path.exists(logo_path):
                qr_img = cls.overlay_logo(qr_img, logo_path)
                
            buffer = io.BytesIO()
            qr_img.save(buffer, format="PNG")
            return buffer.getvalue()
            
        else:
            # Standard Square Style (or rounded requested on SVG/PDF, falling back to square)
            buffer = io.BytesIO()
            
            if output_format == "svg":
                qr.save(
                    buffer, 
                    kind="svg", 
                    scale=scale, 
                    dark=dark_color, 
                    light=light_color
                )
            elif output_format == "pdf":
                qr.save(
                    buffer, 
                    kind="pdf", 
                    scale=scale, 
                    dark=dark_color, 
                    light=light_color
                )
            else: # PNG
                # Render using segno into buffer
                qr.save(
                    buffer, 
                    kind="png", 
                    scale=scale, 
                    dark=dark_color, 
                    light=light_color
                )
                
                # If logo is requested for square PNG, overlay it
                if logo_path and os.path.exists(logo_path):
                    # Reload the buffer image, paste logo, resave
                    buffer.seek(0)
                    qr_img = Image.open(buffer)
                    qr_img = cls.overlay_logo(qr_img, logo_path)
                    
                    new_buffer = io.BytesIO()
                    qr_img.save(new_buffer, format="PNG")
                    return new_buffer.getvalue()
            
            return buffer.getvalue()

    @staticmethod
    def overlay_logo(qr_image: Image.Image, logo_path: str) -> Image.Image:
        """
        Overlays a logo in the center of the QR code PIL Image.
        """
        qr_image = qr_image.convert("RGBA")
        logo = Image.open(logo_path).convert("RGBA")
        
        # Calculate size: logo should be max 20% of QR size to remain scanable
        qr_w, qr_h = qr_image.size
        logo_max_w = int(qr_w * 0.2)
        logo_max_h = int(qr_h * 0.2)
        
        logo.thumbnail((logo_max_w, logo_max_h), Image.Resampling.LANCZOS)
        logo_w, logo_h = logo.size
        
        # Calculate position (center)
        pos_x = (qr_w - logo_w) // 2
        pos_y = (qr_h - logo_h) // 2
        
        # Draw a white background border for the logo to separate it from QR modules
        # Create a solid white box slightly larger than the logo
        border_px = 4
        white_box = Image.new("RGBA", (logo_w + border_px * 2, logo_h + border_px * 2), (255, 255, 255, 255))
        
        # Draw rounded corners on the white box if desired
        qr_image.paste(white_box, (pos_x - border_px, pos_y - border_px), white_box)
        
        # Paste the logo
        qr_image.paste(logo, (pos_x, pos_y), logo)
        
        return qr_image
