import { SOURCES, type SourceId } from '../sources';

/* Sources: what each recommendation rests on, and the limits. */

const ORDER: SourceId[] = ['ntg2025', 'icmr2019', 'cap2019', 'ats2025', 'ssc2026', 'idsa2026', 'merino', 'aware2023'];

export default function Sources() {
  return (
    <section className="flex flex-col gap-6 max-w-3xl">
      <div>
        <p className="eyebrow eyebrow-dot">Sources</p>
        <h1 className="mt-2 text-3xl md:text-[44px] leading-tight">What every regimen rests on</h1>
        <p className="mt-3 text-muted">Indian regimens and doses are quoted from the 2025 national guideline. International guidance is shown beside it so you can see where practice agrees and where India differs, usually because of resistance.</p>
      </div>
      <ol className="card divide-y divide-line">
        {ORDER.map(id => { const s = SOURCES[id]; return (
          <li key={id} className="p-5">
            <p className="font-medium">{s.short}</p>
            <p className="mt-1 text-[15px]">{s.full}</p>
            {s.note && <p className="mt-1 text-sm text-muted">{s.note}</p>}
            {s.url && <a className="link text-sm mt-2 break-all" href={s.url} target="_blank" rel="noopener">{s.url.replace(/^https?:\/\//, '')}</a>}
          </li>); })}
      </ol>
      <div className="card p-5 text-[15px]">
        <h2 className="text-[18px]">Limits</h2>
        <ul className="mt-2 flex flex-col gap-1.5 list-disc pl-5">
          <li>These are empiric starting points for adults. Your hospital antibiogram, the culture and the patient's allergies, kidney function and pregnancy status come first.</li>
          <li>IDSA guidance is written for the United States; resistance mechanisms and drug availability in India differ.</li>
          <li>The content is awaiting review by a second clinician.</li>
        </ul>
      </div>
    </section>
  );
}
