import { Activity, Baby, Bandage, Biohazard, Bone, Brain, Droplets, Ear, Eye, Flame, FlaskConical, Footprints, Hand, HeartPulse, Hospital, PawPrint, Pill, Scissors, ShieldAlert, Smile, Stethoscope, Syringe, Thermometer, Users, Venus, Wind, type LucideIcon } from 'lucide-react';

/** One icon per ICMR chapter (by number) and per Surgery / Paediatrics group (by name). */
const ICON: Record<string, LucideIcon> = {
  1: HeartPulse, 2: Brain, 3: Thermometer, 4: Activity, 5: Droplets, 6: Venus, 7: Ear, 8: Smile, 9: Hand, 10: Bone, 11: Eye, 12: Wind,
  13: FlaskConical, 14: PawPrint, 15: Flame, 16: Smile, 17: ShieldAlert, 18: Hospital, 19: Baby, '9.7': Footprints,
  'General & GI': Activity, Operations: Venus, Orthopaedics: Bone, ENT: Ear, Eye, Cardiothoracic: HeartPulse, Neuro: Brain, Urology: Droplets,
  'Plastic & breast': Bandage, Transplant: Users, 'GI endoscopy': Stethoscope, Burns: Flame, Trauma: Biohazard, Neonates: Baby, Children: Users, 'Dose by drug': Pill,
};
export function WardIcon({ id, className = 'size-10' }: { id: string | number; className?: string }) {
  const I = ICON[id] ?? (typeof id === 'string' && /^\d/.test(id) ? ICON[id.split('.')[0]] : undefined) ?? (id === 'drug' ? Syringe : Scissors);
  return <span aria-hidden className={`grid shrink-0 place-items-center rounded-[12px] bg-marker-wash text-marker ${className}`}><I className="size-[55%]" strokeWidth={1.9} /></span>;
}
