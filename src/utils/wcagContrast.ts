import { hexToRgb } from './colorConversion';
import type { RGB } from './colorConversion';

/**
 * Calculate relative luminance of a color
 * Formula from WCAG 2.1: https://www.w3.org/WAI/GL/wiki/Relative_luminance
 */
function getRelativeLuminance(rgb: RGB): number {
  const rsRGB = rgb.r / 255;
  const gsRGB = rgb.g / 255;
  const bsRGB = rgb.b / 255;

  const r = rsRGB <= 0.03928 ? rsRGB / 12.92 : Math.pow((rsRGB + 0.055) / 1.055, 2.4);
  const g = gsRGB <= 0.03928 ? gsRGB / 12.92 : Math.pow((gsRGB + 0.055) / 1.055, 2.4);
  const b = bsRGB <= 0.03928 ? bsRGB / 12.92 : Math.pow((bsRGB + 0.055) / 1.055, 2.4);

  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/**
 * Calculate contrast ratio between two colors
 * Formula from WCAG 2.1: https://www.w3.org/WAI/GL/wiki/Contrast_ratio
 */
export function getContrastRatio(hex1: string, hex2: string): number | null {
  const rgb1 = hexToRgb(hex1);
  const rgb2 = hexToRgb(hex2);

  if (!rgb1 || !rgb2) return null;

  const l1 = getRelativeLuminance(rgb1);
  const l2 = getRelativeLuminance(rgb2);

  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);

  return (lighter + 0.05) / (darker + 0.05);
}

/**
 * WCAG AA level requirements
 * - Normal text: 4.5:1
 * - Large text (18pt+ or 14pt+ bold): 3:1
 * - UI components and graphics: 3:1
 */
export interface WCAGLevel {
  aa: {
    normalText: boolean;
    largeText: boolean;
    uiComponents: boolean;
  };
  aaa: {
    normalText: boolean;
    largeText: boolean;
  };
}

/**
 * Check if contrast ratio passes WCAG requirements
 */
export function checkWCAGCompliance(contrastRatio: number): WCAGLevel {
  return {
    aa: {
      normalText: contrastRatio >= 4.5,
      largeText: contrastRatio >= 3,
      uiComponents: contrastRatio >= 3,
    },
    aaa: {
      normalText: contrastRatio >= 7,
      largeText: contrastRatio >= 4.5,
    },
  };
}

/**
 * Get a human-readable summary of WCAG compliance
 */
export function getComplianceSummary(hex1: string, hex2: string): {
  ratio: number;
  compliance: WCAGLevel;
  summary: string;
} | null {
  const ratio = getContrastRatio(hex1, hex2);
  if (ratio === null) return null;

  const compliance = checkWCAGCompliance(ratio);

  let summary = '';
  if (compliance.aaa.normalText) {
    summary = 'AAA (Normal & Large Text)';
  } else if (compliance.aaa.largeText) {
    summary = 'AAA Large Text, AA Normal Text';
  } else if (compliance.aa.normalText) {
    summary = 'AA (Normal & Large Text)';
  } else if (compliance.aa.largeText) {
    summary = 'AA Large Text Only';
  } else {
    summary = 'Fails WCAG';
  }

  return {
    ratio: Math.round(ratio * 100) / 100,
    compliance,
    summary,
  };
}
