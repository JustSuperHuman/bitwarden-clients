import { css } from "@emotion/css";
import { html } from "lit";

import { IconProps } from "../common-types";
import { buildIconColorRule, ruleNames } from "../constants/styles";

/** JustVault mark: nested arches on the midnight tile. */
export function Shield({ ariaHidden = true, color }: IconProps) {
  const shapeColor = color || "#1a2250";

  return html`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" aria-hidden="${ariaHidden}">
      <path
        class=${css(buildIconColorRule(shapeColor, ruleNames.fill))}
        d="M21.76 0H42.24C57.88 0 64 6.12 64 21.76V42.24C64 57.88 57.88 64 42.24 64H21.76C6.12 64 0 57.88 0 42.24V21.76C0 6.12 6.12 0 21.76 0Z"
      />
      <path
        fill="#fff"
        d="M12.47 44.99L12.47 21.78L32 10.5L51.53 21.78L51.53 39.31L46.53 39.31L46.53 24.67L32 16.27L17.47 24.67L17.47 44.99L12.47 44.99ZM34.5 53.5L34.5 33.25L29.5 33.25L29.5 53.5L34.5 53.5Z"
      />
      <path
        fill="#f7c95c"
        d="M20.99 26.7L20.99 50.66L25.99 50.66L25.99 29.59L32 26.11L38.01 29.59L38.01 47.82L43.01 47.82L43.01 26.7L32 20.34L20.99 26.7Z"
      />
    </svg>
  `;
}
