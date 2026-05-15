import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

// Use service_role key for secure backend access
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function POST(request: Request) {
  const { email, adminId, pin, password, walletAddress } = await request.json();

  const { data, error } = await supabase.rpc('verify_admin_login', {
    p_email: email,
    p_admin_id: adminId,
    p_pin: pin,
    p_password: password,
    p_wallet_address: walletAddress,
  });

  if (error || !data || data.length === 0) {
    return NextResponse.json({ success: false, error: 'Invalid credentials' }, { status: 401 });
  }

  const user = data[0];
  if (user.role !== 'admin' && user.role !== 'moderator') {
    return NextResponse.json({ success: false, error: 'Unauthorized role' }, { status: 403 });
  }

  return NextResponse.json({ success: true, user });
}
