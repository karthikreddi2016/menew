export type RoleSlug =
  | 'designer-intern'
  | 'video-editor-intern'
  | 'senior-graphic-designer'
  | 'senior-video-editor'

export interface RoleQuestion {
  id: string
  label: string
  type: 'text' | 'email' | 'tel' | 'textarea' | 'select'
  placeholder?: string
  options?: string[]
  required?: boolean
  sheetColumn:
    | 'fullName'
    | 'email'
    | 'phone'
    | 'city'
    | 'tools'
    | 'experienceOrProjects'
    | 'portfolio'
    | 'availabilityOrSalary'
    | 'joining'
}

export interface CareerRole {
  slug: RoleSlug
  title: string
  formHeading: string
  team: string
  location: string
  employmentType: string
  iconKind: 'pen' | 'video' | 'sparkles' | 'film'
  questions: RoleQuestion[]
}

export const CAREER_ROLES: CareerRole[] = [
  {
    slug: 'designer-intern',
    title: 'Designer Intern',
    formHeading: 'Menew | Designer Intern Application',
    team: 'Design Team',
    location: 'Remote',
    employmentType: 'Internship',
    iconKind: 'pen',
    questions: [
      {
        id: 'fullName',
        label: 'Full Name',
        type: 'text',
        placeholder: 'Enter your full name',
        required: true,
        sheetColumn: 'fullName',
      },
      {
        id: 'email',
        label: 'Email Address',
        type: 'email',
        placeholder: 'you@example.com',
        required: true,
        sheetColumn: 'email',
      },
      {
        id: 'phone',
        label: 'Phone Number',
        type: 'tel',
        placeholder: '+91 98765 43210',
        required: true,
        sheetColumn: 'phone',
      },
      {
        id: 'city',
        label: 'Current City',
        type: 'text',
        placeholder: 'e.g. Bengaluru, Mumbai, Jaipur',
        required: true,
        sheetColumn: 'city',
      },
      {
        id: 'tools',
        label: 'Which design tools do you use? (Photoshop, Illustrator, Canva, Figma, etc.)',
        type: 'text',
        placeholder: 'e.g. Figma, Photoshop, Illustrator, Canva',
        required: true,
        sheetColumn: 'tools',
      },
      {
        id: 'previousExperience',
        label: 'Do you have previous design experience?',
        type: 'textarea',
        placeholder: 'e.g. Yes, 6 months freelance / college club design work, or Fresher',
        required: true,
        sheetColumn: 'experienceOrProjects',
      },
      {
        id: 'portfolio',
        label: 'Share your portfolio / Google Drive link.',
        type: 'text',
        placeholder: 'https://drive.google.com/... or https://behance.net/...',
        required: true,
        sheetColumn: 'portfolio',
      },
      {
        id: 'fullTimeInternship',
        label: 'Are you available for a full-time internship?',
        type: 'select',
        options: ['Yes', 'No'],
        required: true,
        sheetColumn: 'availabilityOrSalary',
      },
      {
        id: 'joiningAvailability',
        label: 'When can you join?',
        type: 'text',
        placeholder: 'e.g. Immediately, Next week, 1st Jan',
        required: true,
        sheetColumn: 'joining',
      },
    ],
  },
  {
    slug: 'video-editor-intern',
    title: 'Video Editor Intern',
    formHeading: 'Menew | Video Editor Intern Application',
    team: 'Video Team',
    location: 'Remote',
    employmentType: 'Internship',
    iconKind: 'video',
    questions: [
      {
        id: 'fullName',
        label: 'Full Name',
        type: 'text',
        placeholder: 'Enter your full name',
        required: true,
        sheetColumn: 'fullName',
      },
      {
        id: 'email',
        label: 'Email Address',
        type: 'email',
        placeholder: 'you@example.com',
        required: true,
        sheetColumn: 'email',
      },
      {
        id: 'phone',
        label: 'Phone Number',
        type: 'tel',
        placeholder: '+91 98765 43210',
        required: true,
        sheetColumn: 'phone',
      },
      {
        id: 'city',
        label: 'Current City',
        type: 'text',
        placeholder: 'e.g. Bengaluru, Delhi, Pune',
        required: true,
        sheetColumn: 'city',
      },
      {
        id: 'tools',
        label: 'Which editing software do you use?',
        type: 'text',
        placeholder: 'e.g. Premiere Pro, After Effects, DaVinci Resolve, CapCut',
        required: true,
        sheetColumn: 'tools',
      },
      {
        id: 'videoTypes',
        label: 'What type of videos can you edit? (Reels, Shorts, Podcasts, YouTube videos, etc.)',
        type: 'textarea',
        placeholder: 'e.g. Instagram Reels, YouTube Shorts, Talking Head, Podcasts',
        required: true,
        sheetColumn: 'experienceOrProjects',
      },
      {
        id: 'portfolio',
        label: 'Share your video editing portfolio.',
        type: 'text',
        placeholder: 'https://drive.google.com/... or YouTube / Behance link',
        required: true,
        sheetColumn: 'portfolio',
      },
      {
        id: 'ownLaptop',
        label: 'Do you have your own laptop?',
        type: 'select',
        options: ['Yes', 'No'],
        required: true,
        sheetColumn: 'availabilityOrSalary',
      },
      {
        id: 'joiningAvailability',
        label: 'When can you join?',
        type: 'text',
        placeholder: 'e.g. Immediately, Within 1 week',
        required: true,
        sheetColumn: 'joining',
      },
    ],
  },
  {
    slug: 'senior-graphic-designer',
    title: 'Senior Graphic Designer',
    formHeading: 'Menew | Senior Graphic Designer Application',
    team: 'Design Team',
    location: 'Remote',
    employmentType: 'Full-time',
    iconKind: 'sparkles',
    questions: [
      {
        id: 'fullName',
        label: 'Full Name',
        type: 'text',
        placeholder: 'Enter your full name',
        required: true,
        sheetColumn: 'fullName',
      },
      {
        id: 'email',
        label: 'Email Address',
        type: 'email',
        placeholder: 'you@example.com',
        required: true,
        sheetColumn: 'email',
      },
      {
        id: 'phone',
        label: 'Phone Number',
        type: 'tel',
        placeholder: '+91 98765 43210',
        required: true,
        sheetColumn: 'phone',
      },
      {
        id: 'city',
        label: 'Current City',
        type: 'text',
        placeholder: 'e.g. Bengaluru, Mumbai, Hyderabad',
        required: true,
        sheetColumn: 'city',
      },
      {
        id: 'yearsExperience',
        label: 'Total years of graphic design experience?',
        type: 'text',
        placeholder: 'e.g. 4 years',
        required: true,
        sheetColumn: 'experienceOrProjects',
      },
      {
        id: 'tools',
        label: 'Which design software are you proficient in?',
        type: 'text',
        placeholder: 'e.g. Illustrator, Photoshop, Figma, InDesign, CorelDRAW',
        required: true,
        sheetColumn: 'tools',
      },
      {
        id: 'projectsHandled',
        label: 'What type of design projects have you handled?',
        type: 'textarea',
        placeholder: 'e.g. Brand identity, social campaigns, pitch decks, print & packaging',
        required: true,
        sheetColumn: 'experienceOrProjects',
      },
      {
        id: 'portfolio',
        label: 'Share your portfolio.',
        type: 'text',
        placeholder: 'https://behance.net/... or website / Drive link',
        required: true,
        sheetColumn: 'portfolio',
      },
      {
        id: 'salary',
        label: 'Current and expected monthly salary?',
        type: 'text',
        placeholder: 'e.g. Current: ₹45,000 | Expected: ₹60,000',
        required: true,
        sheetColumn: 'availabilityOrSalary',
      },
      {
        id: 'joiningAvailability',
        label: 'Notice period / joining availability?',
        type: 'text',
        placeholder: 'e.g. Immediate, 15 days, 30 days',
        required: true,
        sheetColumn: 'joining',
      },
    ],
  },
  {
    slug: 'senior-video-editor',
    title: 'Senior Video Editor',
    formHeading: 'Menew | Senior Video Editor Application',
    team: 'Video Team',
    location: 'Remote',
    employmentType: 'Full-time',
    iconKind: 'film',
    questions: [
      {
        id: 'fullName',
        label: 'Full Name',
        type: 'text',
        placeholder: 'Enter your full name',
        required: true,
        sheetColumn: 'fullName',
      },
      {
        id: 'email',
        label: 'Email Address',
        type: 'email',
        placeholder: 'you@example.com',
        required: true,
        sheetColumn: 'email',
      },
      {
        id: 'phone',
        label: 'Phone Number',
        type: 'tel',
        placeholder: '+91 98765 43210',
        required: true,
        sheetColumn: 'phone',
      },
      {
        id: 'city',
        label: 'Current City',
        type: 'text',
        placeholder: 'e.g. Bengaluru, Mumbai, Delhi',
        required: true,
        sheetColumn: 'city',
      },
      {
        id: 'yearsExperience',
        label: 'Total years of video editing experience?',
        type: 'text',
        placeholder: 'e.g. 4 years',
        required: true,
        sheetColumn: 'experienceOrProjects',
      },
      {
        id: 'tools',
        label: 'Which editing software are you proficient in?',
        type: 'text',
        placeholder: 'e.g. Premiere Pro, After Effects, DaVinci Resolve',
        required: true,
        sheetColumn: 'tools',
      },
      {
        id: 'projectsWorkedOn',
        label: 'What type of projects have you worked on?',
        type: 'textarea',
        placeholder: 'e.g. Commercials, brand explainers, YouTube documentaries, motion reels',
        required: true,
        sheetColumn: 'experienceOrProjects',
      },
      {
        id: 'portfolio',
        label: 'Share your portfolio / showreel.',
        type: 'text',
        placeholder: 'https://vimeo.com/... or Google Drive / YouTube link',
        required: true,
        sheetColumn: 'portfolio',
      },
      {
        id: 'salary',
        label: 'Current and expected monthly salary?',
        type: 'text',
        placeholder: 'e.g. Current: ₹50,000 | Expected: ₹65,000',
        required: true,
        sheetColumn: 'availabilityOrSalary',
      },
      {
        id: 'joiningAvailability',
        label: 'Notice period / joining availability?',
        type: 'text',
        placeholder: 'e.g. Immediate, 15 days, 30 days',
        required: true,
        sheetColumn: 'joining',
      },
    ],
  },
]

export function getCareerRoleBySlug(slug: string): CareerRole | undefined {
  return CAREER_ROLES.find((r) => r.slug === slug)
}
