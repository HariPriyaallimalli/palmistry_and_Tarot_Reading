import io
import os
from datetime import datetime
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch
from reportlab.lib import colors
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, PageBreak, Image, Table, TableStyle
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont

# Register fonts
STATIC_DIR = os.path.join(os.path.dirname(__file__), '..', '..', 'static')
FONTS_DIR = os.path.join(STATIC_DIR, 'fonts')

def register_fonts():
    try:
        pdfmetrics.registerFont(TTFont('NotoSans', os.path.join(FONTS_DIR, 'NotoSans-Regular.ttf')))
        pdfmetrics.registerFont(TTFont('NotoSansTelugu', os.path.join(FONTS_DIR, 'NotoSansTelugu-Regular.ttf')))
        pdfmetrics.registerFont(TTFont('NotoSansDevanagari', os.path.join(FONTS_DIR, 'NotoSansDevanagari-Regular.ttf')))
    except Exception as e:
        pass

register_fonts()

def get_font_name(lang: str) -> str:
    if lang == 'te':
        return 'NotoSansTelugu'
    if lang == 'hi':
        return 'NotoSansDevanagari'
    return 'NotoSans'

def generate_reading_pdf(session_data: dict, profile: dict, notifications: list, lang: str = 'en') -> io.BytesIO:
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=letter,
                            rightMargin=72, leftMargin=72,
                            topMargin=72, bottomMargin=72)
    
    font_name = get_font_name(lang)
    
    # Custom styles
    styles = getSampleStyleSheet()
    title_style = ParagraphStyle(
        'TitleStyle',
        parent=styles['Heading1'],
        fontName=font_name,
        fontSize=24,
        spaceAfter=14,
        textColor=colors.HexColor('#2c3e50'),
        alignment=1 # Center
    )
    
    heading_style = ParagraphStyle(
        'HeadingStyle',
        parent=styles['Heading2'],
        fontName=font_name,
        fontSize=16,
        spaceAfter=12,
        spaceBefore=12,
        textColor=colors.HexColor('#34495e')
    )
    
    subheading_style = ParagraphStyle(
        'SubHeadingStyle',
        parent=styles['Heading3'],
        fontName=font_name,
        fontSize=12,
        spaceAfter=8,
        spaceBefore=8,
        textColor=colors.HexColor('#7f8c8d')
    )
    
    normal_style = ParagraphStyle(
        'NormalStyle',
        parent=styles['Normal'],
        fontName=font_name,
        fontSize=11,
        leading=16,
        spaceAfter=8
    )

    bold_style = ParagraphStyle(
        'BoldStyle',
        parent=styles['Normal'],
        fontName=font_name,
        fontSize=11,
        leading=16,
        spaceAfter=8
    )

    elements = []

    # --- COVER PAGE ---
    elements.append(Spacer(1, 2 * inch))
    elements.append(Paragraph("Aura Intelligence", ParagraphStyle('AuraTitle', fontName=font_name, fontSize=30, alignment=1, textColor=colors.HexColor('#8e44ad'))))
    elements.append(Spacer(1, 0.5 * inch))
    elements.append(Paragraph("AI Palmistry & Tarot Intelligence Report", title_style))
    elements.append(Spacer(1, 1 * inch))
    
    elements.append(Paragraph(f"<b>Seeker:</b> {profile.get('name', 'Unknown')}", ParagraphStyle('Seeker', fontName=font_name, fontSize=14, alignment=1)))
    elements.append(Paragraph(f"<b>Report ID:</b> {session_data.get('id', 'N/A')}", ParagraphStyle('ReportId', fontName=font_name, fontSize=10, alignment=1, textColor=colors.gray)))
    elements.append(Paragraph(f"<b>Date:</b> {datetime.now().strftime('%B %d, %Y')}", ParagraphStyle('Date', fontName=font_name, fontSize=10, alignment=1, textColor=colors.gray)))
    elements.append(Paragraph(f"<b>Language:</b> {lang.upper()}", ParagraphStyle('Lang', fontName=font_name, fontSize=10, alignment=1, textColor=colors.gray)))
    elements.append(PageBreak())

    # --- USER PROFILE ---
    elements.append(Paragraph("Seeker Profile", heading_style))
    
    profile_data = [
        ["Full Name", profile.get("name", "N/A")],
        ["Age Group", profile.get("age_group", "N/A")],
        ["Gender", profile.get("gender", "N/A")],
        ["Occupation", profile.get("occupation", "N/A")],
        ["Education", profile.get("education", "N/A")],
        ["Relationship Status", profile.get("relationship_status", "N/A")],
        ["Main Concern", profile.get("main_concern", "N/A")],
    ]
    
    # Filter out goals if they are lists and flatten them
    goals = profile.get("goals", [])
    if isinstance(goals, list):
        goals_str = ", ".join(goals)
    else:
        goals_str = str(goals)
    profile_data.append(["Goals", goals_str])
    
    t = Table(profile_data, colWidths=[2*inch, 4*inch])
    t.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (0, -1), colors.HexColor('#f8f9fa')),
        ('TEXTCOLOR', (0, 0), (-1, -1), colors.black),
        ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
        ('FONTNAME', (0, 0), (-1, -1), font_name),
        ('FONTSIZE', (0, 0), (-1, -1), 11),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 8),
        ('TOPPADDING', (0, 0), (-1, -1), 8),
        ('GRID', (0, 0), (-1, -1), 1, colors.HexColor('#ecf0f1')),
    ]))
    elements.append(t)
    elements.append(PageBreak())

    # --- PALM READING ---
    palm_data = session_data.get('palm_data') or session_data.get('palm_insights')
    if palm_data:
        elements.append(Paragraph("Palmistry Analysis", heading_style))
        if isinstance(palm_data, dict):
            # Try to add image
            img_url = palm_data.get('image_url')
            if img_url and img_url.startswith('http'):
                try:
                    # In a real app we might download it, here we assume it's local or can be fetched
                    import urllib.request
                    from PIL import Image as PILImage
                    req = urllib.request.Request(img_url, headers={'User-Agent': 'Mozilla/5.0'})
                    with urllib.request.urlopen(req) as response:
                        img_data = response.read()
                        img_io = io.BytesIO(img_data)
                        img = Image(img_io, width=3*inch, height=3*inch)
                        elements.append(img)
                        elements.append(Spacer(1, 0.2*inch))
                except Exception as e:
                    pass
            
            elements.append(Paragraph(f"<b>Hand Type:</b> {palm_data.get('hand_type', 'N/A')}", normal_style))
            
            lines = palm_data.get('detected_lines', {})
            if lines:
                elements.append(Paragraph("<b>Technical Analysis:</b>", normal_style))
                for line_name, line_info in lines.items():
                    elements.append(Paragraph(f"- {line_name.replace('_', ' ').title()}: Length {line_info.get('length')}, Clarity {line_info.get('clarity')}", normal_style))
            
            elements.append(Spacer(1, 0.2*inch))
            
            insights = palm_data.get('insights', {})
            if insights and isinstance(insights, dict):
                elements.append(Paragraph("<b>Personalized Palm Reading</b>", subheading_style))
                for k, v in insights.items():
                    if k != 'scoring':
                        elements.append(Paragraph(k.replace('_', ' ').title(), subheading_style))
                        elements.append(Paragraph(str(v).replace('\n', '<br/>'), normal_style))
        else:
            # Just text or something else
             elements.append(Paragraph(str(palm_data).replace('\n', '<br/>'), normal_style))
        
        elements.append(PageBreak())

    # --- TAROT READING ---
    tarot_data = session_data.get('tarot_data') or session_data.get('tarot_insights')
    if tarot_data:
        elements.append(Paragraph("Tarot Spread Analysis", heading_style))
        if isinstance(tarot_data, dict):
            elements.append(Paragraph(f"<b>Spread Layout:</b> {tarot_data.get('spread_name', 'N/A')}", normal_style))
            
            cards = tarot_data.get('cards_drawn', [])
            for c in cards:
                orientation = "Upright" if c.get('is_upright') else "Reversed"
                elements.append(Paragraph(f"<b>Position {c.get('position', '')}: {c.get('name')} ({orientation})</b>", normal_style))
                elements.append(Paragraph(c.get('meaning', ''), normal_style))
                elements.append(Spacer(1, 0.1*inch))
            
            insights = tarot_data.get('insights', {})
            if insights and isinstance(insights, dict):
                elements.append(Paragraph("<b>Personalized Tarot Reading</b>", subheading_style))
                for k, v in insights.items():
                    if k != 'scoring':
                        elements.append(Paragraph(k.replace('_', ' ').title(), subheading_style))
                        elements.append(Paragraph(str(v).replace('\n', '<br/>'), normal_style))
        else:
             elements.append(Paragraph(str(tarot_data).replace('\n', '<br/>'), normal_style))
             
        elements.append(PageBreak())

    # --- COMBINED AI CONSULTATION ---
    combined = session_data.get('generated_insights')
    if combined and isinstance(combined, dict):
        elements.append(Paragraph("Combined AI Synthesis", heading_style))
        for k, v in combined.items():
            if k != 'scoring':
                elements.append(Paragraph(k.replace('_', ' ').title(), subheading_style))
                elements.append(Paragraph(str(v).replace('\n', '<br/>'), normal_style))
                elements.append(Spacer(1, 0.1*inch))
        elements.append(PageBreak())

    # --- AI RECOMMENDATIONS ---
    recommendations = session_data.get('recommendations')
    if recommendations and isinstance(recommendations, list):
        elements.append(Paragraph("Actionable Recommendations", heading_style))
        for rec in recommendations:
            cat = rec.get('category', 'Recommendation')
            text = rec.get('recommendation', '')
            elements.append(Paragraph(f"<b>{cat.upper()}</b>", subheading_style))
            elements.append(Paragraph(text, normal_style))
            elements.append(Spacer(1, 0.1*inch))
        elements.append(Spacer(1, 0.3*inch))

    # --- NOTIFICATIONS ---
    if notifications:
        elements.append(Paragraph("System Notifications & Action Items", heading_style))
        for notif in notifications:
            title = notif.get('title', 'Notification')
            message = notif.get('message', '')
            elements.append(Paragraph(f"<b>{title}</b>: {message}", normal_style))
            elements.append(Spacer(1, 0.1*inch))

    # --- FOOTER / OUTRO ---
    elements.append(Spacer(1, 1*inch))
    elements.append(Paragraph("<i>\"The future belongs to those who prepare for it today.\"</i>", ParagraphStyle('Quote', fontName=font_name, fontSize=14, alignment=1, textColor=colors.HexColor('#7f8c8d'))))
    elements.append(Spacer(1, 0.5*inch))
    elements.append(Paragraph("Aura Intelligence Systems • Automatically Generated Official Document", ParagraphStyle('Footer1', fontName=font_name, fontSize=8, alignment=1, textColor=colors.gray)))
    elements.append(Paragraph(f"Generated at {datetime.now().strftime('%Y-%m-%d %H:%M:%S')} • Report ID: {session_data.get('id', 'N/A')}", ParagraphStyle('Footer2', fontName=font_name, fontSize=8, alignment=1, textColor=colors.gray)))

    # Build PDF
    # Define footer function to draw on every page
    def add_footer(canvas, doc):
        canvas.saveState()
        canvas.setFont(font_name, 9)
        canvas.setFillColor(colors.gray)
        canvas.drawString(inch, 0.5 * inch, f"Aura Intelligence | Report ID: {session_data.get('id', 'N/A')}")
        canvas.drawRightString(7.5 * inch, 0.5 * inch, f"Page {doc.page}")
        canvas.restoreState()

    doc.build(elements, onFirstPage=add_footer, onLaterPages=add_footer)
    
    buffer.seek(0)
    return buffer
