// src/lib/supabase/admin.ts
// عميل Supabase الإداري بصلاحيات كاملة (Service Role)
// تنبيه أمني صارم: يُستخدم فقط داخل دوال الخادم (Server Actions & Route Handlers)
// ولا يُسمح باستيراده أو استخدامه في المتصفح مطلقاً

import { createClient } from '@supabase/supabase-js';

export function createAdminClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceRoleKey) {
    // في بيئة التطوير المحلية قبل ربط Supabase، يمكن إرجاع عميل بمفاتيح بديلة لمنع التوقف أثناء البناء
    return createClient(
      supabaseUrl || 'https://placeholder.supabase.co',
      serviceRoleKey || 'placeholder-service-role-key',
      {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
        },
      }
    );
  }

  return createClient(supabaseUrl, serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}
