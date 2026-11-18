import raw from "@/data/health.json";

export type HKind = "dental" | "multi" | "trauma" | "maternity" | "child" | "derma" | "physio" | "ayurved" | "chest" | "general";

export type HealthBiz = {
  slug: string;
  name: string;
  hi?: string;
  type: "hospital" | "clinic";
  kind: HKind;
  rating: number;
  reviews: number;
  phone: string;
  address: string;
  open24: boolean;
  opens?: string;
  country?: "IN" | "OM" | "QA" | "KW" | "SA" | "BD";
  city?: string;
  doctors?: { name: string; role: string; qual?: string }[];
};

export const healthList = raw as HealthBiz[];
export const getHealth = (slug: string) => healthList.find((b) => b.slug === slug);

// "isOman" now means any Arabic-region Gulf site (Oman or Qatar): Arabic secondary lines instead of Hindi.
export const isOman = (b: HealthBiz) => b.country === "OM" || b.country === "QA" || b.country === "KW" || b.country === "SA";
export const cityOf = (b: HealthBiz) => b.city ?? "Azamgarh";
export const regionOf = (b: HealthBiz) => (b.country === "BD" ? "Bangladesh" : b.country === "SA" ? "Saudi Arabia" : b.country === "KW" ? "Kuwait" : b.country === "QA" ? "Qatar" : isOman(b) ? "Oman" : "Uttar Pradesh");
export const hasRating = (b: HealthBiz) => b.rating > 0 && b.reviews > 0;

export function tel(b: HealthBiz): string {
  if (b.phone.trim().startsWith("+")) return "+" + b.phone.replace(/\D/g, "");
  const d = b.phone.replace(/\D/g, "").replace(/^0/, "");
  return d ? `+91${d}` : "";
}
export function isMobile(b: HealthBiz): boolean {
  return /^\+91[6-9]\d{9}$/.test(tel(b)) || /^\+968[79]\d{7}$/.test(tel(b)) || /^\+974[3567]\d{7}$/.test(tel(b)) || /^\+8801[3-9]\d{8}$/.test(tel(b));
}
export function waLink(b: HealthBiz, text: string): string {
  return isMobile(b) ? `https://wa.me/${tel(b).slice(1)}?text=${encodeURIComponent(text)}` : "";
}
export function mapQuery(b: HealthBiz): string {
  return `${b.name} ${b.address} ${cityOf(b)} ${regionOf(b)}`.replace(/\s+/g, " ").trim();
}
export function placeLine(b: HealthBiz): string {
  const p = `${cityOf(b)}, ${regionOf(b)}`;
  return b.address ? `${b.address}, ${p}` : p;
}

export type Palette = { c1: string; c2: string; soft: string; dark: string };
export const palettes: Record<HKind, Palette> = {
  dental: { c1: "#0e7490", c2: "#14b8a6", soft: "#e6f6f8", dark: "#083344" },
  multi: { c1: "#0b5cab", c2: "#0ea5a4", soft: "#eaf3fc", dark: "#0a2a4d" },
  trauma: { c1: "#b42318", c2: "#0b5cab", soft: "#fdeceb", dark: "#3b0d0a" },
  maternity: { c1: "#be185d", c2: "#7c3aed", soft: "#fdeef6", dark: "#3d0a24" },
  child: { c1: "#0284c7", c2: "#f59e0b", soft: "#e8f6fd", dark: "#082f49" },
  derma: { c1: "#0f766e", c2: "#c026d3", soft: "#e6f6f4", dark: "#042f2c" },
  physio: { c1: "#2563eb", c2: "#16a34a", soft: "#eaf0fe", dark: "#0b1f4d" },
  ayurved: { c1: "#166534", c2: "#b45309", soft: "#eaf6ee", dark: "#0b2e18" },
  chest: { c1: "#1d4ed8", c2: "#0891b2", soft: "#e9effd", dark: "#0c1f5c" },
  general: { c1: "#0369a1", c2: "#16a34a", soft: "#e7f3fa", dark: "#06263c" },
};

