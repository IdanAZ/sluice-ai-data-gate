"""Synthetic data generator for Sluice (AI Data Gate demo).
Everything here is fake: names, IDs (valid check digit, random), test card numbers,
example IBANs, *.example email domains. Deterministic (seed 20261211).
Outputs: site/data/bundle.json, site/samples/*
"""
import json, random, math, zipfile, zlib, io, os, datetime as dt
R = random.Random(20261211)
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = os.path.join(ROOT, "site")

FIRST = "Dana Omer Noa Yossi Maya Avi Shira Eitan Tamar Lior Yael Amit Roni Gal Hila Itai Michal Nadav Rotem Tal Oren Keren Ido Liat Asaf Neta Ariel Dafna Ran Efrat Guy Inbal Ziv Sivan Erez Moran Yonatan Adi Boaz Orly".split()
LAST = "Levi Katz Peretz Ben-David Shapiro Mizrahi Cohen Friedman Avraham Golan Barak Dahan Segal Harel Azulay Biton Rosen Kaplan Weiss Ohana Tzur Navon Shemesh Amar Hadad Malka Ezra Gabay Sasson Vaknin".split()
DEPTS = [  # id, name, headcount, AI usage weight
 ("hr","Human Resources",10,0.8),("rnd","Engineering",34,1.6),("claims","Claims",22,1.1),("fin","Finance",12,1.0),
 ("sales","Sales",16,1.2),("legal","Legal",6,0.9),("cs","Customer Service",14,1.0),("mkt","Marketing",8,1.1)]
DESTS = ["harbor","lumen","public"]

def il_id():
    while True:
        d = [R.randint(0,9) for _ in range(8)]
        s = 0
        for i,x in enumerate(d):
            v = x*(1 if i%2==0 else 2); s += v-9 if v>9 else v
        c = (10 - s%10) % 10
        r = "".join(map(str,d))+str(c)
        if r[0] != "0": return r
def iban_il():
    bank = "%03d" % R.choice([10,11,12,20,31]); branch = "%03d" % R.randint(100,999); acct = "%013d" % R.randint(10**8,10**10)
    bban = bank+branch+acct
    num = int("".join(str(int(ch,36)) for ch in bban+"IL00"))
    ck = 98 - num % 97
    s = "IL%02d%s" % (ck,bban)
    return " ".join(s[i:i+4] for i in range(0,len(s),4))
def phone(): return "05%d-555-%04d" % (R.choice([0,2,3,4,8]), R.randint(0,9999))
def name(): return R.choice(FIRST)+" "+R.choice(LAST)

# ---- users
users = []; uid = 0
for did,dname,n,_ in DEPTS:
    mgr = None
    for k in range(n):
        nm = name(); uid += 1
        title = {"hr":["HR Business Partner","Payroll Specialist","Recruiter"],"rnd":["Software Engineer","Data Engineer","SRE","QA Engineer"],
                 "claims":["Claims Adjuster","Medical Claims Reviewer"],"fin":["Financial Analyst","Accountant","Treasury Analyst"],
                 "sales":["Account Executive","Sales Ops Analyst"],"legal":["Legal Counsel","Paralegal"],"cs":["Support Agent","Team Lead, Support"],
                 "mkt":["Marketing Manager","Content Specialist"]}[did]
        t = ("Director, "+dname) if k==0 else R.choice(title)
        u = {"id":"u%03d"%uid,"name":nm,"dept":did,"title":t,"mgr":mgr}
        if k==0: mgr = u["id"]
        users.append(u)

