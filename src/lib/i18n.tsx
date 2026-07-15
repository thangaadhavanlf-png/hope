import { createContext, useContext, useState, type ReactNode } from 'react';

type Lang = 'EN' | 'IT';

const dict = {
  EN: {
    menuWorks: 'All Works',
    menuStudio: 'Studio',
    menuContact: 'Contact',
    heroLine1: 'LF_',
    heroLine2: 'Limited_',
    heroLine3: '12_',
    heroSub: 'By Thangam — LF_ & _LIMITED®. Independent studio crafting radical identities & digital experiences — Milano / Amsterdam',
    scroll: 'Scroll',
    selectedWorks: 'Selected Works',
    viewAll: 'View all projects',
    view: 'View',
    studioTitle: 'We design brands that refuse to be ignored.',
    studioBody:
      'LF_ & _LIMITED is an independent brand & digital design practice. We work with ambitious founders and cultural institutions across Europe — building identities, packaging systems, editorial platforms and digital products with an obsessive attention to typography, rhythm and detail.',
    services: 'Capabilities',
    contactTitle: "Let's build something loud.",
    contactCta: 'Start a project',
    email: 'hello@lf-limited.studio',
    footerRights: 'All rights reserved',
    yearsLabel: 'Years',
    awardsLabel: 'Awards',
    projectsLabel: 'Projects',
    artifactsTitle: 'Real Artifacts',
    artifactsSub: 'Ink, paper, and pressure — the physical residue of our process.',
    artifact1: 'Screen-printed posters, studio press run',
    artifact2: 'Letterpress stationery, hand-stamped',
    artifact3: 'Process sketches, working desk',
    flowKicker: 'SIMULATION — GRAVITATIONAL WELL',
    flowTitle: 'Gravity is attention.',
    flowBody: 'Fourteen thousand particles caught in a warped accretion spiral — everything orbits, everything falls toward the light. Strong brands work the same way.',
    colophonTitle: 'About this site',
    colophonBody:
      'This website is a living experiment: a monochrome canvas where every pixel of colour belongs to the work. It blends a hand-built 3D rings spiral, particle physics simulations, GSAP-scrubbed choreography, lerp smooth-scrolling, split-text reveals and liquid SVG turbulence — all rendered in real time in your browser. No templates. Designed and engineered as one continuous piece.',
  },
  IT: {
    menuWorks: 'Tutti i Lavori',
    menuStudio: 'Studio',
    menuContact: 'Contatti',
    heroLine1: 'LF_',
    heroLine2: 'Limited_',
    heroLine3: '12_',
    heroSub: 'By Thangam — LF_ & _LIMITED®. Studio indipendente di identità radicali ed esperienze digitali — Milano / Amsterdam',
    scroll: 'Scorri',
    selectedWorks: 'Lavori Selezionati',
    viewAll: 'Vedi tutti i progetti',
    view: 'Vedi',
    studioTitle: 'Progettiamo brand impossibili da ignorare.',
    studioBody:
      'LF_ & _LIMITED è uno studio indipendente di brand & digital design. Lavoriamo con founder ambiziosi e istituzioni culturali in tutta Europa — costruendo identità, sistemi di packaging, piattaforme editoriali e prodotti digitali con un\u2019attenzione ossessiva a tipografia, ritmo e dettaglio.',
    services: 'Competenze',
    contactTitle: 'Costruiamo qualcosa di forte.',
    contactCta: 'Inizia un progetto',
    email: 'hello@lf-limited.studio',
    footerRights: 'Tutti i diritti riservati',
    yearsLabel: 'Anni',
    awardsLabel: 'Premi',
    projectsLabel: 'Progetti',
    artifactsTitle: 'Artefatti Reali',
    artifactsSub: 'Inchiostro, carta e pressione — il residuo fisico del nostro processo.',
    artifact1: 'Poster serigrafati, tiratura in studio',
    artifact2: 'Cancelleria letterpress, timbrata a mano',
    artifact3: 'Schizzi di processo, tavolo di lavoro',
    flowKicker: 'SIMULAZIONE — POZZO GRAVITAZIONALE',
    flowTitle: 'La gravità è attenzione.',
    flowBody: 'Quattordicimila particelle in una spirale di accrescimento deformata — tutto orbita, tutto cade verso la luce. I brand forti funzionano allo stesso modo.',
    colophonTitle: 'Su questo sito',
    colophonBody:
      'Questo sito è un esperimento vivo: una tela monocromatica dove ogni pixel di colore appartiene al lavoro. Combina una spirale 3D costruita a mano, simulazioni di particelle, coreografie GSAP, smooth-scrolling con lerp, reveal di testo diviso e turbolenze SVG liquide — tutto renderizzato in tempo reale nel browser. Nessun template. Progettato e sviluppato come un pezzo unico.',
  },
};

type Dict = Record<keyof typeof dict.EN, string>;

const LangContext = createContext<{ lang: Lang; t: Dict; toggle: () => void }>({
  lang: 'EN',
  t: dict.EN,
  toggle: () => {},
});

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>('EN');
  const toggle = () => setLang((l) => (l === 'EN' ? 'IT' : 'EN'));
  return (
    <LangContext.Provider value={{ lang, t: dict[lang], toggle }}>
      {children}
    </LangContext.Provider>
  );
}

export const useLang = () => useContext(LangContext);