export type Dept = {
  slug: string;
  name: string;
  hi: string;
  icon: string;
  blurb: string;
  conditions: string[];
  care: string[];
};

const D = (slug: string, name: string, hi: string, icon: string, blurb: string, conditions: string[], care: string[]): Dept => ({ slug, name, hi, icon, blurb, conditions, care });

export const depts: Record<string, Dept> = {
  "general-medicine": D("general-medicine", "General Medicine", "सामान्य चिकित्सा", "stethoscope", "First-line care for fever, infections, diabetes, blood pressure and everyday illness, with a clear plan and follow-up.", ["Fever & infections", "Diabetes & thyroid", "High blood pressure", "Cough, cold & breathing trouble", "Stomach & digestion problems", "Weakness & body pain"], ["Full check-up and history", "Blood and urine tests", "Medicine plan you can follow", "Diet and lifestyle advice"]),
  pediatrics: D("pediatrics", "Pediatrics (Child Care)", "बाल रोग", "baby", "Gentle, expert care for newborns, infants and children, from fever and cough to growth and nutrition.", ["Newborn care & jaundice", "Fever, cough & cold", "Diarrhoea & dehydration", "Asthma & allergies in children", "Growth & nutrition", "Vaccinations"], ["Newborn and child check-ups", "Vaccination schedule", "Growth and weight monitoring", "Round-the-clock advice for parents"]),
  gynecology: D("gynecology", "Gynecology & Maternity", "स्त्री एवं प्रसूति रोग", "heart", "Safe, respectful care for women through pregnancy, delivery and every stage of life.", ["Pregnancy check-ups", "Normal & caesarean delivery", "Irregular periods & PCOS", "White discharge & infections", "Family planning", "Post-delivery care"], ["Antenatal check-ups and scans", "Delivery care", "Mother and baby follow-up", "Women's health screening"]),
  orthopedics: D("orthopedics", "Orthopedics (Bone & Joint)", "हड्डी एवं जोड़ रोग", "bone", "Diagnosis and treatment for fractures, joint pain, spine and sports injuries.", ["Fractures & dislocations", "Knee, hip & shoulder pain", "Back & neck pain", "Arthritis", "Sports injuries", "Post-accident care"], ["X-ray guided diagnosis", "Plaster and fracture care", "Surgery where needed", "Physiotherapy after treatment"]),
  "general-surgery": D("general-surgery", "General Surgery", "सामान्य शल्य चिकित्सा", "scalpel", "Planned and urgent surgical care with clear explanation before every procedure.", ["Appendix & hernia", "Gallbladder stones", "Piles & fissure", "Abscess & wound care", "Lumps & swelling", "Pre-surgery check-up"], ["Surgical consultation", "Day-care and planned surgery", "Operation theatre care", "Post-operative follow-up"]),
  "emergency-trauma": D("emergency-trauma", "Emergency & Trauma Care", "आपातकालीन सेवा", "ambulance", "Immediate help for accidents, chest pain, breathing trouble and every medical emergency.", ["Road accidents & injuries", "Chest pain", "Breathing difficulty", "Snake & animal bites", "Poisoning", "Sudden high fever or seizure"], ["Immediate assessment", "Stabilising treatment", "Fracture and wound care", "Admission and referral support"]),
  "critical-care": D("critical-care", "Critical Care (ICU)", "गहन चिकित्सा (ICU)", "pulse", "Close monitoring and intensive treatment for seriously ill patients.", ["Severe infections", "Breathing support", "Post-surgery monitoring", "Heart & stroke emergencies", "Multi-organ problems", "Observation after accidents"], ["Continuous monitoring", "Oxygen and life support", "Round-the-clock nursing", "Family updates"]),
  radiology: D("radiology", "X-Ray & Ultrasound", "एक्स-रे एवं अल्ट्रासाउंड", "scan", "Quick, clear imaging to help doctors find the problem faster.", ["X-ray", "Ultrasound (USG)", "Pregnancy scans", "Abdomen & pelvis scans", "Doctor-advised imaging", "Reports the same day"], ["Same-day imaging", "Reports shared with your doctor", "Pregnancy scans", "Emergency imaging"]),
  pathology: D("pathology", "Pathology & Lab Tests", "पैथोलॉजी / जाँच", "flask", "Reliable blood, urine and other tests with reports delivered on time.", ["Complete blood count", "Sugar, thyroid & lipid tests", "Liver & kidney tests", "Fever panel (dengue, malaria, typhoid)", "Urine tests", "Health check-up packages"], ["Sample collection", "Quick reporting", "Reports to your phone", "Doctor review of results"]),
  ent: D("ent", "ENT", "कान, नाक, गला", "ear", "Care for ear, nose and throat problems for adults and children.", ["Ear pain & discharge", "Sinus & blocked nose", "Sore throat & tonsils", "Hearing problems", "Snoring", "Dizziness"], ["Ear, nose and throat examination", "Medical treatment", "Minor procedures", "Follow-up care"]),
  dermatology: D("dermatology", "Dermatology (Skin Care)", "त्वचा रोग", "sparkle", "Medical treatment for skin, hair and nail problems from an experienced skin specialist.", ["Acne & pimples", "Pigmentation & dark spots", "Fungal infections & itching", "Eczema & psoriasis", "Allergy & rashes", "Warts & skin tags"], ["Skin examination", "Medical treatment plan", "Skin-care advice", "Follow-up visits"]),
  "hair-scalp": D("hair-scalp", "Hair & Scalp Care", "बाल एवं स्कैल्प", "sparkle", "Find the cause of hair fall and dandruff and treat it step by step.", ["Hair fall", "Dandruff", "Thinning hair", "Itchy scalp", "Patchy hair loss", "Premature greying"], ["Scalp examination", "Blood test advice", "Treatment plan", "Regular review"]),
  "cosmetic-skin": D("cosmetic-skin", "Skin Glow & Cosmetology", "त्वचा की चमक", "sparkle", "Safe, doctor-guided treatments for clearer, healthier-looking skin.", ["Acne scars", "Uneven skin tone", "Tanning", "Dull skin", "Open pores", "Dark circles"], ["Skin analysis", "Doctor-guided treatments", "Home-care routine", "Review visits"]),
  physiotherapy: D("physiotherapy", "Physiotherapy", "फिजियोथेरेपी", "hand", "Hands-on rehabilitation to reduce pain, restore movement and get you back to normal life.", ["Back & neck pain", "Knee & joint pain", "Frozen shoulder", "Sciatica", "After fracture or surgery", "Paralysis & stroke recovery"], ["Assessment of posture and movement", "Exercise therapy", "Electro-therapy", "Home exercise plan"]),
  "pain-rehab": D("pain-rehab", "Pain Management", "दर्द प्रबंधन", "pulse", "A clear plan for long-lasting pain, without relying only on painkillers.", ["Chronic back pain", "Neck & shoulder pain", "Arthritis pain", "Heel pain", "Tennis & golfer's elbow", "Muscle spasm"], ["Pain assessment", "Manual therapy", "Exercises to prevent return", "Posture advice"]),
  "sports-injury": D("sports-injury", "Sports Injury Care", "खेल चोट उपचार", "bone", "Recover from sprains, strains and ligament injuries and return to play safely.", ["Ankle sprain", "Knee ligament injury", "Muscle tear", "Shoulder injury", "Tendon pain", "Post-surgery rehab"], ["Injury assessment", "Rehab programme", "Strength & balance training", "Return-to-sport plan"]),
  "neuro-rehab": D("neuro-rehab", "Neuro Rehabilitation", "न्यूरो रिहैबिलिटेशन", "brain", "Structured therapy to rebuild movement and independence after stroke or nerve injury.", ["Stroke recovery", "Facial palsy", "Parkinson's support", "Nerve injury", "Balance problems", "Weakness in limbs"], ["Movement assessment", "Therapy plan", "Family training", "Regular progress review"]),
  pulmonology: D("pulmonology", "Pulmonology (Chest Care)", "छाती रोग", "lungs", "Diagnosis and long-term care for cough, breathlessness, asthma and chest infections.", ["Long-lasting cough", "Asthma", "COPD & smoker's cough", "Breathlessness", "Chest infection", "Wheezing"], ["Chest examination", "Chest X-ray advice", "Breathing tests", "Inhaler and medicine guidance"]),
  "tb-care": D("tb-care", "TB (Tuberculosis) Care", "टीबी की जाँच और इलाज", "lungs", "Early testing and complete treatment guidance for tuberculosis.", ["Cough for more than 2 weeks", "Evening fever", "Weight loss", "Blood in sputum", "Night sweats", "Contact of a TB patient"], ["Sputum and X-ray advice", "Treatment plan", "Regular follow-up", "Family screening"]),
  "asthma-copd": D("asthma-copd", "Asthma & COPD", "दमा एवं सीओपीडी", "lungs", "Control your breathing with the right medicines, inhaler technique and a clear action plan.", ["Asthma", "COPD", "Allergic cough", "Seasonal wheeze", "Breathlessness on walking", "Night-time cough"], ["Breathing assessment", "Inhaler training", "Trigger advice", "Regular review"]),
  ayurveda: D("ayurveda", "Ayurvedic Treatment", "आयुर्वेदिक उपचार", "leaf", "Traditional Ayurvedic care for long-standing problems, with advice on diet and daily routine.", ["Long-standing health problems", "Digestive trouble", "Joint pain", "Weakness & fatigue", "Stress & sleep", "Lifestyle disorders"], ["Detailed consultation", "Ayurvedic medicines", "Diet and routine advice", "Regular follow-up"]),
  "ayurveda-skin": D("ayurveda-skin", "Skin Diseases (Ayurveda)", "चर्म रोग", "leaf", "Ayurvedic treatment for chronic skin problems that need patience and regular follow-up.", ["Eczema & itching", "Psoriasis", "Fungal infection", "Acne", "White patches", "Recurring rashes"], ["Skin and history review", "Ayurvedic medicines", "Diet advice", "Review visits"]),
  "private-health": D("private-health", "Private Health Consultation", "गुप्त रोग परामर्श", "shield", "Confidential, respectful consultation for sensitive health concerns.", ["Men's health concerns", "Women's health concerns", "Weakness & low energy", "Relationship health", "Infections", "Fertility advice"], ["Private one-to-one consultation", "Treatment plan", "Confidential records", "Follow-up"]),
  "newborn-care": D("newborn-care", "Newborn Care", "नवजात शिशु देखभाल", "baby", "Specialist care for babies in their first weeks, with calm guidance for new parents.", ["Newborn jaundice", "Feeding problems", "Low birth weight", "Breathing trouble", "Newborn infections", "Routine newborn check-up"], ["Newborn examination", "Feeding support", "Jaundice monitoring", "Parent guidance"]),
  vaccination: D("vaccination", "Vaccination", "टीकाकरण", "shield", "Keep your child protected with the right vaccines at the right time.", ["Birth vaccines", "Routine childhood vaccines", "Booster doses", "Seasonal vaccines", "Travel vaccines", "Catch-up vaccination"], ["Vaccination schedule", "Safe administration", "Vaccination card", "Reminders"]),
  "preventive-checkup": D("preventive-checkup", "Health Check-ups", "स्वास्थ्य जाँच", "check", "Find problems early with a simple check-up for you and your family.", ["Annual check-up", "Diabetes screening", "BP check", "Cholesterol check", "Thyroid check", "Pre-job or travel check-up"], ["Basic examination", "Lab tests", "Doctor review", "Advice and follow-up"]),
  "chronic-care": D("chronic-care", "Diabetes & BP Care", "मधुमेह एवं बीपी", "pulse", "Steady, long-term care to keep sugar and blood pressure under control.", ["Diabetes", "High blood pressure", "Thyroid", "Cholesterol", "Weight management", "Medicine review"], ["Regular monitoring", "Medicine plan", "Diet advice", "Reminders"]),
};