# ---- events: detector mixes per department (detector:(prob, count range))
MIX = {
 "hr":    {"name":(.5,(1,4)),"amount":(.35,(1,6)),"date":(.2,(1,3)),"hr":(.55,(1,6)),"email":(.35,(1,8)),"phone":(.15,(1,4)),"il_id":(.18,(1,5)),"bulk_pii":(.06,(1,1)),"label":(.12,(1,1)),"iban":(.05,(1,2))},
 "rnd":   {"date":(.05,(1,1)),"code":(.6,(1,1)),"secret":(.09,(1,2)),"email":(.12,(1,3)),"codename":(.14,(1,2)),"label":(.05,(1,1))},
 "claims":{"name":(.55,(1,3)),"date":(.3,(1,3)),"amount":(.25,(1,3)),"medical":(.5,(1,6)),"il_id":(.35,(1,4)),"phone":(.2,(1,2)),"email":(.15,(1,2)),"bulk_pii":(.05,(1,1)),"legal":(.06,(1,2))},
 "fin":   {"amount":(.5,(1,6)),"name":(.2,(1,3)),"date":(.25,(1,3)),"hr":(.06,(1,2)),"card":(.07,(1,3)),"iban":(.3,(1,5)),"email":(.15,(1,3)),"label":(.15,(1,1)),"codename":(.08,(1,1)),"bulk_pii":(.04,(1,1))},
 "sales": {"name":(.4,(1,6)),"amount":(.2,(1,3)),"date":(.2,(1,3)),"hr":(.04,(1,2)),"email":(.45,(1,40)),"phone":(.35,(1,30)),"bulk_pii":(.12,(1,1)),"legal":(.12,(1,2)),"codename":(.08,(1,1))},
 "legal": {"name":(.3,(1,4)),"date":(.35,(1,3)),"amount":(.1,(1,2)),"legal":(.65,(1,8)),"label":(.3,(1,1)),"email":(.15,(1,3)),"codename":(.15,(1,2)),"il_id":(.05,(1,1))},
 "cs":    {"name":(.5,(1,3)),"date":(.15,(1,2)),"amount":(.08,(1,2)),"email":(.4,(1,3)),"phone":(.35,(1,3)),"il_id":(.2,(1,2)),"card":(.04,(1,1)),"medical":(.05,(1,2))},
 "mkt":   {"name":(.1,(1,2)),"date":(.1,(1,1)),"hr":(.03,(1,1)),"email":(.15,(1,12)),"codename":(.18,(1,2)),"label":(.06,(1,1))},
}
END = dt.datetime(2026,12,11,9,0)
START = END - dt.timedelta(days=30)
uw = [ (u, dict((d[0],d[3]) for d in DEPTS)[u["dept"]]) for u in users ]
events = []
N = 6400
for i in range(N):
    # time: weekdays heavier (Sun-Thu work week in Israel), business hours
    while True:
        day = R.random()**0.92 * 30  # slight growth toward recent days
        t = START + dt.timedelta(days=day)
        wd = t.weekday()  # Mon=0..Sun=6 ; Fri=4 Sat=5 light
        if wd in (4,5) and R.random() < .82: continue
        h = R.gauss(12.5, 2.8)
        if 6 <= h <= 21: break
    t = t.replace(hour=int(h), minute=int((h%1)*60), second=R.randint(0,59))
    u = R.choices([x[0] for x in uw],[x[1] for x in uw])[0]
    dd = (t-START).total_seconds()/86400
    pub = 0.30 if dd < 12 else 0.30 - min(0.16, (dd-12)*0.025)   # coaching banner rollout on day 12
    dest = R.choices(DESTS,[0.38,1-0.38-pub,pub])[0]
    if u["dept"]=="rnd": dest = R.choices(DESTS,[0.5,0.42,0.08])[0]
    dets = {}
    for k,(p,(a,b)) in MIX[u["dept"]].items():
        if R.random() < p: dets[k] = R.randint(a,b) if b>a else a
    if R.random()<.004: dets["secret"]=1
    if "email" in dets and dets["email"]>=10 or ("phone" in dets and dets["phone"]>=10): dets["bulk_pii"]=1
    channel = 1 if R.random()<.27 else 0
    ftype = R.choice(["csv","docx","pdf","txt","md","xlsx"]) if channel else ""
    if channel and u["dept"] in ("sales","fin","hr") and R.random()<.5: ftype="csv"
    chars = int(R.lognormvariate(6.4 if not channel else 8.6, .8))
    events.append([round((t-START).total_seconds()/60), u["id"], dest, ";".join("%s:%d"%(k,v) for k,v in sorted(dets.items())), chars, ftype, round(R.random(),3), R.randint(14,95)])
