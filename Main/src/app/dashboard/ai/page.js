import {FeatureGate} from '@/features/billing/membership-provider';
import AIWriting from '@/features/workspace/ai-writing';
export const metadata={title:'AI writing — Comvexa Beta'};
export default function AIPage(){return <FeatureGate feature="ai"><AIWriting/></FeatureGate>;}
