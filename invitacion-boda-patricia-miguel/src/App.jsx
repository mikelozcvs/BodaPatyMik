import React, { useEffect, useMemo, useRef, useState } from "react";
import { supabase, siteUrl } from "./supabase";
import musicSrc from "./assets/musica/Innerbloom.mp3";
import { Sun, MapPin, CalendarDays, Clock, Music2, VolumeX, Volume2, Heart, Lock, Users, CheckCircle2, XCircle, Download, Plus, Search, Copy, LogOut, RefreshCw, ChevronLeft, ChevronRight } from "lucide-react";

const WEDDING = {
  bride: "Patricia Dajui Donghu",
  groom: "Miguel Angel Lozano Acosta",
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
    { time: "13:30", title: "Ceremonia religiosa", place: "Iglesia de San Nicolás" },
    { time: "15:30", title: "Recepción de invitados", place: "Rancho La Purísima" },
    { time: "16:00", title: "Música en vivo y Comida", place: "Rancho La Purísima" },
    { time: "19:00", title: "Vals de los novios", place: "Rancho La Purísima" },
    { time: "20:00", title: "Fiesta hasta el amanecer", place: "Rancho La Purísima" }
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
  useEffect(()=>{const t=setInterval(()=>setNow(Date.now()),60000);return()=>clearInterval(t)},[]);
  const diff = Math.max(0,new Date(WEDDING.date+"T13:30:00").getTime()-now);
  const days=Math.floor(diff/86400000), hours=Math.floor(diff%86400000/3600000), mins=Math.floor(diff%3600000/60000);
  return <div className="countdown">{[[days,"días"],[hours,"horas"],[mins,"minutos"]].map(([n,l])=><div key={l}><strong>{n}</strong><span>{l}</span></div>)}</div>;
}
function Invite({token}) {
  const [guest,setGuest]=useState(null), [status,setStatus]=useState("loading"), [attending,setAttending]=useState("yes"), [count,setCount]=useState(1), [names,setNames]=useState(""), [notes,setNotes]=useState(""), [saving,setSaving]=useState(false), [message,setMessage]=useState("");
  useEffect(()=>{let live=true;(async()=>{
    if(!supabase){setStatus("setup");return}
    const {data,error}=await supabase.functions.invoke("rsvp",{body:{action:"get",token}});
    if(!live)return;
    if(error||!data?.guest){setStatus("invalid");return}
    setGuest(data.guest);setCount(1);setStatus("ready");
    if(data.guest.rsvp_status==="yes"){setAttending("yes");setCount(data.guest.attendee_count||1);setNames((data.guest.companion_names||[]).join(", "));setNotes(data.guest.notes||"")}
    if(data.guest.rsvp_status==="no")setAttending("no");
  })();return()=>{live=false}},[token]);
  async function submit(e){e.preventDefault();setSaving(true);setMessage("");
    const {data,error}=await supabase.functions.invoke("rsvp",{body:{action:"submit",token,status:attending,attendee_count:attending==="yes"?Number(count):0,companion_names:attending==="yes"?names.split(",").map(x=>x.trim()).filter(Boolean):[],notes}});
    setSaving(false);if(error||!data?.ok){setMessage(data?.error||"No se pudo guardar. Intenta nuevamente.");return}
    setMessage("¡Gracias! Tu respuesta quedó registrada.");setGuest({...guest,rsvp_status:attending,attendee_count:attending==="yes"?Number(count):0});
  }
  if(status==="loading")return <p className="center">Cargando tu invitación…</p>;
  if(status==="setup")return <SetupNotice/>;
  if(status==="invalid")return <div className="notice"><h2>Invitación no encontrada</h2><p>Verifica que el enlace sea correcto o comunícate con los novios.</p></div>;
  return <section className="rsvp card" id="confirmar"><div className="eyebrow">INVITACIÓN PERSONAL</div><h2>¡Hola, {guest.name}!</h2><p>Nos encantaría compartir contigo este día tan especial. Estás cordialmente invitado(a) a nuestra boda.</p><p className="small">Tu invitación contempla hasta <b>{guest.max_people}</b> {guest.max_people===1?"persona":"personas"}.</p>
    <form onSubmit={submit}>
      <label>¿Nos acompañarás?</label><div className="choice"><button type="button" className={attending==="yes"?"selected":""} onClick={()=>setAttending("yes")}><CheckCircle2/> Sí, asistiré</button><button type="button" className={attending==="no"?"selected":""} onClick={()=>setAttending("no")}><XCircle/> No podré asistir</button></div>
      {attending==="yes"&&<><label htmlFor="count">Número total de asistentes (incluyéndote)</label><select id="count" value={count} onChange={e=>setCount(Number(e.target.value))}>{Array.from({length:guest.max_people},(_,i)=><option key={i} value={i+1}>{i+1}</option>)}</select><label htmlFor="names">Nombres de acompañantes (separados por coma)</label><input id="names" value={names} onChange={e=>setNames(e.target.value)} placeholder="Nombre de acompañante(s)"/><small>No es necesario escribir tu propio nombre.</small></>}
      <label htmlFor="notes">Mensaje para los novios (opcional)</label><textarea id="notes" value={notes} onChange={e=>setNotes(e.target.value)} rows="3" placeholder="Escribe un mensaje…"/>
      <button className="primary wide" disabled={saving}>{saving?"Guardando…":"Enviar confirmación"}</button>
      {message&&<p className="feedback" role="status">{message}</p>}
    </form><p className="small center">Fecha límite para confirmar: {new Date(WEDDING.rsvpDeadline+"T12:00:00").toLocaleDateString("es-MX",{day:"numeric",month:"long",year:"numeric"})}</p>
  </section>;
}
const PHOTOS = Object.entries(import.meta.glob("./assets/galeria/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG,WEBP}", { eager:true, import:"default" })).sort(([a],[b])=>a.localeCompare(b)).map(([,src])=>src);
function Gallery() {
  const trackRef=useRef(null);
  if(!PHOTOS.length)return null;
  const scroll=dir=>{const t=trackRef.current;t.scrollBy({left:dir*t.clientWidth,behavior:"smooth"})};
  return <section className="gallery">
    <div className="section-heading"><span>NUESTRA HISTORIA</span><h2>Galería</h2><i>✿</i></div>
    <div className="carousel">
      <button className="carousel-btn prev" onClick={()=>scroll(-1)} aria-label="Foto anterior"><ChevronLeft/></button>
      <div className="carousel-track" ref={trackRef}>{PHOTOS.map((src,i)=><img key={src} src={src} alt={`Foto ${i+1}`} loading="lazy"/>)}</div>
      <button className="carousel-btn next" onClick={()=>scroll(1)} aria-label="Foto siguiente"><ChevronRight/></button>
    </div>
  </section>;
}
function PublicInvite() {
  const [music,setMusic]=useState(false);
  const audioRef=useRef(null);
  function toggleMusic(){
    const a=audioRef.current;if(!a)return;
    if(music){a.pause();setMusic(false)}
    else a.play().then(()=>setMusic(true)).catch(()=>setMusic(false));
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
    <header className="hero">
      <div className="topline"><Sun size={19}/> CON LA BENDICIÓN DE DIOS Y NUESTRAS FAMILIAS</div>
      <div className="floral">✿</div><p className="script">¡Nos casamos!</p>
      <h1>Patricia <span>&</span><br/>Miguel Angel</h1>
      <div className="goldline"></div><p className="date">{dateLabel}</p>
      <p className="intro">Hay momentos que se vuelven inolvidables cuando se comparten con las personas que queremos. Nos encantaría que nos acompañaras.</p>
      <Countdown/>
      <audio ref={audioRef} src={musicSrc} loop preload="auto"/>
      <button className="music" onClick={toggleMusic}>{music?<Volume2 size={16}/>:<VolumeX size={16}/>} Música {music?"activada":"desactivada"}</button>
    </header>
    <section className="details">
      <div className="section-heading"><span>EL GRAN DÍA</span><h2>Nos encantará verte</h2><i>✿</i></div>
      <div className="event-grid">
        <article className="event"><CalendarDays/><h3>Ceremonia religiosa</h3><p>{dateLabel}</p><b>01:30 p.m</b><p>{WEDDING.church}</p><a href={mapUrl(WEDDING.church)} target="_blank" rel="noreferrer">Ver ubicación <MapPin size={14}/></a></article>
        <article className="event"><Heart/><h3>Recepción</h3><p>{dateLabel}</p><b>03:30 p.m</b><p>{WEDDING.reception}</p><a href={mapUrl(WEDDING.reception+", Hidalgo, México")} target="_blank" rel="noreferrer">Ver ubicación <MapPin size={14}/></a></article>
      </div>
      <div className="timeline"><h3>Itinerario</h3>{WEDDING.itinerary.map((x,i)=><div className="timeline-row" key={i}><b>{x.time}</b><span>{x.title}<small>{x.place}</small></span></div>)}</div>
      <div className="dress"><h3>Código de vestimenta</h3><p>{WEDDING.dressCode}</p><small>Los detalles adicionales se actualizarán aquí.</small></div>
    </section>
    <Gallery/>
    {isInvite&&<Invite token={token}/>}
    {!isInvite&&<section className="rsvp card"><div className="eyebrow">CONFIRMACIÓN</div><h2>Confirma tu asistencia</h2><p>Para confirmar, abre el enlace personal que recibiste por WhatsApp.</p><div style={{display:"flex",gap:12,justifyContent:"center",flexWrap:"wrap"}}><a className="primary" href={waUrl(WEDDING.groomWhatsApp)} target="_blank" rel="noreferrer">Escribir a Miguel</a><a className="primary" href={waUrl(WEDDING.brideWhatsApp)} target="_blank" rel="noreferrer">Escribir a Paty</a></div></section>}
    <footer><Sun/><p>Con cariño, Paty & Mike</p><small>20 de marzo de 2027 · San Nicolás Ixmiquilpan, Hidalgo</small></footer>
  </main>;
}
function Admin() {
  const [session,setSession]=useState(null),[email,setEmail]=useState(""),[password,setPassword]=useState(""),[guests,setGuests]=useState([]),[query,setQuery]=useState(""),[error,setError]=useState(""),[newName,setNewName]=useState(""),[max,setMax]=useState(1),[busy,setBusy]=useState(false);
  useEffect(()=>{if(!supabase)return;supabase.auth.getSession().then(({data})=>setSession(data.session));const {data:{subscription}}=supabase.auth.onAuthStateChange((_e,s)=>setSession(s));return()=>subscription.unsubscribe()},[]);
  async function load(){if(!supabase)return;setBusy(true);const {data,error}=await supabase.from("guests").select("*").order("name");if(error)setError(error.message);else setGuests(data||[]);setBusy(false)}
  useEffect(()=>{if(session)load()},[session]);
  async function login(e){e.preventDefault();setError("");const {error}=await supabase.auth.signInWithPassword({email,password});if(error)setError(error.message)}
  async function addGuest(e){e.preventDefault();const token=crypto.randomUUID()+crypto.randomUUID().replaceAll("-","");const {error}=await supabase.from("guests").insert({name:newName.trim(),token,max_people:Number(max)});if(error){setError(error.message);return}setNewName("");setMax(1);load()}
  async function remove(id){if(!confirm("¿Eliminar esta invitación?"))return;const {error}=await supabase.from("guests").delete().eq("id",id);if(error)setError(error.message);load()}
  const filtered=guests.filter(g=>g.name.toLowerCase().includes(query.toLowerCase()));
  const yes=guests.filter(g=>g.rsvp_status==="yes"), no=guests.filter(g=>g.rsvp_status==="no"), pending=guests.filter(g=>!g.rsvp_status);
  const people=yes.reduce((s,g)=>s+(g.attendee_count||0),0), companions=yes.reduce((s,g)=>s+Math.max(0,(g.attendee_count||0)-1),0);
  function csv(){const rows=[["Invitado","Cupo","Estado","Asistentes","Acompañantes","Fecha respuesta"],...guests.map(g=>[g.name,g.max_people,g.rsvp_status||"Pendiente",g.attendee_count||0,(g.companion_names||[]).join("; "),g.responded_at||""])];const blob=new Blob(["\ufeff"+rows.map(r=>r.map(v=>'"'+String(v??"").replaceAll('"','""')+'"').join(",")).join("\n")],{type:"text/csv;charset=utf-8;"});const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="confirmaciones-boda.csv";a.click();URL.revokeObjectURL(a.href)}
  if(!supabase)return <main className="admin"><SetupNotice/><a href="/">Volver a invitación</a></main>;
  if(!session)return <main className="admin"><div className="admin-box"><Lock/><h1>Administración</h1><p>Acceso exclusivo para los novios.</p><form onSubmit={login}><label>Correo</label><input type="email" value={email} onChange={e=>setEmail(e.target.value)} required/><label>Contraseña</label><input type="password" value={password} onChange={e=>setPassword(e.target.value)} required/><button className="primary wide">Ingresar</button>{error&&<p className="error">{error}</p>}</form></div></main>;
  return <main className="admin"><header className="admin-head"><div><span className="eyebrow">PANEL PRIVADO</span><h1>Invitados</h1></div><button onClick={()=>supabase.auth.signOut()} className="ghost"><LogOut/> Salir</button></header>
    <div className="stats"><div><span>Invitaciones</span><b>{fmt(guests.length)}</b></div><div><span>Personas confirmadas</span><b>{fmt(people)}</b></div><div><span>Invitaciones sí</span><b>{fmt(yes.length)}</b></div><div><span>No asistirán</span><b>{fmt(no.length)}</b></div><div><span>Pendientes</span><b>{fmt(pending.length)}</b></div><div><span>Acompañantes</span><b>{fmt(companions)}</b></div></div>
    <div className="admin-box"><h2>Agregar invitado</h2><form className="add-form" onSubmit={addGuest}><input placeholder="Nombre del invitado o familia" value={newName} onChange={e=>setNewName(e.target.value)} required/><input type="number" min="1" max="20" value={max} onChange={e=>setMax(e.target.value)} aria-label="Cupo máximo"/><button className="primary"><Plus/> Agregar</button></form><p className="small">El cupo incluye al invitado principal.</p></div>
    <div className="admin-box"><div className="list-head"><h2>Lista de invitados</h2><button className="ghost" onClick={load}><RefreshCw/> Actualizar</button><button className="ghost" onClick={csv}><Download/> CSV</button></div><div className="search"><Search/><input placeholder="Buscar invitado…" value={query} onChange={e=>setQuery(e.target.value)}/></div>
    {busy?<p>Cargando…</p>:<div className="guest-list">{filtered.map(g=><div className="guest-row" key={g.id}><div><b>{g.name}</b><small>{g.rsvp_status==="yes"?"Confirmó":g.rsvp_status==="no"?"No asistirá":"Pendiente"} · Cupo {g.max_people} · Asistentes {g.attendee_count||0}</small><small className="url">{siteUrl}/invitacion/{g.token}</small><button className="text-btn" onClick={()=>navigator.clipboard.writeText(`${siteUrl}/invitacion/${g.token}`)}><Copy size={13}/> Copiar enlace</button></div><button className="delete" onClick={()=>remove(g.id)}>Eliminar</button></div>)}</div>}</div>
    {error&&<p className="error">{error}</p>}
  </main>;
}
export default function App(){const path=window.location.pathname;return path==="/admin"?<Admin/>:<PublicInvite/>;}
