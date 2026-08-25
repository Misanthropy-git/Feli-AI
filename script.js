// ── Lenis Smooth Scroll Engine ────────────────────────
let lenis;
if (typeof Lenis !== "undefined") {
  lenis = new Lenis({
    duration: 1.25,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    direction: "vertical",
    gestureDirection: "vertical",
    smooth: true,
    mouseMultiplier: 0.95,
    smoothTouch: false,
    touchMultiplier: 1.8,
    infinite: false,
  });

  function raf(time) {
    lenis.raf(time);
    requestAnimationFrame(raf);
  }
  requestAnimationFrame(raf);

  // Scroll Progress Bar
  const progressEl = document.getElementById("scrollProgress");
  lenis.on("scroll", (e) => {
    if (progressEl) {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const pct = maxScroll > 0 ? (e.animatedScroll / maxScroll) * 100 : 0;
      progressEl.style.width = `${Math.min(100, Math.max(0, pct))}%`;
    }
  });

  // Smooth Anchor Navigation
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", function (e) {
      const targetId = this.getAttribute("href");
      if (!targetId || targetId === "#") return;
      const target = document.querySelector(targetId);
      if (target) {
        e.preventDefault();
        lenis.scrollTo(target, { offset: -20, duration: 1.3 });
      }
    });
  });
}

// ── Interactive Hero Neural Canvas ────────────────────
(function initNeuralCanvas() {
  const canvas = document.getElementById("neuralCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  let width, height;
  let particles = [];
  let mouse = { x: null, y: null, radius: 140 };

  function resize() {
    width = canvas.width = canvas.parentElement.offsetWidth;
    height = canvas.height = canvas.parentElement.offsetHeight;
    createParticles();
  }

  function createParticles() {
    particles = [];
    const count = Math.floor((width * height) / 14000);
    for (let i = 0; i < Math.min(count, 55); i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.6,
        vy: (Math.random() - 0.5) * 0.6,
        radius: Math.random() * 2 + 1.2,
        color: i % 3 === 0 ? "#38bdf8" : i % 3 === 1 ? "#818cf8" : "#c084fc",
      });
    }
  }

  window.addEventListener("resize", resize);
  window.addEventListener("mousemove", (e) => {
    const rect = canvas.getBoundingClientRect();
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
  });
  window.addEventListener("mouseleave", () => {
    mouse.x = null;
    mouse.y = null;
  });

  function animate() {
    ctx.clearRect(0, 0, width, height);
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;

      if (p.x < 0 || p.x > width) p.vx *= -1;
      if (p.y < 0 || p.y > height) p.vy *= -1;

      // Mouse repulsion
      if (mouse.x !== null && mouse.y !== null) {
        const dx = mouse.x - p.x;
        const dy = mouse.y - p.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < mouse.radius) {
          const force = (mouse.radius - dist) / mouse.radius;
          p.x -= (dx / dist) * force * 3;
          p.y -= (dy / dist) * force * 3;
        }
      }

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.shadowColor = p.color;
      ctx.shadowBlur = 8;
      ctx.fill();

      // Connect lines
      for (let j = i + 1; j < particles.length; j++) {
        const p2 = particles[j];
        const dist = Math.hypot(p.x - p2.x, p.y - p2.y);
        if (dist < 120) {
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.strokeStyle = `rgba(129, 140, 248, ${0.28 * (1 - dist / 120)})`;
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
      }
    }
    requestAnimationFrame(animate);
  }

  resize();
  animate();
})();

// ── Reveal on scroll ──────────────────────────────
const io = new IntersectionObserver((entries)=>{
  for(const e of entries){
    if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); }
  }
}, {threshold:0.15, rootMargin:"0px 0px -40px 0px"});

// Split big-reveal into words
document.querySelectorAll("[data-split]").forEach(el=>{
  const words = el.textContent.trim().split(/\s+/);
  el.innerHTML = words.map((w,i)=>`<span class="w" style="transition-delay:${Math.min(i*28,1200)}ms">${w}</span>`).join(" ");
});
document.querySelectorAll(".reveal, .big-reveal").forEach(el=>io.observe(el));

