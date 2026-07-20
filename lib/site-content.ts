export const siteImages = {
  logo: "/SRCLogoNew.png",
  homeHero: "/images/banners/home-hero.jpg",
  homeHeroVideo: "/images/inspiration/hero-research-loop.mp4",
  aboutHero: "/images/banners/about-hero.jpg",
  servicesHero: "/images/banners/services-hero.jpg",
  focusAreasHero: "/images/banners/focus-areas-hero.jpg",
  contactHero: "/images/banners/contact-hero.jpg",
  expertsHero: "/images/banners/experts-hero.jpg",
  intakeHero: "/images/banners/intake-hero.jpg",
  studyPulmonology: "/images/inspiration/study-pulmonology.jpg",
  studyVaccine: "/images/inspiration/study-vaccine.jpg",
  studyEndocrinology: "/images/inspiration/study-endocrinology.avif",
  studyGastro: "/images/inspiration/study-gastro.jpg",
} as const;

export const homeHighlights = [
  {
    heading: "Advancing the Science of Medicine",
    body:
      "Executing high-fidelity clinical trials with uncompromising scientific integrity to validate the next generation of medical treatments.",
  },
  {
    heading: "Bridging Patients to Breakthroughs",
    body:
      "Providing our community with safe, guided access to cutting-edge investigational therapies and novel clinical interventions.",
  },
  {
    heading: "Shaping the Future of Healthcare",
    body:
      "Dedicated research infrastructure and expert clinical teams work to translate scientific discovery into tangible, life-saving healthcare solutions.",
  },
];

export const homeStudySpotlights = [
  {
    title: "Pulmonary / Respiratory Diseases",
    summary:
      "Respiratory studies at SYRI focus on asthma, COPD, pneumonia, tuberculosis, and related pulmonary conditions with strong enrollment coordination and protocol discipline.",
    imageSrc: siteImages.studyPulmonology,
  },
  {
    title: "Immunology & Infectious Diseases",
    summary:
      "The site supports immunology and infectious disease research involving vaccine programs, immune-response monitoring, and structured enrollment for carefully managed patient populations.",
    imageSrc: siteImages.studyVaccine,
  },
  {
    title: "Endocrinology",
    summary:
      "Metabolic research spans obesity, type 1 diabetes, type 2 diabetes, and related endocrine conditions with a focus on sustained outcomes and participant follow-through.",
    imageSrc: siteImages.studyEndocrinology,
  },
  {
    title: "Gastroenterology",
    summary:
      "SYRI supports gastroenterology-focused research related to inflammatory bowel disease, IBS, liver conditions, and screening-linked pathways that benefit from structured patient engagement.",
    imageSrc: siteImages.studyGastro,
  },
] as const;

export const aboutIntro = [
  "SYRI Research Center is focused on innovative healthcare research with an emphasis on clinical rigor, patient safety, and operational discipline.",
  "The center supports clinical studies, patient engagement, and coordinated research operations across a range of therapeutic areas.",
];

export const services = [
  {
    title: "Clinical Trial Coordination",
    description:
      "SYRI Research conducts rigorous phase I through phase IV clinical trials across diverse therapeutic areas. The team collaborates closely with sponsors and contract research organizations to deliver robust, reliable data while maintaining high standards of patient care and safety.",
  },
  {
    title: "Site Management",
    description:
      "SYRI streamlines clinical trial execution through end-to-end operational support. The site management structure is designed to improve study start-up, accelerate enrollment, and sustain protocol compliance across the research lifecycle.",
  },
  {
    title: "Research Studies",
    description:
      "Beyond traditional interventional trials, SYRI supports observational studies, patient registries, real-world evidence generation, and post-market surveillance for a broader research portfolio.",
  },
];

