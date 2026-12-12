from pathlib import Path

from PIL import Image, ImageDraw, ImageFont
from docx import Document
from docx.shared import Inches

root = Path(r'D:\Modelos\BrowserAgent')
doc_path = root / 'Informe_IEEE_BrowserAgent_ISIA119.docx'
png_path = root / 'arquitectura_browseragent.png'

img = Image.new('RGB', (900, 1010), 'white')
draw = ImageDraw.Draw(img)
font_path = r'C:\Windows\Fonts\arial.ttf'
font = ImageFont.truetype(font_path, 32)
small = ImageFont.truetype(font_path, 24)
steps = [
    ('Usuario y extensión', 'Tarea + estado DOM'),
    ('Servicio local', 'Prepara entrada y llama al modelo'),
    ('BrowserAgent-SFT + LoRA', 'Propone acción en JSON'),
    ('Validador y supervisión', 'Origen, control, seguridad, aprobación'),
    ('Navegador de prueba', 'Ejecuta, verifica y registra resultado'),
]
for i, (title, subtitle) in enumerate(steps):
    y = 25 + i * 195
    draw.rounded_rectangle((38, y, 862, y + 137), radius=22, outline='#224f72', width=5, fill='#eaf3f8')
    bbox = draw.textbbox((0, 0), title, font=font)
    draw.text(((900 - (bbox[2]-bbox[0]))/2, y+22), title, font=font, fill='#14344c')
    bbox = draw.textbbox((0, 0), subtitle, font=small)
    draw.text(((900 - (bbox[2]-bbox[0]))/2, y+77), subtitle, font=small, fill='#243d4f')
    if i < len(steps)-1:
        draw.line((450, y+140, 450, y+185), fill='#224f72', width=6)
        draw.polygon([(435,y+173),(465,y+173),(450,y+190)], fill='#224f72')
img.save(png_path)

doc = Document(doc_path)
if not any('Fig. 1. Arquitectura' in p.text for p in doc.paragraphs):
    anchor = next(p for p in doc.paragraphs if p.text == 'IV. RESULTADOS Y EVALUACIÓN')
    pic = anchor.insert_paragraph_before()
    pic.add_run().add_picture(str(png_path), width=Inches(3.2))
    anchor.insert_paragraph_before('Fig. 1. Arquitectura del prototipo y controles de ejecución.', style='Caption')
doc.save(doc_path)
print(doc_path)
