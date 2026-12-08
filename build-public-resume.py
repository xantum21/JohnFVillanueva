"""Build the public one-page résumé (employer-neutral).

Run from the repo root:  python3 build-public-resume.py
Writes assets/john-villanueva-resume.pdf (and a plain-text copy if a second path is given).
After changing the text, also update the résumé text on resume.html.
"""
import os, sys
from pathlib import Path
from reportlab.lib.colors import HexColor
from reportlab.lib.enums import TA_LEFT
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import ParagraphStyle
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.pdfmetrics import stringWidth
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen.canvas import Canvas
from reportlab.platypus import Frame, Paragraph, Spacer

PDF = sys.argv[1] if len(sys.argv) > 1 else str(Path(__file__).resolve().parent / "assets" / "john-villanueva-resume.pdf")
TXT = sys.argv[2] if len(sys.argv) > 2 else os.devnull
NAVY, RED, GOLD, INK, MUTED, LINE = (HexColor(c) for c in ("#102A34", "#A43A42", "#D7A85A", "#243238", "#5C5B56", "#D8D0C4"))
D = "/usr/share/fonts/truetype/dejavu/"
pdfmetrics.registerFont(TTFont("R", D + "DejaVuSans.ttf"))
pdfmetrics.registerFont(TTFont("B", D + "DejaVuSans-Bold.ttf"))
pdfmetrics.registerFont(TTFont("S", D + "DejaVuSerif-Bold.ttf"))
pdfmetrics.registerFontFamily("R", normal="R", bold="B", italic="R", boldItalic="B")

NAME = "JOHN F. VILLANUEVA"
HEADLINE = "Associate Banker | Business Banking Background | East Bay, California"
CONTACT = "johnfvillanueva.com/contact.html  |  linkedin.com/in/johnfvillanueva"

# (section title, [items]); item = ("p", text) | ("role", title, meta, [bullets])
SECTIONS = [
    ("Profile", [
        ("p", "Associate Banker in retail banking with PNC business banking experience and finance coursework from Harvard Business "
              "School Online and Babson College. Building toward commercial credit for healthcare and tech companies, with interests in payments and fintech. "
              "Japanese speaker (JLPT N4) with community involvement in Houston and the Bay Area."),
    ]),
    ("Banking Experience", [
        ("role", "Associate Banker", "Retail banking, East Bay, CA | November 2026-Present", [
            "Help customers with transactions and account questions and connect them with specialist colleagues when they need more help.",
        ]),
        ("role", "Business Banking Development Associate - PNC Bank", "Houston, TX | August 2022-September 2023", [
            "Supported a team of business bankers whose clients included companies with $1 million to $5 million in annual revenue.",
            "Worked regularly with teams in underwriting, treasury management, merchant services and payments, healthcare banking, and commercial banking.",
            "Connected clients with lending, treasury, and merchant services specialists and tracked activity in Salesforce. Rotated through underwriting and shadowed healthcare banking.",
            "Earned PNC Certified Minority Business Advocate (2022) and Certified Women's Business Advocate (2023) designations.",
        ]),
    ]),
    ("Earlier Experience", [
        ("p", "<b>Lead Web Development Associate</b>, 3STEPS4WARD (2023) | <b>Marketing Director</b>, COPMORE Partners (2021) | "
              "<b>Japanese Teaching Assistant and Tutor</b>, CSU East Bay (2021-2022) | <b>Customer Service Supervisor III</b>, "
              "Fry's Electronics (2018-2019; promoted to supervisor within three weeks)"),
    ]),
    ("Education", [
        ("p", "<b>BS Business Administration, Marketing Management</b> - California State University, East Bay | 2022 | GPA 3.82 | "
              "Minor in Japanese Language and Culture | President, American Marketing Association chapter"),
        ("p", "<b>Bachelor of Science in Nursing coursework</b> - Nightingale College | 2024-Present | GPA 3.84 | Sigma Theta Tau International"),
        ("p", "<b>Associate of Liberal Arts, Honors</b> - Los Medanos College | 2015 | Honors Scholar"),
    ]),
    ("Certificates", [
        ("p", "<b>Harvard Business School Online</b> - Certificate of Specialization in Finance and Accounting (2022): Leading with Finance, "
              "Financial Accounting, Alternative Investments"),
        ("p", "<b>HarvardX</b> - Leadership and Communication (2024); Leading in a Remote Environment (2024)"),
        ("p", "<b>Cornell University (eCornell)</b> - Digital Marketing (2023) | <b>Babson College</b> - Fundamentals of Financial Analysis | "
              "<b>Indiana University</b> - Personal Finance"),
    ]),
    ("Languages and Community", [
        ("p", "<b>Languages:</b> English (native); Japanese (JLPT N4); Mandarin (HSK 2); Tagalog and Spanish (beginner)"),
        ("p", "Filipino Young Professionals of Houston, member (2022-2023) | Houston Japanese-language meetup, now Houston Nihongo Kai (2022-2023) | "
              "Tokyo Night Festival, guest services volunteer (2022) | CSU East Bay American Language Program and Global Academy, "
              "speaking volunteer (2021-2022)"),
    ]),
    ("Honors and Skills", [
        ("p", "Honors research presentations at Stanford University (2015) and UC Berkeley (2018); Smith Center Pitch Day finalist (2022); "
              "1st place, intramural speech competition (2015)"),
        ("p", "Relationship management | Credit and lending fundamentals | Treasury and merchant services exposure | Salesforce | "
              "Google Ads | WordPress | Webflow | Adobe Creative Suite"),
    ]),
]

