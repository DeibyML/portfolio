/**
 * Runtime translation dictionaries.
 *
 * English is the source of truth: its keys define the `TranslationKey` type,
 * so the compiler guarantees French and Spanish stay complete. A missing or
 * misspelled key in any language is a build error, not a silent blank string.
 *
 * Copy conventions: no em dashes anywhere; French uses a narrow no-break
 * space ( ) before ':'; Spanish job titles use sentence case.
 */

export const LANGS = ['en', 'fr', 'es'] as const;
export type Lang = (typeof LANGS)[number];

const en = {
  // Accessibility / chrome
  // Document head (title, description, social previews)
  'meta.title': 'Deiby Montoya | Senior Fullstack Software Engineer',
  'meta.description':
    'Senior fullstack software engineer in Toronto, Canada. Angular, .NET and practical AI, with nearly a decade of shipping products end to end.',

  'a11y.skip': 'Skip to content',
  'a11y.mainNav': 'Main navigation',
  'a11y.menu': 'Menu',
  'a11y.langSwitcher': 'Site language',
  'a11y.theme': 'Toggle color theme',

  // Navigation
  'nav.about': 'About',
  'nav.experience': 'Experience',
  'nav.projects': 'Projects',
  'nav.skills': 'Skills',
  'nav.contact': 'Contact',

  // Hero
  'hero.status': 'Open to new opportunities',
  'hero.location': 'Toronto, Canada',
  'hero.role': 'Senior Fullstack Software Engineer',
  'hero.intro':
    'I design and ship web products end to end, lead technical decisions, and explore practical AI applications that make software more efficient.',
  'hero.ctaProjects': 'See my projects',
  'hero.ctaContact': 'Get in touch',
  'hero.scroll': 'Scroll',

  // About
  'about.label': 'About',
  'about.title': 'From first commit to production.',
  'about.p1':
    'I’m Deiby, a fullstack engineer based in Toronto. For nearly a decade I’ve built software for travel tech, broadcasting, telecom and finance, leading technical decisions and projects from requirements to production, then staying close to the product after launch to make it better.',
  'about.p2':
    'My home turf is the Angular + .NET stack, with serious mileage in React, Blazor and real-time systems. Right now I’m actively exploring how to apply AI in industry: improving existing applications, automating repetitive work and turning complex processes into more efficient solutions. I bring technical leadership to that work, aligning architecture, guiding teams and carrying ideas through to production.',
  'about.factsLocation': 'Based in',
  'about.factsLanguages': 'Languages',
  'about.factsEducation': 'Education',
  'about.factsNow': 'Now',
  'about.now1': 'Building LangGrade, an AI coach for Canadian language exams.',
  'about.now2': 'Applying AI to real workflows: fewer clicks, less repetitive work.',
  'about.now3': 'Sharpening my French toward C1.',
  'about.langEn': 'English',
  'about.langFr': 'French',
  'about.langEs': 'Spanish',
  'about.levelEn': 'Professional',
  'about.levelFr': 'Advanced (B2)',
  'about.levelEs': 'Native',

  // Highlight stats
  'stats.years': 'Years of experience',
  'stats.companies': 'Companies & industries',
  'stats.skills': 'Skills & practices',
  'stats.languages': 'Working languages',

  // Experience
  'exp.label': 'Experience',
  'exp.title': 'Where I’ve built.',
  'exp.now': 'Now',
  'exp.triparc.role': 'Senior Software Developer',
  'exp.triparc.summary':
    'Driving feature development across a large-scale travel-technology platform and providing technical leadership for the modernization of a legacy .NET web stack into Angular and .NET Core. Shipping end-to-end functionality with Entity Framework and SQL Server.',
  'exp.enlace.role': 'Fullstack Software Developer',
  'exp.enlace.summary':
    'Built and maintained a video-streaming web platform for an international TV network, focusing on new features, performance and reliability, with Angular, .NET Core, Entity Framework and SQL Server.',
  'exp.overactive.role': 'Fullstack Software Engineer',
  'exp.overactive.summary':
    'Developed applications for a US client using React and Next.js with server-side rendering and GraphQL, alongside Angular, .NET Core and SQL Server product work.',
  'exp.novatec.role': 'Senior Developer',
  'exp.novatec.summary':
    'Delivered across the full software lifecycle, from design and development to testing and support, building Angular and Python solutions used daily by consultants and customers of Claro, a major telecom.',
  'exp.fitideas.role': 'Software Developer',
  'exp.fitideas.summary':
    'Created real-time, map-based data-visualization features using WebSockets, .NET Core, Angular and Redux for state management.',
  'exp.colvatel.role': 'Development Engineer',
  'exp.colvatel.summary':
    'Built web and mobile applications for a telecommunications company: Ionic and Angular on the front, C# services over MongoDB and SQL Server behind them.',
  'exp.itehl.role': 'Software Developer',
  'exp.itehl.summary':
    'Developed a new online-education platform from the ground up with .NET Core, Angular and SQL Server.',

  // Projects
  'proj.label': 'Projects',
  'proj.title': 'Things I tinker with.',
  'proj.sub':
    'Selected personal work. The production code lives in private repos, but these show how I think.',
  'proj.view': 'View on GitHub',
  'proj.visit': 'Visit site',
  'proj.featured': 'Featured',
  'proj.wip': 'In development',
  'proj.langgrade.desc':
    'AI practice platform for Canadian language exams (CELPIP, TEF, TCF): speaking and writing graded in real time against official rubrics, with CLB score tracking and spaced-repetition vocabulary. Born from my own journey to French fluency.',
  'proj.wms.desc':
    'Inventory management system with products, customers and purchase orders, built on the MERN stack with TypeScript.',
  'proj.contacts.desc':
    'Contact management app exploring Blazor’s component model and .NET fullstack development.',
  'proj.billsplitter.desc':
    'A small C# utility for splitting shared expenses fairly between friends.',
  'proj.annotations.desc':
    'Custom validation attributes for .NET, extending Data Annotations to real-world form rules.',
  'proj.prision.desc':
    'Information system for managing a state prison facility: inmates, records and control workflows.',
  'proj.authsite.desc':
    'Microsite handling failed-authentication flows for a digital safety-deposit product.',

  // Skills
  'skills.label': 'Skills',
  'skills.title': 'The toolbox.',
  'skills.groupFrontend': 'Frontend',
  'skills.groupBackend': 'Backend',
  'skills.groupData': 'Data & Cloud',
  'skills.groupPractices': 'Technical leadership & practices',

  // Education (degree names; institutions stay literal)
  'edu.lambton': 'Computer Software & Database Development',
  'edu.tadeo': 'Systems Engineering',
  'edu.fedesoft': 'Fullstack & Hybrid Applications Development',
  'edu.sena': 'Information Systems Analysis & Development',

  // Contact / footer
  // Ask my AI
  'chat.open': 'Ask my AI',
  'chat.title': 'Ask about Deiby',
  'chat.intro':
    'I’m an AI assistant that only knows what’s on this site. Ask me about Deiby’s experience, skills or projects.',
  'chat.placeholder': 'Ask a question…',
  'chat.send': 'Send',
  'chat.close': 'Close chat',
  'chat.disclaimer': 'AI-generated answers. Prefer a human?',
  'chat.email': 'Email Deiby',
  'chat.offline': 'I’m offline right now. The fastest way to reach Deiby is email.',
  'chat.q1': 'What is Deiby working on right now?',
  'chat.q2': 'What is his experience with Angular and .NET?',
  'chat.q3': 'Is he open to new roles?',

  // Command palette (⌘K)
  'palette.open': 'Open command palette',
  'palette.placeholder': 'Type a command or search…',
  'palette.empty': 'No results',
  'palette.goTo': 'Go to',
  'palette.langEn': 'Switch to English',
  'palette.langFr': 'Switch to French',
  'palette.langEs': 'Switch to Spanish',
  'palette.theme': 'Toggle light / dark theme',
  'palette.copyEmail': 'Copy email address',
  'palette.copied': 'Copied!',
  'palette.github': 'Open GitHub',
  'palette.linkedin': 'Open LinkedIn',
  'palette.langgrade': 'Visit LangGrade',
  'palette.calendly': 'Book a call',

  // Printable CV
  'cv.download': 'Download CV',
  'cv.profile': 'Profile',
  'cv.experience': 'Experience',
  'cv.projects': 'Selected projects',
  'cv.skills': 'Skills',
  'cv.education': 'Education',
  'cv.languages': 'Languages',

  'contact.label': 'Contact',
  'contact.title': 'Let’s build something that lasts.',
  'contact.body':
    'I’m open to senior engineering roles, interesting products and good conversations, in English, Spanish or French. The fastest way to reach me is email.',
  'contact.cta': 'Say hello',
  'contact.ctaCall': 'Book a call',
  'footer.credit': 'Designed & built with Angular',
  'footer.top': 'Back to top',
};

