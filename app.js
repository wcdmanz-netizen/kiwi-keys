const NOTES=[
 {n:1,sol:'Do',letter:'C',freq:262,color:'#d93a2b'},
 {n:2,sol:'Re',letter:'D',freq:294,color:'#e87722',ink:'#1d241f'},
 {n:3,sol:'Mi',letter:'E',freq:330,color:'#e3a008',ink:'#1d241f'},
 {n:4,sol:'Fa',letter:'F',freq:349,color:'#2f7a34'},
 {n:5,sol:'So',letter:'G',freq:392,color:'#2b7bbb'},
 {n:6,sol:'La',letter:'A',freq:440,color:'#5b4b9e'},
 {n:7,sol:'Ti',letter:'B',freq:494,color:'#b04a8a'},
 {n:8,sol:'Do',letter:"C'",freq:523,color:'#8a5a2b'}
];
const DRUMS=[
 {id:'heartbeat',name:'Heartbeat',sub:'kick drum',color:'#f58aa5'},
 {id:'rain',name:'Rain',sub:'snare',color:'#4aa3df'},
 {id:'waves',name:'Waves',sub:'hi-hat',color:'#2fbf9b'},
 {id:'clap',name:'Clap',sub:'whānau hands',color:'#ffc61a'}
];
const TUNES={
 buns:{name:'Hot Cross Buns',notes:[3,2,1,3,2,1,1,1,1,1,2,2,2,2,3,2,1],words:'Mi Re Do, Mi Re Do. Then tap 1 four times, 2 four times, and finish 3 2 1.'},
 mary:{name:'Mary Had a Little Lamb',notes:[3,2,1,2,3,3,3,2,2,2,3,5,5],words:'Mi Re Do Re Mi Mi Mi, Re Re Re, Mi So So.'},
 tui:{name:'Maria Answers the Tūī',notes:[1,3,5,8,5,3,1,2,3,1],words:'Do Mi So high Do, So Mi Do, Re Mi Do. Play it back to the bush and listen for an answer.'}
};
let audioCtx=null,master=null,echoOn=false,voice='keys';
function ensureAudio(){
 if(!audioCtx){
  audioCtx=new (window.AudioContext||window.webkitAudioContext)();
  master=audioCtx.createGain();master.gain.value=.5;
  const comp=audioCtx.createDynamicsCompressor();
  master.connect(comp);comp.connect(audioCtx.destination);
 }
 if(audioCtx.state==='suspended')audioCtx.resume();
 return audioCtx;
}
function output(){
 const ctx=ensureAudio();
 if(!echoOn)return master;
 const input=ctx.createGain(),delay=ctx.createDelay(1),fb=ctx.createGain(),wet=ctx.createGain();
 delay.delayTime.value=.28;fb.gain.value=.35;wet.gain.value=.35;
 input.connect(master);input.connect(delay);delay.connect(fb);fb.connect(delay);delay.connect(wet);wet.connect(master);
 return input;
}
function tone(freq,dur=.55,type='triangle',vol=.35,slideTo=null,delay=0){
 const ctx=ensureAudio(),osc=ctx.createOscillator(),gain=ctx.createGain(),t=ctx.currentTime+delay;
 osc.type=type;osc.frequency.setValueAtTime(freq,t);
 if(slideTo)osc.frequency.exponentialRampToValueAtTime(slideTo,t+dur*.8);
 gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(vol,t+.02);
 gain.gain.exponentialRampToValueAtTime(.001,t+dur);
 osc.connect(gain);gain.connect(output());osc.start(t);osc.stop(t+dur+.05);
}
function noise(dur,filterFreq,vol=.25,type='highpass',delay=0){
 const ctx=ensureAudio(),len=ctx.sampleRate*dur,buf=ctx.createBuffer(1,len,ctx.sampleRate),d=buf.getChannelData(0);
 for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*(1-i/len);
 const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();
 src.buffer=buf;filter.type=type;filter.frequency.value=filterFreq;gain.gain.value=vol;
 src.connect(filter);filter.connect(gain);gain.connect(output());src.start(ctx.currentTime+delay);
}
const BIRD_NAMES={tui:'Tūī',korimako:'Korimako (bellbird)',ruru:'Ruru (morepork)',kakapo:'Kākāpō',kiwi:'Kiwi',piwakawaka:'Pīwakawaka (fantail)',kea:'Kea',weka:'Weka'};
function playBirdVoice(name,f){
 if(name==='korimako'){
  // Clear bell-like descending phrase, with a soft harmonic on each note.
  [[3,.34,0],[2.5,.3,.16],[2,.42,.32]].forEach(([m,d,delay])=>{
   tone(f*m,d,'sine',.3,f*m*.94,delay);
   tone(f*m*2,d*.7,'sine',.08,null,delay);
  });
 }else if(name==='ruru'){
  // Soft low two-note "more-pork", second note a step lower.
  tone(f*.5,.42,'sine',.42,f*.48,0);
  tone(f*.45,.55,'sine',.38,f*.42,.5);
 }else if(name==='kakapo'){
  // Deep resonant booms, felt as much as heard. Volume kept gentle.
  [0,.55,1.1].forEach(delay=>{
   tone(f*.25,.6,'sine',.55,f*.22,delay);
   tone(f*.5,.45,'sine',.12,null,delay);
  });
 }else if(name==='kiwi'){
  // Shrill repeated ascending whistles: kee-wee, kee-wee.
  [0,.34,.68].forEach(delay=>tone(f*2.4,.26,'sine',.24,f*3.2,delay));
 }else if(name==='piwakawaka'){
  // Rapid bright chatter, like a fantail scolding from a fence post.
  [0,.09,.18,.27,.38].forEach((delay,i)=>tone(f*(i%2?2.7:3.1),.08,'sine',.2,f*2.4,delay));
 }else if(name==='kea'){
  // Descending mountain screech: keee-aa.
  tone(f*2.2,.55,'sawtooth',.1,f*1.1,0);
  tone(f*2.21,.55,'triangle',.16,f*1.1,0);
  noise(.4,2600,.05,'bandpass',0);
 }else if(name==='weka'){
  // Loud repeated coo-eet squawks.
  [0,.3,.6].forEach(delay=>{
   tone(f*1.4,.2,'square',.1,f*1.05,delay);
   tone(f*1.41,.2,'triangle',.2,f*1.05,delay);
  });
 }
}
function playNote(i,record=true){
 const note=NOTES[i];if(!note)return;
 if(voice==='tui'){tone(note.freq*2,.28,'sine',.28,note.freq*2.6);setTimeout(()=>tone(note.freq*2.4,.22,'sine',.2,note.freq*1.8),110);}
 else if(BIRD_NAMES[voice])playBirdVoice(voice,note.freq);
 else if(voice==='space')tone(note.freq,.8,'sawtooth',.16,note.freq*1.01);
 else if(voice==='underwater')tone(note.freq,.7,'sine',.38,note.freq*.82);
 else tone(note.freq,.6,'triangle',.36);
 flashKey(i);
 if(record)recordEvent({type:'note',i});
}
function playDrum(id,record=true){
 if(id==='heartbeat'){tone(120,.28,'sine',.6,45);setTimeout(()=>tone(100,.22,'sine',.45,42),180);}
 else if(id==='rain')noise(.22,1400,.32,'bandpass');
 else if(id==='waves')noise(.12,6500,.18,'highpass');
 else if(id==='clap'){noise(.09,1800,.3,'bandpass');setTimeout(()=>noise(.09,1800,.25,'bandpass'),70);setTimeout(()=>noise(.14,1800,.2,'bandpass'),140);}
 if(record)recordEvent({type:'drum',id});
}
function flashKey(i){
 if(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 document.querySelectorAll(`[data-note="${i}"]`).forEach(el=>{el.classList.add('playing');setTimeout(()=>el.classList.remove('playing'),220);});
}
function keyButtons(container,small=false){
 container.innerHTML=NOTES.map((note,i)=>`<button type="button" class="key" data-note="${i}" style="background:${note.color};color:${note.ink||'#fff'}" aria-label="Play key ${note.n}, ${note.sol}, note ${note.letter}"><b aria-hidden="true">${note.sol}</b><span aria-hidden="true">${note.letter}</span></button>`).join('');
 const btns=[...container.querySelectorAll('.key')];
 btns.forEach((btn,idx)=>{
  let lastPointer=0;
  btn.addEventListener('pointerdown',e=>{lastPointer=Date.now();playNote(+btn.dataset.note);bookKeyPressed(+btn.dataset.note);});
  btn.addEventListener('click',()=>{if(Date.now()-lastPointer>350){playNote(+btn.dataset.note);bookKeyPressed(+btn.dataset.note);}});
  btn.addEventListener('keydown',e=>{
   if(e.key==='ArrowRight'||e.key==='ArrowDown'){e.preventDefault();btns[(idx+1)%btns.length].focus();}
   if(e.key==='ArrowLeft'||e.key==='ArrowUp'){e.preventDefault();btns[(idx-1+btns.length)%btns.length].focus();}
   if(e.key==='Home'){e.preventDefault();btns[0].focus();}
   if(e.key==='End'){e.preventDefault();btns[btns.length-1].focus();}
  });
 });
}
keyButtons(document.getElementById('mainKeys'));
const drumsEl=document.getElementById('drums');
drumsEl.innerHTML=DRUMS.map(d=>`<button type="button" class="drum" data-drum="${d.id}" style="background:${d.color}" aria-label="Play ${d.name} drum, ${d.sub}"><b aria-hidden="true">${d.name}</b><span aria-hidden="true">${d.sub}</span></button>`).join('');
const drumBtns=[...drumsEl.querySelectorAll('.drum')];
drumBtns.forEach((btn,idx)=>{
 let lastPointer=0;
 btn.addEventListener('pointerdown',()=>{lastPointer=Date.now();playDrum(btn.dataset.drum);});
 btn.addEventListener('click',()=>{if(Date.now()-lastPointer>350)playDrum(btn.dataset.drum);});
 btn.addEventListener('keydown',e=>{
  if(e.key==='ArrowRight'||e.key==='ArrowDown'){e.preventDefault();drumBtns[(idx+1)%drumBtns.length].focus();}
  if(e.key==='ArrowLeft'||e.key==='ArrowUp'){e.preventDefault();drumBtns[(idx-1+drumBtns.length)%drumBtns.length].focus();}
 });
});
const voiceBtns=[...document.querySelectorAll('.voice')];
voiceBtns.forEach((btn,idx)=>{
 btn.addEventListener('click',()=>{
  voice=btn.dataset.voice;
  voiceBtns.forEach(b=>{b.classList.toggle('active',b===btn);b.setAttribute('aria-pressed',b===btn);});
  const st=document.getElementById('birdStatus');
  if(st)st.textContent=BIRD_NAMES[voice]?BIRD_NAMES[voice]+' voice on. Play the keys and hear it call.':'Voice changed. Native birds are in the row above the keys.';
 });
 btn.addEventListener('keydown',e=>{
  if(e.key==='ArrowRight'||e.key==='ArrowDown'){e.preventDefault();voiceBtns[(idx+1)%voiceBtns.length].focus();}
  if(e.key==='ArrowLeft'||e.key==='ArrowUp'){e.preventDefault();voiceBtns[(idx-1+voiceBtns.length)%voiceBtns.length].focus();}
 });
});
const echoBtn=document.getElementById('echoToggle');
echoBtn.addEventListener('click',()=>{echoOn=!echoOn;echoBtn.textContent=echoOn?'Echo cave on':'Echo cave off';echoBtn.classList.toggle('active',echoOn);echoBtn.setAttribute('aria-pressed',echoOn);});
document.addEventListener('keydown',e=>{
 if(e.metaKey||e.ctrlKey||e.altKey||e.repeat||e.target.matches('input,textarea,select'))return;
 const i='asdfghjk'.indexOf(e.key.toLowerCase());
 if(i>=0){playNote(i);bookKeyPressed(i);}
});
function playTuneNotes(notes,gap=430){
 notes.forEach((n,idx)=>setTimeout(()=>playNote(n-1,false),idx*gap));
}
document.getElementById('playTune').addEventListener('click',()=>playTuneNotes(TUNES.tui.notes));
/* Dawn chorus: native bird phrases recreated on the piano voice */
const CHORUS=[
 {at:0,label:'Ruru says more-pork',notes:[[0,.5,.5],[0,.45,.6,.55]]},
 {at:1400,label:'Korimako rings like a bell',notes:[[4,2,.4],[6,2,.4,.22],[7,2,.55,.44],[6,2,.5,.72]]},
 {at:2600,label:'Tūī answers back',notes:[[7,1.5,.3],[5,1.5,.25,.3],[7,1.5,.3,.55],[4,1.5,.45,.9]]},
 {at:3900,label:'Pīwakawaka chatters',notes:[[7,2,.16],[6,2,.16,.14],[7,2,.16,.28],[6,2,.16,.42],[7,2,.3,.58]]},
 {at:4900,label:'Kea calls from the mountains',notes:[[7,1,.7],[5,1,.7,.45],[3,1,.9,.95]]},
 {at:6500,label:'Weka squawks coo-eet',notes:[[3,1,.3],[3,1,.3,.38],[2,1,.45,.76]]},
 {at:7700,label:'Kiwi whistles kee-wee',notes:[[4,2,.3],[6,2,.3,.32],[7,2,.45,.64]]},
 {at:9000,label:'Kākāpō booms underneath it all',notes:[[0,.25,1.1],[0,.25,1.3,.8]]}
];
let chorusTimers=[],chorusPlaying=false;
const chorusBtn=document.getElementById('dawnChorus'),birdStatus=document.getElementById('birdStatus');
function pianoTone(freq,dur=.55){
 tone(freq,dur,'triangle',.34);
 tone(freq*2,dur*.6,'sine',.08);
 tone(freq*3,dur*.35,'sine',.03);
}
function stopChorus(message){
 chorusTimers.forEach(clearTimeout);chorusTimers=[];chorusPlaying=false;
 if(chorusBtn){chorusBtn.textContent='▶ Hear the birds: dawn chorus';chorusBtn.setAttribute('aria-pressed','false');}
 if(message&&birdStatus)birdStatus.textContent=message;
}
if(chorusBtn)chorusBtn.addEventListener('click',()=>{
 ensureAudio();
 if(chorusPlaying){stopChorus('Dawn chorus stopped. Pick a bird and play the keys yourself.');return;}
 chorusPlaying=true;
 chorusBtn.textContent='■ Stop the dawn chorus';chorusBtn.setAttribute('aria-pressed','true');
 CHORUS.forEach(phrase=>{
  chorusTimers.push(setTimeout(()=>{if(birdStatus)birdStatus.textContent=phrase.label+'.';},phrase.at));
  phrase.notes.forEach(([i,mult,dur,delay=0])=>{
   chorusTimers.push(setTimeout(()=>{pianoTone(NOTES[i].freq*mult,dur);flashKey(i);},phrase.at+delay*1000));
  });
 });
 chorusTimers.push(setTimeout(()=>stopChorus('That was the dawn chorus, recreated on piano. Pick a bird voice and answer them.'),10800));
});
let recording=false,loopEvents=[],recordStart=0,loopTimer=null,loopLength=0;
const recordBtn=document.getElementById('recordLoop'),stopBtn=document.getElementById('stopLoop'),loopStatus=document.getElementById('loopStatus');
function recordEvent(ev){if(recording)loopEvents.push({...ev,at:performance.now()-recordStart});}
recordBtn.addEventListener('click',()=>{
 ensureAudio();
 if(!recording){
  stopLoopPlayback();recording=true;loopEvents=[];recordStart=performance.now();
  recordBtn.textContent='■ Stop and loop it';recordBtn.setAttribute('aria-pressed','true');
  loopStatus.textContent='Recording. Play keys and drums, then stop to loop.';
 }else{
  recording=false;loopLength=Math.max(1200,performance.now()-recordStart);
  recordBtn.textContent='● Record a loop';recordBtn.setAttribute('aria-pressed','false');
  if(!loopEvents.length){loopStatus.textContent='Nothing recorded. Tap record, play something, then stop.';return;}
  loopStatus.textContent='Looping your tune. Nice mahi.';
  stopBtn.hidden=false;startLoopPlayback();
 }
});
function startLoopPlayback(){
 const run=()=>{loopEvents.forEach(ev=>setTimeout(()=>ev.type==='note'?playNote(ev.i,false):playDrum(ev.id,false),ev.at));};
 run();loopTimer=setInterval(run,loopLength);
}
function stopLoopPlayback(){if(loopTimer)clearInterval(loopTimer);loopTimer=null;stopBtn.hidden=true;}
stopBtn.addEventListener('click',()=>{stopLoopPlayback();loopStatus.textContent='Loop stopped.';});
document.getElementById('heroImg').src=window.KIWI_IMAGES.cover;

/* Build Book */
const IMG=window.KIWI_IMAGES;
const check=(id,items)=>`<ul class="checklist">${items.map((item,i)=>`<li><label><input type="checkbox" data-check="${id}-${i}"><span>${item}</span></label></li>`).join('')}</ul>`;
const step=(n,html)=>`<div class="step"><span class="num">${n}</span><div>${html}</div></div>`;
const keyStrip=`<div class="keys" aria-hidden="true">${NOTES.map(n=>`<div class="key" style="background:${n.color};color:${n.ink||'#fff'};padding-top:34px"><b>${n.n} ${n.sol}</b></div>`).join('')}</div>`;
const wiringRows=NOTES.map(n=>`<tr><td>Key ${n.n}</td><td>OUT</td><td>GP${n.n+1}</td><td>${n.sol}</td></tr>`).join('');
const detectiveData={
 nothing:['Nothing at all','Batteries in right way round? Switch on? Red to VSYS, black to GND?'],
 usb:['Works on USB, not battery','Battery holder switch and wires; fresh AAs; VSYS connection.'],
 silent:['One key is silent','Swap in a spare module. Check that key OUT wire lands on the right GP pin.'],
 lid:['Key only works with lid open','Cardboard too thick. Try thinner card, a paper covered window, or the foil fix in Build 2.'],
 buzz:['Buzzing or crackling','All GND wires truly joined? Speaker wires not touching? Turn the knob down.'],
 wrong:['Wrong notes or wrong order','OUT wires crossed. Key 1 must be GP2, key 8 must be GP9.'],
 itself:['Note plays by itself','Touch module too close to another, or a wire is loose. Separate and reseat.']
};
const CODE=`from machine import Pin, PWM
import time
notes=[262,294,330,349,392,440,494,523]
keys=[Pin(g,Pin.IN) for g in range(2,10)]
spk=PWM(Pin(15)); spk.duty_u16(0)
while True:
    hit=None
    for i,k in enumerate(keys):
        if k.value(): hit=i
    if hit is None:
        spk.duty_u16(0)
    else:
        spk.freq(notes[hit]); spk.duty_u16(20000)
    time.sleep_ms(20)`;
function tuneHtml(id){
 const t=TUNES[id];
 return `<div class="tune" data-tune="${id}"><h3>${t.name}</h3><p>${t.notes.map((n,i)=>`<span class="dot" data-dot="${i}" style="background:${NOTES[n-1].color}">${n}</span>`).join('')}</p><p class="small">${t.words}</p><div class="play-actions"><button type="button" class="button" data-listen="${id}">▶ Listen</button><button type="button" class="button primary" data-follow="${id}">Follow the dots</button></div><p class="small follow-status"></p></div>`;
}
const PAGES=[
 {title:'Cover',html:`<p class="kicker">Moa Keys · Build Book 1 · Prototype</p><h2>Maria Moa Finds the Keys</h2><p class="lede">A story you build, then play.</p><img src="${IMG.cover}" alt="Maria Moa playing a cardboard keyboard while a tūī sings"><p>Read a bit. Build a bit. Make a noise. That is the whole plan.</p>`},
 {title:'Listen first',html:`<p class="kicker">Kia ora, builders</p><h2>Whakarongo. Listen first.</h2><p class="lede">One morning in Toi Toi Valley, Maria Moa heard a tūī singing at the top of the tallest tree. Maria stretched her long neck and opened her beak to answer back...</p><p class="lede"><b>Squeak.</b></p><p>"Ka tika," said No Worries Weka. "S'all right, e hoa. If you can't sing like a tūī, build something that can."</p><p>So that is your job too. In this parcel are the guts of a real keyboard: a brain, eight touch keys, a speaker, and a knob. The cardboard body? That part you make. By the last page it should sing.</p><div class="tip"><h3>How this book works</h3><p><span class="badge">Builder jobs</span> folding, colouring, sticking, pressing, playing, decorating.</p><p><span class="badge">Grown-up jobs</span> cutting, wiring, batteries, code, and anything hot or sharp.</p><p>Stop at every <b>TEST IT</b> box. Testing early is how real engineers avoid crying later.</p></div><div class="warn"><h3>Honest prototype note</h3><p>This is prototype number one, not a finished shop kit. The parts are raw modules, so wiring is fiddly and a grown-up needs to prep it. If something does not fit or sing, that is useful data, not failure.</p></div>`},
 {title:'Treasure check',html:`<p class="kicker">Before you start</p><h2>Treasure check</h2><p>Tip the parcel out. Tick each treasure as you find it. Spares are on purpose: prototypes eat parts.</p><div class="two"><div><h3>In the parcel</h3>${check('parcel',['1 brain board (RP2040 Pico, USB-C)','10 touch-key modules (8 + 2 spares)','5 mini amplifier boards (1 + spares)','2 speakers (1 + 1 spare)','5 knobs with dials (1 + spares)','1 battery holder with switch','1 bunch of jumper wires'])}</div><div><h3>Find at home</h3>${check('home',['A sturdy cardboard box, about shoebox size or bigger','3 AA batteries','Scissors or craft knife (grown-up)','Tape, glue, coloured pens or paint','Kitchen foil (just in case)','A computer + USB-C cable, for loading the brain','Optional: small breadboard or terminal blocks, soldering iron if headers need fitting'])}</div></div><div class="tip"><h3>Time and mess</h3><p>About 60 to 90 minutes with a grown-up, spread over as many sittings as you like. Mess level: cardboard confetti. Noise level: eventually, glorious.</p></div>`},
 {title:'Build 1',html:`<p class="kicker">Build 1 · The whare for sound</p><h2>Fold Maria a house</h2><img class="wide" src="${IMG.workshop}" alt="Maria Moa folding a cardboard instrument body with Penny Pukeko and No Worries Weka"><p>"Every song needs a whare," said Maria. "A big one. Fold one."</p>${step(1,'<b>Pick your box.</b> About 35 cm wide, 18 cm deep, 8 cm tall is perfect. Bigger is fine. Floppy is not.')}${step(2,'<b>Grown-up:</b> tape the bottom shut. Leave the top as a lid you can open again. Cut a speaker hole (about 35 mm round) in the top, up one end, and small holes for the knob and battery switch.')}${step(3,'<b>Builder:</b> draw eight big keys across the top, like piano keys. Leave the speaker end clear.')}${step(4,'Colour them in order, left to right. This order matters. It is the music.')}${keyStrip}<div class="tip"><b>TEST IT:</b> press each drawn key and say its number out loud. If fingers fit comfortably, the size is right.</div>`},
 {title:'Build 2',html:`<p class="kicker">Build 2 · The keys</p><h2>Keys that feel your finger</h2><p>These little boards are touch keys. No moving parts. Your finger is the button. Magic, but the explainable kind.</p>${step(1,'Take <b>8 touch modules</b>. Each has three pins labelled <b>VCC, GND, OUT</b>. Order may vary. Read the board, not this book.')}${step(2,'Tape one module <b>under each drawn key</b>, flat side against the cardboard, pins pointing inside the box. Number them 1 to 8 with a pen.')}${step(3,'Keep them in a neat row. Wires come next, and neat now means no spaghetti later.')}<div class="warn"><h3>If a key will not feel through cardboard</h3><p>Thick cardboard can block the touch. Fixes, in order: thinner card over the keys, a window covered with one layer of paper, or a foil square on top of the key with a wire to the module touch pad. Test before you glue anything permanently.</p></div><div class="tip"><h3>Why does it work?</h3><p>Your body carries a tiny electrical field. The module notices when your finger gets close, like Maria noticing a shiny spoon from three metres up. Clever moa. Clever builder.</p></div>`},
 {title:'Build 3',html:`<p class="kicker">Build 3 · The brain</p><h2>Wire the brain</h2><p>Grown-up hands for this page. Builder is Chief Wire Passer and Number Checker.</p>${step(1,'Load the brain first (grown-up appendix) while it is easy to plug into the computer. <b>Battery holder unplugged while USB is connected.</b>')}${step(2,'Join all 8 key <b>VCC</b> pins together to the Pico pin marked <b>3V3</b>. Join all 8 <b>GND</b> pins together to any Pico <b>GND</b>.')}${step(3,'Connect each key <b>OUT</b> to its own brain pin:')}<div class="table-wrap"><table><tr><th>Key</th><th>From</th><th>To Pico</th><th>Sings</th></tr>${wiringRows}</table></div><div class="tip"><b>TEST IT:</b> plug the Pico into the computer and touch each key. Each touch should register. Fix wiring now, while the lid is open and tempers are cool.</div>`},
 {title:'Build 4',html:`<p class="kicker">Build 4 · The voice</p><h2>Give it a voice</h2><p>A brain with no voice is just thinking loudly. Add the amplifier, speaker, knob and batteries.</p>${step(1,'<b>Speaker:</b> mount it inside under the round hole, facing out. Connect its two wires to the amplifier <b>L+ and L-</b> outputs.')}${step(2,'<b>Amplifier power:</b> amp <b>5V/VCC</b> to Pico <b>VSYS</b>, amp <b>GND</b> to Pico <b>GND</b>. Read the labels on your amp board. Clones vary.')}${step(3,'<b>Volume knob:</b> Pico <b>GP15</b> to one outer pin, middle pin to amp <b>L input</b>, other outer pin to <b>GND</b>.')}${step(4,'<b>Batteries last:</b> 3 AA in the holder. Red to Pico <b>VSYS</b>, black to <b>GND</b>. Switch OFF while you connect. Never battery and USB at the same time.')}<div class="warn"><h3>Safety, plainly</h3><p>Grown-up checks every wire before switch-on. If anything gets hot, smells funny, or batteries warm up: switch off, unplug, recheck. Keep volume sensible for young ears. Start with the knob low.</p></div><div class="tip"><b>THE MOMENT:</b> lid closed, knob low, switch on. Press key 1. If it sings Do, everybody cheers. That is a rule.</div><div class="keys" id="bookKeys"></div>`},
 {title:'Detective',html:`<p class="kicker">When it will not sing</p><h2>Detective page</h2><p>Maria first squeak was not the end of the story. Neither is a silent keyboard. Pick a symptom, try one fix at a time.</p><label for="detectiveSelect"><b>What is happening?</b></label><select id="detectiveSelect" aria-describedby="detectiveFix"><option value="">Choose a symptom...</option>${Object.entries(detectiveData).map(([k,v])=>`<option value="${k}">${v[0]}</option>`).join('')}</select><div class="tip" id="detectiveFix" role="status" aria-live="polite" hidden></div><div class="table-wrap"><table><tr><th>Symptom</th><th>Check first</th></tr>${Object.values(detectiveData).map(v=>`<tr><td>${v[0]}</td><td>${v[1]}</td></tr>`).join('')}</table></div><p>Still stuck? Photograph the wiring, note which step you reached, and send it with the feedback form below.</p>`},
 {title:'Tunes',html:`<p class="kicker">Play</p><h2>Your first waiata</h2><p>Follow the coloured dots on the keys below. Slow is fine. Wrong notes are just jazz until proven otherwise.</p><div class="keys" id="tuneKeys"></div>${tuneHtml('buns')}${tuneHtml('mary')}${tuneHtml('tui')}<div class="tip"><b>Invent your own:</b> pick five dots, a mate plays them back. Then swap. That is call-and-response, and the tūī has been doing it forever.</div>`},
 {title:'Concert',html:`<p class="kicker">The big finish</p><h2>Decorate. Then concert.</h2><img class="wide" src="${IMG.concert}" alt="Maria Moa playing a cardboard keyboard for her Toi Toi Valley mates at dusk"><p>Maria pressed key 1 with one very careful toe. Do. Key 3. Mi. Key 5. So. Then all the way up to the high Do, and from the branch above came an answer. The tūī approved.</p>${step(1,'<b>Builder:</b> decorate the whare. Feathers, koru, stars, your name in huge letters. A plain box is a prototype. A decorated box is <i>your instrument</i>.')}${step(2,'Make concert tickets for whānau. Charge one biscuit each. No refunds.')}${step(3,'Play your favourite tune. Bow. Accept applause and biscuits.')}<div class="certificate"><p class="kicker">Certificate</p><p>This is to certify that</p><label for="certName">Your name</label><br><input id="certName" placeholder="Your name here" autocomplete="name" maxlength="40"><p>built a Moa Keys keyboard and made it sing.<br>Signed: Maria Moa, Penny Pukeko and No Worries Weka</p></div><p class="small">Coming next: Part 2 The Drum Birds, Part 3 The Echo Cave, Part 4 The Big Concert.</p>`},
 {title:'Grown-up code',html:`<p class="kicker">Grown-up appendix A</p><h2>Load the brain</h2>${step(1,'Install <b>Thonny</b> (free). Plug the Pico in by USB-C, battery holder disconnected.')}${step(2,'If the board has no MicroPython yet: hold <b>BOOT</b> while plugging in, then copy the RP2040 MicroPython UF2 file onto the drive that appears. Thonny can also install it.')}${step(3,'Paste this code, save it to the Pico as <b>main.py</b>, then unplug USB before connecting batteries.')}<pre id="codeBlock">${CODE}</pre><button type="button" class="button" id="copyCode">Copy code</button><p class="small">Notes are C major, Do to high Do. If touch modules are active-low, change <code>if k.value()</code> to <code>if not k.value()</code>.</p>`},
 {title:'Feedback',html:`<p class="kicker">Grown-up appendix B</p><h2>Feedback that helps</h2><p>This prototype exists to find the hard bits while they are cheap. After the build, tell us:</p><ul><li>Where did the builder get bored, stuck, or need rescuing?</li><li>Did touch keys work through cardboard, or did you need foil or windows?</li><li>Which wiring step was the fiddliest? What connector would fix it?</li><li>How long did it really take, prep included?</li><li>Did they come back and play it the next day, unprompted?</li><li>Honest gut check: what would a parent pay for the finished four-part set?</li></ul><div class="tip"><h3>What a finished kit would change</h3><p>Pre-loaded brain, keyed plug-in connectors, die-cut printed cardboard body, illustrated story book, volume limited for young ears, and safety testing before any sale. This parcel is the rough draft of that.</p></div><p><a class="button primary" href="#feedback">Send feedback</a></p><p><b>Kia ora for building. Ngā mihi.</b></p>`}
];
let pageIndex=0,followState=null;
const bookPage=document.getElementById('bookPage'),bookCount=document.getElementById('bookCount'),bookDots=document.getElementById('bookDots');
function savedChecks(){try{return JSON.parse(localStorage.getItem('kiwi-checks')||'{}')}catch{return{}}}
function renderBook(){
 bookPage.innerHTML=PAGES[pageIndex].html;
 bookCount.textContent=`Page ${pageIndex+1} of ${PAGES.length}: ${PAGES[pageIndex].title}`;
 document.getElementById('bookPrev').disabled=pageIndex===0;
 document.getElementById('bookNext').disabled=pageIndex===PAGES.length-1;
 bookDots.innerHTML=PAGES.map((p,i)=>`<button type="button" data-page="${i}" class="${i===pageIndex?'active':''}" aria-label="Go to page ${i+1}: ${p.title}"${i===pageIndex?' aria-current="page"':''}></button>`).join('');
 bookDots.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{pageIndex=+b.dataset.page;renderBook();}));
 const checks=savedChecks();
 bookPage.querySelectorAll('[data-check]').forEach(box=>{
  box.checked=!!checks[box.dataset.check];
  box.addEventListener('change',()=>{const c=savedChecks();c[box.dataset.check]=box.checked;localStorage.setItem('kiwi-checks',JSON.stringify(c));});
 });
 const bk=document.getElementById('bookKeys');if(bk)keyButtons(bk);
 const tk=document.getElementById('tuneKeys');if(tk)keyButtons(tk);
 const sel=document.getElementById('detectiveSelect');
 if(sel)sel.addEventListener('change',()=>{
  const fix=document.getElementById('detectiveFix');
  if(!sel.value){fix.hidden=true;return;}
  fix.hidden=false;fix.innerHTML=`<b>${detectiveData[sel.value][0]}:</b> ${detectiveData[sel.value][1]}`;
 });
 bookPage.querySelectorAll('[data-listen]').forEach(b=>b.addEventListener('click',()=>playTuneNotes(TUNES[b.dataset.listen].notes)));
 bookPage.querySelectorAll('[data-follow]').forEach(b=>b.addEventListener('click',()=>startFollow(b.dataset.follow)));
 const cert=document.getElementById('certName');
 if(cert){cert.value=localStorage.getItem('kiwi-cert-name')||'';cert.addEventListener('input',()=>localStorage.setItem('kiwi-cert-name',cert.value));}
 const copy=document.getElementById('copyCode');
 if(copy)copy.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(CODE);copy.textContent='Copied';}catch{copy.textContent='Select the code above to copy';}});
}
function startFollow(id){
 followState={id,index:0};
 updateFollow(`Your turn. Press key ${TUNES[id].notes[0]}. 1 of ${TUNES[id].notes.length} dots.`);
}
function updateFollow(msg){
 const el=bookPage.querySelector(`[data-tune="${followState.id}"]`);
 if(!el)return;
 el.querySelectorAll('.dot').forEach((dot,i)=>{
  dot.classList.toggle('done',i<followState.index);
  dot.classList.toggle('current',i===followState.index);
 });
 el.querySelector('.follow-status').textContent=msg;
}
function bookKeyPressed(i){
 if(!followState||pageIndex!==8)return;
 const tune=TUNES[followState.id],expected=tune.notes[followState.index];
 if(i+1===expected){
  followState.index++;
  if(followState.index>=tune.notes.length){updateFollow('You did it. Maria approves. The tūī probably does too.');followState=null;}
  else updateFollow(`Ka tika. Press key ${tune.notes[followState.index]}. ${followState.index+1} of ${tune.notes.length} dots.`);
 }else{
  updateFollow(`That was key ${i+1}. Try key ${expected}. ${followState.index+1} of ${tune.notes.length} dots.`);
 }
}
document.getElementById('bookPrev').addEventListener('click',()=>{if(pageIndex>0){pageIndex--;renderBook();}});
document.getElementById('bookNext').addEventListener('click',()=>{if(pageIndex<PAGES.length-1){pageIndex++;renderBook();}});
let touchX=null;
bookPage.addEventListener('touchstart',e=>{touchX=e.touches[0].clientX;},{passive:true});
bookPage.addEventListener('touchend',e=>{
 if(touchX===null)return;
 const dx=e.changedTouches[0].clientX-touchX;touchX=null;
 if(dx<-60&&pageIndex<PAGES.length-1){pageIndex++;renderBook();}
 if(dx>60&&pageIndex>0){pageIndex--;renderBook();}
},{passive:true});
renderBook();

