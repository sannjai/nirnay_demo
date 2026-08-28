"use client";

import { useMemo, useState } from "react";
import {
  ArrowRight, Check, ChevronDown, ChevronLeft, CircleHelp, FileCheck2,
  FileText, Home, LockKeyhole, LogIn, Menu, ShieldCheck, Sparkles,
  Upload, UserRound, X, Zap
} from "lucide-react";

type Step = "welcome" | "login" | "upload" | "extracted" | "interview" | "comparison" | "claims" | "evidence" | "ready";
type CaseType = "newRegime" | "oldRegime" | "noTax";

const sample = {
  grossSalary: 1850000,
  basic: 840000,
  hra: 360000,
  pf: 120000,
  nps: 60000,
  tds: 235000,
  rent: 30000,
  health: 24600,
  homeLoanInterest: 180000
};

function money(n: number) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);
}

function calcTax(income: number, regime: "old" | "new") {
  // Demo-only approximation for the prototype. Replace with a versioned tax engine before production.
  if (regime === "new") {
    const taxable = Math.max(0, income - 75000);
    let tax = 0;
    if (taxable > 400000) tax += Math.min(taxable - 400000, 400000) * .05;
    if (taxable > 800000) tax += Math.min(taxable - 800000, 400000) * .10;
    if (taxable > 1200000) tax += Math.min(taxable - 1200000, 400000) * .15;
    if (taxable > 1600000) tax += (taxable - 1600000) * .20;
    return Math.round(tax * 1.04);
  }
  const deductions = 150000 + 120000 + 24600 + 180000 + 120000;
  const taxable = Math.max(0, income - 50000 - deductions);
  let tax = 0;
  if (taxable > 250000) tax += Math.min(taxable - 250000, 250000) * .05;
  if (taxable > 500000) tax += Math.min(taxable - 500000, 500000) * .20;
  if (taxable > 1000000) tax += (taxable - 1000000) * .30;
  return Math.round(tax * 1.04);
}

const detailedFlows: Record<CaseType, {
  title: string;
  profile: string;
  itrLikely: string;
  why: string;
  portalSteps: string[];
  proofs: string[];
  accountantServices: string[];
}> = {
  newRegime: {
    title: "New regime (default) · detailed mock flow",
    profile: "Salary taxpayer with limited deduction claims who prefers simpler filing.",
    itrLikely: "ITR-1 in most salary-only cases (or ITR-2 if capital gains / multiple house property applies).",
    why: "Lower effort path when deduction basket is small and payroll tax already captures most details.",
    portalSteps: [
      "Validate PAN, Aadhaar linkage status, and active e-filing login.",
      "Pre-fill from Form 16 + salary slip + AIS + Form 26AS reconciliation.",
      "Confirm 'new regime' selection under tax regime section.",
      "Match salary, exempt allowances, and TDS with Form 16 Part B and Part A.",
      "Review tax computation summary and verify refund / payable.",
      "Submit and complete e-verification within the prescribed timeline shown on the portal."
    ],
    proofs: [
      "Form 16 (core)",
      "Latest salary slip",
      "AIS + Form 26AS snapshot",
      "Bank account pre-validation proof"
    ],
    accountantServices: [
      "Correct ITR form selection check",
      "AIS/26AS mismatch review",
      "Payroll correction notes before final filing",
      "Final computation cross-check and e-verification support"
    ]
  },
  oldRegime: {
    title: "Old regime · detailed mock flow",
    profile: "Salary taxpayer claiming deductions/exemptions like HRA, 80C, 80D, home-loan interest.",
    itrLikely: "ITR-1 for straightforward salary cases; ITR-2 when complexity exceeds ITR-1 conditions.",
    why: "Useful when eligible claims materially reduce taxable income.",
    portalSteps: [
      "Start from Form 16 and salary slip extraction.",
      "Switch to old regime and validate deduction eligibility head-by-head.",
      "Compute and validate HRA exemption with rent and salary fields.",
      "Reconcile 80C/80D/home-loan values against available proofs.",
      "Cross-check taxable income, cess, rebate, and TDS credit before submit.",
      "Submit return and complete e-verification; archive proof pack for future notice handling."
    ],
    proofs: [
      "Form 16 + salary slip",
      "Rent receipts / rent agreement (if HRA claimed)",
      "80C investment proofs",
      "80D premium receipts",
      "Home-loan interest certificate",
      "AIS + Form 26AS reconciliation"
    ],
    accountantServices: [
      "Deduction eligibility screening",
      "HRA and house-property treatment review",
      "Evidence gap list and remediation",
      "Defensible working-paper pack for each claim"
    ]
  },
  noTax: {
    title: "No-tax payable case · detailed mock flow",
    profile: "Salary taxpayer where final tax payable becomes nil due to income level, rebate, and/or TDS credit.",
    itrLikely: "ITR-1 typically, if conditions remain simple and salary-centric.",
    why: "Even with zero final tax, filing can be important for refunds, visa, loans, and compliance trail.",
    portalSteps: [
      "Import salary details from tax slip/Form 16.",
      "Confirm taxable income, rebate applicability, and final net tax = 0 in computation summary.",
      "Verify TDS entries from Form 26AS and AIS.",
      "If TDS exceeds final liability, ensure refund bank account is validated.",
      "Submit nil-tax return and complete e-verification.",
      "Track intimation/refund status from acknowledgement reference."
    ],
    proofs: [
      "Form 16 or annual tax slip",
      "Salary slips (for consistency checks)",
      "AIS + Form 26AS",
      "Pre-validated bank details for refund"
    ],
    accountantServices: [
      "Nil-tax computation validation",
      "Refund optimization and mismatch handling",
      "Rectification support if TDS credit is missing",
      "Post-filing notice response support"
    ]
  }
};

