import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const json = (body: unknown, status=200) => new Response(JSON.stringify(body), { status, headers: {...cors,"Content-Type":"application/json"} });
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", {headers:cors});
  if (req.method !== "POST") return json({error:"Método no permitido"},405);
  try {
    const body = await req.json();
    const token = typeof body.token === "string" ? body.token : "";
    if (!/^[a-f0-9-]{32,80}$/i.test(token)) return json({error:"Enlace inválido"},400);
    const db = createClient(Deno.env.get("MIKE_SUPABASE_URL")!, Deno.env.get("MIKE_SERVICE_ROLE_KEY")!);
    const {data:guest,error} = await db.from("guests").select("id,name,max_people,rsvp_status,attendee_count,companion_names,notes").eq("token",token).maybeSingle();
    console.log("[guests query]", { token, guest, error });
    if(error || !guest) return json({error:"Invitación no encontrada"},404);
    if(body.action==="get") return json({guest});
    if(body.action!=="submit") return json({error:"Acción inválida"},400);
    if(new Date().toISOString().slice(0,10) > "2027-03-01") return json({error:"El periodo de confirmación ha terminado"},403);
    if(!["yes","no"].includes(body.status)) return json({error:"Respuesta inválida"},400);
    const count = body.status==="yes" ? Number(body.attendee_count) : 0;
    if(body.status==="yes" && (!Number.isInteger(count) || count<1 || count>guest.max_people)) return json({error:"El número de asistentes supera el cupo autorizado"},400);
    const names = Array.isArray(body.companion_names) ? body.companion_names.filter((x:unknown)=>typeof x==="string").slice(0,19).map((x:string)=>x.trim().slice(0,120)) : [];
    if(body.status==="yes" && names.length > Math.max(0,count-1)) return json({error:"Hay más nombres de acompañantes que lugares confirmados"},400);
    const notes = typeof body.notes==="string" ? body.notes.slice(0,1000) : "";
    const {error:updateError} = await db.from("guests").update({rsvp_status:body.status,attendee_count:count,companion_names:body.status==="yes"?names:[],notes,responded_at:new Date().toISOString()}).eq("id",guest.id);
    if(updateError) return json({error:"No se pudo guardar la respuesta"},500);
    return json({ok:true});
  } catch { return json({error:"Solicitud inválida"},400); }
});
