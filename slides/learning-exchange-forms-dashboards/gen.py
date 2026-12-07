import json, re, uuid, html as H

NIGHT = "#240D18"; WINE = "#3D1221"; MAROON = "#781629"; RED = "#CF2027"
LIGHT = "#F7F3F4"; SUNK = "#EFE8EA"; WHITE = "#FFFFFF"
TL = NIGHT; ML = "#6B5A60"; TD = "#F7F3F4"; MD = "#CDBEC4"
LINKD = "#FF7A80"; LINKL = "#B01C22"; BORDL = "#E2D6DA"; BORDD = "#5A3A47"
PLUM = "#4B2C38"; DEEP = "#1A0911"
STRIPES = ["#211317", "#2B161C", "#36141E", "#4D1524", "#741528", "#8F172A", "#B51E24", "#D11E25"]
SUCCESS = "#1F7A4D"; WARN = "#9A5B00"

DISP = "'Montserrat', 'Arial Black', Arial, sans-serif"
BODY = "'Source Sans 3', 'Segoe UI', Helvetica, Arial, sans-serif"
MONO = "'JetBrains Mono', Menlo, Consolas, 'Courier New', monospace"

def T(id, x, y, w, h, html, fs=22, color=TL, fw=400, ff=BODY, align="left", valign="top", lh=1.3, ls=None, role=None, fx=None, **kw):
    e = dict(id=id, type="text", x=x, y=y, w=w, h=h, rotation=0, opacity=1, html=html, fontSize=fs, fontFamily=ff,
             fontWeight=fw, color=color, align=align, valign=valign, lineHeight=lh)
    if ls is not None: e["letterSpacing"] = ls
    if role: e["role"] = role
    if fx: e["fx"] = fx
    e.update(kw); return e

def R(id, x, y, w, h, fill, stroke="none", sw=0, fx=None, **kw):
    e = dict(id=id, type="shape", shape="rect", x=x, y=y, w=w, h=h, rotation=0, opacity=1, fill=fill, stroke=stroke, strokeWidth=sw, radius=0)
    if fx: e["fx"] = fx
    e.update(kw); return e

def LINE(id, x, y, w, color, sw=3, dashed=False, end="arrow", fx=None):
    e = dict(id=id, type="shape", shape="line", x=x, y=y, w=w, h=sw*4, rotation=0, opacity=1, fill=color, stroke=color, strokeWidth=sw, radius=0, lineEnd=end)
    if dashed:
        e["strokeStyle"] = "dashed"; e["fx"] = {"loop": {"type": "dash-march", "distance": 18, "duration": 1.4}}
    elif fx: e["fx"] = fx
    return e

def CODE(id, x, y, w, h, content, lang="js", fs=15, fx=None):
    e = dict(id=id, type="code", x=x, y=y, w=w, h=h, rotation=0, opacity=1, fontSize=fs, fontFamily=MONO, color="#F1E6EA",
             align="left", valign="top", lineHeight=1.5, content=content, grammarName=lang)
    if fx: e["fx"] = fx
    return e

def MT(id, x, y, w, h, content, fs=15, color="#F1E6EA", fx=None):
    lines=[]
    for ln in content.split("\n"):
        ind=len(ln)-len(ln.lstrip(" "))
        lines.append("&nbsp;"*ind + H.escape(ln.lstrip(" "), quote=False))
    return T(id, x, y, w, h, "<br>".join(lines), fs=fs, color=color, ff=MONO, lh=1.5, fx=fx)

def TABLE(id, x, y, w, h, rows, cols, fs=17, dark=False, fx=None):
    e = dict(id=id, type="table", x=x, y=y, w=w, h=h, rotation=0, opacity=1, header=True,
             columns=[{"w": c} for c in cols],
             rows=[{"cells": [c if isinstance(c, dict) else {"html": c} for c in r]} for r in rows],
             style={"headerBg": RED if not dark else MAROON, "headerColor": WHITE,
                    "zebra": "rgba(36,13,24,0.04)" if not dark else "rgba(247,243,244,0.05)",
                    "borderColor": BORDL if not dark else BORDD, "borderWidth": 1, "cellPadX": 14, "cellPadY": 9,
                    "fontSize": fs, "color": TL if not dark else TD, "radius": 0})
    if fx: e["fx"] = fx
    return e

def IMG(id, x, y, w, h, key, fit="contain", alt=""):
    return dict(id=id, type="image", x=x, y=y, w=w, h=h, rotation=0, opacity=1, src="asset:" + key, fit=fit, radius=0, alt=alt)

def up(order=0):
    return {"enter": "fade-up", "order": order}

slides = []

def chrome(dark, kicker, title, tsize=38, th=96):
    tc = TD if dark else TL
    kc = LINKD if dark else LINKL
    fc = MD if dark else ML
    return [
        R("bar", 96, 52, 40, 6, RED),
        T("kicker", 150, 44, 900, 22, kicker.upper(), fs=14, color=kc, fw=800, ff=DISP, ls=2.5, role="kicker"),
        T("title", 96, 76, 1088, th, title, fs=tsize, color=tc, fw=800, ff=DISP, lh=1.12, role="title"),
        T("foot", 96, 672, 700, 22, "SAN3A ACADEMY · LEARNING EXCHANGE", fs=12, color=fc, fw=700, ff=DISP, ls=2),
        T("page", 1084, 672, 100, 22, "{{page:2}}", fs=12, color=fc, fw=700, ff=DISP, align="right", ls=2),
    ]

def add(id, bg, els, notes, transition="morph"):
    slides.append(dict(id=id, background=bg, transition=transition, notes=notes, elements=els))

def stripes(x0=0, w=1280, h=720, id="st"):
    sw = w / 8
    return [R(f"{id}{i}", x0 + i * sw, 0, sw + 1, h, c) for i, c in enumerate(STRIPES)]

# ---------------- 1 COVER ----------------
els = [R("panel", 0, 0, 1280, 720, NIGHT)]
els += [R(f"st{i}", 800 + i * 60, 0, 61, 720, c, fx={"enter": "slide-down", "order": i}) for i, c in enumerate(STRIPES)]
els += [
    R("logobg", 96, 72, 300, 104, WHITE),
    IMG("logo", 112, 84, 268, 80, "logo", alt="San3a Academy logo"),
    T("kicker", 96, 268, 680, 24, "LEARNING EXCHANGE SESSION", fs=16, color=LINKD, fw=800, ff=DISP, ls=3, role="kicker", fx=up(1)),
    T("title", 96, 300, 680, 200, "BUILDING THE<br>FOUNDATION", fs=64, color=TD, fw=800, ff=DISP, lh=1.02, role="title", fx=up(2)),
    T("sub", 96, 452, 660, 80, "Visualizing Google Forms data, from form design to a branded dashboard", fs=26, color=MD, lh=1.3, role="subtitle", fx=up(3)),
    R("bar", 96, 560, 120, 6, RED, fx=up(4)),
    T("slogan", 96, 584, 500, 28, "ZERO to MAKER", fs=16, color=TD, fw=800, ff=DISP, ls=3, fx=up(4)),
]
add("cover", NIGHT, els, "Welcome everyone. Today is a hands-on learning exchange: we go from a raw Google Form response sheet to a working dashboard, and we talk about doing that responsibly with student data. By the end, everyone will have their own copy of a real San3a dataset and a deployed Apps Script dashboard.", transition="none")

