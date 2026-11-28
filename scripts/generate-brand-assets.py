"""Regenerate portfolio images and searchable English résumé with Pillow and ReportLab."""
import json
import subprocess
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageOps
from reportlab.lib import colors
from reportlab.lib.enums import TA_LEFT
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.pagesizes import A4
from reportlab.platypus import Paragraph, SimpleDocTemplate, Spacer
from xml.sax.saxutils import escape

public = Path('public')
font_dir = Path('/usr/share/fonts/truetype/dejavu')
def font(size, bold=False):
    return ImageFont.truetype(str(font_dir / ('DejaVuSans-Bold.ttf' if bold else 'DejaVuSans.ttf')), size)

for size in (192,512):
    icon=Image.new('RGB',(size,size),'#080810')
    draw=ImageDraw.Draw(icon)
    pad=round(size*.13)
    draw.rounded_rectangle((pad,pad,size-pad,size-pad),radius=round(size*.17),fill='#18132b',outline='#c084fc',width=max(2,size//112))
    draw.text((size*.50,size*.49),'SJ',font=font(round(size*.28),True),fill='#f8fafc',anchor='mm')
    icon.save(public / f'app-icon-{size}.png',optimize=True)

card=Image.new('RGB',(1200,630),'#080810')
draw=ImageDraw.Draw(card)
draw.rounded_rectangle((42,42,1158,588),radius=34,fill='#18132b',outline='#8b5cf6',width=3)
draw.text((102,145),'SJ',font=font(37,True),fill='#c084fc')
draw.text((101,227),'Shubham Jadhav',font=font(63,True),fill='#f8fafc')
draw.text((105,332),'Software Engineer',font=font(32),fill='#c084fc')
draw.text((105,391),'Full-Stack Developer · Pune, India',font=font(25),fill='#f8fafc')
photograph=ImageOps.fit(Image.open(public/'portrait.jpg'),(300,386),centering=(.5,.34))
mask=Image.new('L',photograph.size)
ImageDraw.Draw(mask).rounded_rectangle((0,0,299,385),radius=24,fill=255)
card.paste(photograph,(786,122),mask)
card.save(public/'social-preview.jpg',quality=82,optimize=True)

expression="import('./src/content.js').then(({summary,education,projects,skills,github,linkedin,email,site})=>console.log(JSON.stringify({summary,education,projects,skills,github,linkedin,email,site})))"
data=json.loads(subprocess.check_output(['node','-e',expression],text=True))
pdf=SimpleDocTemplate(str(public/'shubham-jadhav-resume.pdf'),pagesize=A4,
    leftMargin=47,rightMargin=47,topMargin=38,bottomMargin=38,
    title='Shubham Jadhav - Software Engineer Resume',author='Shubham Jadhav')
title=ParagraphStyle('title',fontName='Helvetica-Bold',fontSize=23,leading=27,textColor=colors.HexColor('#121021'),spaceAfter=6)
body=ParagraphStyle('body',fontName='Helvetica',fontSize=10.5,leading=15,textColor=colors.HexColor('#202026'),alignment=TA_LEFT,spaceAfter=4)
heading=ParagraphStyle('heading',parent=body,fontName='Helvetica-Bold',fontSize=12,leading=16,spaceBefore=9,spaceAfter=4,textColor=colors.HexColor('#322254'))
story=[Paragraph('Shubham Jadhav',title)]
def para(value,style=body):
    story.append(Paragraph(value,style))
def section(value):
    para(value,heading)
def link(url,label):
    return f'<link href="{escape(url)}" color="#36265D">{escape(label)}</link>'

para('Software Engineer / Full-Stack Developer | Pune, Maharashtra, India')
para(' · '.join([link('mailto:'+data['email'],data['email']),link(data['github'],'GitHub'),link(data['linkedin'],'LinkedIn'),link(data['site'],'Portfolio')]))
section('Professional Summary')
para(escape(data['summary'][0]))
section('Career Objective')
para('Open to software engineering and full-stack development roles.')
section('Education')
for entry in data['education']:
    detail=entry['detail']
    para(escape(entry['degree'][0])+' | '+escape(detail if isinstance(detail,str) else detail[0]))
section('Technical Skills')
for group,items in data['skills'].items():
    para('<b>'+escape(group)+':</b> '+escape(', '.join(items)))
section('Selected Projects')
for project in data['projects']:
    para('<b>'+link(data['github']+'/'+project['repo'],project['name'])+'</b> — '+escape(project['description'][0]))
pdf.build(story)
