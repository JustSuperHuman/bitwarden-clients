import { Theme } from "@bitwarden/common/platform/enums";

import { IconProps } from "../common-types";

/*
 * JustVault: the JustUI palette. These surfaces are drawn inside other sites' pages, where the
 * component library's CSS variables are not available, so the values are repeated from
 * libs/components/src/justvault-theme.css.
 */
const lightTheme = {
  transparent: {
    hover: `rgba(11, 13, 16, 0.03)`,
  },
  shadow: `rgba(11, 13, 16, 0.16)`,
  primary: {
    100: `#e9eeff`,
    300: `#a3b5ff`,
    600: `#2f5bff`,
    700: `#2349e6`,
  },
  secondary: {
    100: `#e9ecf1`,
    300: `#d2d7df`,
    500: `#9aa1ad`,
    600: `#68707d`,
    700: `#363d47`,
  },
  success: {
    100: `#e5f5ec`,
    600: `#138a4a`,
    700: `#0b5a30`,
  },
  danger: {
    100: `#fdeceb`,
    600: `#cc2f27`,
    700: `#a01f1a`,
  },
  warning: {
    100: `#fdf2dc`,
    600: `#f0b03c`,
    700: `#a66700`,
  },
  info: {
    100: `#e9eeff`,
    600: `#7c93ff`,
    700: `#2547d9`,
  },
  art: {
    primary: `#131f5c`,
    accent: `#7c93ff`,
  },
  text: {
    main: `#0b0d10`,
    muted: `#68707d`,
    contrast: `#ffffff`,
    alt2: `#ffffff`,
    code: `#2547d9`,
  },
  background: {
    DEFAULT: `#ffffff`,
    alt: `#f7f8fa`,
    alt2: `#2f5bff`,
    alt3: `#2349e6`,
    alt4: `#131f5c`,
  },
  brandLogo: `#2f5bff`,
  passwordSpecial: `#cc2f27`,
  passwordNumber: `#2547d9`,
};

const darkTheme = {
  transparent: {
    hover: `rgba(255, 255, 255, 0.03)`,
  },
  shadow: `rgba(0, 0, 0, 0.55)`,
  primary: {
    100: `#18204a`,
    300: `#2f5bff`,
    600: `#4d72ff`,
    700: `#6a89ff`,
  },
  secondary: {
    100: `#1a1d23`,
    300: `#2f343c`,
    500: `#5c6370`,
    600: `#8b93a1`,
    700: `#c5cad3`,
  },
  success: {
    100: `#0f2a1b`,
    600: `#3ccf7e`,
    700: `#bef0d6`,
  },
  danger: {
    100: `#33130f`,
    600: `#ff6b63`,
    700: `#ffd6d3`,
  },
  warning: {
    100: `#2e2209`,
    600: `#f0b03c`,
    700: `#fde9be`,
  },
  info: {
    100: `#18204a`,
    600: `#8fa4ff`,
    700: `#cfd8ff`,
  },
  art: {
    primary: `#eef0f4`,
    accent: `#8fa4ff`,
  },
  text: {
    main: `#eef0f4`,
    muted: `#8b93a1`,
    contrast: `#ffffff`,
    alt2: `#ffffff`,
    code: `#8fa4ff`,
  },
  background: {
    DEFAULT: `#121419`,
    alt: `#0b0d10`,
    alt2: `#1a1d23`,
    alt3: `#22262d`,
    alt4: `#0f1114`,
  },
  brandLogo: `#4d72ff`,
  passwordSpecial: `#ff6b63`,
  passwordNumber: `#8fa4ff`,
};

export const themes = {
  light: lightTheme,
  dark: darkTheme,

  // For compatibility
  system: lightTheme,
};

export const spacing = {
  4: `16px`,
  3: `12px`,
  2: `8px`,
  "1.5": `6px`,
  1: `4px`,
};

export const border = {
  radius: {
    large: `8px`,
    full: `9999px`,
  },
};

export const fontFamily = `Geist, ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;

/** Stays inside the notification frame's 10px margin; anything larger is cut off at its edge. */
export const shadow = `0 1px 2px rgba(11, 13, 16, 0.08), 0 4px 10px -2px rgba(11, 13, 16, 0.18)`;

export const typography = {
  body1: `
    line-height: 24px;
    font-family: ${fontFamily};
    font-size: 14px;
  `,
  body2: `
    line-height: 20px;
    font-family: ${fontFamily};
    font-size: 13px;
  `,
  helperMedium: `
    line-height: 16px;
    font-family: ${fontFamily};
    font-size: 12px;
  `,
};

export const ruleNames = {
  fill: "fill",
  stroke: "stroke",
} as const;

type RuleName = (typeof ruleNames)[keyof typeof ruleNames];

/*
 * `color` is an intentionally generic name here, since either fill or stroke may apply, due to
 * inconsistent SVG construction. This consequently precludes dynamic multi-colored icons here.
 */
export const buildIconColorRule = (color: string, rule: RuleName = ruleNames.fill) => `
  ${rule}: ${color};
`;

export const resolveIconColor = ({ color, disabled, theme }: IconProps) =>
  disabled ? themes[theme].secondary["300"] : color || themes[theme].text.main;

export const animations = {
  spin: `
    0% {
      transform: rotate(0deg);
    }
    100% {
      transform: rotate(359deg);
    }
  `,
};

export function scrollbarStyles(theme: Theme, color?: { thumb?: string; track?: string }) {
  const thumbColor = color?.thumb || themes[theme].secondary["500"];
  const trackColor = color?.track || themes[theme].background.alt;

  return {
    /* FireFox & Chrome support */
    default: `
      scrollbar-color: ${thumbColor} ${trackColor};
    `,
    /* Safari Support */
    safari: `
      ::-webkit-scrollbar {
        overflow: auto;
      }
      ::-webkit-scrollbar-thumb {
        border-width: 4px;
        border-style: solid;
        border-radius: 0.5rem;
        border-color: transparent;
        background-clip: content-box;
        background-color: ${thumbColor};
      }
      ::-webkit-scrollbar-track {
        ${trackColor};
      }
      ::-webkit-scrollbar-thumb:hover {
        ${themes[theme].secondary["600"]};
      }
    `,
  };
}
