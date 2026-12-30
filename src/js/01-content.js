// ---- content: a new letter needs a monster picture, a sound l_<x> and its place in ORDER
// ---- who plays: chosen on the start screen, remembered on this device; a link ending in #held=<id> chooses too.
// A new hero: tools/art/hero.py cuts the pictures <id>_*, then one entry here. The name is the word of the gate at the
// end of region 9, so its letters must be among the first ten of ORDER. With w_<id>, x_<id>, v_name_<id> and
// v_party_<id> recorded the name is spoken; without, it is sounded out and the praise goes without it.
// extra: a letter of the name beyond ORDER's twelve; its Lautling lives in region 9, for this hero alone.
// mute: places in the name that make no sound of their own (the second n of Hannah, her last h).
const HEROES=[{id:"fabian",name:"Fabian"},{id:"simon",name:"Simon"},{id:"hannah",name:"Hannah",extra:"h",mute:[3,5]}];
const HELD="lautlinge-held";let held=HEROES[0];try{held=HEROES.find(h=>h.id===localStorage.getItem(HELD))||held}catch{}
const look_=n=>`${held.id}_${n}`,heroPic=(h=held)=>`<img class="photo" style="object-position:50% 0" src="${src(h.id+"_cheer")}">`;
const EXTRA="h",ORDER="masolinefbru"+EXTRA;
const knownAt=k=>k<3?3+k:k<6?6:k+1; // how many letters live up to region k
const INFO={h:{c:"#c98a5c",cx:50,cy:42},m:{c:"#2f9bff",cx:50,cy:20},a:{c:"#ff5a36",cx:50,cy:7},s:{c:"#58c322",cx:72,cy:4},o:{c:"#a24be0",cx:50,cy:7},l:{c:"#ffc933",cx:33,cy:9},i:{c:"#1fc3b4",cx:50,cy:5},n:{c:"#7d8a99",cx:44,cy:8},e:{c:"#6bb8f5",cx:44,cy:4},f:{c:"#ff8a2b",cx:42,cy:9},b:{c:"#a8652f",cx:44,cy:6},r:{c:"#d8323c",cx:50,cy:13},u:{c:"#2f7d4a",cx:50,cy:55}};
const SALAMI='<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="18" fill="#c8352b" stroke="#6b1712" stroke-width="2.500"/><g fill="#ffe3d8"><circle cx="13" cy="13" r="2.600"/><circle cx="24" cy="10" r="2"/><circle cx="29" cy="19" r="2.800"/><circle cx="18" cy="21" r="2.200"/><circle cx="11" cy="25" r="2"/><circle cx="24" cy="29" r="2.600"/></g></svg>';
const WORDS=[["mama",`<img class="photo" src="${src("mama")}">`],["oma","👵"],["lama","🦙"],["limo","🥤"],["salami",SALAMI],null,["ananas","🍍"],["nase","👃"],["sofa","🛋️"],"name",["rose","🌹"]];
const IGLU='<svg viewBox="0 0 40 40"><path d="M4 32a16 17 0 0 1 32 0z" fill="#e4f5ff" stroke="#3a6f99" stroke-width="2" stroke-linejoin="round"/><path d="M7 23h26M12 17.500h16M20 15v8M13 23v9M28 23v9M16 17.500V23M25 17.500V23" stroke="#3a6f99" stroke-width="1.300" fill="none"/><path d="M15 32a5 7 0 0 1 10 0z" fill="#27496b"/></svg>';
// the fight's words: spoken, shown as a picture, thrown at by the letter they start with
const START_WORDS={m:[["maus","🐭"],["mond","🌙"],["melone","🍉"]],a:[["affe","🐵"],["apfel","🍎"],["ananas","🍍"]],s:[["sonne","☀️"],["sofa","🛋️"],["salat","🥗"]],o:[["oma","👵"],["opa","👴"],["ohr","👂"]],l:[["loewe","🦁"],["lampe","💡"],["lama","🦙"]],i:[["igel","🦔"],["iglu",IGLU]],n:[["nase","👃"],["nuss","🥜"],["nest","🪺"],["nudel","🍝"]],e:[["elefant","🐘"],["erdbeere","🍓"],["esel","🫏"]],f:[["fisch","🐟"],["feuer","🔥"],["frosch","🐸"],["fuchs","🦊"]],b:[["ball","⚽"],["banane","🍌"],["baum","🌳"],["bus","🚌"]],r:[["rakete","🚀"],["rose","🌹"],["roboter","🤖"]],u:[["uhu","🦉"],["uhr","⏰"],["ufo","🛸"]]};
const gateWord=k=>WORDS[k]==="name"?[held.id,heroPic()]:WORDS[k];
const NEED=5; // catches that wake the gate
