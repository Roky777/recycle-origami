const melody=[
  [67,null,69,null,72,null],[74,null,72,null,69,null],
  [67,null,64,null,67,null],[69,null,62,null,null,null],
  [64,null,67,null,71,null],[72,null,71,null,67,null],
  [69,null,67,null,64,null],[62,null,67,null,null,null],
].flat();
const roots=[48,50,48,43,45,48,41,43];
const eighth=.38;
const recordedCues = ['chomp', 'nom', 'spit', 'gag', 'hull', 'scrub'];
const sampleRequests = new Map();

export function pondSound({ music: musicSource = null, ambient = true, recorded = false, musicVolume = .19 } = {}) {
  let context,output,texture,timer,next,step=0;
  let muted=false;
  try { muted=localStorage.getItem('earth-care-rangers:pond-muted')==='true'; } catch {}
  const music = musicSource ? new Audio(musicSource) : null;
  const clips = new Map();
  if (recorded) for (const name of recordedCues) {
    if (!sampleRequests.has(name)) {
      const url = new URL(`../assets/harbor-sfx-${name}.mp3`, import.meta.url);
      sampleRequests.set(name, fetch(url).then(response => response.ok ? response.arrayBuffer() : null).catch(() => null));
    }
  }
  let playing = false;
  if (music) {
    music.loop = true;
    music.volume = musicVolume;
    music.preload = 'auto';
  }

  function unlock() {
    if(!context) {
      const Audio=window.AudioContext||window.webkitAudioContext;
      if(!Audio)return;
      context=new Audio();
      output=context.createGain();
      output.gain.value=muted?0:1;
      output.connect(context.destination);
      texture=context.createBuffer(1,Math.ceil(context.sampleRate*.5),context.sampleRate);
      const samples=texture.getChannelData(0);
      for(let i=0;i<samples.length;i++)samples[i]=2*Math.random()-1;
      if (recorded) for (const name of recordedCues) {
        sampleRequests.get(name).then(bytes => bytes && context.state !== 'closed' ? context.decodeAudioData(bytes.slice(0)) : null)
          .then(buffer => { if (buffer) clips.set(name, buffer); }).catch(() => {});
      }
    }
    if(context.state==='suspended')context.resume().catch(()=>{});
  }

  function sample(name, time, volume, rate = 1) {
    const buffer = clips.get(name);
    if (!buffer) return;
    const source = context.createBufferSource();
    const gain = context.createGain();
    source.buffer = buffer;
    source.playbackRate.value = rate;
    gain.gain.value = volume;
    source.connect(gain);
    gain.connect(output);
    source.onended = () => { source.disconnect(); gain.disconnect(); };
    source.start(time);
  }

  function noise(time,duration,frequency,volume) {
    const source=context.createBufferSource();
    const filter=context.createBiquadFilter();
    const envelope=context.createGain();
    source.buffer=texture;
    filter.type='bandpass';
    filter.frequency.setValueAtTime(frequency,time);
    filter.frequency.exponentialRampToValueAtTime(frequency*.55,time+duration);
    filter.Q.value=.7;
    envelope.gain.setValueAtTime(volume,time);
    envelope.gain.exponentialRampToValueAtTime(.0001,time+duration);
    source.connect(filter);
    filter.connect(envelope);
    envelope.connect(output);
    source.onended=()=>{ source.disconnect(); filter.disconnect(); envelope.disconnect(); };
    source.start(time);
    source.stop(time+duration);
  }

  function note(midi,time,duration,volume,type='sine',endMidi=midi) {
    const tone=context.createOscillator();
    const envelope=context.createGain();
    tone.type=type;
    tone.frequency.value=440*2**((midi-69)/12);
    if (endMidi !== midi) {
      tone.frequency.setValueAtTime(tone.frequency.value,time);
      tone.frequency.exponentialRampToValueAtTime(440*2**((endMidi-69)/12),time+duration*.84);
    }
    envelope.gain.setValueAtTime(.0001,time);
    envelope.gain.exponentialRampToValueAtTime(volume,time+.014);
    envelope.gain.exponentialRampToValueAtTime(.0001,time+duration);
    tone.connect(envelope);
    envelope.connect(output);
    tone.onended=()=>{ tone.disconnect(); envelope.disconnect(); };
    tone.start(time);
    tone.stop(time+duration+.01);
  }

  function tick() {
    if(!context||context.state!=='running'||document.hidden)return;
    next=Math.max(next,context.currentTime+.015);
    while(next<context.currentTime+.26) {
      const key=melody[step];
      if(key!==null)note(key,next,.41,.035,'sine');
      if(step%6===0)note(roots[step/6],next,.65,.031,'triangle');
      if(step%12===3)noise(next,.42,880,.023);
      if(step%6===4)note(roots[Math.floor(step/6)]+12,next,.37,.013);
      step=(step+1)%melody.length;
      next+=eighth;
    }
  }

  // A short dry bite, two close chews, then a small swallowed release.
  const chewing = {
    'bite-food': [900, 49, .17],
    'bite-paper': [2200, 57, .15],
    'bite-reuse': [660, 45, .16],
  };

  function eat(key, at) {
    const [frequency, pitch, volume] = chewing[key];
    for (const [offset, strength] of [[.42, 1], [.69, .68], [.96, .53]]) {
      noise(at + offset, .085, frequency, volume * strength);
      note(pitch, at + offset + .009, .092, .105 * strength, 'triangle');
      note(pitch + 12, at + offset + .012, .042, .025 * strength);
    }
    note(pitch - 5, at + 1.22, .145, .049, 'sine');
    note(pitch + 2, at + 1.27, .121, .038, 'triangle');
  }

  const yardBites = {
    'yard-bite-food': [780, 43, .125, 9],
    'yard-bite-paper': [2430, 58, .075, 12],
    'yard-bite-reuse': [1080, 52, .088, 15],
  };

  function yardEat([texture, pitch, length, squeak], at) {
    note(pitch + squeak, at + .11, .14, .056, 'triangle', pitch + squeak + 8);
    for (const [offset, strength] of [[.34, 1], [.62, .73], [.86, .54]]) {
      noise(at + offset, length, texture, .22 * strength);
      noise(at + offset + .034, length * .61, texture * 1.49, .09 * strength);
      note(pitch, at + offset, .13, .17 * strength, 'triangle');
      note(pitch + squeak, at + offset + .043, .072, .05 * strength, 'sine', pitch + 3);
    }
    note(pitch + 7, at + 1.08, .14, .095, 'sine', pitch - 7);
    note(pitch - 4, at + 1.15, .16, .074, 'triangle', pitch - 13);
    note(84, at + 1.21, .22, .042);
    note(91, at + 1.275, .19, .034);
  }

  function stop() {
    playing = false;
    music?.pause();
    clearInterval(timer);
    timer = undefined;
  }

  return {
    start() {
      unlock();
      if (!ambient) return;
      playing = true;
      if (music) {
        if (!muted) music.play().catch(() => {});
        return;
      }
      if(!context||timer)return;
      next=context.currentTime+.04;
      tick();
      timer=setInterval(tick,120);
    },
    stop,
    dispose() {
      stop();
      context?.close().catch(() => {});
    },
    get muted(){ return muted; },
    setMusicVolume(volume) { if (music) music.volume = volume; },
    toggle() {
      muted=!muted;
      try { localStorage.setItem('earth-care-rangers:pond-muted',String(muted)); } catch {}
      if(output)output.gain.setTargetAtTime(muted?0:1,context.currentTime,.02);
      if (muted) music?.pause();
      else if (playing) music?.play().catch(() => {});
    },
    cue(key) {
      if(muted||!context||context.state!=='running'||document.hidden)return;
      const at=context.currentTime+.015;
      if (chewing[key]) return eat(key, at);
      if (yardBites[key]) {
        yardEat(yardBites[key], at);
        const rate = key.endsWith('paper') ? 1.14 : key.endsWith('reuse') ? 1.04 : .94;
        sample('chomp', at + .29, .27, rate);
        sample('chomp', at + .60, .22, rate * .92);
        sample('chomp', at + .84, .16, rate * 1.08);
        sample('nom', at + .99, .33, rate);
        return;
      }
      if (key.startsWith('yard-spit-')) {
        const [texture, pitch] = yardBites[key.replace('spit', 'bite')] ?? yardBites['yard-bite-food'];
        sample('gag', at + .43, .18, 1.12);
        sample('spit', at + .80, .35, key.endsWith('paper') ? 1.14 : 1);
        note(pitch + 4, at + .32, .18, .11, 'triangle', pitch - 9);
        note(pitch - 5, at + .52, .2, .15, 'triangle', pitch - 14);
        noise(at + .61, .095, 640, .105);
        noise(at + .83, .17, texture * 1.5, .22);
        note(pitch + 21, at + .84, .19, .105, 'triangle', pitch + 3);
        note(pitch + 12, at + 1.18, .10, .055, 'sine', pitch - 2);
        return;
      }
      if (key === 'ferry-bell') {
        note(83,at,.39,.14,'triangle');
        note(95,at+.019,.24,.07,'sine');
        note(82,at+.23,.28,.06,'triangle');
        return;
      }
      if (key === 'ferry-hull') {
        sample('hull',at,.42);
        noise(at,.24,520,.12);
        return;
      }
      if (key === 'ferry-depart') {
        note(46,at+.09,.43,.079,'triangle',44);
        noise(at+.27,.63,1480,.073);
        return;
      }
      if (key === 'factory-scrub' || key === 'factory-spread' || key === 'factory-stir') {
        const pitch = key === 'factory-spread' ? 1.2 : key === 'factory-stir' ? .72 : .98;
        sample('scrub',at,.22,pitch + Math.random() * .12);
        noise(at,.13,key === 'factory-stir' ? 750 : 1750,.052);
        return;
      }
      if (key === 'yard-bag') {
        noise(at + .02, .12, 1240, .081);
        noise(at + .09, .14, 1630, .079);
        note(62, at + .14, .1, .03, 'sine');
        note(68, at + .19, .12, .041, 'sine', 73);
        return;
      }
      if (key === 'spit') {
        noise(at + .34, .10, 1260, .079);
        note(54, at + .37, .17, .071, 'triangle');
        noise(at + .78, .11, 1850, .131);
        note(73, at + .80, .085, .064, 'triangle');
        return;
      }
      if(key==='lift')note(74,at,.085,.035);
      if(key==='retry')note(60,at,.16,.038);
      if(key==='sort'){ noise(at,.072,1500,.15); note(63,at,.075,.069,'triangle'); note(79,at+.06,.24,.052); }
      if(key==='bridge'){ noise(at,.16,720,.17); note(48,at,.12,.10,'triangle'); note(55,at+.045,.18,.06); }
      if(key==='splash'){ noise(at,.47,2550,.19); note(81,at,.095,.048); note(70,at+.04,.15,.068); note(58,at+.1,.24,.065); }
      if(key==='connection'){ note(67,at,.38,.043); note(72,at+.13,.54,.04); }
      if(key==='paper'){ noise(at,.08,1550,.085); note(67,at+.015,.1,.035,'triangle'); }
      if(key==='step'){ noise(at,.13,590,.085); note(57,at,.11,.029,'triangle'); }
      if(key==='pour'){ noise(at,.43,1780,.092); noise(at+.26,.46,2310,.067); note(72,at+.51,.25,.038); }
      if(key==='bird'){ note(79,at,.12,.041); note(83,at+.16,.09,.034); note(81,at+.31,.16,.032); }
      if (key === 'pinwheel') {
        noise(at,.48,2460,.046);
        note(81,at + .13,.19,.026);
        note(86,at + .26,.28,.024);
      }
      if (key === 'tap-close') {
        note(66,at,.095,.065,'triangle');
        noise(at + .09,.12,2250,.047);
      }
      if (key === 'crunch') {
        noise(at,.14,2060,.11);
        noise(at + .22,.079,1530,.065);
      }
      if (key === 'tip') {
        note(53,at,.2,.043,'triangle');
        noise(at + .32,.36,1160,.11);
        note(58,at + .65,.11,.048);
      }
      if (key === 'machine-turn') {
        for (const offset of [.09,.29,.52,.73]) noise(at + offset,.09,480 + offset * 390,.068);
      }
      if (key === 'press') {
        note(43,at + .29,.24,.057,'triangle');
        noise(at + .35,.27,1870,.08);
      }
      if (key === 'clock') {
        for (const offset of [.05,.29,.49,.69,.93,1.16]) note(72,at + offset,.047,.045,'triangle');
      }
      if (key === 'workshop-output') {
        noise(at + .08,.16,1220,.1);
        note(64,at + .31,.25,.062,'triangle');
        note(76,at + .47,.34,.04);
      }
    }
  };
}
