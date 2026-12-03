import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
const read=(path)=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
const HAMLET='EN_PH_1aO6gfMXRy2t0RT_sbelxzid3x65zLiJo';

test('Hamlet uses the same shared photo reader path as other English image books',()=>{
 const metadata=read('src/data/englishPhotoMeta/b01.ts');
 const at=metadata.indexOf('"id":"'+HAMLET+'"');
 const end=metadata.indexOf('},{',at);
 const record=metadata.slice(at,end>0?end:at+1000);
 assert.ok(record.includes('"pageCount":193'));
 assert.ok(record.includes('"photoBatch":"b01"'));

 const catalog=read('src/data/englishPhotoPages/b01.ts');
 const manifestAt=catalog.indexOf('"'+HAMLET+'":');
 assert.ok(manifestAt>=0,'Hamlet page manifest is present');
 const nextBook=catalog.indexOf('],"',manifestAt);
 const manifest=catalog.slice(manifestAt,nextBook>0?nextBook:undefined);
 assert.equal((manifest.match(/"page":/g)||[]).length,193,'All 193 image pages remain in the manifest');
 assert.ok(manifest.includes('"page":1,"fileId":"1YLIel05Bl3OFHWJROmM9xdFPrOC6rw1a"'));

 const page=read('pages/EnglishLibraryInternalPage.tsx');
 assert.ok(page.includes("const EnglishPhotoBookReader = React.lazy"));
 assert.ok(!page.includes('HamletSchoolDrivePhotoAccess'));
 assert.ok(!page.includes("if (readerOpen && String(book.id)==='"+HAMLET+"')"));
 assert.ok(page.includes('if (readerOpen) return <React.Suspense'));

 const reader=read('src/components/EnglishPhotoBookReader.tsx');
 assert.ok(reader.includes('imagePages={pages}'));
 assert.ok(reader.includes('schoolOnly={Boolean(book.requiresSchoolGoogleAccess)}'));
 const imageReader=read('src/components/ImageBookPages.tsx');
 assert.ok(imageReader.includes('driveReaderImage(fileId,width)'));
 assert.ok(imageReader.includes('driveBackupImage(fileId,width)'));
});

test('Removing Hamlet-only OAuth does not change the regular Google school login routes',()=>{
 const app=read('App.tsx');
 assert.ok(!app.includes('HamletDriveReturn'));
 assert.ok(!app.includes('efips_hamlet_drive_return'));
 assert.ok(app.includes("get('efips_google_teacher') === '1' ? <GoogleTeacherReturn />"));
 assert.ok(app.includes("get('efips_google_student') === '1' ? <GoogleSchoolReturn />"));
 const login=read('pages/Login.tsx');
 assert.ok(login.includes("scopes: 'openid email profile'"));
 const genericReturn=read('src/components/GoogleSchoolReturn.tsx');
 assert.ok(genericReturn.includes('google-school-login'));
});
