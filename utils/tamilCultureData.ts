// tamilCultureData.ts — Festivals of the Tamil year and their date rules, and words of the
// household rites. Sources per entry; details in docs/research/tamil-calendar-sources.md.

import type { TamilTerm } from './tamilCalendarData';

/**
 * How a festival gets its date. Deduced from the dates Drik Panchang publishes and
 * checked against other years: see docs/research/tamil-calendar-sources.md.
 */
export type FestivalRule =
  /** Day of a solar month (0 = last day of the month before). */
  | { kind: 'solar'; month: number; day: number }
  /**
   * Day whose sunrise sees the star (the last one in the month). With `fullMoon`, the eve
   * if the full moon is over by then. With `atSunset`, the day whose sunset sees the star.
   */
  | { kind: 'star'; month: number; star: number; fullMoon?: boolean; atSunset?: boolean }
  /** Tithi (0–29 from the new moon) of the lunar month whose new moon falls in `month`. */
  | { kind: 'lunation'; month: number; tithi: number; hour: DecidingHour }
  /** Tithi that begins within the solar month; some years have none. */
  | { kind: 'tithi'; month: number; tithi: number; hour: DecidingHour };

export type DecidingHour = 'predawn' | 'sunrise' | 'noon' | 'sunset' | 'midnight';

export interface TamilFestival extends TamilTerm {
  rule: FestivalRule;
  description: string;
  /** What to say to someone who celebrates it. */
  greeting?: TamilTerm;
  /** The date hangs on the sunset rule, so some families abroad use their own sunset. */
  sankranti?: boolean;
  /** What the hero scene shows on the day. */
  scene?: 'lamps' | 'pongal';
  source: string;
}

const PONGAL_GREETING: TamilTerm = {
  ta: 'இனிய பொங்கல் நல்வாழ்த்துகள்',
  latin: 'Iniya Pongal nalvaazhthukkal',
  es: 'Feliz Pongal',
};
const PONGAL_SOURCE = 'Wikipedia, «Pongal (festival)»';

