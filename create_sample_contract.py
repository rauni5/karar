import io
from PIL import Image, ImageDraw, ImageFont
import json
from fastapi.testclient import TestClient
from app.main import app

def create_synthetic_contract_image(output_path="synthetic_contract_page1.jpg"):
    # Create a clean document image
    img = Image.new("RGB", (1200, 1600), color=(255, 255, 255))
    draw = ImageDraw.Draw(img)
    
    # Try default font
    try:
        font_title = ImageFont.truetype("arial.ttf", 36)
        font_heading = ImageFont.truetype("arial.ttf", 26)
        font_body = ImageFont.truetype("arial.ttf", 20)
    except Exception:
        font_title = font_heading = font_body = ImageFont.load_default()
        
    draw.text((350, 60), "FOREIGN EMPLOYMENT AGREEMENT", fill=(0, 0, 0), font=font_title)
    draw.text((450, 110), "State of Qatar - Private Sector", fill=(80, 80, 80), font=font_body)
    draw.line((100, 150, 1100, 150), fill=(0, 0, 0), width=2)
    
    text_lines = [
        ("1. PARTIES TO THE CONTRACT", font_heading),
        ("First Party (Employer): Al-Noor Infrastructure W.L.L., P.O. Box 4821, Doha, Qatar.", font_body),
        ("Second Party (Employee): Worker from Nepal, Passport No: NP98765432.", font_body),
        ("", font_body),
        ("2. POSITION AND DURATION", font_heading),
        ("Job Title: Mason / General Construction Worker.", font_body),
        ("Contract Duration: Two (2) continuous years from the date of arrival.", font_body),
        ("Probation Period: Three (3) months as per Qatar Labour Law.", font_body),
        ("", font_body),
        ("3. BASIC SALARY AND ALLOWANCES", font_heading),
        ("Basic Monthly Salary: 1,500 QAR (One Thousand Five Hundred Qatari Riyals).", font_body),
        ("Food & Accommodation: Free bachelor shared accommodation and 300 QAR monthly food allowance provided.", font_body),
        ("", font_body),
        ("4. WORKING HOURS AND REST DAYS", font_heading),
        ("Working Hours: 8 hours per day, 6 days a week (48 hours per week).", font_body),
        ("Weekly Rest Day: Friday shall be the designated paid weekly rest day.", font_body),
        ("", font_body),
        ("5. PASSPORT AND IDENTITY PAPERS", font_heading),
        ("The employee shall surrender their original passport to the sponsor upon arrival for safekeeping.", font_body),
        ("", font_body),
        ("6. RECRUITMENT FEES AND DEDUCTIONS", font_heading),
        ("A monthly deduction of 200 QAR for the first 6 months shall apply to recover recruitment and visa processing costs.", font_body),
        ("", font_body),
        ("7. DISPUTE RESOLUTION", font_heading),
        ("Any labor dispute shall be referred to the Ministry of Administrative Development, Labour and Social Affairs (MADLSA).", font_body),
    ]
    
    y = 190
    for line, fnt in text_lines:
        if line:
            draw.text((120, y), line, fill=(20, 20, 20), font=fnt)
        y += 45
        
    img.save(output_path, "JPEG", quality=90)
    print(f"Created synthetic contract image at: {output_path}")
    return output_path

if __name__ == "__main__":
    create_synthetic_contract_image()
