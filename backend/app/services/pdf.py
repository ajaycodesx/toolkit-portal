import os
import re
import shutil
import subprocess
from pathlib import Path
from typing import List, Union
import fitz  # PyMuPDF
import pypdf
import pdfplumber
import pytesseract
from PIL import Image
from docx import Document
from openpyxl import Workbook
from pptx import Presentation
from pptx.util import Inches
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import letter

class PDFService:
    @staticmethod
    def merge_pdfs(input_paths: List[str], output_path: str) -> bool:
        merger = pypdf.PdfMerger()
        for path in input_paths:
            merger.append(path)
        merger.write(output_path)
        merger.close()
        return True

    @staticmethod
    def split_pdf(input_path: str, output_dir: str) -> List[str]:
        reader = pypdf.PdfReader(input_path)
        output_files = []
        os.makedirs(output_dir, exist_ok=True)
        
        for i, page in enumerate(reader.pages):
            writer = pypdf.PdfWriter()
            writer.add_page(page)
            out_file = os.path.join(output_dir, f"page_{i + 1}.pdf")
            with open(out_file, "wb") as f:
                writer.write(f)
            output_files.append(out_file)
        return output_files

    @staticmethod
    def compress_pdf(input_path: str, output_path: str) -> bool:
        # PyMuPDF can compress PDFs using garbage collection and linearisation
        doc = fitz.open(input_path)
        doc.save(
            output_path,
            garbage=4,
            deflate=True,
            clean=True
        )
        doc.close()
        return True

    @staticmethod
    def rotate_pdf(input_path: str, output_path: str, rotation: int) -> bool:
        # rotation: 90, 180, 270 degrees
        reader = pypdf.PdfReader(input_path)
        writer = pypdf.PdfWriter()
        for page in reader.pages:
            page.rotate(rotation)
            writer.add_page(page)
        with open(output_path, "wb") as f:
            writer.write(f)
        return True

    @staticmethod
    def reorder_pages(input_path: str, output_path: str, page_order: List[int]) -> bool:
        # page_order is a 0-indexed list of page numbers
        reader = pypdf.PdfReader(input_path)
        writer = pypdf.PdfWriter()
        total_pages = len(reader.pages)
        
        for p_idx in page_order:
            if 0 <= p_idx < total_pages:
                writer.add_page(reader.pages[p_idx])
                
        with open(output_path, "wb") as f:
            writer.write(f)
        return True

    @staticmethod
    def delete_pages(input_path: str, output_path: str, pages_to_delete: List[int]) -> bool:
        # pages_to_delete: 0-indexed list
        reader = pypdf.PdfReader(input_path)
        writer = pypdf.PdfWriter()
        total_pages = len(reader.pages)
        
        for i in range(total_pages):
            if i not in pages_to_delete:
                writer.add_page(reader.pages[i])
                
        with open(output_path, "wb") as f:
            writer.write(f)
        return True

    @staticmethod
    def extract_pages(input_path: str, output_path: str, pages_to_extract: List[int]) -> bool:
        # pages_to_extract: 0-indexed list
        return PDFService.reorder_pages(input_path, output_path, pages_to_extract)

    @staticmethod
    def protect_pdf(input_path: str, output_path: str, password: str) -> bool:
        reader = pypdf.PdfReader(input_path)
        writer = pypdf.PdfWriter()
        for page in reader.pages:
            writer.add_page(page)
        writer.encrypt(password)
        with open(output_path, "wb") as f:
            writer.write(f)
        return True

    @staticmethod
    def unlock_pdf(input_path: str, output_path: str, password: str) -> bool:
        reader = pypdf.PdfReader(input_path)
        if reader.is_encrypted:
            reader.decrypt(password)
        writer = pypdf.PdfWriter()
        for page in reader.pages:
            writer.add_page(page)
        with open(output_path, "wb") as f:
            writer.write(f)
        return True

    @staticmethod
    def watermark_pdf(input_path: str, output_path: str, watermark_text: str) -> bool:
        # Generates a temporary watermark page using reportlab and merges it
        temp_watermark = input_path + ".wm_temp"
        c = canvas.Canvas(temp_watermark, pagesize=letter)
        c.setFont("Helvetica-Bold", 40)
        c.setFillColorRGB(0.5, 0.5, 0.5, alpha=0.3)
        c.saveState()
        c.translate(300, 400)
        c.rotate(45)
        c.drawCentredString(0, 0, watermark_text)
        c.restoreState()
        c.save()

        # Merge watermark page with all pages in input_path
        reader = pypdf.PdfReader(input_path)
        watermark_reader = pypdf.PdfReader(temp_watermark)
        watermark_page = watermark_reader.pages[0]
        
        writer = pypdf.PdfWriter()
        for page in reader.pages:
            # Merge watermark onto current page
            page.merge_page(watermark_page)
            writer.add_page(page)
            
        with open(output_path, "wb") as f:
            writer.write(f)
            
        # Clean up temp
        if os.path.exists(temp_watermark):
            os.remove(temp_watermark)
        return True

    @staticmethod
    def ocr_pdf(input_path: str, output_path: str, lang: str = "eng") -> bool:
        """
        Runs Tesseract OCR on each page image of a PDF, compiles the text back to a searchable PDF.
        """
        doc = fitz.open(input_path)
        pdf_writer = pypdf.PdfWriter()
        
        temp_dir = Path(input_path).parent / "ocr_temp"
        temp_dir.mkdir(parents=True, exist_ok=True)
        
        try:
            for i, page in enumerate(doc):
                # Save page as image
                pix = page.get_pixmap(dpi=150)
                image_path = temp_dir / f"page_{i}.png"
                pix.save(str(image_path))
                
                # Perform OCR to get searchable PDF page
                try:
                    pdf_data = pytesseract.image_to_pdf_or_hocr(str(image_path), extension='pdf', lang=lang)
                    
                    page_pdf_path = temp_dir / f"page_{i}.pdf"
                    with open(page_pdf_path, "wb") as f:
                        f.write(pdf_data)
                    
                    # Read generated PDF page and add to output writer
                    ocr_reader = pypdf.PdfReader(str(page_pdf_path))
                    pdf_writer.add_page(ocr_reader.pages[0])
                except Exception as e:
                    # Fallback if tesseract CLI is not available: write original page directly
                    doc_fallback = pypdf.PdfReader(input_path)
                    pdf_writer.add_page(doc_fallback.pages[i])
                    
            with open(output_path, "wb") as f:
                pdf_writer.write(f)
                
            return True
        finally:
            if temp_dir.exists():
                shutil.rmtree(temp_dir)
            doc.close()

    @staticmethod
    def image_to_pdf(input_paths: List[str], output_path: str) -> bool:
        images = []
        for path in input_paths:
            img = Image.open(path).convert("RGB")
            images.append(img)
            
        if images:
            images[0].save(output_path, save_all=True, append_images=images[1:])
            return True
        return False

    @staticmethod
    def pdf_to_image(input_path: str, output_dir: str, format_ext: str = "png") -> List[str]:
        doc = fitz.open(input_path)
        output_files = []
        os.makedirs(output_dir, exist_ok=True)
        
        for i, page in enumerate(doc):
            pix = page.get_pixmap(dpi=150)
            out_file = os.path.join(output_dir, f"page_{i + 1}.{format_ext}")
            pix.save(out_file)
            output_files.append(out_file)
            
        doc.close()
        return output_files

    # ==========================================
    # Format Conversion Helpers
    # ==========================================

    @staticmethod
    def pdf_to_word(input_path: str, output_path: str) -> bool:
        """Extract text from PDF pages and construct a Microsoft Word docx file."""
        doc = fitz.open(input_path)
        word_doc = Document()
        
        for page in doc:
            text = page.get_text()
            # Split text by lines and append
            for line in text.split("\n"):
                if line.strip():
                    word_doc.add_paragraph(line)
                    
        word_doc.save(output_path)
        doc.close()
        return True

    @staticmethod
    def pdf_to_excel(input_path: str, output_path: str) -> bool:
        """Extract tables from PDF using pdfplumber and output to Excel file."""
        wb = Workbook()
        ws = wb.active
        ws.title = "Extracted Tables"
        
        row_counter = 1
        has_tables = False
        
        with pdfplumber.open(input_path) as pdf:
            for page in pdf.pages:
                tables = page.extract_tables()
                if tables:
                    has_tables = True
                    for table in tables:
                        for row in table:
                            for col_idx, val in enumerate(row):
                                parsed_val = None
                                if val is not None:
                                    val_str = str(val).strip()
                                    # Try parsing as float or int
                                    try:
                                        # Remove common currency symbols and commas for numeric parsing
                                        clean_str = val_str.replace('$', '').replace('€', '').replace('£', '').replace(',', '').strip()
                                        if '.' in clean_str:
                                            parsed_val = float(clean_str)
                                        else:
                                            parsed_val = int(clean_str)
                                    except ValueError:
                                        parsed_val = val_str
                                ws.cell(row=row_counter, column=col_idx + 1, value=parsed_val)
                            row_counter += 1
                        # Add a blank row spacer between tables
                        row_counter += 1
            
            if not has_tables:
                # Fallback: Extract text page-by-page and split lines by large gaps
                for page_idx, page in enumerate(pdf.pages):
                    ws.cell(row=row_counter, column=1, value=f"--- Page {page_idx + 1} Raw Text ---")
                    # Make page header bold
                    ws.cell(row=row_counter, column=1).font = ws.cell(row=row_counter, column=1).font.copy(bold=True)
                    row_counter += 1
                    
                    text = page.extract_text()
                    if text:
                        for line in text.split('\n'):
                            if line.strip():
                                # Try splitting by multiple spaces (common in simple columnar text)
                                parts = re.split(r'\s{3,}', line.strip())
                                if len(parts) > 1:
                                    for col_idx, part in enumerate(parts):
                                        # Try parsing numeric values in parts
                                        part_val = part
                                        try:
                                            clean_part = part.replace('$', '').replace('€', '').replace('£', '').replace(',', '').strip()
                                            if '.' in clean_part:
                                                part_val = float(clean_part)
                                            else:
                                                part_val = int(clean_part)
                                        except ValueError:
                                            pass
                                        ws.cell(row=row_counter, column=col_idx + 1, value=part_val)
                                else:
                                    ws.cell(row=row_counter, column=1, value=line.strip())
                                row_counter += 1
                    row_counter += 1
                    
        # Auto-adjust column widths
        from openpyxl.utils import get_column_letter
        for col in ws.columns:
            max_len = 0
            col_letter = get_column_letter(col[0].column)
            for cell in col:
                if cell.value is not None:
                    # Handle multiline cell length safely
                    lines = str(cell.value).split('\n')
                    for line in lines:
                        if len(line) > max_len:
                            max_len = len(line)
            ws.column_dimensions[col_letter].width = max(max_len + 3, 10)
            
        wb.save(output_path)
        return True

    @staticmethod
    def pdf_to_powerpoint(input_path: str, output_path: str) -> bool:
        """Extract images and text from PDF and construct a Presentation slides file."""
        doc = fitz.open(input_path)
        prs = Presentation()
        blank_slide_layout = prs.slide_layouts[6]
        
        for i, page in enumerate(doc):
            slide = prs.slides.add_slide(blank_slide_layout)
            
            # Extract and add text
            text = page.get_text()
            if text.strip():
                txBox = slide.shapes.add_textbox(Inches(0.5), Inches(0.5), Inches(9), Inches(6.5))
                tf = txBox.text_frame
                tf.word_wrap = True
                tf.text = text
                
        prs.save(output_path)
        doc.close()
        return True

    @classmethod
    def _libreoffice_convert(cls, input_path: str, output_dir: str) -> bool:
        """Tries to call headless LibreOffice for conversion to PDF."""
        libreoffice_path = shutil.which("libreoffice") or shutil.which("soffice")
        
        # Windows typical paths fallback
        if not libreoffice_path and os.name == 'nt':
            standard_paths = [
                r"C:\Program Files\LibreOffice\program\soffice.exe",
                r"C:\Program Files (x86)\LibreOffice\program\soffice.exe"
            ]
            for p in standard_paths:
                if os.path.exists(p):
                    libreoffice_path = p
                    break
                    
        if not libreoffice_path:
            return False
            
        cmd = [libreoffice_path, "--headless", "--convert-to", "pdf", "--outdir", output_dir, input_path]
        try:
            subprocess.run(cmd, check=True, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
            return True
        except subprocess.CalledProcessError:
            return False

    @classmethod
    def word_to_pdf(cls, input_path: str, output_path: str) -> bool:
        output_dir = str(Path(output_path).parent)
        if cls._libreoffice_convert(input_path, output_dir):
            # Libreoffice saves as output_dir/filename.pdf
            generated_pdf = os.path.join(output_dir, Path(input_path).stem + ".pdf")
            if os.path.exists(generated_pdf) and generated_pdf != output_path:
                shutil.move(generated_pdf, output_path)
            return True
            
        # Fallback python implementation if LibreOffice is missing
        doc = Document(input_path)
        c = canvas.Canvas(output_path, pagesize=letter)
        width, height = letter
        
        y = height - 50
        for para in doc.paragraphs:
            if not para.text.strip():
                continue
            if y < 50:
                c.showPage()
                y = height - 50
            c.drawString(50, y, para.text[:80]) # Simple truncation fallback
            y -= 18
            
        c.save()
        return True

    @classmethod
    def excel_to_pdf(cls, input_path: str, output_path: str) -> bool:
        output_dir = str(Path(output_path).parent)
        if cls._libreoffice_convert(input_path, output_dir):
            generated_pdf = os.path.join(output_dir, Path(input_path).stem + ".pdf")
            if os.path.exists(generated_pdf) and generated_pdf != output_path:
                shutil.move(generated_pdf, output_path)
            return True
            
        # Fallback excel converter using reportlab
        import openpyxl
        wb = openpyxl.load_workbook(input_path, data_only=True)
        c = canvas.Canvas(output_path, pagesize=letter)
        width, height = letter
        
        for sheet in wb.worksheets:
            y = height - 50
            c.setFont("Helvetica-Bold", 14)
            c.drawString(50, y, f"Sheet: {sheet.title}")
            y -= 25
            c.setFont("Helvetica", 10)
            
            for row in sheet.iter_rows(values_only=True):
                row_str = "  |  ".join([str(val) if val is not None else "" for val in row[:6]])
                if not row_str.replace("|", "").strip():
                    continue
                if y < 50:
                    c.showPage()
                    y = height - 50
                c.drawString(50, y, row_str[:100])
                y -= 15
            c.showPage()
            
        c.save()
        return True

    @classmethod
    def powerpoint_to_pdf(cls, input_path: str, output_path: str) -> bool:
        output_dir = str(Path(output_path).parent)
        if cls._libreoffice_convert(input_path, output_dir):
            generated_pdf = os.path.join(output_dir, Path(input_path).stem + ".pdf")
            if os.path.exists(generated_pdf) and generated_pdf != output_path:
                shutil.move(generated_pdf, output_path)
            return True
            
        # Fallback pptx to pdf
        prs = Presentation(input_path)
        c = canvas.Canvas(output_path, pagesize=letter)
        width, height = letter
        
        for i, slide in enumerate(prs.slides):
            y = height - 50
            c.setFont("Helvetica-Bold", 14)
            c.drawString(50, y, f"Slide {i + 1}")
            y -= 25
            c.setFont("Helvetica", 10)
            
            for shape in slide.shapes:
                if hasattr(shape, "text") and shape.text.strip():
                    if y < 50:
                        c.showPage()
                        y = height - 50
                    c.drawString(50, y, shape.text[:80])
                    y -= 15
            c.showPage()
            
        c.save()
        return True