events.sort(key=lambda e:e[0])

bundle = {"generated":"2026-12-11T09:00:00+02:00","start":START.isoformat()+"+02:00","org":"Ophira Mutual Insurance Ltd.",
          "cols":["min","user","dest","dets","chars","ftype","rnd","lat"],"users":users,"events":events,
          "depts":[{"id":d[0],"name":d[1]} for d in DEPTS]}
os.makedirs(os.path.join(SITE,"data"),exist_ok=True)
json.dump(bundle, open(os.path.join(SITE,"data","bundle.json"),"w"), separators=(",",":"))

# ---- sample files
S = os.path.join(SITE,"samples"); os.makedirs(S,exist_ok=True)
rows = ["employee_id,full_name,national_id,department,base_salary_ils,bonus_pct,performance_rating,email"]
for k in range(14):
    nm=name(); rows.append("E%04d,%s,%s,%s,%d,%d,%s,%s@ophira-mutual.example"%(R.randint(1000,9999),nm,il_id(),R.choice(["Claims","Sales","Finance"]),R.randrange(14000,42000,500),R.choice([0,5,8,10,15]),R.choice(["Exceeds","Meets","Below"]),nm.lower().replace(" ",".").replace("-","")))
open(os.path.join(S,"hr_compensation_review_Q4.csv"),"w").write("\n".join(rows)+"\n")
rows=["account,contact_name,phone,email,renewal_date,annual_premium_ils"]
for k in range(25):
    nm=name(); rows.append("%s Ltd.,%s,%s,%s@customer-%02d.example,2027-0%d-%02d,%d"%(R.choice(["Galil","Negev","Sharon","Carmel","Arava","Hula"])+" "+R.choice(["Logistics","Foods","Clinics","Motors","Textiles"]),nm,phone(),nm.split()[0].lower(),k,R.randint(1,9),R.randint(1,28),R.randrange(8000,90000,250)))
open(os.path.join(S,"crm_renewals_export.csv"),"w").write("\n".join(rows)+"\n")
open(os.path.join(S,"renewal_callbacks.csv"),"w").write("contact_name,national_id,phone,renewal_date,annual_premium_ils\n"+"\n".join("%s,%s,%s,2027-0%d-%02d,%d"%(n,il_id(),phone(),R.randint(1,9),R.randint(1,28),R.randrange(3000,12000,100)) for n in ["Hila Katz","Oren Biton","Noa Segal"])+"\n")
open(os.path.join(S,"payment_service_config.txt"),"w").write("""# payment-service / staging config  (synthetic demo file)
service: payment-service
region: il-central
db_host: pg-claims-stg.internal.example
AWS_ACCESS_KEY_ID=AKIAIOSFODNN7EXAMPLE
AWS_SECRET_ACCESS_KEY=wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY
stripe_key = sk_test_FAKEEXAMPLEONLY00000

def retry_payment(claim_id, attempts=3):
    for i in range(attempts):
        resp = client.post(f"/claims/{claim_id}/pay")
        if resp.ok:
            return resp.json()
    raise PaymentError(claim_id)
""")
pid=il_id()
open(os.path.join(S,"incident_notes_kestrel.md"),"w").write(f"""# Incident notes: Project Kestrel pricing model rollout

**Confidential: internal distribution only**

- Customer complaint from Noa Golan (ID {pid}, phone {phone()}), premium jumped 40% after the Kestrel re-rating.
- Card on file 4111 1111 1111 1111 was charged twice; refund to IBAN {iban_il()}.
- Root cause: the Bluefin feature store returned a stale risk band.
- Next step: Legal to review the indemnification clause before we reply.
""")
open(os.path.join(S,"marketing_blog_draft.md"),"w").write("""# Five ways to lower your home insurance premium this winter

Winter storms are the number one cause of home claims in the coastal plain. Here are five simple steps homeowners can take:

1. Clear gutters and drains before the first rain.
2. Check roof tiles and seal around windows.
3. Photograph your valuables and keep the list in the cloud.
4. Install a water-leak sensor under the sink.
5. Review your policy deductible once a year.

Questions? Our agents are happy to help.
""")
# docx (minimal, hand-built)
claim_id=il_id()
paras = ["Ophira Mutual Insurance Ltd. | Medical Claims Unit","Claim review letter (synthetic demo document)",
 f"Policy holder: Yael Harel, national ID {claim_id}, email yael.harel@mail.example, phone {phone()}.",
 "Diagnosis on file: Type 2 diabetes mellitus (ICD-10 E11.9) with hypertension (I10). Prescription: metformin 850 mg.",
 "The claimant's medical history indicates a chronic condition; the reviewer recommends partial approval pending a second medical opinion.",
 "Reimbursement will be paid to IBAN IL62 0108 0000 0009 9999 999 within 14 business days."]
