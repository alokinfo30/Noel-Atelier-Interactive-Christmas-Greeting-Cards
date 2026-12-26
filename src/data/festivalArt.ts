import festivalNewYear from '../assets/images/festival_new_year_1798257672282.jpg';
import festivalDiwali from '../assets/images/festival_diwali_1798257672830.jpg';
import festivalEid from '../assets/images/festival_eid_1798257674295.jpg';
import festivalHoli from '../assets/images/festival_holi_1798257673515.jpg';
import festivalRomance from '../assets/images/festival_romance_1798257672633.jpg';
import festivalBirthday from '../assets/images/festival_birthday_1798257671874.jpg';
import type { OccasionId } from './occasions';

export interface FestivalArtSpec {
  imageSrc: string;
  scrimClass: string;
  framingClass: string;
  label: string;
}

export const FESTIVAL_ART_MAP: Partial<Record<OccasionId, FestivalArtSpec>> = {
  'new-year': {
    imageSrc: festivalNewYear,
    scrimClass: 'bg-gradient-to-b from-[#060b1c]/45 via-[#070e24]/52 to-[#050816]/76',
    framingClass: 'scale-[1.06] object-center',
    label: 'Midnight Champagne Bokeh',
  },
  diwali: {
    imageSrc: festivalDiwali,
    scrimClass: 'bg-gradient-to-b from-[#1f070c]/48 via-[#260812]/54 to-[#14040a]/76',
    framingClass: 'scale-[1.03] object-center',
    label: 'Royal Diya & Marigold',
  },
  eid: {
    imageSrc: festivalEid,
    scrimClass: 'bg-gradient-to-b from-[#041819]/42 via-[#062221]/48 to-[#031012]/72',
    framingClass: 'scale-[1.04] object-center',
    label: 'Crescent & Brass Lanterns',
  },
  holi: {
    imageSrc: festivalHoli,
    scrimClass: 'bg-gradient-to-b from-[#130a24]/45 via-[#180f2e]/52 to-[#0b0717]/74',
    framingClass: 'scale-[1.04] object-center',
    label: 'Twilight Gulal Gold Leaf',
  },
  valentine: {
    imageSrc: festivalRomance,
    scrimClass: 'bg-gradient-to-b from-[#1c070e]/48 via-[#210913]/56 to-[#10040a]/78',
    framingClass: 'scale-[1.04] object-center',
    label: 'Velvet Rose Botanical',
  },
  anniversary: {
    imageSrc: festivalRomance,
    scrimClass: 'bg-gradient-to-b from-[#1c070e]/48 via-[#210913]/56 to-[#10040a]/78',
    framingClass: 'scale-[1.04] object-center',
    label: 'Heirloom Rose Keepsake',
  },
  wedding: {
    imageSrc: festivalRomance,
    scrimClass: 'bg-gradient-to-b from-[#120b15]/48 via-[#180f1d]/56 to-[#0b0710]/78',
    framingClass: 'scale-[1.04] object-center',
    label: 'Ivory Rose Wedding Edition',
  },
  'mothers-day': {
    imageSrc: festivalRomance,
    scrimClass: 'bg-gradient-to-b from-[#1c0714]/45 via-[#21091b]/54 to-[#10040d]/76',
    framingClass: 'scale-[1.04] object-center',
    label: 'Blush Botanical Edition',
  },
  birthday: {
    imageSrc: festivalBirthday,
    scrimClass: 'bg-gradient-to-b from-[#070f26]/45 via-[#091532]/52 to-[#050b1c]/76',
    framingClass: 'scale-[1.04] object-center',
    label: 'Golden Ribbon Confetti',
  },
};

export function getFestivalArtOverride(occasionId: OccasionId): FestivalArtSpec | null {
  return FESTIVAL_ART_MAP[occasionId] ?? null;
}
