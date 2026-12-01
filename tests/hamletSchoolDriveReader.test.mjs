import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
const read=(path)=>readFileSync(new URL('../'+path,import.meta.url),'utf8');

test('Hamlet Drive consent returns to Hamlet without touching generic school login',()=>{
 const app=read('App.tsx');
 const callback=read('src/components/HamletDriveReturn.tsx');
 const reader=read('src/components/DigitalBookReader.tsx');
 const genericLogin=read('src/components/GoogleSchoolReturn.tsx');
 const hamletId='EN_PH_1aO6gfMXRy2t0RT_sbelxzid3x65zLiJo';
 assert.ok(app.includes("get('efips_hamlet_drive_return') === '1' ? <HamletDriveReturn />"));
 assert.ok(reader.includes("redirectTo:window.location.origin+(isHamletPhotoEdition?'/?efips_hamlet_drive_return=1':'/?efips_google_student=1')"));
 assert.ok(callback.includes("window.location.origin+'/#/digital-library/english?open='+encodeURIComponent(HAMLET_ID)"));
 assert.ok(callback.includes("profileEmail!==email"));
 assert.ok(genericLogin.includes("const match = /^digital:en:(EN_NEW_[0-9]{8}_[0-9]{2})$/.exec(pendingBook);"));
 assert.ok(!genericLogin.includes('EN_PH_1aO6gfMXRy2t0RT_sbelxzid3x65zLiJo'));
 assert.ok(hamletId.length>20);
});

test('Only Hamlet uses authenticated school Drive image loading and exposes one-time consent',()=>{
 const meta=read('src/data/englishPhotoMeta/b01.ts');
 const start=meta.indexOf('"id":"EN_PH_1aO6gfMXRy2t0RT_sbelxzid3x65zLiJo"');
 const end=meta.indexOf('},{',start);
 const hamlet=start>=0?meta.slice(start,end>=0?end+1:start+900):'';
 assert.ok(hamlet.includes('"requiresSchoolGoogleAccess":true'));
 assert.equal((meta.match(/"requiresSchoolGoogleAccess":true/g)||[]).length,1);
 const reader=read('src/components/DigitalBookReader.tsx');
 assert.ok(reader.includes('(schoolSessionEmail || user?.email)?.toLowerCase().endsWith'));
 assert.ok(reader.includes("scopes:'https://www.googleapis.com/auth/drive.readonly'"));
 assert.ok(reader.includes('driveAccessToken={schoolOnly ? schoolToken : null}'));
 const imageReader=read('src/components/ImageBookPages.tsx');
 assert.ok(imageReader.includes('fetchSchoolDriveImageBlob'));
});