export type TranslationKey = keyof typeof en;

const fr: Record<TranslationKey, string> = {
  'meta.title': 'Deiby Montoya | Ingénieur logiciel fullstack senior',
  'meta.description':
    'Ingénieur logiciel fullstack senior à Toronto, Canada. Angular, .NET et IA appliquée, avec près de dix ans à livrer des produits de bout en bout.',
  'a11y.skip': 'Aller au contenu',
  'a11y.mainNav': 'Navigation principale',
  'a11y.menu': 'Menu',
  'a11y.langSwitcher': 'Langue du site',
  'a11y.theme': 'Changer de thème',

  'nav.about': 'À propos',
  'nav.experience': 'Parcours',
  'nav.projects': 'Projets',
  'nav.skills': 'Compétences',
  'nav.contact': 'Contact',

  'hero.status': 'Ouvert à de nouvelles opportunités',
  'hero.location': 'Toronto, Canada',
  'hero.role': 'Ingénieur logiciel fullstack senior',
  'hero.intro':
    'Je conçois et livre des produits web de bout en bout, je pilote les décisions techniques et j’explore des applications concrètes de l’IA pour rendre les logiciels plus efficaces.',
  'hero.ctaProjects': 'Voir mes projets',
  'hero.ctaContact': 'Me contacter',
  'hero.scroll': 'Défiler',

  'about.label': 'À propos',
  'about.title': 'Du premier commit à la production.',
  'about.p1':
    'Je suis Deiby, ingénieur fullstack installé à Toronto. Depuis près de dix ans, je développe des logiciels pour la travel tech, l’audiovisuel, les télécoms et la finance, en pilotant les décisions techniques et les projets des exigences jusqu’à la production, puis en continuant à les améliorer après leur mise en ligne.',
  'about.p2':
    'Mon terrain de jeu, c’est la stack Angular + .NET, avec une solide expérience de React, Blazor et des systèmes temps réel. En ce moment, j’explore activement l’application de l’IA à l’industrie : améliorer les applications existantes, automatiser les tâches répétitives et transformer des processus complexes en solutions plus efficaces. J’apporte également un leadership technique en alignant l’architecture, en accompagnant les équipes et en menant les idées jusqu’à la production.',
  'about.factsLocation': 'Basé à',
  'about.factsLanguages': 'Langues',
  'about.factsEducation': 'Formation',
  'about.factsNow': 'En ce moment',
  'about.now1': 'Je construis LangGrade, un coach IA pour les examens de langue canadiens.',
  'about.now2':
    'J’applique l’IA à de vrais flux de travail : moins de clics, moins de tâches répétitives.',
  'about.now3': 'Je perfectionne mon français vers le niveau C1.',
  'about.langEn': 'Anglais',
  'about.langFr': 'Français',
  'about.langEs': 'Espagnol',
  'about.levelEn': 'Professionnel',
  'about.levelFr': 'Avancé (B2)',
  'about.levelEs': 'Langue maternelle',

  'stats.years': 'Années d’expérience',
  'stats.companies': 'Entreprises et secteurs',
  'stats.skills': 'Compétences et pratiques',
  'stats.languages': 'Langues de travail',

  'exp.label': 'Parcours',
  'exp.title': 'Là où j’ai construit.',
  'exp.now': 'Auj.',
  'exp.triparc.role': 'Développeur logiciel senior',
  'exp.triparc.summary':
    'Développement de fonctionnalités sur une plateforme de technologie de voyage à grande échelle et leadership technique pour moderniser une stack web .NET héritée vers Angular et .NET Core. Livraison de fonctionnalités de bout en bout avec Entity Framework et SQL Server.',
  'exp.enlace.role': 'Développeur fullstack',
  'exp.enlace.summary':
    'Développement et maintenance d’une plateforme web de streaming vidéo pour une chaîne de télévision internationale, avec un accent sur les nouvelles fonctionnalités, la performance et la fiabilité, en Angular, .NET Core, Entity Framework et SQL Server.',
  'exp.overactive.role': 'Ingénieur logiciel fullstack',
  'exp.overactive.summary':
    'Développement d’applications pour un client américain avec React et Next.js (rendu côté serveur) et GraphQL, en parallèle de projets Angular, .NET Core et SQL Server.',
  'exp.novatec.role': 'Développeur senior',
  'exp.novatec.summary':
    'Intervention sur tout le cycle de vie logiciel, de la conception au support en passant par les tests, avec des solutions Angular et Python utilisées au quotidien par les consultants et clients de Claro, grand opérateur télécom.',
  'exp.fitideas.role': 'Développeur logiciel',
  'exp.fitideas.summary':
    'Création de fonctionnalités de visualisation de données en temps réel sur carte, avec WebSockets, .NET Core, Angular et Redux pour la gestion d’état.',
  'exp.colvatel.role': 'Ingénieur de développement',
  'exp.colvatel.summary':
    'Développement d’applications web et mobiles pour un opérateur de télécommunications : Ionic et Angular côté front, services C# sur MongoDB et SQL Server côté back.',
  'exp.itehl.role': 'Développeur logiciel',
  'exp.itehl.summary':
    'Développement d’une nouvelle plateforme de formation en ligne à partir de zéro, avec .NET Core, Angular et SQL Server.',

  'proj.label': 'Projets',
  'proj.title': 'Ce que je bricole.',
  'proj.sub':
    'Une sélection de projets personnels. Le code de production vit dans des dépôts privés, mais ceux-ci montrent ma façon de penser.',
  'proj.view': 'Voir sur GitHub',
  'proj.visit': 'Voir le site',
  'proj.featured': 'À la une',
  'proj.wip': 'En développement',
  'proj.langgrade.desc':
    'Plateforme d’entraînement par IA aux examens de langue canadiens (CELPIP, TEF, TCF) : expression orale et écrite évaluées en temps réel selon les grilles officielles, avec suivi des niveaux CLB et vocabulaire à répétition espacée. Née de mon propre chemin vers un français courant.',
  'proj.wms.desc':
    'Système de gestion d’inventaire avec produits, clients et bons de commande, construit sur la stack MERN en TypeScript.',
  'proj.contacts.desc':
    'Application de gestion de contacts explorant le modèle de composants de Blazor et le fullstack .NET.',
  'proj.billsplitter.desc':
    'Petit utilitaire C# pour partager équitablement des dépenses entre amis.',
  'proj.annotations.desc':
    'Attributs de validation personnalisés pour .NET, pour étendre les Data Annotations à des règles de formulaire réelles.',
  'proj.prision.desc':
    'Système d’information pour la gestion d’un établissement pénitentiaire : détenus, dossiers et flux de contrôle.',
  'proj.authsite.desc':
    'Microsite gérant les parcours d’authentification échouée pour un produit de coffre-fort numérique.',

  'skills.label': 'Compétences',
  'skills.title': 'La boîte à outils.',
  'skills.groupFrontend': 'Frontend',
  'skills.groupBackend': 'Backend',
  'skills.groupData': 'Données et cloud',
  'skills.groupPractices': 'Leadership technique et pratiques',

  'edu.lambton': 'Développement logiciel et bases de données',
  'edu.tadeo': 'Ingénierie des systèmes',
  'edu.fedesoft': 'Développement fullstack et applications hybrides',
  'edu.sena': 'Analyse et développement de systèmes d’information',

  'chat.open': 'Demandez à mon IA',
  'chat.title': 'Questions sur Deiby',
  'chat.intro':
    'Je suis un assistant IA qui ne connaît que ce site. Posez-moi vos questions sur l’expérience, les compétences ou les projets de Deiby.',
  'chat.placeholder': 'Posez une question…',
  'chat.send': 'Envoyer',
  'chat.close': 'Fermer le chat',
  'chat.disclaimer': 'Réponses générées par IA. Vous préférez un humain ?',
  'chat.email': 'Écrire à Deiby',
  'chat.offline':
    'Je suis hors ligne pour le moment. Le plus rapide pour joindre Deiby, c’est l’e-mail.',
  'chat.q1': 'Sur quoi Deiby travaille-t-il en ce moment ?',
  'chat.q2': 'Quelle est son expérience avec Angular et .NET ?',
  'chat.q3': 'Est-il ouvert à de nouveaux postes ?',
  'palette.open': 'Ouvrir la palette de commandes',
  'palette.placeholder': 'Tapez une commande ou cherchez…',
  'palette.empty': 'Aucun résultat',
  'palette.goTo': 'Aller à',
  'palette.langEn': 'Passer en anglais',
  'palette.langFr': 'Passer en français',
  'palette.langEs': 'Passer en espagnol',
  'palette.theme': 'Basculer thème clair / sombre',
  'palette.copyEmail': 'Copier l’adresse e-mail',
  'palette.copied': 'Copié !',
  'palette.github': 'Ouvrir GitHub',
  'palette.linkedin': 'Ouvrir LinkedIn',
  'palette.langgrade': 'Visiter LangGrade',
  'palette.calendly': 'Réserver un appel',
  'cv.download': 'Télécharger le CV',
  'cv.profile': 'Profil',
  'cv.experience': 'Expérience',
  'cv.projects': 'Projets choisis',
  'cv.skills': 'Compétences',
  'cv.education': 'Formation',
  'cv.languages': 'Langues',
  'contact.label': 'Contact',
  'contact.title': 'Construisons quelque chose qui dure.',
  'contact.body':
    'Je suis ouvert aux postes d’ingénierie senior, aux produits intéressants et aux bonnes conversations, en anglais, en espagnol ou en français. Le plus rapide reste le courriel.',
  'contact.cta': 'Dire bonjour',
  'contact.ctaCall': 'Réserver un appel',
  'footer.credit': 'Conçu et développé avec Angular',
  'footer.top': 'Haut de page',
};

