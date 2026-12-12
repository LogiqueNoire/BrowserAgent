from docx import Document
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml.ns import qn

path = r'D:\Modelos\BrowserAgent\Informe_IEEE_BrowserAgent_ISIA119.docx'
doc = Document(path)

def set_font(obj):
    obj.font.name = 'Times New Roman'
    rpr = obj._element.get_or_add_rPr()
    rfonts = rpr.rFonts
    if rfonts is None:
        rfonts = rpr._add_rFonts()
    for attr in ('ascii', 'hAnsi', 'eastAsia', 'cs'):
        rfonts.set(qn('w:' + attr), 'Times New Roman')
    for attr in ('asciiTheme', 'hAnsiTheme', 'eastAsiaTheme', 'cstheme'):
        rfonts.attrib.pop(qn('w:' + attr), None)

for style in doc.styles:
    if style.type == 1:  # paragraph style
        style.paragraph_format.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
    if style.type in (1, 2):  # paragraph and character styles
        set_font(style)

def format_paragraph(paragraph):
    paragraph.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
    for run in paragraph.runs:
        set_font(run)

for paragraph in doc.paragraphs:
    format_paragraph(paragraph)
for table in doc.tables:
    for row in table.rows:
        for cell in row.cells:
            for paragraph in cell.paragraphs:
                format_paragraph(paragraph)
for section in doc.sections:
    for part in (section.header, section.footer):
        for paragraph in part.paragraphs:
            format_paragraph(paragraph)
        for table in part.tables:
            for row in table.rows:
                for cell in row.cells:
                    for paragraph in cell.paragraphs:
                        format_paragraph(paragraph)

doc.save(path)
print(path)