// ── Theme toggle (dark / light) ──
(function(){
  const html = document.documentElement;
  const btn = document.getElementById('themeToggle');
  const btnMobile = document.getElementById('themeToggleMobile');
  function getTheme(){ return html.getAttribute('data-theme') || 'light'; }
  function setTheme(t){
    html.setAttribute('data-theme', t);
    try{ localStorage.setItem('theme', t); }catch(e){}
    if(btn) btn.setAttribute('aria-pressed', String(t==='dark'));
    if(btnMobile) btnMobile.textContent = t==='dark' ? 'Light mode ☀' : 'Dark mode ◐';
  }
  // init button state from html
  setTheme(getTheme());
  function toggle(){
    const next = getTheme() === 'dark' ? 'light' : 'dark';
    setTheme(next);
  }
  btn && btn.addEventListener('click', toggle);
  btnMobile && btnMobile.addEventListener('click', toggle);
  // sync if system preference changes and no saved pref
  try{
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', e=>{
      if(!localStorage.getItem('theme')) setTheme(e.matches ? 'dark' : 'light');
    });
  }catch(e){}
})();

// ── Marquee duplicate for seamless loop ──
const track = document.getElementById("marqueeTrack");
if(track) track.innerHTML += track.innerHTML;

// ── Mobile menu ──
const burger = document.getElementById("burger");
const mobileMenu = document.getElementById("mobileMenu");
if(burger && mobileMenu){
  burger.addEventListener("click", ()=>{
    const open = mobileMenu.classList.toggle("open");
    burger.classList.toggle("open", open);
    burger.setAttribute("aria-expanded", String(open));
  });
  mobileMenu.addEventListener("click", e=>{
    if(e.target.tagName==="A"){
      mobileMenu.classList.remove("open");
      burger.classList.remove("open");
      burger.setAttribute("aria-expanded","false");
    }
  });
}

// ── Benefit tabs ──
document.querySelectorAll(".tab").forEach(btn=>{
  btn.addEventListener("click", ()=>{
    const tab = btn.dataset.tab;
    document.querySelectorAll(".tab").forEach(b=>b.classList.toggle("active", b===btn));
    document.querySelectorAll(".benefit-panel").forEach(p=>p.classList.toggle("active", p.dataset.panel===tab));
  });
});

// ── FAQ accordion: close siblings ──
document.querySelectorAll(".faq-list details").forEach(d=>{
  d.addEventListener("toggle", ()=>{
    if(d.open) document.querySelectorAll(".faq-list details").forEach(o=>{ if(o!==d) o.open=false; });
  });
});

// ── Newsletter + Contact mailto ──
const newsletterForm = document.getElementById("newsletterForm");
if(newsletterForm){
  newsletterForm.addEventListener("submit", e=>{
    e.preventDefault();
    const email = newsletterForm.querySelector("input[type=email]").value;
    const subject = encodeURIComponent("Newsletter subscribe");
    const body = encodeURIComponent(`Please subscribe ${email} to workflow updates.`);
    window.location.href = `mailto:danilofelisarta@gmail.com?subject=${subject}&body=${body}`;
  });
}
const contactForm = document.getElementById("contactForm");
if(contactForm){
  contactForm.addEventListener("submit", e=>{
    e.preventDefault();
    const data = new FormData(contactForm);
    const subject = encodeURIComponent(`Automation inquiry from ${data.get("name")}`);
    const body = encodeURIComponent(`Hi Danilo,\n\n${data.get("message")}\n\n— ${data.get("name")}\n${data.get("email")}`);
    window.location.href = `mailto:danilofelisarta@gmail.com?subject=${subject}&body=${body}`;
  });
}

