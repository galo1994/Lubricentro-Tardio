// =====================================================================
//  Claves de tu proyecto Supabase (Project Settings → API).
//  La "anon key" es pública por diseño; la seguridad la dan las reglas
//  que creaste en el SQL. Si dejas los valores vacíos, la app funciona
//  en modo LOCAL (solo este dispositivo, sin nube).
// =====================================================================
export const SUPABASE_URL =
  import.meta.env.VITE_SUPABASE_URL || "https://wzvjmhvxucawposzmlva.supabase.co";

export const SUPABASE_ANON_KEY =
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Ind6dmptaHZ4dWNhd3Bvc3ptbHZhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODE3Mjk2NDQsImV4cCI6MjA5NzMwNTY0NH0.qPQg5CRsde9JSaU5PJKPtpEhpDVJZdq9lqF8nRS60nM";