export const focusAreas = [
  {
    title: "Oncology",
    description:
      "Research support for oncology-related studies with structured screening, enrollment coordination, treatment follow-through, and disciplined patient communication.",
    imageSrc: siteImages.aboutHero,
  },
  {
    title: "Cardiology / Vascular Disease",
    description:
      "Clinical studies involving cardiovascular and vascular conditions such as heart failure, atherosclerotic disease, hypertension, and related circulation-focused protocols.",
    imageSrc: siteImages.servicesHero,
  },
  {
    title: "Neurology",
    description:
      "Research into neurological disorders including stroke, epilepsy, neurodegenerative disease, and other central or peripheral nervous system conditions.",
    imageSrc: siteImages.homeHero,
  },
  {
    title: "Endocrinology",
    description:
      "Trials focused on obesity, type 1 diabetes, type 2 diabetes, and broader endocrine or metabolic disorders with attention to sustained outcomes.",
    imageSrc: siteImages.studyEndocrinology,
  },
  {
    title: "Gastroenterology",
    description:
      "Research related to inflammatory bowel disease, IBS, liver conditions, digestive disorders, and screening-linked gastrointestinal care pathways.",
    imageSrc: siteImages.studyGastro,
  },
  {
    title: "Hematology",
    description:
      "Hematology studies involving anemia, blood disorders, coagulation concerns, and related treatment or observational research programs.",
    imageSrc: siteImages.focusAreasHero,
  },
  {
    title: "Immunology & Infectious Diseases",
    description:
      "Studies involving immune-mediated conditions, infectious diseases, immunizations, and vaccine-related or therapeutic infectious disease research.",
    imageSrc: siteImages.studyVaccine,
  },
  {
    title: "Musculoskeletal",
    description:
      "Clinical research involving musculoskeletal pain, inflammatory conditions, mobility limitations, and related therapy pathways affecting bones, joints, and muscles.",
    imageSrc: siteImages.contactHero,
  },
  {
    title: "Nephrology / Urology",
    description:
      "Research involving kidney disease, urinary disorders, bladder health, renal function concerns, and related nephrology or urology protocols.",
    imageSrc: siteImages.intakeHero,
  },
  {
    title: "Ophthalmology",
    description:
      "Clinical studies involving dry eye disease, glaucoma, retinal conditions, macular degeneration, and broader vision-care research.",
    imageSrc: siteImages.homeHero,
  },
  {
    title: "Orthopedics / Podiatry",
    description:
      "Orthopedic and podiatric studies involving bone, joint, spine, gait, lower-extremity, and foot-related treatment or recovery pathways.",
    imageSrc: siteImages.servicesHero,
  },
  {
    title: "Otolaryngology",
    description:
      "Research focused on ear, nose, and throat conditions including airway, sinus, hearing, and related otolaryngology treatment programs.",
    imageSrc: siteImages.contactHero,
  },
  {
    title: "Pediatrics / Neonatology",
    description:
      "Research involving pediatric and neonatal populations, including child development, respiratory concerns, vaccines, and early-life care studies.",
    imageSrc: siteImages.intakeHero,
  },
  {
    title: "Pharmacology / Toxicology",
    description:
      "Studies involving medication response, therapeutic safety, dosing behavior, adverse-event tracking, and toxicology-related research oversight.",
    imageSrc: siteImages.focusAreasHero,
  },
  {
    title: "Psychiatry / Psychology",
    description:
      "Research support for depression, anxiety, ADHD, schizophrenia, behavioral health conditions, and broader mental-health treatment studies.",
    imageSrc: siteImages.contactHero,
  },
  {
    title: "Pulmonary / Respiratory Diseases",
    description:
      "Clinical research targeting asthma, chronic obstructive pulmonary disease (COPD), pneumonia, tuberculosis (TB), and related respiratory conditions.",
    imageSrc: siteImages.studyPulmonology,
  },
  {
    title: "Rheumatology",
    description:
      "Clinical work involving rheumatoid arthritis, systemic lupus erythematosus (SLE), psoriatic arthritis, and other inflammatory or autoimmune conditions.",
    imageSrc: siteImages.contactHero,
  },
  {
    title: "Trauma / Emergency Medicine",
    description:
      "Research pathways involving urgent-care, trauma, emergency presentation, acute stabilization, and fast-moving treatment or observation workflows.",
    imageSrc: siteImages.focusAreasHero,
  },
];

