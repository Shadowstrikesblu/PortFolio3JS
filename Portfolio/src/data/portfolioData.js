export const portfolioData = {
  home: {
    name: 'Harvey Kereth Mouloundou',
    title: 'Développeur Full Stack',
    tagline: 'Créer des expériences numériques innovantes et performantes',
    intro: 'Bienvenue dans mon univers créatif. Explorез cet espace interactif pour découvrir mon parcours, mes compétences et mes projets.',
  },
  about: {
    bio: 'Je suis un développeur passionné par la création d\'expériences web modernes et interactives. Avec une base solide en HTML, CSS, JavaScript et les frameworks populaires, je transforme des idées en solutions concrètes.',
    aspirations: 'Mon objectif : créer des interfaces élégantes, performantes et accessibles qui font la différence.',
    skills: [
      { name: 'JavaScript', level: 85 },
      { name: 'React / Angular', level: 75 },
      { name: 'Three.js', level: 80 },
      { name: 'HTML / CSS', level: 90 },
      { name: 'Node.js', level: 70 },
      { name: 'Responsive Design', level: 88 },
    ],
    timeline: [
      { year: '2024', event: 'Début du parcours en développement web' },
      { year: '2025', event: 'Maîtrise des frameworks modernes' },
      { year: '2026', event: 'Portfolio 3D immersif réalisé' },
    ],
  },
  portfolio: {
    projects: [
      {
        title: 'Portfolio 3D Interactif',
        description: 'Une expérience web immersive créée avec Three.js. Explorez mon profil en naviguant dans un univers 3D.',
        tags: ['Three.js', 'JavaScript', 'WebGL'],
        image: '/assets/portfolio-3d.jpg',
        link: '#',
      },
      {
        title: 'Application de Gestion',
        description: 'Système complet avec authentification, CRUD et interface responsive. Construit avec Angular et Node.js.',
        tags: ['Angular', 'Node.js', 'MongoDB'],
        image: '/assets/app-gestion.jpg',
        link: '#',
      },
      {
        title: 'E-Commerce Moderne',
        description: 'Plateforme de vente en ligne avec panier, paiement et système de notification.',
        tags: ['React', 'Stripe', 'Firebase'],
        image: '/assets/ecommerce.jpg',
        link: '#',
      },
      {
        title: 'Visualisation de Données',
        description: 'Dashboard interactif affichant des statistiques en temps réel avec graphiques animés.',
        tags: ['D3.js', 'React', 'API REST'],
        image: '/assets/dashboard.jpg',
        link: '#',
      },
    ],
  },
  contact: {
    email: 'harvey@example.com',
    phone: '+33 6 XX XX XX XX',
    social: [
      { name: 'GitHub', url: '#' },
      { name: 'LinkedIn', url: '#' },
      { name: 'Twitter', url: '#' },
    ],
    message: 'Une question? Un projet en tête? Contactez-moi directement à travers ce formulaire.',
  },
}
