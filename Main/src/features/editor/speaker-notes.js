"use client";
import {pageSnapshots} from '@/lib/editor/pages';
import './presentation.css';
export default function SpeakerNotes({doc,onChange,onPresent}) {
  const pages=pageSnapshots(doc),page=pages.find(p=>p.id===doc.activePageId)||pages[0];
  return <section className="speaker-notes"><p className="editor-small">Notes for <strong>{page.name}</strong>. Saved with your project; artwork exports contain only the design.</p><label className="editor-field">Speaker notes<textarea maxLength={5000} value={page.notes||''} placeholder="What would you like to say on this page?" onChange={e=>onChange(page.id,e.target.value)}/></label><p className="editor-small">{(page.notes||'').length.toLocaleString()} / 5,000 characters</p><button className="button panel-wide" onClick={onPresent}>Present your pages</button><p className="editor-small">Use the arrow keys to navigate. Speaker notes start hidden. Slides show static artwork; video and animation playback are not included.</p></section>;
}
