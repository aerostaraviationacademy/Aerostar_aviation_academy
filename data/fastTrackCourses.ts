import { assets } from './assets'
import type { ModuleGroup } from './courseModuleGroups'

export type FastTrackCategoryId = 'fb-management' | 'hotel-management' | 'aviation-airport'

export const FAST_TRACK_CATEGORY_PARAM = 'category'

export function getFastTrackCoursesCategoryHref(category: FastTrackCategoryId): string {
  return `/fasttrackcourses/courses?${FAST_TRACK_CATEGORY_PARAM}=${category}`
}

export function parseFastTrackCategoryParam(value: string | null): FastTrackCategoryId | 'all' {
  if (value === 'fb-management' || value === 'hotel-management' || value === 'aviation-airport') {
    return value
  }
  return 'all'
}

export type FastTrackCourse = {
  id: string
  title: string
  badge: string
  description: string
  overview: string
  duration: string
  mode: string
  schedule: string
  designedFor: string
  categories: FastTrackCategoryId[]
  /** Certificate-course image when context fits; null when none fits uniquely */
  image: string | null
  programmeLabel: string
  tagline: string
  modules: ModuleGroup[]
  industrySkills: string[]
  placementSupport: string[]
  careerOpportunities: string[]
  idealFor: string[]
  certification: string
}

export const fastTrackCourseCategories: { id: 'all' | FastTrackCategoryId; label: string }[] = [
  { id: 'all', label: 'All courses' },
  { id: 'fb-management', label: 'F&B Management' },
  { id: 'hotel-management', label: 'Hotel Management' },
  { id: 'aviation-airport', label: 'Aviation & Airport Management' },
]

const SHARED_DURATION = '3 Months'
const SHARED_MODE = 'Online / Hybrid / Classroom (Three Modes Available)'
const SHARED_TAGLINE = '3-Month Fast Track Certification Program'
const SHARED_SCHEDULE = 'Flexible batches — Online / Hybrid / Classroom'

/** Placement support block shared across Fast Track programmes (from Airport Services Management PDF) */
const SHARED_PLACEMENT_SUPPORT = [
  '100% Placement Assistance',
  'Resume & LinkedIn Profile Development',
  'Mock HR & Technical Interviews',
  'Personality Development Sessions',
  'Group Discussion Practice',
  'Career Counselling',
  'Job Application Support',
  'Interview Scheduling Assistance',
  'Employer Connect & Recruitment Drives',
  'Access to the Aerostar Placement Portal',
  'Continuous Placement Support after Course Completion',
] as const

const SHARED_SOFT_SKILLS_MODULE: ModuleGroup = {
  title: 'Module 6: Professional Communication & Soft Skills',
  modules: [
    'Professional Communication',
    'Business Etiquette',
    'Grooming & Personality Development',
    'Teamwork & Leadership',
    'Workplace Ethics',
  ],
}

const SHARED_CAREER_READY_MODULE: ModuleGroup = {
  title: 'Module 8: Interview Preparation & Career Readiness',
  modules: [
    'Resume Building',
    'Interview Skills',
    'HR Interview Preparation',
    'Group Discussion Techniques',
    'Mock Interviews',
    'Corporate Behaviour',
  ],
}

type FastTrackCourseInput = {
  id: string
  title: string
  category: FastTrackCategoryId
  image: string | null
  programmeLabel: string
  designedFor: string
  overview: string
  description: string
  modules: ModuleGroup[]
  industrySkills: string[]
  careerOpportunities: string[]
  idealFor: string[]
  certification: string
}

function buildFastTrackCourse(input: FastTrackCourseInput): FastTrackCourse {
  return {
    id: input.id,
    title: input.title,
    badge: input.programmeLabel,
    description: input.description,
    overview: input.overview,
    duration: SHARED_DURATION,
    mode: SHARED_MODE,
    schedule: SHARED_SCHEDULE,
    designedFor: input.designedFor,
    categories: [input.category],
    image: input.image,
    programmeLabel: input.programmeLabel,
    tagline: SHARED_TAGLINE,
    modules: input.modules,
    industrySkills: input.industrySkills,
    placementSupport: [...SHARED_PLACEMENT_SUPPORT],
    careerOpportunities: input.careerOpportunities,
    idealFor: input.idealFor,
    certification: input.certification,
  }
}

