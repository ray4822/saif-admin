// supabase-setup.js
const SUPABASE_URL = "https://flcgwhjjiehnxqmfhzol.supabase.co";
const SUPABASE_KEY = "sb_publishable_LIcQBg5EcHINZtLpmfMerw_3eaM9tOH"; // حط الـ Anon Key كاملة متاعك هنا

// أهم سطر: ربط العميل بـ window باش يشوفوه الملفات لخرين
window.supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);