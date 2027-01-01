// tamilCalendarData.ts — Names and weekday tables of the Tamil calendar.
// Sources and open points: docs/research/tamil-calendar-sources.md.

export interface TamilTerm {
  /** Tamil script. */
  ta: string;
  /** Common Latin spelling, as Tamil speakers usually write it. */
  latin: string;
  /** Spanish gloss. */
  es: string;
}

export interface TamilMonth extends TamilTerm {
  /** Index into TAMIL_SEASONS. */
  season: number;
}

// `es` is the sidereal sign the Sun occupies during the month.
export const TAMIL_MONTHS: TamilMonth[] = [
  { ta: 'சித்திரை', latin: 'Chithirai', es: 'Sol en Aries', season: 0 },
  { ta: 'வைகாசி', latin: 'Vaikasi', es: 'Sol en Tauro', season: 0 },
  { ta: 'ஆனி', latin: 'Aani', es: 'Sol en Géminis', season: 1 },
  { ta: 'ஆடி', latin: 'Aadi', es: 'Sol en Cáncer', season: 1 },
  { ta: 'ஆவணி', latin: 'Aavani', es: 'Sol en Leo', season: 2 },
  { ta: 'புரட்டாசி', latin: 'Purattasi', es: 'Sol en Virgo', season: 2 },
  { ta: 'ஐப்பசி', latin: 'Aippasi', es: 'Sol en Libra', season: 3 },
  { ta: 'கார்த்திகை', latin: 'Karthigai', es: 'Sol en Escorpio', season: 3 },
  { ta: 'மார்கழி', latin: 'Margazhi', es: 'Sol en Sagitario', season: 4 },
  { ta: 'தை', latin: 'Thai', es: 'Sol en Capricornio', season: 4 },
  { ta: 'மாசி', latin: 'Maasi', es: 'Sol en Acuario', season: 5 },
  { ta: 'பங்குனி', latin: 'Panguni', es: 'Sol en Piscis', season: 5 },
];

/** The six seasons (perumpozhuthu), two months each. */
export const TAMIL_SEASONS: TamilTerm[] = [
  { ta: 'இளவேனில்', latin: 'Ilavenil', es: 'Calor suave' },
  { ta: 'முதுவேனில்', latin: 'Mudhuvenil', es: 'Calor intenso' },
  { ta: 'கார்', latin: 'Kaar', es: 'Nubes y lluvia' },
  { ta: 'கூதிர்', latin: 'Koothir', es: 'Estación fría' },
  { ta: 'முன்பனி', latin: 'Munpani', es: 'Rocío temprano' },
  { ta: 'பின்பனி', latin: 'Pinpani', es: 'Rocío tardío' },
];

/** Sunday first. `es` is the weekday; each day bears the name of its ruling body. */
export const TAMIL_WEEKDAYS: TamilTerm[] = [
  { ta: 'ஞாயிறு', latin: 'Nyayiru', es: 'Domingo' },
  { ta: 'திங்கள்', latin: 'Thingal', es: 'Lunes' },
  { ta: 'செவ்வாய்', latin: 'Sevvai', es: 'Martes' },
  { ta: 'புதன்', latin: 'Budhan', es: 'Miércoles' },
  { ta: 'வியாழன்', latin: 'Viyazhan', es: 'Jueves' },
  { ta: 'வெள்ளி', latin: 'Velli', es: 'Viernes' },
  { ta: 'சனி', latin: 'Sani', es: 'Sábado' },
];

/** Ruling body of each weekday (same order). */
export const TAMIL_RULERS_ES = [
  'Sol',
  'Luna',
  'Marte',
  'Mercurio',
  'Júpiter',
  'Venus',
  'Saturno',
];

/** The three parts of the daylight and the three of the night (sirupozhuthu). */
export const TAMIL_DAY_PARTS: TamilTerm[] = [
  { ta: 'காலை', latin: 'Kaalai', es: 'Mañana' },
  { ta: 'நண்பகல்', latin: 'Nanpagal', es: 'Mediodía' },
  { ta: 'எற்பாடு', latin: 'Erpaadu', es: 'Caída del sol' },
  { ta: 'மாலை', latin: 'Maalai', es: 'Anochecer' },
  { ta: 'இடையாமம்', latin: 'Idaiyaamam', es: 'Medianoche' },
  { ta: 'வைகறை', latin: 'Vaigarai', es: 'Antes del alba' },
];

