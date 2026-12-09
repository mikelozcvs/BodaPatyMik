# Invitación digital — Patricia & Miguel Ángel

Proyecto React + Vite + Supabase. Incluye invitación pública, enlace individual por invitado, formulario RSVP, panel privado y exportación CSV.

## Datos precargados
- Novios: Patricia Dajui Donghu y Miguel Angel Lozano Acosta
- Fecha: 20 de marzo de 2027
- Misa: 13:30
- Iglesia: San Nicolás, Ixmiquilpan, Hidalgo, México
- Recepción: Rancho La Purísima
- Estilo: elegante, crema, verde y dorado con detalles florales.

Los datos de dirección exacta del salón, horario de recepción, itinerario completo, vestimenta y fecha límite son configurables en `src/App.jsx` y `supabase/functions/rsvp/index.ts`.

## 1. Requisitos
- Node.js 20 o superior
- Cuenta gratuita de Supabase
- Cuenta gratuita de Vercel (o Netlify/Cloudflare Pages)

## 2. Configurar Supabase
1. Crea un proyecto en https://supabase.com.
2. Abre SQL Editor y ejecuta todo `supabase/schema.sql`.
3. En Authentication > Users, crea el usuario administrador con tu correo y contraseña.
4. Copia el UUID del usuario creado.
5. En SQL Editor ejecuta, reemplazando el UUID:
   `insert into public.admin_users(user_id) values ('UUID-DEL-USUARIO');`
6. En Project Settings > API copia Project URL y anon/public key.
7. En Edge Functions, despliega la función `rsvp` incluida en `supabase/functions/rsvp`.
8. Configura la variable secreta `SUPABASE_SERVICE_ROLE_KEY` para la Edge Function con la service_role key del proyecto. NUNCA la pongas en el frontend.
9. Desactiva Verify JWT para la función `rsvp`, porque el endpoint público usa tokens individuales y aplica validación propia.

Comando opcional con Supabase CLI desde la raíz:
```
supabase login
supabase link --project-ref TU_PROJECT_REF
supabase functions deploy rsvp --no-verify-jwt
```
Después configura el secreto:
```
supabase secrets set SUPABASE_SERVICE_ROLE_KEY=TU_SERVICE_ROLE_KEY
```
La URL y anon key se configuran en el frontend; la service role key solo en Supabase.

## 3. Ejecutar localmente
```
npm install
cp .env.example .env
```
Edita `.env`:
```
VITE_SUPABASE_URL=https://TU-PROYECTO.supabase.co
VITE_SUPABASE_ANON_KEY=TU_ANON_PUBLIC_KEY
VITE_PUBLIC_SITE_URL=http://localhost:5173
```
Luego:
```
npm run dev
```
Abre la URL local indicada por Vite.

## 4. Publicar
1. Sube el proyecto a un repositorio privado de GitHub.
2. En Vercel importa el repositorio.
3. Agrega las variables `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` y `VITE_PUBLIC_SITE_URL`.
4. Publica. Configura `VITE_PUBLIC_SITE_URL` con el dominio final y vuelve a desplegar.
5. El archivo `vercel.json` permite que las rutas personalizadas carguen la aplicación.

## 5. Administrar invitados
1. Abre `https://TU-SITIO.vercel.app/admin`.
2. Inicia sesión con el usuario creado en Supabase.
3. Agrega nombre y cupo máximo de personas.
4. Copia el enlace individual y envíalo por WhatsApp.
5. El panel mostrará estados y asistentes. Usa CSV para abrir la lista en Excel.

## 6. PDF
El PDF puede servir como invitación visual descargable, pero no es un sistema confiable para registrar datos en la nube por sí solo. Comparte el enlace web personal dentro del PDF o WhatsApp para que el RSVP quede almacenado.

## Seguridad y notas importantes
- Nunca publiques la `service_role` key ni la contraseña de administrador.
- La tabla `guests` no permite lectura anónima directa; la Edge Function valida el token individual.
- Las estadísticas solo están disponibles tras iniciar sesión como administrador.
- Los enlaces son credenciales tipo bearer: quien tenga el enlace puede responder esa invitación. No los publiques en redes.
- La fecha límite está fijada inicialmente al 1 de marzo de 2027. Ajusta en `supabase/functions/rsvp/index.ts` si desean otra.
- Antes de enviar invitaciones reales, prueba con una invitación de prueba y verifica cupos, edición, no asistencia, exportación y permisos.
- Configura respaldos del proyecto de Supabase y conserva exportaciones CSV periódicas.
- El formulario actual limita el número de acompañantes a los lugares confirmados y el backend vuelve a validar el cupo.
- El sistema es un proyecto preparado para configurar y publicar; no está desplegado ni conectado a una cuenta de Supabase por ustedes.