const dental = (slug: string, name: string, hi: string, blurb: string, conditions: string[], care: string[]) => D(slug, name, hi, "sparkle", blurb, conditions, care);
Object.assign(depts, {
  "general-dentistry": dental("general-dentistry", "General Dentistry", "طب الأسنان العام", "Check-ups, cleaning, fillings and gum care to keep your whole family's teeth healthy.", ["Tooth pain", "Cavities & fillings", "Scaling & polishing", "Gum problems", "Root canal treatment", "Tooth extraction"], ["Examination and X-ray where needed", "Clear explanation and options", "Gentle treatment", "Aftercare advice"]),
  orthodontics: dental("orthodontics", "Braces & Orthodontics", "تقويم الأسنان", "Straighter teeth and a better bite with braces or clear aligners, planned for you.", ["Crowded teeth", "Gaps between teeth", "Overbite & underbite", "Braces", "Clear aligners"], ["Assessment and photos", "Treatment plan with timing", "Regular adjustment visits", "Retainers after treatment"]),
  "cosmetic-dentistry": dental("cosmetic-dentistry", "Cosmetic Dentistry", "تجميل الأسنان", "Whitening, veneers and smile design for a natural, confident smile.", ["Teeth whitening", "Veneers", "Smile design", "Chipped or stained teeth", "Dental crowns"], ["Smile consultation", "Options and shade matching", "Careful treatment", "Care tips to keep results"]),
  "pediatric-dentistry": dental("pediatric-dentistry", "Children's Dentistry", "أسنان الأطفال", "Friendly dental care for children, from first visits to prevention.", ["First dental visit", "Milk teeth cavities", "Fluoride & sealants", "Thumb sucking & habits", "Dental emergencies"], ["Calm, child-friendly visit", "Simple explanation for parents", "Prevention advice", "Regular check-ups"]),
});
const AR: Record<string, string> = {
  "general-medicine": "الطب العام", pediatrics: "طب الأطفال", gynecology: "النساء والولادة", orthopedics: "العظام والمفاصل", "general-surgery": "الجراحة العامة", "emergency-trauma": "الطوارئ والإصابات", "critical-care": "العناية المركزة", radiology: "الأشعة والسونار", pathology: "المختبر والتحاليل", ent: "الأنف والأذن والحنجرة", dermatology: "الأمراض الجلدية", "hair-scalp": "الشعر وفروة الرأس", "cosmetic-skin": "العناية بالبشرة", physiotherapy: "العلاج الطبيعي", "pain-rehab": "علاج الألم", "sports-injury": "إصابات الملاعب", "neuro-rehab": "التأهيل العصبي", pulmonology: "الصدرية", "newborn-care": "رعاية حديثي الولادة", vaccination: "التطعيمات", "preventive-checkup": "الفحوصات الدورية", "chronic-care": "السكري والضغط",
};

