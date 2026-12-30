export type ProjectCategory = 'Todos' | 'UX/UI' | 'Vide Coding' | 'Producción Multimedia';

export interface CarouselSlide {
  src?: string;
  alt: string;
  label?: string;
}

export interface ProjectItem {
  id: string;
  index: string;
  title: string;
  categoryLabel: string;
  filterCategories: Exclude<ProjectCategory, 'Todos'>[];
  client: string;
  locationOrType: string;
  summary: string;
  contribution: string;
  results?: string[];
  deliverables: string[];
  tools: string[];
  image?: string;
  imageAlt: string;
  is3D?: boolean;
  videoUrl?: string;
  liveUrl?: string;
  pendingMedia?: 'video' | 'web' | 'media';
  mediaFormat?: 'horizontal' | 'vertical' | 'square' | 'portrait';
  formatLabel?: string;
  scrollableDesignUrl?: string;
  carouselImages?: CarouselSlide[];
}

export interface ServiceItem {
  number: string;
  title: string;
  description: string;
  iconKey: 'ux' | 'code' | 'media' | 'ai';
  tools: string;
}

export interface MetricItem {
  value: string;
  label: string;
  context: string;
}

export interface ProcessStep {
  number: string;
  title: string;
  description: string;
  output: string;
}

export interface ExperienceItem {
  role: string;
  company: string;
  location: string;
  period: string;
  summary: string;
  highlights: string[];
}

export interface EducationItem {
  degree: string;
  institution: string;
  yearOrStatus: string;
  description: string;
}

export interface LanguageItem {
  language: string;
  level: string;
  detail: string;
}

export const PROFILE = {
  name: 'Marlon Pimienta España',
  firstLines: ['MARLON', 'PIMIENTA'],
  role: 'Ingeniero Multimedia',
  specialty: 'UX/UI · Vide Coding · Producción Multimedia',
  location: 'Bogotá, Colombia',
  availability:
    'Disponible de inmediato para trabajo remoto en cualquier país o presencial en Bogotá con horario flexible.',
  email: 'marlonpimienta8a@gmail.com',
  phonePrimary: '+57 311 457 4927',
  linkedinUrl: 'https://www.linkedin.com/in/marlon-p-a05aa7282',
  linkedinLabel: 'www.linkedin.com/in/marlon-p-a05aa7282',
  githubUrl: 'https://github.com/MarlonPimienta02',
  githubLabel: 'github.com/MarlonPimienta02',
  heroPortrait: '/assets/aistudio/Gemini_Generated_Image_b090ae44a694331e__1__90e2beb9.webp',
  aboutLead:
    'Ingeniero Multimedia con más de 3 años de experiencia en la intersección del diseño, el código y la producción audiovisual.',
  aboutBody:
    'Me especializo en crear interfaces digitales que no solo se ven bien, sino que convierten: UX/UI, desarrollo web con enfoque en vide coding y producción multimedia para plataformas educativas y marcas.',
};

