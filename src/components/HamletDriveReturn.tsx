import React,{useEffect,useState} from 'react';
import {supabase} from '../utils/supabase';

const HAMLET_ID='EN_PH_1aO6gfMXRy2t0RT_sbelxzid3x65zLiJo';
const isSchoolRole=(value:string)=>['student','teacher','admin'].includes(value);

export default function HamletDriveReturn(){
 const [message,setMessage]=useState('جارٍ استعادة جلسة Google المدرسية وإعادة فتح هاملت...');
 useEffect(()=>{
  let active=true;
  const finish=async()=>{
   try{
    let session=null;
    for(const pause of [0,350,850,1400]){
     if(pause)await new Promise(resolve=>setTimeout(resolve,pause));
     if(!active)return;
     const {data,error}=await supabase.auth.getSession();
     if(!error&&data.session?.access_token){session=data.session;break;}
    }
    const email=session?.user?.email?.trim().toLowerCase()||'';
    let profileEmail='',role='';
    try{
     const profile=JSON.parse(localStorage.getItem('current_user')||'null') as {email?:unknown}|null;
     profileEmail=typeof profile?.email==='string'?profile.email.trim().toLowerCase():'';
     role=localStorage.getItem('user_type')||'';
    }catch{/* Restricted browser storage: fail closed below. */}
    if(!session||!email.endsWith('@falcon-school.com')||profileEmail!==email||!isSchoolRole(role)){
     if(active)window.location.replace(window.location.origin+'/#/');
     return;
    }
    if(active)window.location.replace(window.location.origin+'/#/digital-library/english?open='+encodeURIComponent(HAMLET_ID));
   }catch{
    if(active){
     setMessage('تعذر استعادة جلسة Google. ارجع للمكتبة الإنجليزية وافتح هاملت مرة أخرى.');
     window.setTimeout(()=>{if(active)window.location.replace(window.location.origin+'/#/digital-library/english?open='+encodeURIComponent(HAMLET_ID));},1200);
    }
   }
  };
  void finish();
  return()=>{active=false;};
 },[]);
 return <main dir="rtl" className="min-h-[100dvh] grid place-items-center bg-slate-950 text-white p-6">
  <section role="status" className="max-w-xl text-center rounded-3xl border border-emerald-800 bg-slate-900 p-8 shadow-2xl">
   <h1 className="text-xl font-black text-emerald-300">العودة إلى قارئ هاملت</h1>
   <p className="mt-4 text-sm font-bold leading-8">{message}</p>
  </section>
 </main>;
}
