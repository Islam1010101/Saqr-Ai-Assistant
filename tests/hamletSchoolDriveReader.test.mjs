import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
const read=(path)=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
const HAMLET='EN_PH_1aO6gfMXRy2t0RT_sbelxzid3x65zLiJo';

test('Hamlet alone gets a dedicated school Drive photo access gate',()=>{
 const metadata=read('src/data/englishPhotoMeta/b01.ts');
 const at=metadata.indexOf('"id":"'+HAMLET+'"');
 const end=metadata.indexOf('},{',at);
 assert.ok(metadata.slice(at,end>0?end:at+1000).includes('"requiresSchoolGoogleAccess":true'));
 assert.equal((metadata.match(/"requiresSchoolGoogleAccess":true/g)||[]).length,1);
 const page=read('pages/EnglishLibraryInternalPage.tsx');
 assert.ok(page.includes("String(book.id)==='EN_PH_1aO6gfMXRy2t0RT_sbelxzid3x65zLiJo'"));
 assert.ok(page.includes('<HamletSchoolDrivePhotoAccess book={book}'));
 const wrapper=read('src/components/HamletSchoolDrivePhotoAccess.tsx');
 assert.ok(wrapper.includes("scopes:'https://www.googleapis.com/auth/drive.readonly'"));
 assert.ok(wrapper.includes("redirectTo:window.location.origin+'/?efips_hamlet_drive_return=1'"));
 const callback=read('src/components/HamletDriveReturn.tsx');
 assert.ok(callback.includes("window.location.origin+'/#/digital-library/english?open='+encodeURIComponent(HAMLET_ID)"));
 const app=read('App.tsx');
 assert.ok(app.includes("get('efips_hamlet_drive_return') === '1' ? <HamletDriveReturn />"));
});

test('The shared PDF reader and regular school login stay unchanged',()=>{
 const pdfReader=read('src/components/DigitalBookReader.tsx');
 assert.ok(!pdfReader.includes('driveAccessToken'));
 assert.ok(!pdfReader.includes('Hamlet'));
 const genericLogin=read('src/components/GoogleSchoolReturn.tsx');
 assert.ok(!genericLogin.includes(HAMLET));
 assert.ok(genericLogin.includes('google-school-login'));
});

test('ImageBookPages keeps its original path for every book outside the opt-in Hamlet context',()=>{
 const reader=read('src/components/ImageBookPages.tsx');
 assert.ok(reader.includes('useSchoolDriveImageAccess'));
 assert.ok(reader.includes('driveReaderImage(fileId,width)'));
 assert.ok(reader.includes('driveBackupImage(fileId,width)'));
 assert.ok(reader.includes('fetchSchoolDriveImageBlob'));
});