export const kindDepts: Record<HKind, string[]> = {
  dental: ["general-dentistry", "orthodontics", "cosmetic-dentistry", "pediatric-dentistry"],
  multi: ["general-medicine", "pediatrics", "gynecology", "orthopedics", "general-surgery", "emergency-trauma", "critical-care", "radiology", "pathology"],
  trauma: ["emergency-trauma", "orthopedics", "general-surgery", "critical-care", "radiology", "physiotherapy", "pathology"],
  maternity: ["gynecology", "pediatrics", "newborn-care", "radiology", "pathology", "general-medicine"],
  child: ["pediatrics", "newborn-care", "vaccination", "emergency-trauma", "pathology", "general-medicine"],
  derma: ["dermatology", "hair-scalp", "cosmetic-skin"],
  physio: ["physiotherapy", "pain-rehab", "sports-injury", "neuro-rehab"],
  ayurved: ["ayurveda-skin", "ayurveda", "private-health"],
  chest: ["pulmonology", "tb-care", "asthma-copd"],
  general: ["general-medicine", "preventive-checkup", "chronic-care", "vaccination"],
};

export const deptsFor = (b: HealthBiz): Dept[] => kindDepts[b.kind].map((s) => (b.country === "BD" ? { ...depts[s], hi: "" } : isOman(b) ? { ...depts[s], hi: depts[s].hi && /[\u0600-\u06FF]/.test(depts[s].hi) ? depts[s].hi : AR[s] ?? "" } : depts[s]));

