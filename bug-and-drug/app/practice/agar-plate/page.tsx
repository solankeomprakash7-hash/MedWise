import type { Metadata } from 'next';
import { AgarPlate } from '@/components/plate/AgarPlate';
import { Container } from '@/components/ui';
import { plateData } from '@/lib/plateData';

export const metadata: Metadata = { title: 'Agar Plate', description: 'Drop antibiotic discs on a bacterial lawn and watch the zones grow.' };

export default function AgarPlatePage() {
  return (
    <div className="bg-bench text-bench-ink">
      <Container className="py-8 sm:py-12">
        <h1 className="text-[2.1rem] leading-[1.05] sm:text-5xl">Agar Plate</h1>
        <p className="mt-3 max-w-2xl text-[1.0625rem] text-bench-muted">Pick an organism, then drop up to three discs. A clear zone means the drug covers it. Two discs covering the same bug pulse red: that pair is redundant.</p>
        <div className="mt-8 max-w-3xl"><AgarPlate data={plateData()} defaultOrg="esbl-e-coli" demo={['ceftriaxone', 'meropenem']} /></div>
      </Container>
    </div>
  );
}