// ── Workflows data (full details inline — no redirects) ──
const workflows = [
  {
    id:"1", title:"Automated Lead Enrichment", slug:"automated-lead-enrichment", category:"Zapier",
    tags:["Zapier","Apollo","Google Sheets","Slack","Gmail","AI"],
    previewImage:"assets/lead-enrichment.png",
    headline:"Automated Lead Enrichment",
    flow:"Trigger → Enrich → Score → Act",
    flowDescription:"A form submission comes in → the company domain is extracted from the email → Apollo enriches the lead with company data → the lead is routed by priority → Slack is alerted and a personalized email goes out automatically.",
    description:"The moment someone fills out a form, this Zap figures out exactly who they work for, how big their company is, and how valuable they likely are — then logs them, pings the right Slack channel so the team knows immediately, and sends them a personalized email, all within seconds and with zero manual effort.",
    capabilitiesHeading:"What the Workflow Does at Each Stage",
    capabilitiesIntro:"Every form submission moves through a focused enrichment and routing sequence:",
    capabilities:[
      {name:"Capture", detail:"Pulls the lead's name, email, company, and source from the form submission as the starting point."},
      {name:"Extract & Enrich", detail:"Splits the email to isolate the company domain, then hits Apollo's API to fetch firmographic data like employee count and founding year."},
      {name:"Route by Priority", detail:"Branches into two tracks based on company profile: High Priority (10,000+ employees, founded before 2000) and Low Priority (fewer than 10,000 employees, founded after 2000)."},
      {name:"High Priority Path", detail:"Logged to Google Sheets, alerted in #high-prio-leads Slack channel, AI drafts and sends a personalized email."},
      {name:"Low Priority Path", detail:"Same logging and email steps, but routed to #low-prio-leads Slack channel instead."}
    ],
    result:"15 hrs/week saved · 24hrs → instant · 40% more qualified follow-ups · ~$2K/month value recovered",
    plaqueOrg:"Lead Gen", plaqueTitle:"Capture → Score → Route"
  },
  {
    id:"2", title:"Xero Accounting Transaction Export & Asana Attachment Bot", slug:"xero-asana-bot", category:"Make",
    tags:["Make","Asana","Xero","Google Sheets","CSV"],
    previewImage:"assets/xero-asana.png",
    headline:"Xero Accounting Transaction Export & Asana Attachment Bot",
    flow:"Trigger → Fetch → Split → Write & Package",
    flowDescription:"A task is marked complete in Asana → Xero is queried for account transactions → the data is routed into two parallel paths simultaneously — one writing rows to a spreadsheet, the other building and uploading a CSV.",
    description:"This is an automated accounting data pipeline that exports Xero transactions into Google Sheets, converts them into a CSV, and attaches the file back to the completed Asana task that triggered it.",
    capabilitiesHeading:"What the Workflow Does at Each Stage",
    capabilitiesIntro:"Every completed Asana task triggers a focused two-track pipeline:",
    capabilities:[
      {name:"Trigger", detail:"An Asana task completion kicks off the entire scenario, tying the output back to a specific piece of work."},
      {name:"Fetch from Xero", detail:"Immediately calls the Xero API to pull the relevant account transactions for that run."},
      {name:"Route A: Write to Google Sheets", detail:"Iterates through each transaction individually and writes one row per transaction into the Sheet, building the dataset line by line."},
      {name:"Route B: Build CSV & Upload", detail:"Waits briefly for Route A to finish writing, then reads the Sheet, aggregates all rows into a single CSV file, uploads it as an attachment to the originating Asana task, and finally clears the Sheet range so it's clean for the next run."}
    ],
    result:"Zero manual exporting · Instant snapshots on tasks · 100% accuracy · Clean audit trail",
    plaqueOrg:"Finance Ops", plaqueTitle:"Pull → Log → Attach"
  },
  {
    id:"3", title:"AI Inventory Agent in Slack", slug:"ai-inventory-agent", category:"n8n",
    tags:["Make","Slack","AI Agent","Google Sheets"],
    previewImage:"assets/slack-inventory-agent.png",
    headline:"AI-powered inventory management assistant inside Slack",
    flow:"Trigger → Brain → Response",
    flowDescription:"A user sends a message in Slack → an AI Agent processes it (ignoring bot messages to prevent loops) → the agent posts a reply back to Slack.",
    description:"AI-powered inventory management assistant inside Slack — users chat, the agent reads/writes a Google Sheets inventory and replies in-thread.",
    capabilitiesHeading:"What the Agent Can Do",
    capabilitiesIntro:"While deciding how to respond, the agent can call any of these tools against a Google Sheet that acts as the inventory database:",
    capabilities:[
      {name:"Search Inventory", detail:"Look up current stock levels for a product."},
      {name:"Update Stock", detail:"Modify an existing row's quantity or details."},
      {name:"Create an Order", detail:"Log a new order by appending a row."},
      {name:"Add Inventory Item", detail:"Add a brand-new product (auto-fetches the last SKU first via Get Last SKU to generate the next one in sequence, then stores values via a variable step)."},
      {name:"Notify Low Stock", detail:"Send a separate Slack alert when stock falls below a threshold (also captures return values via a variable step)."}
    ],
    result:"80% queries handled without human · 3 hrs/week saved · Accuracy 70% → 98%",
    plaqueOrg:"Internal Ops", plaqueTitle:"Chat → Update → Reply"
  },
  {
    id:"4", title:"Asana CRM Lead Engagement Automation", slug:"asana-crm-lead-engagement", category:"Zapier",
    tags:["Zapier","Asana","Gmail","Google Drive","AI"],
    previewImage:"assets/asana-crm-leads.png",
    headline:"Asana CRM Lead Engagement Automation",
    flow:"Trigger → Route → Act",
    flowDescription:"A task is updated in Asana → the workflow reads the lead's status and email → it branches into the appropriate engagement path automatically.",
    description:"Whenever a sales rep moves a lead to a new stage in Asana, this Zap handles all the follow-through automatically — spinning up folders, drafting and timing emails, attaching documents, and keeping the lead warm — so no opportunity slips through the cracks without any manual effort from the team.",
    capabilitiesHeading:"What the Workflow Does Per Status",
    capabilitiesIntro:"Each lead stage triggers a tailored sequence of actions:",
    capabilities:[
      {name:"Ready to Start", detail:"Spins up a Google Drive folder for the lead and creates an Asana subtask linking to it, so the team can hit the ground running."},
      {name:"No Response", detail:"Sends a follow-up email, waits 2 days, checks Gmail to confirm it was sent, then fires a second nudge asking if the lead still wants to move forward."},
      {name:"Quoted", detail:"Sends a quote follow-up, waits a week, verifies the email was sent, then follows up again to gauge interest in the proposal."},
      {name:"Approved", detail:"Fetches a welcome PDF from Google Drive, uses AI to personalize the message, then sends the welcome email with the PDF attached."},
      {name:"Paid and Closed", detail:"Sends a thank-you email with recommendations for additional services."}
    ],
    result:"Consistent follow-ups · No leads slipping · Personalized outreach at scale",
    plaqueOrg:"CRM", plaqueTitle:"Status → Follow-up"
  },
  {
    id:"5", title:"AI Content Repurposing from Video", slug:"ai-content-repurposing", category:"Zapier",
    tags:["Zapier","Google Drive","AI","Facebook Pages"],
    previewImage:"assets/ai-content-repurposing.png",
    headline:"AI Content Repurposing from Video",
    flow:"Trigger → Transcribe → Generate → Distribute",
    flowDescription:"MP4 files are read from Google Drive → filtered to ensure only valid videos proceed → AI transcribes the audio → two distinct blog posts are generated → each is routed and posted to Facebook automatically.",
    description:"Drop a video into a Google Drive folder and this Zap does the rest — transcribing it, writing two publication-ready blog posts with SEO metadata from a single recording, and publishing each one to the right Facebook audience automatically, with zero manual effort after the upload.",
    capabilitiesHeading:"What the Workflow Does at Each Stage",
    capabilitiesIntro:"Every video moves through a focused sequence of stages:",
    capabilities:[
      {name:"Source & Filter", detail:"Pulls all MP4s from the \"My Videos\" Drive folder and gates on file type so no non-video files accidentally proceed."},
      {name:"Transcribe", detail:"AI extracts the spoken content from each video, turning it into a clean text transcript as the foundation for all content downstream."},
      {name:"Generate Two Blog Posts", detail:"The transcript is sent to AI with specific instructions to produce two angles simultaneously: an educational, beginner-friendly post with matching SEO metadata, and a professional, analytical post with its own SEO metadata."},
      {name:"Loop & Route", detail:"Iterates through each post individually, then branches by content type: \"Skill\"-tagged posts go to one Facebook path, \"Strategic\"-tagged posts go to another."}
    ],
    result:"Video → 2 blogs + social in minutes · SEO-ready drafts · Hands-off publishing",
    plaqueOrg:"Content Engine", plaqueTitle:"Video → Blogs → Social"
  },
  {
    id:"6", title:"Facebook Page AI Messenger Bot", slug:"facebook-ai-messenger-bot", category:"n8n",
    tags:["n8n","Facebook","Google Docs","Gemini","Webhook"],
    previewImage:"assets/fb-messenger-bot.png",
    headline:"Facebook Page AI Messenger Bot",
    flow:"Trigger → Filter → Lookup → Generate → Reply",
    flowDescription:"Facebook sends a webhook event → noise is filtered out → the AI reads your knowledge base doc → Gemini drafts a grounded reply → the response is sent back to the customer on Messenger automatically.",
    description:"Whenever a customer messages your Facebook Page, this workflow looks up the answer in your Google Doc, has Gemini write a helpful and grounded reply, and sends it back automatically — acting as a 24/7 first-response agent that never goes off-script.",
    capabilitiesHeading:"What the Workflow Does at Each Stage",
    capabilitiesIntro:"Every customer message moves through a focused capture-and-response sequence:",
    capabilities:[
      {name:"Receive & Verify", detail:"Facebook pings the workflow whenever anything happens on the Page; during initial setup it responds to Facebook's security handshake with the correct token to establish trust."},
      {name:"Filter the Noise", detail:"Ignores delivery receipts, read signals, and other non-message events so only actual customer messages trigger a response."},
      {name:"Read the Knowledge Base", detail:"Opens a prepared Google Doc containing your business FAQs or help guide, which serves as the AI's only source of truth."},
      {name:"Generate with Gemini", detail:"The AI reads the customer's question alongside the Doc and writes a reply, strictly constrained to only what's in the document — if the answer isn't there, it tells the customer to contact a real person."},
      {name:"Reply on Messenger", detail:"Sends the finished response directly back to the customer on Facebook Messenger."}
    ],
    result:"Instant replies 24/7 · Grounded answers · Reduced support load",
    plaqueOrg:"Support Bot", plaqueTitle:"Message → KB → Reply"
  },
  {
    id:"7", title:"AI Jobs Scraper + Resume Optimizer", slug:"ai-jobs-scraper", category:"n8n",
    tags:["n8n","Slack","Gemini","OpenRouter","Google Docs"],
    previewImage:"assets/jobs-scraper.png",
    headline:"AI Jobs Scraper + Resume Optimizer",
    flow:"Slack Ask → Validate → Scrape → Tailor → Deliver",
    flowDescription:"Someone @mentions the bot in Slack → Gemini checks the request is actually a job search → job listings are scraped → each job is looped through an AI agent that rewrites the resume and proposal → a tailored Google Doc, Gmail draft, and Slack summary are produced automatically.",
    description:"This turns a one-line Slack message into a full job-application package: fresh listings, a resume tailored to each posting, a ready-to-send outreach email, and a neat summary in the #jobs channel — no manual searching, copying, or rewriting.",
    capabilitiesHeading:"What the Workflow Does at Each Stage",
    capabilitiesIntro:"Every Slack request moves through a validate-scrape-tailor-deliver sequence:",
    capabilities:[
      {name:"Slack Trigger & Validation", detail:"Listens for app mentions in the #jobs channel, then asks Gemini to classify the message as a genuine job search — anything unrelated gets an 'Invalid Request / No Jobs Found' reply instead of wasting a run."},
      {name:"Scrape Job Listings", detail:"Calls a job search API to pull all matching listings, checks that results actually came back, then splits the payload so each job can be handled individually."},
      {name:"Loop & Read Base Resume", detail:"Iterates job by job and pulls the master resume content from Google Docs as the source material for every rewrite."},
      {name:"AI Resume & Proposal Writer", detail:"An OpenRouter-powered agent with a structured output parser rewrites the resume and drafts a proposal targeted at that specific posting, returning clean structured fields."},
      {name:"Create the Tailored Document", detail:"Searches Google Drive to see whether a resume for that job already exists; if not, copies the resume template and writes the tailored content into the new document."},
      {name:"Draft Email & Report Back", detail:"If the job poster has an email, a Gmail draft is created with the tailored pitch, and either way the job details plus resume link are posted to the Slack jobs channel."}
    ],
    result:"Role-specific resumes in minutes · Automated outreach drafts · Centralized in Slack",
    plaqueOrg:"Recruiting Ops", plaqueTitle:"Ask → Scrape → Tailor"
  },
  {
    id:"8", title:"ASMR Video Creator Bot", slug:"asmr-video-bot", category:"n8n",
    tags:["n8n","Gemini","Vertex AI","Veo"],
    previewImage:"assets/asmr-video-bot.png",
    headline:"ASMR Video Creator Bot",
    flow:"Trigger → Generate → Authenticate → Submit",
    flowDescription:"Workflow is manually executed → Gemini writes a structured video prompt → the workflow authenticates to Google Cloud via a service account → the prompt is submitted to Veo to generate the video.",
    description:"Press Execute, and this workflow does everything else — Gemini invents a fresh ASMR fruit scene, the pipeline quietly handles the entire Google Cloud authentication chain, and the finished prompt lands in Veo to render a publish-ready short-form video, with zero manual setup needed between runs.",
    capabilitiesHeading:"What the Workflow Does at Each Stage",
    capabilitiesIntro:"Each run moves through a trigger-generate-authenticate-submit sequence:",
    capabilities:[
      {name:"Manual Trigger", detail:"Nothing runs automatically; the entire pipeline starts only when you press Execute, giving you full control over when a video is created."},
      {name:"Generate with Gemini", detail:"An AI chain picks a random exotic fruit and writes a detailed, hyper-realistic ASMR scene prompt (glass jelly fruit being sliced, shot vertically at 9:16), returning three structured outputs: the video prompt, a title, and a caption ready for posting."},
      {name:"Load Credentials", detail:"A code node holds the Google Cloud service account key and passes it downstream as the foundation for authentication."},
      {name:"Sign a JWT", detail:"The service account credentials are used to build and sign a short-lived JWT token proving the workflow's identity to Google, valid for one hour."},
      {name:"Exchange for Access Token", detail:"The JWT is traded with Google's OAuth endpoint for a real Bearer token, the actual key needed to call paid Google Cloud APIs."},
      {name:"Submit to Veo", detail:"Using the Bearer token, the AI-generated prompt is posted to Google Vertex AI's Veo model requesting an 8-second, 9:16, audio-enabled video — with a negative prompt explicitly excluding any UI, captions, or subtitles — kicking off the generation job on Google's side."}
    ],
    result:"One button → prompt + title + caption + 8s AI video · Production-ready assets",
    plaqueOrg:"Content Engine", plaqueTitle:"Prompt → Generate → Ship"
  }
];

