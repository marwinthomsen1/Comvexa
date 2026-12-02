import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,stat} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {validateMusicTrack,musicFile} from '../src/lib/video/music-library.js';
const root=new URL('../',import.meta.url);
test('400 distinct CC0 songs ship with matching local audio and source records',async()=>{
 const songs=JSON.parse(await readFile(new URL('src/lib/video/music-library.json',root),'utf8'));assert.equal(songs.length,400);assert.equal(new Set(songs.map(t=>t.id)).size,400);assert.equal(new Set(songs.map(t=>t.sourceSha256)).size,400);
 for(const song of songs){validateMusicTrack(song);assert.match(song.source,/^https:\/\/freemusicarchive.org\/music\/holiznacc0\//);assert.equal(song.licenseUrl,'https://creativecommons.org/publicdomain/zero/1.0/');assert(song.duration>=10&&song.duration<=600);const path=new URL('public'+song.src,root);assert.equal((await stat(path)).size,song.bytes);assert.equal(createHash('sha256').update(await readFile(path)).digest('hex'),song.sha256);}
});
test('library loader rejects external paths and incorrect licenses before fetching',()=>{
 const valid={id:'fma-1',src:'/audio/music/fma-1.m4a',license:'CC0-1.0',bytes:3,sha256:'a'.repeat(64),title:'Song',artist:'Artist'};assert.equal(validateMusicTrack(valid),valid);for(const patch of [{src:'https://example.com/song.m4a'},{id:'../escape'},{license:'royalty-free'},{bytes:60*1024*1024}])assert.throws(()=>validateMusicTrack({...valid,...patch}));
});
test('library download verifies bytes, checksum and cancellation',async()=>{
 const data=new TextEncoder().encode('audio fixture'),track={id:'fma-1',src:'/audio/music/fma-1.m4a',license:'CC0-1.0',bytes:data.length,sha256:createHash('sha256').update(data).digest('hex'),title:'Song',artist:'Artist'},original=globalThis.fetch;
 try{globalThis.fetch=async()=>new Response(data);const file=await musicFile(track);assert.equal(file.type,'audio/mp4');assert.equal(file.size,data.length);globalThis.fetch=async()=>new Response(new Uint8Array(data.length));await assert.rejects(()=>musicFile(track),/verification failed/);globalThis.fetch=async()=>new Response(data.slice(1));await assert.rejects(()=>musicFile(track),/incomplete/);const controller=new AbortController();controller.abort();await assert.rejects(()=>musicFile(track,controller.signal),{name:'AbortError'});}finally{globalThis.fetch=original;}
});