/** In calendar order from Chithirai (approximate for the lunar ones). */
export const TAMIL_FESTIVALS: TamilFestival[] = [
  {
    ta: 'புத்தாண்டு',
    latin: 'Puthandu',
    es: 'Año Nuevo tamil',
    rule: { kind: 'solar', month: 0, day: 1 },
    description:
      'Se limpia la casa, se dibujan kolams en la entrada y se prepara una bandeja con frutas, flores y objetos de buen augurio. Se estrena ropa, los mayores bendicen a los niños y la familia come junta un menú vegetariano con pachadi de mango. En Sri Lanka los mayores dan a los niños un dinero de la suerte (kai-vishesham).',
    greeting: {
      ta: 'இனிய புத்தாண்டு நல்வாழ்த்துகள்',
      latin: 'Iniya puthandu nalvaazhthukkal',
      es: 'Feliz Año Nuevo',
    },
    sankranti: true,
    source: 'Wikipedia, «Puthandu»',
  },
  {
    ta: 'வைகாசி விசாகம்',
    latin: 'Vaikasi Visakam',
    es: 'Fiesta de Murugan',
    rule: { kind: 'star', month: 1, star: 15, fullMoon: true },
    description:
      'Visitas a los templos de Murugan, con abluciones de la imagen. Se reparte panchamirtham, un dulce de frutas, y se da limosna.',
    source: 'Wikipedia, «Vaikasi Visakam»',
  },
  {
    ta: 'ஆடிப்பெருக்கு',
    latin: 'Aadi Perukku',
    es: 'La crecida de Aadi',
    rule: { kind: 'solar', month: 3, day: 18 },
    description:
      'Agradecimiento a los ríos, sobre todo al Kaveri: baños rituales, ofrendas de arroz, cúrcuma y flores, lámparas de aceite y columpios colgados de los árboles.',
    source: 'Wikipedia, «Aadi Perukku»',
  },
  {
    ta: 'விநாயகர் சதுர்த்தி',
    latin: 'Vinayagar Chathurthi',
    es: 'Fiesta de Ganesha',
    rule: { kind: 'lunation', month: 4, tithi: 3, hour: 'noon' },
    description:
      'Se hacen figuras de barro de Ganesha, llamado también Pillaiyar, que después se sumergen en agua. Su ofrenda típica es el kozhukattai, una empanadilla dulce de arroz.',
    source: 'Wikipedia, «Ganesh Chaturthi»',
  },
  {
    ta: 'ஆயுத பூஜை',
    latin: 'Ayudha Poojai',
    es: 'Saraswati y las herramientas',
    rule: { kind: 'lunation', month: 5, tithi: 8, hour: 'sunrise' },
    description:
      'Final de Navaratri, las nueve noches de la diosa. Los libros y los instrumentos se dejan ante Saraswati, y se limpian y adornan herramientas y vehículos.',
    source: 'Wikipedia, «Ayudha Puja»',
  },
  {
    ta: 'தீபாவளி',
    latin: 'Deepavali',
    es: 'Fiesta de las luces',
    rule: { kind: 'lunation', month: 5, tithi: 28, hour: 'predawn' },
    description:
      'Empieza antes del alba con un masaje de aceite y un baño. Luego vienen los dulces. Los tamiles suelen celebrarla la víspera de la luna nueva.',
    greeting: {
      ta: 'இனிய தீபாவளி நல்வாழ்த்துகள்',
      latin: 'Iniya Deepavali nalvaazhthukkal',
      es: 'Feliz Deepavali',
    },
    scene: 'lamps',
    source: 'Wikipedia, «Diwali»',
  },
  {
    ta: 'சூரசம்ஹாரம்',
    latin: 'Soorasamharam',
    es: 'Victoria de Murugan',
    rule: { kind: 'lunation', month: 6, tithi: 5, hour: 'sunset' },
    description:
      'Cierra los seis días de ayuno de Kandha Sashti. En los templos se representa la derrota del demonio Suran por la lanza de Murugan; también en Sri Lanka.',
    source: 'Wikipedia, «Surasamharam»',
  },
  {
    ta: 'கார்த்திகை தீபம்',
    latin: 'Karthigai Deepam',
    es: 'Noche de las lámparas',
    rule: { kind: 'star', month: 7, star: 2, atSunset: true },
    description:
      'Al anochecer se encienden hileras de lámparas de aceite en las casas y sobre los kolams, y hogueras en los templos.',
    scene: 'lamps',
    source: 'Wikipedia, «Karthika Deepam»',
  },
  {
    ta: 'வைகுண்ட ஏகாதசி',
    latin: 'Vaikunta Ekadasi',
    es: 'La puerta de Vishnu',
    rule: { kind: 'tithi', month: 8, tithi: 10, hour: 'predawn' },
    description:
      'Ayuno sin arroz y noche en vela. De madrugada se visita el templo de Vishnu, donde ese día se abre la «puerta del cielo».',
    source: 'Wikipedia, «Vaikuntha Ekadashi»; «Margazhi»',
  },
  {
    ta: 'திருவாதிரை',
    latin: 'Thiruvathirai',
    es: 'La danza de Shiva',
    rule: { kind: 'star', month: 8, star: 5 },
    description:
      'Fiesta de Shiva danzante, con abluciones de la imagen de madrugada. Se come kali, arroz y lentejas con azúcar de caña. En Sri Lanka destaca el templo de Karainagar.',
    source: 'Wikipedia, «Thiruvathira»',
  },
  {
    ta: 'போகி',
    latin: 'Bhogi',
    es: 'Víspera de Pongal',
    rule: { kind: 'solar', month: 9, day: 0 },
    description:
      'Último día de Margazhi. Se tiran y queman los trastos viejos, y se limpia y pinta la casa.',
    source: PONGAL_SOURCE,
  },
  {
    ta: 'தைப்பொங்கல்',
    latin: 'Thai Pongal',
    es: 'Fiesta de la cosecha',
    rule: { kind: 'solar', month: 9, day: 1 },
    description:
      'Se cuece arroz con leche y azúcar de caña en una olla de barro hasta que rebosa; se ofrece primero al Sol y luego se reparte. Los tamiles de Sri Lanka preparan pukkai, con arroz rojo y judía mungo.',
    greeting: PONGAL_GREETING,
    sankranti: true,
    scene: 'pongal',
    source: PONGAL_SOURCE,
  },
  {
    ta: 'மாட்டுப் பொங்கல்',
    latin: 'Mattu Pongal',
    es: 'Pongal del ganado',
    rule: { kind: 'solar', month: 9, day: 2 },
    description:
      'Día de las vacas (maadu): se las baña, se les pintan los cuernos, se las adorna con guirnaldas y se les da pongal, miel y plátano.',
    greeting: PONGAL_GREETING,
    source: PONGAL_SOURCE,
  },
  {
    ta: 'காணும் பொங்கல்',
    latin: 'Kaanum Pongal',
    es: 'Pongal de las visitas',
    rule: { kind: 'solar', month: 9, day: 3 },
    description:
      'Día de reunirse con la familia y visitar a los mayores, con comida y caña de azúcar.',
    greeting: PONGAL_GREETING,
    source: PONGAL_SOURCE,
  },
  {
    ta: 'தைப்பூசம்',
    latin: 'Thaipusam',
    es: 'Gran fiesta de Murugan',
    rule: { kind: 'star', month: 9, star: 7, fullMoon: true },
    description:
      'Tras días de ayuno y comida vegetariana, los devotos llevan al templo el kavadi, una carga ritual, o cántaros de leche.',
    source: 'Wikipedia, «Thaipusam»',
  },
  {
    ta: 'மகா சிவராத்திரி',
    latin: 'Maha Shivaratri',
    es: 'La gran noche de Shiva',
    rule: { kind: 'lunation', month: 9, tithi: 28, hour: 'midnight' },
    description: 'Ayuno y vigilia: el culto a Shiva se hace de noche.',
    source: 'Wikipedia, «Maha Shivaratri»',
  },
  {
    ta: 'பங்குனி உத்திரம்',
    latin: 'Panguni Uthiram',
    es: 'Luna llena de Panguni',
    rule: { kind: 'star', month: 11, star: 11, fullMoon: true },
    description: 'Los devotos de Murugan llevan el kavadi para cumplir sus promesas.',
    source: 'Wikipedia, «Panguni Uthiram»',
  },
];

