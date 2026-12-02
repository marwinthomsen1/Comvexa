import {FeatureGate} from '@/features/billing/membership-provider';
import ImportStudio from '@/features/formats/import-studio';
export const metadata={title:'Import files — Comvexa Beta'};
export default function ImportPage(){return <FeatureGate feature="fileImport"><ImportStudio/></FeatureGate>;}