// ── Render projects (no external links — inline modal) ──
const caseList = document.getElementById("caseList");
const projGrid = document.getElementById("projGrid");
const featuredIds = ["1","3","8"];

function createCaseCard(w){
  const el = document.createElement("button");
  el.className = "case-card";
  el.setAttribute("data-id", w.id);
  el.setAttribute("data-category", w.category);
  el.innerHTML = `
    <img src="${w.previewImage}" alt="${w.title} workflow preview" loading="lazy"/>
    <div class="case-top">
      <div class="chip-row">${w.tags.slice(0,4).map(t=>`<span class="chip">${t}</span>`).join("")}</div>
      <div class="plaque"><span class="plaque-org">${w.plaqueOrg}</span><span class="plaque-title">${w.plaqueTitle}</span></div>
    </div>
    <div class="case-band">
      <p>${w.description.slice(0,140)}…</p>
      <h3>${w.title}</h3>
    </div>
  `;
  el.addEventListener("click", ()=> openModal(w.id));
  return el;
}
function createProjCard(w){
  const el = document.createElement("button");
  el.className = "proj-card";
  el.setAttribute("data-id", w.id);
  el.setAttribute("data-category", w.category);
  el.style.textAlign = "left";
  el.style.width = "100%";
  el.innerHTML = `
    <div class="proj-media"><img src="${w.previewImage}" alt="${w.title} preview" loading="lazy"/><span class="proj-open">View Workflow ↗</span></div>
    <h6>${w.title}</h6>
    <p>${w.description.slice(0,110)}…</p>
    <div class="chip-row">${w.tags.slice(0,3).map(t=>`<span class="chip dark">${t}</span>`).join("")}</div>
    <div style="font-size:10px;letter-spacing:.1em;font-weight:700;color:var(--muted-2);margin-top:4px">${w.flow}</div>
  `;
  el.addEventListener("click", ()=> openModal(w.id));
  return el;
}
function render(filter="All"){
  if(!caseList || !projGrid) return;
  caseList.innerHTML = "";
  projGrid.innerHTML = "";
  const filtered = filter==="All" ? workflows : workflows.filter(w=> w.category===filter);
  // Featured subset
  const featured = filtered.filter(w=> featuredIds.includes(w.id));
  const secondary = filtered.filter(w=> !featuredIds.includes(w.id));
  // If filtering and featured empty, show filtered as secondary
  if(filter!=="All" && featured.length===0){
    secondary.forEach(w=> projGrid.appendChild(createProjCard(w)));
  } else {
    featured.forEach(w=> caseList.appendChild(createCaseCard(w)));
    // If filtered includes featured but secondary empty, still show nothing else
    // For "All", secondary is rest 5; for specific filter, secondary will be filter - featured
    // For Zapier: featured has id 1 only, secondary has others zapier
    secondary.forEach(w=> projGrid.appendChild(createProjCard(w)));
  }
  // Handle empty
  if(filtered.length===0){
    projGrid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:40px;color:var(--muted)">No workflows for ${filter}.</div>`;
  }
  // Add cta card only for All
  if(filter==="All"){
    const cta = document.createElement("div");
    cta.className = "proj-cta";
    cta.innerHTML = `
      <p class="proj-cta-kicker">Want the deep dive?</p>
      <h6>Every workflow has a full breakdown</h6>
      <p class="proj-cta-desc">Click any card — full flow, stages and result open inline. No redirects.</p>
    `;
    projGrid.appendChild(cta);
  }
}
render("All");

