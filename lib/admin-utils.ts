import { supabase } from '../supabase';

type VerifyResult = {
  success: boolean;
  admin?: { id: number; email: string; role?: string } | null;
  error?: string;
};

/**
 * verifyAdminAuth
 * - Verifies admin credentials against Supabase admins table
 */
export async function verifyAdminAuth(
  email: string,
  password: string,
  adminId: number,
  pin: string,
  walletAddress?: string
): Promise<VerifyResult> {
  try {
    // Query admins table for matching record
    const { data: admin, error } = await supabase
      .from('admins')
      .select('id, email, password, pin, wallet_address, is_active, role')
      .eq('id', adminId)
      .eq('email', email.toLowerCase())
      .eq('is_active', true)
      .single();

    if (error || !admin) {
      return { success: false, error: 'Invalid credentials or admin not found.' };
    }

    // Verify password (in production, compare hashed passwords)
    if (admin.password !== password) {
      return { success: false, error: 'Invalid password.' };
    }

    // Verify PIN
    if (admin.pin !== pin) {
      return { success: false, error: 'Invalid PIN.' };
    }

    // Verify wallet address if provided
    if (walletAddress && admin.wallet_address) {
      if (admin.wallet_address.toLowerCase() !== walletAddress.toLowerCase()) {
        return { success: false, error: 'Wallet address mismatch.' };
      }
    }

    // Create Supabase Auth session so RLS sees authenticated role
    const { error: authError } = await supabase.auth.signInWithPassword({
      email: email.toLowerCase(),
      password,
    });

    if (authError) {
      return { success: false, error: `Supabase Auth login failed: ${authError.message}` };
    }

    return { 
      success: true, 
      admin: { 
        id: admin.id, 
        email: admin.email,
        role: admin.role 
      } 
    };
  } catch (err: any) {
    console.error('Admin auth error:', err);
    return { success: false, error: 'Authentication failed.' };
  }
}

export async function getCurrentAdminUser(): Promise<{ id: number; role: string; email?: string } | null> {
  try {
    // Get current Supabase user
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return null;

    // Try to find matching admin by email
    const { data: admin, error } = await supabase
      .from('admins')
      .select('id, email, role, is_active')
      .eq('email', user.email?.toLowerCase())
      .eq('is_active', true)
      .single();

    if (error || !admin) {
      // Fallback for dev/testing - return mock admin
      return { id: 1, role: 'admin', email: user.email || 'dev@local' };
    }

    return { 
      id: admin.id, 
      role: admin.role, 
      email: admin.email 
    };
  } catch (err) {
    console.error('Error getting current admin:', err);
    // Fallback for dev/testing
    return { id: 1, role: 'admin', email: 'dev@local' };
  }
}

export function isAdmin(user: { id?: number; role?: string } | null) {
  return !!user && user.role === 'admin';
}

export default { verifyAdminAuth, getCurrentAdminUser, isAdmin };