# ---------------- 2 AGENDA ----------------
agenda = [("01", "How dashboards get made", "Plan the questions before the form"),
          ("02", "Data privacy first", "What is in the sheet, and who should see it"),
          ("03", "Three ways out of Sheets", "Publish CSV, APIs, or Apps Script"),
          ("04", "Case study: SPRIX data", "Copy the sheet and inspect it"),
          ("05", "Build it with AI", "Code.gs + Index.html, then deploy"),
          ("06", "Make it San3a", "Second iteration with the brand kit")]
els = chrome(True, "Today’s session", "Six steps from a form to a dashboard")
for i, (n, t, s) in enumerate(agenda):
    col, row = i % 3, i // 3
    x = [96, 470, 844][col]; y = 210 + row * 214
    els += [R(f"ag-box{i}", x, y, 340, 190, WINE, fx=up(i)),
            R(f"ag-acc{i}", x, y, 6, 190, RED, fx=up(i)),
            T(f"ag-n{i}", x + 28, y + 22, 120, 40, n, fs=30, color=LINKD, fw=800, ff=DISP, fx=up(i)),
            T(f"ag-t{i}", x + 28, y + 70, 290, 60, t, fs=24, color=TD, fw=700, lh=1.15, fx=up(i)),
            T(f"ag-s{i}", x + 28, y + 132, 290, 50, s, fs=18, color=MD, lh=1.3, fx=up(i))]
add("agenda", NIGHT, els, "Here is the flow. We start with process and privacy because they decide everything after. Then we look at the three technical routes to get data out of Google Sheets, pick Apps Script, and build with the SPRIX case study. We finish by adding San3a branding as a second iteration.")

def divider(id, num, title, sub, notes):
    els = stripes()
    els += [R("dv-scrim", 0, 0, 760, 720, NIGHT),
            T("dv-num", 96, 210, 400, 140, num, fs=120, color=LINKD, fw=800, ff=DISP, lh=1, fx={"enter": "fade-up", "order": 0, "countUp": False}),
            T("title", 96, 360, 620, 150, title, fs=52, color=TD, fw=800, ff=DISP, lh=1.05, role="title", fx=up(1)),
            T("sub", 96, 520, 600, 70, sub, fs=24, color=MD, lh=1.3, fx=up(2)),
            T("foot", 96, 672, 700, 22, "SAN3A ACADEMY · LEARNING EXCHANGE", fs=12, color=MD, fw=700, ff=DISP, ls=2)]
    add(id, NIGHT, els, notes, transition="fade")

# ---------------- PART 1 ----------------
divider("d1", "01", "HOW DASHBOARDS GET MADE", "A dashboard is the answer to a question. Start there.",
        "Part one: the process. The most common mistake is building the form first and thinking about the dashboard later.")

steps = [("Ask", "Who will look at it, and what will they decide?"),
         ("Plan", "Which numbers, charts and filters answer that?"),
         ("Collect", "Design the form so it captures exactly those fields"),
         ("Connect", "Get the responses from Sheets into code"),
         ("Show", "Visualize, share with the right people, improve")]
els = chrome(False, "The process", "A dashboard starts with a question, not a chart")
for i, (t, s) in enumerate(steps):
    x = 96 + i * 222
    els += [R(f"pr-box{i}", x, 250, 190, 250, WHITE, stroke=BORDL, sw=1, fx=up(i)),
            R(f"pr-top{i}", x, 250, 190, 8, RED if i < 3 else MAROON, fx=up(i)),
            T(f"pr-n{i}", x + 20, 276, 150, 36, f"0{i+1}", fs=28, color=LINKL, fw=800, ff=DISP, fx=up(i)),
            T(f"pr-t{i}", x + 20, 322, 160, 34, t, fs=26, color=TL, fw=700, fx=up(i)),
            T(f"pr-s{i}", x + 20, 366, 158, 120, s, fs=18, color=ML, lh=1.3, fx=up(i))]
    if i < 4:
        els.append(LINE(f"pr-ln{i}", x + 192, 368, 28, ML, sw=2, dashed=True))
els += [R("pr-brace", 96, 524, 634, 4, RED, fx=up(5)),
        T("pr-note", 96, 540, 900, 60, "Steps 1–3 happen <b>before anyone fills in the form</b>. That is where most dashboards are won or lost.", fs=22, color=TL, fx=up(5))]
add("process", LIGHT, els, "Five steps. Ask who the dashboard is for and what decision it supports. Plan the views: which numbers, which charts, which filters. Only then design the data collection tool, in our case Google Forms, so it captures those fields cleanly. Then connect the sheet to code and build the visuals. Notice that the first three steps happen before a single response exists.")

els = chrome(True, "The rule", "Plan the dashboard before you build the form")
els += [T("pf-big", 96, 230, 1000, 200, "Every chart needs a column.<br>Every filter needs <span style=\"color:#FF7A80\">clean, repeatable</span> values.", fs=48, color=TD, fw=800, ff=DISP, lh=1.15, fx=up(0)),
        T("pf-sub", 96, 470, 900, 100, "If the form doesn’t ask for it, or lets people type it however they like, the dashboard can’t show it reliably.", fs=26, color=MD, lh=1.35, fx=up(1))]
add("planfirst", NIGHT, els, "This is the one rule to remember. Charts are built from columns; filters are built from values that repeat exactly. A free-text box gives you a different spelling from every person, and then the filter breaks.")

