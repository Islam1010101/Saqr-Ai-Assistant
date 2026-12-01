/** Fetch one school-restricted Drive JPEG in the browser with the signed-in user's Google token.
 * Tokens are never stored in catalog data or sent to the EFIPS/Vercel backend.
 */
export class SchoolDriveImageError extends Error {
  readonly code:string;
  constructor(code:string){super(code);this.name='SchoolDriveImageError';this.code=code;}
}

export async function fetchSchoolDriveImageBlob(
  fileId:string,providerToken:string,signal:AbortSignal,fetcher:typeof fetch=fetch
):Promise<Blob>{
  if(!/^[A-Za-z0-9_-]{10,150}$/.test(fileId)||typeof providerToken!=='string'||providerToken.length<15||providerToken.length>4096)
    throw new SchoolDriveImageError('SCHOOL_DRIVE_PERMISSION_REQUIRED');
  let response:Response;
  try{
    response=await fetcher('https://www.googleapis.com/drive/v3/files/'+encodeURIComponent(fileId)+'?alt=media&supportsAllDrives=true',{
      method:'GET',signal,cache:'no-store',credentials:'omit',redirect:'error',
      headers:{Authorization:'Bearer '+providerToken}
    });
  }catch(error){
    if(signal.aborted)throw error;
    throw new SchoolDriveImageError('SCHOOL_DRIVE_NETWORK');
  }
  if(response.status===401){await response.body?.cancel();throw new SchoolDriveImageError('SCHOOL_DRIVE_TOKEN_EXPIRED');}
  if(response.status===403||response.status===404){await response.body?.cancel();throw new SchoolDriveImageError('SCHOOL_DRIVE_PERMISSION_REQUIRED');}
  if(!response.ok){await response.body?.cancel();throw new SchoolDriveImageError('SCHOOL_DRIVE_IMAGE_UNAVAILABLE');}
  const contentType=response.headers.get('content-type')||'';
  if(contentType.toLowerCase().includes('text/html')){await response.body?.cancel();throw new SchoolDriveImageError('SCHOOL_DRIVE_IMAGE_UNAVAILABLE');}
  const blob=await response.blob();
  if(!blob.size||blob.size>40*1024*1024)throw new SchoolDriveImageError('SCHOOL_DRIVE_IMAGE_UNAVAILABLE');
  const type=contentType.toLowerCase().startsWith('image/')?contentType:(blob.type.toLowerCase().startsWith('image/')?blob.type:'image/jpeg');
  return new Blob([blob],{type});
}
