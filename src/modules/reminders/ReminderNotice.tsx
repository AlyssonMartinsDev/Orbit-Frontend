import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { getSession, isCurrentSession } from '../../shared/services/session';
import { Reminders, remindersChanged, priorityLabels, type Reminder } from './service';
import { ReminderAction } from './RemindersPage';
const keyOf=(r:Reminder)=>`${r.id}:${r.version}:${r.due_at}`;
const duration=(r:Reminder)=>r.priority==='critical'?null:r.priority==='attention'?30000:15000;
export function ReminderNotice() {
  const [canceling,setCanceling]=useState<Reminder|null>(null);
  const [rows,setRows]=useState<Reminder[]>([]);
  const [index,setIndex]=useState(0);
  const [paused,setPaused]=useState(false);
  const [times,setTimes]=useState(new Map<string,number>());
  const dismissed=useRef(new Set<string>());
  const remaining=useRef(new Map<string,number>());
  const current=rows[Math.min(index,Math.max(0,rows.length-1))];
  const dismiss=(row:Reminder)=>{dismissed.current.add(keyOf(row));setRows(old=>old.filter(r=>keyOf(r)!==keyOf(row)));};
  useEffect(()=>{
    const session=getSession().id; let controller:AbortController|null=null; let disposed=false;
    const refresh=()=>{
      if(document.visibilityState==='hidden'||disposed||!isCurrentSession(session)) return;
      controller?.abort(); const request=new AbortController(); controller=request;
      void Reminders.due(request.signal).then((items)=>{
        if(disposed||request.signal.aborted||!isCurrentSession(session))return;
        setRows(items.filter(r=>!dismissed.current.has(keyOf(r))));
      },()=>{/* Keep existing cards; retry on focus or the next interval. */});
    };
    refresh();const timer=window.setInterval(refresh,60000);
    window.addEventListener('focus',refresh);document.addEventListener('visibilitychange',refresh);window.addEventListener('orbit-reminders-changed',refresh);
    return()=>{disposed=true;controller?.abort();clearInterval(timer);window.removeEventListener('focus',refresh);document.removeEventListener('visibilitychange',refresh);window.removeEventListener('orbit-reminders-changed',refresh);};
  },[]);
  useEffect(()=>{
    if(!current||duration(current)===null)return;
    const key=keyOf(current);let previous=performance.now();
    const timer=window.setInterval(()=>{
      const now=performance.now();const elapsed=now-previous;previous=now;
      if(canceling||paused||document.visibilityState==='hidden'||document.querySelector('dialog[open]'))return;
      const left=Math.max(0,(remaining.current.get(key)??duration(current)!)-elapsed);
      remaining.current.set(key,left);setTimes(new Map(remaining.current));
      if(left===0){dismissed.current.add(key);setRows(old=>old.filter(r=>keyOf(r)!==key));}
    },100);
    return()=>clearInterval(timer);
  },[current,paused,canceling]);
  const move=(direction:number)=>setIndex((Math.min(index,rows.length-1)+direction+rows.length)%rows.length);
  const total=current?duration(current):null;
  const percent=current&&total?100*(times.get(keyOf(current))??total)/total:100;
  const colors=current?.priority==='critical'?'border-red-500 bg-red-950 text-red-50':current?.priority==='attention'?'border-yellow-400 bg-yellow-950 text-yellow-50':'border-blue-400 bg-blue-950 text-blue-50';
  return <>
    {current&&<aside aria-label="Avisos de lembretes" tabIndex={0} className={`fixed right-4 top-4 z-50 w-[calc(100%-2rem)] max-w-sm overflow-hidden rounded-xl border shadow-2xl ${colors}`}
      onMouseEnter={()=>setPaused(true)} onMouseLeave={()=>setPaused(false)} onFocus={()=>setPaused(true)} onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))setPaused(false);}}
      onKeyDown={e=>{if(rows.length>1&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){e.preventDefault();move(e.key==='ArrowLeft'?-1:1);}}}>
      <div className="p-4">
        <div className="flex items-center justify-between gap-3"><span className="text-sm font-semibold">{priorityLabels[current.priority]??priorityLabels.simple}</span><button type="button" aria-label="Fechar aviso" onClick={()=>dismiss(current)} className="rounded p-2 hover:bg-white/10 disabled:opacity-30"><X size={20}/></button></div>
        <div aria-live="polite" aria-atomic="true"><h2 className="text-lg font-semibold">{current.title}</h2>{current.contact_name&&<p className="mt-1 text-sm">{current.contact_name}</p>}{current.description&&<p className="mt-2 max-h-32 overflow-auto whitespace-pre-wrap break-words text-sm">{current.description}</p>}</div>
        <Link to="/reminders?bucket=due" className="mt-3 inline-block underline">Ver lembretes</Link>
        <button type="button" className="ml-4 mt-3 rounded border border-current px-3 py-2 text-sm hover:bg-white/10" onClick={()=>setCanceling(current)}>Cancelar lembrete</button>
        <p className="mt-2 text-xs opacity-80">Fechar o aviso mantém o lembrete pendente.</p>
        {<div className="mt-3 flex items-center justify-center gap-4"><button type="button" disabled={rows.length<2} aria-label="Lembrete anterior" onClick={()=>move(-1)} className="rounded p-2 hover:bg-white/10 disabled:opacity-30"><ChevronLeft/></button><span aria-label="Posição do lembrete">{Math.min(index,rows.length-1)+1} de {rows.length}</span><button type="button" disabled={rows.length<2} aria-label="Próximo lembrete" onClick={()=>move(1)} className="rounded p-2 hover:bg-white/10 disabled:opacity-30"><ChevronRight/></button></div>}
      </div>
      {total!==null&&<div role="progressbar" aria-label="Tempo restante do aviso" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(percent)} className="h-1 bg-black/20"><div className="h-full origin-left bg-current" style={{transform:`scaleX(${percent/100})`}}/></div>}
    </aside>}
    {canceling&&<ReminderAction row={canceling} kind="cancel" onClose={()=>setCanceling(null)} onSaved={()=>{dismiss(canceling);setCanceling(null);remindersChanged();}}/>}
  </>;
}

