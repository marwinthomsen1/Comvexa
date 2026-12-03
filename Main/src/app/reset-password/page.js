import Recovery from '@/features/auth/recovery';
export const metadata={title:'Reset your password — Comvexa',referrer:'no-referrer',robots:{index:false,follow:false}};
export default async function ResetPassword({searchParams}){const params=await searchParams;return <Recovery token={typeof params.token_hash==='string'?params.token_hash:''}/>;}
