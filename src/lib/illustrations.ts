// Stable source ids, independent of order and translated heading text.
const artwork: Record<string, string> = {
  everyone:'brush', professionals:'dentists', notebook:'journal', services:'care',
  alphabet:'bonding', failsafe:'repair', abrz:'layer', projects:'chemistry', reading:'reading',
  'ch01-deep-caries-removal':'focus', 'ch02-evolution-adhesive':'clock',
  'ch03-immediate-dentin-sealing':'bonding', 'ch03-self-etch-adhesives':'vial',
  'brushing-guide':'brush', 'brushing-after-meals':'clock', 'bleaching-preparation':'care',
  'cracked-tooth-chewing-pain':'root',
  'caries-without-pain':'focus', 'tooth-sensitivity':'root', 'minimal-intervention-notes':'repair',
  'why-this-journal':'journal', 'saad-2026-intracanal-fracture-resistance':'root',
  'opdam-2014-longevity':'clock', 'hofsteenge-2023-extensive-composite':'repair',
  'saad-2026-everx-flow-favorable-fracture':'root', 'failsafe-concept':'focus',
  'li-2010-functional-monomers':'chemistry','fluoride-abrz-summary':'vial',
  'li-2013-phosphoric-acid-enamel':'bonding','what-is-abrz':'layer',
  'abrz-vs-bond-strength':'layer','ids-and-failuresafe-link':'bonding',
  'idea-documentation-photo-protocol':'focus','lesson-rubber-dam-isodam':'care',
  'lesson-cavity-engineering-focus':'focus','lesson-success-vs-survival':'reading',
  'open-question-endodontically-treated-teeth':'root',
  biomimetic:'biomimetic', filling:'repair', implant:'implant', 'root-canal':'root',
  veneers:'veneers', whitening:'care'
};
export function illustration(section:string, id:string) {
  return Object.hasOwn(artwork, id) ? artwork[id] : artwork[section] ?? 'reading';
}
