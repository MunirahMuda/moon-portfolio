// All site content lives here, so updating the portfolio never means touching layout code.

// BASE_URL may or may not end in "/" depending on the deploy's base path, so join explicitly.
export const asset = (file: string) => `${import.meta.env.BASE_URL.replace(/\/$/, '')}/${file}`;

export const navItems = [
    { label: 'Experience', id: 'experience' },
    { label: 'Projects', id: 'projects' },
    { label: 'Skills', id: 'skills' },
    { label: 'Maybes', id: 'maybes' },
    { label: 'Contact', id: 'contact' },
];

export const roleLine = ['Frontend Engineer', 'Tech Lead'];

export const intro =
    "I'm a frontend-leaning full-stack engineer in Selangor, Malaysia, with three years of shipping React and TypeScript apps for production — AI document processing, real-time factory and CCTV monitoring, container inspection. I work close to product, from the first Figma wireframe to the Docker deploy.";

export const stats = [
    { value: 3, suffix: '', label: 'years shipping production UIs' },
    { value: 24, suffix: 'k+', label: 'inspection records, now loading in under 2s' },
    { value: 14, suffix: '', label: 'Raspberry Pi display panels deployed' },
    { value: 3, suffix: '', label: 'interns mentored through sprints' },
];

export type Experience = {
    company: string;
    type: string;
    period: string;
    role: string;
    subtitle?: string;
    groups: { title?: string; period?: string; points: string[] }[];
};

export const experiences: Experience[] = [
    {
        company: 'Springtech Ventures',
        type: 'Sdn Bhd · Malaysia',
        period: 'Feb 2025 – Present',
        role: 'Frontend Engineer (Tech Lead)',
        groups: [
            {
                title: 'KP CDR · Container Damage Recognition',
                period: 'Aug 2026 – Present',
                points: [
                    'Built the staff portal for an AI container gate inspection system that reads container numbers and grades damage to the CEDEX standard: inspection gallery, five-face image viewer, review queue, approvals, CTOS sync and reports.',
                    'Resolved two conflicting damage-grading systems with the client, then moved every screen and report to CEDEX.',
                    'Completed all 8 UAT change requests, then led the second UAT round across 9 modules. The system passed.',
                    'Cut Inspections Gallery load time from over 10 seconds to under 2 across 24,000+ records.',
                    'Built permission-based access control, a plain-language audit trail, and damage alarms with repeat-until-acknowledged email alerts.',
                    'Fixed a production outage after a host reboot (leaked Docker proxies, a hard nginx upstream) and corrected the config in the repo.',
                    'Wrote the User Manual and Administrator Guide, and delivering admin and user training.',
                ],
            },
            {
                title: 'Across the team',
                points: [
                    'Architected frontends for Cipher SC, Cipher Cloud, the UTeM Fire Alarm Monitoring System and ShipSecure (real-time CCTV for oil tankers).',
                    'Sole frontend developer on Fortress Kiosk and Fortress Dashboard; containerised the kiosk and deployed it on-prem through a private registry.',
                    'Deployed and maintain 14 Raspberry Pi display panels for PDCS, working through ARM64 mismatches and build memory limits.',
                    'Leading frontend and backend technical planning for Cipher Studio, the full revamp of Cipher SC.',
                    'Managed 3 interns on the ECM project with sprint planning, developer logs, mentorship and Figma tutorials.',
                ],
            },
        ],
    },
    {
        company: 'LeadAlways Technology',
        type: '(M) Sdn Bhd · Malaysia',
        period: 'May 2024 – Feb 2025',
        role: 'Frontend Engineer',
        groups: [
            {
                points: [
                    'Sole frontend developer on Cipher SC, and led frontend planning for Cipher Cloud.',
                    'Fixed persistent request timeouts with block-based data fetching for data-heavy requests.',
                    'Built a data quality control workflow for enterprise clients including MultiWeb, Canon and EcoWorld, handling thousands of scanned documents.',
                    'Built Carsem Dashboard features for real-time factory monitoring (15+ panels, up to 60 sensors): a gesture-resizable graph, PDF export and a Tailwind-to-MUI migration.',
                ],
            },
        ],
    },
    {
        company: 'LeadAlways Technology',
        type: '(M) Sdn Bhd · Malaysia',
        period: 'Oct 2023 – Mar 2024',
        role: 'Frontend UI/UX Intern',
        groups: [
            {
                points: [
                    'Sole frontend developer on Cipher SC from the first build. Shipped the first production version in 3 months and set the component architecture still in use. Converted to full-time.',
                ],
            },
        ],
    },
    {
        company: 'UiTM Melaka',
        type: 'Jasin Campus',
        period: 'Oct 2020 – Apr 2024',
        role: 'Bachelor of Computer Science (Hons)',
        subtitle: 'CGPA 3.56',
        groups: [
            {
                points: [
                    'Final Year Project: MOOLAH V1, a student personal finance assistant using multiple linear regression, built in Android Studio.',
                    'Lead Programme Manager, Computer Science Association: organised an industry outreach talk with local and Australian tech speakers.',
                ],
            },
        ],
    },
];

export type Project = {
    title: string;
    type: string;
    description: string;
    stack: string[];
    /** Buttons under the card. Leave empty for work you can't link to. */
    links?: { label: string; href: string }[];
};