def plain(text):
    import re
    return re.sub(r"<[^>]+>", "", text)

# ------------------------------------------------------------------ text version
lines = [NAME, HEADLINE, CONTACT, ""]
for title, items in SECTIONS:
    lines.append(title.upper())
    for it in items:
        if it[0] == "p":
            lines.append(plain(it[1]))
        else:
            lines += [f"{it[1]}", it[2]] + [f"- {b}" for b in it[3]]
    lines.append("")
lines.append("Public résumé | Contact: johnfvillanueva.com/contact.html | Updated December 6, 2026")
open(TXT, "w", encoding="utf-8").write("\n".join(lines))

# ------------------------------------------------------------------ PDF
c = Canvas(PDF, pagesize=letter, pageCompression=1)
c.setTitle("John F. Villanueva - Public Resume"); c.setAuthor("John F. Villanueva")
c.setSubject("Banking, business, education, certificates, languages, and community")
c.setFillColor(NAVY); c.setFont("S", 20.5); c.drawString(38, 750, NAME)
c.setFillColor(INK); c.setFont("B", 9.4); c.drawString(38, 733, HEADLINE)
c.setFillColor(MUTED); c.setFont("R", 7.9); c.drawString(38, 718, CONTACT)
w1 = stringWidth("johnfvillanueva.com/contact.html", "R", 7.9)
c.linkURL("https://johnfvillanueva.com/contact.html", (38, 716, 38 + w1, 727), relative=0)
x2 = 38 + stringWidth("johnfvillanueva.com/contact.html  |  ", "R", 7.9)
c.linkURL("https://www.linkedin.com/in/johnfvillanueva/", (x2, 716, x2 + stringWidth("linkedin.com/in/johnfvillanueva", "R", 7.9), 727), relative=0)
c.setStrokeColor(NAVY); c.setLineWidth(1.4); c.line(36, 705, 576, 705)
c.setStrokeColor(GOLD); c.setLineWidth(3); c.line(36, 705, 132, 705)

st = {
    "sec": ParagraphStyle("sec", fontName="B", fontSize=9.6, leading=11.6, textColor=RED),
    "role": ParagraphStyle("role", fontName="B", fontSize=9.8, leading=11.8, textColor=NAVY),
    "meta": ParagraphStyle("meta", fontName="R", fontSize=8.1, leading=9.8, textColor=MUTED),
    "bul": ParagraphStyle("bul", fontName="R", fontSize=8.7, leading=11.2, textColor=INK, leftIndent=10, firstLineIndent=-7, spaceAfter=1.2),
    "p": ParagraphStyle("p", fontName="R", fontSize=8.7, leading=11.3, textColor=INK, spaceAfter=2.0, alignment=TA_LEFT),
}
flow = []
for title, items in SECTIONS:
    flow += [Paragraph(title.upper(), st["sec"]), Spacer(1, 2.5)]
    for it in items:
        if it[0] == "p":
            flow.append(Paragraph(it[1].replace("&", "&amp;").replace("&amp;amp;", "&amp;"), st["p"]))
        else:
            flow += [Paragraph(it[1], st["role"]), Paragraph(it[2], st["meta"]), Spacer(1, 1.5)]
            flow += [Paragraph("<bullet>&bull;</bullet>" + b, st["bul"]) for b in it[3]]
            flow.append(Spacer(1, 3))
    flow.append(Spacer(1, 6))
frame = Frame(38, 45, 536, 650, leftPadding=0, rightPadding=0, topPadding=0, bottomPadding=0)
frame.addFromList(flow, c)
if flow:
    raise SystemExit(f"résumé overflowed one page ({len(flow)} blocks left)")
c.setStrokeColor(LINE); c.setLineWidth(0.6); c.line(36, 35, 576, 35)
c.setFillColor(MUTED); c.setFont("R", 6.8)
c.drawString(36, 23, "Public résumé | Contact: johnfvillanueva.com/contact.html")
c.drawRightString(576, 23, "Updated December 6, 2026")
c.save()
print("built", PDF)
