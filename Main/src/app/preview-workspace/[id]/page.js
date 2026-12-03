import { notFound } from 'next/navigation';
import DemoLoader from './preview-loader';

// Temporary, sample-only recording surface. This is not an account sign-in.
export const dynamic = 'force-dynamic';
export const metadata = { title: 'Comvexa editor preview', robots: { index: false, follow: false } };
const PREVIEW_ID = 'creative-preview-74cb5b8f';
const EXPIRES_AT = Date.parse('2026-12-04T08:00:00Z');
export default async function PreviewPage({ params }) {
  const { id } = await params;
  if (id !== PREVIEW_ID || Date.now() >= EXPIRES_AT) notFound();
  return <DemoLoader />;
}