export const fastTrackCourses: FastTrackCourse[] = [
  // ─── F&B Management ───────────────────────────────────────────────────────
  buildFastTrackCourse({
    id: 'food-beverage-management',
    title: 'Food & Beverage Management',
    category: 'fb-management',
    image: assets.ftFoodBeverageManagement,
    programmeLabel: 'F&B Management',
    designedFor:
      'Working Professionals, Graduates, Job Seekers, Career Switchers & Hospitality Enthusiasts',
    overview:
      'This industry-focused Fast Track Certification Program equips learners with the practical skills and operational knowledge required for entry-level and supervisory roles in food & beverage management. The curriculum is aligned with current hospitality industry practices in India and emphasizes hands-on learning, service excellence, cost awareness, and job readiness.',
    description:
      'A 3-month Fast Track Certificate Programme in Food & Beverage Management for working professionals.',
    modules: [
      {
        title: 'Module 1: Introduction to the Hospitality & F&B Industry',
        modules: [
          'Indian Hospitality Industry Overview',
          'F&B Ecosystem & Outlet Types',
          'Restaurant & Banquet Operations Basics',
          'Career Opportunities in F&B Management',
        ],
      },
      {
        title: 'Module 2: F&B Service Operations',
        modules: [
          'Service Styles & Sequence of Service',
          'Table Layout & Mise en Place',
          'Menu Knowledge & Suggestion Selling',
          'Order Taking & POS Basics',
          'Guest Handling Standards',
        ],
      },
      {
        title: 'Module 3: Kitchen Coordination & Product Knowledge',
        modules: [
          'Kitchen Brigade Overview',
          'Food Production Flow',
          'Allergen & Dietary Awareness',
          'Quality & Presentation Standards',
          'Hygiene & Food Safety Basics',
        ],
      },
      {
        title: 'Module 4: Costing, Controls & Inventory',
        modules: [
          'Food Cost Basics',
          'Beverage Cost Basics',
          'Portion Control',
          'Inventory & Store Procedures',
          'Wastage Control',
        ],
      },
      {
        title: 'Module 5: Team Leadership & Outlet Management',
        modules: [
          'Shift Planning & Briefings',
          'Staff Allocation',
          'Service Recovery',
          'Outlet Performance Tracking',
          'Standard Operating Procedures',
        ],
      },
      SHARED_SOFT_SKILLS_MODULE,
      {
        title: 'Module 7: Safety, Hygiene & Compliance',
        modules: [
          'FSSAI Awareness',
          'Personal Hygiene Standards',
          'Fire Safety Basics',
          'Accident Prevention',
          'Crisis Handling in Outlets',
        ],
      },
      SHARED_CAREER_READY_MODULE,
    ],
    industrySkills: [
      'F&B Service Operations',
      'Outlet Coordination',
      'Menu & Product Knowledge',
      'Cost Awareness',
      'Guest Service Excellence',
      'Professional Communication',
      'Grooming Standards',
      'Hygiene & Food Safety',
      'Team Coordination',
      'Problem Solving & Service Recovery',
    ],
    careerOpportunities: [
      'F&B Supervisor',
      'Restaurant Captain',
      'Outlet Supervisor',
      'Banquet Supervisor',
      'Guest Service Executive — F&B',
      'Floor Supervisor',
      'Service Coordinator',
      'Hospitality Operations Associate',
    ],
    idealFor: [
      'Working Professionals seeking a career transition',
      'Graduates from any discipline',
      'Hospitality & Travel professionals',
      'Customer Service Executives',
      'Retail & Service Industry Professionals',
      'Freshers looking to enter the Hospitality Industry',
    ],
    certification:
      'Participants who successfully complete the program and meet the assessment requirements will receive a Certificate in Food & Beverage Management from AerostarEdge, validating their industry-ready skills in F&B operations and service management.',
  }),

  buildFastTrackCourse({
    id: 'food-beverage-cost-control',
    title: 'Food & Beverage Cost Control',
    category: 'fb-management',
    image: assets.ftFoodBeverageCostControl,
    programmeLabel: 'F&B Management',
    designedFor:
      'Working Professionals, Graduates, Job Seekers, Career Switchers & Hospitality Enthusiasts',
    overview:
      'This industry-focused Fast Track Certification Program equips learners with the practical skills and operational knowledge required for entry-level and supervisory roles in F&B cost control. The curriculum is aligned with current hospitality industry practices in India and emphasizes hands-on learning, accurate costing, inventory discipline, and job readiness.',
    description:
      'A 3-month Fast Track Certificate Programme in Food & Beverage Cost Control for working professionals.',
    modules: [
      {
        title: 'Module 1: Introduction to F&B Costing',
        modules: [
          'Role of Cost Control in Hospitality',
          'Key Cost Components',
          'Industry Benchmarks',
          'Career Opportunities in Cost Control',
        ],
      },
      {
        title: 'Module 2: Food Costing Fundamentals',
        modules: [
          'Recipe Costing',
          'Standard Yields',
          'Portion Costing',
          'Menu Costing Basics',
          'Food Cost Percentage',
        ],
      },
      {
        title: 'Module 3: Beverage Costing & Controls',
        modules: [
          'Beverage Cost Formula',
          'Bar Inventory Practices',
          'Pour Cost Control',
          'Beverage Sales Tracking',
          'Theft & Shrinkage Prevention',
        ],
      },
      {
        title: 'Module 4: Purchasing, Receiving & Stores',
        modules: [
          'Purchase Specifications',
          'Receiving Procedures',
          'Store Management',
          'FIFO & Stock Rotation',
          'Supplier Coordination',
        ],
      },
      {
        title: 'Module 5: Inventory & Variance Analysis',
        modules: [
          'Stock Taking Methods',
          'Consumption Analysis',
          'Variance Identification',
          'Wastage Tracking',
          'Reporting Formats',
        ],
      },
      SHARED_SOFT_SKILLS_MODULE,
      {
        title: 'Module 7: Compliance, Accuracy & Reporting',
        modules: [
          'Daily Cost Reports',
          'Weekly & Monthly Reviews',
          'Audit Awareness',
          'Documentation Standards',
          'Data Accuracy Practices',
        ],
      },
      SHARED_CAREER_READY_MODULE,
    ],
    industrySkills: [
      'Food Costing',
      'Beverage Cost Control',
      'Inventory Management',
      'Purchase & Receiving Controls',
      'Variance Analysis',
      'Professional Communication',
      'Reporting Accuracy',
      'Documentation Standards',
      'Problem Solving',
      'Operational Discipline',
    ],
    careerOpportunities: [
      'F&B Cost Controller Assistant',
      'Costing Executive',
      'Inventory Executive — F&B',
      'Store Executive',
      'Purchase Coordinator',
      'Outlet Costing Associate',
      'Hospitality Operations Analyst (Entry Level)',
    ],
    idealFor: [
      'Working Professionals seeking a career transition',
      'Graduates from any discipline',
      'Hospitality & Travel professionals',
      'Accounts & Operations Executives',
      'Retail & Service Industry Professionals',
      'Freshers looking to enter Hospitality Costing roles',
    ],
    certification:
      'Participants who successfully complete the program and meet the assessment requirements will receive a Certificate in Food & Beverage Cost Control from AerostarEdge, validating their industry-ready skills in F&B costing and inventory control.',
  }),

  buildFastTrackCourse({
    id: 'food-beverage-sales-marketing',
    title: 'Food & Beverage Sales & Marketing',
    category: 'fb-management',
    image: assets.ftFoodBeverageSalesMarketing,
    programmeLabel: 'F&B Management',
    designedFor:
      'Working Professionals, Graduates, Job Seekers, Career Switchers & Hospitality Enthusiasts',
    overview:
      'This industry-focused Fast Track Certification Program equips learners with the practical skills and operational knowledge required for entry-level and supervisory roles in F&B sales and marketing. The curriculum is aligned with current hospitality industry practices in India and emphasizes hands-on learning, promotion planning, guest engagement, and job readiness.',
    description:
      'A 3-month Fast Track Certificate Programme in Food & Beverage Sales & Marketing for working professionals.',
    modules: [
      {
        title: 'Module 1: Introduction to F&B Sales & Marketing',
        modules: [
          'Hospitality Marketing Overview',
          'F&B Revenue Drivers',
          'Customer Segments',
          'Career Opportunities in F&B Sales',
        ],
      },
      {
        title: 'Module 2: Menu Engineering & Offer Design',
        modules: [
          'Menu Positioning',
          'Signature Offer Creation',
          'Combo & Package Design',
          'Upselling Frameworks',
          'Pricing Psychology Basics',
        ],
      },
      {
        title: 'Module 3: Promotions & Campaign Execution',
        modules: [
          'Seasonal Campaign Planning',
          'Festival & Event Promotions',
          'Social Media Basics for Outlets',
          'In-outlet Visibility',
          'Campaign Tracking',
        ],
      },
      {
        title: 'Module 4: Guest Engagement & Relationship Selling',
        modules: [
          'Guest Profiling',
          'Loyalty Basics',
          'Suggestion Selling',
          'Complaint to Opportunity Conversion',
          'Repeat Business Strategies',
        ],
      },
      {
        title: 'Module 5: Banquet & Corporate Sales Basics',
        modules: [
          'Enquiry Handling',
          'Proposal Basics',
          'Event Package Selling',
          'Follow-up Discipline',
          'Closing Techniques',
        ],
      },
      SHARED_SOFT_SKILLS_MODULE,
      {
        title: 'Module 7: Brand Standards & Service Marketing',
        modules: [
          'Brand Voice Basics',
          'Visual Merchandising',
          'Service as a Marketing Tool',
          'Reputation Management Basics',
          'Guest Feedback Loops',
        ],
      },
      SHARED_CAREER_READY_MODULE,
    ],
    industrySkills: [
      'F&B Sales Techniques',
      'Promotion Planning',
      'Menu Engineering Basics',
      'Guest Relationship Management',
      'Upselling & Cross-selling',
      'Professional Communication',
      'Grooming Standards',
      'Campaign Coordination',
      'Enquiry Handling',
      'Problem Solving & Service Recovery',
    ],
    careerOpportunities: [
      'F&B Sales Executive',
      'Outlet Marketing Coordinator',
      'Banquet Sales Executive',
      'Guest Engagement Executive',
      'Promotion Coordinator',
      'Hospitality Sales Associate',
      'Restaurant Sales Support Executive',
    ],
    idealFor: [
      'Working Professionals seeking a career transition',
      'Graduates from any discipline',
      'Hospitality & Travel professionals',
      'Sales & Customer Service Executives',
      'Retail & Service Industry Professionals',
      'Freshers looking to enter Hospitality Sales',
    ],
    certification:
      'Participants who successfully complete the program and meet the assessment requirements will receive a Certificate in Food & Beverage Sales & Marketing from AerostarEdge, validating their industry-ready skills in F&B sales, promotions, and guest engagement.',
  }),

  buildFastTrackCourse({
    id: 'food-beverage-revenue-management',
    title: 'Food & Beverage Revenue Management',
    category: 'fb-management',
    image: assets.ftFoodBeverageRevenueManagement,
    programmeLabel: 'F&B Management',
    designedFor:
      'Working Professionals, Graduates, Job Seekers, Career Switchers & Hospitality Enthusiasts',
    overview:
      'This industry-focused Fast Track Certification Program equips learners with the practical skills and operational knowledge required for entry-level and supervisory roles in F&B revenue management. The curriculum is aligned with current hospitality industry practices in India and emphasizes hands-on learning, demand analysis, pricing decisions, and job readiness.',
    description:
      'A 3-month Fast Track Certificate Programme in Food & Beverage Revenue Management for working professionals.',
    modules: [
      {
        title: 'Module 1: Introduction to F&B Revenue Management',
        modules: [
          'Revenue Management Concepts',
          'F&B Revenue Streams',
          'Key Performance Indicators',
          'Career Opportunities in Revenue Roles',
        ],
      },
      {
        title: 'Module 2: Demand, Capacity & Pricing',
        modules: [
          'Demand Patterns',
          'Peak & Off-Peak Planning',
          'Pricing Strategies',
          'Package Pricing',
          'Discount Control',
        ],
      },
      {
        title: 'Module 3: Menu & Mix Optimisation',
        modules: [
          'Menu Mix Analysis',
          'Contribution Margin Basics',
          'High-Margin Item Push',
          'Slow Mover Strategies',
          'Outlet Mix Decisions',
        ],
      },
      {
        title: 'Module 4: Forecasting & Daily Revenue Reviews',
        modules: [
          'Covers Forecasting',
          'Average Check Tracking',
          'Daily Revenue Meetings',
          'Action Planning',
          'Flash Report Basics',
        ],
      },
      {
        title: 'Module 5: Channels & Upsell Revenue',
        modules: [
          'Walk-in vs Reservation Revenue',
          'Delivery & Takeaway Basics',
          'Upsell Scripts',
          'Add-on Revenue',
          'Event Revenue Opportunities',
        ],
      },
      SHARED_SOFT_SKILLS_MODULE,
      {
        title: 'Module 7: Analytics, Reporting & Decision Making',
        modules: [
          'Revenue Dashboards Basics',
          'Week-on-Week Comparison',
          'Root Cause Analysis',
          'Action Tracking',
          'Presentation to Managers',
        ],
      },
      SHARED_CAREER_READY_MODULE,
    ],
    industrySkills: [
      'F&B Revenue Awareness',
      'Pricing Discipline',
      'Menu Mix Analysis',
      'Forecasting Basics',
      'KPI Tracking',
      'Professional Communication',
      'Reporting Accuracy',
      'Upselling Techniques',
      'Decision Support',
      'Problem Solving',
    ],
    careerOpportunities: [
      'F&B Revenue Executive (Entry Level)',
      'Outlet Performance Coordinator',
      'Revenue Support Associate',
      'F&B Analyst Assistant',
      'Operations Revenue Associate',
      'Hospitality Business Coordinator',
    ],
    idealFor: [
      'Working Professionals seeking a career transition',
      'Graduates from any discipline',
      'Hospitality & Travel professionals',
      'Operations & Sales Executives',
      'Retail & Service Industry Professionals',
      'Freshers looking to enter Revenue-focused Hospitality roles',
    ],
    certification:
      'Participants who successfully complete the program and meet the assessment requirements will receive a Certificate in Food & Beverage Revenue Management from AerostarEdge, validating their industry-ready skills in F&B revenue optimisation and performance tracking.',
  }),

  buildFastTrackCourse({
    id: 'hospitality-food-service-management',
    title: 'Hospitality Food Service Management',
    category: 'fb-management',
    image: assets.ftHospitalityFoodServiceManagement,
    programmeLabel: 'F&B Management',
    designedFor:
      'Working Professionals, Graduates, Job Seekers, Career Switchers & Hospitality Enthusiasts',
    overview:
      'This industry-focused Fast Track Certification Program equips learners with the practical skills and operational knowledge required for entry-level and supervisory roles in hospitality food service management. The curriculum is aligned with current hospitality industry practices in India and emphasizes hands-on learning, service excellence, team coordination, and job readiness.',
    description:
      'A 3-month Fast Track Certificate Programme in Hospitality Food Service Management for working professionals.',
    modules: [
      {
        title: 'Module 1: Introduction to Hospitality Food Service',
        modules: [
          'Hospitality Industry Overview',
          'Food Service Formats',
          'Guest Journey Mapping',
          'Career Opportunities in Food Service',
        ],
      },
      {
        title: 'Module 2: Service Delivery Excellence',
        modules: [
          'Greeting & Seating Standards',
          'Order Cycle Management',
          'Timing & Coordination',
          'Special Occasion Service',
          'Guest Anticipation Skills',
        ],
      },
      {
        title: 'Module 3: Multi-Outlet Operations Awareness',
        modules: [
          'Restaurant Operations',
          'Café & Quick Service Basics',
          'Banquet Service Flow',
          'Room Service Coordination',
          'Cross-outlet Support',
        ],
      },
      {
        title: 'Module 4: People & Shift Management',
        modules: [
          'Briefing & Debriefing',
          'Task Allocation',
          'Motivation Basics',
          'Conflict Handling',
          'Training New Team Members',
        ],
      },
      {
        title: 'Module 5: Quality, Hygiene & Guest Satisfaction',
        modules: [
          'Service Quality Checks',
          'Hygiene Walkthroughs',
          'Feedback Collection',
          'Complaint Resolution',
          'Continuous Improvement',
        ],
      },
      SHARED_SOFT_SKILLS_MODULE,
      {
        title: 'Module 7: Safety & Emergency Awareness',
        modules: [
          'Guest Safety Protocols',
          'Fire Safety Basics',
          'First Response Awareness',
          'Incident Reporting',
          'Crisis Communication',
        ],
      },
      SHARED_CAREER_READY_MODULE,
    ],
    industrySkills: [
      'Food Service Management',
      'Guest Experience Delivery',
      'Shift Coordination',
      'Multi-outlet Awareness',
      'Quality Control Basics',
      'Professional Communication',
      'Grooming Standards',
      'Hygiene Standards',
      'Team Leadership Basics',
      'Problem Solving & Service Recovery',
    ],
    careerOpportunities: [
      'Food Service Supervisor',
      'Restaurant Supervisor',
      'Hospitality Service Executive',
      'Banquet Service Supervisor',
      'Guest Experience Associate',
      'Outlet Operations Associate',
      'Floor Supervisor',
    ],
    idealFor: [
      'Working Professionals seeking a career transition',
      'Graduates from any discipline',
      'Hospitality & Travel professionals',
      'Customer Service Executives',
      'Retail & Service Industry Professionals',
      'Freshers looking to enter Hospitality Food Service',
    ],
    certification:
      'Participants who successfully complete the program and meet the assessment requirements will receive a Certificate in Hospitality Food Service Management from AerostarEdge, validating their industry-ready skills in food service operations and guest experience management.',
  }),

  // ─── Hotel Management ─────────────────────────────────────────────────────
  buildFastTrackCourse({
    id: 'luxury-restaurant-guest-service-management',
    title: 'Luxury Restaurant & Guest Service Management',
    category: 'hotel-management',
    image: assets.ftLuxuryRestaurantGuestService,
    programmeLabel: 'Hotel Management',
    designedFor:
      'Working Professionals, Graduates, Job Seekers, Career Switchers & Hospitality Enthusiasts',
    overview:
      'This industry-focused Fast Track Certification Program equips learners with the practical skills and operational knowledge required for entry-level and supervisory roles in luxury restaurant and guest service management. The curriculum is aligned with current luxury hospitality practices in India and emphasizes hands-on learning, refined service standards, guest personalisation, and job readiness.',
    description:
      'A 3-month Fast Track Certificate Programme in Luxury Restaurant & Guest Service Management for working professionals.',
    modules: [
      {
        title: 'Module 1: Introduction to Luxury Hospitality',
        modules: [
          'Luxury Service Philosophy',
          'Fine Dining Ecosystem',
          'Guest Expectations in Premium Outlets',
          'Career Opportunities in Luxury Service',
        ],
      },
      {
        title: 'Module 2: Fine Dining Service Standards',
        modules: [
          'Formal Service Sequence',
          'Silver Service Awareness',
          'Wine & Beverage Service Basics',
          'Table Etiquette',
          'Discreet Guest Handling',
        ],
      },
      {
        title: 'Module 3: Personalised Guest Experience',
        modules: [
          'Guest Preference Capture',
          'VIP Protocol Basics',
          'Anticipatory Service',
          'Special Request Handling',
          'Memorable Moments Creation',
        ],
      },
      {
        title: 'Module 4: Restaurant Floor Leadership',
        modules: [
          'Pre-shift Briefings',
          'Station Management',
          'Service Timing Control',
          'Team Coaching',
          'Live Service Recovery',
        ],
      },
      {
        title: 'Module 5: Luxury Brand Standards',
        modules: [
          'Grooming for Luxury Brands',
          'Language & Tone',
          'Privacy & Discretion',
          'Complaint Escalation',
          'Brand Storytelling Basics',
        ],
      },
      SHARED_SOFT_SKILLS_MODULE,
      {
        title: 'Module 7: Safety, Privacy & Compliance',
        modules: [
          'Guest Privacy Awareness',
          'Safety Protocols',
          'Allergy & Special Diet Handling',
          'Incident Reporting',
          'Crisis Etiquette',
        ],
      },
      SHARED_CAREER_READY_MODULE,
    ],
    industrySkills: [
      'Luxury Guest Service',
      'Fine Dining Operations',
      'Personalised Service Delivery',
      'VIP Protocol Awareness',
      'Floor Leadership Basics',
      'Professional Communication',
      'Grooming Standards',
      'Service Recovery',
      'Brand Standards',
      'Problem Solving',
    ],
    careerOpportunities: [
      'Luxury Restaurant Supervisor',
      'Guest Service Executive — Fine Dining',
      'VIP Host / Hostess',
      'Floor Supervisor',
      'Premium Outlet Captain',
      'Guest Experience Executive',
      'Restaurant Operations Associate',
    ],
    idealFor: [
      'Working Professionals seeking a career transition',
      'Graduates from any discipline',
      'Hospitality & Travel professionals',
      'Customer Service Executives',
      'Retail & Luxury Service Professionals',
      'Freshers looking to enter Luxury Hospitality',
    ],
    certification:
      'Participants who successfully complete the program and meet the assessment requirements will receive a Certificate in Luxury Restaurant & Guest Service Management from AerostarEdge, validating their industry-ready skills in luxury dining service and guest experience management.',
  }),

  buildFastTrackCourse({
    id: 'guest-service-excellence-programme',
    title: 'Guest Service Excellence Programme',
    category: 'hotel-management',
    image: assets.ftGuestServiceExcellence,
    programmeLabel: 'Hotel Management',
    designedFor:
      'Working Professionals, Graduates, Job Seekers, Career Switchers & Hospitality Enthusiasts',
    overview:
      'This industry-focused Fast Track Certification Program equips learners with the practical skills and operational knowledge required for entry-level and supervisory roles in guest service excellence. The curriculum is aligned with current hospitality industry practices in India and emphasizes hands-on learning, empathy-led service, complaint resolution, and job readiness.',
    description:
      'A 3-month Fast Track Certificate Programme in Guest Service Excellence for working professionals.',
    modules: [
      {
        title: 'Module 1: Foundations of Guest Service Excellence',
        modules: [
          'Service Mindset',
          'Guest Journey Touchpoints',
          'First Impression Management',
          'Career Opportunities in Guest Relations',
        ],
      },
      {
        title: 'Module 2: Communication for Service Excellence',
        modules: [
          'Active Listening',
          'Positive Language',
          'Telephone & Desk Etiquette',
          'Non-verbal Communication',
          'Cross-cultural Awareness',
        ],
      },
      {
        title: 'Module 3: Handling Complaints & Difficult Situations',
        modules: [
          'Complaint Types',
          'Service Recovery Frameworks',
          'Empathy in Action',
          'Escalation Protocols',
          'Turning Complaints into Loyalty',
        ],
      },
      {
        title: 'Module 4: Guest Relations Operations',
        modules: [
          'Front Desk Support Basics',
          'Lobby Management Awareness',
          'Special Assistance Guests',
          'Feedback Collection',
          'Follow-up Discipline',
        ],
      },
      {
        title: 'Module 5: Creating Memorable Experiences',
        modules: [
          'Personalisation Techniques',
          'Surprise & Delight Basics',
          'Occasion Handling',
          'Loyalty Touchpoints',
          'Brand Experience Delivery',
        ],
      },
      SHARED_SOFT_SKILLS_MODULE,
      {
        title: 'Module 7: Standards, Safety & Professional Conduct',
        modules: [
          'Service SOPs',
          'Guest Safety Awareness',
          'Confidentiality',
          'Ethical Conduct',
          'Incident Documentation',
        ],
      },
      SHARED_CAREER_READY_MODULE,
    ],
    industrySkills: [
      'Guest Service Excellence',
      'Complaint Resolution',
      'Guest Relations',
      'Empathy-led Communication',
      'Service Recovery',
      'Professional Communication',
      'Grooming Standards',
      'Feedback Handling',
      'Front Office Support Awareness',
      'Problem Solving',
    ],
    careerOpportunities: [
      'Guest Relations Executive',
      'Guest Service Executive',
      'Front Office Associate',
      'Lobby Host / Hostess',
      'Customer Experience Executive',
      'Hospitality Service Coordinator',
      'Guest Satisfaction Associate',
    ],
    idealFor: [
      'Working Professionals seeking a career transition',
      'Graduates from any discipline',
      'Hospitality & Travel professionals',
      'Customer Service Executives',
      'Retail & Service Industry Professionals',
      'Freshers looking to enter Guest Relations',
    ],
    certification:
      'Participants who successfully complete the program and meet the assessment requirements will receive a Certificate in Guest Service Excellence from AerostarEdge, validating their industry-ready skills in guest relations and service recovery.',
  }),

  buildFastTrackCourse({
    id: 'food-beverage-operations',
    title: 'Food & Beverage Operations',
    category: 'hotel-management',
    image: assets.ftFoodBeverageOperations,
    programmeLabel: 'Hotel Management',
    designedFor:
      'Working Professionals, Graduates, Job Seekers, Career Switchers & Hospitality Enthusiasts',
    overview:
      'This industry-focused Fast Track Certification Program equips learners with the practical skills and operational knowledge required for entry-level and supervisory roles in food & beverage operations. The curriculum is aligned with current hotel industry practices in India and emphasizes hands-on learning, outlet coordination, operational discipline, and job readiness.',
    description:
      'A 3-month Fast Track Certificate Programme in Food & Beverage Operations for working professionals.',
    modules: [
      {
        title: 'Module 1: Introduction to Hotel F&B Operations',
        modules: [
          'Hotel F&B Structure',
          'Outlet Types & Roles',
          'Operational Flow',
          'Career Opportunities in F&B Operations',
        ],
      },
      {
        title: 'Module 2: Daily Outlet Operations',
        modules: [
          'Opening & Closing Procedures',
          'Shift Checklists',
          'Mis-en-place Coordination',
          'Service Flow Control',
          'Handover Discipline',
        ],
      },
      {
        title: 'Module 3: Kitchen–Service Coordination',
        modules: [
          'Order Flow Management',
          'Timing Coordination',
          'Special Orders',
          'Peak Hour Handling',
          'Communication Protocols',
        ],
      },
      {
        title: 'Module 4: Resources & Controls',
        modules: [
          'Manpower Planning Basics',
          'Linen & Equipment Control',
          'Consumables Tracking',
          'Basic Cost Awareness',
          'Wastage Reduction',
        ],
      },
      {
        title: 'Module 5: Guest Operations & Recovery',
        modules: [
          'Guest Request Handling',
          'VIP Service Flow',
          'Complaint Handling',
          'Service Recovery Actions',
          'Guest Feedback Loops',
        ],
      },
      SHARED_SOFT_SKILLS_MODULE,
      {
        title: 'Module 7: Safety, Hygiene & SOPs',
        modules: [
          'Hygiene Walkthroughs',
          'Safety Checklists',
          'SOP Compliance',
          'Incident Reporting',
          'Emergency Awareness',
        ],
      },
      SHARED_CAREER_READY_MODULE,
    ],
    industrySkills: [
      'F&B Operations',
      'Outlet Coordination',
      'Shift Management Basics',
      'Kitchen–Service Coordination',
      'Operational Controls',
      'Professional Communication',
      'Grooming Standards',
      'Hygiene & Safety Awareness',
      'Service Recovery',
      'Problem Solving',
    ],
    careerOpportunities: [
      'F&B Operations Executive',
      'Outlet Operations Associate',
      'Restaurant Operations Supervisor',
      'Service Coordinator',
      'Banquet Operations Associate',
      'Hospitality Operations Executive',
    ],
    idealFor: [
      'Working Professionals seeking a career transition',
      'Graduates from any discipline',
      'Hospitality & Travel professionals',
      'Customer Service Executives',
      'Retail & Service Industry Professionals',
      'Freshers looking to enter Hotel F&B Operations',
    ],
    certification:
      'Participants who successfully complete the program and meet the assessment requirements will receive a Certificate in Food & Beverage Operations from AerostarEdge, validating their industry-ready skills in hotel F&B outlet operations.',
  }),

  buildFastTrackCourse({
    id: 'restaurant-operations-management',
    title: 'Restaurant Operations Management',
    category: 'hotel-management',
    image: assets.ftRestaurantOperationsManagement,
    programmeLabel: 'Hotel Management',
    designedFor:
      'Working Professionals, Graduates, Job Seekers, Career Switchers & Hospitality Enthusiasts',
    overview:
      'This industry-focused Fast Track Certification Program equips learners with the practical skills and operational knowledge required for entry-level and supervisory roles in restaurant operations management. The curriculum is aligned with current hospitality industry practices in India and emphasizes hands-on learning, floor control, team leadership, and job readiness.',
    description:
      'A 3-month Fast Track Certificate Programme in Restaurant Operations Management for working professionals.',
    modules: [
      {
        title: 'Module 1: Introduction to Restaurant Operations',
        modules: [
          'Restaurant Business Model',
          'Roles & Responsibilities',
          'Service vs Kitchen Hierarchy',
          'Career Opportunities in Restaurant Management',
        ],
      },
      {
        title: 'Module 2: Floor & Service Management',
        modules: [
          'Seating Plans',
          'Reservation Handling',
          'Table Turn Management',
          'Service Standards',
          'Peak Hour Control',
        ],
      },
      {
        title: 'Module 3: People, Process & Productivity',
        modules: [
          'Roster Basics',
          'Task Delegation',
          'Training Buddy Systems',
          'Performance Observation',
          'Motivation Techniques',
        ],
      },
      {
        title: 'Module 4: Sales, Costs & Controls',
        modules: [
          'Average Check Improvement',
          'Upselling on Floor',
          'Basic Cost Watch',
          'Cashiering Awareness',
          'Loss Prevention Basics',
        ],
      },
      {
        title: 'Module 5: Guest Satisfaction Systems',
        modules: [
          'Guest Feedback Tools',
          'Mystery Audit Awareness',
          'Complaint Hotspots',
          'Recovery Playbooks',
          'Loyalty Touchpoints',
        ],
      },
      SHARED_SOFT_SKILLS_MODULE,
      {
        title: 'Module 7: Compliance, Hygiene & Emergency Readiness',
        modules: [
          'Hygiene Standards',
          'Local Compliance Awareness',
          'Fire Safety Basics',
          'Medical Emergency Awareness',
          'Incident Logs',
        ],
      },
      SHARED_CAREER_READY_MODULE,
    ],
    industrySkills: [
      'Restaurant Operations Management',
      'Floor Control',
      'Team Leadership Basics',
      'Reservation & Seating Management',
      'Sales on Floor',
      'Professional Communication',
      'Grooming Standards',
      'Guest Satisfaction Systems',
      'Basic Cost Awareness',
      'Problem Solving & Service Recovery',
    ],
    careerOpportunities: [
      'Restaurant Supervisor',
      'Assistant Restaurant Manager (Entry Path)',
      'Floor Manager Trainee',
      'Operations Supervisor',
      'Service Manager Associate',
      'Outlet Manager Trainee',
    ],
    idealFor: [
      'Working Professionals seeking a career transition',
      'Graduates from any discipline',
      'Hospitality & Travel professionals',
      'Customer Service Executives',
      'Retail & Service Industry Professionals',
      'Freshers looking to enter Restaurant Management',
    ],
    certification:
      'Participants who successfully complete the program and meet the assessment requirements will receive a Certificate in Restaurant Operations Management from AerostarEdge, validating their industry-ready skills in restaurant floor and operations management.',
  }),

  buildFastTrackCourse({
    id: 'food-beverage-service-sales',
    title: 'Food & Beverage Service & Sales',
    category: 'hotel-management',
    image: assets.ftFoodBeverageServiceSales,
    programmeLabel: 'Hotel Management',
    designedFor:
      'Working Professionals, Graduates, Job Seekers, Career Switchers & Hospitality Enthusiasts',
    overview:
      'This industry-focused Fast Track Certification Program equips learners with the practical skills and operational knowledge required for entry-level and supervisory roles in F&B service and sales. The curriculum is aligned with current hospitality industry practices in India and emphasizes hands-on learning, suggestive selling, guest engagement, and job readiness.',
    description:
      'A 3-month Fast Track Certificate Programme in Food & Beverage Service & Sales for working professionals.',
    modules: [
      {
        title: 'Module 1: Introduction to F&B Service & Sales',
        modules: [
          'Service–Sales Mindset',
          'Guest Buying Journey',
          'Outlet Revenue Basics',
          'Career Opportunities in Service & Sales',
        ],
      },
      {
        title: 'Module 2: Core Service Skills',
        modules: [
          'Greeting & Engagement',
          'Order Taking Excellence',
          'Product Knowledge',
          'Timing & Delivery',
          'Farewell Experience',
        ],
      },
      {
        title: 'Module 3: Suggestive Selling Techniques',
        modules: [
          'Needs Identification',
          'Recommendation Scripts',
          'Pairing Suggestions',
          'Add-on Selling',
          'Closing the Sale Politely',
        ],
      },
      {
        title: 'Module 4: Handling Objections & Special Requests',
        modules: [
          'Price Sensitivity Handling',
          'Dietary Requests',
          'Customisation Limits',
          'Upsell Alternatives',
          'Graceful Decline Techniques',
        ],
      },
      {
        title: 'Module 5: Measuring Service–Sales Performance',
        modules: [
          'Average Check Tracking',
          'Conversion Awareness',
          'Guest Satisfaction Balance',
          'Personal Targets Basics',
          'Team Selling Culture',
        ],
      },
      SHARED_SOFT_SKILLS_MODULE,
      {
        title: 'Module 7: Ethics, Standards & Guest Trust',
        modules: [
          'Honest Selling',
          'Brand Promise Delivery',
          'Hygiene Presentation',
          'Complaint Prevention',
          'Trust Building Behaviours',
        ],
      },
      SHARED_CAREER_READY_MODULE,
    ],
    industrySkills: [
      'F&B Service Skills',
      'Suggestive Selling',
      'Product Knowledge',
      'Guest Engagement',
      'Average Check Improvement',
      'Professional Communication',
      'Grooming Standards',
      'Objection Handling',
      'Service Recovery',
      'Problem Solving',
    ],
    careerOpportunities: [
      'F&B Service Executive',
      'Sales-oriented Captain',
      'Guest Service & Sales Associate',
      'Restaurant Server Supervisor',
      'Outlet Sales Support Executive',
      'Hospitality Service Executive',
    ],
    idealFor: [
      'Working Professionals seeking a career transition',
      'Graduates from any discipline',
      'Hospitality & Travel professionals',
      'Sales & Customer Service Executives',
      'Retail & Service Industry Professionals',
      'Freshers looking to enter F&B Service & Sales',
    ],
    certification:
      'Participants who successfully complete the program and meet the assessment requirements will receive a Certificate in Food & Beverage Service & Sales from AerostarEdge, validating their industry-ready skills in service delivery and suggestive selling.',
  }),

  // ─── Aviation & Airport Management ────────────────────────────────────────
  // Airport Services Management — content from PDF (source of truth)
  buildFastTrackCourse({
    id: 'airport-services-management',
    title: 'Airport Services Management',
    category: 'aviation-airport',
    image: assets.courseGstm,
    programmeLabel: 'Aviation & Airport Management',
    designedFor:
      'Working Professionals, Graduates, Job Seekers, Career Switchers & Aviation Enthusiasts',
    overview:
      'This industry-focused Fast Track Certification Program equips learners with the practical skills and operational knowledge required for entry-level and supervisory roles in airport operations and passenger services. The curriculum is aligned with current airport industry practices in India and emphasizes hands-on learning, customer service excellence, safety, and job readiness.',
    description:
      'A 3-month Fast Track Certificate Programme in Airport Services Management for working professionals.',
    modules: [
      {
        title: 'Module 1: Introduction to the Aviation Industry',
        modules: [
          'Indian Aviation Industry Overview',
          'Airport Ecosystem',
          'Airline Operations',
          'Career Opportunities in Airport Services',
        ],
      },
      {
        title: 'Module 2: Airport Terminal Operations',
        modules: [
          'Airport Layout & Infrastructure',
          'Passenger Terminal Operations',
          'Airport Departments',
          'Airport Security Basics',
          'Airport Safety Standards',
        ],
      },
      {
        title: 'Module 3: Passenger Handling & Customer Service',
        modules: [
          'Passenger Check-in Procedures',
          'Boarding Process',
          'Arrival Services',
          'Special Passenger Handling',
          'Customer Service Excellence',
          'Complaint Resolution',
        ],
      },
      {
        title: 'Module 4: Baggage Services',
        modules: [
          'Baggage Acceptance',
          'Baggage Handling Process',
          'Lost & Found Procedures',
          'Mishandled Baggage',
          'Dangerous Goods Awareness',
        ],
      },
      {
        title: 'Module 5: Airline & Ground Handling Operations',
        modules: [
          'Ground Handling Functions',
          'Aircraft Turnaround Process',
          'Ramp Coordination',
          'Flight Documentation',
          'Airline Operational Procedures',
        ],
      },
      {
        title: 'Module 6: Aviation Communication & Soft Skills',
        modules: [
          'Professional Communication',
          'Business Etiquette',
          'Grooming & Personality Development',
          'Teamwork & Leadership',
          'Workplace Ethics',
        ],
      },
      {
        title: 'Module 7: Safety, Security & Emergency Procedures',
        modules: [
          'Airport Safety Protocols',
          'Aviation Security Awareness',
          'Emergency Response',
          'Fire Safety Basics',
          'Crisis Management',
        ],
      },
      {
        title: 'Module 8: Interview Preparation & Career Readiness',
        modules: [
          'Resume Building',
          'Interview Skills',
          'HR Interview Preparation',
          'Group Discussion Techniques',
          'Mock Interviews',
          'Corporate Behaviour',
        ],
      },
    ],
    industrySkills: [
      'Airport Operations',
      'Passenger Service Management',
      'Customer Relationship Management',
      'Ground Handling Basics',
      'Airport Safety & Security',
      'Professional Communication',
      'Grooming Standards',
      'Aviation Documentation',
      'Airline Coordination',
      'Problem Solving & Service Recovery',
    ],
    careerOpportunities: [
      'Airport Customer Service Executive',
      'Passenger Service Executive',
      'Ground Staff Executive',
      'Check-in Executive',
      'Boarding Gate Executive',
      'Airport Operations Executive',
      'Baggage Services Executive',
      'Airline Customer Support Executive',
      'Terminal Operations Associate',
      'Guest Relations Executive',
    ],
    idealFor: [
      'Working Professionals seeking a career transition',
      'Graduates from any discipline',
      'Hospitality & Travel professionals',
      'Customer Service Executives',
      'Retail & Service Industry Professionals',
      'Freshers looking to enter the Aviation Industry',
    ],
    certification:
      'Participants who successfully complete the program and meet the assessment requirements will receive a Certificate in Airport Services Management from AerostarEdge, validating their industry-ready skills in airport operations and passenger service management.',
  }),

  buildFastTrackCourse({
    id: 'airport-passenger-service-executive',
    title: 'Airport Passenger Service Executive',
    category: 'aviation-airport',
    image: assets.courseCchm,
    programmeLabel: 'Aviation & Airport Management',
    designedFor:
      'Working Professionals, Graduates, Job Seekers, Career Switchers & Aviation Enthusiasts',
    overview:
      'This industry-focused Fast Track Certification Program equips learners with the practical skills and operational knowledge required for entry-level and supervisory roles in airport passenger services. The curriculum is aligned with current airport industry practices in India and emphasizes hands-on learning, passenger handling excellence, safety, and job readiness.',
    description:
      'A 3-month Fast Track Certificate Programme for Airport Passenger Service Executive roles.',
    modules: [
      {
        title: 'Module 1: Introduction to Passenger Services',
        modules: [
          'Indian Aviation Industry Overview',
          'Passenger Journey Map',
          'Airline & Airport Stakeholder Roles',
          'Career Opportunities in Passenger Services',
        ],
      },
      {
        title: 'Module 2: Check-in & Departure Services',
        modules: [
          'Check-in Procedures',
          'Document Verification Basics',
          'Boarding Gate Operations',
          'Departure Irregularities',
          'Queue & Crowd Management',
        ],
      },
      {
        title: 'Module 3: Arrival & Transfer Services',
        modules: [
          'Arrival Concierge Basics',
          'Transfer Passenger Handling',
          'Missed Connection Support',
          'Special Assistance Arrivals',
          'Information Desk Excellence',
        ],
      },
      {
        title: 'Module 4: Special Passenger Handling',
        modules: [
          'UM & Elderly Passengers',
          'PRM / Wheelchair Assistance',
          'VIP Handling Basics',
          'Medical Cases Awareness',
          'Sensitive Situation Handling',
        ],
      },
      {
        title: 'Module 5: Service Recovery & Passenger Care',
        modules: [
          'Delay Communication',
          'Complaint Resolution',
          'Rebooking Support Awareness',
          'Empathy Scripts',
          'Escalation Protocols',
        ],
      },
      {
        title: 'Module 6: Aviation Communication & Soft Skills',
        modules: [
          'Professional Communication',
          'Business Etiquette',
          'Grooming & Personality Development',
          'Teamwork & Leadership',
          'Workplace Ethics',
        ],
      },
      {
        title: 'Module 7: Safety, Security & Emergency Procedures',
        modules: [
          'Airport Safety Protocols',
          'Aviation Security Awareness',
          'Emergency Response',
          'Fire Safety Basics',
          'Crisis Management',
        ],
      },
      SHARED_CAREER_READY_MODULE,
    ],
    industrySkills: [
      'Passenger Service Management',
      'Check-in & Boarding Operations',
      'Special Passenger Handling',
      'Customer Relationship Management',
      'Airport Safety & Security Awareness',
      'Professional Communication',
      'Grooming Standards',
      'Service Recovery',
      'Airline Coordination Basics',
      'Problem Solving',
    ],
    careerOpportunities: [
      'Passenger Service Executive',
      'Airport Customer Service Executive',
      'Check-in Executive',
      'Boarding Gate Executive',
      'Arrival Services Executive',
      'Special Assistance Executive',
      'Airline Customer Support Executive',
      'Guest Relations Executive',
    ],
    idealFor: [
      'Working Professionals seeking a career transition',
      'Graduates from any discipline',
      'Hospitality & Travel professionals',
      'Customer Service Executives',
      'Retail & Service Industry Professionals',
      'Freshers looking to enter the Aviation Industry',
    ],
    certification:
      'Participants who successfully complete the program and meet the assessment requirements will receive a Certificate in Airport Passenger Service Executive from AerostarEdge, validating their industry-ready skills in passenger handling and airport customer service.',
  }),

  buildFastTrackCourse({
    id: 'airport-check-in-terminal-operations',
    title: 'Airport Check-in & Terminal Operations',
    category: 'aviation-airport',
    image: assets.ftAirportCheckInTerminalOperations,
    programmeLabel: 'Aviation & Airport Management',
    designedFor:
      'Working Professionals, Graduates, Job Seekers, Career Switchers & Aviation Enthusiasts',
    overview:
      'This industry-focused Fast Track Certification Program equips learners with the practical skills and operational knowledge required for entry-level and supervisory roles in airport check-in and terminal operations. The curriculum is aligned with current airport industry practices in India and emphasizes hands-on learning, process accuracy, passenger flow, and job readiness.',
    description:
      'A 3-month Fast Track Certificate Programme in Airport Check-in & Terminal Operations for working professionals.',
    modules: [
      {
        title: 'Module 1: Introduction to Terminal Operations',
        modules: [
          'Airport Terminal Ecosystem',
          'Landside vs Airside Basics',
          'Airline Counter Operations',
          'Career Opportunities in Terminal Roles',
        ],
      },
      {
        title: 'Module 2: Check-in Counter Operations',
        modules: [
          'Check-in Process Flow',
          'Travel Document Basics',
          'Baggage Acceptance at Counter',
          'System Entries Awareness',
          'Irregular Check-in Handling',
        ],
      },
      {
        title: 'Module 3: Terminal Passenger Flow',
        modules: [
          'Queue Management',
          'Signage & Wayfinding Support',
          'Security Queue Coordination',
          'Peak Hour Handling',
          'Information Desk Support',
        ],
      },
      {
        title: 'Module 4: Departure Gate Coordination',
        modules: [
          'Boarding Process',
          'Gate Changes Communication',
          'Standby & Go-show Awareness',
          'Final Call Procedures',
          'Gate Irregularities',
        ],
      },
      {
        title: 'Module 5: Terminal Departments & Coordination',
        modules: [
          'Airline–Airport Coordination',
          'Ground Handling Interfaces',
          'Lost & Found Counter Basics',
          'Flight Documentation Awareness',
          'Operational Briefings',
        ],
      },
      {
        title: 'Module 6: Aviation Communication & Soft Skills',
        modules: [
          'Professional Communication',
          'Business Etiquette',
          'Grooming & Personality Development',
          'Teamwork & Leadership',
          'Workplace Ethics',
        ],
      },
      {
        title: 'Module 7: Safety, Security & Emergency Procedures',
        modules: [
          'Airport Safety Protocols',
          'Aviation Security Awareness',
          'Emergency Response',
          'Fire Safety Basics',
          'Crisis Management',
        ],
      },
      SHARED_CAREER_READY_MODULE,
    ],
    industrySkills: [
      'Check-in Operations',
      'Terminal Operations',
      'Passenger Flow Management',
      'Boarding Gate Coordination',
      'Airport Safety & Security Awareness',
      'Professional Communication',
      'Grooming Standards',
      'Aviation Documentation Awareness',
      'Airline Coordination',
      'Problem Solving & Service Recovery',
    ],
    careerOpportunities: [
      'Check-in Executive',
      'Terminal Operations Associate',
      'Boarding Gate Executive',
      'Airport Customer Service Executive',
      'Passenger Service Executive',
      'Ground Staff Executive',
      'Airline Counter Executive',
    ],
    idealFor: [
      'Working Professionals seeking a career transition',
      'Graduates from any discipline',
      'Hospitality & Travel professionals',
      'Customer Service Executives',
      'Retail & Service Industry Professionals',
      'Freshers looking to enter the Aviation Industry',
    ],
    certification:
      'Participants who successfully complete the program and meet the assessment requirements will receive a Certificate in Airport Check-in & Terminal Operations from AerostarEdge, validating their industry-ready skills in check-in processes and terminal passenger operations.',
  }),

  buildFastTrackCourse({
    id: 'airline-airport-ground-services',
    title: 'Airline & Airport Ground Services',
    category: 'aviation-airport',
    image: assets.ftAirlineAirportGroundServices,
    programmeLabel: 'Aviation & Airport Management',
    designedFor:
      'Working Professionals, Graduates, Job Seekers, Career Switchers & Aviation Enthusiasts',
    overview:
      'This industry-focused Fast Track Certification Program equips learners with the practical skills and operational knowledge required for entry-level and supervisory roles in airline and airport ground services. The curriculum is aligned with current airport industry practices in India and emphasizes hands-on learning, ground handling basics, safety, and job readiness.',
    description:
      'A 3-month Fast Track Certificate Programme in Airline & Airport Ground Services for working professionals.',
    modules: [
      {
        title: 'Module 1: Introduction to Ground Services',
        modules: [
          'Ground Handling Ecosystem',
          'Airline vs GHA Roles',
          'Aircraft Turnaround Overview',
          'Career Opportunities in Ground Services',
        ],
      },
      {
        title: 'Module 2: Passenger & Ramp Interface',
        modules: [
          'Passenger Steps Coordination',
          'Boarding Bridge Awareness',
          'Arrival & Departure Interfaces',
          'Special Assistance Coordination',
          'Communication with Cabin Crew',
        ],
      },
      {
        title: 'Module 3: Baggage & Cargo Basics',
        modules: [
          'Baggage Makeup Basics',
          'ULD Awareness',
          'Transfer Baggage',
          'Mishandled Baggage Coordination',
          'Dangerous Goods Awareness',
        ],
      },
      {
        title: 'Module 4: Aircraft Turnaround Process',
        modules: [
          'Turnaround Timeline',
          'Ramp Safety Zones',
          'Service Vehicle Awareness',
          'Load Sheet Basics',
          'Delay Drivers & Mitigation',
        ],
      },
      {
        title: 'Module 5: Airline Operational Procedures',
        modules: [
          'Flight Documentation',
          'Weight & Balance Awareness',
          'Operational Messages Basics',
          'Irregular Operations Support',
          'Station Coordination',
        ],
      },
      {
        title: 'Module 6: Aviation Communication & Soft Skills',
        modules: [
          'Professional Communication',
          'Business Etiquette',
          'Grooming & Personality Development',
          'Teamwork & Leadership',
          'Workplace Ethics',
        ],
      },
      {
        title: 'Module 7: Safety, Security & Emergency Procedures',
        modules: [
          'Ramp Safety Protocols',
          'Aviation Security Awareness',
          'Emergency Response',
          'Fire Safety Basics',
          'Crisis Management',
        ],
      },
      SHARED_CAREER_READY_MODULE,
    ],
    industrySkills: [
      'Ground Handling Basics',
      'Aircraft Turnaround Awareness',
      'Ramp Coordination Basics',
      'Baggage Process Awareness',
      'Airport Safety & Security',
      'Professional Communication',
      'Grooming Standards',
      'Aviation Documentation',
      'Airline Coordination',
      'Problem Solving',
    ],
    careerOpportunities: [
      'Ground Staff Executive',
      'Ramp Coordinator Associate',
      'Airline Ground Services Executive',
      'Baggage Services Executive',
      'Airport Operations Executive',
      'Turnaround Support Associate',
      'Ground Handling Executive',
    ],
    idealFor: [
      'Working Professionals seeking a career transition',
      'Graduates from any discipline',
      'Hospitality & Travel professionals',
      'Operations & Logistics Professionals',
      'Retail & Service Industry Professionals',
      'Freshers looking to enter Ground Handling',
    ],
    certification:
      'Participants who successfully complete the program and meet the assessment requirements will receive a Certificate in Airline & Airport Ground Services from AerostarEdge, validating their industry-ready skills in ground handling and airline station operations.',
  }),

  buildFastTrackCourse({
    id: 'airport-guest-relations-customer-service',
    title: 'Airport Guest Relations & Customer Service',
    category: 'aviation-airport',
    image: assets.courseAhtm,
    programmeLabel: 'Aviation & Airport Management',
    designedFor:
      'Working Professionals, Graduates, Job Seekers, Career Switchers & Aviation Enthusiasts',
    overview:
      'This industry-focused Fast Track Certification Program equips learners with the practical skills and operational knowledge required for entry-level and supervisory roles in airport guest relations and customer service. The curriculum is aligned with current airport industry practices in India and emphasizes hands-on learning, guest experience excellence, safety awareness, and job readiness.',
    description:
      'A 3-month Fast Track Certificate Programme in Airport Guest Relations & Customer Service for working professionals.',
    modules: [
      {
        title: 'Module 1: Introduction to Airport Guest Relations',
        modules: [
          'Guest Relations Role in Airports',
          'Passenger Touchpoints',
          'Airline & Airport Brand Experience',
          'Career Opportunities in Guest Relations',
        ],
      },
      {
        title: 'Module 2: Frontline Customer Service Excellence',
        modules: [
          'Greeting & Engagement Standards',
          'Information Desk Excellence',
          'Multi-query Handling',
          'Language & Tone',
          'First Impression Management',
        ],
      },
      {
        title: 'Module 3: VIP & Special Guest Handling',
        modules: [
          'VIP Protocol Basics',
          'Meet & Assist Awareness',
          'PRM Coordination',
          'Umbrella & Concierge Touchpoints',
          'Discretion & Privacy',
        ],
      },
      {
        title: 'Module 4: Complaint Management & Service Recovery',
        modules: [
          'Complaint Categories',
          'Empathy Frameworks',
          'Escalation Paths',
          'Documentation',
          'Turning Detractors into Promoters',
        ],
      },
      {
        title: 'Module 5: Terminal Experience Support',
        modules: [
          'Wayfinding Assistance',
          'Facility Information',
          'Retail & Lounge Awareness',
          'Delay Care Basics',
          'Stakeholder Coordination',
        ],
      },
      {
        title: 'Module 6: Aviation Communication & Soft Skills',
        modules: [
          'Professional Communication',
          'Business Etiquette',
          'Grooming & Personality Development',
          'Teamwork & Leadership',
          'Workplace Ethics',
        ],
      },
      {
        title: 'Module 7: Safety, Security & Emergency Procedures',
        modules: [
          'Airport Safety Protocols',
          'Aviation Security Awareness',
          'Emergency Response',
          'Fire Safety Basics',
          'Crisis Management',
        ],
      },
      SHARED_CAREER_READY_MODULE,
    ],
    industrySkills: [
      'Airport Guest Relations',
      'Customer Service Excellence',
      'VIP Protocol Awareness',
      'Service Recovery',
      'Passenger Experience Management',
      'Professional Communication',
      'Grooming Standards',
      'Complaint Resolution',
      'Airline Coordination Basics',
      'Problem Solving',
    ],
    careerOpportunities: [
      'Guest Relations Executive',
      'Airport Customer Service Executive',
      'Meet & Assist Executive',
      'Passenger Experience Associate',
      'VIP Guest Relations Executive',
      'Airline Customer Support Executive',
      'Terminal Guest Services Executive',
    ],
    idealFor: [
      'Working Professionals seeking a career transition',
      'Graduates from any discipline',
      'Hospitality & Travel professionals',
      'Customer Service Executives',
      'Retail & Service Industry Professionals',
      'Freshers looking to enter Airport Guest Relations',
    ],
    certification:
      'Participants who successfully complete the program and meet the assessment requirements will receive a Certificate in Airport Guest Relations & Customer Service from AerostarEdge, validating their industry-ready skills in guest relations and airport customer experience.',
  }),

  buildFastTrackCourse({
    id: 'airport-operations-executive-programme',
    title: 'Airport Operations Executive Programme',
    category: 'aviation-airport',
    image: assets.ftAirportOperationsExecutive,
    programmeLabel: 'Aviation & Airport Management',
    designedFor:
      'Working Professionals, Graduates, Job Seekers, Career Switchers & Aviation Enthusiasts',
    overview:
      'This industry-focused Fast Track Certification Program equips learners with the practical skills and operational knowledge required for entry-level and supervisory roles in airport operations. The curriculum is aligned with current airport industry practices in India and emphasizes hands-on learning, operational coordination, safety, and job readiness.',
    description:
      'A 3-month Fast Track Certificate Programme for Airport Operations Executive roles.',
    modules: [
      {
        title: 'Module 1: Introduction to Airport Operations',
        modules: [
          'Airport Operating Model',
          'Key Departments Overview',
          'Airline–Airport Interface',
          'Career Opportunities in Airport Operations',
        ],
      },
      {
        title: 'Module 2: Terminal & Airside Coordination',
        modules: [
          'Terminal Operations Overview',
          'Airside Awareness',
          'Slot & Schedule Basics',
          'Resource Allocation Awareness',
          'Daily Operations Briefings',
        ],
      },
      {
        title: 'Module 3: Passenger & Baggage Operations Oversight',
        modules: [
          'Passenger Flow Oversight',
          'Baggage System Awareness',
          'Irregular Operations Impact',
          'KPI Awareness',
          'Stakeholder Escalation',
        ],
      },
      {
        title: 'Module 4: Airline Station Operations Support',
        modules: [
          'Station Roles',
          'Flight Watch Awareness',
          'Documentation Flow',
          'Delay Codes Awareness',
          'Inter-department Coordination',
        ],
      },
      {
        title: 'Module 5: Performance, Reports & Continuous Improvement',
        modules: [
          'Operations Reports Basics',
          'OTP Awareness',
          'Incident Logs',
          'Root Cause Thinking',
          'Action Tracking',
        ],
      },
      {
        title: 'Module 6: Aviation Communication & Soft Skills',
        modules: [
          'Professional Communication',
          'Business Etiquette',
          'Grooming & Personality Development',
          'Teamwork & Leadership',
          'Workplace Ethics',
        ],
      },
      {
        title: 'Module 7: Safety, Security & Emergency Procedures',
        modules: [
          'Airport Safety Protocols',
          'Aviation Security Awareness',
          'Emergency Response',
          'Fire Safety Basics',
          'Crisis Management',
        ],
      },
      SHARED_CAREER_READY_MODULE,
    ],
    industrySkills: [
      'Airport Operations',
      'Terminal & Airside Awareness',
      'Operational Coordination',
      'KPI & Reporting Awareness',
      'Airport Safety & Security',
      'Professional Communication',
      'Grooming Standards',
      'Aviation Documentation',
      'Airline Coordination',
      'Problem Solving',
    ],
    careerOpportunities: [
      'Airport Operations Executive',
      'Terminal Operations Associate',
      'Station Operations Executive',
      'Operations Coordinator',
      'Airline Operations Support Executive',
      'Duty Operations Associate',
      'Airport Process Executive',
    ],
    idealFor: [
      'Working Professionals seeking a career transition',
      'Graduates from any discipline',
      'Hospitality & Travel professionals',
      'Operations & Logistics Professionals',
      'Customer Service Executives',
      'Freshers looking to enter Airport Operations',
    ],
    certification:
      'Participants who successfully complete the program and meet the assessment requirements will receive a Certificate in Airport Operations Executive Programme from AerostarEdge, validating their industry-ready skills in airport operations coordination and station support.',
  }),

  buildFastTrackCourse({
    id: 'airport-terminal-ramp-coordination',
    title: 'Airport Terminal & Ramp Coordination',
    category: 'aviation-airport',
    image: assets.ftAirportTerminalRampCoordination,
    programmeLabel: 'Aviation & Airport Management',
    designedFor:
      'Working Professionals, Graduates, Job Seekers, Career Switchers & Aviation Enthusiasts',
    overview:
      'This industry-focused Fast Track Certification Program equips learners with the practical skills and operational knowledge required for entry-level and supervisory roles in terminal and ramp coordination. The curriculum is aligned with current airport industry practices in India and emphasizes hands-on learning, turnaround awareness, safety, and job readiness.',
    description:
      'A 3-month Fast Track Certificate Programme in Airport Terminal & Ramp Coordination for working professionals.',
    modules: [
      {
        title: 'Module 1: Introduction to Terminal & Ramp Interface',
        modules: [
          'Terminal–Ramp Continuum',
          'Key Stakeholders',
          'Turnaround Critical Path',
          'Career Opportunities in Coordination Roles',
        ],
      },
      {
        title: 'Module 2: Terminal Coordination',
        modules: [
          'Gate Assignment Awareness',
          'Passenger Readiness Signals',
          'Boarding Status Communication',
          'Irregular Ops Impact on Terminal',
          'Information Cascades',
        ],
      },
      {
        title: 'Module 3: Ramp Coordination Basics',
        modules: [
          'Ramp Layout Awareness',
          'Service Sequencing',
          'Pushback Coordination Awareness',
          'FOD & Safety Zones',
          'Radio Discipline Basics',
        ],
      },
      {
        title: 'Module 4: Turnaround Monitoring',
        modules: [
          'Turnaround Checklist Awareness',
          'Delay Drivers',
          'Priority Flights',
          'Cross-team Handoffs',
          'On-time Performance Support',
        ],
      },
      {
        title: 'Module 5: Documentation & Operational Messages',
        modules: [
          'Flight Documentation Flow',
          'Load Message Awareness',
          'Delay Reporting Basics',
          'Incident Notes',
          'Shift Handover Logs',
        ],
      },
      {
        title: 'Module 6: Aviation Communication & Soft Skills',
        modules: [
          'Professional Communication',
          'Business Etiquette',
          'Grooming & Personality Development',
          'Teamwork & Leadership',
          'Workplace Ethics',
        ],
      },
      {
        title: 'Module 7: Safety, Security & Emergency Procedures',
        modules: [
          'Ramp & Terminal Safety Protocols',
          'Aviation Security Awareness',
          'Emergency Response',
          'Fire Safety Basics',
          'Crisis Management',
        ],
      },
      SHARED_CAREER_READY_MODULE,
    ],
    industrySkills: [
      'Terminal Coordination',
      'Ramp Coordination Basics',
      'Aircraft Turnaround Awareness',
      'Operational Communication',
      'Airport Safety & Security',
      'Professional Communication',
      'Grooming Standards',
      'Aviation Documentation Awareness',
      'Airline Coordination',
      'Problem Solving',
    ],
    careerOpportunities: [
      'Ramp Coordinator Associate',
      'Terminal Coordination Executive',
      'Turnaround Coordinator Associate',
      'Airport Operations Executive',
      'Ground Coordination Executive',
      'Station Operations Support Executive',
    ],
    idealFor: [
      'Working Professionals seeking a career transition',
      'Graduates from any discipline',
      'Operations & Logistics Professionals',
      'Hospitality & Travel professionals',
      'Customer Service Executives',
      'Freshers looking to enter Ramp & Terminal Coordination',
    ],
    certification:
      'Participants who successfully complete the program and meet the assessment requirements will receive a Certificate in Airport Terminal & Ramp Coordination from AerostarEdge, validating their industry-ready skills in terminal–ramp interface and turnaround coordination.',
  }),

  buildFastTrackCourse({
    id: 'international-airport-operations',
    title: 'International Airport Operations',
    category: 'aviation-airport',
    image: assets.courseAttm,
    programmeLabel: 'Aviation & Airport Management',
    designedFor:
      'Working Professionals, Graduates, Job Seekers, Career Switchers & Aviation Enthusiasts',
    overview:
      'This industry-focused Fast Track Certification Program equips learners with the practical skills and operational knowledge required for entry-level and supervisory roles in international airport operations. The curriculum is aligned with current airport industry practices in India and emphasizes hands-on learning, international passenger processes, compliance awareness, and job readiness.',
    description:
      'A 3-month Fast Track Certificate Programme in International Airport Operations for working professionals.',
    modules: [
      {
        title: 'Module 1: Introduction to International Airport Operations',
        modules: [
          'International vs Domestic Operations',
          'Global Aviation Framework Awareness',
          'Immigration & Customs Touchpoints',
          'Career Opportunities in International Operations',
        ],
      },
      {
        title: 'Module 2: International Passenger Processing',
        modules: [
          'Travel Document Awareness',
          'Visa & Entry Basics (Awareness)',
          'International Check-in Nuances',
          'Transfer & Transit Passengers',
          'Special International Cases',
        ],
      },
      {
        title: 'Module 3: Borders, Compliance & Facilitation',
        modules: [
          'Immigration Desk Coordination Awareness',
          'Customs Facilitation Basics',
          'Health & Quarantine Awareness',
          'Restricted Items Awareness',
          'Passenger Guidance Excellence',
        ],
      },
      {
        title: 'Module 4: International Baggage & Connections',
        modules: [
          'Through-check Baggage Awareness',
          'Short Connection Handling',
          'Mishandled International Baggage',
          'Customs Baggage Issues',
          'Dangerous Goods Awareness',
        ],
      },
      {
        title: 'Module 5: Airline International Station Support',
        modules: [
          'Long-haul Operational Nuances',
          'Crew & Passenger Coordination',
          'Irregular Ops on International Flights',
          'Documentation Standards',
          'Stakeholder Escalation',
        ],
      },
      {
        title: 'Module 6: Aviation Communication & Soft Skills',
        modules: [
          'Professional Communication',
          'Business Etiquette',
          'Grooming & Personality Development',
          'Teamwork & Leadership',
          'Workplace Ethics',
        ],
      },
      {
        title: 'Module 7: Safety, Security & Emergency Procedures',
        modules: [
          'Airport Safety Protocols',
          'Aviation Security Awareness',
          'Emergency Response',
          'Fire Safety Basics',
          'Crisis Management',
        ],
      },
      SHARED_CAREER_READY_MODULE,
    ],
    industrySkills: [
      'International Airport Operations Awareness',
      'International Passenger Processing',
      'Compliance Facilitation Awareness',
      'Transit & Transfer Handling',
      'Airport Safety & Security',
      'Professional Communication',
      'Grooming Standards',
      'Aviation Documentation',
      'Airline Coordination',
      'Problem Solving & Service Recovery',
    ],
    careerOpportunities: [
      'International Passenger Service Executive',
      'Airport Customer Service Executive',
      'Transit Desk Executive',
      'Check-in Executive — International',
      'Airline Customer Support Executive',
      'Terminal Operations Associate',
      'Guest Relations Executive',
    ],
    idealFor: [
      'Working Professionals seeking a career transition',
      'Graduates from any discipline',
      'Hospitality & Travel professionals',
      'Customer Service Executives',
      'Retail & Service Industry Professionals',
      'Freshers looking to enter International Airport Operations',
    ],
    certification:
      'Participants who successfully complete the program and meet the assessment requirements will receive a Certificate in International Airport Operations from AerostarEdge, validating their industry-ready skills in international passenger and station operations.',
  }),

  buildFastTrackCourse({
    id: 'airport-service-excellence-programme',
    title: 'Airport Service Excellence Programme',
    category: 'aviation-airport',
    image: assets.ftAirportServiceExcellence,
    programmeLabel: 'Aviation & Airport Management',
    designedFor:
      'Working Professionals, Graduates, Job Seekers, Career Switchers & Aviation Enthusiasts',
    overview:
      'This industry-focused Fast Track Certification Program equips learners with the practical skills and operational knowledge required for entry-level and supervisory roles focused on airport service excellence. The curriculum is aligned with current airport industry practices in India and emphasizes hands-on learning, passenger delight, safety awareness, and job readiness.',
    description:
      'A 3-month Fast Track Certificate Programme in Airport Service Excellence for working professionals.',
    modules: [
      {
        title: 'Module 1: Foundations of Airport Service Excellence',
        modules: [
          'Service Excellence Mindset',
          'Passenger Experience Pillars',
          'Brand Promise Delivery',
          'Career Opportunities in Service Excellence Roles',
        ],
      },
      {
        title: 'Module 2: Moment-of-Truth Passenger Handling',
        modules: [
          'Check-in Experience',
          'Security Queue Care',
          'Boarding Experience',
          'Arrival Experience',
          'Consistency Across Touchpoints',
        ],
      },
      {
        title: 'Module 3: Measuring & Improving Service Quality',
        modules: [
          'CSAT / Feedback Basics',
          'Mystery Audit Awareness',
          'Service Failure Hotspots',
          'Improvement Actions',
          'Team Huddles for Quality',
        ],
      },
      {
        title: 'Module 4: Difficult Situations with Care',
        modules: [
          'Irate Passenger Handling',
          'Delay & Cancellation Care',
          'Baggage Issues Communication',
          'Empathy under Pressure',
          'Escalation with Dignity',
        ],
      },
      {
        title: 'Module 5: Cross-functional Service Coordination',
        modules: [
          'Airline–Airport Service Interface',
          'Retail & Facility Awareness',
          'Special Assistance Partnerships',
          'Information Consistency',
          'Handoff Quality',
        ],
      },
      {
        title: 'Module 6: Aviation Communication & Soft Skills',
        modules: [
          'Professional Communication',
          'Business Etiquette',
          'Grooming & Personality Development',
          'Teamwork & Leadership',
          'Workplace Ethics',
        ],
      },
      {
        title: 'Module 7: Safety, Security & Emergency Procedures',
        modules: [
          'Airport Safety Protocols',
          'Aviation Security Awareness',
          'Emergency Response',
          'Fire Safety Basics',
          'Crisis Management',
        ],
      },
      SHARED_CAREER_READY_MODULE,
    ],
    industrySkills: [
      'Airport Service Excellence',
      'Passenger Experience Management',
      'Service Quality Awareness',
      'Complaint & Crisis Care',
      'Customer Relationship Management',
      'Professional Communication',
      'Grooming Standards',
      'Cross-functional Coordination',
      'Service Recovery',
      'Problem Solving',
    ],
    careerOpportunities: [
      'Airport Customer Service Executive',
      'Passenger Experience Executive',
      'Service Quality Associate',
      'Guest Relations Executive',
      'Airline Customer Support Executive',
      'Terminal Guest Services Executive',
      'Passenger Service Executive',
    ],
    idealFor: [
      'Working Professionals seeking a career transition',
      'Graduates from any discipline',
      'Hospitality & Travel professionals',
      'Customer Service Executives',
      'Retail & Service Industry Professionals',
      'Freshers looking to enter Airport Service Excellence roles',
    ],
    certification:
      'Participants who successfully complete the program and meet the assessment requirements will receive a Certificate in Airport Service Excellence from AerostarEdge, validating their industry-ready skills in passenger experience and service quality.',
  }),

  buildFastTrackCourse({
    id: 'airport-hospitality-customer-experience',
    title: 'Airport Hospitality & Customer Experience',
    category: 'aviation-airport',
    image: assets.ftAirportHospitalityCustomerExperience,
    programmeLabel: 'Aviation & Airport Management',
    designedFor:
      'Working Professionals, Graduates, Job Seekers, Career Switchers & Aviation Enthusiasts',
    overview:
      'This industry-focused Fast Track Certification Program equips learners with the practical skills and operational knowledge required for entry-level and supervisory roles in airport hospitality and customer experience. The curriculum is aligned with current airport industry practices in India and emphasizes hands-on learning, hospitality standards, passenger care, and job readiness.',
    description:
      'A 3-month Fast Track Certificate Programme in Airport Hospitality & Customer Experience for working professionals.',
    modules: [
      {
        title: 'Module 1: Introduction to Airport Hospitality',
        modules: [
          'Hospitality in an Airport Context',
          'Passenger as Guest',
          'Experience Design Basics',
          'Career Opportunities in Airport Hospitality',
        ],
      },
      {
        title: 'Module 2: Hospitality Standards at Every Touchpoint',
        modules: [
          'Arrival Hospitality',
          'Departure Hospitality',
          'Lounge Awareness',
          'Meet & Assist Hospitality',
          'Retail & F&B Touchpoint Awareness',
        ],
      },
      {
        title: 'Module 3: Customer Experience Mapping',
        modules: [
          'Journey Mapping',
          'Pain Point Identification',
          'Delight Moments',
          'Accessibility Experience',
          'Family & Group Travel Experience',
        ],
      },
      {
        title: 'Module 4: Care During Disruption',
        modules: [
          'Delay Care Protocols',
          'Rebooking Support Awareness',
          'Hotel & Meal Voucher Awareness',
          'Calm Communication',
          'Post-disruption Follow-up',
        ],
      },
      {
        title: 'Module 5: Building a Hospitality Culture',
        modules: [
          'Team Service Rituals',
          'Peer Coaching Basics',
          'Recognition of Good Service',
          'Feedback Culture',
          'Consistency Habits',
        ],
      },
      {
        title: 'Module 6: Aviation Communication & Soft Skills',
        modules: [
          'Professional Communication',
          'Business Etiquette',
          'Grooming & Personality Development',
          'Teamwork & Leadership',
          'Workplace Ethics',
        ],
      },
      {
        title: 'Module 7: Safety, Security & Emergency Procedures',
        modules: [
          'Airport Safety Protocols',
          'Aviation Security Awareness',
          'Emergency Response',
          'Fire Safety Basics',
          'Crisis Management',
        ],
      },
      SHARED_CAREER_READY_MODULE,
    ],
    industrySkills: [
      'Airport Hospitality',
      'Customer Experience Management',
      'Passenger Care During Disruption',
      'Journey Mapping Awareness',
      'Guest Relations',
      'Professional Communication',
      'Grooming Standards',
      'Service Recovery',
      'Cross-functional Coordination',
      'Problem Solving',
    ],
    careerOpportunities: [
      'Airport Hospitality Executive',
      'Customer Experience Associate',
      'Guest Relations Executive',
      'Meet & Assist Executive',
      'Passenger Experience Executive',
      'Airline Customer Support Executive',
      'Terminal Guest Services Executive',
    ],
    idealFor: [
      'Working Professionals seeking a career transition',
      'Graduates from any discipline',
      'Hospitality & Travel professionals',
      'Customer Service Executives',
      'Retail & Service Industry Professionals',
      'Freshers looking to enter Airport Hospitality',
    ],
    certification:
      'Participants who successfully complete the program and meet the assessment requirements will receive a Certificate in Airport Hospitality & Customer Experience from AerostarEdge, validating their industry-ready skills in airport hospitality and passenger experience management.',
  }),
]