export type KalamKey = 'rahu' | 'yama' | 'kuligai';

/**
 * Which eighth of the daylight (1–8) each period takes, Sunday first.
 * The printed clock tables assume 6:00–18:00; the app uses the real daylight.
 */
export const KALAM_PARTS: Record<KalamKey, number[]> = {
  rahu: [8, 2, 7, 5, 6, 4, 3],
  yama: [5, 4, 3, 2, 1, 7, 6],
  kuligai: [7, 6, 5, 4, 3, 2, 1],
};

export const KALAM_TERMS: Record<KalamKey, TamilTerm> = {
  rahu: { ta: 'ராகு காலம்', latin: 'Rahu kalam', es: 'Periodo de Rahu' },
  yama: { ta: 'எமகண்டம்', latin: 'Yamagandam', es: 'Periodo de Yama' },
  kuligai: { ta: 'குளிகை', latin: 'Kuligai', es: 'Periodo de Kuligai' },
};

export const NATCHATHIRAMS: { ta: string; latin: string }[] = [
  { ta: 'அசுவினி', latin: 'Aswini' },
  { ta: 'பரணி', latin: 'Bharani' },
  { ta: 'கிருத்திகை', latin: 'Krithigai' },
  { ta: 'ரோகிணி', latin: 'Rohini' },
  { ta: 'மிருகசீரிடம்', latin: 'Mirugaseeridam' },
  { ta: 'திருவாதிரை', latin: 'Thiruvathirai' },
  { ta: 'புனர்பூசம்', latin: 'Punarpoosam' },
  { ta: 'பூசம்', latin: 'Poosam' },
  { ta: 'ஆயில்யம்', latin: 'Ayilyam' },
  { ta: 'மகம்', latin: 'Magam' },
  { ta: 'பூரம்', latin: 'Pooram' },
  { ta: 'உத்திரம்', latin: 'Uthiram' },
  { ta: 'அஸ்தம்', latin: 'Hastham' },
  { ta: 'சித்திரை', latin: 'Chithirai' },
  { ta: 'சுவாதி', latin: 'Swathi' },
  { ta: 'விசாகம்', latin: 'Visakam' },
  { ta: 'அனுஷம்', latin: 'Anusham' },
  { ta: 'கேட்டை', latin: 'Kettai' },
  { ta: 'மூலம்', latin: 'Moolam' },
  { ta: 'பூராடம்', latin: 'Pooradam' },
  { ta: 'உத்திராடம்', latin: 'Uthiradam' },
  { ta: 'திருவோணம்', latin: 'Thiruvonam' },
  { ta: 'அவிட்டம்', latin: 'Avittam' },
  { ta: 'சதயம்', latin: 'Sadayam' },
  { ta: 'பூரட்டாதி', latin: 'Poorattathi' },
  { ta: 'உத்திரட்டாதி', latin: 'Uthirattathi' },
  { ta: 'ரேவதி', latin: 'Revathi' },
];

/** Tithis 1–14; the 15th is POURNAMI (waxing half) or AMAVASAI (waning half). */
export const TITHIS: { ta: string; latin: string }[] = [
  { ta: 'பிரதமை', latin: 'Prathamai' },
  { ta: 'துவிதியை', latin: 'Dvithiyai' },
  { ta: 'திருதியை', latin: 'Thrithiyai' },
  { ta: 'சதுர்த்தி', latin: 'Chathurthi' },
  { ta: 'பஞ்சமி', latin: 'Panchami' },
  { ta: 'சஷ்டி', latin: 'Sashti' },
  { ta: 'சப்தமி', latin: 'Sapthami' },
  { ta: 'அஷ்டமி', latin: 'Ashtami' },
  { ta: 'நவமி', latin: 'Navami' },
  { ta: 'தசமி', latin: 'Dasami' },
  { ta: 'ஏகாதசி', latin: 'Ekadasi' },
  { ta: 'துவாதசி', latin: 'Dvadasi' },
  { ta: 'திரயோதசி', latin: 'Thrayodasi' },
  { ta: 'சதுர்த்தசி', latin: 'Chathurdasi' },
];
export const POURNAMI: TamilTerm = { ta: 'பௌர்ணமி', latin: 'Pournami', es: 'Luna llena' };
export const AMAVASAI: TamilTerm = { ta: 'அமாவாசை', latin: 'Amavasai', es: 'Luna nueva' };
export const VALARPIRAI: TamilTerm = {
  ta: 'வளர்பிறை',
  latin: 'Valarpirai',
  es: 'Luna creciente',
};
export const THEIPIRAI: TamilTerm = {
  ta: 'தேய்பிறை',
  latin: 'Theipirai',
  es: 'Luna menguante',
};