const TAG_AR: Record<HKind, string> = {
  dental: "ابتسامة صحية بعناية لطيفة", multi: "رعاية طبية متكاملة قريبة منك", trauma: "رعاية سريعة للحالات الطارئة", maternity: "رعاية آمنة للأم وطفلها", child: "رعاية كاملة لصحة طفلك", derma: "عناية موثوقة بالبشرة والشعر", physio: "تعافٍ بلا ألم مع العلاج الطبيعي", ayurved: "علاج تقليدي لراحة دائمة", chest: "رعاية متخصصة للصدر والتنفس", general: "طبيب العائلة بالقرب منك",
};
export const taglineFor = (b: HealthBiz): { en: string; hi: string } => {
  const t = kindTagline[b.kind];
  const en = b.kind === "general" ? `Your family's doctor in ${cityOf(b)}` : t.en;
  return { en, hi: b.country === "BD" ? "" : isOman(b) ? TAG_AR[b.kind] : t.hi };
};

export const kindTagline: Record<HKind, { en: string; hi: string }> = {
  dental: { en: "A healthy smile, with gentle care", hi: "" },
  multi: { en: "Complete multispeciality care, close to home", hi: "आपके अपने शहर में पूरा इलाज" },
  trauma: { en: "Fast trauma and emergency care when every minute counts", hi: "इमरजेंसी में हर मिनट की देखभाल" },
  maternity: { en: "Safe care for mothers and their little ones", hi: "माँ और बच्चे की सुरक्षित देखभाल" },
  child: { en: "Caring hands for your child's health", hi: "आपके बच्चे की सेहत की पूरी देखभाल" },
  derma: { en: "Clear skin, healthy hair, trusted expert care", hi: "त्वचा और बालों का भरोसेमंद इलाज" },
  physio: { en: "Move without pain. Recover with expert physiotherapy", hi: "दर्द से आराम, फिजियोथेरेपी से सही इलाज" },
  ayurved: { en: "Time-tested Ayurvedic care for lasting relief", hi: "आयुर्वेद से जड़ से इलाज" },
  chest: { en: "Breathe easy with expert chest care", hi: "सांस और छाती के रोगों का इलाज" },
  general: { en: "Your family's doctor in Azamgarh", hi: "आपके परिवार का अपना डॉक्टर" },
};

export const generalFaqs = (b: HealthBiz) => [
  { q: "How do I book an appointment?", a: `Use the Book Appointment page: pick a department, date and time, and send the request on WhatsApp. You can also call ${b.phone || "us"} directly.` },
  { q: "Do I need to bring old reports?", a: "Yes, please bring previous prescriptions, test reports and any scans. It helps the doctor decide faster." },
  ...(b.open24 ? [{ q: "Are you open for emergencies?", a: "Yes. This centre is listed as open 24 hours. For an emergency, call us first so the team can be ready for you." }] : [{ q: "What are your timings?", a: b.opens ? `Opening time is listed as ${b.opens}. Please call to confirm today's timing before you travel.` : "Please call us to confirm today's timing before you travel." }]),
  { q: "Can I get my reports on WhatsApp?", a: "Yes, ask the front desk to share reports on WhatsApp so you always have them on your phone." },
];

export const waBook = (b: HealthBiz, d: { dept: string; date: string; time: string; name: string; phone: string }) =>
  `Hello ${b.name}, I would like to book an appointment.\nDepartment: ${d.dept}\nDate: ${d.date}\nTime: ${d.time}\nPatient name: ${d.name}\nPhone: ${d.phone}\n(Sent from your website)`;