body = "".join('<w:p><w:r><w:t xml:space="preserve">%s</w:t></w:r></w:p>' % p.replace("&","&amp;").replace("<","&lt;") for p in paras)
doc = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>%s</w:body></w:document>' % body
b = io.BytesIO()
with zipfile.ZipFile(b,"w",zipfile.ZIP_DEFLATED) as z:
    z.writestr("[Content_Types].xml",'<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>')
    z.writestr("_rels/.rels",'<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>')
    z.writestr("word/document.xml",doc)
open(os.path.join(S,"claim_review_letter.docx"),"wb").write(b.getvalue())
# pdf (minimal, one page, Flate content stream)
lines = ["MASTER SERVICES AGREEMENT - DRAFT v3 (synthetic demo)","Privileged & Confidential - Attorney-Client Communication",
 "Between Ophira Mutual Insurance Ltd. and Northgate Data Services Ltd.","1. Confidentiality. Each party shall keep the other party's Confidential Information secret.",
 "2. Indemnification. Supplier shall indemnify Ophira against third-party claims.","3. Limitation of liability: capped at fees paid in the preceding 12 months.",
 "4. Governing law: the laws of the State of Israel; courts of Tel Aviv.","Contact: legal@ophira-mutual.example"]
cs = "BT /F1 11 Tf 56 780 Td 15 TL " + " ".join("(%s) Tj T*" % l.replace("(","\\(").replace(")","\\)") for l in lines) + " ET"
comp = zlib.compress(cs.encode("latin-1"))
objs = ["<< /Type /Catalog /Pages 2 0 R >>","<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
 "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>",
 "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>"]
out = io.BytesIO(); out.write(b"%PDF-1.4\n"); offs=[]
for i,o in enumerate(objs):
    offs.append(out.tell()); out.write(("%d 0 obj\n%s\nendobj\n"%(i+1,o)).encode())
offs.append(out.tell()); out.write(b"5 0 obj\n<< /Length %d /Filter /FlateDecode >>\nstream\n"%len(comp)+comp+b"\nendstream\nendobj\n")
x = out.tell(); out.write(b"xref\n0 6\n0000000000 65535 f \n"+b"".join(b"%010d 00000 n \n"%o for o in offs)+b"trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n%d\n%%%%EOF\n"%x)
open(os.path.join(S,"vendor_msa_draft.pdf"),"wb").write(out.getvalue())
print("users",len(users),"events",len(events), "bundle KB", os.path.getsize(os.path.join(SITE,"data","bundle.json"))//1024)
