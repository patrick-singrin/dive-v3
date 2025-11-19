import { useState, useEffect } from 'react';
import { formatHsl, hslToHex } from '../utils/colorConversion';
import type { HSL } from '../utils/colorConversion';

interface ColorSwatchProps {
  label: string;
  baseHsl: HSL;
  defaultLightness: number;
  onColorChange: (hex: string, lightness: number) => void;
}

export function ColorSwatch({ label, baseHsl, defaultLightness, onColorChange }: ColorSwatchProps) {
  const [lightness, setLightness] = useState(defaultLightness);

  // Update color when lightness changes
  useEffect(() => {
    const hsl: HSL = { ...baseHsl, l: lightness };
    const hex = hslToHex(hsl);
    onColorChange(hex, lightness);
  }, [lightness, baseHsl.h, baseHsl.s, onColorChange]);

  // Create HSL with current lightness
  const currentHsl: HSL = { ...baseHsl, l: lightness };
  const currentHex = hslToHex(currentHsl);

  // Determine if text should be white or black based on lightness
  const textColor = lightness > 50 ? '#000000' : '#ffffff';

  return (
    <div className="color-swatch">
      <div
        className="swatch-preview"
        style={{
          backgroundColor: currentHex,
          color: textColor
        }}
      >
        <div className="swatch-label">{label}</div>
        <div className="swatch-hex">{currentHex.toUpperCase()}</div>
      </div>

      <div className="swatch-controls">
        <div className="hsl-display">
          <span className="hsl-label">HSL:</span>
          <span className="hsl-value">{formatHsl(currentHsl)}</span>
        </div>

        <div className="lightness-control">
          <label htmlFor={`${label}-lightness`}>
            Lightness: <strong>{lightness}%</strong>
          </label>
          <input
            id={`${label}-lightness`}
            type="range"
            min="0"
            max="100"
            value={lightness}
            onChange={(e) => setLightness(Number(e.target.value))}
            className="lightness-slider"
          />
        </div>
      </div>
    </div>
  );
}
