import SharedBoards from '@/features/workspace/shared-boards';
export default async function JoinBoard({searchParams}){const {token}=await searchParams;return <SharedBoards inviteToken={typeof token==='string'?token:''}/>;}
