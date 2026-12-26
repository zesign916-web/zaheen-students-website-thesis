import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link } from "wouter";
import { useAuth } from "@/hooks/use-auth";

const categories = ["Creative Writing — Poetry", "Creative Writing — Short Stories", "Creative Writing — Fiction", "Creative Writing — Essays", "Creative Writing — Personal Narratives", "Creative Writing — Creative Nonfiction", "Literary Criticism — Textual Analysis", "Literary Criticism — Literary Theory", "Literary Criticism — Book Review"];
const DRAFT_KEY = "zei_writing_submission_draft";
const SUBMISSIONS_KEY = "zei_student_submissions";

export default function WritingSubmissionPage() {
  const { user } = useAuth();
  const editorRef = useRef<HTMLTextAreaElement>(null);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState(categories[0]);
  const [description, setDescription] = useState("");
  const [content, setContent] = useState("");
  const [attachment, setAttachment] = useState<File | null>(null);
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const author = `${user?.name || "Student"} · Student`;

  const insertMarkup = (before: string, after = before) => {
    const editor = editorRef.current;
    if (!editor) return;
    const start = editor.selectionStart;
    const end = editor.selectionEnd;
    const selected = content.slice(start, end) || "text";
    const next = `${content.slice(0, start)}${before}${selected}${after}${content.slice(end)}`;
    setContent(next);
    requestAnimationFrame(() => {
      editor.focus();
      editor.setSelectionRange(start + before.length, start + before.length + selected.length);
    });
  };

  const saveDraft = () => {
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify({ title, category, description, content }));
      setMessage("Draft saved in this browser.");
    } catch {
      setMessage("This browser could not save the draft.");
    }
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMessage("");
    const record = { id: crypto.randomUUID(), title: title.trim(), category, description: description.trim(), content: content.trim(), author, attachmentName: attachment?.name || "", status: "Pending Teacher Review", submittedAt: new Date().toISOString() };
    try {
      const current = JSON.parse(localStorage.getItem(SUBMISSIONS_KEY) || "[]");
      localStorage.setItem(SUBMISSIONS_KEY, JSON.stringify([record, ...(Array.isArray(current) ? current : [])]));
      localStorage.removeItem(DRAFT_KEY);
      setSubmitted(true);
    } catch {
      setMessage("Could not save this submission in your browser. Please try again.");
    }
  };

  const loadDraft = () => {
    try {
      const draft = JSON.parse(localStorage.getItem(DRAFT_KEY) || "null");
      if (!draft) return;
      setTitle(typeof draft.title === "string" ? draft.title : "");
      setCategory(categories.includes(draft.category) ? draft.category : categories[0]);
      setDescription(typeof draft.description === "string" ? draft.description : "");
      setContent(typeof draft.content === "string" ? draft.content : "");
    } catch {}
  };

  useEffect(() => { loadDraft(); }, []);

  return <div className="min-h-screen bg-neutral-50 text-neutral-900"><div className="flex items-center justify-between border-b border-neutral-400 bg-neutral-200 px-4 py-1 font-mono text-[10px] text-neutral-600 sm:px-6"><span>WIREFRAME // PAGE 10: WRITING SUBMISSION FORM (STUDENT PORTAL)</span><Link href="/student-portal" className="underline">← Back to Student Dashboard</Link></div><header className="flex items-center justify-between border-b border-neutral-400 bg-white px-4 py-3 sm:px-6"><div className="flex items-center gap-2"><span className="flex h-9 w-9 items-center justify-center border border-neutral-400 bg-neutral-200 font-mono text-xs">ZS</span><strong className="text-lg">Zaheen Student — Submit Work</strong></div><span className="font-mono text-xs text-neutral-500">Draft Mode</span></header><main className="mx-auto flex w-full max-w-4xl flex-col gap-5 px-4 py-6 sm:px-6"><div className="flex items-start gap-2 border border-neutral-800 bg-white p-4"><span className="shrink-0 border border-neutral-800 px-1.5 py-0.5 font-mono text-[10px]">NOTICE</span><p className="text-sm leading-5"><strong>Editorial Review Policy:</strong> All submitted creative writing and literary criticism may undergo teacher review and revision requests before publication on Zaheen Student.</p></div><form onSubmit={submit} className="flex flex-col gap-4 border border-neutral-400 bg-white p-5 sm:p-8"><span className="font-mono text-xs text-neutral-500">01 // SUBMISSION DETAILS</span><h1 className="text-2xl font-semibold">Writing Submission Form</h1><label className="block text-[13px] font-semibold">Content Title *<input required value={title} onChange={event => setTitle(event.target.value)} placeholder="Enter the title of your poem, story, essay, or critical paper" className="mt-1 h-10 w-full border border-neutral-400 bg-neutral-50 px-4 text-sm font-normal" /></label><div className="grid gap-4 md:grid-cols-2"><label className="block text-[13px] font-semibold">Content Category *<select value={category} onChange={event => setCategory(event.target.value)} className="mt-1 h-10 w-full border border-neutral-400 bg-neutral-50 px-4 text-sm font-normal">{categories.map(item => <option key={item}>{item}</option>)}</select></label><label className="block text-[13px] font-semibold">Author Information<input readOnly value={author} className="mt-1 h-10 w-full border border-neutral-400 bg-neutral-50 px-4 text-sm font-normal" /></label></div><label className="block text-[13px] font-semibold">Short Description / Abstract *<textarea required rows={2} value={description} onChange={event => setDescription(event.target.value)} placeholder="Provide a 1–2 sentence summary or academic abstract..." className="mt-1 w-full border border-neutral-400 bg-neutral-50 px-4 py-2 text-sm font-normal" /></label><div><label htmlFor="submission-editor" className="mb-1 block text-[13px] font-semibold">Main Writing Editor *</label><div className="border border-neutral-400"><div className="flex flex-wrap gap-1 border-b border-neutral-400 bg-neutral-100 p-1.5 font-mono text-xs"><button type="button" onClick={() => insertMarkup("**")} className="border border-neutral-400 bg-white px-2 py-1">[B]</button><button type="button" onClick={() => insertMarkup("*")} className="border border-neutral-400 bg-white px-2 py-1">[I]</button><button type="button" onClick={() => insertMarkup("## ", "")} className="border border-neutral-400 bg-white px-2 py-1">[H2]</button><button type="button" onClick={() => insertMarkup("> ", "")} className="border border-neutral-400 bg-white px-2 py-1">[Quote]</button><button type="button" onClick={() => insertMarkup("[Footnote: ", "]")} className="border border-neutral-400 bg-white px-2 py-1">[Footnote]</button></div><textarea id="submission-editor" ref={editorRef} required rows={10} value={content} onChange={event => setContent(event.target.value)} placeholder="Write or paste your full manuscript here..." className="w-full border-0 bg-white p-4 text-sm focus:ring-0" /></div></div><label className="flex flex-col justify-between gap-3 border border-dashed border-neutral-400 bg-neutral-50 p-4 sm:flex-row sm:items-center"><span><strong className="block text-[13px]">File Attachment Option (Optional)</strong><span className="font-mono text-xs text-neutral-500">Attach .DOCX, .PDF, or .TXT manuscript</span>{attachment && <span className="mt-1 block text-xs">Selected: {attachment.name}</span>}</span><input type="file" accept=".doc,.docx,.pdf,.txt" onChange={event => setAttachment(event.target.files?.[0] || null)} className="max-w-full text-xs file:mr-2 file:border file:border-neutral-400 file:bg-white file:px-3 file:py-1.5 file:text-xs file:font-semibold" /></label>{message && <p role="status" className="text-sm text-neutral-600">{message}</p>}<p className="text-xs text-neutral-500">Submissions and drafts are saved in this browser; teacher review is not connected yet.</p><div className="flex flex-wrap items-center justify-between gap-3 border-t border-neutral-300 pt-4"><button type="button" onClick={saveDraft} className="border border-neutral-400 bg-white px-4 py-2 text-[13px] font-semibold">Save as Draft</button><button type="submit" className="bg-neutral-800 px-6 py-3 text-[13px] font-semibold text-white">Submit for Teacher Review</button></div></form>{submitted && <section className="flex flex-wrap items-center justify-between gap-4 border border-neutral-400 bg-neutral-100 p-5"><div><span className="font-mono text-xs text-neutral-500">02 // SUBMISSION CONFIRMATION STATE</span><h2 className="text-lg font-semibold">Submission Received — Status: [Pending Teacher Review]</h2><p className="text-sm text-neutral-600">Your work has been logged in My Submissions. You will be notified when a teacher begins reviewing it.</p></div><Link href="/student-portal" className="border border-neutral-400 bg-white px-4 py-2 text-[13px] font-semibold">View in Dashboard</Link></section>}</main></div>;
}
