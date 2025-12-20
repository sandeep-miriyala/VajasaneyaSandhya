// src/data/formScenarios.ts
export type Step =
  | { type: "goto"; path: string }
  | { type: "click"; testId: string }
  | { type: "fill"; testId: string; value: string }
  | { type: "expectVisible"; testId: string };

export type Scenario = {
  id: string;
  label: string;
  steps: Step[];
};

export const scenarios: Scenario[] = [
  {
    id: "home-nav-desktop-main-your",
    label: "డెస్క్‌టాప్ – MAIN + YOUR",
    steps: [
      // Go home and check hero
      { type: "goto", path: "/" },
      { type: "click", testId: "nav-logo-link" },
      { type: "click", testId: "nav-main-aarambham" },
      { type: "expectVisible", testId: "home-aarambham-hero" },

      // YOUR → ప్రవర
      { type: "goto", path: "/" },
      { type: "click", testId: "nav-your-menu-button" },
      { type: "click", testId: "nav-your-pravarform" },
      { type: "expectVisible", testId: "pravar-name-input" },

      // YOUR → పంచాంగము
      { type: "goto", path: "/" },
      { type: "click", testId: "nav-your-menu-button" },
      { type: "click", testId: "nav-your-panchangamu" },
      { type: "expectVisible", testId: "panchangamu-date-picker" },

      // YOUR → అనుష్ఠానం
      { type: "goto", path: "/" },
      { type: "click", testId: "nav-your-menu-button" },
      { type: "click", testId: "nav-your-practicetracker" },
      { type: "expectVisible", testId: "practice-tracker-table" },

      // YOUR → క్షేత్రాలు
      { type: "goto", path: "/" },
      { type: "click", testId: "nav-your-menu-button" },
      { type: "click", testId: "nav-your-kshetrasankalpa" },
      { type: "expectVisible", testId: "kshetra-sankalpa-form" },

      // YOUR → Self test
      { type: "goto", path: "/" },
      { type: "click", testId: "nav-your-menu-button" },
      { type: "click", testId: "nav-your-selftest" },
      { type: "expectVisible", testId: "selftest-run-all-button" },
    ],
  },

  {
    id: "home-nav-desktop-rituals",
    label: "డెస్క్‌టాప్ – సంధ్యావందనం మెను",
    steps: [
      { type: "goto", path: "/" },
      { type: "click", testId: "nav-rituals-menu-button" },
      { type: "expectVisible", testId: "nav-rituals-menu" },

      // Pick one ritual item (sandhyavandanam key) from dropdown
      { type: "click", testId: "nav-ritual-sandhyavandanam" },
      { type: "expectVisible", testId: "ritual-sandhyavandanam-page" }, // add in that page
    ],
  },

  {
    id: "home-nav-desktop-theme-toggle",
    label: "డెస్క్‌టాప్ – థీమ్ టాగిల్",
    steps: [
      { type: "goto", path: "/" },
      { type: "click", testId: "nav-theme-toggle" },
      { type: "click", testId: "nav-theme-toggle" }, // toggle back
      { type: "expectVisible", testId: "home-aarambham-hero" },
    ],
  },

  {
    id: "home-nav-mobile-main-your",
    label: "మొబైల్ – MAIN + YOUR",
    steps: [
      { type: "goto", path: "/" },

      // open mobile menu
      { type: "click", testId: "nav-mobile-toggle" },
      { type: "expectVisible", testId: "nav-mobile-menu" },

      // MAIN → ఆరంభం
      { type: "click", testId: "nav-mobile-main-aarambham" },
      { type: "expectVisible", testId: "home-aarambham-hero" },

      // open YOUR list
      { type: "click", testId: "nav-mobile-toggle" },
      { type: "click", testId: "nav-mobile-your-switch" },
      { type: "click", testId: "nav-mobile-your-pravarform" },
      { type: "expectVisible", testId: "pravar-name-input" },
    ],
  },

  {
    id: "home-nav-mobile-rituals",
    label: "మొబైల్ – సంధ్యావందనం మెను",
    steps: [
      { type: "goto", path: "/" },
      { type: "click", testId: "nav-mobile-toggle" },
      { type: "click", testId: "nav-mobile-rituals-switch" },
      { type: "click", testId: "nav-mobile-ritual-sandhyavandanam" },
      { type: "expectVisible", testId: "ritual-sandhyavandanam-page" },
    ],
  },
];