els = chrome(False, "Evidence from our case study", "What happens when you skip planning")
els += [T("ev-num", 96, 210, 420, 190, "44", fs=180, color=RED, fw=800, ff=DISP, lh=1, fx={"enter": "fade-up", "countUp": True, "order": 0}),
        T("ev-lab", 96, 410, 440, 120, "different spellings in one column, <b>“Activity name”</b>, for about ten real activities", fs=26, color=TL, lh=1.3, fx=up(1)),
        T("ev-why", 96, 540, 440, 80, "Cause: it was a free-text question. A dropdown would have given ~10 clean values.", fs=20, color=ML, lh=1.35, fx=up(2)),
        R("ev-card", 600, 200, 584, 420, WHITE, stroke=BORDL, sw=1, fx=up(1)),
        T("ev-h", 628, 222, 520, 26, "SAME ACTIVITY, MANY NAMES", fs=14, color=LINKL, fw=800, ff=DISP, ls=2, fx=up(1)),
        T("ev-list", 628, 262, 530, 340,
          "S1 Name Badge <span style=\"color:#6B5A60\">(32 times)</span><br>“S1 Name Badge”<br>Name Badge<br>S1 home challenge<br>S1 Project - Home challenge<br>s2 · s3 · School · Home challenges<br><span style=\"color:#6B5A60\">+ Arabic spellings of “Name badge”</span>",
          fs=21, color=TL, ff=MONO, lh=1.55, fx=up(2))]
add("evidence", LIGHT, els, "Real numbers from the SPRIX student submissions form. The Activity name question was a free-text box, so the same activity arrives in many forms: with quotes, without the session number, in Arabic, or just 's2'. We counted 44 distinct values for roughly ten real activities. A dashboard filter on that column is useless until someone cleans it. A dropdown with the session list would have prevented all of it.")

rows = [["Question design", "Why the dashboard cares"],
        ["Dropdown or multiple choice for categories (group, session, activity)", "Filters and counts work without cleaning"],
        ["Separate questions for student ID and name", "Join data safely, hide names when needed"],
        ["Required fields for anything you will chart", "No blank bars or broken cards"],
        ["Response validation (numbers, links)", "Numbers you can sum, links that open"],
        ["File upload into one Drive folder", "A photo gallery with predictable sharing"],
        ["Keep question titles stable after launch", "Code reads columns by their header text"]]
els = chrome(False, "Form design checklist", "Design the form for the dashboard")
els.append(TABLE("fr-tbl", 96, 200, 1088, 430, rows, [1.25, 1], fs=19, fx=up(0)))
add("formrules", LIGHT, els, "A practical checklist for Google Forms. Use choice questions for anything you want to filter or count. Split ID and name, which helps privacy too. Make chart fields required. Use validation. Put uploads in one folder. And once the form is live, don't rename questions, because the dashboard code finds columns by their header text.")

# ---------------- PART 2 PRIVACY ----------------
divider("d2", "02", "DATA PRIVACY FIRST", "Before we visualize anything, look at what we are holding.",
        "Part two: privacy. A dashboard makes data easier to see. That is the point, and also the risk.")

cards = [("Names of minors", "Each row carries a student’s full name with a roster number."),
         ("Photos", "Drive links to photos of projects, sometimes with hands or faces."),
         ("Group and timing", "Which group each student is in and when they submitted."),
         ("Their own words and code", "Reflections and Python code written by each student.")]
els = chrome(True, "What is in the sheet", "This is personal data about children")
for i, (t, s) in enumerate(cards):
    x = [96, 374, 652, 930][i]
    els += [R(f"pv-box{i}", x, 220, 254, 300, WINE, fx=up(i)),
            R(f"pv-acc{i}", x, 220, 254, 6, RED, fx=up(i)),
            T(f"pv-t{i}", x + 22, 250, 214, 70, t, fs=24, color=TD, fw=700, lh=1.15, fx=up(i)),
            T(f"pv-s{i}", x + 22, 330, 214, 170, s, fs=19, color=MD, lh=1.35, fx=up(i))]
els.append(T("pv-note", 96, 556, 1088, 60, "Treat every copy, export and published link as a place this data now lives.", fs=24, color=LINKD, fw=700, fx=up(4)))
add("privacy", NIGHT, els, "Let's be concrete about what is in this sheet: children's names, photos, group membership with timestamps, and their own writing and code. None of it is secret like a password, but all of it is personal, and these are minors. Every copy we make and every link we publish is one more place it lives.")

rules = [("Collect less", "Only ask for what the dashboard needs."),
         ("Share the smallest view", "Show counts or first names where that is enough."),
         ("No names on public links", "Public dashboards use IDs or nothing personal."),
         ("Check photo sharing", "Drive links follow the file’s own sharing setting."),
         ("Clean up copies", "Delete your practice copy when the session ends.")]
els = chrome(False, "Five habits", "Privacy rules for every dashboard")
for i, (t, s) in enumerate(rules):
    y = 204 + i * 88
    els += [T(f"ru-n{i}", 96, y, 70, 60, f"{i+1}", fs=44, color=RED, fw=800, ff=DISP, lh=1, fx=up(i)),
            T(f"ru-t{i}", 176, y + 4, 420, 40, t, fs=28, color=TL, fw=700, fx=up(i)),
            T(f"ru-s{i}", 600, y + 8, 584, 40, s, fs=22, color=ML, fx=up(i)),
            R(f"ru-ln{i}", 96, y + 74, 1088, 1, BORDL)]
add("privacyrules", LIGHT, els, "Five habits. Collect less. Share the smallest view that still answers the question. Never put names on a public link. Remember that a Drive photo link is only as private as that file's sharing setting. And clean up: the copy you make today should be deleted after the session.")

# ---------------- PART 3 WAYS ----------------
divider("d3", "03", "THREE WAYS OUT OF SHEETS", "How does a web page read Google Sheets data?",
        "Part three. The data sits in Google Sheets. A dashboard is a web page. How do we connect them? There are three common routes.")

rows = [["", "1 · Publish to web (CSV)", "2 · Sheets API", "3 · Apps Script web app"],
        ["Skill needed", "Beginner", "Software developer", "Beginner to intermediate"],
        ["Who can read the data", "<b>Anyone with the link, the whole sheet</b>", "Only your server, with credentials", "Only what your script returns"],
        ["Setup", "Minutes", "Cloud project, keys, a backend", "Minutes, inside Google"],
        ["Hosting", "Any static site", "Your own server", "Google hosts the page"],
        ["Best for", "Public, non-sensitive data", "Production apps", "Rapid internal dashboards"]]
els = chrome(False, "Compare the routes", "Three ways to connect a dashboard to a sheet")
els.append(TABLE("wy-tbl", 96, 200, 1088, 400, rows, [0.8, 1.1, 1, 1.1], fs=19, fx=up(0)))
add("ways", LIGHT, els, "Here are the three options side by side. Publishing as CSV is the easiest, but it makes the entire sheet public to anyone who has or guesses the link. The Sheets API is private and powerful but needs real software development: a cloud project, credentials and a server. Apps Script sits in the middle: easy, free, hosted by Google, and the sheet itself stays private.")

