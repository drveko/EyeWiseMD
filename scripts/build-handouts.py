"""Generate the checked-in printable visit companions (optional ReportLab/pypdf tooling)."""
from pathlib import Path
import json, html, shutil, sys
from datetime import date
from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import letter
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import Paragraph
from reportlab.lib.styles import ParagraphStyle
from reportlab.graphics.barcode.qr import QrCodeWidget
from reportlab.graphics.shapes import Drawing
from reportlab.graphics import renderPDF, renderSVG
from pypdf import PdfReader

ROOT=Path(__file__).resolve().parent.parent
DEST=ROOT/'public/assets/handouts'; DEST.mkdir(exist_ok=True)
collections=json.loads((ROOT/'content/collections.json').read_text(encoding='utf-8'))
collections.insert(0,dict(slug='dry-eye', title='Dry eye', summary='Make a note of your symptoms, eye drops, and daily patterns before your eye appointment.', questions=['What may be causing my symptoms?', 'Are my eyelids or tear glands contributing?', 'Which options fit my situation?', 'When should I return, and which changes need urgent attention?'], urgent='Sudden vision loss, severe eye pain, new flashes, a sudden increase in floaters, or a curtain or shadow over vision need urgent eye care. Do not assume a sudden change is simply dry eye.', sources=[dict(title='National Eye Institute: Dry Eye',url='https://www.nei.nih.gov/eye-health-information/eye-conditions-and-diseases/dry-eye')]))
labels={'dry-eye':'Dry eye','thyroid-eye-disease':'Thyroid eye disease','ptosis':'Ptosis','blepharoplasty':'Blepharoplasty','eyelid-lesions':'Eyelid lesions & cancers','botox':'Botox','aion':'AION','neuro-ophthalmology':'Neuro-ophthalmology','eyelid-malposition':'Eyelid position & reconstruction','tearing-lacrimal':'Tearing & tear drainage'}
font_dir=Path('C:/Windows/Fonts')
labels.update({'floppy-eyelid-syndrome':'Floppy eyelid syndrome','sleep-apnea':'Sleep apnea and your eyes','glaucoma':'Glaucoma'})
selected=set(sys.argv[1:])
pdfmetrics.registerFont(TTFont('Body',str(font_dir/'calibri.ttf')))
pdfmetrics.registerFont(TTFont('Bold',str(font_dir/'calibrib.ttf')))
INK=HexColor('#103b4c'); TEAL=HexColor('#176f64'); PALE=HexColor('#eff8f5'); MUTED=HexColor('#526b71'); LINE=HexColor('#c5d9d2')
for item in collections:
 if selected and item['slug'] not in selected: continue
 slug=item['slug']; url=f'https://eyewisemd.com/conditions/{slug}/'; output=DEST/f'{slug}-visit.pdf'
 c=canvas.Canvas(str(output),pagesize=letter,pageCompression=1)
 c.setTitle(f"EyeWiseMD — {labels[slug]} visit companion")
 c.setAuthor('EyeWiseMD'); c.setSubject('General education draft — clinical review pending')
 def text(x,y,s,size=11,bold=False,color=INK):
  c.setFillColor(color);c.setFont('Bold' if bold else 'Body',size);c.drawString(x,y,s)
 def para(x,top,width,s,size=10.5,bold=False,color=INK):
  style=ParagraphStyle('p',fontName='Bold' if bold else 'Body',fontSize=size,leading=size*1.3,textColor=color)
  p=Paragraph(s,style);_,h=p.wrap(width,700);p.drawOn(c,x,top-h);return top-h
 def checks(x,top,width,items):
  y=top
  for line in items:
   c.setStrokeColor(MUTED);c.setLineWidth(.65);c.rect(x,y-9,6,6)
   y=para(x+14,y+1,width-14,html.escape(line))-9
  return y
 text(42,746,'Eye',24,True)
 x=42+pdfmetrics.stringWidth('Eye','Bold',24);text(x,746,'Wise',24,True,TEAL);x+=pdfmetrics.stringWidth('Wise','Bold',24);text(x,746,'MD',24,True)
 text(329,757,'Clarity for your eye health.',10,color=MUTED);text(329,743,'Backed by experience.',10,color=MUTED)
 c.setStrokeColor(LINE);c.line(42,731,570,731)
 y=para(42,710,528,html.escape(labels[slug]),25,True)
 y=para(42,y-10,528,html.escape(item['summary']),11,color=MUTED)
 text(42,610,'VISIT COMPANION · CLINICAL REVIEW PENDING',9,True,TEAL)
 text(395,610,date.fromisoformat(item.get('contentDate','2026-12-11')).strftime('%B %d, %Y'),9,color=MUTED)
 assert y>620,(slug,'title/summary too tall',y)
 text(42,580,'Bring the details',16,True); text(318,580,'Ask your clinician',16,True)
 left=checks(42,557,244,item.get('history',['When did the change start? Sudden or gradual?', 'One eye or both? Constant or intermittent?', 'How does it affect your vision or daily activities?', 'Bring your medication list and prior eye records.']))
 right=checks(318,557,252,item['questions'])
 assert min(left,right)>365,(slug,'checklist too tall',left,right)
 text(42,361,'My questions and next steps',11,True)
 c.setStrokeColor(LINE)
 for yy in [339,318]: c.line(42,yy,570,yy)
 c.setFillColor(PALE); c.roundRect(42,218,528,83,5,fill=1,stroke=0)
 text(54,283,'When not to wait',11,True)
 bottom=para(54,272,504,html.escape(item['urgent']),10)
 assert bottom>224,(slug,'urgent text too tall',bottom)
 qr=QrCodeWidget(url,barLevel='M'); bounds=qr.getBounds();scale=80/(bounds[2]-bounds[0]);drawing=Drawing(80,80,transform=[scale,0,0,scale,0,0]);drawing.add(qr)
 renderPDF.draw(drawing,c,42,121)
 svg=renderSVG.drawToString(drawing)
 (DEST/f'{slug}-qr.svg').write_text(svg,encoding='utf-8')
 text(138,186,'Keep learning',13,True)
 para(138,173,420,'Scan for the '+html.escape(labels[slug].lower())+' guide and related resources.',10.5)
 para(138,144,420,f'<link href="{url}" color="#176f64">Open this collection at EyeWiseMD.com</link>',10.5)
 source=item['sources'][0]
 para(42,111,528,'Further reading: <link href="'+html.escape(source['url'],quote=True)+'">'+html.escape(source['title'])+'</link>. Full source list is linked in the online guide.',8.5,color=MUTED)
 para(42,69,528,'General education; not a diagnosis, treatment plan, or postoperative instructions. Use your clinician’s instructions. Your handwritten notes stay on your copy and are not sent to this website.',8.5,color=MUTED)
 c.showPage();c.save()
 reader=PdfReader(output);assert len(reader.pages)==1
 assert 'CLINICAL REVIEW PENDING' in reader.pages[0].extract_text()
 print(slug,'one-page PDF + QR ready')
# Preserve the existing PDF URL and original handout landing page.
if not selected or 'dry-eye' in selected:
 shutil.copyfile(DEST/'dry-eye-visit.pdf',ROOT/'public/assets/dry-eye-visit-checklist.pdf')
"""
Regenerate with Python + reportlab + pypdf; these are build-time tools only.
The website serves the checked-in PDFs and SVGs without Python at runtime.
"""

