import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = url && anonKey ? createClient(url, anonKey) : null;
export const demoMode = !supabase;

export const registerUserInPublicTable = async (id: string, username: string) => {
  if (!supabase) return;
  const { error } = await supabase.from('users').upsert({ id, username }, { onConflict: 'id' });
  if (error) throw error;
};

export interface Progress { userid: string; topickey: string; score: number; }
const key = 'hackmate-demo-progress-v1';
export function demoProgress(): Progress[] {
  try {
    const data = JSON.parse(localStorage.getItem(key) || '[]');
    return Array.isArray(data) ? data.filter(row => row?.userid === 'demo' && typeof row.topickey === 'string' && typeof row.score === 'number') : [];
  } catch { return []; }
}
export async function readProgress(userid: string): Promise<Progress[]> {
  if (!supabase) return demoProgress();
  const { data, error } = await supabase.from('mastery').select('userid,topickey,score').eq('userid', userid);
  if (error) throw error;
  return data || [];
}
export async function saveProgress(userid: string, topickey: string, score: number) {
  if (!supabase) {
    const saved = demoProgress();
    const previousScore = saved.find(row => row.topickey === topickey)?.score ?? 0;
    const rows = saved.filter(row => row.topickey !== topickey);
    localStorage.setItem(key, JSON.stringify([...rows, { userid, topickey, score: Math.max(previousScore, score) }]));
    return;
  }
  const { error } = await supabase.from('mastery').upsert({ userid, topickey, score }, { onConflict: 'userid,topickey' });
  if (error) throw error;
}
