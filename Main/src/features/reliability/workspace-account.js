import {headers} from 'next/headers';
import {redirect} from 'next/navigation';
import {MembershipProvider} from '@/features/billing/membership-provider';
import AccountSync from './account-sync';
import Activity from '@/features/admin/activity';

export default async function WorkspaceAccount({children}){
 // Proxy overwrites this header only after verifying the session with Supabase.
 const value=(await headers()).get('x-comvexa-verified-user');
 const user=value?JSON.parse(value):null;
 if(!user?.id)redirect('/login');
 return <MembershipProvider><Activity kind="active"/><AccountSync initialUser={user}>{children}</AccountSync></MembershipProvider>;
}
