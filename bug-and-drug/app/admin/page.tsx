import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Dashboard } from '@/components/admin/Dashboard';
import { VerifyUser } from '@/components/admin/VerifyUser';
import { Container } from '@/components/ui';
import { sampleReport } from '@/lib/adminSample';
import { loadModules } from '@/lib/content';
import { loadAdminReport } from '@/lib/server/adminData';
import { adminConfigured } from '@/lib/server/firebaseAdmin';
import { getViewer } from '@/lib/server/viewer';

export const metadata: Metadata = { title: 'Admin', robots: { index: false, follow: false } };

export default async function AdminPage() {
  // Sample numbers, only on a copy with no database connected and ADMIN_DEMO=1 (for checking the layout).
  const demo = !adminConfigured() && process.env.ADMIN_DEMO === '1';
  const v = demo ? null : await getViewer();
  if (!demo && !v?.admin) notFound(); // anyone else sees an ordinary "page not found"

  let report;
  let error = '';
  try { report = demo ? sampleReport() : await loadAdminReport(30); } catch (e) { error = e instanceof Error ? e.message : String(e); }

  return (
    <Container className="py-10 sm:py-14">
      <h1 className="mt-3 text-4xl sm:text-5xl">How Bug &amp; Drug is doing</h1>
      {!demo && <VerifyUser />}
      {demo && <p className="mt-4 border-l-[3px] border-gold bg-gold-wash/40 px-4 py-2">Sample numbers: no database is connected on this copy.</p>}
      {error ? (
        <p className="mt-6 border-l-[3px] border-red bg-red-wash px-4 py-3">The figures could not be loaded: {error}</p>
      ) : (
        report && <Dashboard r={report} modules={loadModules()} />
      )}
    </Container>
  );
}
