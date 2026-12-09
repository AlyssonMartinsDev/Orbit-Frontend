import { api } from '../../shared/services/api';
import { requireResponseData, type ApiResponse } from '../../shared/types/api.types';
export type Priority = 'simple'|'attention'|'critical';
export const priorityLabels = {simple:'Simples',attention:'Atenção',critical:'Extrema importância'};
export interface Reminder {
  priority: Priority;
  id: number; title: string; description: string; contact_name: string; contact_phone: string; contact_other: string;
  client_id: number | null; assigned_to_id: number; due_at: string; status: 'pending' | 'completed' | 'canceled';
  version: number; overdue: boolean; completed_at: string | null;
}
export type ReminderFields = Pick<Reminder, 'priority'|'title'|'description'|'contact_name'|'contact_phone'|'contact_other'|'client_id'|'assigned_to_id'|'due_at'>;
export interface Metadata { user_id: number; can_manage_team: boolean; team: {id:number;name:string}[] }
export type Bucket = 'pending'|'due'|'completed'|'canceled';
export interface ReminderList { items: Reminder[]; total:number; page:number; total_pages:number }
export const Reminders = {
  async list(params: {bucket:Bucket;scope:string;search:string;page:number}, signal:AbortSignal) {
    return requireResponseData((await api.get<ApiResponse<ReminderList>>('/reminders',{params,signal})).data);
  },
  async due(signal:AbortSignal) {
    const params={bucket:'due' as const,scope:'mine',search:'',page:1};
    const first=await Reminders.list(params,signal);
    const items=[...first.items];
    for(let page=2;page<=first.total_pages;page++) {
      if(signal.aborted) throw new DOMException('Aborted','AbortError');
      items.push(...(await Reminders.list({...params,page},signal)).items);
    }
    return [...new Map(items.map(item=>[item.id,item])).values()];
  },
  async metadata(signal:AbortSignal) { return requireResponseData((await api.get<ApiResponse<Metadata>>('/reminders/metadata',{signal})).data); },
  async summary(signal:AbortSignal) { return requireResponseData((await api.get<ApiResponse<{due_count:number}>>('/reminders/summary',{signal})).data); },
  async save(fields:ReminderFields, requestId:string, row:Reminder|null, signal:AbortSignal) {
    const response = row ? await api.put<ApiResponse<Reminder>>(`/reminders/${row.id}`,{...fields,version:row.version},{signal})
      : await api.post<ApiResponse<Reminder>>('/reminders',{...fields,request_id:requestId},{signal});
    return requireResponseData(response.data);
  },
  async action(row:Reminder, action:'complete'|'cancel'|'snooze', signal:AbortSignal, due_at?:string) {
    return requireResponseData((await api.post<ApiResponse<Reminder>>(`/reminders/${row.id}/${action}`,{version:row.version,...(due_at?{due_at}:{})},{signal})).data);
  },
};
export function remindersChanged() { window.dispatchEvent(new Event('orbit-reminders-changed')); }
export function localInput(iso:string) {
  const date=new Date(iso);
  const pad=(n:number)=>String(n).padStart(2,'0');
  return `${date.getFullYear()}-${pad(date.getMonth()+1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}
