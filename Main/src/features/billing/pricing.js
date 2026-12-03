"use client";
import {useState} from 'react';
import Link from 'next/link';
import {Brand} from '@/components/layout/brand';
import {ThemeToggle} from '@/components/ui/theme-toggle';
import PackagePicker,{usePackageInfo} from './package-picker';
export default function Pricing(){const [plan,setPlan]=useState('free'),[interval,setInterval]=useState('monthly'),{info}=usePackageInfo();return <div className="auth-page"><header className="auth-header"><Brand/><ThemeToggle/></header><main id="main-content" className="package-page"><header className="package-heading"><span className="package-kicker">MAKE ROOM FOR YOUR IDEAS</span><h1>Small price.<br/>A world of possibility.</h1><p>Three packages. One familiar creative space.</p></header><PackagePicker selected={plan} onSelect={setPlan} interval={interval} onInterval={setInterval} offer={info?.offer} allowLaunchChoice/><div className="package-continue"><Link className="button" href={`/register?plan=${plan}&interval=${interval}`}>Get started ↗</Link><Link href="/">Back to Comvexa</Link></div></main></div>;}