export const FILTER_CATEGORIES: ProjectCategory[] = [
  'Todos',
  'UX/UI',
  'Vide Coding',
  'Producción Multimedia',
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'efiempresa',
    index: '01',
    title: 'Landing pages empresariales',
    categoryLabel: 'Vide Coding / Desarrollo Web',
    filterCategories: ['Vide Coding', 'UX/UI'],
    client: 'Efiempresa',
    locationOrType: 'Remoto',
    summary:
      'Sitios web empresariales en WordPress y Elementor con landing pages responsivas. Optimización de Core Web Vitals y tasa de conversión.',
    contribution: 'Diseño UX/UI, desarrollo front-end, optimización de rendimiento.',
    results: ['+37% de tasa de conversión', '+42% en Core Web Vitals'],
    deliverables: ['Landing pages responsivas', 'Arquitectura de conversión', 'Optimización WPO'],
    tools: ['WordPress', 'Elementor', 'HTML/CSS', 'UX/UI', 'Core Web Vitals'],
    image: '/src/assets/images/project_efiempresa_1797897205051.webp',
    imageAlt: 'Mockup de landing pages empresariales para Efiempresa en monitor y portátil',
  },
  {
    id: 'abblo',
    index: '02',
    title: 'Plataforma educativa Abblo',
    categoryLabel: 'Equipo Audiovisual · Producción Multimedia',
    filterCategories: ['Producción Multimedia'],
    client: 'Corporación Universitaria Americana',
    locationOrType: 'Barranquilla',
    summary:
      'Parte del equipo audiovisual de Abblo, la plataforma de aprendizaje de inglés de la Corporación Universitaria Americana (+50 profesionales: 9 diseñadores gráficos, 19 UX/UI y desarrolladores, y 4 docentes expertos en inglés).',
    contribution:
      'Equipo audiovisual: producción, edición y postproducción de audio y video educativo para cursos gamificados basados en el Marco Común Europeo de Referencia (MCER).',
    results: [
      '+1654 minutos de audio producidos',
      '+345 minutos de video producidos',
      '+700 actividades gamificadas',
      '+1000 páginas creadas (estándar MCER)',
    ],
    deliverables: ['+1654 min de audio', '+345 min de video', 'Contenido audiovisual LMS (MCER)'],
    tools: ['Premiere Pro', 'After Effects', 'Audition', 'Illustrator', 'LMS'],
    image: '/src/assets/images/project_abblo_1797897206495.webp',
    imageAlt: 'Estación de producción multimedia con plataforma educativa LMS Abblo y línea de tiempo de video',
    mediaFormat: 'horizontal',
    formatLabel: '16:9 · Video LMS',
  },
  {
    id: 'wokant',
    index: '03',
    title: 'Interfaces de aprendizaje UX/UI',
    categoryLabel: 'UX/UI',
    filterCategories: ['UX/UI'],
    client: 'Wokant S.A.S',
    locationOrType: 'Barranquilla',
    summary:
      'Interfaces web responsive y accesibles para 4 productos digitales con prototipos de alta fidelidad y pruebas de usabilidad.',
    contribution: 'UX/UI Design, prototipado hi-fi, pruebas de usabilidad, handoff técnico.',
    results: ['+46% de satisfacción de usuario (SUS)', '96% fidelidad visual en handoffs'],
    deliverables: ['4 productos digitales', 'Prototipos hi-fi', 'Sistema de componentes'],
    tools: ['Figma', 'Design Systems', 'Pruebas SUS', 'Scrum', 'Accesibilidad'],
    image: '/src/assets/images/project_wokant_1797897206375.webp',
    imageAlt: 'Espacio de trabajo UX/UI mostrando wireframes responsivos y notas de diseño',
  },
  {
    id: 'threejs-3d',
    index: '04',
    title: 'Animaciones 3D interactivas',
    categoryLabel: 'Vide Coding',
    filterCategories: ['Vide Coding'],
    client: 'Proyecto personal',
    locationOrType: 'Experimental WebGL',
    summary: 'Experiencias inmersivas en 3D para la web con Three.js.',
    contribution: 'Desarrollo creativo, animación 3D, integración web.',
    results: ['Render en tiempo real 60 FPS', 'Interacción directa con cursor y órbita'],
    deliverables: ['Escena WebGL interactiva', 'Shading e iluminación dinámica', 'Integración React'],
    tools: ['Three.js', 'WebGL', 'React', 'TypeScript', 'Creative Coding'],
    imageAlt: 'Escena 3D interactiva desarrollada con Three.js en tiempo real',
    is3D: true,
  },
  {
    id: 'campanas',
    index: '05',
    title: 'Campañas institucionales y redes',
    categoryLabel: 'Producción Multimedia',
    filterCategories: ['Producción Multimedia'],
    client: 'Freelance / Diversos',
    locationOrType: 'Multiplataforma',
    summary:
      'Piezas visuales multimedia para campañas de marketing digital, redes sociales, email y display.',
    contribution: 'Diseño gráfico, producción de video, animación, contenido para redes.',
    results: ['+65% alcance orgánico', '+52% engagement'],
    deliverables: ['Piezas para redes sociales', 'Videos cortos', 'Email y display'],
    tools: ['Premiere Pro', 'After Effects', 'Photoshop', 'IA Generativa'],
    image: '/src/assets/images/project_campaigns_1797897206831.webp',
    imageAlt: 'Producción audiovisual y corrección de color para campañas digitales y redes sociales',
    mediaFormat: 'vertical',
    formatLabel: '9:16 · Reels & Redes',
  },
  {
    id: 'freelance-web',
    index: '06',
    title: 'Sitios web freelance',
    categoryLabel: 'Vide Coding / Desarrollo Web',
    filterCategories: ['Vide Coding', 'UX/UI'],
    client: '15+ clientes independientes',
    locationOrType: 'Remoto',
    summary:
      'Sitios web completos con formularios, herramientas de contacto y optimización de rendimiento.',
    contribution: 'Desarrollo web, diseño UX/UI, optimización de carga.',
    results: ['+34% de generación de leads', '-3.2 segundos de carga promedio'],
    deliverables: ['15+ sitios publicados', 'Formularios y captación', 'Optimización de velocidad'],
    tools: ['React', 'Vue.js', 'WordPress', 'Elementor', 'Tailwind CSS'],
    image: '/src/assets/images/project_freelance_1797897207758.webp',
    imageAlt: 'Portátil y móvil mostrando sitios web de alto rendimiento para clientes freelance',
  },
  {
    id: 'audiovisual-03',
    index: '07',
    title: 'Avatar IA — HeyGen Avatar IV',
    categoryLabel: 'IA Generativa · Video',
    filterCategories: ['Producción Multimedia'],
    client: 'Producción con IA',
    locationOrType: 'Video 16:9 · Full HD',
    summary:
      'Video creado con Photo to Video y Avatar IV de HeyGen, transformando una fotografía estática en un presentador virtual con sincronización labial.',
    contribution: 'Dirección creativa, generación de avatar IA y producción audiovisual.',
    deliverables: ['Video Full HD 1920×1080 (16 s)', 'Avatar generado con IA', 'Sincronización labial'],
    tools: ['HeyGen Avatar IV', 'IA Generativa', 'Video Full HD'],
    videoUrl: '/assets/aistudio/Avatar_IV_Video__2__c2779656.mp4',
    image: '/assets/aistudio/avatar_iv_poster.webp',
    imageAlt: 'Presentador virtual generado con IA en Avatar IV de HeyGen con micrófono y fondo iluminado',
    mediaFormat: 'horizontal',
    formatLabel: '16:9 · Avatar IA',
  },
  {
    id: 'ux-video-02',
    index: '08',
    title: 'Tienda de tecnología — Web UI',
    categoryLabel: 'Diseño UX/UI · E-commerce',
    filterCategories: ['UX/UI'],
    client: 'Diseño conceptual UI',
    locationOrType: 'Landing & tienda web',
    summary:
      'Diseño web de alta fidelidad para tienda de hardware y tecnología: hero interactivo con puntos de producto, catálogo filtrable por categorías, sección editorial de blog y reseñas de clientes.',
    contribution: 'Diseño de interfaz UI, arquitectura visual y maqueta completa de escritorio.',
    deliverables: ['Diseño completo de landing', 'Catálogo y tarjetas de producto', 'Secciones de blog y testimonios'],
    tools: ['Figma', 'Diseño UI', 'E-commerce'],
    image: '/assets/aistudio/webdesign_ux_cover.webp',
    scrollableDesignUrl: '/assets/aistudio/Webdesign_108a5404.webp',
    imageAlt: 'Diseño web completo de tienda de tecnología con hero oscuro, productos destacados, blog y testimonios',
    mediaFormat: 'horizontal',
    formatLabel: 'UI Web · Deslizable',
  },
  {
    id: 'ux-video-03',
    index: '09',
    title: 'Rafa Gálvez — Landing UX/UI',
    categoryLabel: 'Diseño UX/UI · Landing Page',
    filterCategories: ['UX/UI'],
    client: 'Rafa Gálvez',
    locationOrType: 'Valoración empresarial',
    summary:
      'Diseño completo de landing page para servicios de valoración y crecimiento empresarial: hero editorial de alto contraste, bloques bento de métricas, sección de autoridad personal y formulario de suscripción.',
    contribution: 'Diseño de interfaz UI, dirección visual y maqueta completa de escritorio.',
    deliverables: ['Landing page completa de escritorio', 'Arquitectura visual y bloques bento', 'Secciones de métricas y contacto'],
    tools: ['Figma', 'Diseño UI', 'Landing Page'],
    image: '/assets/aistudio/rafagalvez_ux_cover.webp',
    scrollableDesignUrl: '/assets/aistudio/rafagalvez_6d670ee9.webp',
    imageAlt: 'Diseño completo de landing page para Rafa Gálvez — Conoce el valor real de tu empresa',
    mediaFormat: 'horizontal',
    formatLabel: 'UI Web · Deslizable',
  },
  {
    id: 'diseno-03',
    index: '10',
    title: 'La semana que sí te cabe',
    categoryLabel: 'Diseño Gráfico · Carrusel',
    filterCategories: ['Producción Multimedia'],
    client: 'Diseño para redes',
    locationOrType: 'Carrusel · 6 láminas (3:4)',
    summary:
      'Carrusel editorial de 6 láminas sobre planificación realista para creativos y freelancers: portada de impacto, contraste caos vs. pregunta, regla 70/30, tres prioridades semanales, bloques por energía y cierre reflexivo.',
    contribution: 'Dirección de arte, diseño editorial y composición visual para redes sociales.',
    deliverables: ['Carrusel de 6 láminas (864×1152)', 'Portada editorial y jerarquía visual', 'Versión lista para redes'],
    tools: ['Illustrator', 'Photoshop', 'Figma', 'IA Generativa'],
    image: '/assets/aistudio/Gemini_Generated_Image_c74e2860ce8cf8f2_99a0f268.webp',
    imageAlt: 'Portada del carrusel editorial La semana que sí te cabe — planificación real sin culpa',
    mediaFormat: 'portrait',
    formatLabel: 'Carrusel · 6 imágenes',
    carouselImages: [
      {
        src: '/assets/aistudio/Gemini_Generated_Image_c74e2860ce8cf8f2_99a0f268.webp',
        alt: 'Lámina 1 de 6 — Portada: La semana que sí te cabe, planificación realista',
        label: '1/6 · Portada',
      },
      {
        src: '/assets/aistudio/Gemini_Generated_Image_523023010a7537d8_26b16345.webp',
        alt: 'Lámina 2 de 6 — El problema no es tu disciplina',
        label: '2/6 · Diagnóstico',
      },
      {
        src: '/assets/aistudio/Gemini_Generated_Image_523023010a7537d8__1__f1b9280a.webp',
        alt: 'Lámina 3 de 6 — Planifica solo el 70% de tu día',
        label: '3/6 · Regla 70/30',
      },
      {
        src: '/assets/aistudio/Gemini_Generated_Image_523023010a7537d8__2__eaf64c44.webp',
        alt: 'Lámina 4 de 6 — Cada semana elige solo 3 prioridades',
        label: '4/6 · Solo 3',
      },
      {
        src: '/assets/aistudio/Gemini_Generated_Image_e94fbe33c22b1e0e_21bd8377.webp',
        alt: 'Lámina 5 de 6 — Diseña por energía, no por horas',
        label: '5/6 · Energía',
      },
      {
        src: '/assets/aistudio/Gemini_Generated_Image_e94fbe33c22b1e0e__1__c34d6db9.webp',
        alt: 'Lámina 6 de 6 — Cierre: El viernes, 10 minutos',
        label: '6/6 · Cierre',
      },
    ],
  },
  {
    id: 'diseno-04',
    index: '11',
    title: 'Enfoque en el caos',
    categoryLabel: 'Diseño Gráfico · Carrusel',
    filterCategories: ['Producción Multimedia'],
    client: 'Diseño para redes',
    locationOrType: 'Carrusel · 5 láminas (3:4)',
    summary:
      'Carrusel editorial de 5 láminas sobre concentración profunda en entornos ruidosos: portada, costo cognitivo, blindaje acústico, arquitectura del entorno y protocolo de ejecución de bloques 50/10.',
    contribution: 'Dirección de arte, diseño editorial y composición visual para redes sociales.',
    deliverables: ['Carrusel de 5 láminas (864×1152)', 'Sistema visual blanco/negro/azul cobalto', 'Versión lista para redes'],
    tools: ['Illustrator', 'Photoshop', 'Figma', 'IA Generativa'],
    image: '/assets/aistudio/Gemini_Generated_Image_266c54b2.webp',
    imageAlt: 'Portada del carrusel Enfoque en el caos — cómo recuperar la concentración en oficinas compartidas o cafeterías ruidosas',
    mediaFormat: 'portrait',
    formatLabel: 'Carrusel · 5 imágenes',
    carouselImages: [
      {
        src: '/assets/aistudio/Gemini_Generated_Image_266c54b2.webp',
        alt: 'Lámina 1 de 5 — Portada: Enfoque en el caos',
        label: '01/05 · Portada',
      },
      {
        src: '/assets/aistudio/Gemini_Generated_Image__1__a0137311.webp',
        alt: 'Lámina 2 de 5 — El costo cognitivo',
        label: '02/05 · Costo cognitivo',
      },
      {
        src: '/assets/aistudio/Gemini_Generated_Image__2__8a43ef17.webp',
        alt: 'Lámina 3 de 5 — Blindaje acústico',
        label: '03/05 · Blindaje acústico',
      },
      {
        src: '/assets/aistudio/Gemini_Generated_Image__3__9884788e.webp',
        alt: 'Lámina 4 de 5 — Arquitectura del entorno',
        label: '04/05 · Entorno',
      },
      {
        src: '/assets/aistudio/Gemini_Generated_Image__4__220b7490.webp',
        alt: 'Lámina 5 de 5 — Protocolo de ejecución 50/10',
        label: '05/05 · Protocolo',
      },
    ],
  },
  {
    id: 'diseno-05',
    index: '12',
    title: 'Al carajo el paseo — Husky',
    categoryLabel: 'Diseño Gráfico · Post',
    filterCategories: ['Producción Multimedia'],
    client: 'Diseño para redes',
    locationOrType: 'Post editorial (3:4)',
    summary:
      'Pieza gráfica de alto contraste para redes sociales con composición editorial en negro, amarillo, rojo y grilla tipográfica protagonizada por un husky.',
    contribution: 'Dirección de arte, composición tipográfica y diseño gráfico.',
    deliverables: ['Post vertical 864×1152', 'Composición editorial para redes'],
    tools: ['Photoshop', 'Illustrator', 'Figma'],
    image: '/assets/aistudio/image_da66ca3d.webp',
    imageAlt: 'Post gráfico editorial Al carajo el paseo — Rasgo de raza: Husky, con fondo negro, círculo rojo y grilla tipográfica',
    mediaFormat: 'portrait',
    formatLabel: '3:4 · Post',
  },
  {
    id: 'kroma-dtf',
    index: '13',
    title: 'Kroma DTF',
    categoryLabel: 'Vide Coding / Landing Page',
    filterCategories: ['Vide Coding', 'UX/UI'],
    client: 'Kroma DTF',
    locationOrType: 'Bogotá, Colombia',
    summary:
      'Landing page para Kroma DTF — estampados DTF por encargo en Bogotá, Colombia.',
    contribution: 'Diseño UX/UI, desarrollo front-end y publicación web.',
    deliverables: ['Landing page responsiva', 'Despliegue en Vercel', 'Vista previa en vivo'],
    tools: ['Landing Page', 'UX/UI', 'Vide Coding', 'Vercel'],
    liveUrl: 'https://kroma-dtf-web.vercel.app/',
    imageAlt: 'Landing page en vivo de Kroma DTF — Estampados DTF por encargo en Bogotá, Colombia',
    mediaFormat: 'horizontal',
    formatLabel: 'Web · Landing en vivo',
  },
  {
    id: 'selloclub',
    index: '14',
    title: 'SelloClub',
    categoryLabel: 'Vide Coding / Landing Page',
    filterCategories: ['Vide Coding', 'UX/UI'],
    client: 'SelloClub',
    locationOrType: 'Landing de producto',
    summary:
      'Landing page para SelloClub — tarjetas de sellos digitales para negocios.',
    contribution: 'Diseño UX/UI, desarrollo front-end y publicación web.',
    deliverables: ['Landing page responsiva', 'Despliegue en Vercel', 'Vista previa en vivo'],
    tools: ['Landing Page', 'UX/UI', 'Vide Coding', 'Vercel'],
    liveUrl: 'https://landing-sellos.vercel.app/',
    imageAlt: 'Landing page en vivo de SelloClub — Tarjetas de sellos digitales para tu negocio',
    mediaFormat: 'horizontal',
    formatLabel: 'Web · Landing en vivo',
  },
];

