'use client';
import dynamic from 'next/dynamic';
const Demo = dynamic(() => import('./workspace-demo'), { ssr: false, loading: () => <p>Opening the sample workspace…</p> });
export default function DemoLoader() { return <Demo />; }
