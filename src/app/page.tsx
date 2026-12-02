import { BuntoSection } from '@/components/bunto/BuntoSection';
import { SectionDots } from '@/components/common/SectionDots';
import { SiteFooter } from '@/components/footer/SiteFooter';
import { HinaSection } from '@/components/hina/HinaSection';
import { MaisonEditSection } from '@/components/maison-edit/MaisonEditSection';
import { MaisonVellSection } from '@/components/maison-vell/MaisonVellSection';
import { MaisonVerrelSection } from '@/components/maison-verrel/MaisonVerrelSection';
import { OffcutSection } from '@/components/offcut/OffcutSection';
import { PerleSection } from '@/components/perle/PerleSection';
import { RunwaySection } from '@/components/runway/RunwaySection';
import { VestraSection } from '@/components/vestra/VestraSection';
import { VirtualFitHero } from '@/components/virtualfit/VirtualFitHero';

const SECTIONS = [
  { id: 'sec-virtualfit', label: 'VirtualFit' },
  { id: 'sec-runway', label: 'Try the Look — Runway' },
  { id: 'sec-maison', label: 'Maison Edit' },
  { id: 'sec-perle', label: 'Perlé' },
  { id: 'sec-hina', label: 'HINA — Little Wardrobe' },
  { id: 'sec-bunto', label: "BUNTO° — Kids' Basics" },
  { id: 'sec-offcut', label: 'Offcut — Streetwear Rail' },
  { id: 'sec-verrel', label: 'Maison Verrel — The Rail' },
  { id: 'sec-vell', label: 'Maison Vell — Runway' },
  { id: 'sec-vestra', label: 'VESTRA — Virtual Try-On' },
  { id: 'sec-footer', label: 'VirtualFit Footer' },
];

export default function HomePage() {
  return (
    <>
      <SectionDots sections={SECTIONS} />
      <VirtualFitHero />
      <RunwaySection />
      <MaisonEditSection />
      <PerleSection />
      <HinaSection />
      <BuntoSection />
      <OffcutSection />
      <MaisonVerrelSection />
      <MaisonVellSection />
      <VestraSection />
      <SiteFooter />
    </>
  );
}