export const projects: Project[] = [
    {
        title: 'MoolahV2',
        type: 'Personal · Full-stack',
        description:
            'A budgeting app for savings, monthly commitments and loans, with live gold price and currency exchange APIs, daily transaction history with PDF export, and scheduled updates through cron jobs. Built in Vue to stretch beyond my React-heavy work stack.',
        stack: ['Vue.js', 'TypeScript', 'Node.js', 'Express.js', 'MongoDB Atlas'],
        links: [
            { label: 'Live site', href: 'https://moolahv2-frontend.vercel.app' },
            { label: 'Frontend', href: 'https://github.com/MunirahMuda/Moolahv2-frontend' },
            { label: 'Backend', href: 'https://github.com/MunirahMuda/MoolahV2-backend' },
        ],
    },
    {
        title: 'KP CDR',
        type: 'Work · Springtech',
        description:
            'Staff portal for an AI-powered container gate inspection system: a five-face image viewer, review queue, damage approvals, CTOS sync, alarms and reports. I led its second UAT round to a pass and took the gallery from 10s+ to under 2s.',
        stack: ['React.js', 'TypeScript', 'MUI', 'Docker', 'nginx'],
    },
    {
        title: 'Cipher SC',
        type: 'Work · Document AI',
        description:
            'A document processing platform with AI-powered data extraction. I was its sole frontend developer from the first build, shipped the first production version in three months, and now lead planning for its full revamp, Cipher Studio.',
        stack: ['React.js', 'TypeScript', 'MUI'],
    },
    {
        title: 'Moon Portfolio',
        type: 'Personal · Website',
        description:
            "This site. A night sky that deepens as you scroll, with parallax stars, stacking project cards and scroll-reactive marquees. Visitors can leave their 'maybes' as stars in a constellation, stored in Supabase behind row-level security, spam filters and rate limits. Built with no UI component library.",
        stack: ['React.js', 'TypeScript', 'Motion', 'Supabase', 'Vite', 'Vercel'],
        links: [
            { label: 'Live site', href: 'https://moonportfolio-one.vercel.app' },
            { label: 'GitHub', href: 'https://github.com/MunirahMuda/moon-portfolio' },
        ],
    },
];

export const skillCategories = [
    {
        category: 'Frontend',
        type: 'UI',
        description: 'Component-based interfaces for production systems, from dashboards to kiosks.',
        skills: ['React.js', 'TypeScript', 'JavaScript', 'HTML & CSS', 'MUI', 'Vue.js', 'React Native', 'Expo', 'React Hooks', 'Context API'],
    },
    {
        category: 'Design',
        type: 'UX',
        description: 'Planning flows and turning Figma wireframes into accessible, responsive screens.',
        skills: ['Figma', 'Responsive Design', 'Accessibility (WCAG)', 'Component Architecture', 'Data Visualisation'],
    },
    {
        category: 'Backend',
        type: 'Server',
        description: 'APIs and data for full-stack apps, and defining API contracts with backend teams.',
        skills: ['Node.js', 'Express.js', 'MongoDB', 'REST APIs', 'JSON'],
    },
    {
        category: 'Deployment',
        type: 'Ops',
        description: 'Shipping to on-prem servers, client machines and Raspberry Pi panels.',
        skills: ['Git', 'GitHub Actions', 'GitLab', 'Docker', 'nginx', 'CI/CD', 'Linux', 'SSH'],
    },
    {
        category: 'Ways of working',
        type: 'Team',
        description: 'Working close to product, clients and the people I mentor.',
        skills: ['Agile / Scrum', 'Sprint Planning', 'Client UAT', 'Mentoring', 'AI-assisted Dev'],
    },
    {
        category: 'Languages',
        type: 'Spoken',
        description: 'Malay and English, with three more in progress.',
        skills: ['Malay', 'English', 'French (learning)', 'Spanish (learning)', 'Japanese (learning)'],
    },
];

/** Skills that scroll across the marquee. Kept shorter than the full list so each one is readable. */
export const marqueeSkills = [
    'React.js', 'TypeScript', 'MUI', 'Vue.js', 'Figma', 'Node.js', 'MongoDB', 'Docker', 'nginx', 'React Native', 'Accessibility', 'CI/CD',
];

// The Moon speaks like a tavern keeper greeting a weary traveller.
export const maybesCopy = {
    title: 'Will you entertain a lonely Moon?',
    lede: [
        'Every creature turns to the Moon to share its secrets.',
        "I'm not interested in your deepest confessions. Only your maybes. Your what-ifs.",
        'Tell me, stranger: what are the possibilities that keep plaguing your mind?',
    ],
    messageLabel: 'Tell me, stranger, what has been bothering you lately?',
    messagePlaceholder: 'Maybe one day…',
    nameLabel: 'Does the stranger want to share their name?',
    namePlaceholder: 'A stranger',
    /** On the send button during the one-minute wait, followed by the countdown. */
    resting: 'Oh, friend! A note for me? How delightful. Let me read it…',
    /** Shown in place of a name when someone doesn't sign. */
    unsigned: 'A stranger',
};

/** Always shown first, as the moon in the maybes sky. */
export const pinnedMaybe = {
    id: 'moon',
    message: 'Maybe one day I am destined to marry a CEO of Megah Holdings.',
    name: 'Moon, with love',
    created_at: '2026-12-09T00:00:00Z',
};

export const contacts = [
    { label: 'Email', value: 'munirahmuda22@gmail.com', href: 'mailto:munirahmuda22@gmail.com' },
    { label: 'GitHub', value: 'MunirahMuda', href: 'https://github.com/MunirahMuda' },
    { label: 'LinkedIn', value: 'Munirah Muda', href: 'https://www.linkedin.com/in/munirah-muda-37bab8352' },
];
