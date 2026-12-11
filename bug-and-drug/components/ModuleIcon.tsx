import { Biohazard, ClipboardList, FileSearch, Gauge, Microscope, Pill, Recycle, Shield, Sprout, Stethoscope, Sun, Target, Wind, type LucideIcon } from 'lucide-react';

const ICONS: Record<string, LucideIcon> = {
  stethoscope: Stethoscope, microscope: Microscope, target: Target, pill: Pill, shield: Shield,
  'clipboard-list': ClipboardList, 'file-search': FileSearch, sun: Sun, recycle: Recycle, gauge: Gauge,
  biohazard: Biohazard, sprout: Sprout, wind: Wind,
};

export function ModuleIcon({ name, className }: { name: string; className?: string }) {
  const Icon = ICONS[name] ?? Pill;
  return <Icon className={className} strokeWidth={1.5} aria-hidden />;
}
