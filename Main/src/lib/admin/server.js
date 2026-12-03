import 'server-only';
import {authClient,verifiedUser} from '@/lib/auth/server';
import {billingAdmin} from '@/lib/billing/server';
export async function adminSession(){
 const client=await authClient();if(!client)return null;
 const user=await verifiedUser(client),email=(process.env.COMVEXA_ADMIN_EMAIL||'comvexa1@gmail.com').trim().toLowerCase();
 if(!user?.email_confirmed_at||user.email?.toLowerCase()!==email)return null;
 const secret=process.env.COMVEXA_SUPABASE_SECRET_KEY||process.env.SUPABASE_SERVICE_ROLE_KEY;
 if(!secret)throw Error('The account service is not configured.');
 return {user,admin:billingAdmin(secret)};
}