export const VANAKKAM: TamilTerm = { ta: 'வணக்கம்', latin: 'Vanakkam', es: 'Hola' };

export interface TamilCustom extends TamilTerm {
  description: string;
  source: string;
}

export const HOUSEHOLD_TERMS: TamilCustom[] = [
  {
    ta: 'மணி',
    latin: 'Mani',
    es: 'Campana',
    description:
      'Se toca durante la ofrenda para dar la bienvenida a la divinidad y alejar lo malo. La misma palabra sirve para decir la hora.',
    source: 'Wikipedia, «Ghanta»',
  },
  {
    ta: 'சாம்பிராணி',
    latin: 'Sambrani',
    es: 'Incienso de benjuí',
    description:
      'Resina aromática que se quema sobre brasas. Es habitual en la puja de los viernes, día ligado a la diosa (Amman).',
    source: 'Wikipedia, «Benzoin (resin)»; Chitra’s Food Book, «Friday Lakshmi Pooja»',
  },
  {
    ta: 'திருஷ்டி',
    latin: 'Drishti',
    es: 'Mal de ojo',
    description:
      'La mirada envidiosa. Para quitarla se hacen girar alrededor de la persona o de la casa sal, guindillas, un limón, una calabaza o alcanfor encendido, que luego se queman o se tiran.',
    source: 'Wikipedia, «Evil eye» y «Drishti bommai»',
  },
  {
    ta: 'கோலம்',
    latin: 'Kolam',
    es: 'Dibujo del umbral',
    description:
      'Trazado al alba con harina de arroz sobre una trama de puntos, delante de la puerta. Da la bienvenida y trae prosperidad. En Margazhi se dibuja de madrugada.',
    source: 'Wikipedia, «Kolam» y «Margazhi»',
  },
];
