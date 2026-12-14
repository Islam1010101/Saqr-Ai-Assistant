import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import test from 'node:test';
const read=(path)=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
const HAMLET='EN_PH_1aO6gfMXRy2t0RT_sbelxzid3x65zLiJo';

test('Hamlet opens through the same reader path as every other English photo book',()=>{
 const page=read('pages/EnglishLibraryInternalPage.tsx');
 assert.ok(!page.includes(HAMLET),'Hamlet must not have a dedicated reader branch');
 assert.ok(!page.includes('HamletSchoolDrivePhotoAccess'));
 assert.ok(page.includes('<EnglishPhotoBookReader book={book}'));
 assert.equal(existsSync(new URL('../src/components/HamletSchoolDrivePhotoAccess.tsx',import.meta.url)),false);
 assert.equal(existsSync(new URL('../src/components/HamletDriveReturn.tsx',import.meta.url)),false);
 const app=read('App.tsx');
 assert.ok(!app.includes('efips_hamlet_drive_return'));
 assert.ok(!app.includes('HamletDriveReturn'));
});

test('The shared PDF reader and regular school login stay unchanged',()=>{
 const pdfReader=read('src/components/DigitalBookReader.tsx');
 assert.ok(!pdfReader.includes('driveAccessToken'));
 assert.ok(!pdfReader.includes('Hamlet'));
 const genericLogin=read('src/components/GoogleSchoolReturn.tsx');
 assert.ok(!genericLogin.includes(HAMLET));
 assert.ok(genericLogin.includes('google-school-login'));
});

test('Hamlet page manifest lists 193 sequential unique Drive pages',()=>{
 const manifest=read('src/data/englishPhotoPages/b01.ts');
 const start=manifest.indexOf('"'+HAMLET+'":[');
 assert.ok(start>=0,'Hamlet manifest entry exists');
 const slice=manifest.slice(start,manifest.indexOf(']',start));
 const entries=[...slice.matchAll(/\{"page":(\d+),"fileId":"([^"]+)"\}/g)];
 assert.equal(entries.length,193);
 entries.forEach((entry,i)=>assert.equal(Number(entry[1]),i+1));
 assert.equal(new Set(entries.map(entry=>entry[2])).size,193);
});

test('ImageBookPages keeps its original public Drive image path for every book',()=>{
 const reader=read('src/components/ImageBookPages.tsx');
 assert.ok(reader.includes('useSchoolDriveImageAccess'));
 assert.ok(reader.includes('driveReaderImage(fileId,width)'));
 assert.ok(reader.includes('driveBackupImage(fileId,width)'));
 assert.ok(reader.includes('fetchSchoolDriveImageBlob'));
});
