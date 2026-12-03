import React,{useCallback,useEffect,useState} from 'react';
import type {ReactNode} from 'react';
import type {DigitalLibraryBook} from '../../api/digitalBookData';
import DigitalLibraryDialog from './DigitalLibraryDialog';
import {SchoolDriveImageAccessProvider} from './SchoolDriveImageAccessContext';
import {supabase} from '../utils/supabase';

const HAMLET_ID='EN_PH_1aO6gfMXRy2t0RT_sbelxzid3x65zLiJo';
const SCHOOL_DOMAIN='@falcon-school.com';
const PREVIOUS_DRIVE_TOKEN_KEY='efips_hamlet_previous_drive_token';
const tokenFingerprint=(token:string)=>{
 let hash=2166136261;
 for(let i=0;i<token.length;i++)hash=Math.imul(hash^token.charCodeAt(i),16777619);
 return (hash>>>0).toString(16);
};

export default function HamletSchoolDrivePhotoAccess({book,locale,onBack,onClose,children}:{
 book:DigitalLibraryBook;locale:string;onBack:()=>void;onClose:()=>void;children:ReactNode;
}){
 const [driveAccessToken,setDriveAccessToken]=useState<string|null>(null);
 const [schoolSessionEmail,setSchoolSessionEmail]=useState<string|null>(null);
 const [checking,setChecking]=useState(true);
 const [permissionFailed,setPermissionFailed]=useState(false);
 const [busy,setBusy]=useState(false);

 useEffect(()=>{
  let active=true;
  setChecking(true);
  void supabase.auth.getSession().then(({data,error})=>{
   if(!active)return;
   const session=data.session;
   const email=session?.user?.email?.trim().toLowerCase()||'';
   let profileEmail='',role='';
   try{
    const profile=JSON.parse(localStorage.getItem('current_user')||'null') as {email?:unknown}|null;
    profileEmail=typeof profile?.email==='string'?profile.email.trim().toLowerCase():'';
    role=localStorage.getItem('user_type')||'';
   }catch{/* Restricted browser storage: fail closed. */}
   const approvedProfile=profileEmail===email&&['student','teacher','admin'].includes(role);
   const validSchoolSession=!error&&!!session?.user?.email_confirmed_at&&email.endsWith(SCHOOL_DOMAIN)&&approvedProfile;
   setSchoolSessionEmail(validSchoolSession?email:null);
   setDriveAccessToken(validSchoolSession&&session?.provider_token?session.provider_token:null);
  }).catch(()=>{
   if(active){setSchoolSessionEmail(null);setDriveAccessToken(null);}
  }).finally(()=>{if(active)setChecking(false);});
  return()=>{active=false;};
 },[]);

 const handleDriveAccessError=useCallback(()=>{
  setPermissionFailed(true);
  setDriveAccessToken(null);
 },[]);

 const enableDriveReading=async()=>{
  if(!schoolSessionEmail?.endsWith(SCHOOL_DOMAIN)||busy)return;
  setBusy(true);
  try{
   // Remember only a one-way fingerprint, never the Google access token itself.
   const {data,error:sessionError}=await supabase.auth.getSession();
   if(sessionError||!data.session?.provider_token)throw new Error('GOOGLE_PROVIDER_TOKEN_MISSING');
   sessionStorage.setItem(PREVIOUS_DRIVE_TOKEN_KEY,tokenFingerprint(data.session.provider_token));
   const {error}=await supabase.auth.signInWithOAuth({
    provider:'google',
    options:{
     scopes:'https://www.googleapis.com/auth/drive.readonly',
     redirectTo:window.location.origin+'/?efips_hamlet_drive_return=1',
     queryParams:{prompt:'consent',include_granted_scopes:'true'}
    }
   });
   if(error)throw error;
  }catch{
   sessionStorage.removeItem(PREVIOUS_DRIVE_TOKEN_KEY);
   setBusy(false);
  }
 };

 if(book.id!==HAMLET_ID)return <>{children}</>;
 if(driveAccessToken&&!permissionFailed){
  return <SchoolDriveImageAccessProvider value={{driveAccessToken,onDriveAccessError:handleDriveAccessError}}>
   {children}
  </SchoolDriveImageAccessProvider>;
 }
 const isAr=locale==='ar';
 return <DigitalLibraryDialog title={book.title} variant="reader" onClose={onClose}>
  <section className="efips-reader-fallback flex flex-col items-center justify-center gap-4 text-center px-5 py-8" role="status" aria-live="polite">
   <h3 className="text-xl font-black text-emerald-800 dark:text-emerald-200">
    {isAr?'القراءة عبر Google Drive المدرسي':'School Google Drive access'}
   </h3>
   <p className="max-w-xl text-sm leading-7 font-semibold">
    {checking
     ? (isAr?'جارٍ التحقق من جلسة Google المدرسية...':'Checking your school Google session...')
     : permissionFailed
      ? (isAr?'تعذر تحميل صور هاملت برمز Google الحالي. أعد منح صلاحية القراءة.':'Hamlet images could not be loaded with the current Google token. Re-authorize Drive reading.')
      : (isAr?'تم التحقق من بريدك المدرسي. اسمح مرة واحدة لصقر بقراءة صور هاملت من Google Drive؛ لن تحتاج إلى إدخال بريدك مرة أخرى.':'Your school email is already verified. Allow EFIPS Reader to access Hamlet images in Google Drive once; you will not need to enter your email again.')}
   </p>
   {!checking&&schoolSessionEmail&&<button type="button" onClick={()=>{void enableDriveReading();}} disabled={busy}
    className="px-6 py-3 rounded-2xl bg-emerald-700 hover:bg-emerald-800 text-white font-black disabled:opacity-60">
    {busy?(isAr?'جارٍ فتح Google...':'Opening Google...'):(isAr?'السماح بقراءة صور هاملت':'Allow Hamlet image reading')}
   </button>}
   {!checking&&!schoolSessionEmail&&<p className="max-w-xl text-xs leading-6 text-rose-600 dark:text-rose-300">
    {isAr?'تعذر مطابقة جلسة Google مع حساب المدرسة الذي سجّلت به الدخول. سجّل الخروج ثم ادخل مجددًا بالبريد المدرسي.':'The active Google session does not match your verified EFIPS school account. Sign out and sign in again with your school email.'}
   </p>}
   <button type="button" onClick={onBack} className="underline text-sky-700 dark:text-sky-300 text-sm font-bold">
    {isAr?'العودة لتفاصيل الكتاب':'Back to book details'}
   </button>
  </section>
 </DigitalLibraryDialog>;
}
