import {adminSession} from '@/lib/admin/server';
import {privateJSON} from '@/lib/auth/server';

export async function GET(request){
 try{
  const session=await adminSession();if(!session)return privateJSON({error:'Administrator access required.'},403);
  const page=Math.max(1,Math.min(10000,Number(new URL(request.url).searchParams.get('page'))||1));
  const {data,error}=await session.admin.auth.admin.listUsers({page,perPage:50});if(error)throw error;
  const [views,active]=await Promise.all([
   session.admin.from('admin_page_views').select('views'),
   session.admin.from('admin_activity').select('user_id',{count:'exact',head:true}).gte('last_seen',new Date(Date.now()-5*60000).toISOString())
  ]);
  const users=data.users.map(u=>({id:u.id,email:u.email||'',name:typeof u.user_metadata?.display_name==='string'?u.user_metadata.display_name:'',created:u.created_at,lastSignIn:u.last_sign_in_at||null,confirmed:!!u.email_confirmed_at}));
  return privateJSON({users,total:typeof data.total==='number'?data.total:null,page,hasNext:!!data.nextPage,views:views.error?null:views.data.reduce((sum,row)=>sum+Number(row.views),0),active:active.error?null:active.count});
 }catch{return privateJSON({error:'Administrator data is unavailable. Check your account service configuration.'},503);}
}
