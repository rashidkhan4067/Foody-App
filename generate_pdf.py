import os
import sys
from datetime import datetime
from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.lib.colors import HexColor
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak, KeepTogether, Image
from reportlab.pdfgen import canvas

# Colors mapping
PRIMARY_COLOR = HexColor('#FF5A36')    # Gourmet Coral
SECONDARY_COLOR = HexColor('#F59E0B')  # Warm Gold
TEXT_DARK = HexColor('#111827')        # Premium Charcoal
TEXT_MUTED = HexColor('#4B5563')       # Medium Slate Gray
BORDER_COLOR = HexColor('#E5E7EB')     # Light Gray
BG_LIGHT = HexColor('#F9FAFB')         # Off-white background

class NumberedCanvas(canvas.Canvas):
    """
    Two-pass canvas to dynamically compute and render total page count
    and draw consistent headers/footers on all pages (excluding cover).
    """
    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self._saved_page_states = []

    def showPage(self):
        self._saved_page_states.append(dict(self.__dict__))
        self._startPage()

    def save(self):
        num_pages = len(self._saved_page_states)
        for state in self._saved_page_states:
            self.__dict__.update(state)
            self.draw_page_decorations(num_pages)
            super().showPage()
        super().save()

    def draw_page_decorations(self, page_count):
        # Skip header/footer on cover page (Page 1)
        if self._pageNumber == 1:
            return

        self.saveState()
        self.setFont("Helvetica-Bold", 8)
        self.setFillColor(TEXT_MUTED)
        
        # Draw Header
        self.drawString(54, 750, "FOODY PLATFORM")
        self.setFont("Helvetica", 8)
        self.drawRightString(558, 750, "TECHNICAL DOCUMENTATION")
        
        # Header line
        self.setStrokeColor(BORDER_COLOR)
        self.setLineWidth(0.75)
        self.line(54, 742, 558, 742)
        
        # Draw Footer
        self.setFont("Helvetica", 8)
        self.drawString(54, 45, "© 2026 Foody Inc. Confidential & Proprietary.")
        self.drawRightString(558, 45, f"Page {self._pageNumber} of {page_count}")
        
        # Footer line
        self.line(54, 55, 558, 55)
        self.restoreState()

