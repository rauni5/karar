from typing import List, Dict
from app.rules import OFFICIAL_RULES

def find_flags(contract_text: str) -> List[Dict]:
    text = contract_text.lower()
    flags = []

    for rule in OFFICIAL_RULES:
        for phrase in rule.triggers:
            if phrase in text:
                flags.append({
                    "severity": rule.severity,
                    "contract_says": phrase,
                    "violates": rule.name,
                    "legal_basis": rule.source_citation,
                    "what_to_do": rule.action,
                })
                break
    return flags


if __name__ == "__main__":
    sample = """
    The employee's passport will be kept by the employer.
    Salary deduction for visa and ticket applies.
    Working 12 hours per day, seven days a week.
    """
    
    print("Scanning contract...\n")
    results = find_flags(sample)
    
    if not results:
        print("No red flags found.")
        
    for f in results:
        print(f"[{f['severity'].upper()}] {f['violates']}")
        print(f"  Contract says: {f['contract_says']}")
        print(f"  Legal basis:   {f['legal_basis']}")
        print(f"  What to do:    {f['what_to_do']}\n")