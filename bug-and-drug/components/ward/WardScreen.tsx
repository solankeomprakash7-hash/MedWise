import type { ReactNode } from 'react';
import { Container } from '../ui';
import { WardGate } from './WardGate';
import { WardTabs } from './WardTabs';

/** The app screen shared by Medicine, Surgery and Paediatrics: tabs, the disclaimer line, a title, then the tool. */
export function WardScreen({ active, title, children }: { active: '/ward' | '/surgery' | '/paediatrics'; title?: string; children: ReactNode }) {
  return (
    <div className="appdark">
      <WardTabs active={active} />
      <Container className="pb-16 pt-4 sm:pt-8">
        <WardGate>
          {title && <h1 className="mb-3 font-title text-[1.875rem] font-extrabold leading-[1.05] tracking-[-0.015em] sm:text-[2.75rem]">{title}</h1>}
          {children}
        </WardGate>
      </Container>
    </div>
  );
}
