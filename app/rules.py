from typing import Dict, List
from pydantic import BaseModel


class OfficialRule(BaseModel):
    id: str
    name: str
    description: str
    what_to_look_for: str
    source_citation: str
    severity: str          
    triggers: List[str]    
    action: str           


OFFICIAL_RULES: List[OfficialRule] = [
    OfficialRule(
        id="RULE_PASSPORT_RETENTION",
        name="Passport & Identity Document Retention",
        description="Employer or recruiter must not confiscate or hold the worker's passport or personal documents.",
        what_to_look_for="Clauses stating the employer keeps the passport, or worker surrenders passport upon arrival.",
        source_citation="ILO Fair Recruitment Principle 18 (2019) & Nepal FEA Section 19",
        severity="critical",
        triggers=[
            "passport will be kept",
            "passport shall be kept",
            "passport to be deposited",
            "passport deposited with",
            "original passport surrendered",
            "surrender passport",
            "retain passport",
            "hold passport",
            "keep passport",
            "passport held by employer",
            "passport in custody",
        ],
        action="Do not hand over your passport. Call DoFE hotline 1114 and contact the Nepali embassy.",
    ),
    OfficialRule(
        id="RULE_RECRUITMENT_FEES",
        name="Free Visa & Free Ticket (Recruitment Fees)",
        description="Employer must cover visa and airfare. Workers cannot be charged unauthorized recruitment fees.",
        what_to_look_for="Deductions from salary for visa, ticket, processing costs, or upfront placement fees.",
        source_citation="Nepal MoLESS Free Visa Free Ticket Directive (2015) & ILO Principle 7",
        severity="high",
        triggers=[
            "deduct visa",
            "deduct ticket",
            "deduct airfare",
            "salary deduction for visa",
            "salary deduction for ticket",
            "recruitment fee",
            "placement fee",
            "processing fee deducted",
            "worker pays visa",
            "worker pays airfare",
            "service charge",
            "agent commission deducted",
        ],
        action="You should not pay for visa or ticket. Report this to DoFE (1114) before signing.",
    ),
    OfficialRule(
        id="RULE_WORKING_HOURS_REST",
        name="Working Hours & Weekly Rest",
        description="Standard hours must not exceed 8 hours/day (48 hrs/week) with at least 1 weekly rest day.",
        what_to_look_for="Excessive mandatory hours without overtime pay, or 7-day work weeks without designated rest days.",
        source_citation="Nepal Standard Employment Agreement & ILO Convention C001",
        severity="high",
        triggers=[
            "12 hours",
            "14 hours",
            "16 hours",
            "seven days a week",
            "7 days a week",
            "no weekly rest",
            "no rest day",
            "no day off",
            "without overtime",
            "overtime unpaid",
            "mandatory overtime",
        ],
        action="Long hours with no rest day or unpaid overtime is illegal. Note this and contact DoFE (1114).",
    ),
    OfficialRule(
        id="RULE_ACCOMMODATION_MEDICAL",
        name="Accommodation, Food & Medical Insurance",
        description="Employer must provide safe housing, food or allowance, and health/injury insurance.",
        what_to_look_for="Worker forced to self-fund basic living conditions, medical treatment, or work injury coverage.",
        source_citation="Nepal Bilateral Labour Agreements & FEA 2064",
        severity="high",
        triggers=[
            "worker pays for accommodation",
            "worker pays for food",
            "no accommodation provided",
            "no food provided",
            "no medical insurance",
            "no health insurance",
            "worker pays medical",
            "self-funded accommodation",
            "own arrangement for housing",
            "medical expenses borne by worker",
        ],
        action="Employer must provide free housing, food, and medical cover. Raise this with DoFE (1114) before signing.",
    ),
    OfficialRule(
        id="RULE_TERMINATION_PENALTY",
        name="Punitive Termination Penalties",
        description="Worker cannot be subjected to excessive monetary penalties or forced labour for early resignation.",
        what_to_look_for="Clauses requiring forfeiture of multiple months of wages if worker resigns with notice.",
        source_citation="ILO Forced Labour Convention C029",
        severity="critical",
        triggers=[
            "forfeit salary",
            "forfeit wages",
            "forfeit salary on resignation",
            "penalty for resignation",
            "fine for leaving",
            "bond",
            "pay penalty",
            "deduct final settlement",
            "withhold wages",
            "salary forfeited",
            "resignation penalty",
        ],
        action="A penalty for resigning is forced labour. Do not sign. Call DoFE (1114) or PNCC (+977-9851142273).",
    ),
    OfficialRule(
        id="RULE_SALARY_CURRENCY_CLARITY",
        name="Clear Monthly Wage & Currency",
        description="Basic monthly salary, currency, and payment timeline must be explicitly stated.",
        what_to_look_for="Vague commission-only compensation or missing basic monthly wage amount.",
        source_citation="ILO Protection of Wages Convention C095 & Nepal FEA Section 15",
        severity="medium",
        triggers=[
            "commission only",
            "as per company policy",
            "salary to be discussed",
            "wage not specified",
            "negotiable salary",
            "performance based only",
            "no basic salary",
            "salary will be decided",
        ],
        action="Your salary, currency, and pay date must be written. Ask for it in writing before signing.",
    ),
    OfficialRule(
        id="RULE_DISPUTE_RESOLUTION",
        name="Dispute Resolution & Legal Recourse",
        description="Contract must specify a recognized labour tribunal/court without waiving statutory rights.",
        what_to_look_for="Clauses barring the worker from approaching government labour departments or courts.",
        source_citation="Nepal Foreign Employment Tribunal & DoFE Guidelines",
        severity="medium",
        triggers=[
            "waive right",
            "waive legal rights",
            "cannot approach court",
            "cannot file complaint",
            "no legal recourse",
            "no court",
            "waive claim",
            "waive all claims",
            "grievance waived",
            "dispute resolved by employer only",
        ],
        action="You cannot be barred from courts or DoFE. Keep this clause as evidence and report it to DoFE (1114).",
    ),
]


OFFICIAL_CONTACTS = [
    {
        "name": "Department of Foreign Employment (DoFE) Hotline",
        "phone": "+977-1-4780559 / 1114 (Toll-Free in Nepal)",
        "role": "Government complaints and recruitment agency monitoring",
    },
    {
        "name": "Foreign Employment Board (FEB) Welfare",
        "phone": "+977-1-4100600",
        "role": "Rescue, legal assistance, and migrant worker welfare",
    },
    {
        "name": "Pravasi Nepali Coordination Committee (PNCC)",
        "phone": "+977-9851142273",
        "role": "Emergency distress helpline and repatriation support",
    },
]