def build_pdf(filename="Foody_Project_Documentation.pdf"):
    # Target path: Letter size, 0.75 in margins (54 points)
    # Top and bottom margin needs space for headers (72 points spacing)
    doc = SimpleDocTemplate(
        filename,
        pagesize=letter,
        leftMargin=54,
        rightMargin=54,
        topMargin=72,
        bottomMargin=72
    )

    styles = getSampleStyleSheet()

    # Custom styles definitions
    title_style = ParagraphStyle(
        'CoverTitle',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=38,
        leading=44,
        textColor=PRIMARY_COLOR,
        alignment=1, # Center
        spaceAfter=10
    )
    
    subtitle_style = ParagraphStyle(
        'CoverSubtitle',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=15,
        leading=20,
        textColor=TEXT_DARK,
        alignment=1, # Center
        spaceAfter=6
    )

    desc_style = ParagraphStyle(
        'CoverDesc',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=11,
        leading=16,
        textColor=TEXT_MUTED,
        alignment=1, # Center
        spaceAfter=40
    )

    meta_style = ParagraphStyle(
        'CoverMeta',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=10,
        leading=14,
        textColor=TEXT_DARK,
        alignment=1
    )

    h1_style = ParagraphStyle(
        'Heading1_Custom',
        parent=styles['Heading1'],
        fontName='Helvetica-Bold',
        fontSize=20,
        leading=24,
        textColor=TEXT_DARK,
        spaceBefore=22,
        spaceAfter=12,
        keepWithNext=True
    )

    h2_style = ParagraphStyle(
        'Heading2_Custom',
        parent=styles['Heading2'],
        fontName='Helvetica-Bold',
        fontSize=13,
        leading=17,
        textColor=PRIMARY_COLOR,
        spaceBefore=14,
        spaceAfter=8,
        keepWithNext=True
    )

    body_style = ParagraphStyle(
        'Body_Custom',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=10,
        leading=15,
        textColor=TEXT_DARK,
        spaceAfter=10
    )

    bullet_style = ParagraphStyle(
        'Bullet_Custom',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=10,
        leading=14,
        textColor=TEXT_DARK,
        leftIndent=15,
        firstLineIndent=-10,
        spaceAfter=6
    )

    table_header_style = ParagraphStyle(
        'TableHeader',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=9,
        leading=12,
        textColor=colors.white
    )

    table_cell_style = ParagraphStyle(
        'TableCell',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=9,
        leading=12,
        textColor=TEXT_DARK
    )

    table_cell_bold_style = ParagraphStyle(
        'TableCellBold',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=9,
        leading=12,
        textColor=TEXT_DARK
    )

    story = []

    # ==========================================
    # COVER PAGE
    # ==========================================
    story.append(Spacer(1, 100))
    
    # Render logo if available in assets
    logo_path = 'assets/icon.png'
    if os.path.exists(logo_path):
        story.append(Image(logo_path, width=120, height=120))
        story.append(Spacer(1, 30))
    else:
        story.append(Spacer(1, 120))

    story.append(Paragraph("FOODY", title_style))
    story.append(Paragraph("Premium Mobile Food Delivery Application", subtitle_style))
    story.append(Paragraph("System Architecture, Design Specifications & Production Deployment", desc_style))
    
    story.append(Spacer(1, 120))
    story.append(Paragraph("TECHNICAL DOCUMENTATION MANUAL", meta_style))
    story.append(Paragraph("<b>Version:</b> 1.0.0  |  <b>Expo SDK:</b> 56.0  |  <b>React Native:</b> 0.85", ParagraphStyle('MetaSub', parent=meta_style, fontName='Helvetica', textColor=TEXT_MUTED, spaceBefore=4)))
    story.append(Paragraph(f"<b>Published:</b> {datetime.now().strftime('%B %Y')}", ParagraphStyle('MetaSub2', parent=meta_style, fontName='Helvetica', textColor=TEXT_MUTED, spaceBefore=4)))
    story.append(PageBreak())

    # ==========================================
    # EXECUTIVE SUMMARY
    # ==========================================
    story.append(Paragraph("1. Executive Summary", h1_style))
    story.append(Paragraph(
        "<b>Foody</b> is a professional, mobile-first food delivery application designed to deliver an upscale culinary browsing and purchasing experience. Leveraging a modern aesthetic framework, the platform offers fluid state transitions, offline robustness, secure multi-channel user authentication, and clear checkout pipelines.",
        body_style
    ))
    story.append(Paragraph("Core Platform Attributes & Features:", h2_style))
    
    features = [
        "<b>Modern Gourmet Aesthetic</b>: High-contrast responsive layout designed around a curated culinary palette featuring Gourmet Coral, Warm Gold, Slate, and Charcoal.",
        "<b>Resilient Storage & Offline Syncing</b>: Integrated AsyncStorage fallback that guarantees uninterrupted search and restaurant browsing if Firestore services encounter connectivity delays or permission locks.",
        "<b>Dynamic Cart State Handler</b>: Built with structured, asynchronous state logic that resolves side-effects (like visual toast notifications) independently of component render loops, eliminating state crashes.",
        "<b>Robust User Profiles</b>: Firebase Auth integration paired with automated AsyncStorage profile syncing and storage wrappers for image/avatar updates."
    ]
    for feat in features:
        story.append(Paragraph(f"• {feat}", bullet_style))
    
    story.append(Spacer(1, 10))

    # ==========================================
    # TECHNICAL ARCHITECTURE
    # ==========================================
    story.append(Paragraph("2. System & Library Architecture", h1_style))
    story.append(Paragraph(
        "The application architecture utilizes React Context API providers to control shared logic, coupled with React Navigation stacks that isolate authenticated modules from public gates.",
        body_style
    ))
    
    # Tech Stack Table
    tech_data = [
        [Paragraph("Layer", table_header_style), Paragraph("Framework / Component", table_header_style), Paragraph("Version / Usage", table_header_style)],
        [Paragraph("Core Runtime", table_cell_bold_style), Paragraph("Expo SDK / React Native", table_cell_style), Paragraph("SDK 56.0.11 / RN 0.85.3", table_cell_style)],
        [Paragraph("State Control", table_cell_bold_style), Paragraph("React Context API Providers", table_cell_style), Paragraph("AuthContext, CartContext, ToastContext", table_cell_style)],
        [Paragraph("Data Storage", table_cell_bold_style), Paragraph("Firebase / Firestore Core", table_cell_style), Paragraph("Firestore v12.14.0 client sdk", table_cell_style)],
        [Paragraph("Local Cache", table_cell_bold_style), Paragraph("AsyncStorage", table_cell_style), Paragraph("@react-native-async-storage/async-storage", table_cell_style)],
        [Paragraph("Routing / Nav", table_cell_bold_style), Paragraph("React Navigation Native / Stacks", table_cell_style), Paragraph("Bottom-Tabs v7, Stack-Navigator v7", table_cell_style)],
        [Paragraph("Asset Icons", table_cell_bold_style), Paragraph("Lucide React Native", table_cell_style), Paragraph("lucide-react-native vector icons", table_cell_style)],
    ]
    
    tech_table = Table(tech_data, colWidths=[110, 220, 174])
    tech_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), PRIMARY_COLOR),
        ('ALIGN', (0,0), (-1,-1), 'LEFT'),
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
        ('BOTTOMPADDING', (0,0), (-1,-1), 8),
        ('TOPPADDING', (0,0), (-1,-1), 8),
        ('LEFTPADDING', (0,0), (-1,-1), 8),
        ('RIGHTPADDING', (0,0), (-1,-1), 8),
        ('ROWBACKGROUNDS', (0,1), (-1,-1), [colors.white, BG_LIGHT]),
        ('GRID', (0,0), (-1,-1), 0.5, BORDER_COLOR),
    ]))
    story.append(tech_table)
    story.append(Spacer(1, 12))

    story.append(Paragraph("Navigation Framework Structure:", h2_style))
    story.append(Paragraph(
        "Navigation is divided into two distinct scopes, enforced by the user session state inside <code>AppNavigator</code>:",
        body_style
    ))
    story.append(Paragraph(
        "1. <b>Public Authentication Stack</b>: Screens for login (<code>Login</code>) and signup (<code>Signup</code>). Secured behind authentication guards.",
        bullet_style
    ))
    story.append(Paragraph(
        "2. <b>Protected Application Stack</b>: Entry point mounts <code>MainTabs</code> (bottom tab routing for <code>HomeStack</code>, <code>Search</code>, <code>Orders</code>, and <code>Profile</code>), while overlaying detail view stacks (<code>Restaurant</code>, <code>Cart</code>, and <code>OrderTracking</code>) to provide clean card overlays without header blocks.",
        bullet_style
    ))
    
    story.append(PageBreak())

    # ==========================================
    # SYSTEM RESILIENCY & FIREBASE FALLBACK
    # ==========================================
    story.append(Paragraph("3. Resilient Database & Fallback Layer", h1_style))
    story.append(Paragraph(
        "To avoid loading hangs and unresponsiveness (which occurs if network firewalls block Firestore access, or database indices are building), the application introduces a self-healing Firestore wrapper inside <code>db.js</code>:",
        body_style
    ))
    
    # Resiliency code flow table
    res_data = [
        [Paragraph("Mechanism", table_header_style), Paragraph("Implementation Flow", table_header_style)],
        [Paragraph("<b>Timeout Protection</b>", table_cell_bold_style), Paragraph("All fetch operations run inside a Promise wrapper capped at 2.5 seconds. If connection is not established, the promise throws a timeout exception.", table_cell_style)],
        [Paragraph("<b>Local Fallback</b>", table_cell_bold_style), Paragraph("If any Firestore transaction fails or times out, the app automatically changes target to AsyncStorage, pulling seeded restaurants, cuisines, and menu items to maintain runtime usability.", table_cell_style)],
        [Paragraph("<b>Google Auth Resilience</b>", table_cell_bold_style), Paragraph("In AuthContext.js, if Firestore user-profile creation permissions fail, user credentials fallback to AsyncStorage local profile caching, bypassing firebase blockages.", table_cell_style)],
    ]
    res_table = Table(res_data, colWidths=[140, 364])
    res_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), TEXT_DARK),
        ('ALIGN', (0,0), (-1,-1), 'LEFT'),
        ('VALIGN', (0,0), (-1,-1), 'TOP'),
        ('BOTTOMPADDING', (0,0), (-1,-1), 8),
        ('TOPPADDING', (0,0), (-1,-1), 8),
        ('LEFTPADDING', (0,0), (-1,-1), 8),
        ('RIGHTPADDING', (0,0), (-1,-1), 8),
        ('ROWBACKGROUNDS', (0,1), (-1,-1), [colors.white, BG_LIGHT]),
        ('GRID', (0,0), (-1,-1), 0.5, BORDER_COLOR),
    ]))
    story.append(res_table)
    story.append(Spacer(1, 14))

    # ==========================================
    # DESIGN SYSTEM & UI TOKENS
    # ==========================================
    story.append(Paragraph("4. Premium Design System & UI Specification", h1_style))
    story.append(Paragraph(
        "The interface uses a strict design token scheme specified in <code>colors.js</code>. Component styles consume these variables directly to ensure theme consistency.",
        body_style
    ))

    # Color tokens Table
    color_data = [
        [Paragraph("Token Key", table_header_style), Paragraph("Hex Code", table_header_style), Paragraph("Visual Intent & Application", table_header_style)],
        [Paragraph("primary", table_cell_bold_style), Paragraph("#FF5A36", table_cell_style), Paragraph("Coral Orange. High visibility brand highlights, buttons, prices.", table_cell_style)],
        [Paragraph("primaryLight", table_cell_bold_style), Paragraph("#FFF0EC", table_cell_style), Paragraph("Soft Coral. Active chips background, soft indicator pills.", table_cell_style)],
        [Paragraph("secondary", table_cell_bold_style), Paragraph("#F59E0B", table_cell_style), Paragraph("Warm Gold. Used for star ratings and secondary indicators.", table_cell_style)],
        [Paragraph("background", table_cell_bold_style), Paragraph("#F9FAFB", table_cell_style), Paragraph("Sleek warm off-white for all primary screen backgrounds.", table_cell_style)],
        [Paragraph("cardBg", table_cell_bold_style), Paragraph("#FFFFFF", table_cell_style), Paragraph("Crisp pure white. High elevation panels, food cards, wrappers.", table_cell_style)],
        [Paragraph("textDark", table_cell_bold_style), Paragraph("#111827", table_cell_style), Paragraph("Charcoal Black. Premium readability for titles, labels.", table_cell_style)],
        [Paragraph("textMuted", table_cell_bold_style), Paragraph("#4B5563", table_cell_style), Paragraph("Medium Grey. Balance for paragraphs, categories, subtitles.", table_cell_style)],
        [Paragraph("border", table_cell_bold_style), Paragraph("#F3F4F6", table_cell_style), Paragraph("Subtle light grey for line segments and input outlines.", table_cell_style)],
        [Paragraph("success", table_cell_bold_style), Paragraph("#10B981", table_cell_style), Paragraph("Emerald green. Active orders, promo codes, delivery milestones.", table_cell_style)],
    ]
    color_table = Table(color_data, colWidths=[100, 90, 314])
    color_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), PRIMARY_COLOR),
        ('ALIGN', (0,0), (-1,-1), 'LEFT'),
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
        ('BOTTOMPADDING', (0,0), (-1,-1), 6),
        ('TOPPADDING', (0,0), (-1,-1), 6),
        ('LEFTPADDING', (0,0), (-1,-1), 8),
        ('RIGHTPADDING', (0,0), (-1,-1), 8),
        ('ROWBACKGROUNDS', (0,1), (-1,-1), [colors.white, BG_LIGHT]),
        ('GRID', (0,0), (-1,-1), 0.5, BORDER_COLOR),
    ]))
    story.append(color_table)
    
    story.append(PageBreak())

    # ==========================================
    # EAS BUILD & COMPILATION RESOLUTIONS
    # ==========================================
    story.append(Paragraph("5. EAS Cloud Build & Compilation Solutions", h1_style))
    story.append(Paragraph(
        "To publish and test the application on physical hardware, we configured the Expo Application Services (EAS) cloud pipeline. Below are the key configuration files and diagnostics resolved during the compilation cycle:",
        body_style
    ))
    
    story.append(Paragraph("EAS Build Settings (eas.json):", h2_style))
    story.append(Paragraph(
        "EAS compiles utilizing the custom <code>preview</code> profile. By specifying <code>\"buildType\": \"apk\"</code> for Android, the cloud output delivers a direct installable APK file instead of the Google Play Store standard AAB archive. This facilitates immediate local verification.",
        body_style
    ))
    
    story.append(Paragraph("Resolved AAPT2 Resource Compiler Failure:", h2_style))
    story.append(Paragraph(
        "During release assembly, the Android Asset Packaging Tool (AAPT2) threw compile exceptions (<code>assets_icon.png: AAPT: error: file failed to compile</code>) in Gradle.",
        body_style
    ))
    story.append(Paragraph(
        "<b>Root Cause</b>: The application icon files were generated as JPEGs but saved with a `.png` file extension. The AAPT2 compiler strictly scans standard PNG magic byte headers and rejects mismatched containers.",
        body_style
    ))
    story.append(Paragraph(
        "<b>Diagnostic Action</b>: We ran a signature scanner Python script that read the file headers. Mismatched files were opened with Python's <code>PIL</code> module and correctly serialized as true PNGs. Subsequent EAS builds finished without compilation issues.",
        body_style
    ))
    
    story.append(Spacer(1, 15))
    
    # Verification and Commands Table
    cmd_data = [
        [Paragraph("Build Phase", table_header_style), Paragraph("Command / Utility", table_header_style), Paragraph("Purpose / Outcome", table_header_style)],
        [Paragraph("Expo Development", table_cell_bold_style), Paragraph("<code>npm start</code>", table_cell_style), Paragraph("Launches local Metro bundler dev server.", table_cell_style)],
        [Paragraph("EAS Authentication", table_cell_bold_style), Paragraph("<code>npx eas-cli login</code>", table_cell_style), Paragraph("Logs user into the Expo developer account.", table_cell_style)],
        [Paragraph("Project Linkage", table_cell_bold_style), Paragraph("<code>npx eas-cli project:init</code>", table_cell_style), Paragraph("Associates project with Expo, injecting projectId.", table_cell_style)],
        [Paragraph("Cloud Build", table_cell_bold_style), Paragraph("<code>npm run build:apk</code>", table_cell_style), Paragraph("Compiles and bundles the standalone Android APK.", table_cell_style)],
    ]
    cmd_table = Table(cmd_data, colWidths=[110, 170, 224])
    cmd_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), TEXT_DARK),
        ('ALIGN', (0,0), (-1,-1), 'LEFT'),
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
        ('BOTTOMPADDING', (0,0), (-1,-1), 8),
        ('TOPPADDING', (0,0), (-1,-1), 8),
        ('LEFTPADDING', (0,0), (-1,-1), 8),
        ('RIGHTPADDING', (0,0), (-1,-1), 8),
        ('ROWBACKGROUNDS', (0,1), (-1,-1), [colors.white, BG_LIGHT]),
        ('GRID', (0,0), (-1,-1), 0.5, BORDER_COLOR),
    ]))
    story.append(cmd_table)

    # Build the document
    doc.build(story, canvasmaker=NumberedCanvas)
    print(f"Documentation successfully generated: {filename}")

if __name__ == "__main__":
    build_pdf()