/** Four featured cards on /fasttrackcourses */
const fastTrackFeaturedIds = [
  'airport-services-management',
  'food-beverage-management',
  'luxury-restaurant-guest-service-management',
  'international-airport-operations',
] as const

export const fastTrackHomepageCoursesCopy = {
  overline: 'Courses',
  heading: 'Find The Best Course For\u00A0You',
  seeMoreHref: '/fasttrackcourses/courses',
  seeMoreLabel: 'See More',
  categories: fastTrackFeaturedIds.map((id) => {
    const course = fastTrackCourses.find((item) => item.id === id)!
    return {
      label: course.title,
      description: `${course.title} — Fast Track Certificate Programme`,
      href: `/fasttrackcourses/courses/${course.id}`,
      image: course.image,
      imageAlt: course.image ? `${course.title} training at Aerostar` : '',
    }
  }),
} as const

export const fastTrackCourseNames = fastTrackCourses.map((course) => course.title)

export function getFastTrackCourseById(id: string): FastTrackCourse | undefined {
  return fastTrackCourses.find((course) => course.id === id)
}

export function getFastTrackCourseCountByCategory(category: 'all' | FastTrackCategoryId): number {
  if (category === 'all') return fastTrackCourses.length
  return fastTrackCourses.filter((course) => course.categories.includes(category)).length
}
