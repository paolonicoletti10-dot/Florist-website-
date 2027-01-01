'use strict';
// The questionnaire's promise: what someone says of their symptoms is in the
// message only if they add it. (Production quizMessage, and the page's form.)
const fs=require('node:fs'),vm=require('node:vm'),test=require('node:test'),assert=require('node:assert/strict'),path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const s=read('js/04-ribbon.js'),code=s.slice(s.indexOf('  function quizMessage('),s.indexOf('  function initQuiz()'));
const message=a=>{const box={a};vm.runInNewContext(code+'\nout=quizMessage(a);',box);return box.out;};
const said={name:' Giulia ',where:'In studio a Siena',what:['Ovaio policistico','Acne'],time:'1-5 anni'};

test('symptoms stay out of the message unless added',()=>{
  assert.equal(message({...said,withAnswers:false}),'Ciao Riccardo, sono Giulia. Ho compilato il questionario sul sito e vorrei fissare la prima call. Preferisco in studio a Siena.');
});
test('added, they are listed after it',()=>{
  assert.ok(message({...said,withAnswers:true}).endsWith('Preferisco in studio a Siena.\n\nCosa mi porta qui: ovaio policistico, acne.\nDa quanto tempo: 1-5 anni.'));
  assert.ok(message({...said,what:[],withAnswers:true}).endsWith('\n\nDa quanto tempo: 1-5 anni.'));
  assert.equal(message({...said,what:[],time:undefined,where:undefined,withAnswers:true}),'Ciao Riccardo, sono Giulia. Ho compilato il questionario sul sito e vorrei fissare la prima call.');
});
test('the form asks for no phone or email, and requires only name and consent',()=>{
  const html=read('index.html'),form=html.slice(html.indexOf('<dialog class="quiz"'),html.indexOf('</dialog>',html.indexOf('<dialog class="quiz"')));
  assert.ok(!/type="(tel|email)"/.test(form));
  assert.deepEqual([...form.matchAll(/<input[^>]*required[^>]*>/g)].map(m=>/name="([^"]+)"/.exec(m[0])[1]),['Nome','Consenso']);
  assert.ok(!/id="q-add"[^>]*checked/.test(form)&&!/id="q-gdpr"[^>]*checked/.test(form),'nothing is ticked in advance');
});
test('every place the script answers for is one the form offers',()=>{
  const html=read('index.html');
  for(const m of code.matchAll(/"([^"]+)": " P?N?/g)) assert.ok(html.includes('name="Dove" value="'+m[1]+'"'),m[1]);
});
