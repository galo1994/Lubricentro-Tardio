import { useState, useEffect } from "react";
import { createClient } from "@supabase/supabase-js";
import { SUPABASE_URL, SUPABASE_ANON_KEY } from "./config";

export const CLOUD =
  typeof SUPABASE_URL === "string" &&
  SUPABASE_URL.indexOf("http") === 0 &&
  SUPABASE_ANON_KEY.length > 20;

export const sb = CLOUD ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;

const CLIENT_ID =
  Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2);
const KEY = "tardio-erp-db";
const ROW = "main";

/* ---------- Respaldo local (siempre, también en modo nube) ---------- */
function localLoad(normalize, seed) {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return normalize(JSON.parse(raw));
  } catch (e) {}
  return normalize(seed);
}
function localSave(db) {
  try {
    localStorage.setItem(KEY, JSON.stringify(db));
  } catch (e) {}
}

/* ---------- Nube ---------- */
async function cloudLoad(seed, normalize) {
  try {
    const { data, error } = await sb
      .from("workspaces")
      .select("data")
      .eq("id", ROW)
      .maybeSingle();
    if (error) throw error;
    if (!data) {
      const { error: e2 } = await sb
        .from("workspaces")
        .upsert({ id: ROW, data: seed, rev: CLIENT_ID, updated_at: new Date().toISOString() });
      if (e2) throw e2;
      return normalize(seed);
    }
    return normalize(data.data);
  } catch (e) {
    console.error("Error al cargar de la nube, usando respaldo local:", e);
    return localLoad(normalize, seed);
  }
}

let saveTimer = null;
let pending = null;
function cloudSave(next) {
  localSave(next);
  pending = next;
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(async () => {
    const d = pending;
    pending = null;
    try {
      await sb
        .from("workspaces")
        .upsert({ id: ROW, data: d, rev: CLIENT_ID, updated_at: new Date().toISOString() });
    } catch (e) {
      console.error("Error al guardar en la nube:", e);
    }
  }, 350);
}

function cloudSubscribe(cb) {
  const ch = sb
    .channel("ws-" + ROW)
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table: "workspaces", filter: "id=eq." + ROW },
      (payload) => {
        const row = payload.new;
        if (row && row.rev !== CLIENT_ID && row.data) cb(row.data);
      }
    )
    .subscribe();
  return () => {
    try { sb.removeChannel(ch); } catch (e) {}
  };
}

/* ---------- Hook que usa la App ---------- */
export function useDb(seed, normalize) {
  const [db, setDb] = useState(null);
  useEffect(() => {
    let unsub = () => {};
    (async () => {
      if (CLOUD) {
        const data = await cloudLoad(seed, normalize);
        setDb(data);
        unsub = cloudSubscribe((incoming) => setDb(normalize(incoming)));
      } else {
        setDb(localLoad(normalize, seed));
      }
    })();
    return () => unsub();
  }, []);

  const update = (mutator) =>
    setDb((prev) => {
      const next = mutator(structuredClone(prev));
      if (CLOUD) cloudSave(next);
      else localSave(next);
      return next;
    });

  return { db, update };
}
