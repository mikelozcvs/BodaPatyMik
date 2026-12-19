import React, { useEffect, useMemo, useRef, useState } from "react";
import { supabase, siteUrl } from "./supabase";
import musicSrc from "./assets/musica/Innerbloom.mp3";
//import musicSrc from "./assets/musica/Disfruto.mp3";
import sobreImg from "/sobre-template.webp";
import { Sun, MapPin, CalendarDays, Clock, Music2, VolumeX, Volume2, Heart, Lock, Users, CheckCircle2, XCircle, Download, Plus, Search, Copy, LogOut, RefreshCw, Upload, CalendarPlus, Church, Utensils, Sparkles } from "lucide-react";

const WEDDING = {
  bride: "Paty Dajui Donghu",
  groom: "Miguel Lozano Acosta",
  date: "2027-03-20",
  massTime: "13:30",
  church: "Iglesia de San Nicolás, Ixmiquilpan, Hidalgo, México",
  reception: "Rancho La Purísima",
  receptionAddress: "",
  dressCode: "Formal",
  rsvpDeadline: "2027-03-01",
  groomWhatsApp: "524422633405",
  brideWhatsApp: "524428245625",
  itinerary: [
    { time: "13:30", title: "Ceremonia religiosa", place: "Iglesia de San Nicolás", icon: <Church size={16}/> },
    { time: "15:30", title: "Recepción de invitados", place: "Rancho La Purísima", icon: <Users size={16}/> },
    { time: "16:00", title: "Música en vivo y Comida", place: "Rancho La Purísima", icon: <Utensils size={16}/> },
    { time: "19:00", title: "Vals de los novios", place: "Rancho La Purísima", icon: <Music2 size={16}/> },
    { time: "20:00", title: "Fiesta hasta el amanecer", place: "Rancho La Purísima", icon: <Sparkles size={16}/> }
  ]
};
const dateLabel = new Date(WEDDING.date + "T12:00:00").toLocaleDateString("es-MX", { weekday:"long", day:"numeric", month:"long", year:"numeric" });
const fmt = n => new Intl.NumberFormat("es-MX").format(n);
const waUrl = phone => "https://wa.me/" + phone;
const mapUrl = q => "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(q);

