# Tamil calendar: sources and checks

Read on 2027-01-01. Most are secondary web sources; none of the printed works they cite has been checked.

## Calendar rules

- **Month start, sunset rule**: Wikipedia, [Tamil calendar](https://en.wikipedia.org/wiki/Tamil_calendar); [Drik Panchang, Puthandu](https://www.drikpanchang.com/festivals/puthandu/tamil-newyear-date-time.html).
- **First days of months** used in tests: [ishvaram.com](https://ishvaram.com/tamil-calendar/?month=2026-07) (Chennai), January–July 2026 and April–September 2027.
- **Sankranti moments** used in tests: Drik Panchang, Puthandu 2022 (08:56), 2027 (15:33), 2029 (03:56) and [Thai Pongal 2027](https://www.drikpanchang.com/festivals/pongal/thai-pongal-date-time.html?year=2027) (21:14, 14 January), IST.
- **Ayanamsa**: those four moments need 23.8629° at J2000 with no nutation. The same four moments fitted the constant and test it, so they are not an independent check; the month starts are.
- **Year names**: Wikipedia, [Samvatsara](https://en.wikipedia.org/wiki/Samvatsara) and [அறுபது ஆண்டுகள்](https://ta.wikipedia.org/wiki/அறுபது_ஆண்டுகள்). A few spellings follow common Tamil usage instead (தாது, சுபானு, பார்த்திப, விய, துன்முகி, பரிதாபி, பிரமாதீச, துன்மதி, ருத்ரோத்காரி).
- **Thiruvalluvar year**: CE + 31, changing on Thai 1: [ta.wikipedia](https://ta.wikipedia.org/wiki/திருவள்ளுவர்_ஆண்டு).
- **Natchathirams, tithis**: ta.wikipedia, [இந்திய வானியலின் 27 நட்சத்திரங்கள்](https://ta.wikipedia.org/wiki/இந்திய_வானியலின்_27_நட்சத்திரங்கள்), [திதி](https://ta.wikipedia.org/wiki/திதி,_பஞ்சாங்கம்).

## Hours

- **Nazhigai** (60 a day, 24 min) and the day from sunrise: ta.wikipedia, [தமிழர் காலக்கணிப்பு முறை](https://ta.wikipedia.org/wiki/தமிழர்_காலக்கணிப்பு_முறை).
- **Day parts** (6–10–14–18–22–2 h): Wikipedia, [Tamil units of measurement](https://en.wikipedia.org/wiki/Tamil_units_of_measurement). Stretching them to the real daylight and night is this app's choice.
- **Rahu kalam, Yamagandam, Kuligai**: [HinduTone](https://hindutone.com/astrology/rahu-kalam-yamagandam-gulika-kalam-explained/), [Gokshetra](https://gokshetra.com/rahu-kalam-yamagandam-gulika-timings-days-panchangam/); they agree for all seven weekdays. Kuligai and repetition: [tamildot.com](https://tamildot.com/?p=238).

## Festivals and customs

- Wikipedia: [Pongal](<https://en.wikipedia.org/wiki/Pongal_(festival)>), [Puthandu](https://en.wikipedia.org/wiki/Puthandu), [Aadi Perukku](https://en.wikipedia.org/wiki/Aadi_Perukku), [Kolam](https://en.wikipedia.org/wiki/Kolam), [Margazhi](https://en.wikipedia.org/wiki/Margazhi), [Evil eye](https://en.wikipedia.org/wiki/Evil_eye), [Benzoin](<https://en.wikipedia.org/wiki/Benzoin_(resin)>), [Ghanta](https://en.wikipedia.org/wiki/Ghanta).
- **Pongal abroad**: [HinduTone](https://hindutone.com/festivals/makar-sankranti-pongal-abroad/) applies the sunset rule locally, which gives 14 January 2027 for London and Paris. It does not mention Switzerland; the app computes the same rule for the user's location.
- **Religions, Switzerland**: Wikipedia, [Tamils](https://en.wikipedia.org/wiki/Tamils), [Sri Lankans in Switzerland](https://en.wikipedia.org/wiki/Sri_Lankans_in_Switzerland).
- **Footer verse**: Purananuru 192, Kaniyan Pungundranar; Spanish translation ours.

## Lunar festivals

Dates: [Drik Panchang, Tamil festivals](https://www.drikpanchang.com/tamil/tamil-calendar.html?year=2027), New Delhi, 2022–2032. The page gives dates, not the rules; the rules below are our deduction.

- **Tithi festivals** (Vinayagar Chathurthi, Ayudha Poojai, Deepavali, Soorasamharam, Shivaratri, Vaikunta Ekadasi): fitted to 2025–2028; they then gave the published dates of 2024, 2029 and 2030 unchanged.
- **Star festivals** (Thaipusam, Panguni Uthiram, Vaikasi Visakam, Thiruvathirai): the star at sunrise; for the first three, the eve when the full moon is over by then. **Karthigai Deepam**: the star at sunset. Two earlier versions failed on other years, so all the years were used to reach this one.
- Chennai (used by the app) and New Delhi (used by the lists) differ once in 2022–2032: Karthigai Deepam 2027, 11 and 12 December. For Thaipusam 2033 the star comes twice in the month and the two cities give 16 January and 12 February; there was no published date to settle it.
- Customs: the Wikipedia article named in each entry's `source`.

## Tirukkural

Text from [tk120404/thirukkural](https://github.com/tk120404/thirukkural), inserted by script; the letters of each couplet match [Project Madurai](https://www.projectmadurai.org/pm_etexts/utf8/pmuni0001.html). Spanish versions are ours, written with the help of the English gloss in the dataset.

## Hero scene

Wikipedia, [Brihadisvara Temple, Thanjavur](https://en.wikipedia.org/wiki/Brihadisvara_Temple,_Thanjavur), and IGNCA. What is sourced and what is approximate is listed at the top of `utils/tamilLandscape.ts`.

## Open points

- No source read for: மணி meaning both "bell" and "hour"; the Tamil spellings of Bhogi, Mattu and Kaanum Pongal, sambrani and drishti; the Pongal greeting; the Spanish glosses of seasons and day parts. Worth confirming with a Tamil speaker.
- The Vakya almanac is not computed.
- The star rule has no independent check: every year Drik Panchang served (2022–2032) was used to correct it.
- Wikipedia's article on Thiruvathira carries a warning about its writing; treat its details with care.
- The Deepavali greeting and several Tamil spellings of the lunar festivals have no source read.