els = chrome(False, "Route 1 · Publish to web", "Easiest: publish the sheet as CSV")
els += [T("w1-steps", 96, 204, 500, 260, "<b>File → Share → Publish to web</b><br>Pick the responses tab<br>Choose <b>Comma-separated values (.csv)</b><br>Publish, copy the link<br>Fetch it from your front-end code", fs=24, color=TL, lh=1.6, fx=up(0)),
        R("w1-codebg", 640, 204, 544, 250, DEEP, fx=up(1)),
        CODE("w1-code", 662, 222, 500, 214, "const URL = \"https://docs.google.com/\" +\n  \"spreadsheets/d/e/…/pub?output=csv\";\n\nconst text = await fetch(URL)\n  .then(r => r.text());\nconst rows = parseCSV(text);\nrender(rows);", fs=17, fx=up(1)),
        R("w1-warn", 96, 488, 1088, 120, "#FDF1DC", fx=up(2)),
        R("w1-warnacc", 96, 488, 6, 120, WARN, fx=up(2)),
        T("w1-warnt", 124, 504, 1040, 100, "<b>Warning: published means public.</b> Anyone with the link can download every row and column, names included. Our demo portfolio uses this route behind a small proxy, so the link isn’t in the page, but the data is still reachable.", fs=21, color=TL, lh=1.4, fx=up(2))]
add("way1", LIGHT, els, "Route one, the beginner route. Publish the response tab as CSV, copy the link, and any front-end code can fetch it. It is great for learning, and our student portfolio demo is built this way, behind a small proxy on our Cloudflare worker. But remember: the published link exposes the full sheet. Only use it for data you would be happy to see public.")

els = chrome(True, "Route 2 · APIs", "Private and powerful, but it is software development")
flow = [("Browser", "your dashboard"), ("Your server", "holds the secret key"), ("Sheets API", "Google Cloud project"), ("The sheet", "stays private")]
for i, (t, s) in enumerate(flow):
    x = 96 + i * 276
    els += [R(f"w2-box{i}", x, 240, 236, 124, WINE if i != 1 else MAROON, fx=up(i)),
            T(f"w2-t{i}", x + 20, 266, 200, 40, t, fs=26, color=TD, fw=700, fx=up(i)),
            T(f"w2-s{i}", x + 20, 312, 200, 60, s, fs=19, color=MD, lh=1.3, fx=up(i))]
    if i < 3:
        els.append(LINE(f"w2-ln{i}", x + 238, 308, 36, LINKD, sw=2, dashed=True))
els.append(T("w2-need", 96, 440, 1088, 160, "You need: a Google Cloud project, the Sheets API turned on, OAuth or a service account, and a backend so the key never reaches the browser. Right for products, too heavy for a quick dashboard.", fs=24, color=MD, lh=1.45, fx=up(4)))
add("way2", NIGHT, els, "Route two is the professional route: the Google Sheets API. It is private, flexible and scalable, but you need a cloud project, credentials, and a server that keeps the secret key out of the browser. That is software development knowledge, so we park it for today.")

els = chrome(False, "Route 3 · Google Apps Script", "Rapid dashboards: code that lives next to your sheet")
flow = [("Browser", "opens the web app URL"), ("Apps Script", "doGet() runs as you"), ("The sheet", "never published")]
for i, (t, s) in enumerate(flow):
    x = 96 + i * 372
    els += [R(f"w3-box{i}", x, 210, 320, 130, WHITE, stroke=BORDL, sw=1, fx=up(i)),
            R(f"w3-top{i}", x, 210, 320, 6, RED, fx=up(i)),
            T(f"w3-t{i}", x + 22, 234, 280, 40, t, fs=26, color=TL, fw=700, fx=up(i)),
            T(f"w3-s{i}", x + 22, 280, 280, 40, s, fs=20, color=ML, fx=up(i))]
    if i < 2:
        els.append(LINE(f"w3-ln{i}", x + 324, 274, 44, RED, sw=2, dashed=True))
els += [T("w3-goodh", 96, 380, 520, 30, "WHY IT FITS US", fs=14, color=SUCCESS, fw=800, ff=DISP, ls=2, fx=up(3)),
        T("w3-good", 96, 414, 520, 200, "No server, no API keys, free<br>Sheet stays private<br>Deploy in minutes, one URL to share<br>AI tools write it well", fs=22, color=TL, lh=1.55, fx=up(3)),
        T("w3-limh", 664, 380, 520, 30, "KNOW THE LIMITS", fs=14, color=WARN, fw=800, ff=DISP, ls=2, fx=up(4)),
        T("w3-lim", 664, 414, 520, 200, "Daily quotas and run-time limits<br>A Google banner on top of the page<br>Slower than a static site for big sheets", fs=22, color=TL, lh=1.55, fx=up(4))]
add("way3", LIGHT, els, "Route three, our choice for rapid dashboards: Google Apps Script. The code lives in your Google account next to the sheet. The browser opens a web-app URL, your doGet function runs with your permission, reads the sheet, and sends back only what you choose. Nothing is published. The trade-offs are quotas, a small Google banner, and speed on very large sheets.")

els = [R("bg", 0, 0, 1280, 720, RED),
       T("title", 96, 250, 1088, 180, "So let’s see what we can do with it!", fs=72, color=WHITE, fw=800, ff=DISP, lh=1.05, role="title", fx=up(0)),
       T("sub", 96, 450, 900, 60, "Case study: the SPRIX student projects sheet", fs=28, color=WHITE, fw=600, fx=up(1)),
       T("foot", 96, 672, 700, 22, "SAN3A ACADEMY · LEARNING EXCHANGE", fs=12, color=WHITE, fw=700, ff=DISP, ls=2)]
add("letsgo", RED, els, "Enough theory. Let's open a real San3a dataset and build something.", transition="fade")

# ---------------- PART 4 CASE ----------------
divider("d4", "04", "CASE STUDY: SPRIX DATA", "Student project submissions from a Google Form.",
        "Part four, the case study. This is a real Google Form used in the SPRIX project, where students submitted their micro:bit home challenges and class projects.")

els = chrome(False, "Hands-on", "Make your own copy")
steps = [("Open the sheet", "Use the link shared in the chat."),
         ("File → Make a copy", "Save it to your personal My Drive."),
         ("Rename it", "“SPRIX dashboard – your name”."),
         ("Keep it private", "Don’t share your copy. Delete it after the session.")]
for i, (t, s) in enumerate(steps):
    x = [96, 374, 652, 930][i]
    els += [T(f"cp-n{i}", x, 220, 254, 80, f"{i+1}", fs=72, color=RED, fw=800, ff=DISP, lh=1, fx=up(i)),
            R(f"cp-ln{i}", x, 316, 254, 3, NIGHT, fx=up(i)),
            T(f"cp-t{i}", x, 336, 254, 70, t, fs=26, color=TL, fw=700, lh=1.15, fx=up(i)),
            T(f"cp-s{i}", x, 412, 240, 120, s, fs=20, color=ML, lh=1.35, fx=up(i))]
