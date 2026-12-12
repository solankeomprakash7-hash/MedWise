import type { Metadata } from 'next';
import { Legend } from '@/components/Legend';
import { Badge, Button, ButtonLink, Container, Kicker, LevelBadge, Ruler, SectionHeading, StatTile } from '@/components/ui';

export const metadata: Metadata = { title: 'Design system', robots: { index: false } };

const COLOURS = [
  ['cream', '#f5f0e6'], ['cream-raised', '#fbf8f2'], ['paper', '#ede5d5'], ['ink', '#1c1a17'], ['ink-soft', '#4b463e'],
  ['muted', '#6a6357'], ['rule', '#d8cdb8'], ['red', '#a8221b'], ['red-deep', '#861a14'], ['gold', '#b98a2e'], ['gold-wash', '#f4e7c6'], ['green', '#2f6b45'],
];

export default function DesignPage() {
  return (
    <Container className="space-y-16 py-10 sm:py-14">
      <div>
        <Kicker>MedWise Bug &amp; Drug</Kicker>
        <h1 className="mt-3 text-5xl">Design system</h1>
        <p className="mt-3 max-w-2xl text-ink-soft">The building blocks every page uses. Editorial and calm; the motion supplies the fun.</p>
      </div>

      <section>
        <SectionHeading kicker="Type" title="Three typefaces, three jobs" />
        <div className="mt-6 space-y-5">
          <p className="font-display text-5xl">Archivo for headings and interface</p>
          <p className="font-serif text-xl">Source Serif 4 for long reading: lessons, explanations and the author’s notes from the ward.</p>
          <p className="label">Martian Mono for codes, figures and matrix headers · 0123456789</p>
          <p className="hand text-2xl text-marker">Kalam for marker labels: E. coli, urine, 62 M</p>
        </div>
      </section>

      <section>
        <SectionHeading kicker="Colour" title="Cream, ink, MedWise red and gold" />
        <ul className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-6">
          {COLOURS.map(([name, hex]) => (
            <li key={name}>
              <div className="h-16 border border-rule" style={{ background: hex }} />
              <p className="label mt-2 !text-[0.62rem]">{name}</p>
              <p className="font-mono text-xs text-muted">{hex}</p>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <SectionHeading kicker="Matrix legend" title="Colour plus symbol, never colour alone" intro="Based on the Okabe–Ito palette, which stays distinguishable with the common forms of colour blindness." />
        <div className="mt-6"><Legend /></div>
      </section>

      <section>
        <SectionHeading kicker="Controls" title="Buttons and badges" />
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Button>Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="gold">Launch offer</Button>
          <ButtonLink href="/design" variant="ghost">Text link</ButtonLink>
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-2">
          <LevelBadge level="Foundation" /><LevelBadge level="Core" /><LevelBadge level="Advanced" />
          <Badge tone="gold">2 free</Badge><Badge tone="muted">Premium</Badge><Badge tone="red">New</Badge>
        </div>
      </section>

      <section>
        <SectionHeading kicker="Motif" title="The five-segment ruler" />
        <Ruler className="mt-6 max-w-md" />
        <div className="mt-10 grid grid-cols-2 gap-6 sm:grid-cols-4">
          <StatTile value={11} label="Modules" /><StatTile value={88} label="Lessons" /><StatTile value={15.5} label="Hours" /><StatTile value={9} label="Tools" />
        </div>
      </section>
    </Container>
  );
}
