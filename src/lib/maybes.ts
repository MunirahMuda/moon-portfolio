import type { SupabaseClient } from '@supabase/supabase-js';

export type Maybe = {
    id: string;
    message: string;
    name: string | null;
    created_at: string;
};

export const MESSAGE_MAX = 200;
export const NAME_MAX = 40;
/** The constellation shows the newest maybes only, so the sky never grows too tall. */
export const MAX_SHOWN = 30;

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

/** False until the Supabase env vars are set (see .env.example). The section still renders, without the form. */
export const maybesEnabled = Boolean(url && key);

// Loaded on first use, so the Supabase library isn't part of the initial page download.
let client: Promise<SupabaseClient> | null = null;
const getClient = () =>
    (client ??= import('@supabase/supabase-js').then(({ createClient }) =>
        createClient(url!, key!, { auth: { persistSession: false } }),
    ));

/** Visible maybes, newest first. Notes you hide (approved = false) are filtered out by the database. */
export async function fetchMaybes(): Promise<Maybe[]> {
    const sb = await getClient();
    const { data, error } = await sb
        .from('maybes')
        .select('id, message, name, created_at')
        .order('created_at', { ascending: false })
        .limit(MAX_SHOWN);
    if (error) throw error;
    return data ?? [];
}

/** Why the database refused a note (see supabase/maybes.sql), or 'error' for anything else. */
export type SendProblem = 'link' | 'rude' | 'busy' | 'error';

export class SendError extends Error {
    problem: SendProblem;
    constructor(problem: SendProblem) {
        super(problem);
        this.problem = problem;
    }
}

export async function sendMaybe(message: string, name: string): Promise<Maybe> {
    const sb = await getClient();
    // Insert only, without reading the row back: that way sending never depends on the read rules.
    const { error } = await sb.from('maybes').insert({ message, name: name || null });
    if (error) {
        console.warn('[maybes] insert failed:', error.code, error.message, error.details ?? '', error.hint ?? '');
        const m = error.message ?? '';
        throw new SendError(m.includes('MAYBES_LINK') ? 'link' : m.includes('MAYBES_RUDE') ? 'rude' : m.includes('MAYBES_BUSY') ? 'busy' : 'error');
    }
    try {
        localStorage.setItem(LAST_KEY, String(Date.now()));
    } catch {
        /* private mode */
    }
    // Shown straight away; the database's real id replaces this on the next page load.
    const trimmedName = name.trim();
    return { id: `local-${Date.now()}`, message: message.trim(), name: trimmedName || null, created_at: new Date().toISOString() };
}

const LAST_KEY = 'moon:last-maybe';
export const COOLDOWN_MS = 60_000;

export function cooldownLeft() {
    try {
        return Math.max(0, COOLDOWN_MS - (Date.now() - Number(localStorage.getItem(LAST_KEY) ?? 0)));
    } catch {
        return 0;
    }
}