export const experts = [
  {
    name: "Dr. Akinyinka Ajelabi",
    specialty: "Pulmonologist",
    imageSrc: "/images/experts/dr-akinyinka-ajelabi.jpg",
    blurb: "Pulmonology expert with 9 years of research experience.",
  },
  {
    name: "Dr. Sharifa Glass",
    specialty: "Pediatrics",
    imageSrc: "/images/experts/dr-sharifa-glass.jpg",
    blurb: "Pediatric expert with 6 years research experience.",
  },
  {
    name: "Dr. Uday Khosla",
    specialty: "Nephrology",
    imageSrc: "/images/experts/dr-uday-khosla.jpg",
    blurb: "Kidney health expert, 4 years research experience.",
  },
  {
    name: "Dr. Anand Balasubramanian",
    specialty: "Internal Medicine",
    imageSrc: "/images/experts/dr-anand-balasubramanian.jpg",
    blurb: "Internist with 7 years of research experience.",
  },
  {
    name: "Dr. Perihan Dimachkie",
    specialty: "Endocrinology",
    imageSrc: "/images/experts/dr-perihan-dimachkie.jpg",
    blurb: "Endocrinology specialist, 5 years research experience.",
  },
  {
    name: "Dr. Everald Manning",
    specialty: "Family Medicine",
    imageSrc: "/images/experts/dr-everald-manning.jpg",
    blurb: "Family medicine, 3 years of research experience.",
  },
  {
    name: "Dr. Milton Moore",
    specialty: "Dermatology",
    imageSrc: "/images/experts/dr-milton-moore.jpg",
    blurb: "Dermatologist, with 6 years research experience.",
  },
  {
    name: "Dr. Oben Ojong",
    specialty: "Dermatology",
    imageSrc: "/images/experts/dr-oben-ojong.jpg",
    blurb: "Dermatology expert, 5 years research experience.",
  },
  {
    name: "Dr. Thinh Q. Vo",
    specialty: "Pulmonologist",
    imageSrc: "/images/experts/dr-thinh-q-vo.jpg",
    blurb: "Pulmonologist with 5 years research experience.",
  },
  {
    name: "Dr. Kaveh Samani",
    specialty: "Internal Medicine",
    imageSrc: "/images/experts/dr-kaveh-samani.jpg",
    blurb: "Internal Medicine expert, 5 years research experience.",
  },
  {
    name: "Dr. Tessa Cervantes",
    specialty: "Dermatology",
    imageSrc: "/images/experts/dr-tessa-cervantes.jpg",
    blurb: "Dermatologist, with 4 years of research experience.",
  },
  {
    name: "Dr. Desai Ashesh",
    specialty: "Pulmonologist",
    imageSrc: "/images/experts/dr-desai-ashesh.jpg",
    blurb: "Pulmonologist with 6 years of research experience.",
  },
  {
    name: "Dr. Jewel Udenwagwu",
    specialty: "Internal Medicine",
    imageSrc: "/images/experts/dr-jewel-udenwagwu.jpg",
    blurb: "Internal Med expert with 3 years of research experience.",
  },
  {
    name: "Dr. Arif Shahzad",
    specialty: "Rheumatologist",
    imageSrc: "/images/experts/dr-arif-shahzad.jpg",
    blurb: "Rheumatologist, 6 years research experience.",
  },
  {
    name: "Dr. Ara Jenevizian",
    specialty: "Family Medicine",
    imageSrc: "/images/experts/dr-ara-jenevizian.jpg",
    blurb: "Family medicine, 6 years research experience.",
  },
  {
    name: "Dr. Osmund Agbo",
    specialty: "Pulmonologist",
    imageSrc: "/images/experts/dr-osmund-agbo.jpg",
    blurb: "Pulmonologist expert, 5 years research experience.",
  },
  {
    name: "Dr. Raju Mantena",
    specialty: "Pain Management",
    imageSrc: "/images/experts/dr-raju-mantena.jpg",
    blurb: "Pain Management, 4 years research experience.",
  },
  {
    name: "Dr. Nelson A. Tajong",
    specialty: "Gastroenterologist",
    imageSrc: "/images/experts/dr-nelson-a-tajong.jpg",
    blurb: "GI specialist, 6 years experience.",
  },
  {
    name: "Dr. Muhammad Rajput",
    specialty: "Pediatrics",
    imageSrc: "/images/brand/src-logo.jpg",
    blurb: "Pediatrician, with 7 years research experience.",
  },
];

