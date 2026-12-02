import {integrationSession} from '@/lib/integrations/server';
import {serviceCapabilities} from '@/lib/integrations/model';
import {privateJSON} from '@/lib/auth/server';
export async function GET(request){try{const {response}=await integrationSession(request);return response||privateJSON(serviceCapabilities());}catch{return privateJSON({error:'Could not check connections.'},503);}}
