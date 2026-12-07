import React, { useEffect, useState } from 'react';
import { supabase } from '../utils/supabase';

type Props = {
  slotId: string;
  teacherId: string;
  teacherName: string;
  day: string;
  period: number;
  subject: string;
  grade: string;
  isAdmin: boolean;
  locale: 'ar' | 'en';
  booked: boolean;
  onRequestChange?: (request: RequestRow) => void;
};

type RequestRow = {
  slot_id: string;
  teacher_id: string;
  teacher_name: string;
  day: string;
  period: number;
  subject: string;
  grade: string;
  request_details: string;
  status: 'pending' | 'preparing' | 'ready';
};

const TeacherLibraryRequestPanel: React.FC<Props> = ({
  slotId, teacherId, teacherName, day, period, subject, grade, isAdmin, locale, booked, onRequestChange
}) => {
  const isAr = locale === 'ar';
  const [details, setDetails] = useState('');
  const [request, setRequest] = useState<RequestRow | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const copy = {
    title: isAr ? 'طلب تجهيز من أمين المكتبة' : 'Librarian preparation request',
    hint: isAr ? 'هل تحتاج إلى نشاط أو تجهيز لهذه الحصة؟ اكتب المطلوب وسيصل إلى أمين المكتبة.' : 'Need an activity or preparation for this period? Describe it for the librarian.',
    placeholder: isAr ? 'مثال: تجهيز نشاط بحثي ومجموعة كتب عن النظام الشمسي...' : 'Example: Prepare a research activity and a set of books about the solar system...',
    send: isAr ? 'إرسال الطلب' : 'Send request',
    update: isAr ? 'تحديث الطلب' : 'Update request',
    noBooking: isAr ? 'احفظ حجز الحصة أولاً، ثم افتح الحصة مرة أخرى لإرسال طلب التجهيز.' : 'Save the period booking first, then reopen it to send a preparation request.',
    none: isAr ? 'لا يوجد طلب تجهيز لهذه الحصة حتى الآن.' : 'There is no preparation request for this period yet.',
    pending: isAr ? 'طلب جديد' : 'New request',
    preparing: isAr ? 'قيد التجهيز' : 'Being prepared',
    ready: isAr ? 'تم التجهيز' : 'Ready',
    saved: isAr ? 'تم إرسال طلب التجهيز بنجاح.' : 'Preparation request sent successfully.',
    updated: isAr ? 'تم تحديث حالة الطلب.' : 'Request status updated.',
    loadError: isAr ? 'تعذر تحميل الطلب.' : 'Could not load the request.',
    saveError: isAr ? 'تعذر حفظ الطلب. حاول مرة أخرى.' : 'Could not save the request. Please try again.',
    required: isAr ? 'اكتب تفاصيل الطلب أولاً.' : 'Please describe the request first.',
    status: isAr ? 'حالة الطلب' : 'Request status',
  };

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      setError('');
      const { data, error: queryError } = await supabase
        .from('library_slot_requests')
        .select('*')
        .eq('slot_id', slotId)
        .maybeSingle();
      if (!active) return;
      if (queryError) setError(copy.loadError);
      else {
        const row = (data || null) as RequestRow | null;
        setRequest(row);
        setDetails(row?.request_details || '');
      }
      setLoading(false);
    };
    if (booked) load();
    else { setRequest(null); setDetails(''); setLoading(false); }
    return () => { active = false; };
  }, [slotId, booked]);

  const saveRequest = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!details.trim()) { setError(copy.required); return; }
    setSaving(true); setError(''); setNotice('');
    const payload = {
      slot_id: slotId,
      teacher_id: teacherId,
      teacher_name: teacherName,
      day,
      period,
      subject,
      grade,
      request_details: details.trim(),
      status: 'pending',
      updated_at: new Date().toISOString(),
    };
    const { data, error: saveError } = await supabase
      .from('library_slot_requests')
      .upsert(payload, { onConflict: 'slot_id' })
      .select('*')
      .single();
    if (saveError) setError(copy.saveError);
    else { const saved = data as RequestRow; setRequest(saved); onRequestChange?.(saved); setNotice(copy.saved); }
    setSaving(false);
  };

  const changeStatus = async (status: RequestRow['status']) => {
    setSaving(true); setError(''); setNotice('');
    const { data, error: updateError } = await supabase
      .from('library_slot_requests')
      .update({ status, updated_at: new Date().toISOString() })
      .eq('slot_id', slotId)
      .select('*')
      .single();
    if (updateError) setError(copy.saveError);
    else { const updated = data as RequestRow; setRequest(updated); onRequestChange?.(updated); setNotice(copy.updated); }
    setSaving(false);
  };

  const statusText = (status: RequestRow['status']) =>
    status === 'ready' ? copy.ready : status === 'preparing' ? copy.preparing : copy.pending;

  return (
    <section className="mt-4 rounded-2xl border border-amber-200 dark:border-amber-800/70 bg-amber-50/80 dark:bg-amber-950/20 p-4 space-y-3">
      <div>
        <h4 className="font-black text-sm text-amber-900 dark:text-amber-200">{copy.title}</h4>
        <p className="mt-1 text-xs leading-6 text-slate-600 dark:text-slate-300">{copy.hint}</p>
      </div>
      {!booked ? (
        <p className="text-xs font-bold text-slate-600 dark:text-slate-300">{copy.noBooking}</p>
      ) : loading ? (
        <p className="text-xs text-slate-500">{isAr ? 'جارٍ تحميل الطلب...' : 'Loading request...'}</p>
      ) : (
        <>
          {request ? (
            <div className="rounded-xl bg-white/80 dark:bg-slate-900/70 p-3 space-y-2">
              <p className="text-xs font-bold text-slate-500 dark:text-slate-400">{isAr ? 'تفاصيل الطلب' : 'Request details'}</p>
              <p className="text-sm leading-7 whitespace-pre-wrap text-slate-800 dark:text-slate-100">{request.request_details}</p>
              <p className="text-xs font-black text-amber-800 dark:text-amber-200">{copy.status}: {statusText(request.status)}</p>
            </div>
          ) : (
            <p className="text-xs text-slate-500 dark:text-slate-400">{copy.none}</p>
          )}
          {!isAdmin && (!request || request.status === 'pending') && (
            <form onSubmit={saveRequest} className="space-y-2">
              <textarea
                value={details}
                onChange={(event) => setDetails(event.target.value)}
                maxLength={2000}
                rows={3}
                placeholder={copy.placeholder}
                className="w-full rounded-xl border border-amber-200 dark:border-amber-800 bg-white dark:bg-slate-900 p-3 text-sm text-slate-800 dark:text-slate-100 outline-none focus:ring-2 focus:ring-amber-400"
              />
              <button type="submit" disabled={saving} className="min-h-10 rounded-xl bg-amber-600 hover:bg-amber-700 disabled:opacity-60 px-4 py-2 text-xs font-black text-white">
                {saving ? (isAr ? 'جارٍ الحفظ...' : 'Saving...') : request ? copy.update : copy.send}
              </button>
            </form>
          )}
          {isAdmin && request && (
            <div className="flex flex-wrap gap-2">
              {(['pending', 'preparing', 'ready'] as const).map((status) => (
                <button key={status} type="button" disabled={saving || request.status === status} onClick={() => changeStatus(status)}
                  className={`min-h-9 rounded-lg px-3 py-2 text-xs font-black disabled:opacity-50 ${request.status === status ? 'bg-emerald-700 text-white' : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700'}`}>
                  {statusText(status)}
                </button>
              ))}
            </div>
          )}
        </>
      )}
      {error && <p role="alert" className="text-xs font-bold text-rose-600">{error}</p>}
      {notice && <p role="status" className="text-xs font-bold text-emerald-700 dark:text-emerald-300">{notice}</p>}
    </section>
  );
};

export default TeacherLibraryRequestPanel;
