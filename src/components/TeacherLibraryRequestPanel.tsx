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
  onDraftChange?: (details: string) => void;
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
  slotId, teacherId, teacherName, day, period, subject, grade, isAdmin, locale,
  booked, onRequestChange, onDraftChange
}) => {
  const isAr = locale === 'ar';
  const [details, setDetails] = useState('');
  const [request, setRequest] = useState<RequestRow | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const copy = {
    title: isAr ? 'أشياء مطلوب تجهيزها قبل الحصة (اختياري)' : 'Preparation needed before the period (optional)',
    hint: isAr
      ? 'اكتب أي نشاط أو كتب أو أدوات تحتاج إلى تجهيزها. سيُحفظ الطلب مع حجز هذه الحصة.'
      : 'List any activities, books or materials to prepare. This request is saved together with this period booking.',
    placeholder: isAr
      ? 'مثال: تجهيز نشاط بحثي ومجموعة كتب عن النظام الشمسي...'
      : 'Example: Prepare a research activity and books about the solar system...',
    noRequest: isAr ? 'لم يطلب المعلم أي تجهيز لهذه الحصة.' : 'No preparation was requested for this period.',
    pending: isAr ? 'طلب جديد' : 'New request',
    preparing: isAr ? 'قيد التجهيز' : 'Being prepared',
    ready: isAr ? 'تم التجهيز' : 'Ready',
    loadError: isAr ? 'تعذر تحميل طلب التجهيز.' : 'Could not load the preparation request.',
    saveError: isAr ? 'تعذر تحديث حالة الطلب. حاول مرة أخرى.' : 'Could not update request status. Please try again.',
    status: isAr ? 'حالة الطلب' : 'Request status',
    locked: isAr ? 'تم البدء في تجهيز الطلب؛ لا يمكن تعديله الآن.' : 'Preparation has started; this request can no longer be edited.',
  };

  useEffect(() => {
    let active = true;
    setError('');
    setRequest(null);

    if (!booked) {
      setLoading(false);
      return () => { active = false; };
    }

    const load = async () => {
      setLoading(true);
      const { data, error: queryError } = await supabase
        .from('library_slot_requests')
        .select('*')
        .eq('slot_id', slotId)
        .maybeSingle();

      if (!active) return;
      if (queryError) {
        setError(copy.loadError);
      } else {
        const row = (data || null) as RequestRow | null;
        setRequest(row);
        // Keep a just-entered draft when a newly booked period has no saved request yet.
        if (row) {
          setDetails(row.request_details);
          onDraftChange?.(row.request_details);
          onRequestChange?.(row);
        }
      }
      setLoading(false);
    };

    void load();
    return () => { active = false; };
  }, [slotId, booked]);

  const changeStatus = async (status: RequestRow['status']) => {
    setSaving(true);
    setError('');
    const { data, error: updateError } = await supabase
      .from('library_slot_requests')
      .update({ status, updated_at: new Date().toISOString() })
      .eq('slot_id', slotId)
      .select('*')
      .single();

    if (updateError) {
      setError(copy.saveError);
    } else {
      const updated = data as RequestRow;
      setRequest(updated);
      onRequestChange?.(updated);
    }
    setSaving(false);
  };

  const statusText = (status: RequestRow['status']) =>
    status === 'ready' ? copy.ready : status === 'preparing' ? copy.preparing : copy.pending;

  return (
    <section className="rounded-2xl border border-amber-200 dark:border-amber-800/70 bg-amber-50/80 dark:bg-amber-950/20 p-4 space-y-3">
      <div>
        <h4 className="font-black text-sm text-amber-900 dark:text-amber-200">{copy.title}</h4>
        <p className="mt-1 text-xs leading-6 text-slate-600 dark:text-slate-300">{copy.hint}</p>
      </div>

      {loading && <p className="text-xs text-slate-500">{isAr ? 'جارٍ تحميل الطلب السابق...' : 'Loading previous request...'}</p>}

      {(!isAdmin || !request) && (
        <>
          <textarea
            value={details}
            onChange={(event) => {
              const value = event.target.value;
              setDetails(value);
              onDraftChange?.(value);
            }}
            maxLength={2000}
            rows={3}
            disabled={loading || Boolean(request && request.status !== 'pending')}
            placeholder={copy.placeholder}
            aria-label={copy.title}
            className="w-full rounded-xl border border-amber-200 dark:border-amber-800 bg-white dark:bg-slate-900 p-3 text-sm text-slate-800 dark:text-slate-100 outline-none focus:ring-2 focus:ring-amber-400 disabled:opacity-70"
          />
          {request && request.status !== 'pending' && (
            <p className="text-xs font-bold text-amber-800 dark:text-amber-200">{copy.locked}</p>
          )}
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            {isAr ? 'لا حاجة لكتابة شيء إذا لم تكن تحتاج إلى تجهيز.' : 'Leave this blank when no preparation is needed.'}
          </p>
        </>
      )}

      {isAdmin && (
        <>
          {request ? (
            <div className="rounded-xl bg-white/80 dark:bg-slate-900/70 p-3 space-y-2">
              <p className="text-xs font-bold text-slate-500 dark:text-slate-400">{isAr ? 'تفاصيل طلب المعلم' : 'Teacher request details'}</p>
              <p className="text-sm leading-7 whitespace-pre-wrap text-slate-800 dark:text-slate-100">{request.request_details}</p>
              <p className="text-xs font-black text-amber-800 dark:text-amber-200">{copy.status}: {statusText(request.status)}</p>
            </div>
          ) : !loading ? (
            <p className="text-xs text-slate-500 dark:text-slate-400">{copy.noRequest}</p>
          ) : null}
          {request && (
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
    </section>
  );
};

export default TeacherLibraryRequestPanel;
