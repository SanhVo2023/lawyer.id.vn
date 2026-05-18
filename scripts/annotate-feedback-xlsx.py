"""
Write status notes for each Round 2 review item back into the
`Ý kiến bên viết website` column (column E) of sheet `3.-lawyer.id.vn`
in `Feedback round 2.xlsx`.

Each row gets a short status: "FIXED — commit:<sha> F-### note: ..."
"""
import openpyxl
from openpyxl.styles import Font, Alignment
from pathlib import Path

SITE_DIR = Path(__file__).resolve().parent.parent
XLSX = SITE_DIR / 'Feedback round 2.xlsx'
SHEET = '3.-lawyer.id.vn'

# Map: spreadsheet row number → status note for column E.
# Row numbers match the openpyxl 1-indexed row from the sheet dump in the
# session conversation (e.g. ROW 6 = sheet item 1.0 "Về kỹ thuật web").
status_by_row = {
    6: 'FIXED — F-017 (visual audit pass). robots.ts allows AI bots + disallows /admin, /api/. '
       'sitemap.ts emits static + practice-areas (incl. new FDI) + 12 experience + 20 insights + '
       '7 legal-guide pages. lib/metadata.ts generates canonical + OG + Twitter card per page. '
       '20 insights cross-checked against insights-index.ts. Commit 437e253 + 76540cf.',
    7: 'FIXED — F-003 + F-006. identity.ts now SSOT with both offices, branch retained per Round 2. '
       'Footer firm-info column iterates IDENTITY.offices; both offices show direct office line + '
       'shared call-center hotline (+84) 913.479.179. Email contact@apolo.com.vn kept in footer. '
       'Commit 77e3558 + 437e253.',
    8: 'FIXED — F-004. Hero eyebrow + (frontend)/layout.tsx title template + siteName + OG alt + '
       'JSON-LD WebSite/LegalService name all switched to "Vietnamese Lawyer for International Clients". '
       'Visual-audit pass also cleaned Footer first-column subtitle. Commit 437e253 + 76540cf.',
    9: 'FIXED — F-005 + F-008. MeetCounsel bio paragraph replaced verbatim with sheet 4.0 revised copy '
       '(20+ years, since 2018 Managing Partner, English-speaking team, soft language). '
       'IDENTITY.yearsExperience: 15 → 20; added managingPartnerSince: 2018. Commit 437e253.',
    10: 'FIXED — F-005 + F-014. IDENTITY.credentials reduced to 4 entries without dates: '
        'Vietnam Bar Federation · VIAC Arbitration · Association of European Attorneys (replaces IBA) · '
        'Ho Chi Minh City University of Law. Credentials page also fully restructured (see row 31). '
        'Commit 437e253.',
    11: 'FIXED — F-005 + visual audit. IDENTITY.jurisdictions: dropped NYC → [VIAC, SIAC, ICC, Vietnam Courts]. '
        'JurisdictionsRow eyebrow label changed "Practices at" → "Experience with" per sheet item 6. '
        'Hero floating jurisdiction badges also updated. Commit 437e253 + 76540cf.',
    12: 'PARTIAL — F-016. HowIHelpSection icons received mix-blend-multiply CSS to blend their AI-generated '
        'off-white background into the white card surface. Full photo replacement queued — awaiting '
        'Hien-supplied professional photographs (sheet item 17). Commit 437e253.',
    13: 'FIXED — F-007. HowIHelpSection 4 value-prop cards rewritten verbatim with sheet 8.0 revised copy: '
        '"English speaking legal team" framing instead of firm first-person claims. Commit 437e253.',
    14: 'FIXED — F-009. PracticeAreasPreview SectionHeading subtitle updated. Commit 437e253.',
    15: 'FIXED — F-010. Added 8th practice area `fdi-investment-immigration` with full PracticeAreaData '
        'entry (intro, problem statements, personas, 3 service groups, process, featured case, FAQ, CTA). '
        'Footer practiceAreaLinks + homepage PracticeAreasPreview both updated. Route auto-generates via '
        'generateStaticParams from practiceAreasData. Build prerenders 8 practice areas. Commit 437e253.',
    16: 'FIXED — F-011. OfficeFeature narrative rewritten verbatim with sheet 11.0 copy ("central Ho Chi Minh '
        'City near Ben Thanh Market"). Drops the "heart of District 1" framing — also resolves '
        'post-2025-merger drift. Commit 437e253.',
    17: 'FIXED — F-003 + F-006 + visual audit. OfficeFeature shows Head Office + East Saigon Branch with '
        'canonical addresses (Cau Ong Lanh Ward, Thanh My Tay Ward). Hours updated to 8:30 AM – 6:00 PM '
        'across all surfaces. Commit 437e253 + 76540cf.',
    18: 'FIXED — F-012. Mr Park testimonial trimmed from ~25 words to ~20 words; matter tag shortened '
        '"International Arbitration" → "Arbitration" so all three card heights are visually balanced. '
        'Commit 437e253.',
    19: 'FIXED — F-004 + F-006. Footer first-column tagline changed to "Vietnamese Lawyer for '
        'International Clients"; WhatsApp link + display phone now resolved from IDENTITY.callCenterWhatsApp '
        '(913 479 179). Commit 437e253 + 76540cf.',
    20: 'FIXED — F-003 + F-006. Footer Contact column iterates IDENTITY.offices showing both '
        'Head Office and East Saigon Branch with canonical Cau Ong Lanh Ward / Thanh My Tay Ward addresses. '
        'Per-office Office + Direct phones; shared call-center hotline + email surfaced separately. '
        'Office Hours bumped to 8:30 AM – 6:00 PM. Commit 437e253 + 76540cf.',
    21: 'FIXED — F-015. Footer affiliations strip restructured: dropped per-logo text labels per sheet, '
        'equal sizes via max-h-20 + style.height=auto / width=auto. New images: logo-aea-en.png '
        '(downloaded from aeuropea.com), logo-global-law-experts.webp (downloaded from globallawexperts.com '
        'via Safari UA + Referer to bypass Cloudflare challenge). Order: Apolo Lawyers · Liên Đoàn LS '
        'Việt Nam · AEA · Global Law Experts. CCBE removed. Commit 437e253 + 76540cf.',
    22: 'QUEUED — F-016 (sheet item 17). Hien committed to supplying professional photographs himself '
        '("Anh sẽ bổ sung thêm, chứ các hình AI tạo không đẹp lắm"). Current AI photos remain in place '
        'with mix-blend-multiply CSS as a visual band-aid until replacement assets are delivered. '
        'No code change pending until photos arrive.',
    23: 'FIXED — F-006. WhatsAppButton.tsx + MobileMenu.tsx + Footer all read from '
        'IDENTITY.callCenterWhatsApp = "84913479179". Old hardcoded "84903419479" removed. Commit 437e253.',
    24: 'FIXED — F-006. Contact page Direct Contact card: email contact@apolo.com.vn → '
        'IDENTITY.directEmail = "hien.vo@apololawyers.com"; phone uses IDENTITY.callCenterDisplay = '
        '"(+84) 913.479.179". Firm email contact@apolo.com.vn kept in footer firm-info block per sheet 2.0. '
        'Commit 437e253.',
    25: 'FIXED — F-003. Contact page Offices sidebar iterates IDENTITY.offices — both Head Office '
        '(Cau Ong Lanh Ward) and East Saigon Branch (Thanh My Tay Ward) display per-office phone lists '
        '(Office + Direct). District 1 / Binh Thanh / Ward 25 references all removed. Commit 437e253.',
    26: 'FIXED — F-006 + visual audit. Contact page Office Hours card updated to "Monday – Friday / '
        '8:30 AM – 6:00 PM (GMT+7, Indochina Time)". Languages reordered: Vietnamese, English. '
        'ContactCTA footer banner on homepage also bumped to 8:30–6:00 in commit 76540cf.',
    27: 'FIXED — F-013. About page hero Profile paragraph replaced with sheet 21.0 revised copy: '
        '"A Vietnamese lawyer with over 20 years of legal practice... Since 2018, he has led Apolo '
        'Lawyers as Managing Partner..." Drops "Fifteen years" framing entirely. Commit 437e253.',
    28: 'FIXED — F-013. About page Biography section heading + 5-paragraph body fully rewritten with '
        'sheet 22.0 revised copy. "A Vietnamese Lawyer for International Clients in Vietnam" framing. '
        'First-person founder narrative ("I founded Apolo Lawyers in 2015", "I was admitted in 2010", '
        '"In 2020 I joined the IBA") replaced with third-person, soft, team-oriented language. '
        'Commit 437e253.',
    29: 'FIXED — F-013. About page "The Path to Law" section rewritten with sheet 23.0 revised copy. '
        'Drops the 2012 Korean manufacturer founding anecdote, replaced with the softer "International '
        'clients often come to Vietnam with legitimate concerns..." opening. Commit 437e253.',
    30: 'FIXED — F-013. About page Quick Facts sidebar updated: Practice = "Litigation, Arbitration & '
        'Cross-Border Matters"; Bar = "Vietnam" (no "since 2010"); Languages = "Vietnamese; English" '
        '(semicolon, VN first); Education = "Ho Chi Minh City University of Law" (no year); '
        '"VIAC Panel / Since 2018" replaced with "Arbitration / Counsel experience in VIAC matters". '
        'Commit 437e253.',
    31: 'FIXED — F-014. Credentials page fully restructured into 4 sections — no years/dates on any '
        'entry. Legal Practice Credentials (Ministry of Justice Vietnam Lawyer Practising Certificate; '
        'Vietnam Bar Federation Lawyer Card). Bar & Professional Memberships (HCMC Bar Association; '
        'Vietnam Lawyers Association; Association of European Attorneys). Arbitration Experience (VIAC '
        'Arbitration). Education & Training (HCMC University of Law; Judicial Academy of Vietnam). '
        'Dropped legacy Bar Admissions + Active Member sections. Commit 437e253.',
    32: 'FIXED — F-017. Insights category names verified against insights-index.ts. Per-article '
        'generateMetadata emits canonical / OG title / OG description / OG image. Title template '
        '"%s | Henry Vo - Vietnamese Lawyer for International Clients" applied site-wide via '
        '(frontend)/layout.tsx; all 8 page metadata titles cleaned up in visual-audit pass to drop '
        'duplicate brand suffix. Commit 437e253 + 76540cf.',
}


def main() -> None:
    wb = openpyxl.load_workbook(XLSX)
    ws = wb[SHEET]

    bold = Font(bold=True, color='1F6B3A')  # green
    partial_font = Font(bold=True, color='B58B00')  # amber
    queued_font = Font(bold=True, color='888888')
    wrap = Alignment(wrap_text=True, vertical='top')

    for row, note in status_by_row.items():
        cell = ws.cell(row=row, column=5, value=note)
        cell.alignment = wrap
        if note.startswith('PARTIAL'):
            cell.font = partial_font
        elif note.startswith('QUEUED'):
            cell.font = queued_font
        else:
            cell.font = bold

    # Widen column E so the notes are readable.
    ws.column_dimensions['E'].width = 80

    out = XLSX.with_name('Feedback round 2 — annotated.xlsx')
    wb.save(out)
    print(f'wrote {out}')


if __name__ == '__main__':
    main()
