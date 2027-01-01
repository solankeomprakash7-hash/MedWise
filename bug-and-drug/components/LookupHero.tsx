import { Fragment, type ReactNode } from 'react';
import { LookupTabs } from './reference';
import { DrugMotion } from './DrugMotion';
import { Gradient } from './Gradient';
import { Container } from './ui';

/** The dark opening shared by the Compare and Interactions tools, in the style of the TB page. The tool follows it. */
export function LookupHero({ active, kicker, title, lead, children }: { active: string; kicker: string; title: string; lead: string; children: ReactNode }) {
  return (
    <>
      <LookupTabs active={active} />
      <DrugMotion>
        <section className="bg-bench text-bench-ink">
          <Container className="pb-5 pt-6 sm:pt-10">
            <p data-gs="kicker" className="label !text-[0.8125rem]"><Gradient on="bench">{kicker}</Gradient></p>
            <h1 data-gs="title" className="mt-2 font-title text-[2.5rem] font-extrabold leading-[1] tracking-[-0.015em] sm:text-[4.25rem]">{/* one span per word: the letter animation must not break a word across lines */}{title.split(' ').map((w, i) => <Fragment key={i}>{i > 0 && ' '}<span className="inline-block">{w}</span></Fragment>)}</h1>
            <p data-gs="lead" className="mt-3 max-w-2xl font-serif text-[1.125rem] leading-[1.45] text-bench-ink/85 sm:text-[1.3125rem]">{lead}</p>
          </Container>
        </section>
      </DrugMotion>
      {children}
    </>
  );
}
