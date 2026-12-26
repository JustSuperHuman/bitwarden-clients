import { css } from "@emotion/css";
import { html } from "lit";

import { IconProps } from "../common-types";
import { buildIconColorRule, ruleNames, themes } from "../constants/styles";

/** JustVault mark: the vault glyph on a rounded tile in the brand color. */
export function Shield({ ariaHidden = true, color, theme }: IconProps) {
  const shapeColor = color || themes[theme].brandLogo;

  return html`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" aria-hidden="${ariaHidden}">
      <rect
        class=${css(buildIconColorRule(shapeColor, ruleNames.fill))}
        width="64"
        height="64"
        rx="17"
      />
      <g
        fill="none"
        stroke="#fff"
        stroke-width="4.4"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <rect x="14" y="13" width="38" height="38" rx="8.5" />
        <circle cx="33.2" cy="32" r="6.6" />
        <path
          d="M33.2 25.4L33.2 19.4M38.92 35.3L44.11 38.3M27.48 35.3L22.29 38.3M14 22.5h-3M14 41.5h-3"
        />
      </g>
    </svg>
  `;
}