// Filter buttons
document.querySelectorAll(".filter-btn").forEach(btn=>{
  btn.addEventListener("click", ()=>{
    document.querySelectorAll(".filter-btn").forEach(b=>b.classList.remove("active"));
    btn.classList.add("active");
    render(btn.dataset.filter);
  });
});

// Text link data-open
document.querySelectorAll("[data-open]").forEach(a=>{
  a.addEventListener("click", e=>{
    e.preventDefault();
    openModal(a.dataset.open);
    document.getElementById("work")?.scrollIntoView({behavior:"smooth"});
  });
});

// ── Modal logic (inline, no redirect) ──
const modal = document.getElementById("workflowModal");
const modalImg = document.getElementById("modalImg");
const modalTitle = document.getElementById("modalTitle");
const modalFlow = document.getElementById("modalFlow");
const modalFlowDesc = document.getElementById("modalFlowDesc");
const modalDesc = document.getElementById("modalDesc");
const modalCapHead = document.getElementById("modalCapHead");
const modalCapIntro = document.getElementById("modalCapIntro");
const modalStages = document.getElementById("modalStages");
const modalTags = document.getElementById("modalTags");
const modalResult = document.getElementById("modalResult");
const modalBackdrop = document.getElementById("modalBackdrop");
const modalClose = document.getElementById("modalClose");
const modalClose2 = document.getElementById("modalClose2");