export const SERVICES: ServiceItem[] = [
  {
    number: '01',
    title: 'UX/UI Design',
    description:
      'Interfaces web responsivas y accesibles, prototipado de alta fidelidad en Figma, sistemas de diseño y pruebas de usabilidad con usuarios reales.',
    iconKey: 'ux',
    tools: 'Figma · Wireframes · Design Systems · Testing SUS',
  },
  {
    number: '02',
    title: 'Vide Coding & Desarrollo Web',
    description:
      'WordPress, Elementor, HTML/CSS, React y Vue.js. Sitios empresariales, landing pages de alta conversión y experiencias web con animaciones y código creativo.',
    iconKey: 'code',
    tools: 'React · Vue.js · Three.js · WordPress · Elementor',
  },
  {
    number: '03',
    title: 'Producción Multimedia',
    description:
      'Gráficas, animaciones y videos para plataformas digitales y LMS. Contenido educativo interactivo y piezas para redes sociales.',
    iconKey: 'media',
    tools: 'After Effects · Premiere Pro · Illustrator · LMS',
  },
  {
    number: '04',
    title: 'IA Generativa para Contenido',
    description:
      'Integración de herramientas de IA (Midjourney, DALL·E, Firefly, ChatGPT y Claude Code) en flujos creativos y de producción de contenido digital.',
    iconKey: 'ai',
    tools: 'Midjourney · DALL·E · Firefly · ChatGPT · Claude Code',
  },
];

