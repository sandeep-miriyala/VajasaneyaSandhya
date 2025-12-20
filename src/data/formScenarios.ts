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
      { type: "expectVisible", testId: "pravar-name-input" }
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
  }
];
