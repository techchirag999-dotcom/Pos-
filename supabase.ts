import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://pcopefdlzekucfdeobjz.supabase.co';
const supabaseAnonKey = 'sb_publishable_moG9Njp28zZopIdaoFc8Bw_11HZbcyb';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);