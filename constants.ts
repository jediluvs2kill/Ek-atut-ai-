
import { Layer, Metric, Question, Option } from './types';

export const METRICS: Metric[] = [
  { id: 'energy', name: 'Energy', layer: Layer.BUILD, description: 'Real effort and output' },
  { id: 'assets', name: 'Assets', layer: Layer.BUILD, description: 'Tangible value created' },
  { id: 'momentum', name: 'Momentum', layer: Layer.BUILD, description: 'Growth trajectory' },
  { id: 'legitimacy', name: 'Legitimacy', layer: Layer.GOVERN, description: 'Respect for rules/contracts' },
  { id: 'fairness', name: 'Fairness', layer: Layer.GOVERN, description: 'Value distribution' },
  { id: 'competence', name: 'Competence', layer: Layer.GOVERN, description: 'Right people in charge' },
  { id: 'ego_cut', name: 'Ego-Cut', layer: Layer.PURGE, description: 'Ability to admit mistakes' },
  { id: 'decay_removal', name: 'Decay-Removal', layer: Layer.PURGE, description: 'Removing bad parts fast' },
  { id: 'reset_ability', name: 'Reset Ability', layer: Layer.PURGE, description: 'Reinvention without collapse' },
];

const defaultOptions: Option[] = [
  { label: "Bilkul Nahi", value: 0 },
  { label: "Thoda Bahut / Kabhi Kabhi", value: 1 },
  { label: "Theek Thaak", value: 3 },
  { label: "Kaafi Solid / Systematised", value: 4 },
  { label: "Unbreakable / Ekdam Solid", value: 5 },
];

export const QUESTIONS: Question[] = [
  { id: 'q1', metricId: 'energy', text: 'Kya aap daily bina fail hue kaam kar rahe ho jo sach mein dikh raha hai?', weight: 1, options: defaultOptions },
  { id: 'q2', metricId: 'assets', text: 'Agar aap kal gayab ho jao, toh kya peeche koi kaam ki cheez bachegi?', weight: 1, options: defaultOptions },
  { id: 'q3', metricId: 'momentum', text: 'Kya kaam ki speed badh rahi hai, ya bas purani baaton pe chal rahe ho?', weight: 1, options: defaultOptions },
  { id: 'q4', metricId: 'legitimacy', text: 'Kya rules tab bhi follow hote hain jab koi dekh nahi raha hota?', weight: 1, options: defaultOptions },
  { id: 'q5', metricId: 'fairness', text: 'Kya sabko unke kaam ke hisaab se mil raha hai, ya bas politics chal rahi hai?', weight: 1, options: defaultOptions },
  { id: 'q6', metricId: 'competence', text: 'Kya sahi log sahi position pe hain jinki skills top level hain?', weight: 1, options: defaultOptions },
  { id: 'q7', metricId: 'ego_cut', text: 'Kya aap apni galti maanke 24 hours mein rasta badal sakte ho?', weight: 1, options: defaultOptions },
  { id: 'q8', metricId: 'decay_removal', text: 'System mein jo cheez kaam nahi kar rahi, kya usey turant nikaal dete ho?', weight: 1, options: defaultOptions },
  { id: 'q9', metricId: 'reset_ability', text: 'Kya aap poora system mita kar zero se pehle se behtar khada kar sakte ho?', weight: 1, options: defaultOptions },
];