/* Forms */
document.querySelectorAll('form').forEach(f=>f.addEventListener('invalid',e=>{e.target.setAttribute('aria-invalid','true');const st=f.querySelector('.form-status');if(st)st.textContent='Please check the highlighted field.';},true));
async function submitForm(form,endpoint,success){
 const status=form.querySelector('.form-status');
 const data=Object.fromEntries(new FormData(form).entries());
 status.textContent='Sending...';form.querySelectorAll('[aria-invalid]').forEach(el=>el.removeAttribute('aria-invalid'));
 try{
  const res=await fetch(endpoint,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(data)});
  const body=await res.json().catch(()=>({}));
  if(!res.ok)throw new Error(body.error||'Something went wrong. Please try again.');
  status.textContent=success;form.reset();
 }catch(err){status.textContent=err.message+' Check the highlighted fields and try again.';form.querySelectorAll(':invalid').forEach(el=>el.setAttribute('aria-invalid','true'));const first=form.querySelector(':invalid');if(first)first.focus();}
}
document.getElementById('waitlistForm').addEventListener('submit',e=>{e.preventDefault();submitForm(e.target,'/api/waitlist','Ngā mihi, you are on the waitlist. We will be in touch.');});
document.getElementById('feedbackForm').addEventListener('submit',e=>{e.preventDefault();submitForm(e.target,'/api/feedback','Ngā mihi, feedback received. That helps more than you know.');});