const es: Record<TranslationKey, string> = {
  'meta.title': 'Deiby Montoya | Ingeniero de software fullstack senior',
  'meta.description':
    'Ingeniero de software fullstack senior en Toronto, Canadá. Angular, .NET e IA aplicada, con casi una década llevando productos de principio a fin.',
  'a11y.skip': 'Saltar al contenido',
  'a11y.mainNav': 'Navegación principal',
  'a11y.menu': 'Menú',
  'a11y.langSwitcher': 'Idioma del sitio',
  'a11y.theme': 'Cambiar tema',

  'nav.about': 'Sobre mí',
  'nav.experience': 'Experiencia',
  'nav.projects': 'Proyectos',
  'nav.skills': 'Habilidades',
  'nav.contact': 'Contacto',

  'hero.status': 'Abierto a nuevas oportunidades',
  'hero.location': 'Toronto, Canadá',
  'hero.role': 'Ingeniero de software fullstack senior',
  'hero.intro':
    'Diseño y entrego productos web de principio a fin, lidero decisiones técnicas y exploro aplicaciones prácticas de la IA para hacer el software más eficiente.',
  'hero.ctaProjects': 'Ver mis proyectos',
  'hero.ctaContact': 'Hablemos',
  'hero.scroll': 'Desliza',

  'about.label': 'Sobre mí',
  'about.title': 'Del primer commit a producción.',
  'about.p1':
    'Soy Deiby, ingeniero fullstack radicado en Toronto. Durante casi una década he construido software para travel tech, televisión, telecomunicaciones y finanzas, liderando decisiones técnicas y proyectos desde los requisitos hasta producción, y permaneciendo cerca del producto después del lanzamiento para mejorarlo.',
  'about.p2':
    'Mi terreno natural es el stack Angular + .NET, con bastante kilometraje en React, Blazor y sistemas en tiempo real. Actualmente exploro activamente cómo aplicar la IA a la industria: mejorar aplicaciones existentes, automatizar tareas repetitivas y convertir procesos complejos en soluciones más eficientes. También aporto liderazgo técnico, alineando decisiones de arquitectura, guiando equipos y llevando las ideas hasta producción.',
  'about.factsLocation': 'Ubicado en',
  'about.factsLanguages': 'Idiomas',
  'about.factsEducation': 'Formación',
  'about.factsNow': 'Ahora',
  'about.now1': 'Construyendo LangGrade, un coach con IA para los exámenes de idiomas de Canadá.',
  'about.now2': 'Aplicando IA a flujos de trabajo reales: menos clics, menos tareas repetitivas.',
  'about.now3': 'Llevando mi francés hacia el nivel C1.',
  'about.langEn': 'Inglés',
  'about.langFr': 'Francés',
  'about.langEs': 'Español',
  'about.levelEn': 'Profesional',
  'about.levelFr': 'Avanzado (B2)',
  'about.levelEs': 'Nativo',

  'stats.years': 'Años de experiencia',
  'stats.companies': 'Empresas e industrias',
  'stats.skills': 'Habilidades y prácticas',
  'stats.languages': 'Idiomas de trabajo',

  'exp.label': 'Experiencia',
  'exp.title': 'Donde he construido.',
  'exp.now': 'Hoy',
  'exp.triparc.role': 'Desarrollador de software senior',
  'exp.triparc.summary':
    'Desarrollo de funcionalidades en una plataforma de tecnología de viajes a gran escala y liderazgo técnico para modernizar un stack web .NET heredado hacia Angular y .NET Core. Entrega de funcionalidad de extremo a extremo con Entity Framework y SQL Server.',
  'exp.enlace.role': 'Desarrollador fullstack',
  'exp.enlace.summary':
    'Construcción y mantenimiento de una plataforma web de streaming de video para una cadena de televisión internacional, con foco en nuevas funcionalidades, rendimiento y confiabilidad, usando Angular, .NET Core, Entity Framework y SQL Server.',
  'exp.overactive.role': 'Ingeniero de software fullstack',
  'exp.overactive.summary':
    'Desarrollo de aplicaciones para un cliente de EE. UU. con React y Next.js (renderizado del lado del servidor) y GraphQL, junto con proyectos en Angular, .NET Core y SQL Server.',
  'exp.novatec.role': 'Desarrollador senior',
  'exp.novatec.summary':
    'Entrega a lo largo de todo el ciclo de vida del software, del diseño al soporte pasando por las pruebas, con soluciones en Angular y Python usadas a diario por consultores y clientes de Claro, gran operador de telecomunicaciones.',
  'exp.fitideas.role': 'Desarrollador de software',
  'exp.fitideas.summary':
    'Creación de funcionalidades de visualización de datos en tiempo real sobre mapas, usando WebSockets, .NET Core, Angular y Redux para el manejo de estado.',
  'exp.colvatel.role': 'Ingeniero de desarrollo',
  'exp.colvatel.summary':
    'Construcción de aplicaciones web y móviles para una empresa de telecomunicaciones: Ionic y Angular en el front, servicios en C# sobre MongoDB y SQL Server en el back.',
  'exp.itehl.role': 'Desarrollador de software',
  'exp.itehl.summary':
    'Desarrollo de una nueva plataforma de educación en línea desde cero, con .NET Core, Angular y SQL Server.',

  'proj.label': 'Proyectos',
  'proj.title': 'Lo que construyo por gusto.',
  'proj.sub':
    'Trabajo personal seleccionado. El código de producción vive en repositorios privados, pero estos muestran cómo pienso.',
  'proj.view': 'Ver en GitHub',
  'proj.visit': 'Ver el sitio',
  'proj.featured': 'Destacado',
  'proj.wip': 'En desarrollo',
  'proj.langgrade.desc':
    'Plataforma de práctica con IA para los exámenes de idiomas de Canadá (CELPIP, TEF, TCF): expresión oral y escrita calificadas en tiempo real con las rúbricas oficiales, con seguimiento de niveles CLB y vocabulario de repetición espaciada. Nacida de mi propio camino hacia la fluidez en francés.',
  'proj.wms.desc':
    'Sistema de gestión de inventario con productos, clientes y órdenes de compra, construido sobre el stack MERN con TypeScript.',
  'proj.contacts.desc':
    'Aplicación de gestión de contactos explorando el modelo de componentes de Blazor y el fullstack .NET.',
  'proj.billsplitter.desc':
    'Pequeña utilidad en C# para dividir gastos compartidos de forma justa entre amigos.',
  'proj.annotations.desc':
    'Atributos de validación personalizados para .NET, extendiendo Data Annotations a reglas de formulario reales.',
  'proj.prision.desc':
    'Sistema de información para la gestión de una cárcel estatal: internos, expedientes y flujos de control.',
  'proj.authsite.desc':
    'Micrositio que gestiona los flujos de autenticación fallida para un producto de caja de seguridad digital.',

  'skills.label': 'Habilidades',
  'skills.title': 'La caja de herramientas.',
  'skills.groupFrontend': 'Frontend',
  'skills.groupBackend': 'Backend',
  'skills.groupData': 'Datos y cloud',
  'skills.groupPractices': 'Liderazgo técnico y prácticas',

  'edu.lambton': 'Desarrollo de Software y Bases de Datos',
  'edu.tadeo': 'Ingeniería de Sistemas',
  'edu.fedesoft': 'Desarrollo Fullstack y Aplicaciones Híbridas',
  'edu.sena': 'Análisis y Desarrollo de Sistemas de Información',

  'chat.open': 'Pregúntale a mi IA',
  'chat.title': 'Pregunta sobre Deiby',
  'chat.intro':
    'Soy un asistente de IA que solo conoce lo que hay en este sitio. Pregúntame por la experiencia, habilidades o proyectos de Deiby.',
  'chat.placeholder': 'Escribe una pregunta…',
  'chat.send': 'Enviar',
  'chat.close': 'Cerrar chat',
  'chat.disclaimer': 'Respuestas generadas por IA. ¿Prefieres a una persona?',
  'chat.email': 'Escribir a Deiby',
  'chat.offline':
    'Ahora mismo estoy sin conexión. La forma más rápida de contactar a Deiby es por email.',
  'chat.q1': '¿En qué está trabajando Deiby ahora?',
  'chat.q2': '¿Qué experiencia tiene con Angular y .NET?',
  'chat.q3': '¿Está abierto a nuevos roles?',
  'palette.open': 'Abrir paleta de comandos',
  'palette.placeholder': 'Escribe un comando o busca…',
  'palette.empty': 'Sin resultados',
  'palette.goTo': 'Ir a',
  'palette.langEn': 'Cambiar a inglés',
  'palette.langFr': 'Cambiar a francés',
  'palette.langEs': 'Cambiar a español',
  'palette.theme': 'Cambiar tema claro / oscuro',
  'palette.copyEmail': 'Copiar email',
  'palette.copied': '¡Copiado!',
  'palette.github': 'Abrir GitHub',
  'palette.linkedin': 'Abrir LinkedIn',
  'palette.langgrade': 'Visitar LangGrade',
  'palette.calendly': 'Agendar una llamada',
  'cv.download': 'Descargar CV',
  'cv.profile': 'Perfil',
  'cv.experience': 'Experiencia',
  'cv.projects': 'Proyectos destacados',
  'cv.skills': 'Habilidades',
  'cv.education': 'Formación',
  'cv.languages': 'Idiomas',
  'contact.label': 'Contacto',
  'contact.title': 'Construyamos algo que perdure.',
  'contact.body':
    'Estoy abierto a roles de ingeniería senior, productos interesantes y buenas conversaciones, en inglés, español o francés. La vía más rápida es el correo.',
  'contact.cta': 'Escríbeme',
  'contact.ctaCall': 'Agenda una llamada',
  'footer.credit': 'Diseñado y construido con Angular',
  'footer.top': 'Volver arriba',
};

export const TRANSLATIONS: Record<Lang, Record<TranslationKey, string>> = { en, fr, es };
