import { useState, useMemo } from 'react';
import { hexToHsl } from '../utils/colorConversion';
import type { HSL } from '../utils/colorConversion';
import { ColorSwatch } from './ColorSwatch';
import { getComplianceSummary } from '../utils/wcagContrast';

interface ColorVariant {
  name: string;
  key: string;
  defaultLightness: number;
}

const COLOR_VARIANTS: ColorVariant[] = [
  { name: 'Background', key: 'background', defaultLightness: 95 },
  { name: 'Background Subtle', key: 'backgroundSubtle', defaultLightness: 90 },
  { name: 'Background Surface', key: 'backgroundSurface', defaultLightness: 98 },
  { name: 'Background Inverted', key: 'backgroundInverted', defaultLightness: 10 },
  { name: 'Foreground', key: 'foreground', defaultLightness: 15 },
  { name: 'Foreground Subtle', key: 'foregroundSubtle', defaultLightness: 40 },
  { name: 'Foreground Inverted', key: 'foregroundInverted', defaultLightness: 95 },
  { name: 'Border', key: 'border', defaultLightness: 75 },
  { name: 'Border Subtle', key: 'borderSubtle', defaultLightness: 85 },
];

export function ColorScaleEditor() {
  const [baseHex, setBaseHex] = useState('#808080');
  const [colors, setColors] = useState<Record<string, { hex: string; lightness: number }>>({});

  // Convert base HEX to HSL
  const baseHsl = useMemo<HSL>(() => {
    const hsl = hexToHsl(baseHex);
    return hsl || { h: 0, s: 0, l: 50 };
  }, [baseHex]);

  // Handle base HEX input change
  const handleBaseHexChange = (value: string) => {
    // Allow partial input
    if (value.startsWith('#')) {
      setBaseHex(value);
    } else {
      setBaseHex('#' + value);
    }
  };

  // Handle color change from swatch
  const handleColorChange = (key: string, hex: string, lightness: number) => {
    setColors(prev => ({
      ...prev,
      [key]: { hex, lightness }
    }));
  };

  // Check contrasts between different color pairs
  const contrastChecks = useMemo(() => {
    const checks: Array<{
      pair: string;
      result: NonNullable<ReturnType<typeof getComplianceSummary>>;
    }> = [];

    // Common contrast pairs to check
    const pairs = [
      { name: 'Foreground on Background', color1: 'foreground', color2: 'background' },
      { name: 'Foreground on Background Subtle', color1: 'foreground', color2: 'backgroundSubtle' },
      { name: 'Foreground Subtle on Background', color1: 'foregroundSubtle', color2: 'background' },
      { name: 'Foreground Inverted on Background Inverted', color1: 'foregroundInverted', color2: 'backgroundInverted' },
      { name: 'Border on Background', color1: 'border', color2: 'background' },
    ];

    pairs.forEach(({ name, color1, color2 }) => {
      const c1 = colors[color1];
      const c2 = colors[color2];

      if (c1 && c2) {
        const result = getComplianceSummary(c1.hex, c2.hex);
        if (result) {
          checks.push({ pair: name, result });
        }
      }
    });

    return checks;
  }, [colors]);

  return (
    <div className="color-scale-editor">
      <header className="editor-header">
        <h1>Color Scale & WCAG Checker</h1>
        <p>Create neutral color scales and check WCAG contrast compliance</p>
      </header>

      <section className="base-color-section">
        <h2>Base Color</h2>
        <div className="base-input-group">
          <label htmlFor="base-hex">Base Value (HEX):</label>
          <input
            id="base-hex"
            type="text"
            value={baseHex}
            onChange={(e) => handleBaseHexChange(e.target.value)}
            placeholder="#808080"
            className="hex-input"
          />
          <div
            className="base-color-preview"
            style={{ backgroundColor: baseHex }}
          />
        </div>
        <div className="base-hsl-info">
          Base HSL: <strong>hsl({baseHsl.h}, {baseHsl.s}%, {baseHsl.l}%)</strong>
        </div>
      </section>

      <section className="color-swatches-section">
        <h2>Color Variants</h2>
        <div className="swatches-grid">
          {COLOR_VARIANTS.map((variant) => (
            <ColorSwatch
              key={variant.key}
              label={variant.name}
              baseHsl={baseHsl}
              defaultLightness={variant.defaultLightness}
              onColorChange={(hex, lightness) => handleColorChange(variant.key, hex, lightness)}
            />
          ))}
        </div>
      </section>

      <section className="wcag-results-section">
        <h2>WCAG Contrast Results</h2>
        {contrastChecks.length === 0 ? (
          <p className="no-results">Adjust lightness values to see contrast results...</p>
        ) : (
          <div className="contrast-checks">
            {contrastChecks.map(({ pair, result }) => (
              <div key={pair} className="contrast-check">
                <div className="check-header">
                  <span className="check-label">{pair}</span>
                  <span className={`check-ratio ${result.ratio >= 4.5 ? 'pass' : 'fail'}`}>
                    {result.ratio.toFixed(2)}:1
                  </span>
                </div>
                <div className="check-details">
                  <span className={`compliance-badge ${result.ratio >= 4.5 ? 'pass' : result.ratio >= 3 ? 'partial' : 'fail'}`}>
                    {result.summary}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
