import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = "https://uprtacildaapshxbgjwy.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_cEowuTr81CaPzSuBMa-qsQ_ncRV4HwP";

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
