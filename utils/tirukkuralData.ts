// tirukkuralData.ts — Couplets of the Tirukkural (Tiruvalluvar), for the quote of the day.
//
// The Tamil text is in the public domain. It was extracted by script from
// github.com/tk120404/thirukkural and each couplet checked, letter by letter, against
// Project Madurai (pmuni0001). Don't retype it. The Spanish is our own version.

export interface Kural {
  /** Number in the standard order, 1–1330. */
  number: number;
  lines: [string, string];
  es: string;
}

export const KURALS: Kural[] = [
  {
    number: 71,
    lines: ['அன்பிற்கும் உண்டோ அடைக்குந்தாழ் ஆர்வலர்', 'புன்கணீர் பூசல் தரும்.'],
    es: '¿Hay cerrojo que encierre el amor? Las lágrimas de quien quiere lo cuentan a todos.',
  },
  {
    number: 72,
    lines: ['அன்பிலார் எல்லாம் தமக்குரியர் அன்புடையார்', 'என்பும் உரியர் பிறர்க்கு.'],
    es: 'Quien no ama lo guarda todo para sí; quien ama entrega a los demás hasta los huesos.',
  },
  {
    number: 80,
    lines: ['அன்பின் வழியது உயிர்நிலை அஃதிலார்க்கு', 'என்புதோல் போர்த்த உடம்பு.'],
    es: 'La vida es andar por el camino del amor. Sin él, el cuerpo es solo hueso cubierto de piel.',
  },
  {
    number: 81,
    lines: ['இருந்தோம்பி இல்வாழ்வ தெல்லாம் விருந்தோம்பி', 'வேளாண்மை செய்தற் பொருட்டு.'],
    es: 'Se tiene casa y se vive en familia para acoger a los invitados y hacerles bien.',
  },
  {
    number: 84,
    lines: ['அகனமர்ந்து செய்யாள் உறையும் முகனமர்ந்து', 'நல்விருந்து ஓம்புவான் இல்.'],
    es: 'La diosa de la fortuna vive contenta en la casa de quien recibe con buena cara a sus invitados.',
  },
  {
    number: 95,
    lines: ['பணிவுடையன் இன்சொலன் ஆதல் ஒருவற்கு', 'அணியல்ல மற்றுப் பிற.'],
    es: 'La humildad y las palabras amables son las joyas de una persona; las demás no lo son.',
  },
  {
    number: 100,
    lines: ['இனிய உளவாக இன்னாத கூறல்', 'கனிஇருப்பக் காய்கவர்ந் தற்று.'],
    es: 'Decir palabras ásperas cuando las hay dulces es comer fruta verde teniendo la madura.',
  },
  {
    number: 102,
    lines: ['காலத்தி னாற்செய்த நன்றி சிறிதெனினும்', 'ஞாலத்தின் மாணப் பெரிது.'],
    es: 'La ayuda que llega a tiempo, aunque sea pequeña, es más grande que el mundo.',
  },
  {
    number: 108,
    lines: ['நன்றி மறப்பது நன்றன்று நன்றல்லது', 'அன்றே மறப்பது நன்று.'],
    es: 'No está bien olvidar un favor; lo que está bien es olvidar una ofensa ese mismo día.',
  },
  {
    number: 110,
    lines: ['எந்நன்றி கொன்றார்க்கும் உய்வுண்டாம் உய்வில்லை', 'செய்ந்நன்றி கொன்ற மகற்கு.'],
    es: 'Quien ha destruido cualquier otro bien puede salvarse; quien destruye la gratitud, no.',
  },
  {
    number: 127,
    lines: ['யாகாவா ராயினும் நாகாக்க காவாக்கால்', 'சோகாப்பர் சொல்லிழுக்குப் பட்டு.'],
    es: 'Aunque no cuides nada más, cuida la lengua: quien no lo hace sufre por sus propias palabras.',
  },
  {
    number: 129,
    lines: ['தீயினாற் சுட்டபுண் உள்ளாறும் ஆறாதே', 'நாவினாற் சுட்ட வடு.'],
    es: 'La quemadura del fuego se cura por dentro; la que deja la lengua no se cura nunca.',
  },
  {
    number: 151,
    lines: ['அகழ்வாரைத் தாங்கும் நிலம்போலத் தம்மை', 'இகழ்வார்ப் பொறுத்தல் தலை.'],
    es: 'Como la tierra sostiene a quien la cava, soportar a quien nos desprecia es lo más alto.',
  },
  {
    number: 152,
    lines: ['பொறுத்தல் இறப்பினை என்றும் அதனை', 'மறத்தல் அதனினும் நன்று.'],
    es: 'Soporta siempre la ofensa; olvidarla es aún mejor.',
  },
  {
    number: 202,
    lines: ['தீயவை தீய பயத்தலால் தீயவை', 'தீயினும் அஞ்சப் படும்.'],
    es: 'Del mal nace el mal: por eso hay que temerlo más que al fuego.',
  },
  {
    number: 211,
    lines: ['கைம்மாறு வேண்டா கடப்பாடு மாரிமாட்டு', 'என் ஆற்றுங் கொல்லோ உலகு.'],
    es: 'La generosidad no espera nada a cambio. ¿Qué le devuelve el mundo a la nube que llueve?',
  },
  {
    number: 221,
    lines: ['வறியார்க்கொன்று ஈவதே ஈகைமற் றெல்லாம்', 'குறியெதிர்ப்பை நீர துடைத்து.'],
    es: 'Dar es dar a quien no tiene; todo lo demás es prestar esperando la vuelta.',
  },
  {
    number: 231,
    lines: ['ஈதல் இசைபட வாழ்தல் அதுவல்லது', 'ஊதியம் இல்லை உயிர்க்கு.'],
    es: 'Dar, y vivir con buen nombre: no hay otra ganancia para la vida.',
  },
  {
    number: 291,
    lines: ['வாய்மை எனப்படுவது யாதெனின் யாதொன்றும்', 'தீமை இலாத சொலல்.'],
    es: '¿Qué se llama verdad? Decir palabras que no hagan ningún daño.',
  },
  {
    number: 314,
    lines: ['இன்னாசெய் தாரை ஒறுத்தல் அவர்நாண', 'நன்னயஞ் செய்து விடல்.'],
    es: 'El castigo para quien te hace daño: avergonzarlo haciéndole un bien, y olvidarlo.',
  },
  {
    number: 319,
    lines: ['பிறர்க்கின்னா முற்பகல் செய்யின் தமக்குஇன்னா', 'பிற்பகல் தாமே வரும்.'],
    es: 'Si haces daño a otro por la mañana, por la tarde el daño vendrá solo a ti.',
  },
  {
    number: 391,
    lines: ['கற்க கசடறக் கற்பவை கற்றபின்', 'நிற்க அதற்குத் தக.'],
    es: 'Aprende a fondo lo que merece aprenderse; y, una vez aprendido, vive de acuerdo con ello.',
  },
  {
    number: 396,
    lines: ['தொட்டனைத் தூறும் மணற்கேணி மாந்தர்க்குக்', 'கற்றனைத் தூறும் அறிவு.'],
    es: 'Cuanto más se cava en la arena, más agua mana; cuanto más se aprende, más mana el saber.',
  },
  {
    number: 400,
    lines: ['கேடில் விழுச்செல்வம் கல்வி யொருவற்கு', 'மாடல்ல மற்றை யவை.'],
    es: 'El saber es la riqueza que no se pierde; las demás no son riqueza.',
  },
  {
    number: 423,
    lines: ['எப்பொருள் யார்யார்வாய்க் கேட்பினும் அப்பொருள்', 'மெய்ப்பொருள் காண்ப தறிவு.'],
    es: 'Lo diga quien lo diga, la sabiduría consiste en ver qué hay de verdad en ello.',
  },
  {
    number: 467,
    lines: ['எண்ணித் துணிக கருமம் துணிந்தபின்', 'எண்ணுவம் என்பது இழுக்கு.'],
    es: 'Piensa y después decídete; decir «ya lo pensaremos» cuando has empezado es un error.',
  },
  {
    number: 595,
    lines: ['வெள்ளத் தனைய மலர்நீட்டம் மாந்தர்தம்', 'உள்ளத் தனையது உயர்வு.'],
    es: 'El tallo del loto mide lo que el agua; la altura de las personas, lo que su ánimo.',
  },
  {
    number: 616,
    lines: ['முயற்சி திருவினை ஆக்கும் முயற்றின்மை', 'இன்மை புகுத்தி விடும்.'],
    es: 'El esfuerzo trae prosperidad; la falta de esfuerzo trae pobreza.',
  },
  {
    number: 619,
    lines: ['தெய்வத்தான் ஆகா தெனினும் முயற்சிதன்', 'மெய்வருத்தக் கூலி தரும்.'],
    es: 'Aunque el destino no lo conceda, el esfuerzo paga el salario del cuerpo que se cansa.',
  },
  {
    number: 664,
    lines: ['சொல்லுதல் யார்க்கும் எளிய அரியவாம்', 'சொல்லிய வண்ணம் செயல்.'],
    es: 'Decirlo es fácil para cualquiera; lo difícil es hacerlo como se ha dicho.',
  },
  {
    number: 783,
    lines: ['நவில்தொறும் நூல்நயம் போலும் பயில்தொறும்', 'பண்புடை யாளர் தொடர்பு.'],
    es: 'Un buen libro gusta más cuanto más se lee; la amistad de la gente noble, cuanto más se trata.',
  },
  {
    number: 786,
    lines: ['முகநக நட்பது நட்பன்று நெஞ்சத்து', 'அகநக நட்பது நட்பு.'],
    es: 'No es amistad la que solo sonríe con la cara; lo es la que alegra el corazón.',
  },
  {
    number: 787,
    lines: ['அழிவி னவைநீக்கி ஆறுய்த்து அழிவின்கண்', 'அல்லல் உழப்பதாம் நட்பு.'],
    es: 'Amistad es apartar del mal, guiar por el buen camino y compartir la pena en la desgracia.',
  },
  {
    number: 788,
    lines: ['உடுக்கை இழந்தவன் கைபோல ஆங்கே', 'இடுக்கண் களைவதாம் நட்பு.'],
    es: 'Como la mano que acude al vestido que se cae, la amistad acude al momento a quitar la pena.',
  },
  {
    number: 972,
    lines: ['பிறப்பொக்கும் எல்லா உயிர்க்கும் சிறப்பொவ்வா', 'செய்தொழில் வேற்றுமை யான்.'],
    es: 'Todos los seres son iguales por nacimiento; lo que los distingue es lo que hacen.',
  },
  {
    number: 1031,
    lines: ['சுழன்றும்ஏர்ப் பின்னது உலகம் அதனால்', 'உழந்தும் உழவே தலை.'],
    es: 'Por muchas vueltas que dé, el mundo va detrás del arado: aun con su fatiga, labrar es lo primero.',
  },
  {
    number: 1033,
    lines: ['உழுதுண்டு வாழ்வாரே வாழ்வார்மற் றெல்லாம்', 'தொழுதுண்டு பின்செல் பவர்.'],
    es: 'Viven de verdad quienes viven de labrar la tierra; los demás comen de su mano y van detrás.',
  },
];

/** The couplet of a day (day number since 1970-01-01). */
export const getKuralOfDay = (dayNumber: number): Kural =>
  KURALS[((dayNumber % KURALS.length) + KURALS.length) % KURALS.length];