/** The 60-year cycle. Index 0 = Prabhava = 1987–88. */
export const TAMIL_YEAR_NAMES: [ta: string, latin: string][] = [
  ['பிரபவ', 'Prabhava'],
  ['விபவ', 'Vibhava'],
  ['சுக்ல', 'Sukla'],
  ['பிரமோதூத', 'Pramoduta'],
  ['பிரஜாபதி', 'Prajapati'],
  ['ஆங்கீரச', 'Angirasa'],
  ['ஸ்ரீமுக', 'Srimukha'],
  ['பவ', 'Bhava'],
  ['யுவ', 'Yuva'],
  ['தாது', 'Dhatu'],
  ['ஈஸ்வர', 'Isvara'],
  ['பஹுதான்ய', 'Bahudhanya'],
  ['பிரமாதி', 'Pramathi'],
  ['விக்ரம', 'Vikrama'],
  ['விஷு', 'Vishu'],
  ['சித்திரபானு', 'Chitrabhanu'],
  ['சுபானு', 'Subhanu'],
  ['தாரண', 'Dharana'],
  ['பார்த்திப', 'Parthiba'],
  ['விய', 'Viya'],
  ['சர்வஜித்', 'Sarvajith'],
  ['சர்வதாரி', 'Sarvadhari'],
  ['விரோதி', 'Virodhi'],
  ['விக்ருதி', 'Vikruthi'],
  ['கர', 'Kara'],
  ['நந்தன', 'Nandhana'],
  ['விஜய', 'Vijaya'],
  ['ஜய', 'Jaya'],
  ['மன்மத', 'Manmatha'],
  ['துன்முகி', 'Dhunmuki'],
  ['ஹேவிளம்பி', 'Hevilambi'],
  ['விளம்பி', 'Vilambi'],
  ['விகாரி', 'Vikari'],
  ['சார்வரி', 'Sarvari'],
  ['பிலவ', 'Plava'],
  ['சுபகிருது', 'Subakrithu'],
  ['சோபகிருது', 'Sobakrithu'],
  ['குரோதி', 'Krodhi'],
  ['விசுவாவசு', 'Visuvavasu'],
  ['பராபவ', 'Parabhava'],
  ['பிலவங்க', 'Plavanga'],
  ['கீலக', 'Kilaka'],
  ['சௌமிய', 'Saumya'],
  ['சாதாரண', 'Sadharana'],
  ['விரோதகிருது', 'Virodhakrithu'],
  ['பரிதாபி', 'Paridhabi'],
  ['பிரமாதீச', 'Pramadhisa'],
  ['ஆனந்த', 'Ananda'],
  ['ராட்சச', 'Rakshasa'],
  ['நள', 'Nala'],
  ['பிங்கள', 'Pingala'],
  ['காளயுக்தி', 'Kalayukthi'],
  ['சித்தார்த்தி', 'Siddharthi'],
  ['ரௌத்திரி', 'Raudhri'],
  ['துன்மதி', 'Dhunmathi'],
  ['துந்துபி', 'Dhundubhi'],
  ['ருத்ரோத்காரி', 'Rudhrodhgari'],
  ['ரக்தாட்சி', 'Raktakshi'],
  ['குரோதன', 'Krodhana'],
  ['அட்சய', 'Akshaya'],
];