els.append(T("cp-why", 96, 568, 1088, 60, "Why a copy? Your Apps Script project will be attached to <b>your</b> sheet, so you can deploy it without touching the original.", fs=21, color=TL, lh=1.35, fx=up(4)))
add("copy", LIGHT, els, "Everyone opens the sheet link from the chat, then File, Make a copy, into your own Drive. Rename it so you can find it. The copy matters because the Apps Script we write will be bound to your sheet, and you'll deploy from your own account. Remember the privacy habit: don't share the copy and delete it afterwards.")

els = chrome(True, "Inspect the data", "What is in it?")
stats = [("151", "responses"), ("44", "students"), ("8", "groups"), ("16", "days of submissions")]
for i, (n, l) in enumerate(stats):
    x = [96, 374, 652, 930][i]
    els += [T(f"st-n{i}", x, 220, 254, 120, n, fs=96, color=TD, fw=800, ff=DISP, lh=1, fx={"enter": "fade-up", "countUp": True, "order": i}),
            R(f"st-ln{i}", x, 350, 60, 6, RED, fx=up(i)),
            T(f"st-l{i}", x, 370, 254, 40, l, fs=24, color=MD, fx=up(i))]
els += [T("st-q", 96, 470, 1088, 100, "Before writing any code, ask: <b>what is each column, and what questions could it answer?</b>", fs=28, color=TD, lh=1.35, fx=up(4)),
        T("st-src", 96, 620, 1088, 30, "Counted from the form responses behind the demo dashboard (24 Aug – 8 Sep 2026).", fs=16, color=MD, fx=up(5))]
add("inspect", NIGHT, els, "A first look at the size: about 151 responses from 44 students in 8 groups over roughly two weeks, late August to early September 2026. These counts come from the live form responses behind the demo dashboard, so your copy might differ slightly. Before writing code, go column by column and ask what each one is and what it can answer.")

rows = [["Column", "What’s in it", "What we notice"],
        ["Timestamp", "When the form was sent", "Good for timelines and late work"],
        ["Group number", "Group #1 to #8", "Clean: picked from a list"],
        ["Name", "Roster number + full name", "Personal data; two facts in one field"],
        ["Activity type", "Home Challenge, In-class project, Extra", "Stray “·” at the end of values"],
        ["Activity name", "Free text", "44 spellings: needs a dropdown"],
        ["Description", "Student’s own reflection", "Great for a detail view"],
        ["Python code", "micro:bit code", "Show it as formatted code"],
        ["Photo of it working", "Drive links, sometimes several", "23 of 151 empty; check sharing"]]
els = chrome(False, "Column by column", "The eight columns and what they tell us")
els.append(TABLE("cl-tbl", 96, 190, 1088, 450, rows, [0.9, 1.1, 1.2], fs=18, fx=up(0)))
add("columns", LIGHT, els, "Here are the eight columns. Timestamp and Group are clean. Name mixes a roster number and the full name, which is also the most sensitive field. Activity type has a stray dot character at the end. Activity name is the free-text problem we saw. Description and code are rich content for a detail view. Photos are Drive links, sometimes more than one per cell, and 23 rows have none. Note the header cells also have trailing spaces, so code should trim them.")

els = chrome(False, "A first question", "Which groups submit the most?")
els += [dict(id="gr-chart", type="chart", x=96, y=200, w=700, h=420, rotation=0, opacity=1, preset="bar",
             option={"xAxis": {"type": "category", "data": ["G1", "G2", "G3", "G4", "G5", "G6", "G7", "G8"], "axisLabel": {"fontSize": 16, "color": ML}},
                     "yAxis": {"type": "value", "axisLabel": {"fontSize": 14, "color": ML}},
                     "series": [{"type": "bar", "name": "Submissions", "data": [15, 23, 16, 24, 17, 21, 19, 15], "itemStyle": {"color": RED, "borderRadius": 0}}],
                     "tooltip": {"trigger": "item", "formatter": "{b}: {c} submissions"}, "grid": {"left": 40, "right": 10, "top": 20, "bottom": 30}},
             fx=up(0)),
        T("gr-h", 840, 210, 344, 30, "SUBMISSIONS PER GROUP", fs=14, color=LINKL, fw=800, ff=DISP, ls=2, fx=up(1)),
        T("gr-t", 840, 246, 344, 200, "Group 4 (24) and Group 2 (23) lead. Groups 1 and 8 have 15 each.", fs=24, color=TL, lh=1.35, fx=up(1)),
        T("gr-q", 840, 420, 344, 200, "But is that more students, or more work per student? A good dashboard lets you click through to find out.", fs=21, color=ML, lh=1.4, fx=up(2))]
add("groupchart", LIGHT, els, "One quick question the data answers right away: submissions per group. Group 4 and Group 2 lead with 24 and 23; Groups 1 and 8 have 15 each. But raw totals can mislead: a bigger group submits more. That is exactly why we want filters and drill-down, not just one chart.")

feats = [("Filter by group", "Pick a group, see only its students"),
         ("Student page", "All of one student’s projects in order"),
         ("Who is missing?", "A student × session grid with gaps"),
         ("Photo gallery", "Click a photo to enlarge it"),
         ("Code viewer", "Readable, formatted Python"),
         ("Search", "Find a project by word")]
els = chrome(True, "Brainstorm", "What features would help a teacher?")
for i, (t, s) in enumerate(feats):
    col, row = i % 3, i // 3
    x = [96, 470, 844][col]; y = 210 + row * 200
    els += [R(f"ft-box{i}", x, y, 340, 170, WINE, fx=up(i)),
            T(f"ft-t{i}", x + 24, y + 28, 300, 40, t, fs=26, color=TD, fw=700, fx=up(i)),
            T(f"ft-s{i}", x + 24, y + 76, 296, 80, s, fs=20, color=MD, lh=1.35, fx=up(i))]
els.append(T("ft-ask", 96, 618, 1088, 34, "Your turn: which one would you add first, and which column does it need?", fs=20, color=LINKD, fw=700, fx=up(6)))
add("features", NIGHT, els, "Brainstorm with the room before showing the demo. What would a teacher or a program manager want? Filters by group, a page per student, a grid showing who missed which session, a photo gallery, a code viewer, search. For each idea, ask which column it needs and whether that column is clean enough.")

els = chrome(False, "Demo", "Student Projects Portfolio")
tree = [("All groups", 96), ("Group", 400), ("Student", 704), ("Projects", 1008)]
for i, (t, x) in enumerate(tree):
    els += [R(f"dm-box{i}", x, 210, 176, 80, RED if i == 3 else NIGHT, fx=up(i)),
            T(f"dm-t{i}", x, 210, 176, 80, t, fs=24, color=WHITE, fw=700, align="center", valign="middle", fx=up(i))]
    if i < 3:
        els.append(LINE(f"dm-ln{i}", x + 180, 246, 120, ML, sw=2, dashed=True))
