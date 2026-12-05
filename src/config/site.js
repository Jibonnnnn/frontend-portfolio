// Single place to edit personal content. Nothing here is fetched from the API.
export const site = {
  name: 'Jibon',
  role: 'Full-stack developer',
  description:
    'Portfolio of Jibon, a full-stack developer building web apps with React, ASP.NET Core and SQL Server.',
  url: (import.meta.env.VITE_SITE_URL || '').replace(/\/+$/, ''),
  github: 'https://github.com/Jibonnnnn',
  email: '', // optional: add an address to show it on the Contact page

  hero: {
    keywordA: 'database',
    keywordB: 'interface',
    description:
      'I’m an IT student who builds complete web applications: the SQL Server schema, the ASP.NET Core API, and the React interface on top.',
  },

  about: {
    paragraphs: [
      'I study Information Technology and build full-stack projects alongside my coursework, including capstone work.',
      'This portfolio is one of them. The projects you see, the messages you send, and the admin sign-in all go through my own backend API.',
    ],
    facts: [
      { label: 'Studying', value: 'BS Information Technology' },
      { label: 'School', value: 'DMC College Foundation, Inc., Dipolog City' },
      { label: 'Focus', value: 'Full-stack web development' },
    ],
  },

  stack: [
    { group: 'Frontend', items: ['React', 'Vite', 'Modern CSS', 'React Router', 'JavaScript'] },
    { group: 'Backend', items: ['ASP.NET Core Web API', 'REST', 'JWT authentication'] },
    { group: 'Data & hosting', items: ['Microsoft SQL Server', 'Vercel', 'MonsterASP.net'] },
  ],

  philosophy: [
    {
      title: 'Make it work end to end first.',
      text: 'I get real data moving from the database to the screen, then refine structure and visuals around something that runs.',
    },
    {
      title: 'Keep the interface honest.',
      text: 'A form only says “sent” after the server confirms it. Errors say what failed and what to try next.',
    },
    {
      title: 'Build for the person using it.',
      text: 'Readable type, visible focus, keyboard access, and layouts that are designed for phones, not just shrunk to fit them.',
    },
  ],
}