function SetupNotice() {
  return <div className="setup"><b>Configuración pendiente</b><p>La invitación visual ya está lista. Para activar confirmaciones reales y el panel privado, configura Supabase siguiendo el archivo <code>README.md</code> incluido en el proyecto.</p></div>;
}
function Countdown() {
  const [now,setNow] = useState(Date.now());
  useEffect(()=>{const t=setInterval(()=>setNow(Date.now()),1000);return()=>clearInterval(t)},[]);
  const diff = Math.max(0,new Date(WEDDING.date+"T13:30:00").getTime()-now);
  const days=Math.floor(diff/86400000), hours=Math.floor(diff%86400000/3600000), mins=Math.floor(diff%3600000/60000), secs=Math.floor(diff%60000/1000);
  return <div className="countdown">{[[days,"días"],[hours,"horas"],[mins,"minutos"],[secs,"segundos"]].map(([n,l])=><div key={l}><strong>{n}</strong><span>{l}</span></div>)}</div>;
}
function Invite({token}) {
  // CAMBIAR ESTA FECHA PARA PRUEBAS LOCALES: usa new Date() para fecha actual o una fecha específica
  // Para producción: mantener new Date()
  // Para simular fecha pasada el límite (1 mar 2027): usar fecha posterior como "2027-03-02T12:00:00"
  //const testCurrentDate = new Date("2027-03-01T12:00:00"); // ← Cambiar a new Date("2027-03-02T12:00:00") para probar bloqueo
  const testCurrentDate = new Date(); // ← Cambiar a new Date("2027-03-02T12:00:00") para probar bloqueo
  const deadline = new Date(WEDDING.rsvpDeadline+"T23:59:59");
  const isDeadlinePassed = testCurrentDate > deadline;
  const [guest,setGuest]=useState(null), [status,setStatus]=useState("loading"), [attending,setAttending]=useState("yes"), [notes,setNotes]=useState(""), [saving,setSaving]=useState(false), [message,setMessage]=useState(""), [hasResponded,setHasResponded]=useState(false);
  useEffect(()=>{let live=true;(async()=>{
    if(!supabase){setStatus("setup");return}
    const {data,error}=await supabase.functions.invoke("rsvp",{body:{action:"get",token}});
    if(!live)return;
    if(error||!data?.guest){setStatus("invalid");return}
    setGuest(data.guest);setStatus("ready");
    if(data.guest.rsvp_status==="yes"){setAttending("yes");setHasResponded(true);setNotes(data.guest.notes||"")}
    if(data.guest.rsvp_status==="no"){setAttending("no");setHasResponded(true);setNotes(data.guest.notes||"")}
  })();return()=>{live=false}},[token]);
  async function submit(e){e.preventDefault();setSaving(true);setMessage("");
    if(isDeadlinePassed){
      setSaving(false);setMessage("El periodo para confirmar ha terminado. Si necesitas hacer un cambio, comunícate con los novios.");return;
    }
    const attendeeCount = attending === "yes" ? guest.max_people : 0;
    const {data,error}=await supabase.functions.invoke("rsvp",{body:{action:"submit",token,status:attending,attendee_count:attendeeCount,companion_names:[],notes}});
    setSaving(false);if(error||!data?.ok){setMessage(data?.error||"No se pudo guardar. Intenta nuevamente.");return}
    setHasResponded(true);setGuest({...guest,rsvp_status:attending,attendee_count:attendeeCount});
  }
  function changeResponse(){
    if(isDeadlinePassed){
      setMessage("El periodo para cambiar tu respuesta ha terminado. Si necesitas hacer un cambio, comunícate con los novios.");
      return;
    }
    setHasResponded(false);setMessage("");
  }
  if(status==="loading")return <p className="center">Cargando tu invitación…</p>;
  if(status==="setup")return <SetupNotice/>;
  if(status==="invalid")return <div className="notice"><h2>Invitación no encontrada</h2><p>Verifica que el enlace sea correcto o comunícate con los novios.</p></div>;
  if(hasResponded)return <section className="rsvp card" id="confirmar"><Sunflower size={170} className="blur-decor bd-rsvp-sf"/><div className="eyebrow">INVITACIÓN PERSONAL</div><h2>¡Hola, {guest.name}!</h2><p>Nos encantaría compartir contigo este día tan especial. Estás cordialmente invitado(a) a nuestra boda.</p>
    <div className="thank-you-message">
      {attending==="yes"?(
        <>
          <p className="thank-you-main">¡Muchas gracias por confirmar! ❤️</p>
          <p className="thank-you-text">Nos llena de alegría saber que nos acompañarán en uno de los días más especiales de nuestras vidas.</p>
          <p className="thank-you-text">Será un gusto compartir este momento tan importante con ustedes. ¡Ya queremos que llegue el gran día para celebrar juntos!</p>
        </>
      ):(
        <>
          <p className="thank-you-main">Gracias por tu respuesta</p>
          <p className="thank-you-text">Apreciamos mucho que nos hayas informado tu respuesta. Entendemos que no siempre es posible estar presentes en todos los momentos.</p>
          <p className="thank-you-text">Te enviaremos nuestros mejores deseos y estaremos presentes en tu corazón.</p>
        </>
      )}
    </div>
    {!isDeadlinePassed && <button className="ghost wide" onClick={changeResponse} style={{marginTop:"1rem",display:"block",marginLeft:"auto",marginRight:"auto"}}>Cambiar respuesta</button>}
  </section>;
  return <section className="rsvp card" id="confirmar"><Sunflower size={170} className="blur-decor bd-rsvp-sf"/><div className="eyebrow">INVITACIÓN PERSONAL</div><h2>¡Hola, {guest.name}!</h2><p>Nos encantaría compartir contigo este día tan especial. Estás cordialmente invitado(a) a nuestra boda.</p><p className="small">Tu invitación contempla hasta <b>{guest.max_people}</b> {guest.max_people===1?"persona":"personas"}.</p>
    <form onSubmit={submit}>
      <label style={{textTransform:"none"}}>¿Nos acompañarás?</label><div className="choice"><button type="button" className={attending==="yes"?"selected":""} onClick={()=>setAttending("yes")}><CheckCircle2/> Sí, asistiré</button><button type="button" className={attending==="no"?"selected":""} onClick={()=>setAttending("no")}><XCircle/> No podré asistir</button></div>
      <label htmlFor="notes" style={{textTransform:"none"}}>Mensaje para los novios (opcional)</label><textarea id="notes" value={notes} onChange={e=>setNotes(e.target.value)} rows="3" placeholder="Escribe un mensaje…"/>
      <button className="primary wide" disabled={saving}>{saving?"Guardando…":"Enviar respuesta"}</button>
      {message&&<p className="feedback" role="status">{message}</p>}
    </form><p className="small center">Fecha límite para confirmar: {new Date(WEDDING.rsvpDeadline+"T12:00:00").toLocaleDateString("es-MX",{day:"numeric",month:"long",year:"numeric"})}</p>
  </section>;
}
const PETAL = "M0 -13 C 6 -20, 8.5 -34, 1 -47 Q 0 -49 -1 -47 C -8.5 -34, -6 -20, 0 -13Z";
const jitter = (i, k) => Math.sin(i * k) * 0.5 + Math.sin(i * k * 2.3) * 0.5;
const PETALS = Array.from({length:22}, (_,i) => ({ angle: i*360/22 + jitter(i,12.9)*5, len: 0.9 + jitter(i,7.3)*0.1 }));
const SEEDS = Array.from({length:150}, (_,i) => { const a=i*137.508*Math.PI/180, r=1.3*Math.sqrt(i+1); return { x:r*Math.cos(a), y:r*Math.sin(a), r:0.5+i/150*0.6, light:i%3===0 }; });
function SunflowerDefs({id}){
  return <defs>
    <linearGradient id={id+"pf"} x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#c9780a"/><stop offset=".35" stopColor="#f2b21f"/><stop offset=".8" stopColor="#ffd447"/><stop offset="1" stopColor="#ffe27a"/></linearGradient>
    <linearGradient id={id+"pb"} x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#8f4f06"/><stop offset=".4" stopColor="#d48d12"/><stop offset="1" stopColor="#f0b02a"/></linearGradient>
    <radialGradient id={id+"c"}><stop offset="0" stopColor="#2a1405"/><stop offset=".55" stopColor="#4a2810"/><stop offset=".85" stopColor="#6e4116"/><stop offset="1" stopColor="#8a5a1c"/></radialGradient>
  </defs>;
}
function FlowerHead({id,x=0,y=0,s=1,r=0}){
  return <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    {PETALS.map((p,i)=><path key={"b"+i} d={PETAL} fill={`url(#${id}pb)`} transform={`rotate(${p.angle+360/44}) scale(${p.len*0.95} ${p.len})`}/>)}
    {PETALS.map((p,i)=><g key={i} transform={`rotate(${p.angle}) scale(${p.len*0.9})`}><path d={PETAL} fill={`url(#${id}pf)`}/><path d="M0 -15 L0 -44" stroke="#b56d06" strokeOpacity=".35" strokeWidth=".7"/></g>)}
    <circle r="18.5" fill="#3a1f08" opacity=".35"/>
    <circle r="17" fill={`url(#${id}c)`}/>
    {SEEDS.map((d,i)=><circle key={"s"+i} cx={d.x} cy={d.y} r={d.r} fill={d.light?"#9a6a2a":"#1f0f04"} opacity={d.light?.55:.7}/>)}
  </g>;
}
const useSvgId = () => "sf" + React.useId().replace(/[^a-zA-Z0-9]/g, "");
function Sunflower({size=40,className=""}){
  const id=useSvgId();
  return <svg className={"sunflower "+className} width={size} height={size} viewBox="-50 -50 100 100" aria-hidden="true"><SunflowerDefs id={id}/><FlowerHead id={id}/></svg>;
}
function SunflowerCorner({className=""}){
  const id=useSvgId();
  return <svg className={"sunflower-corner "+className} viewBox="0 0 220 220" aria-hidden="true">
    <SunflowerDefs id={id}/>
    <FlowerHead id={id} x={70} y={150} s={0.9} r={15}/><FlowerHead id={id} x={185} y={170} s={0.6} r={-20}/><FlowerHead id={id} x={150} y={70} s={1.3}/>
  </svg>;
}
function GoldDefs({id}){
  return <defs><linearGradient id={id+"g"} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff0b3"/><stop offset=".45" stopColor="#e2a52a"/><stop offset="1" stopColor="#9c6410"/></linearGradient></defs>;
}
function Rings({className=""}){
  const id=useSvgId();
  return <svg className={"blur-decor "+className} viewBox="0 0 120 100" aria-hidden="true"><GoldDefs id={id}/>
    <circle cx="45" cy="60" r="28" fill="none" stroke={`url(#${id}g)`} strokeWidth="7"/>
    <circle cx="76" cy="60" r="28" fill="none" stroke={`url(#${id}g)`} strokeWidth="7"/>
    <path d="M40 30 L45 26 L50 30Z" fill={`url(#${id}g)`}/><path d="M36 19 L41 13 L49 13 L54 19 L45 28Z" fill="#eaf4ff" stroke="#9fb8d8" strokeWidth="1"/>
  </svg>;
}
function Couple({className=""}){
  return <svg className={"blur-decor "+className} viewBox="0 0 120 120" aria-hidden="true" fill="#5a3a1c">
    <circle cx="38" cy="22" r="9"/><path d="M25 37 Q38 30 51 37 L53 72 L48 72 L47 114 L40 114 L38 80 L36 114 L29 114 L28 72 L23 72Z"/>
    <path d="M50 42 Q57 50 66 46" stroke="#5a3a1c" strokeWidth="5" strokeLinecap="round" fill="none"/>
    <circle cx="73" cy="24" r="8.5"/><path d="M65 22 Q73 10 81 22 Q92 55 100 82 Q86 50 79 30Z" opacity=".6"/>
    <path d="M66 37 Q73 32 80 37 L81 57 Q94 88 104 116 L48 116 Q57 88 65 57Z"/>
    <path d="M56 8 C52 2,44 6,50 12 L56 17 L62 12 C68 6,60 2,56 8Z" fill="#d9534f"/>
  </svg>;
}
const PHOTOS = Object.entries(import.meta.glob("./assets/galeria/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG,WEBP}", { eager:true, import:"default" })).sort(([a],[b])=>a.localeCompare(b)).map(([,src])=>src);
const VIDEOS = Object.entries(import.meta.glob("./assets/galeria/*.{mp4,webm,mov,MOV,MP4,WEBM}", { eager:true, import:"default" })).sort(([a],[b])=>a.localeCompare(b)).map(([,src])=>src);
const MOMENTS = [
  { eyebrow:"NUESTRA HISTORIA", text:"Dos caminos que Dios unió en uno solo", shape:"arch" },
  { eyebrow:"1 CORINTIOS 13:4", text:"El amor es paciente, es bondadoso", shape:"round" },
  { eyebrow:"PARA SIEMPRE", text:"Y así comienza nuestra historia juntos", shape:"arch" }
];
function PhotoMoment({i}) {
  const src=PHOTOS[i];
  if(!src)return null;
  const m=MOMENTS[i], extra=i===MOMENTS.length-1?PHOTOS.slice(MOMENTS.length):[];
  return <div className={"moment "+m.shape}>
    {i===MOMENTS.length-1&&<Couple className="bd-moment-couple"/>}
    <figure className="photo-frame"><img src={src} alt={`Paty y Miguel, foto ${i+1}`} loading="lazy"/></figure>
    <Sunflower size={40} className="moment-sf"/>
    <span className="moment-eyebrow">{m.eyebrow}</span>
    <p className="moment-text">{m.text}</p>
    {extra.length>0&&<div className="collage">{extra.map((s,k)=><img key={s} src={s} alt={`Paty y Miguel, foto ${MOMENTS.length+k+1}`} loading="lazy"/>)}</div>}
  </div>;
}
function VideoMoment({src,i}) {
  return <div className="moment">
    <Sunflower size={40} className="moment-sf"/>
    <span className="moment-eyebrow">EN VIDEO</span>
    <p className="moment-text">Pequeños momentos de nuestro día</p>
    <figure className="video-frame"><video ref={v=>{if(v)v.muted=true}} src={src} autoPlay muted loop playsInline preload="metadata"/></figure>
  </div>;
}
function EnvelopeSplash({onOpen}){
  const [opening,setOpening]=useState(false);
  function open(){if(opening)return;setOpening(true);setTimeout(onOpen,250);}
  return <div className={`envelope-splash ${opening?"opening":""}`}>
    <main className="scene" aria-label="Sobre de invitación">
      <img src={sobreImg} alt="Sobre amarillo con encaje y sello de girasol sobre tela clara" className="envelope-photo"/>
      <p className="initials" aria-label="P y M">P y M</p>
      <button className="seal-button" type="button" aria-label="Abrir el sobre" onClick={open}/>
      <p className="envelope-text">Toca el sello para abrir</p>
    </main>
  </div>;
}
function PublicInvite() {
  const [splashShown,setSplashShown]=useState(true);
  const [music,setMusic]=useState(false);
  const audioRef=useRef(null);
  function toggleMusic(){
    const a=audioRef.current;if(!a)return;
    if(music){a.pause();setMusic(false)}
    else a.play().then(()=>setMusic(true)).catch(()=>setMusic(false));
  }
  function addToCalendar(){
    const esc=t=>t.replace(/([,;\\])/g,"\\$1");
    const ics=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Paty y Miguel//Boda//ES","CALSCALE:GREGORIAN","METHOD:PUBLISH",
      "BEGIN:VEVENT","UID:boda-paty-miguel-misa","DTSTAMP:20261211T000000Z","DTSTART:20270320T133000","DTEND:20270320T150000",
      "SUMMARY:"+esc("Boda de Paty & Miguel - Ceremonia religiosa"),"LOCATION:"+esc(WEDDING.church),"END:VEVENT",
      "BEGIN:VEVENT","UID:boda-paty-miguel-recepcion","DTSTAMP:20261211T000000Z","DTSTART:20270320T153000","DTEND:20270320T230000",
      "SUMMARY:"+esc("Boda de Paty & Miguel - Recepción"),"LOCATION:"+esc(WEDDING.reception),"END:VEVENT",
      "END:VCALENDAR"].join("\r\n");
    const a=document.createElement("a");
    a.href=URL.createObjectURL(new Blob([ics],{type:"text/calendar;charset=utf-8"}));
    a.download="boda-paty-miguel.ics";a.click();URL.revokeObjectURL(a.href);
  }
  useEffect(()=>{
    const a=audioRef.current;if(!a||!music)return;
    const onVisibility=()=>{if(document.hidden)a.pause();else a.play().catch(()=>{})};
    document.addEventListener("visibilitychange",onVisibility);
    return()=>document.removeEventListener("visibilitychange",onVisibility);
  },[music]);
  const token=window.location.pathname.split("/").filter(Boolean).at(-1);
  const isInvite=window.location.pathname.startsWith("/invitacion/");
  return <main className="page">
    {splashShown&&<EnvelopeSplash onOpen={()=>setSplashShown(false)}/>}
    <header className={`hero ${splashShown?"hidden":""}`}>
      <SunflowerCorner className="tr"/><SunflowerCorner className="bl"/>
      <Rings className="bd-hero-rings"/><Couple className="bd-hero-couple"/>
      <div className="topline"><Sun size={19}/> CON LA BENDICIÓN DE DIOS Y NUESTRAS FAMILIAS</div>
      <div className="floral"><Sunflower size={56}/></div><p className="script">¡Nos casamos!</p>
      <h1>Paty <span>&</span><br/>Miguel</h1>
      <div className="goldline"></div><p className="date">{dateLabel}</p>
      <p className="intro">Hay momentos que se vuelven inolvidables cuando se comparten con las personas que queremos. Nos encantaría que nos acompañaras.</p>
      <Countdown/>
      <audio ref={audioRef} src={musicSrc} loop preload="auto"/>
      <div className="hero-actions">
        <button className="music" onClick={addToCalendar}><CalendarPlus size={16}/> Agregar al calendario</button>
        <button className="music" onClick={toggleMusic}>{music?<Volume2 size={16}/>:<VolumeX size={16}/>} Música {music?"activada":"desactivada"}</button>
      </div>
    </header>
    <PhotoMoment i={0}/>
    <section className="details">
      <Sunflower size={220} className="blur-decor bd-details-sf"/><Rings className="bd-details-rings"/>
      <div className="section-heading"><span>EL GRAN DÍA</span><h2>Nos encantará verte</h2><Sunflower size={34} className="sf-divider"/></div>
      <div className="event-grid">
        <article className="event"><CalendarDays/><h3>Ceremonia religiosa</h3><p>{dateLabel}</p><b>01:30 p.m</b><p>{WEDDING.church}</p><a href={mapUrl(WEDDING.church)} target="_blank" rel="noreferrer">Ver ubicación <MapPin size={14}/></a></article>
        <article className="event"><Heart/><h3>Recepción</h3><p>{dateLabel}</p><b>03:30 p.m</b><p>{WEDDING.reception}</p><a href={mapUrl(WEDDING.reception+", Hidalgo, México")} target="_blank" rel="noreferrer">Ver ubicación <MapPin size={14}/></a></article>
      </div>
      <PhotoMoment i={1}/>
      <div className="timeline"><h3>Itinerario</h3>{WEDDING.itinerary.map((x,i)=><div className="timeline-row" key={i}><b>{x.time}</b><span>{x.icon} {x.title}</span></div>)}</div>
      <div className="dress"><h3>Código de vestimenta</h3><p>¡Elige tu mejor atuendo y disfruta de nuestra celebración!</p><small className="dress-instructions">La vestimenta es libre. Únicamente les pedimos evitar el color blanco en vestidos y el azul rey en trajes.</small><p className="dress-thanks">¡Gracias por ayudarnos a hacer de este día algo especial!</p></div>
    </section>
    <PhotoMoment i={2}/>
    {VIDEOS.map((v,i)=><VideoMoment key={v} src={v} i={i}/>)}
    {isInvite&&<Invite token={token}/>}
    {!isInvite&&<section className="rsvp card"><Sunflower size={170} className="blur-decor bd-rsvp-sf"/><div className="eyebrow">CONFIRMACIÓN</div><h2>Confirma tu asistencia</h2><p>Para confirmar, abre el enlace personal que recibiste por WhatsApp.</p><div style={{display:"flex",gap:12,justifyContent:"center",flexWrap:"wrap"}}><a className="primary" href={waUrl(WEDDING.groomWhatsApp)} target="_blank" rel="noreferrer">Escribir a Miguel</a><a className="primary" href={waUrl(WEDDING.brideWhatsApp)} target="_blank" rel="noreferrer">Escribir a Paty</a></div></section>}
    <footer><Sunflower size={44}/><p>Con cariño, Paty & Mike</p><small>20 de marzo de 2027 · San Nicolás Ixmiquilpan, Hidalgo</small></footer>
  </main>;
}
function parseCsv(text){
  const rows=[];let row=[],field="",q=false;
  for(let i=0;i<text.length;i++){const c=text[i];
    if(q){if(c==='"'){if(text[i+1]==='"'){field+='"';i++}else q=false}else field+=c}
    else if(c==='"')q=true;
    else if(c===','){row.push(field);field=""}
    else if(c==='\n'||c==='\r'){if(c==='\r'&&text[i+1]==='\n')i++;row.push(field);rows.push(row);row=[];field=""}
    else field+=c}
  if(field||row.length){row.push(field);rows.push(row)}
  return rows.filter(r=>r.some(x=>x.trim()));
}
function Admin() {
  const [session,setSession]=useState(null),[email,setEmail]=useState(""),[password,setPassword]=useState(""),[guests,setGuests]=useState([]),[query,setQuery]=useState(""),[error,setError]=useState(""),[newName,setNewName]=useState(""),[max,setMax]=useState(1),[busy,setBusy]=useState(false),[csvBusy,setCsvBusy]=useState(false),[csvMsg,setCsvMsg]=useState("");
  useEffect(()=>{if(!supabase)return;supabase.auth.getSession().then(({data})=>setSession(data.session));const {data:{subscription}}=supabase.auth.onAuthStateChange((_e,s)=>setSession(s));return()=>subscription.unsubscribe()},[]);
  async function load(){if(!supabase)return;setBusy(true);const {data,error}=await supabase.from("guests").select("*").order("name");if(error)setError(error.message);else setGuests(data||[]);setBusy(false)}
  useEffect(()=>{if(session)load()},[session]);
  async function login(e){e.preventDefault();setError("");const {error}=await supabase.auth.signInWithPassword({email,password});if(error)setError(error.message)}
  async function addGuest(e){e.preventDefault();const token=crypto.randomUUID()+crypto.randomUUID().replaceAll("-","");const {error}=await supabase.from("guests").insert({name:newName.trim(),token,max_people:Number(max)});if(error){setError(error.message);return}setNewName("");setMax(1);load()}
  async function remove(id){if(!confirm("¿Eliminar esta invitación?"))return;const {error}=await supabase.from("guests").delete().eq("id",id);if(error)setError(error.message);load()}
  async function importCsv(e){
    const file=e.target.files?.[0];e.target.value="";if(!file)return;
    setError("");setCsvMsg("");setCsvBusy(true);
    const text=await file.text();
    const rows=parseCsv(text.replace(/^\uFEFF/,""));
    if(rows.length&&/nombre|name|invitado/i.test(rows[0][0]||""))rows.shift();
    const items=rows.map(r=>({name:String(r[0]||"").trim(),max_people:parseInt(r[1],10)||1}))
      .filter(x=>x.name).map(x=>({name:x.name.slice(0,160),token:crypto.randomUUID()+crypto.randomUUID().replaceAll("-",""),max_people:Math.min(20,Math.max(1,x.max_people))}));
    if(!items.length){setCsvBusy(false);setError("No se encontraron registros válidos. Usa columnas: nombre, número de personas.");return}
    const {error}=await supabase.from("guests").insert(items);
    setCsvBusy(false);
    if(error){setError(error.message);return}
    setCsvMsg(`${items.length} ${items.length===1?"invitación creada":"invitaciones creadas"} correctamente.`);load();
  }
  const filtered=guests.filter(g=>g.name.toLowerCase().includes(query.toLowerCase()));
  const yes=guests.filter(g=>g.rsvp_status==="yes"), no=guests.filter(g=>g.rsvp_status==="no"), pending=guests.filter(g=>!g.rsvp_status);
  const people=yes.reduce((s,g)=>s+(g.attendee_count||0),0), companions=yes.reduce((s,g)=>s+Math.max(0,(g.attendee_count||0)-1),0);
  function csv(){const rows=[["Invitado","Cupo","Estado","Asistentes","Acompañantes","Fecha respuesta","Enlace de invitación"],...guests.map(g=>[g.name,g.max_people,g.rsvp_status||"Pendiente",g.attendee_count||0,(g.companion_names||[]).join("; "),g.responded_at||"",`${siteUrl}/invitacion/${g.token}`])];const blob=new Blob(["\ufeff"+rows.map(r=>r.map(v=>'"'+String(v??"").replaceAll('"','""')+'"').join(",")).join("\n")],{type:"text/csv;charset=utf-8;"});const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="confirmaciones-boda.csv";a.click();URL.revokeObjectURL(a.href)}
  if(!supabase)return <main className="admin"><SetupNotice/><a href="/">Volver a invitación</a></main>;
  if(!session)return <main className="admin"><div className="admin-box"><Lock/><h1>Administración</h1><p>Acceso exclusivo para los novios.</p><form onSubmit={login}><label>Correo</label><input type="email" value={email} onChange={e=>setEmail(e.target.value)} required/><label>Contraseña</label><input type="password" value={password} onChange={e=>setPassword(e.target.value)} required/><button className="primary wide">Ingresar</button>{error&&<p className="error">{error}</p>}</form></div></main>;
  return <main className="admin"><header className="admin-head"><div><span className="eyebrow">PANEL PRIVADO</span><h1>Invitados</h1></div><button onClick={()=>supabase.auth.signOut()} className="ghost"><LogOut/> Salir</button></header>
    <div className="stats"><div><span>Invitaciones</span><b>{fmt(guests.length)}</b></div><div><span>Personas confirmadas</span><b>{fmt(people)}</b></div><div><span>Invitaciones sí</span><b>{fmt(yes.length)}</b></div><div><span>No asistirán</span><b>{fmt(no.length)}</b></div><div><span>Pendientes</span><b>{fmt(pending.length)}</b></div><div><span>Acompañantes</span><b>{fmt(companions)}</b></div></div>
    <div className="admin-box"><h2>Agregar invitado</h2><form className="add-form" onSubmit={addGuest}><input placeholder="Nombre del invitado o familia" value={newName} onChange={e=>setNewName(e.target.value)} required/><input type="number" min="1" max="20" value={max} onChange={e=>setMax(e.target.value)} aria-label="Cupo máximo"/><button className="primary"><Plus/> Agregar</button></form><p className="small">El cupo incluye al invitado principal.</p></div>
    <div className="admin-box"><h2>Carga masiva (CSV)</h2><p className="small">Sube un archivo CSV con dos columnas: <b>nombre del invitado o familia</b> y <b>número de personas</b> (opcional, por defecto 1). Se genera el enlace de invitación de cada registro automáticamente.</p>
      <label className="primary csv-upload" style={{cursor:"pointer",marginTop:14,display:"inline-flex"}}>{csvBusy?"Importando…":"Seleccionar archivo CSV"}<Upload size={15}/><input type="file" accept=".csv,text/csv" onChange={importCsv} disabled={csvBusy} style={{display:"none"}}/></label>
      {csvMsg&&<p className="feedback" role="status">{csvMsg}</p>}</div>
    <div className="admin-box"><div className="list-head"><h2>Lista de invitados</h2><button className="ghost" onClick={load}><RefreshCw/> Actualizar</button><button className="ghost" onClick={csv}><Download/> CSV</button></div><div className="search"><Search/><input placeholder="Buscar invitado…" value={query} onChange={e=>setQuery(e.target.value)}/></div>
    {busy?<p>Cargando…</p>:<div className="guest-list">{filtered.map(g=><div className="guest-row" key={g.id}><div><b>{g.name}</b><small>{g.rsvp_status==="yes"?"Confirmó":g.rsvp_status==="no"?"No asistirá":"Pendiente"} · Cupo {g.max_people} · Asistentes {g.attendee_count||0}</small><small className="url">{siteUrl}/invitacion/{g.token}</small><button className="text-btn" onClick={()=>navigator.clipboard.writeText(`${siteUrl}/invitacion/${g.token}`)}><Copy size={13}/> Copiar enlace</button></div><button className="delete" onClick={()=>remove(g.id)}>Eliminar</button></div>)}</div>}</div>
    {error&&<p className="error">{error}</p>}
  </main>;
}
export default function App(){const path=window.location.pathname;return path==="/admin"?<Admin/>:<PublicInvite/>;}
