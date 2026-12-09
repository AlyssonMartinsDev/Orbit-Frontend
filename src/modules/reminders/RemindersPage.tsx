import { useCallback, useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAsyncResource } from '../../shared/hooks/useAsyncResource';
import { useDebouncedValue } from '../../shared/hooks/useDebouncedValue';
import { inputClass, primaryButtonClass, secondaryButtonClass } from '../../shared/components/form/FormSection';
import { RequestError } from '../../shared/components/feedback/RequestError';
import { Modal } from '../../shared/components/modal';
import { ClientSelect } from '../clients/components/ClientSelect';
import { getWhatsAppUrl } from '../../shared/utils/phone';
import { getSession, isCurrentSession } from '../../shared/services/session';
import { Reminders, remindersChanged, localInput, priorityLabels } from './service';
import type { Reminder, ReminderFields, Metadata, Bucket, Priority } from './service';

const labels:Record<Bucket,string>={pending:'Pendentes',due:'Vencidos',completed:'Concluídos',canceled:'Cancelados'};
const when=(value:string)=>new Date(value).toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'});

export function RemindersPage(){
  const [params]=useSearchParams();
  const [bucket,setBucket]=useState<Bucket>('pending');
  const effectiveBucket=params.get('bucket')==='due'&&bucket==='pending'?'due':bucket;
  const [,setParams]=useSearchParams();
  const [selectedScope,setScope]=useState<string|null>(null); const [search,setSearch]=useState(''); const query=useDebouncedValue(search);
  const [page,setPage]=useState(1); const [editing,setEditing]=useState<Reminder|null|undefined>(undefined);
  const [action,setAction]=useState<{row:Reminder;kind:'complete'|'cancel'|'snooze'}|null>(null);
  const metadata=useAsyncResource('reminder-metadata',Reminders.metadata);
  const scope=selectedScope??(metadata.data?.can_manage_team?'all':'mine');
  const load=useCallback((signal:AbortSignal)=>Reminders.list({bucket:effectiveBucket,scope,search:query,page},signal),[effectiveBucket,scope,query,page]);
  const list=useAsyncResource(`reminders:${effectiveBucket}:${scope}:${query}:${page}`,load);
  const refresh=list.refresh;
  useEffect(()=>{const handler=()=>{if(document.visibilityState!=='hidden')refresh();};const timer=setInterval(handler,60_000);window.addEventListener('focus',handler);window.addEventListener('orbit-reminders-changed',handler);return()=>{clearInterval(timer);window.removeEventListener('focus',handler);window.removeEventListener('orbit-reminders-changed',handler);};},[refresh]);
  const changed=()=>{refresh();remindersChanged();};
  return <section className="min-w-0 space-y-5">
    <header className="flex flex-wrap items-center justify-between gap-3"><div><h1 className="text-2xl font-semibold">Lembretes</h1><p className="mt-1 text-sm text-slate-400">Acompanhe contatos e oportunidades, mesmo sem ordem de serviço.</p></div><button className={primaryButtonClass} disabled={!metadata.data} onClick={()=>setEditing(null)}>Novo lembrete</button></header>
    {metadata.error&&<RequestError message={metadata.error} onRetry={metadata.refresh}/>}
    <div className="grid gap-3 sm:grid-cols-3">
      <label>Situação<select aria-label="Situação" className={inputClass} value={effectiveBucket} onChange={e=>{setBucket(e.target.value as Bucket);setParams({});setPage(1);}}>{Object.entries(labels).map(([key,label])=><option key={key} value={key}>{label}</option>)}</select></label>
      <label>Visibilidade<select aria-label="Visibilidade" className={inputClass} value={scope} onChange={e=>{setScope(e.target.value);setPage(1);}}><option value="mine">Meus lembretes</option>{metadata.data?.can_manage_team&&<option value="all">Toda a equipe</option>}</select></label>
      <label>Buscar título ou contato<input className={inputClass} type="search" maxLength={100} value={search} onChange={e=>{setSearch(e.target.value);setPage(1);}}/></label>
    </div>
    <button className={secondaryButtonClass} onClick={changed}>Atualizar lista</button>
    {list.isLoading&&<p role="status">Carregando lembretes…</p>}
    {list.error&&<RequestError message={list.error} onRetry={refresh}/>}
    {!list.isLoading&&!list.error&&list.data?.items.length===0&&<p className="rounded-xl border border-slate-700 p-6 text-slate-300">Nenhum lembrete nesta seleção.</p>}
    <div className="grid min-w-0 gap-4 md:grid-cols-2">{!list.error&&list.data?.items.map(row=>{
      const whatsapp=getWhatsAppUrl(row.contact_phone);
      return <article key={row.id} className={`min-w-0 rounded-2xl border bg-[#051020] p-5 ${row.overdue?'border-amber-500/60':'border-[#16345c]'}`}>
        <div className="flex flex-wrap justify-between gap-2"><h2 className="break-words text-lg font-semibold">{row.title}</h2><span className={row.overdue?'text-amber-200':'text-slate-400'}>{row.overdue?'Vencido':({pending:'Pendente',completed:'Concluído',canceled:'Cancelado'}[row.status])}</span></div>
        <p className={`mt-2 text-sm font-medium ${row.priority==='critical'?'text-red-300':row.priority==='attention'?'text-amber-200':'text-blue-300'}`}>{priorityLabels[row.priority]??priorityLabels.simple}</p>
        <p className="mt-2 text-blue-200">{when(row.due_at)}</p>
        <p className="text-sm text-slate-400">Responsável: {metadata.data?.team.find(p=>p.id===row.assigned_to_id)?.name??'Usuário indisponível'}</p>
        {row.description&&<p className="mt-3 whitespace-pre-wrap break-words text-slate-300">{row.description}</p>}
        <p className="mt-3 break-words">{row.contact_name}</p><p className="break-all text-sm text-slate-300">{[row.contact_phone,row.contact_other].filter(Boolean).join(' · ')}</p>
        {row.completed_at&&<p className="mt-2 text-sm text-emerald-200">Concluído em {when(row.completed_at)}</p>}
        <div className="mt-4 flex flex-wrap gap-2">{whatsapp&&<a href={whatsapp} target="_blank" rel="noopener noreferrer" className={secondaryButtonClass}>Abrir WhatsApp</a>}
          {row.status==='pending'&&<><button className={secondaryButtonClass} onClick={()=>setEditing(row)}>Editar</button><button className={secondaryButtonClass} onClick={()=>setAction({row,kind:'snooze'})}>Adiar</button><button className={primaryButtonClass} onClick={()=>setAction({row,kind:'complete'})}>Concluir</button><button className={secondaryButtonClass} onClick={()=>setAction({row,kind:'cancel'})}>Cancelar lembrete</button></>}
        </div>
      </article>;
    })}</div>
    {list.data&&<nav aria-label="Paginação dos lembretes" className="flex flex-wrap items-center gap-3"><button className={secondaryButtonClass} disabled={list.isLoading||page<=1} onClick={()=>setPage(p=>p-1)}>Anterior</button><span>Página {page} de {list.data.total_pages} · {list.data.total} lembrete(s)</span><button className={secondaryButtonClass} disabled={list.isLoading||page>=list.data.total_pages} onClick={()=>setPage(p=>p+1)}>Próxima</button></nav>}
    {editing!==undefined&&metadata.data&&<ReminderForm key={editing?.id??'new'} row={editing} metadata={metadata.data} onClose={()=>setEditing(undefined)} onSaved={()=>{setEditing(undefined);changed();}}/>}
    {action&&<ReminderAction row={action.row} kind={action.kind} onClose={()=>setAction(null)} onSaved={()=>{setAction(null);changed();}}/>}
  </section>;
}

