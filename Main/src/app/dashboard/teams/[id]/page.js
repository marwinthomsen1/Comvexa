import Whiteboard from '@/features/whiteboard/whiteboard';
export default async function SharedBoardPage({params}){const {id}=await params;return <Whiteboard sharedId={id}/>;}
