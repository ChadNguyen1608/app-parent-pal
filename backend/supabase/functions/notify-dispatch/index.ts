import { handle } from '../_shared/api.ts';
import { notifyDeps } from '../_shared/supabase.ts';
import { run } from './handler.ts';
Deno.serve(handle(notifyDeps, run));