export const BRANDS = [
  'Efiempresa',
  'Corporación Universitaria Americana · Abblo',
  'Wokant S.A.S',
  'Freelance (15+ clientes)',
];

export const METRICS: MetricItem[] = [
  {
    value: '+37%',
    label: 'Tasa de conversión en sitios empresariales',
    context: 'Efiempresa · Landing pages optimizadas',
  },
  {
    value: '+42%',
    label: 'Mejora en Core Web Vitals',
    context: 'Rendimiento front-end y velocidad de carga',
  },
  {
    value: '+1654',
    label: 'Minutos de audio producidos',
    context: 'Corporación Universitaria Americana · Equipo audiovisual Abblo',
  },
  {
    value: '+345',
    label: 'Minutos de video producidos',
    context: 'Abblo · +700 actividades gamificadas y +1000 págs. MCER',
  },
  {
    value: '+46%',
    label: 'Satisfacción de usuario (SUS)',
    context: 'Wokant S.A.S · 4 productos digitales',
  },
  {
    value: '+65%',
    label: 'Alcance orgánico en redes',
    context: 'Campañas multimedia y video vertical',
  },
];

export const PROCESS_STEPS: ProcessStep[] = [
  {
    number: '01',
    title: 'Análisis',
    description:
      'Investigamos tu marca, público y competencia. Buscamos referencias para una propuesta a medida.',
    output: 'Brief estratégico y referencias visuales',
  },
  {
    number: '02',
    title: 'Presupuesto',
    description: 'Definimos alcance, tiempos y costos claros antes de empezar.',
    output: 'Plan de trabajo y cronograma cerrado',
  },
  {
    number: '03',
    title: 'Propuesta',
    description:
      'Diseño de la solución: wireframes, prototipos o storyboard según el servicio.',
    output: 'Prototipo navegable o storyboard aprobado',
  },
  {
    number: '04',
    title: 'Creación',
    description:
      'Desarrollo, producción multimedia o implementación con iteraciones junto a ti.',
    output: 'Versiones revisables y entregas incrementales',
  },
  {
    number: '05',
    title: 'Entrega',
    description: 'Revisión final, ajustes y entrega de los archivos o sitio publicado.',
    output: 'Archivos editables, handoff o despliegue final',
  },
];

