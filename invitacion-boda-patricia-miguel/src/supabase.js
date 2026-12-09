import { createClient } from "@supabase/supabase-js";
const url = import.meta.env.MIKE_SUPABASE_URL;
const key = import.meta.env.MIKE_SUPABASE_ANON_KEY;
export const supabase = url && key && !url.includes("https://hzekkwwptdfyjqnzmidg.supabase.co") ? createClient(url, key) : null;
export const siteUrl = (import.meta.env.MIKE_PUBLIC_SITE_URL || window.location.origin).replace(/\/$/, "");
