// Unified source of truth for the 22 official Ibdaa research categories.
// Pure data module safe for both Node.js server scripts and browser clients.

export type CategoryDomainGroup =
  | 'life'
  | 'physical'
  | 'engineering'
  | 'computing'
  | 'social';

export type CategoryCode =
  | 'ANIM'
  | 'BEHA'
  | 'BCHM'
  | 'BMED'
  | 'ENBM'
  | 'CELL'
  | 'CHEM'
  | 'CBIO'
  | 'EAEV'
  | 'EBED'
  | 'EGSD'
  | 'ETSD'
  | 'ENEV'
  | 'MATS'
  | 'MATH'
  | 'MCRO'
  | 'PHYS'
  | 'PLNT'
  | 'ROBO'
  | 'SFTD'
  | 'TECA'
  | 'TMED';

export interface SubcategoryDefinition {
  code: string;
  nameAr: string;
  nameEn: string;
}

export interface IbdaaCategoryRecord {
  code: CategoryCode;
  displayOrder: number;
  domainGroup: CategoryDomainGroup;
  nameAr: string;
  nameEn: string;
  descriptionAr: string;
  descriptionEn: string;
  iconKey: string;
  subcategories: SubcategoryDefinition[];
}

export const IBDAA_CATEGORIES: readonly IbdaaCategoryRecord[] = [
  {
    code: 'ANIM',
    displayOrder: 1,
    domainGroup: 'life',
    nameAr: 'علوم الحيوان',
    nameEn: 'Animal Sciences',
    descriptionAr: 'دراسة فسيولوجيا وسلوك ووراثة وتطور الكائنات الحيوانية وتفاعلها مع بيئاتها.',
    descriptionEn: 'Study of animal physiology, behavior, genetics, evolution, and environmental interactions.',
    iconKey: 'paw-print',
    subcategories: [],
  },
  {
    code: 'BEHA',
    displayOrder: 2,
    domainGroup: 'social',
    nameAr: 'العلوم الاجتماعية والسلوكية',
    nameEn: 'Behavioral and Social Sciences',
    descriptionAr: 'تحليل السلوك البشري والعمليات المعرفية والديناميكيات الاجتماعية والاقتصادية والتعليمية.',
    descriptionEn: 'Analysis of human behavior, cognitive processes, social structures, and educational dynamics.',
    iconKey: 'users',
    subcategories: [],
  },
  {
    code: 'BCHM',
    displayOrder: 3,
    domainGroup: 'life',
    nameAr: 'الكيمياء الحيوية',
    nameEn: 'Biochemistry',
    descriptionAr: 'بحث التفاعلات الكيميائية والجزيئات الحيوية داخل الخلايا والأنظمة الحية.',
    descriptionEn: 'Investigation of chemical reactions and biomolecules within living cells and organisms.',
    iconKey: 'flask-conical',
    subcategories: [],
  },
  {
    code: 'BMED',
    displayOrder: 4,
    domainGroup: 'life',
    nameAr: 'الطب الحيوي والعلوم الصحية',
    nameEn: 'Biomedical and Health Sciences',
    descriptionAr: 'فهم الأمراض والوقاية منها وتشخيصها وتعزيز الصحة العامة والعلوم السريرية الأساسية.',
    descriptionEn: 'Understanding disease mechanisms, prevention, diagnostics, and foundational health sciences.',
    iconKey: 'heart-pulse',
    subcategories: [],
  },
  {
    code: 'ENBM',
    displayOrder: 5,
    domainGroup: 'engineering',
    nameAr: 'الهندسة الطبية الحيوية',
    nameEn: 'Biomedical Engineering',
    descriptionAr: 'تصميم الأجهزة الطبية والأطراف الاصطناعية والمواد الحيوية والأنظمة التشخيصية.',
    descriptionEn: 'Design of medical devices, prosthetics, biomaterials, and diagnostic engineering systems.',
    iconKey: 'activity',
    subcategories: [],
  },
  {
    code: 'CELL',
    displayOrder: 6,
    domainGroup: 'life',
    nameAr: 'علم الأحياء الخلوية والجزيئية',
    nameEn: 'Cellular and Molecular Biology',
    descriptionAr: 'دراسة بنية الخلية ووظائفها والتعبير الجيني والآليات الجزيئية في الكائنات الحية.',
    descriptionEn: 'Study of cell structure, function, gene expression, and molecular mechanisms.',
    iconKey: 'dna',
    subcategories: [],
  },
  {
    code: 'CHEM',
    displayOrder: 7,
    domainGroup: 'physical',
    nameAr: 'الكيمياء',
    nameEn: 'Chemistry',
    descriptionAr: 'استكشاف تركيب المادة وخواصها وتحولاتها الكيميائية والتحليلية والعضوية وغير العضوية.',
    descriptionEn: 'Exploration of matter composition, properties, synthesis, and chemical transformations.',
    iconKey: 'atom',
    subcategories: [],
  },
  {
    code: 'CBIO',
    displayOrder: 8,
    domainGroup: 'computing',
    nameAr: 'علم الأحياء الحسابي والمعلوماتية الحيوية',
    nameEn: 'Computational Biology and Bioinformatics',
    descriptionAr: 'تطبيق الخوارزميات والنمذجة الحاسوبية لتحليل البيانات الجينومية والحيوية الضخمة.',
    descriptionEn: 'Applying algorithms and computational modeling to analyze genomic and biological datasets.',
    iconKey: 'network',
    subcategories: [],
  },
  {
    code: 'EAEV',
    displayOrder: 9,
    domainGroup: 'physical',
    nameAr: 'علوم الأرض والبيئة',
    nameEn: 'Earth and Environmental Sciences',
    descriptionAr: 'دراسة الغلاف الجوي والجيولوجيا والمناخ والموارد المائية والنظم البيئية الطبيعية.',
    descriptionEn: 'Study of atmosphere, geology, climate systems, hydrology, and natural ecosystems.',
    iconKey: 'globe',
    subcategories: [],
  },
  {
    code: 'EBED',
    displayOrder: 10,
    domainGroup: 'engineering',
    nameAr: 'الأنظمة المدمجة',
    nameEn: 'Embedded Systems',
    descriptionAr: 'تطوير المتحكمات الدقيقة وأنظمة الاستشعار والدوائر الرقمية وإنترنت الأشياء.',
    descriptionEn: 'Development of microcontrollers, sensor networks, hardware-software integration, and IoT systems.',
    iconKey: 'cpu',
    subcategories: [],
  },
  {
    code: 'EGSD',
    displayOrder: 11,
    domainGroup: 'engineering',
    nameAr: 'الطاقة',
    nameEn: 'Energy',
    descriptionAr: 'أبحاث الطاقة المتجددة وتخزين الطاقة وكفاءة التحويل والاستدامة الحرارية والكهربائية.',
    descriptionEn: 'Research in renewable energy, energy storage, conversion efficiency, and sustainable power.',
    iconKey: 'zap',
    subcategories: [],
  },
  {
    code: 'ETSD',
    displayOrder: 12,
    domainGroup: 'engineering',
    nameAr: 'التقنية الهندسية: الاستاتيكا والديناميكا',
    nameEn: 'Engineering Technology: Statics and Dynamics',
    descriptionAr: 'تصميم وتحليل الأنظمة الميكانيكية والإنشائية وديناميكا الحركة والموائع والهندسة التطبيقية.',
    descriptionEn: 'Design and analysis of mechanical, structural, fluid, and dynamic engineering systems.',
    iconKey: 'cog',
    subcategories: [],
  },
  {
    code: 'ENEV',
    displayOrder: 13,
    domainGroup: 'engineering',
    nameAr: 'الهندسة البيئية',
    nameEn: 'Environmental Engineering',
    descriptionAr: 'معالجة المياه والنفايات ومكافحة التلوث وتطوير الحلول الهندسية لحماية البيئة.',
    descriptionEn: 'Water treatment, waste management, pollution remediation, and environmental protection engineering.',
    iconKey: 'recycle',
    subcategories: [],
  },
  {
    code: 'MATS',
    displayOrder: 14,
    domainGroup: 'physical',
    nameAr: 'علم المواد',
    nameEn: 'Materials Science',
    descriptionAr: 'تطوير واختبار المواد النانوية والمركبة والذكية وخصائصها الفيزيائية والكيميائية.',
    descriptionEn: 'Synthesis and characterization of nanomaterials, composites, polymers, and smart materials.',
    iconKey: 'layers',
    subcategories: [],
  },
  {
    code: 'MATH',
    displayOrder: 15,
    domainGroup: 'physical',
    nameAr: 'الرياضيات',
    nameEn: 'Mathematics',
    descriptionAr: 'البحث في الجبر والتحليل والهندسة والإحصاء والرياضيات التطبيقية والمنطق الرياضي.',
    descriptionEn: 'Research in algebra, analysis, geometry, statistics, optimization, and applied mathematics.',
    iconKey: 'sigma',
    subcategories: [],
  },
  {
    code: 'MCRO',
    displayOrder: 16,
    domainGroup: 'life',
    nameAr: 'علم الأحياء الدقيقة',
    nameEn: 'Microbiology',
    descriptionAr: 'دراسة البكتيريا والفيروسات والفطريات والكائنات الدقيقة ومقاومتها وتطبيقاتها الحيوية.',
    descriptionEn: 'Study of bacteria, viruses, fungi, antimicrobial resistance, and microbial applications.',
    iconKey: 'microscope',
    subcategories: [],
  },
  {
    code: 'PHYS',
    displayOrder: 17,
    domainGroup: 'physical',
    nameAr: 'الفيزياء والفلك',
    nameEn: 'Physics and Astronomy',
    descriptionAr: 'بحث القوانين الفيزيائية والبصريات وفيزياء الكم والمادة المكثفة والظواهر الفلكية.',
    descriptionEn: 'Investigation of optics, quantum physics, condensed matter, mechanics, and astronomy.',
    iconKey: 'orbit',
    subcategories: [],
  },
  {
    code: 'PLNT',
    displayOrder: 18,
    domainGroup: 'life',
    nameAr: 'علوم النبات',
    nameEn: 'Plant Sciences',
    descriptionAr: 'دراسة فسيولوجيا النبات والزراعة المستدامة والتكيف مع الجفاف والملوحة وأمراض النبات.',
    descriptionEn: 'Study of plant physiology, sustainable agriculture, stress tolerance, and plant pathology.',
    iconKey: 'sprout',
    subcategories: [],
  },
  {
    code: 'ROBO',
    displayOrder: 19,
    domainGroup: 'engineering',
    nameAr: 'الروبوتات والأجهزة الذكية',
    nameEn: 'Robotics and Intelligent Machines',
    descriptionAr: 'تصميم الأنظمة الذاتية والروبوتات والتحكم الآلي والرؤية الحاسوبية والتفاعل مع الإنسان.',
    descriptionEn: 'Design of autonomous systems, robotics, control theory, machine perception, and actuation.',
    iconKey: 'bot',
    subcategories: [],
  },
  {
    code: 'SFTD',
    displayOrder: 20,
    domainGroup: 'computing',
    nameAr: 'تصميم وتطوير البرمجيات',
    nameEn: 'Software Design and Development',
    descriptionAr: 'هندسة البرمجيات وهياكل البيانات وتطبيقات الويب والنظم الذكية والأمن السيبراني.',
    descriptionEn: 'Software engineering, algorithms, intelligent systems, architectures, and cybersecurity.',
    iconKey: 'code-2',
    subcategories: [],
  },
  {
    code: 'TECA',
    displayOrder: 21,
    domainGroup: 'computing',
    nameAr: 'التكنولوجيا المعززة للفنون الإبداعية',
    nameEn: 'Technological Empowerment in Creative Arts',
    descriptionAr: 'توظيف التقنيات الرقمية والتفاعلية والتصميم الحاسوبي لإثراء الفنون والإبداع الإنساني.',
    descriptionEn: 'Applying digital technologies, interactive media, and computational tools to creative arts.',
    iconKey: 'sparkles',
    subcategories: [],
  },
  {
    code: 'TMED',
    displayOrder: 22,
    domainGroup: 'life',
    nameAr: 'العلوم الطبية الانتقالية',
    nameEn: 'Translational Medical Science',
    descriptionAr: 'تحويل الاكتشافات المخبرية والأساسية إلى علاجات وتدخلات طبية وتشخيصية قابلة للتطبيق.',
    descriptionEn: 'Translating laboratory discoveries into practical clinical diagnostics, therapies, and protocols.',
    iconKey: 'stethoscope',
    subcategories: [],
  },
] as const;

export const VALID_CATEGORY_CODES = new Set<string>(
  IBDAA_CATEGORIES.map((c) => c.code),
);

export const CATEGORY_BY_CODE: Record<CategoryCode, IbdaaCategoryRecord> =
  IBDAA_CATEGORIES.reduce((acc, item) => {
    acc[item.code] = item;
    return acc;
  }, {} as Record<CategoryCode, IbdaaCategoryRecord>);

export function isValidCategoryCode(value: string): value is CategoryCode {
  return VALID_CATEGORY_CODES.has(value);
}