export const contactDetails = {
  headquarters: ["13020 Dairy Ashford Rd", "Sugar Land, TX 77478"],
  email: "info@syriresearch.com",
  phone: "+12817109131",
  phoneDisplay: "+1 (281) 710-9131",
  generalLine: "+1 (281) 710-9131",
  hours: [
    "Monday - Friday 8am - 5pm",
  ],
  coverage:
    "Proudly serving multiple locations across Texas, including Pearland, The Woodlands, Kingwood, the Greater Houston area, and San Antonio.",
};

export const privacySections = [
  {
    title: "Commitment to Compliance and Data Protection",
    body:
      "SYRI Research Center presents itself as committed to regulatory compliance, data protection, and ethical research conduct across its clinical research activities.",
  },
  {
    title: "Regulatory Alignment and Adherence",
    body:
      "The policy references recognized research standards including Good Clinical Practice (GCP), FDA-aligned requirements, ethical human-subject protections, and structured data privacy procedures.",
  },
  {
    title: "Privacy and Confidentiality Principles",
    body:
      "The website states that data collection should be limited to what is necessary, tied to disclosed research and operational purposes, and restricted to authorized personnel using reasonable safeguards.",
  },
  {
    title: "HIPAA Compliance and Health Information Protection",
    body:
      "Where protected health information is involved, the policy indicates alignment with HIPAA-related handling standards, controlled access, and secure communication of sensitive records.",
  },
  {
    title: "Data Security Measures",
    body:
      "The policy describes administrative, technical, and physical safeguards, including access control, encrypted handling, secure storage practices, backup readiness, and monitoring for vulnerabilities.",
  },
  {
    title: "Ethical Research Practices",
    body:
      "SYRI emphasizes informed consent, participant respect, beneficence, scientific integrity, and transparent research operations as part of its ethical framework.",
  },
  {
    title: "Third-Party Service Providers",
    body:
      "The policy notes that external providers or partners may be engaged where necessary, with due diligence and confidentiality expectations intended to maintain comparable protection standards.",
  },
  {
    title: "Policy Updates and Contact Information",
    body:
      "The policy reserves the right to update compliance and privacy practices over time and directs inquiries through the center's designated communication channels.",
  },
];

export const termsSections = [
  {
    title: "Acceptance of Terms",
    body:
      "Use of the SYRI Research website is presented as acceptance of the published terms and conditions governing access to the site and its services.",
  },
  {
    title: "Intellectual Property Rights",
    body:
      "The content, publications, research materials, methodologies, and branding presented on the website are described as protected intellectual property owned by SYRI Research or its licensors.",
  },
  {
    title: "Restricted Use and Limited License",
    body:
      "The site allows limited non-commercial use for informational purposes while prohibiting unauthorized reproduction, redistribution, resale, scraping, or derivative reuse of protected content.",
  },
  {
    title: "Clinical Research Information Disclaimer",
    body:
      "The website content is presented as informational only and not as medical, legal, financial, or professional advice. Visitors are expected to seek qualified professional guidance where needed.",
  },
  {
    title: "User Conduct",
    body:
      "Users are expected to comply with applicable laws and avoid actions that disrupt, damage, overload, or attempt unauthorized access to any part of the site or related systems.",
  },
  {
    title: "Limitation of Liability",
    body:
      "The terms limit liability for direct or indirect damages arising from use of the website, the inability to use it, or reliance on the information provided through it.",
  },
  {
    title: "Privacy and Data Protection",
    body:
      "The terms defer privacy-related data handling expectations to the organization's privacy policy and its stated practices for collection, use, safeguarding, and disclosure.",
  },
  {
    title: "Third-Party Links, Modifications, and Jurisdiction",
    body:
      "The site reserves the right to modify the terms, disclaims responsibility for third-party sites reached through external links, and identifies governing-law and jurisdiction provisions for disputes.",
  },
];
