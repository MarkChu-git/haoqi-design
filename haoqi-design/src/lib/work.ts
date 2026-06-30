// Selected-work catalog (order matches production DOM). Image basenames live under /work/.
export type WorkItem = {
  name: string;
  href: string;
  external?: boolean;
  year: string;
  imageUrl: string;
  hoverImageUrl?: string;
  gridClass: string;
  codingProject?: boolean;
  /** trailing label shown on desktop for external links, e.g. "tools" / "event" */
  extLabel?: string;
};

export const WORK: WorkItem[] = [
  {
    name: "Reunimos™",
    href: "/reunimos",
    year: "2024-2026",
    imageUrl: "/work/reunimos01.png",
    hoverImageUrl: "/work/reunimos02.png",
    gridClass: "col-span-12 lg:col-span-8 lg:col-start-5",
    codingProject: true,
  },
  {
    name: "Inspire Mono",
    href: "/inspire_mono",
    year: "2025",
    imageUrl: "/work/inspire_mono_01.png",
    hoverImageUrl: "/work/inspire_mono_02.png",
    gridClass: "col-span-12 lg:col-start-1 lg:col-span-6 xl:col-span-5",
    codingProject: true,
  },
  {
    name: "Wasm design utils",
    href: "/wasm_design_utils",
    year: "2025",
    // base is the red "npm i @wenhaoqi/wasm_design_utils" card (was swapped with the hover)
    imageUrl: "/work/wasm02.png",
    hoverImageUrl: "/work/wasm01.png",
    gridClass: "col-span-12 lg:col-span-6 xl:col-span-5 lg:col-start-7 xl:col-start-7",
    codingProject: true,
  },
  {
    name: "VectorSymbols",
    href: "https://www.figma.com/community/plugin/1255914175202017737/vectorsymbols",
    external: true,
    year: "2023",
    imageUrl: "/work/vs01.png",
    hoverImageUrl: "/work/vs02.png",
    gridClass: "col-span-6 lg:col-start-5 lg:col-span-4 xl:col-start-6 xl:col-span-3",
    codingProject: true,
    extLabel: "tools",
  },
  {
    name: "DarkSide",
    href: "https://www.figma.com/community/plugin/986289377230504703/darkside",
    external: true,
    year: "2021",
    imageUrl: "/work/ds01.png",
    hoverImageUrl: "/work/ds02.png",
    gridClass: "col-span-6 lg:col-start-9 lg:col-span-4 xl:col-start-10 xl:col-span-3",
    codingProject: true,
    extLabel: "tools",
  },
  {
    name: "aDrive 阿里云盘",
    href: "/adrive",
    year: "2020-2022",
    imageUrl: "/work/ali01.png",
    hoverImageUrl: "/work/ali02.png",
    gridClass: "col-span-12 lg:col-start-1 lg:col-span-4 xl:col-start-1 xl:col-span-3",
  },
  {
    name: "Shore Icon",
    href: "/shore_icon",
    year: "2022",
    imageUrl: "/work/si.png",
    hoverImageUrl: "/work/si02.png",
    gridClass: "col-span-6 lg:col-start-5 lg:col-span-4 xl:col-start-5 xl:col-span-3",
  },
  {
    name: "Teambition",
    href: "/teambition",
    year: "2018-2020",
    // tt01/tt02 were stray (a Reunimos gradient + a TikTok glyph); c4 is the blue Teambition "T"
    imageUrl: "/work/c4.png",
    hoverImageUrl: "/work/c4.png",
    gridClass: "col-span-6 lg:col-start-9 lg:col-span-4 xl:col-start-9 xl:col-span-3",
  },
  {
    name: "FoF: See Hear Touch",
    href: "https://friends.figma.com/events/details/figma-shanghai-presents-see-hear-touch/",
    external: true,
    year: "2022",
    // was swapped with Design System (this card is the salmon "SEE/HEAR/TOUCH" art)
    imageUrl: "/work/s01.png",
    hoverImageUrl: "/work/s02.png",
    gridClass: "col-span-6 lg:col-start-5 lg:col-span-4 xl:col-start-6 xl:col-span-3",
    extLabel: "event",
  },
  {
    name: "FoF: Design System",
    href: "https://friends.figma.com/events/details/figma-shanghai-presents-design-system/",
    external: true,
    year: "2021",
    imageUrl: "/work/sd01.png",
    hoverImageUrl: "/work/sd02.png",
    gridClass: "col-span-6 lg:col-start-9 lg:col-span-4 xl:col-start-10 xl:col-span-3",
    extLabel: "event",
  },
];
