import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
const read=(path)=>readFileSync(new URL('../'+path,import.meta.url),'utf8');

test('Hamlet Google Drive return restores the exact catalog ID',()=>{
 const callback=read('src/components/GoogleSchoolReturn.tsx');
 assert.ok(callback.includes('const match = /^digital:en:(EN_NEW_[0-9]{8}_[0-9]{2}|EN_PH_1aO6gfMXRy2t0RT_sbelxzid3x65zLiJo)$/'));
 const matcher=/^digital:en:(EN_NEW_[0-9]{8}_[0-9]{2}|EN_PH_1aO6gfMXRy2t0RT_sbelxzid3x65zLiJo)$/;
 const hamletId='EN_PH_1aO6gfMXRy2t0RT_sbelxzid3x65zLiJo';
 assert.equal(matcher.exec('digital:en:'+hamletId)?.[1],hamletId);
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
