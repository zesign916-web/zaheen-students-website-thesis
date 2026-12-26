import { useState, type FormEvent } from "react";
import { Link } from "wouter";

type Props = { onSuccess: (user: unknown) => void };
type Tab = "register" | "login" | "forgot";

export function StudentRegistration({ onSuccess }: Props) {
  const [tab, setTab] = useState<Tab>("register");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [accepted, setAccepted] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setNotice("");
    if (tab === "forgot") {
      setNotice("Password reset is not available because this account service does not use passwords yet.");
      return;
    }
    setBusy(true);
    try {
      const response = await fetch(tab === "register" ? "/api/auth/register" : "/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(tab === "register"
          ? { name: name.trim(), email: email.trim(), phone: phone.trim() || undefined, agreedToTerms: accepted }
          : { email: email.trim() }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error || "Could not continue. Please try again.");
        return;
      }
      onSuccess(data);
    } catch {
      setError("Account services are unavailable right now. Please try again later.");
    } finally {
      setBusy(false);
    }
  };

  return <div className="min-h-screen bg-neutral-50 text-neutral-900"><div className="flex items-center justify-between border-b border-neutral-400 bg-neutral-200 px-4 py-1 font-mono text-[10px] text-neutral-600 sm:px-6"><span>WIREFRAME // PAGE 08: STUDENT REGISTRATION, LOGIN &amp; FORGOT PASSWORD</span><Link href="/" className="underline">← Back to Homepage</Link></div><main className="flex min-h-[calc(100vh-25px)] items-center justify-center p-4 sm:p-6"><section className="w-full max-w-xl border border-neutral-400 bg-white p-5 sm:p-8"><header className="mb-5 flex items-center gap-2 border-b border-neutral-300 pb-4"><span className="flex h-9 w-9 shrink-0 items-center justify-center border border-neutral-400 bg-neutral-200 font-mono text-xs text-neutral-600">ZS</span><div><h1 className="text-xl font-semibold">Zaheen Student Account Access</h1><p className="font-mono text-xs text-neutral-500">Switch tabs to inspect Registration, Login, and Forgot Password views</p></div></header><div className="mb-5 grid grid-cols-3 border border-neutral-400 text-[13px] font-semibold" role="tablist" aria-label="Account access"><button type="button" role="tab" aria-selected={tab === "register"} onClick={() => { setTab("register"); setError(""); setNotice(""); }} className={`px-2 py-2 ${tab === "register" ? "bg-neutral-800 text-white" : "bg-white"}`}>Register</button><button type="button" role="tab" aria-selected={tab === "login"} onClick={() => { setTab("login"); setError(""); setNotice(""); }} className={`border-l border-neutral-400 px-2 py-2 ${tab === "login" ? "bg-neutral-800 text-white" : "bg-white"}`}>Login</button><button type="button" role="tab" aria-selected={tab === "forgot"} onClick={() => { setTab("forgot"); setError(""); setNotice(""); }} className={`border-l border-neutral-400 px-2 py-2 ${tab === "forgot" ? "bg-neutral-800 text-white" : "bg-white"}`}>Forgot Password</button></div><form onSubmit={submit} className="flex flex-col gap-4"><span className="font-mono text-[10px] text-neutral-500">{tab === "register" ? "VIEW 8A // STUDENT REGISTRATION PAGE" : tab === "login" ? "VIEW 8B // LOGIN PAGE" : "VIEW 8C // FORGOT PASSWORD PAGE"}</span>{tab === "register" && <label className="block text-[13px] font-semibold">Full Name *<input required autoComplete="name" value={name} onChange={event => setName(event.target.value)} placeholder="Enter your full name" className="mt-1 block h-10 w-full border border-neutral-400 bg-neutral-50 px-4 text-sm font-normal" /></label>}<label className="block text-[13px] font-semibold">Email Address *<input required type="email" autoComplete="email" value={email} onChange={event => setEmail(event.target.value)} placeholder="student@university.edu" className="mt-1 block h-10 w-full border border-neutral-400 bg-neutral-50 px-4 text-sm font-normal" /></label>{tab === "register" && <label className="block text-[13px] font-semibold">Phone Number (Optional)<input type="tel" autoComplete="tel" value={phone} onChange={event => setPhone(event.target.value)} placeholder="Your phone number" className="mt-1 block h-10 w-full border border-neutral-400 bg-neutral-50 px-4 text-sm font-normal" /></label>}{tab === "register" && <label className="flex items-start gap-2 text-xs leading-5 text-neutral-600"><input required type="checkbox" checked={accepted} onChange={event => setAccepted(event.target.checked)} className="mt-1" />I agree to the terms and understand this account uses the website's current email-based access flow.</label>}{tab === "forgot" && <p className="text-sm text-neutral-600">Enter your registered email address. Password recovery is not connected to the current account service.</p>}{error && <p role="alert" className="text-sm text-red-700">{error}</p>}{notice && <p role="status" className="text-sm text-neutral-600">{notice}</p>}<button type="submit" disabled={busy} className="w-full bg-neutral-800 py-4 text-[13px] font-semibold text-white disabled:opacity-60">{busy ? "Please wait…" : tab === "register" ? "Create Student Account" : tab === "login" ? "Sign In to Dashboard" : "Send Reset Link"}</button></form></section></main></div>;
}