export const EXPERIENCE: ExperienceItem[] = [
  {
    role: 'Especialista en Automatización & Developer',
    company: 'Efiempresa',
    location: 'Remoto',
    period: 'Sept 2025 – Mar 2026',
    summary:
      'Sitios web en WordPress y Elementor, landing pages responsivas, IA generativa en flujos creativos, optimización de plataformas digitales.',
    highlights: ['+37% tasa de conversión', '+42% en Core Web Vitals', 'Flujos creativos con IA'],
  },
  {
    role: 'Productor Multimedia · Equipo Audiovisual',
    company: 'Corporación Universitaria Americana',
    location: 'Barranquilla',
    period: 'Dic 2023 – Abr 2026',
    summary:
      'Integrante del equipo audiovisual de Abblo (+50 profesionales: 9 diseñadores gráficos, 19 UX/UI y desarrolladores, 4 docentes de inglés), la plataforma LMS de inglés de la universidad.',
    highlights: [
      '+1654 min de audio',
      '+345 min de video',
      '+700 actividades · +1000 págs. MCER',
    ],
  },
  {
    role: 'UX/UI Designer',
    company: 'Wokant S.A.S',
    location: 'Barranquilla',
    period: 'Feb 2023 – Jun 2023',
    summary:
      'Interfaces web responsive y accesibles, prototipos hi-fi, pruebas de usabilidad, Scrum.',
    highlights: ['4 productos digitales', '+46% satisfacción SUS', '96% fidelidad en handoff'],
  },
  {
    role: 'Diseñador Gráfico & Web',
    company: 'Freelance',
    location: 'Remoto',
    period: '2023 – Presente',
    summary:
      'Sitios web para 15+ clientes, piezas para marketing digital, optimización de Core Web Vitals, gestión de proyectos ágiles.',
    highlights: ['15+ clientes independientes', '+34% generación de leads', '-3.2s carga promedio'],
  },
];

export const EDUCATION: EducationItem[] = [
  {
    degree: 'Ingeniería Multimedia',
    institution: 'Universidad Simón Bolívar',
    yearOrStatus: '2023',
    description: 'Diseño gráfico, producción audiovisual y medios digitales.',
  },
  {
    degree: 'Técnico en Sistemas',
    institution: 'SENA',
    yearOrStatus: 'Certificado',
    description:
      'Mantenimiento de equipos, redes, seguridad informática, bases de datos y desarrollo de software.',
  },
];

export const LANGUAGES: LanguageItem[] = [
  {
    language: 'Español',
    level: 'Nativo',
    detail: 'Comunicación oral y escrita fluida en entornos creativos y técnicos.',
  },
  {
    language: 'Inglés',
    level: 'Técnico (B1–B2)',
    detail: 'Lectura y comprensión de documentación técnica.',
  },
];
