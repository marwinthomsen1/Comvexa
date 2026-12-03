import CreativeHome from "@/features/workspace/creative-home";
import AdminDashboard from '@/features/admin/admin-dashboard';
import {headers} from 'next/headers';
export default async function Dashboard(){const value=(await headers()).get('x-comvexa-verified-user');const user=value?JSON.parse(value):null;return user?.admin?<AdminDashboard/>:<CreativeHome/>;}