els += [T("dm-what", 96, 330, 620, 260, "Splits students by group and lists every project, so you can follow each student’s progress.<br><br>Filters for group, student and activity type, plus search, photo lightbox and a refresh button.", fs=23, color=TL, lh=1.4, fx=up(4)),
        R("dm-linkbg", 760, 340, 424, 170, WHITE, stroke=BORDL, sw=1, link="https://san3atech-tool-kit.yahya-khalaf54.workers.dev/code-create/student-projects-portfolio.html", fx=up(5)),
        T("dm-linkh", 784, 360, 380, 30, "OPEN THE DEMO →", fs=16, color=LINKL, fw=800, ff=DISP, ls=2, fx=up(5)),
        T("dm-link", 784, 400, 380, 100, "san3atech-tool-kit.yahya-khalaf54<br>.workers.dev/code-create/<br>student-projects-portfolio.html", fs=17, color=ML, ff=MONO, lh=1.4, fx=up(5)),
        T("dm-src", 96, 610, 1088, 30, "Built on route 1 (published CSV through the toolkit’s proxy). Today we rebuild the idea on route 3.", fs=18, color=ML, fx=up(6))]
add("demo", LIGHT, els, "Here is the demo I built: the Student Projects Portfolio. It groups students, lists each student's projects, and lets you filter by group, student and activity type, search, and open photos. Click the card to open it live. It reads the published CSV through our toolkit's proxy. Today we rebuild the same idea with Apps Script so the sheet stays private.")

# ---------------- PART 5 BUILD ----------------
divider("d5", "05", "BUILD IT WITH AI", "ChatGPT writes the first version. We guide, test and deploy.",
        "Part five: building. We don't hand-write the whole thing. We describe the data clearly to an AI assistant, get Code.gs and Index.html, and deploy.")

bsteps = [("Copy", "Your own sheet"), ("Describe", "Headers + 3 sample rows to the AI"), ("Generate", "Ask for Code.gs + Index.html"),
          ("Paste", "Extensions → Apps Script"), ("Deploy", "Deploy → New deployment → Web app"), ("Test", "Open the URL, then iterate")]
els = chrome(False, "The build loop", "Six steps to a live dashboard")
for i, (t, s) in enumerate(bsteps):
    col, row = i % 3, i // 3
    x = [96, 470, 844][col]; y = 210 + row * 200
    els += [R(f"bs-box{i}", x, y, 340, 170, WHITE, stroke=BORDL, sw=1, fx=up(i)),
            T(f"bs-n{i}", x + 24, y + 22, 60, 50, f"{i+1}", fs=40, color=RED, fw=800, ff=DISP, lh=1, fx=up(i)),
            T(f"bs-t{i}", x + 90, y + 28, 230, 40, t, fs=28, color=TL, fw=700, fx=up(i)),
            T(f"bs-s{i}", x + 24, y + 90, 296, 70, s, fs=21, color=ML, lh=1.3, fx=up(i))]
els.append(T("bs-tip", 96, 616, 1088, 34, "Privacy tip: replace real names in the sample rows before you paste them into any AI tool.", fs=20, color=LINKL, fw=700, fx=up(6)))
add("buildsteps", LIGHT, els, "The loop: copy the sheet; describe it to the AI using the header row and a few sample rows; ask for two files, Code.gs and Index.html; open Extensions, Apps Script from your sheet and paste them; deploy as a web app; open the URL and iterate. Important: replace student names in the sample rows with fake ones before pasting into ChatGPT or any AI tool.")

prompt = ("I have a Google Sheet of Google Form responses.\n"
          "Tab: \"Form Responses 1\". Columns:\n"
          "Timestamp | Group number | Name | Activity type |\n"
          "Activity name | Description | Python code |\n"
          "Photo of it working\n\n"
          "Sample rows (names replaced): [paste 3 rows]\n\n"
          "Build a dashboard with Google Apps Script:\n"
          "- Code.gs: doGet() serves Index.html;\n"
          "  getData() returns the rows as JSON.\n"
          "- Index.html: filter by group and student,\n"
          "  one card per project with description,\n"
          "  code and photo link. Plain HTML/CSS/JS.\n"
          "- Explain how to deploy it as a web app.")
els = chrome(True, "Step 2–3 · The prompt", "Describe the data, then ask for two files")
els += [R("pm-bg", 96, 196, 720, 440, DEEP, fx=up(0)),
        MT("pm-code", 120, 214, 680, 410, prompt, fs=16, fx=up(0)),
        T("pm-h", 856, 206, 328, 30, "WHAT MAKES IT WORK", fs=14, color=LINKD, fw=800, ff=DISP, ls=2, fx=up(1)),
        T("pm-tips", 856, 244, 328, 380, "Exact tab and column names<br><br>Real-looking sample rows, without real names<br><br>Name the files and functions you want<br><br>Ask it to explain the deploy settings", fs=21, color=MD, lh=1.35, fx=up(2))]
add("prompt", NIGHT, els, "This is a prompt template you can copy. The more precise the data description, the better the code: exact tab and column names, a few sample rows, and the file and function names you expect. Asking for deploy instructions too gets you a checklist for the next step.")

codegs = ("function doGet() {\n"
          "  return HtmlService\n"
          "    .createHtmlOutputFromFile('Index')\n"
          "    .setTitle('Student Projects');\n"
          "}\n\n"
          "function getData() {\n"
          "  const sheet = SpreadsheetApp.getActive()\n"
          "    .getSheetByName('Form Responses 1');\n"
          "  const [head, ...rows] =\n"
          "    sheet.getDataRange().getDisplayValues();\n"
          "  return rows.map(r => Object.fromEntries(\n"
          "    head.map((h, i) => [h.trim(), r[i]])));\n"
          "}")
indexh = ("<div id=\"app\">Loading…</div>\n"
          "<script>\n"
          "  google.script.run\n"
          "    .withSuccessHandler(render)\n"
          "    .getData();\n\n"
          "  function render(rows) {\n"
          "    app.innerHTML = rows.map(r =>\n"
          "      `<div class=\"card\">\n"
          "         ${r['Activity name']}\n"
          "       </div>`).join('');\n"
          "  }\n"
          "</script>")