function openModal(id){
  const w = workflows.find(x=> x.id===id);
  if(!w || !modal) return;
  modalImg.src = w.previewImage;
  modalImg.alt = w.title + " workflow";
  modalTitle.textContent = w.headline;
  modalFlow.textContent = w.flow;
  modalFlowDesc.textContent = w.flowDescription;
  modalDesc.textContent = w.description;
  modalCapHead.textContent = w.capabilitiesHeading;
  modalCapIntro.textContent = w.capabilitiesIntro;
  modalStages.innerHTML = w.capabilities.map(s=>`
    <div class="modal-stage">
      <strong>${s.name}</strong>
      <p>${s.detail}</p>
    </div>
  `).join("");
  modalTags.innerHTML = w.tags.map(t=>`<span>${t}</span>`).join("");
  modalResult.innerHTML = `<div class="modal-result-label">Result</div><div class="modal-result-text">${w.result}</div>`;
  modal.classList.add("open");
  modal.setAttribute("aria-hidden","false");
  document.body.style.overflow="hidden";
  if (typeof lenis !== "undefined" && lenis) lenis.stop();
}
function closeModal(){
  if(!modal) return;
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden","true");
  document.body.style.overflow="";
  if (typeof lenis !== "undefined" && lenis) lenis.start();
}
modalBackdrop?.addEventListener("click", closeModal);
modalClose?.addEventListener("click", closeModal);
modalClose2?.addEventListener("click", closeModal);
document.addEventListener("keydown", e=>{ if(e.key==="Escape") closeModal(); });