export default function HomePage() {
  const [step, setStep] = useState<Step>("welcome");
  const [menu, setMenu] = useState(false);
  const [answers, setAnswers] = useState({ rent: true, homeLoan: true, health: true, investments: true });
  const [uploaded, setUploaded] = useState<string[]>(["Form 16", "Payslip"]);
  const [showReason, setShowReason] = useState(false);
  const [login, setLogin] = useState({ mobile: "9999999999", password: "demo123" });
  const [selectedCase, setSelectedCase] = useState<CaseType>("oldRegime");
  const [ack, setAck] = useState<string | null>(null);

  const newTax = useMemo(() => calcTax(sample.grossSalary, "new"), []);
  const oldTax = useMemo(() => calcTax(sample.grossSalary, "old"), []);
  const saving = Math.abs(newTax - oldTax);
  const oldWins = oldTax < newTax;

  const progress = {
    welcome: 5, login: 10, upload: 20, extracted: 35, interview: 50,
    comparison: 65, claims: 75, evidence: 88, ready: 100
  }[step];

  const next = () => {
    const order: Step[] = ["welcome","login","upload","extracted","interview","comparison","claims","evidence","ready"];
    const i = order.indexOf(step);
    if (i < order.length - 1) setStep(order[i + 1]);
  };

  const restart = () => {
    setStep("welcome");
    setUploaded(["Form 16", "Payslip"]);
    setShowReason(false);
    setSelectedCase("oldRegime");
    setAck(null);
  };

  return (
    <main className="app-shell">
      <header className="topbar">
        <div className="brand" onClick={restart}><div className="brand-mark">N</div><span>NIRNAY</span></div>
        <div className="top-actions">
          <span className="demo-pill"><span className="dot" /> Demo mode</span>
          <button className="icon-btn" onClick={() => setMenu(!menu)} aria-label="menu"><Menu size={20}/></button>
        </div>
      </header>

      {menu && <div className="menu-pop">
        <button onClick={restart}>Restart demo</button>
        <button onClick={() => setStep("welcome")}>How it works</button>
      </div>}

      <div className="progress-wrap">
        <div className="progress-track"><div className="progress-bar" style={{width: `${progress}%`}} /></div>
        <span>{progress}% complete</span>
      </div>

      {step === "welcome" && <section className="hero page">
        <div className="eyebrow"><Sparkles size={15}/> A citizen-first tax filing companion</div>
        <h1>Taxes shouldn&apos;t<br/><em>need an accountant.</em></h1>
        <p className="hero-copy">Upload your salary documents. NIRNAY figures out your tax situation, compares regimes, checks claims, and tells you exactly what evidence you need.</p>
        <button className="primary big" onClick={() => setStep("login")}>Start my tax journey <ArrowRight size={19}/></button>
        <div className="trust-row">
          <span><LockKeyhole size={15}/> Demo data only</span>
          <span><ShieldCheck size={15}/> Claim-aware</span>
          <span><Zap size={15}/> Takes ~5 min</span>
        </div>
        <div className="feature-grid">
          {[
            ["01","Understand","Reads your payslip / Form 16 and turns it into tax-relevant facts."],
            ["02","Recommend","Compares old vs new regime using the information you provide."],
            ["03","Verify","Maps deductions to evidence and flags claims that need review."],
          ].map(([n,t,d]) => <div className="feature-card" key={n}><span>{n}</span><h3>{t}</h3><p>{d}</p></div>)}
        </div>
      </section>}

      {step === "login" && <section className="page narrow">
        <Back onClick={() => setStep("welcome")}/>
        <div className="eyebrow"><UserRound size={15}/> Your secure workspace</div>
        <h2>Sign in to continue</h2>
        <p className="muted">This is a simulated government-adjacent journey. No real credentials are used.</p>
        <div className="form-card">
          <label>Mobile number<input value={login.mobile} onChange={e=>setLogin({...login,mobile:e.target.value})}/></label>
          <label>Password<input type="password" value={login.password} onChange={e=>setLogin({...login,password:e.target.value})}/></label>
          <button className="primary full" onClick={next}><LogIn size={17}/> Sign in</button>
          <div className="demo-note">Demo account: <b>9999999999</b> / <b>demo123</b></div>
        </div>
      </section>}

      {step === "upload" && <section className="page">
        <Back onClick={() => setStep("login")}/>
        <div className="split">
          <div>
            <div className="eyebrow"><Upload size={15}/> Step 1 · Bring your documents</div>
            <h2>Start with what<br/>you already have.</h2>
            <p className="muted">Upload a payslip or Form 16. We&apos;ll extract the tax-relevant facts first, then ask only the questions we still need answered.</p>
          </div>
          <div className="upload-card" onClick={next}>
            <div className="upload-icon"><Upload size={25}/></div>
            <h3>Upload a document</h3>
            <p>PDF, JPG or PNG · Demo upload</p>
            <button className="secondary" onClick={(e)=>{e.stopPropagation(); next();}}>Choose file</button>
            <button className="text-btn" onClick={(e)=>{e.stopPropagation(); next();}}>Use sample: Rahul_Sharma_Form16.pdf</button>
          </div>
        </div>
        <div className="document-strip">
          <FileCheck2 size={18}/><span><b>Demo privacy:</b> all documents are synthetic and stay inside this prototype.</span>
        </div>
      </section>}

      {step === "extracted" && <section className="page">
        <Back onClick={() => setStep("upload")}/>
        <div className="eyebrow"><Sparkles size={15}/> AI document review</div>
        <div className="title-row"><div><h2>Here&apos;s what I found.</h2><p className="muted">12 tax-relevant facts were extracted from your sample Form 16 and payslip.</p></div><span className="confidence">96% confidence</span></div>
        <div className="facts-grid">
          {[
            ["Gross salary",money(sample.grossSalary),"Salary income"],
            ["Basic salary",money(sample.basic),"Relevant for HRA"],
            ["HRA received",money(sample.hra),"Potential exemption"],
            ["Employee PF",money(sample.pf),"Potential 80C"],
            ["Employer NPS",money(sample.nps),"Potential 80CCD(2)"],
            ["TDS",money(sample.tds),"Tax already paid"],
          ].map(([a,b,c])=><div className="fact" key={a}><span>{a}</span><strong>{b}</strong><small>{c}</small></div>)}
        </div>
        <div className="ai-callout"><Sparkles size={19}/><div><b>I need 4 answers before I can recommend a regime.</b><p>We&apos;ll ask about rent, investments, insurance and home loans — no tax jargon required.</p></div></div>
        <button className="primary" onClick={next}>Continue to tax interview <ArrowRight size={18}/></button>
      </section>}

      {step === "interview" && <section className="page narrow">
        <Back onClick={() => setStep("extracted")}/>
        <div className="eyebrow"><CircleHelp size={15}/> Step 2 · A few questions</div>
        <h2>Tell me about<br/>your financial life.</h2>
        <p className="muted">I&apos;ll translate your answers into tax rules. You can change anything later.</p>
        <div className="question-stack">
          {[
            ["Do you pay rent for the home you live in?","rent"],
            ["Do you have a home loan?","homeLoan"],
            ["Did you pay health insurance premiums?","health"],
            ["Did you make eligible investments this year?","investments"],
          ].map(([q,k])=><div className="question" key={k}><div><b>{q}</b><span>We&apos;ll ask for proof only if it affects your return.</span></div><div className="seg"><button className={answers[k as keyof typeof answers]?"active":""} onClick={()=>setAnswers({...answers,[k]:true})}>Yes</button><button className={!answers[k as keyof typeof answers]?"active":""} onClick={()=>setAnswers({...answers,[k]:false})}>No</button></div></div>)}
        </div>
        <button className="primary full" onClick={next}>Calculate my options <ArrowRight size={18}/></button>
      </section>}

      {step === "comparison" && <section className="page">
        <Back onClick={() => setStep("interview")}/>
        <div className="eyebrow"><Zap size={15}/> Step 3 · Your tax options</div>
        <h2>Here&apos;s the decision,<br/><em>without the jargon.</em></h2>
        <div className="regime-grid">
          <Regime title="New regime" value={newTax} muted={oldWins} />
          <Regime title="Old regime" value={oldTax} recommended={oldWins} />
        </div>
        <div className="saving-card">
          <div><span>Potential saving with the recommended regime</span><strong>{money(saving)}</strong></div>
          <button className="text-btn" onClick={()=>setShowReason(!showReason)}>{showReason?"Hide reasoning":"Why this recommendation?"} <ChevronDown size={16}/></button>
        </div>
        {showReason && <div className="reason-card">
          <h3>Why old regime wins in this demo</h3>
          <p>The recommendation is driven by deductions identified from your answers and sample documents.</p>
          <div className="reason-list">
            <span><b>HRA exemption</b><strong>{money(120000)}</strong></span>
            <span><b>80C investments</b><strong>{money(150000)}</strong></span>
            <span><b>80D health insurance</b><strong>{money(24600)}</strong></span>
            <span><b>Home-loan interest</b><strong>{money(180000)}</strong></span>
          </div>
          <small>Prototype calculation only. Production rules must be versioned against the applicable assessment year.</small>
        </div>}
        <div className="flow-card">
          <div className="flow-head">
            <h3>Detailed filing flow (mock data)</h3>
            <small>Government-norm aligned checklist for salary taxpayers filing from tax slip/Form 16.</small>
          </div>
          <div className="case-switch">
            <button className={selectedCase === "newRegime" ? "active" : ""} onClick={()=>setSelectedCase("newRegime")}>New regime</button>
            <button className={selectedCase === "oldRegime" ? "active" : ""} onClick={()=>setSelectedCase("oldRegime")}>Old regime</button>
            <button className={selectedCase === "noTax" ? "active" : ""} onClick={()=>setSelectedCase("noTax")}>No-tax payable</button>
          </div>
          <div className="flow-body">
            <p><b>{detailedFlows[selectedCase].title}</b></p>
            <p><b>Best fit:</b> {detailedFlows[selectedCase].profile}</p>
            <p><b>Likely return form:</b> {detailedFlows[selectedCase].itrLikely}</p>
            <p><b>Why choose this path:</b> {detailedFlows[selectedCase].why}</p>
            <div className="flow-columns">
              <div>
                <h4>Step-by-step filing flow</h4>
                <ol>
                  {detailedFlows[selectedCase].portalSteps.map((s)=><li key={s}>{s}</li>)}
                </ol>
              </div>
              <div>
                <h4>Proof pack to keep ready</h4>
                <ul>
                  {detailedFlows[selectedCase].proofs.map((s)=><li key={s}>{s}</li>)}
                </ul>
              </div>
            </div>
            <div>
              <h4>What an accountant typically provides</h4>
              <ul>
                {detailedFlows[selectedCase].accountantServices.map((s)=><li key={s}>{s}</li>)}
              </ul>
            </div>
            <small>All entities, numbers, and outcomes shown here are synthetic demo artifacts, not legal/tax advice.</small>
          </div>
        </div>
        <button className="primary" onClick={next}>Review my claims <ArrowRight size={18}/></button>
      </section>}

      {step === "claims" && <section className="page">
        <Back onClick={() => setStep("comparison")}/>
        <div className="eyebrow"><ShieldCheck size={15}/> Step 4 · Claim review</div>
        <div className="title-row"><div><h2>Every claim needs<br/>a reason and evidence.</h2><p className="muted">NIRNAY checks what you told us against the documents it has seen.</p></div><span className="score">82<span>/100</span><small>tax health</small></span></div>
        <div className="claim-list">
          {[
            ["HRA exemption","₹1,20,000","supported","Rent + salary facts align"],
            ["80C","₹1,50,000","supported","Investment proof needed"],
            ["80D","₹24,600","supported","Insurance receipt needed"],
            ["Home-loan interest","₹1,80,000","review","Interest certificate needed"],
          ].map(([a,b,s,c])=><div className="claim" key={a}><div className={`status ${s}`}>{s==="supported"?<Check size={15}/>:<CircleHelp size={15}/>}</div><div className="claim-main"><b>{a}</b><span>{c}</span></div><strong>{b}</strong></div>)}
        </div>
        <div className="warning"><CircleHelp size={18}/><div><b>One claim needs review</b><p>The home-loan interest claim can&apos;t be fully substantiated until the interest certificate is available. That does <b>not</b> mean the claim is fraudulent.</p></div></div>
        <button className="primary" onClick={next}>Collect supporting evidence <ArrowRight size={18}/></button>
      </section>}

      {step === "evidence" && <section className="page">
        <Back onClick={() => setStep("claims")}/>
        <div className="eyebrow"><FileText size={15}/> Step 5 · Evidence room</div>
        <h2>Your filing checklist.</h2>
        <p className="muted">You don't normally attach these proofs to the ITR. We use them to validate your claims and help you retain a clean evidence trail.</p>
        <div className="evidence-grid">
          {["Form 16","Payslip","Rent receipts","Investment proof","Health insurance receipt","Home-loan interest certificate","AIS","Form 26AS"].map((doc,i)=>{
            const done = uploaded.includes(doc);
            return <div className={`evidence ${done?"done":""}`} key={doc} onClick={()=>!done && setUploaded([...uploaded,doc])}>
              <div className="doc-icon">{done?<Check size={18}/>:<FileText size={18}/>}</div><div><b>{doc}</b><span>{done?"Verified in demo":"Click to use sample"}</span></div>{done?<span className="verified">Ready</span>:<ArrowRight size={16}/>}
            </div>
          })}
        </div>
        <button className="primary" onClick={next}>Check filing readiness <ArrowRight size={18}/></button>
      </section>}

      {step === "ready" && <section className="page ready-page">
        <div className="success-orb"><Check size={35}/></div>
        <div className="eyebrow"><Sparkles size={15}/> Filing readiness</div>
        <h2>You&apos;re ready<br/><em>to file.</em></h2>
        <p className="muted max">Your return has a selected regime, reconciled income, reviewed claims and a mapped evidence trail.</p>
        <div className="ready-card">
          <div className="ready-header"><div><span>Estimated refund</span><strong>{money(21600)}</strong></div><span className="ready-badge">READY</span></div>
          <div className="ready-checks">
            {["Salary reconciled","TDS reconciled","Regime selected","Deductions checked","Evidence mapped"].map(x=><span key={x}><Check size={15}/>{x}</span>)}
          </div>
          <button className="primary full" onClick={()=>setAck("ITR26NIRNAY8421")}>Preview & submit return <ArrowRight size={18}/></button>
          {ack && <div className="ack-box">
            <b>Mock submission successful</b>
            <span>Acknowledgement: {ack}</span>
          </div>}
          <small>Government submission and e-verification are simulated in this prototype.</small>
        </div>
        <button className="secondary" onClick={restart}>Run the demo again</button>
      </section>}

      <footer>
        <span>NIRNAY · Prototype</span>
        <span>Not tax advice · Synthetic data only</span>
      </footer>
    </main>
  );
}

function Back({onClick}:{onClick:()=>void}) {
  return <button className="back" onClick={onClick}><ChevronLeft size={17}/> Back</button>
}

function Regime({title,value,recommended,muted}:{title:string,value:number,recommended?:boolean,muted?:boolean}) {
  return <div className={`regime ${recommended?"recommended":""} ${muted?"muted-card":""}`}>
    {recommended && <span className="recommend">RECOMMENDED</span>}
    <span className="regime-title">{title}</span>
    <strong>{money(value)}</strong>
    <span className="tax-label">estimated tax</span>
    <div className="regime-foot">{recommended?<><Check size={15}/> Lower estimated tax</>:<>Based on available information</>}</div>
  </div>
}