els = chrome(False, "Step 4 · What the AI gives you", "Two files: Code.gs and Index.html")
els += [T("cg-h", 96, 192, 528, 26, "CODE.GS · RUNS ON GOOGLE’S SERVER", fs=13, color=LINKL, fw=800, ff=DISP, ls=1.5, fx=up(0)),
        R("cg-bg", 96, 224, 528, 360, DEEP, fx=up(0)),
        CODE("cg-code", 112, 238, 500, 336, codegs, lang="js", fs=14, fx=up(0)),
        T("ih-h", 656, 192, 528, 26, "INDEX.HTML · RUNS IN THE BROWSER", fs=13, color=LINKL, fw=800, ff=DISP, ls=1.5, fx=up(1)),
        R("ih-bg", 656, 224, 528, 360, DEEP, fx=up(1)),
        CODE("ih-code", 672, 238, 500, 336, indexh, lang="html", fs=14, fx=up(1)),
        T("cg-note", 96, 600, 1088, 62, "<b>google.script.run</b> is the bridge: the page calls a server function and gets its return value. Use getDisplayValues() so dates arrive as text.", fs=19, color=TL, lh=1.35, fx=up(2))]
add("code", LIGHT, els, "This is the skeleton the AI should produce. Code.gs runs on Google's servers: doGet serves the page, getData reads the sheet and turns each row into an object keyed by the trimmed header. Index.html runs in the browser and calls getData through google.script.run, then renders cards. Using getDisplayValues keeps everything as text, because google.script.run cannot return Date objects. In the editor: Extensions, Apps Script; paste Code.gs; add an HTML file named Index.")

rows = [["Setting", "Options", "What it means"],
        ["Select type", "Web app", "Gives you a URL that serves Index.html"],
        ["Description", "e.g. “v1 group filter”", "Your note, so you know which version is live"],
        ["Execute as", "<b>Me</b>  /  User accessing the web app", "Me: the script reads the sheet with your access, viewers need none. User: runs as each viewer, who needs access to the sheet"],
        ["Who has access", "Only myself  /  Anyone with a Google account  /  Anyone", "Who may open the URL. Workspace accounts also offer “Anyone in your organization”"],
        ["Authorize", "First deploy only", "Google asks you to allow the script to read your sheets. “Unverified app” is normal for your own script"]]
els = chrome(False, "Step 5 · Deploy → New deployment", "What each deploy setting means")
els.append(TABLE("dp-tbl", 96, 192, 1088, 440, rows, [0.75, 1.1, 1.6], fs=17, fx=up(0)))
add("deploy", LIGHT, els, "Deploy, New deployment. Select type: Web app. Description is just your note. Execute as decides whose permissions the script uses: as Me, the script reads the sheet with your access, so viewers never need access to the sheet itself. As user accessing, every viewer runs it with their own account and needs access to the sheet. Who has access decides who can open the URL. The first time, Google asks you to authorize; the unverified-app warning is expected for your own script: click Advanced and continue.")

els = chrome(True, "Step 6 · Test and update", "Same URL, new versions")
cols3 = [("/dev URL", "Deploy → Test deployments", "Always runs your latest saved code. Only editors can open it. Use it while building."),
         ("/exec URL", "Deploy → New deployment", "The link you share. It runs a fixed version, so saving code alone doesn’t change it."),
         ("New version", "Manage deployments → Edit → New version", "Updates what /exec runs and keeps the same URL. Don’t create a new deployment each time.")]
for i, (t, s, d) in enumerate(cols3):
    x = [96, 470, 844][i]
    els += [R(f"dv-box{i}", x, 210, 340, 300, WINE, fx=up(i)),
            R(f"dv-acc{i}", x, 210, 340, 6, RED, fx=up(i)),
            T(f"dv-t{i}", x + 24, 236, 300, 40, t, fs=30, color=TD, fw=800, ff=MONO if i < 2 else BODY, fx=up(i)),
            T(f"dv-s{i}", x + 24, 284, 300, 60, s, fs=18, color=LINKD, fw=700, lh=1.3, fx=up(i)),
            T(f"dv-d{i}", x + 24, 350, 296, 150, d, fs=20, color=MD, lh=1.4, fx=up(i))]
els.append(T("dv-pick", 96, 548, 1088, 80, "Our pick for internal dashboards: <b>Execute as Me</b> + access limited to people who should see the data. Remember: whatever getData() returns, every viewer can see.", fs=22, color=TD, lh=1.4, fx=up(3)))
add("deploy2", NIGHT, els, "Two URLs. The /dev test URL always runs your latest saved code and only editors can open it. The /exec URL is the one you share; it runs a fixed version. To update it, go to Manage deployments, edit the deployment, choose New version, and deploy. The URL stays the same. For San3a internal dashboards: execute as me, and limit who has access. Anything getData returns is visible to every viewer, so filter out names or columns you don't want shown.")

# ---------------- PART 6 BRAND ----------------
divider("d6", "06", "MAKE IT SAN3A", "Version 1 works. Version 2 looks like us.",
        "Part six. The first version works but looks like every other AI-generated page. Now we add our identity.")

sw = [("Night", NIGHT, TD), ("Wine", WINE, TD), ("Maroon", MAROON, TD), ("Red", RED, WHITE)]
els = chrome(False, "Iteration 2 · The brand kit", "Give the AI our branding kit")
for i, (n, c, tc) in enumerate(sw):
    x = 96 + i * 132
    els += [R(f"bk-sw{i}", x, 210, 120, 120, c, fx=up(i)),
            T(f"bk-n{i}", x + 10, 276, 104, 24, n, fs=16, color=tc, fw=700, fx=up(i)),
            T(f"bk-h{i}", x + 10, 300, 104, 22, c, fs=13, color=tc, ff=MONO, fx=up(i))]
els += [T("bk-fh", 96, 360, 516, 26, "FONTS (WEB FALLBACKS)", fs=14, color=LINKL, fw=800, ff=DISP, ls=2, fx=up(4)),
        T("bk-f", 96, 392, 516, 160, "Headlines: Big John → Montserrat 800<br>Sub-heads: Arvo Bold<br>Body: Myriad Pro → Source Sans 3<br>Arabic: GE SS Text → IBM Plex Sans Arabic", fs=20, color=TL, lh=1.5, fx=up(4)),
        T("bk-r", 96, 560, 516, 80, "Logo in red only, on white or night. Square corners. Flat colour bands.", fs=19, color=ML, lh=1.35, fx=up(5)),
        T("bk-ph", 656, 200, 528, 26, "ADD TO THE PROMPT", fs=14, color=LINKL, fw=800, ff=DISP, ls=2, fx=up(5)),
        R("bk-bg", 656, 232, 528, 400, DEEP, fx=up(5)),
        MT("bk-code", 676, 250, 492, 370,
             "Attached: San3a branding kit.zip\n\nRestyle Index.html with this kit:\n- use the CSS variables in\n  san3a-tokens.css\n- red logo on a white or night header\n- Montserrat headings, Source Sans 3\n  body, square corners\n- dir=\"auto\" on names (Arabic + English)\n\nApps Script can't read the zip:\nput the CSS in Styles.html and\ninclude it; load the logo from a URL.",
             fs=15, fx=up(6))]