function useMutation(){
  const [busy,setBusy]=useState(false);const [error,setError]=useState<string|null>(null);
  const pending=useRef<AbortController|null>(null);
  useEffect(()=>()=>pending.current?.abort(),[]);
  async function run(work:(signal:AbortSignal)=>Promise<unknown>,done:()=>void){
    if(pending.current)return;
    const session=getSession().id;const controller=new AbortController();pending.current=controller;setBusy(true);setError(null);
    try{await work(controller.signal);if(!controller.signal.aborted&&isCurrentSession(session))done();}
    catch(cause){if(!controller.signal.aborted&&isCurrentSession(session))setError(cause instanceof Error?cause.message:'Não foi possível salvar. Tente novamente.');}
    finally{pending.current=null;if(!controller.signal.aborted&&isCurrentSession(session))setBusy(false);}
  }
  return {busy,error,run};
}

function ReminderForm({row,metadata,onClose,onSaved}:{row:Reminder|null;metadata:Metadata;onClose:()=>void;onSaved:()=>void}){
  const [fields,setFields]=useState<ReminderFields>(()=>row??{priority:'simple',title:'',description:'',contact_name:'',contact_phone:'',contact_other:'',client_id:null,assigned_to_id:metadata.user_id,due_at:new Date(Date.now()+86400000).toISOString()});
  const [linked,setLinked]=useState(Boolean(row?.client_id));const [date,setDate]=useState(localInput(fields.due_at));
  const request=useRef({id:crypto.randomUUID(),payload:''});const mutation=useMutation();
  const set=(key:keyof ReminderFields,value:string|number|null)=>setFields(old=>({...old,[key]:value}));
  function submit(event:FormEvent){event.preventDefault();
    const payload:ReminderFields={priority:fields.priority,title:fields.title,description:fields.description,contact_name:fields.contact_name,contact_phone:fields.contact_phone,contact_other:fields.contact_other,assigned_to_id:fields.assigned_to_id,client_id:linked?fields.client_id:null,due_at:new Date(date).toISOString()};
    const serialized=JSON.stringify(payload);if(request.current.payload&&request.current.payload!==serialized)request.current.id=crypto.randomUUID();request.current.payload=serialized;
    void mutation.run(signal=>Reminders.save(payload,request.current.id,row,signal),onSaved);
  }
  return <Modal open title={row?'Editar lembrete':'Novo lembrete'} subtitle="Horário do dispositivo. Ler o aviso não conclui o lembrete." onClose={()=>{if(!mutation.busy)onClose();}}>
    <form onSubmit={submit}><fieldset disabled={mutation.busy} className="grid min-w-0 gap-4">
      <label>Título *<input autoFocus required maxLength={160} className={inputClass} value={fields.title} onChange={e=>set('title',e.target.value)}/></label>
      <label>Nível do lembrete<select aria-label="Nível do lembrete" className={inputClass} value={fields.priority} onChange={e=>set('priority',e.target.value as Priority)}>{Object.entries(priorityLabels).map(([value,label])=><option key={value} value={value}>{label}</option>)}</select></label>
      <label>Descrição<textarea aria-label="Descrição" maxLength={4000} rows={3} className={inputClass} value={fields.description} onChange={e=>set('description',e.target.value)}/></label>
      <label>Data e horário *<input type="datetime-local" required className={inputClass} value={date} onChange={e=>setDate(e.target.value)}/></label>
      <label>Responsável *<select aria-label="Responsável *" required className={inputClass} value={fields.assigned_to_id} onChange={e=>set('assigned_to_id',Number(e.target.value))}>{!metadata.team.some(p=>p.id===fields.assigned_to_id)&&<option value={fields.assigned_to_id}>Responsável indisponível — selecione outro</option>}{metadata.team.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
      <label className="flex items-center gap-3"><input type="checkbox" checked={linked} onChange={e=>setLinked(e.target.checked)} className="size-5"/>Vincular cliente cadastrado</label>
      {linked&&<ClientSelect value={fields.client_id??0} onChange={id=>setFields(old=>({...old,client_id:id,contact_name:'',contact_phone:''}))}/>}
      <label>Nome do contato<input maxLength={255} className={inputClass} value={fields.contact_name} onChange={e=>set('contact_name',e.target.value)}/></label>
      <label>Telefone / WhatsApp<input type="tel" maxLength={40} className={inputClass} value={fields.contact_phone} onChange={e=>set('contact_phone',e.target.value)}/></label>
      <label>Outro meio de contato<input maxLength={255} placeholder="E-mail, ramal ou preferência de contato" className={inputClass} value={fields.contact_other} onChange={e=>set('contact_other',e.target.value)}/></label>
      {linked&&<p className="text-sm text-slate-400">Nome e telefone vazios serão preenchidos pelo cadastro do cliente.</p>}
      <button type="submit" className={primaryButtonClass}>{mutation.busy?'Salvando…':'Salvar lembrete'}</button>
    </fieldset>{mutation.error&&<p role="alert" className="mt-3 text-red-300">{mutation.error} Se houve conflito, feche e atualize a lista.</p>}</form>
  </Modal>;
}

export function ReminderAction({row,kind,onClose,onSaved}:{row:Reminder;kind:'complete'|'cancel'|'snooze';onClose:()=>void;onSaved:()=>void}){
  const mutation=useMutation();const [date,setDate]=useState(()=>localInput(new Date(Date.now()+86400000).toISOString()));
  const title=kind==='snooze'?'Adiar lembrete':kind==='complete'?'Concluir lembrete':'Cancelar lembrete';
  return <Modal open title={title} subtitle={row.title} onClose={()=>{if(!mutation.busy)onClose();}}><form onSubmit={e=>{e.preventDefault();void mutation.run(signal=>Reminders.action(row,kind,signal,kind==='snooze'?new Date(date).toISOString():undefined),onSaved);}}><fieldset disabled={mutation.busy} className="space-y-4">
    {kind==='snooze'?<label>Novo horário *<input className={inputClass} type="datetime-local" required value={date} onChange={e=>setDate(e.target.value)}/></label>:<p>{kind==='complete'?'Confirmar que este contato foi atendido?':'O lembrete será encerrado e deixará de avisar. O registro será mantido.'}</p>}
    <button className={primaryButtonClass} type="submit">{mutation.busy?'Salvando…':'Confirmar'}</button>
  </fieldset>{mutation.error&&<p role="alert" className="mt-3 text-red-300">{mutation.error} Feche e atualize a lista se necessário.</p>}</form></Modal>;
}
