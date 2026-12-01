import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
const read=(path)=>readFileSync(new URL('../'+path,import.meta.url),'utf8');

test('Only Hamlet uses authenticated school Drive image loading',()=>{
 const meta=read('src/data/englishPhotoMeta/b01.ts');
 const start=meta.indexOf('"id":"EN_PH_1aO6gfMXRy2t0RT_sbelxzid3x65zLiJo"');
 const end=meta.indexOf('},{',start);
 const hamlet=start>=0?meta.slice(start,end>=0?end+1:start+900):'';
 assert.ok(hamlet.includes('"requiresSchoolGoogleAccess":true'));
 const reader=read('src/components/DigitalBookReader.tsx');
 assert.ok(reader.includes('driveAccessToken={schoolOnly ? schoolToken : null}'));
 const imageReader=read('src/components/ImageBookPages.tsx');
 assert.ok(imageReader.includes('fetchSchoolDriveImageBlob'));
 const callback=read('src/components/GoogleSchoolReturn.tsx');
 assert.ok(callback.includes('EN_PH_1aO6gfMXRy2t0RT_sbelxzid3x65zLiJo'));
});
