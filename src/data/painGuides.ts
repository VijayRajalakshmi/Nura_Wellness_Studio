export type PainId =
  | "lower-back"
  | "neck-shoulder"
  | "knee-joint"
  | "upper-back"
  | "hip-pelvic"
  | "migraine-headache"
  | "digestion-gut"
  | "stress-anxiety"
  | "insomnia-sleep"
  | "thyroid-hormone"
  | "blood-pressure"
  | "diabetes-metabolism"
  | "respiratory-asthma"
  | "wrist-fatigue";

export interface PainGuide {
  id: PainId;
  title: string;
  shortLabel: string;
  bodyArea: string;
  summary: string;
  naturopathyRemedies: string[];
  breathRecommendation: string;
  cautionNote: string;
}

export const PAIN_GUIDES: PainGuide[] = [
  {
    id: "lower-back",
    title: "Lower Back Pain & Sciatica",
    shortLabel: "Lower Back & Sciatica",
    bodyArea: "Lumbar Spine",
    summary:
      "Gentle spinal decompression, pelvic mobility, and posterior-chain release to ease lumbar stiffness and sciatic nerve irritation.",
    naturopathyRemedies: [
      "Apply a warm sesame oil compress or hot-water fomentation to the lumbar region for 12 minutes before practice.",
      "Avoid prolonged sitting; take a 2-minute standing stretch every 45 minutes.",
      "Include anti-inflammatory turmeric & ginger warm water in the morning.",
    ],
    breathRecommendation:
      "Slow 4-2-6 diaphragmatic exhalations to relax paraspinal muscle guarding.",
    cautionNote:
      "Avoid deep straight-legged forward folds if experiencing acute shooting pain down the leg or disc herniation.",
  },
  {
    id: "neck-shoulder",
    title: "Neck, Cervical & Shoulder Stiffness",
    shortLabel: "Neck & Shoulders",
    bodyArea: "Cervical & Upper Trapezius",
    summary:
      "Targeted cervical mobility, scapular opening, and thoracic extension to undo screen posture and frozen-shoulder tension.",
    naturopathyRemedies: [
      "Gentle contrast hydrotherapy (warm towel 3 min, cool towel 1 min) over the upper trapezius.",
      "Keep screens at eye level and sleep on a low, supportive cervical pillow.",
      "Practice slow shoulder-blade squeezes paired with exhaling sighs.",
    ],
    breathRecommendation:
      "Brahmari (Humming Bee Breath) to release jaw and sub-occipital tension.",
    cautionNote:
      "Never force neck circles backward if diagnosed with cervical spondylosis or vertigo.",
  },
  {
    id: "knee-joint",
    title: "Knee & Joint Pain (Arthritis Care)",
    shortLabel: "Knee & Joints",
    bodyArea: "Knees & Ankles",
    summary:
      "Low-impact synovial lubrication, quadriceps stabilization, and supported alignment to protect joint cartilage.",
    naturopathyRemedies: [
      "Warm Epsom salt (magnesium sulfate) foot and knee compress for 15 minutes in the evening.",
      "Favor warm, cooked, omega-rich meals (flaxseed, walnuts, steamed greens) to calm joint inflammation.",
      "Always place a folded yoga blanket under the knees during kneeling poses.",
    ],
    breathRecommendation:
      "Even 4-4 Sama Vritti breath to prevent breath-holding during weight-bearing.",
    cautionNote:
      "Skip deep squats and lotus sitting during active knee swelling; keep a micro-bend in standing knees.",
  },
  {
    id: "upper-back",
    title: "Upper Back & Desk Posture Pain",
    shortLabel: "Upper Back & Posture",
    bodyArea: "Thoracic Spine",
    summary:
      "Heart-opening backbends and thoracic twists to counter rounded shoulders, tech-neck, and mid-back knots.",
    naturopathyRemedies: [
      "Lie over a rolled bath towel placed vertically along the thoracic spine for 5 minutes daily.",
      "Stay hydrated to keep thoracic fascia supple throughout work hours.",
      "Alternate between seated and standing posture every hour.",
    ],
    breathRecommendation:
      "Thoracic rib-expansion inhales (5s inhale, 5s exhale) to mobilize stiff intercostals.",
    cautionNote:
      "Lift from the sternum rather than crunching the lower back during backbends.",
  },
  {
    id: "hip-pelvic",
    title: "Hip Tightness & Pelvic Pain",
    shortLabel: "Hips & Pelvis",
    bodyArea: "Hip Flexors & Piriformis",
    summary:
      "Progressive external and internal hip rotation to unlock tight psoas muscles, ease piriformis tension, and support pelvic circulation.",
    naturopathyRemedies: [
      "Warm hip bath (Sitz bath) for 10 minutes to relax deep pelvic floor tension.",
      "Gentle walking after long seated intervals to restore psoas length.",
      "Support outer knees with blocks or bolsters in seated hip openers.",
    ],
    breathRecommendation:
      "Long 4-2-7 exhales directed mentally toward the tightest hip crease.",
    cautionNote:
      "Keep ankles flexed in pigeon/hip openers to protect the knee ligaments.",
  },
  {
    id: "migraine-headache",
    title: "Headache, Migraine & Eye Strain",
    shortLabel: "Migraine & Headaches",
    bodyArea: "Cranial & Nervous System",
    summary:
      "Restorative, cooling postures and vagal-calming pranayama that reduce cranial vascular tension without harsh inversions.",
    naturopathyRemedies: [
      "Cold wet compress on the forehead while soaking feet in warm water (classic naturopathic derivative hydrotherapy).",
      "Practice 20-20-20 eye rest and gentle palming (warm palms over closed eyes).",
      "Sip coriander-fennel infused water and avoid skipping meals.",
    ],
    breathRecommendation:
      "Sheetali (Cooling Breath) and gentle Nadi Shodhana (Alternate Nostril Breathing).",
    cautionNote:
      "Avoid full headstands or strenuous breath retention during an active migraine aura.",
  },
  {
    id: "digestion-gut",
    title: "Digestion, Bloating & Acidity",
    shortLabel: "Digestion & Gut",
    bodyArea: "Abdominal & Vagus Nerve",
    summary:
      "Gentle abdominal compression, seated twists, and post-meal Vajrasana to stimulate peristalsis and soothe acid reflux.",
    naturopathyRemedies: [
      "Sit in Vajrasana (Thunderbolt Pose) for 5–10 minutes right after lunch and dinner.",
      "Sip warm cumin-fennel-ajwain infusion 30 minutes after meals.",
      "Apply a cool mud or wet abdominal pack for 15 minutes on an empty stomach for chronic acidity.",
    ],
    breathRecommendation:
      "Gentle belly breathing (Abdominal Pranayama) to activate rest-and-digest motility.",
    cautionNote:
      "Practice deep twists and forward folds at least 2.5–3 hours after a full meal.",
  },
  {
    id: "stress-anxiety",
    title: "Stress, Anxiety & Cortisol Reset",
    shortLabel: "Stress & Anxiety",
    bodyArea: "Autonomic Nervous System",
    summary:
      "Grounding postures and extended-exhale pranayama designed to shift the nervous system from fight-or-flight into deep calm.",
    naturopathyRemedies: [
      "Morning sunlight exposure (10–15 minutes) to anchor healthy circadian cortisol rhythms.",
      "Warm ashwagandha-cardamom or chamomile herbal tea in the early evening.",
      "Barefoot grounding walk on natural grass or earth for 10 minutes.",
    ],
    breathRecommendation:
      "4-2-8 Extended Exhale or Nadi Shodhana to rapidly elevate heart-rate variability.",
    cautionNote:
      "Keep eyes softly open or gaze downward if closing the eyes triggers restlessness.",
  },
  {
    id: "insomnia-sleep",
    title: "Insomnia & Deep Sleep Recovery",
    shortLabel: "Sleep & Insomnia",
    bodyArea: "Pineal & Parasympathetic",
    summary:
      "Evening restorative sequences and legs-up-the-wall decompression to quiet racing thoughts and invite restorative sleep.",
    naturopathyRemedies: [
      "Warm foot bath with a pinch of rock salt 30 minutes before bedtime.",
      "Dim overhead blue lights 60 minutes before sleep; massage soles with warm sesame or ghee.",
      "Eat a light, early dinner at least 2.5 hours before lying down.",
    ],
    breathRecommendation:
      "Chandra Bhedana (Left-Nostril Cooling Breath) for 8–10 slow rounds.",
    cautionNote:
      "Avoid energizing backbends or fast Kapalabhati within 3 hours of bedtime.",
  },
  {
    id: "thyroid-hormone",
    title: "Thyroid & Hormonal Balance (PCOS)",
    shortLabel: "Thyroid & Hormones",
    bodyArea: "Endocrine & Throat/Pelvis",
    summary:
      "Gentle throat-stimulating backbends, pelvic blood-flow openers, and stress-lowering breathwork for endocrine harmony.",
    naturopathyRemedies: [
      "Include selenium- and zinc-rich whole foods (pumpkin seeds, soaked almonds, leafy greens).",
      "Prioritize consistent sleep-wake times to protect the HPT and HPO hormonal axes.",
      "Practice Ujjayi (Victorious Breath) gently to stimulate throat circulation.",
    ],
    breathRecommendation:
      "Soft Ujjayi Pranayama (4s inhale, 6s exhale) with relaxed shoulders.",
    cautionNote:
      "In hyperthyroidism, favor cooling restorative poses over vigorous heat-building flows.",
  },
  {
    id: "blood-pressure",
    title: "Blood Pressure & Heart Calm",
    shortLabel: "Blood Pressure",
    bodyArea: "Cardiovascular System",
    summary:
      "Non-straining, horizontal and gently elevated postures that promote arterial relaxation without spiking blood pressure.",
    naturopathyRemedies: [
      "Reduce refined sodium; emphasize potassium-rich seasonal fruits, coconut water, and steamed vegetables.",
      "Practice 10 minutes of daily guided Savasana or Yoga Nidra.",
      "Maintain steady, unforced breathing — never hold the breath tightly.",
    ],
    breathRecommendation:
      "Smooth 4-0-6 breath with zero breath retention (no Kumbhaka).",
    cautionNote:
      "Avoid full inversions (Headstand, Shoulderstand) and intense breath-holds with uncontrolled hypertension.",
  },
  {
    id: "diabetes-metabolism",
    title: "Diabetes & Metabolic Vitality",
    shortLabel: "Diabetes & Metabolism",
    bodyArea: "Pancreas & Large Muscles",
    summary:
      "Large-muscle strengthening poses combined with gentle pancreatic-massaging twists to enhance natural insulin sensitivity.",
    naturopathyRemedies: [
      "Take a 15-minute gentle walk after major meals to blunt post-meal glucose spikes.",
      "Include soaked fenugreek (methi) seeds and high-fiber greens in daily nutrition.",
      "Combine strength-building standing asanas with restorative cortisol reduction.",
    ],
    breathRecommendation:
      "Steady 4-1-5 rhythmic breathing to build clean metabolic warmth.",
    cautionNote:
      "Monitor blood glucose before vigorous practice and keep a light snack nearby if on medication.",
  },
  {
    id: "respiratory-asthma",
    title: "Respiratory, Asthma & Sinus Relief",
    shortLabel: "Breathing & Sinus",
    bodyArea: "Lungs & Thoracic Cavity",
    summary:
      "Chest-expanding postures and gentle airway-clearing pranayama to increase vital lung capacity and ease nasal congestion.",
    naturopathyRemedies: [
      "Warm eucalyptus or ajwain steam inhalation for 5 minutes to clear sinus passages.",
      "Stay well-hydrated with warm tulsi-ginger water to keep mucus thin.",
      "Practice in a clean, dust-free, well-ventilated room.",
    ],
    breathRecommendation:
      "Dirga (Three-Part) Yogic Breathing — belly, ribs, then upper chest.",
    cautionNote:
      "Avoid forceful rapid breathing during an acute asthma flare; keep inhalations gentle.",
  },
  {
    id: "wrist-fatigue",
    title: "Wrist, Ankle & Energy Fatigue",
    shortLabel: "Wrists, Ankles & Fatigue",
    bodyArea: "Extremities & Vitality",
    summary:
      "Joint-freeing Sukshma Vyayama (subtle joint rotations) and gentle restorative flows to rebuild energy without wrist strain.",
    naturopathyRemedies: [
      "Perform slow wrist and ankle circles every 2 hours during computer work.",
      "Alternate warm-cool hand soak for 5 minutes to soothe carpal tunnel tightness.",
      "Use folded mats or fists/forearms instead of flat wrists in tabletop poses.",
    ],
    breathRecommendation:
      "Gentle 4-2-4 balanced vitality breathing.",
    cautionNote:
      "Avoid full plank or crow pose during acute wrist tendinitis.",
  },
];
