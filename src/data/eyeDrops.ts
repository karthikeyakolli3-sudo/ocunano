export type EyeDropType = {
  id: string;
  name: string;
  tagline: string;
  uses: string[];
  frequency: string;
  caution: string;
  illustration: 'lubricant' | 'antiAllergy' | 'antibiotic' | 'antiInflammatory' | 'dilating';
};

export const eyeDropTypes: EyeDropType[] = [
  {
    id: 'lubricant',
    name: 'Artificial Tears / Lubricants',
    tagline: 'The everyday rescuer for dry, tired, screen-strained eyes.',
    uses: [
      'Dry eye syndrome and a gritty, sandy feeling',
      'Screen fatigue — burning after long hours on a monitor',
      'Mild irritation from wind, AC, dust, or contact lenses',
      'Post-LASIK comfort and morning dryness',
    ],
    frequency: 'As needed, typically 4–6× daily. Preservative-free if used more than 4× a day.',
    caution: 'Choose preservative-free vials for frequent use — preservatives can irritate the cornea over time.',
    illustration: 'lubricant',
  },
  {
    id: 'antiAllergy',
    name: 'Anti-Allergic Drops',
    tagline: 'Stops the itch, redness, and watering of allergic conjunctivitis.',
    uses: [
      'Seasonal pollen and dust-mite allergies',
      'Itchy, watery, puffy eyes — allergic conjunctivitis',
      'Pet dander and environmental triggers',
      'Prevention before a known allergen exposure',
    ],
    frequency: 'Usually 2× daily, or as prescribed. Some are prophylactic — start before the season.',
    caution: 'Antihistamine drops sting briefly on instillation; use the cool-storage type for comfort.',
    illustration: 'antiAllergy',
  },
  {
    id: 'antibiotic',
    name: 'Antibiotic Drops',
    tagline: 'Clears bacterial infections — prescribed, never self-medicated.',
    uses: [
      'Bacterial conjunctivitis (pink eye with thick discharge)',
      'Corneal abrasions and injury protection',
      'Post-surgical infection prevention',
      'Recurrent styes and eyelid infections',
    ],
    frequency: 'Strictly as prescribed — typically 4–6× daily for a defined course. Finish the full course.',
    caution: 'Never use leftover antibiotics or share drops. Stopping early breeds resistance.',
    illustration: 'antibiotic',
  },
  {
    id: 'antiInflammatory',
    name: 'Anti-Inflammatory (Steroid / NSAID)',
    tagline: 'Calms inflammation in uveitis, post-op, and severe dry eye.',
    uses: [
      'Uveitis and other intraocular inflammation',
      'Post-cataract / post-surgery recovery',
      'Severe inflammatory dry eye and meibomian gland disease',
      'Reduction of corneal swelling',
    ],
    frequency: 'Tapered course under an ophthalmologist — frequency decreases over weeks.',
    caution: 'Steroids need eye-pressure monitoring. Long unmonitored use risks glaucoma and cataracts.',
    illustration: 'antiInflammatory',
  },
  {
    id: 'dilating',
    name: 'Dilating (Mydriatic / Cycloplegic)',
    tagline: 'Widens the pupil and relaxes the focusing muscle for exams.',
    uses: [
      'Dilated fundus exam — retinal screening',
      'Refraction in children (paralysis of accommodation)',
      'Uveitis pain relief and adhesion prevention',
      'Post-laser or intraocular surgery',
    ],
    frequency: 'Given by the clinician in-clinic, or a short prescribed course.',
    caution: 'Causes blurred near-vision and light sensitivity for hours — carry sunglasses and avoid driving.',
    illustration: 'dilating',
  },
];

export type Fact = {
  value: string;
  label: string;
};

export const facts: Fact[] = [
  { value: '3', label: 'Tear-film layers — lipid, aqueous, mucin. A thin lipid top coat is what stops evaporation.' },
  { value: '~66%', label: 'Drop in blink rate when staring at a screen — from ~15–20 blinks/min to ~5–7. Blinking is the eye\u2019s own squeegee.' },
  { value: '1', label: 'Drop is enough. The conjunctival sac holds only ~7–10 µL, so a second drop mostly washes out the first.' },
  { value: '5', label: 'Minutes to wait between different drops — or the second one flushes out the first.' },
  { value: '1 in 3', label: 'Adults experience dry-eye symptoms at some point — the most common reason for an eye-drop purchase.' },
];

export type Step = {
  title: string;
  detail: string;
  illustration: 'handwash' | 'pocket' | 'instill' | 'close' | 'punctum' | 'sterile';
};

export const steps: Step[] = [
  {
    title: 'Wash & dry your hands',
    detail: 'Clean hands first — the most common source of contamination is your own fingertips.',
    illustration: 'handwash',
  },
  {
    title: 'Tilt back, pull the lower lid down',
    detail: 'Look up and gently pull the lower eyelid out to form a small pocket. Don\u2019t touch the eyeball.',
    illustration: 'pocket',
  },
  {
    title: 'Instill one drop into the pocket',
    detail: 'Hold the bottle like a pen, tip down. One drop into the pocket — never directly onto the cornea.',
    illustration: 'instill',
  },
  {
    title: 'Close gently — don\u2019t squeeze',
    detail: 'Squeezing the lids pumps the drop straight into your tear duct and out. Close softly instead.',
    illustration: 'close',
  },
  {
    title: 'Press the inner corner for 1 minute',
    detail: 'Press where the nose meets the eye (punctum). This blocks the drain and keeps the medicine on the eye.',
    illustration: 'punctum',
  },
  {
    title: 'Wait 5 minutes before the next drop',
    detail: 'Different drops need 5 minutes apart. Never let the bottle tip touch your eye or lashes.',
    illustration: 'sterile',
  },
];

export type Myth = {
  claim: string;
  truth: string;
};

export const myths: Myth[] = [
  {
    claim: '\u201cMore drops means faster relief.\u201d',
    truth: 'No — one drop fills the conjunctival sac. A second drop right after just overflows and wastes product.',
  },
  {
    claim: '\u201cRefrigerating drops makes them stronger.\u201d',
    truth: 'Cold only soothes the sting of some antihistamine drops. It doesn\u2019t change the medicine\u2019s strength.',
  },
  {
    claim: '\u201cIt\u2019s fine to share my eye drops.\u201d',
    truth: 'Never. Bottle tips carry your own bacteria and can transmit infection to others — and vice versa.',
  },
  {
    claim: '\u201cThe dropper tip touching my lashes is harmless.\u201d',
    truth: 'Any contact contaminates the tip and the bottle. Keep it 1–2 cm above the eye and never let it touch.',
  },
  {
    claim: '\u201cI can stop antibiotics once it feels better.\u201d',
    truth: 'Finish the full course. Stopping early lets surviving bacteria multiply and develop resistance.',
  },
];