add("brandkit", LIGHT, els, "For the second iteration, attach the San3a branding kit zip to the conversation and ask the AI to restyle. The kit has the four brand colours, the font stack with web fallbacks, the logos and a tokens CSS file. One practical catch: Apps Script cannot unzip or serve files from the zip, so ask the AI to put the CSS into a Styles.html file included in Index.html, and to load the logo from a public URL, such as the copy on our toolkit site.")

loop = [("Prompt", "One change at a time"), ("Paste", "Replace the files"), ("Test on /dev", "Try every filter"), ("Ship", "New version on /exec")]
els = chrome(True, "Keep iterating", "Small loops beat one giant prompt")
for i, (t, s) in enumerate(loop):
    x = [96, 374, 652, 930][i]
    els += [R(f"lp-box{i}", x, 230, 230, 170, WINE, fx=up(i)),
            T(f"lp-t{i}", x + 22, 256, 190, 40, t, fs=26, color=TD, fw=700, fx=up(i)),
            T(f"lp-s{i}", x + 22, 304, 190, 80, s, fs=20, color=MD, lh=1.35, fx=up(i))]
    if i < 3:
        els.append(LINE(f"lp-ln{i}", x + 232, 314, 44, LINKD, sw=2, dashed=True))
els.append(T("lp-tips", 96, 440, 1088, 190, "When something breaks, copy the error from <b>Executions</b> in the Apps Script editor and paste it back to the AI.<br>Keep a copy of the last working version before every big change.", fs=23, color=MD, lh=1.5, fx=up(4)))
add("loop", NIGHT, els, "Iterate in small loops: one change per prompt, paste, test on the /dev URL, then ship a new version. When there is an error, the Executions page in the Apps Script editor shows it; paste that back to the AI. And save the last working version before big changes.")

els = chrome(False, "Your turn", "Challenge: who is missing which session?")
els += [T("ch-t", 96, 210, 640, 300, "Build a dashboard on your copy that shows:<br><br><b>1.</b>&nbsp; A grid of students × sessions (S1–S4)<br><b>2.</b>&nbsp; Empty cells where work is missing<br><b>3.</b>&nbsp; A group filter<br><b>4.</b>&nbsp; San3a colours and logo", fs=26, color=TL, lh=1.45, fx=up(0)),
        R("ch-card", 800, 210, 384, 300, NIGHT, fx=up(1)),
        T("ch-ch", 828, 236, 330, 30, "THE CATCH", fs=14, color=LINKD, fw=800, ff=DISP, ls=2, fx=up(1)),
        T("ch-cb", 828, 274, 330, 220, "Activity name is messy. Ask the AI to map each spelling to S1–S4 first, by the number in the text.", fs=22, color=TD, lh=1.4, fx=up(2)),
        T("ch-done", 96, 560, 1088, 50, "Done means: a working /exec link you could send to the instructor, with no student data public.", fs=22, color=LINKL, fw=700, fx=up(3))]
add("challenge", LIGHT, els, "Hands-on challenge. Build the 'who is missing' view: a student by session grid, gaps visible, filterable by group, in San3a branding. The catch is the messy Activity name column, which is a great lesson: you have to clean data that wasn't planned. Ask the AI to normalize each spelling to S1 to S4. Done means a working link you could hand to an instructor, without exposing student data publicly.")

take = [("Plan first", "Design the dashboard, then the form."),
        ("Protect people", "Least data, least access, no public names."),
        ("Pick the route", "CSV for public data, Apps Script for fast and private, APIs for products."),
        ("Iterate with AI", "Describe data precisely, test, ship versions, then brand it.")]
els = chrome(True, "Takeaways", "Four things to remember")
for i, (t, s) in enumerate(take):
    y = 206 + i * 104
    els += [R(f"tk-acc{i}", 96, y, 6, 80, RED, fx=up(i)),
            T(f"tk-t{i}", 124, y + 4, 360, 40, t, fs=30, color=TD, fw=800, ff=DISP, fx=up(i)),
            T(f"tk-s{i}", 500, y + 10, 684, 70, s, fs=23, color=MD, lh=1.3, fx=up(i))]
add("takeaways", NIGHT, els, "Four takeaways: plan the dashboard before the form; protect people with least data and least access; choose the route that fits the data's sensitivity; and iterate with AI in small, tested steps, then add the brand.")

els = [R("panel", 0, 0, 1280, 720, NIGHT)]
els += [R(f"st{i}", 800 + i * 60, 0, 61, 720, c) for i, c in enumerate(STRIPES)]
els += [R("logobg", 96, 72, 300, 104, WHITE),
        IMG("logo", 112, 84, 268, 80, "logo", alt="San3a Academy logo"),
        T("title", 96, 300, 680, 120, "THANK YOU", fs=72, color=TD, fw=800, ff=DISP, lh=1, role="title", fx=up(0)),
        T("sub", 96, 400, 660, 80, "Questions? Share your dashboard links in the chat.", fs=26, color=MD, lh=1.3, fx=up(1)),
        R("bar", 96, 560, 120, 6, RED),
        T("slogan", 96, 584, 500, 28, "ZERO to MAKER", fs=16, color=TD, fw=800, ff=DISP, ls=3)]
add("close", NIGHT, els, "Thank you. Open the floor for questions, and ask everyone to post their /exec link. Remind them to delete their copy of the sheet afterwards.", transition="fade")

doc = {
    "format": "bento/slides", "version": 1,
    "docId": "san3a-lx-forms-dashboards-2026",
    "title": "Learning Exchange: Building the Foundation of Google Forms Data Visualization",
    "size": {"width": 1280, "height": 720},
    "meta": {"author": "San3a Academy", "company": "San3a Academy", "event": "Learning Exchange"},
    "theme": {"background": LIGHT, "color": TL, "accent": RED, "fontFamily": BODY, "headingFamily": DISP, "codeFontFamily": MONO,
              "chartPalette": [RED, MAROON, WINE, "#B51E24", PLUM, "#8C7A80"],
              "codePalette": {"k": "#FF7A80", "s": "#F5B94A", "c": "#9C8A90", "n": "#8DB8F5", "f": "#5FD39A", "p": "#CDBEC4", "a": "#FFB3B6", "d": "#F1E6EA"}},
    
    "slides": slides,
}
json.dump(doc, open("/home/claude/deckgen/doc.json", "w"), ensure_ascii=False)
print(len(slides), len(json.dumps(doc)))
