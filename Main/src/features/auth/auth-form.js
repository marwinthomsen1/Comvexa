"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { AUTH_UNAVAILABLE, validateAuth } from "@/lib/auth/foundation";
import { Brand } from "@/components/layout/brand";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import PackagePicker,{usePackageInfo} from '@/features/billing/package-picker';
import {PLANS,validatePlanChoice,priceLabel} from '@/lib/billing/plans';
import { Icon } from "@/components/ui/icon";

export function AuthForm({ mode, enabled=false }) {

  const [busy,setBusy]=useState(false);
  const [plan,setPlan]=useState(''),[interval,setInterval]=useState('monthly'),[details,setDetails]=useState(false),[fields,setFields]=useState({displayName:'',email:'',password:''});
  const {info}=usePackageInfo();
  useEffect(()=>{if(mode!=='register')return;const params=new URLSearchParams(window.location.search);try{const chosen=validatePlanChoice({plan:params.get('plan'),interval:params.get('interval')});setPlan(chosen.plan);setInterval(chosen.interval);}catch{/* Choose explicitly when no valid pricing link was supplied. */}},[mode]);
  const inputChange=e=>setFields(value=>({...value,[e.target.name]:e.target.value}));
  const register = mode === "register";
  const [message, setMessage] = useState("");
  async function submit(event) {
    event.preventDefault();const form=event.currentTarget;setMessage("");setBusy(true);
    try {
      const values=Object.fromEntries(new FormData(form));validateAuth(mode,values);if(register)validatePlanChoice(values);
      if(!enabled){setMessage(AUTH_UNAVAILABLE);return;}
      const response=await fetch('/api/auth',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({mode,...values})});const result=await response.json();
      if(!response.ok)throw Error(result.error||'Could not connect. Try again.');
      form.reset();setFields({displayName:'',email:'',password:''});
      if(result.confirmationRequired)setMessage('Check your email to confirm your account, then return here to log in.');
      else{window.location.assign(window.location.origin+(register?'/dashboard/billing?welcome=1':'/dashboard'));}
    } catch (error) {setMessage(error.message);}finally{setBusy(false);}
  }
  if(register&&!details)return <div className="auth-page"><header className="auth-header"><Brand/><ThemeToggle/></header><main id="main-content" className="package-onboarding"><header className="package-heading"><span className="package-kicker">01 · CHOOSE YOUR CREATIVE SPACE</span><h1>A package for<br/>your next big idea.</h1><p>Start with Free, or choose more room to create. Your launch gift unlocks the full toolkit if you qualify.</p></header><PackagePicker selected={plan} onSelect={setPlan} interval={interval} onInterval={setInterval} offer={info?.offer} allowLaunchChoice/><div className="package-continue"><button className="button" disabled={!plan} onClick={()=>setDetails(true)}>Continue{plan?` with ${PLANS.find(p=>p.id===plan).name}`:''} <Icon name="arrow"/></button><span>Already have an account? <Link href="/login">Log in</Link></span></div></main></div>;
  return (
    <div className="auth-page">
      <header className="auth-header">
        <Brand />
        <ThemeToggle />
      </header>
      <main id="main-content" className="auth-main">
        <div className="auth-story">
          <span className="eyebrow">YOUR IDEAS HAVE PLACES TO GO</span>
          <p className="auth-headline">
            A little idea.
            <br />
            <em>
              A world of
              <br />
              possibilities.
            </em>
          </p>
          <div className="auth-art" aria-hidden="true">
            ✳
            <span>
              MAKE SOMETHING
              <br />
              THAT FEELS LIKE YOU.
            </span>
          </div>
        </div>
        <div className="auth-panel">
          <span className="pill">{enabled?"YOUR COMVEXA ACCOUNT":"ACCOUNT PREVIEW"}</span>
          <h1>
            {register ? "A space for your ideas." : "Welcome back, creator."}
          </h1>
          <p className="muted">
            {enabled?(register?"Create your account, then confirm your email to activate it. Package selection does not take payment.":"Log in to access your automatic account saving."):(register?"Preview registration while cloud setup is completed.":"Preview login while cloud setup is completed.")}
          </p>
          {!enabled&&<div className="auth-notice">
            <Icon name="link" />
            <p>
              <><strong>Cloud accounts aren’t connected yet.</strong> This form validates locally only. Use test details only.</>
            </p>
          </div>}
          {!register&&enabled&&<p className="muted"><Link href="/reset-password">Forgot your password?</Link></p>}
          {register&&<div className="package-summary"><span>{PLANS.find(p=>p.id===plan)?.name} · {plan==='studio'&&info?.offer?.enabled&&info.offer.remaining>0?'Free for three months if eligible; no automatic charge':<>{priceLabel(plan,interval)}{plan==='free'?'':interval==='yearly'?'/year':'/month'}</>}</span><button type="button" onClick={()=>setDetails(false)}>Change package</button></div>}
          {register&&<p className="muted">Review our <Link href="/policies/terms">Terms of use</Link> and <Link href="/policies/privacy">Privacy notice</Link>.</p>}
          <form onSubmit={submit}>
            {register&&<><input type="hidden" name="plan" value={plan}/><input type="hidden" name="interval" value={interval}/></>}
            {register && (
              <label>
                Your name
                <input
                  name="displayName" value={fields.displayName} onChange={inputChange}
                  autoComplete="name"
                  placeholder="How should we call you?"
                  maxLength={60}
                  required
                />
              </label>
            )}
            <label>
              Email address
              <input
                type="email"
                name="email" value={fields.email} onChange={inputChange}
                autoComplete="email"
                maxLength={254}
                placeholder="you@example.com"
                required
              />
            </label>
            <label>
              Password
              <input
                type="password"
                name="password" value={fields.password} onChange={inputChange}
                autoComplete={register ? "new-password" : "current-password"}
                minLength={12}
                maxLength={128}
                placeholder="At least 12 characters"
                required
              />
            </label>
            <p className="fine-print">
              {enabled?"Use a unique password. Email confirmation may be required.":"Do not enter a real password in this preview."}
            </p>
            {message && (
              <p role="status" className="form-error">
                {message}
              </p>
            )}
            <button className="button auth-submit" disabled={busy}>
              {busy?"Connecting…":enabled?(register?"Create account":"Log in"):`Check ${register?"registration":"login"} form`}{" "}
              <Icon name="arrow" />
            </button>
          </form>
          <p className="auth-switch">
            {register ? "Already have an account?" : "New to Comvexa?"}{" "}
            <Link href={register ? "/login" : "/register"}>
              {enabled?(register?"Log in":"Create an account"):(register?"Log in preview":"Registration preview")}
            </Link>
          </p>
          <Link className="text-link auth-back" href="/">
            ← Back to Comvexa
          </Link>
        </div>
      </main>
    </div>
  );
}
