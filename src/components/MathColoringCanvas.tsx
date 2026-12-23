import React, { useMemo } from 'react';
import type {
  DifficultyLevel,
  HostTier,
  MathOperation,
  PaperConfig,
  SceneId,
  ThemeId,
  ThemeOption,
} from '../types/print';
import {
  COLORING_SCENES,
  type ColoringRegion,
  type DecorativeElement,
  type RegionShape,
} from '../data/coloringScenes';
import {
  generateSceneMath,
  getDifficultySummary,
  getLegendItems,
  type LegendItem,
} from '../data/mathGenerator';

export const THEME_OPTIONS: ThemeOption[] = [
  {
    id: 'ink-saver',
    name: 'Ink Saver',
    description: 'Crisp black & white linework with text color key',
    isPro: false,
    swatchClasses: ['bg-[#FFFFFF]', 'bg-[#111111]', 'bg-[#64748B]'],
  },
  {
    id: 'playful-sky',
    name: 'Playful Sky',
    description: 'Vibrant color-coded key & sky-tinted art stage',
    isPro: true,
    swatchClasses: ['bg-[#E8F6FC]', 'bg-[#35BDF2]', 'bg-[#E0242A]'],
  },
  {
    id: 'warm-classroom',
    name: 'Warm Classroom',
    description: 'Warm parchment page, coral banner & color key',
    isPro: true,
    swatchClasses: ['bg-[#FDF8F0]', 'bg-[#D96B43]', 'bg-[#2C221E]'],
  },
  {
    id: 'classic-storybook',
    name: 'Classic Storybook',
    description: 'Navy double frame, classic serif type & color key',
    isPro: true,
    swatchClasses: ['bg-[#FFFFFF]', 'bg-[#1B365D]', 'bg-[#B08D57]'],
  },
];

interface ThemeVectorPalette {
  pageFill: string;
  artStageFill: string | null;
  artStageStroke: string | null;
  frameStroke: string | null;
  frameWidth: number;
  innerFrameStroke: string | null;
  headerBandFill: string | null;
  headerBandText: string | null;
  headerAccentLine: string | null;
  headingFill: string;
  subtitleFill: string;
  mutedTextFill: string;
  lineStroke: string;
  equationFill: string;
  studentLineStroke: string;
  titleFont: string;
  bodyFont: string;
  metaFont: string;
  coloredLegend: boolean;
  answerBadgeFill: string;
  answerBadgeText: string;
}

const THEME_PALETTES: Record<ThemeId, ThemeVectorPalette> = {
  'ink-saver': {
    pageFill: '#FFFFFF',
    artStageFill: null,
    artStageStroke: null,
    frameStroke: '#111111',
    frameWidth: 0.9,
    innerFrameStroke: null,
    headerBandFill: null,
    headerBandText: null,
    headerAccentLine: '#CBD5E1',
    headingFill: '#111111',
    subtitleFill: '#475569',
    mutedTextFill: '#64748B',
    lineStroke: '#111111',
    equationFill: '#1E293B',
    studentLineStroke: '#94A3B8',
    titleFont: '"Helvetica", Arial, sans-serif',
    bodyFont: '"Helvetica", Arial, sans-serif',
    metaFont: '"Courier", monospace',
    coloredLegend: false,
    answerBadgeFill: '#111111',
    answerBadgeText: '#FFFFFF',
  },
  'playful-sky': {
    pageFill: '#FFFFFF',
    artStageFill: '#EAF6FD',
    artStageStroke: '#CBE7F8',
    frameStroke: null,
    frameWidth: 0,
    innerFrameStroke: null,
    headerBandFill: null,
    headerBandText: null,
    headerAccentLine: '#35BDF2',
    headingFill: '#0F294A',
    subtitleFill: '#3B5878',
    mutedTextFill: '#5C7694',
    lineStroke: '#111827',
    equationFill: '#1F2937',
    studentLineStroke: '#7EBEE8',
    titleFont: '"Helvetica", Arial, sans-serif',
    bodyFont: '"Helvetica", Arial, sans-serif',
    metaFont: '"Helvetica", Arial, sans-serif',
    coloredLegend: true,
    answerBadgeFill: '#204B9B',
    answerBadgeText: '#FFFFFF',
  },
  'warm-classroom': {
    pageFill: '#FDF8F0',
    artStageFill: '#FFFFFF',
    artStageStroke: '#E6DAC8',
    frameStroke: '#D96B43',
    frameWidth: 1.25,
    innerFrameStroke: null,
    headerBandFill: '#D96B43',
    headerBandText: '#FDF8F0',
    headerAccentLine: null,
    headingFill: '#36241C',
    subtitleFill: '#6F5243',
    mutedTextFill: '#856757',
    lineStroke: '#2C221E',
    equationFill: '#33251F',
    studentLineStroke: '#C9B39E',
    titleFont: '"Helvetica", Arial, sans-serif',
    bodyFont: '"Helvetica", Arial, sans-serif',
    metaFont: '"Courier", monospace',
    coloredLegend: true,
    answerBadgeFill: '#36241C',
    answerBadgeText: '#FDF8F0',
  },
  'classic-storybook': {
    pageFill: '#FFFFFF',
    artStageFill: null,
    artStageStroke: null,
    frameStroke: '#1B365D',
    frameWidth: 1.5,
    innerFrameStroke: '#1B365D',
    headerBandFill: null,
    headerBandText: null,
    headerAccentLine: '#B08D57',
    headingFill: '#1B365D',
    subtitleFill: '#475C7A',
    mutedTextFill: '#647690',
    lineStroke: '#1B2A41',
    equationFill: '#1B2A41',
    studentLineStroke: '#9BA9BD',
    titleFont: '"Times", Georgia, serif',
    bodyFont: '"Times", Georgia, serif',
    metaFont: '"Times", Georgia, serif',
    coloredLegend: true,
    answerBadgeFill: '#1B365D',
    answerBadgeText: '#FFFFFF',
  },
};

function clampText(text: string, maxChars: number): string {
  const cleaned = text.trim();
  if (cleaned.length <= maxChars) {
    return cleaned;
  }
  return `${cleaned.slice(0, maxChars - 1).trimEnd()}...`;
}

function renderShapePrimitive(
  shape: RegionShape,
  fill: string,
  stroke: string,
  strokeWidth: number
): React.ReactNode {
  if (shape.kind === 'path') {
    return (
      <path
        d={shape.d}
        fill={fill}
        stroke={stroke}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    );
  }
  if (shape.kind === 'circle') {
    return (
      <circle
        cx={shape.cx}
        cy={shape.cy}
        r={shape.r}
        fill={fill}
        stroke={stroke}
        strokeWidth={strokeWidth}
      />
    );
  }
  if (shape.kind === 'ellipse') {
    const transform = shape.rotate
      ? `rotate(${shape.rotate} ${shape.cx} ${shape.cy})`
      : undefined;
    return (
      <ellipse
        cx={shape.cx}
        cy={shape.cy}
        rx={shape.rx}
        ry={shape.ry}
        transform={transform}
        fill={fill}
        stroke={stroke}
        strokeWidth={strokeWidth}
      />
    );
  }
  return (
    <polygon
      points={shape.points}
      fill={fill}
      stroke={stroke}
      strokeWidth={strokeWidth}
      strokeLinejoin="round"
    />
  );
}

function renderDecorations(
  decorations: DecorativeElement[],
  layer: 'back' | 'front',
  lineStroke: string
): React.ReactNode {
  return decorations
    .filter((item) => item.layer === layer)
    .map((item) => (
      <g key={item.id}>
        {renderShapePrimitive(
          item.shape,
          item.fill,
          item.stroke ?? (item.fill === 'none' ? lineStroke : 'none'),
          item.strokeWidth ?? 0
        )}
      </g>
    ));
}

function computeRegionFontSize(baseSize: number, text: string, isAnswerKey: boolean): number {
  if (isAnswerKey) {
    if (text.length >= 2) {
      return Number(Math.max(7.2, Math.min(9.8, baseSize)).toFixed(1));
    }
    return Number(Math.max(7.8, Math.min(10.8, baseSize + 0.4)).toFixed(1));
  }
  if (text.length >= 5) {
    return Number((baseSize * 0.76).toFixed(1));
  }
  if (text.length === 4) {
    return Number((baseSize * 0.86).toFixed(1));
  }
  return baseSize;
}

export interface MathColoringCanvasProps {
  title: string;
  instructions: string;
  showStudentLine: boolean;
  sceneId: SceneId;
  operation: MathOperation;
  difficulty: DifficultyLevel;
  seed: number;
  includeAnswerKey: boolean;
  paper: PaperConfig;
  themeId: ThemeId;
  hostTier?: HostTier;
  sheetWidthClass?: string;
  onRegisterSvg: (pageIndex: number, el: SVGSVGElement | null) => void;
}

export function MathColoringCanvas({
  title,
  instructions,
  showStudentLine,
  sceneId,
  operation,
  difficulty,
  seed,
  includeAnswerKey,
  paper,
  themeId,
  hostTier = 'free',
  sheetWidthClass = 'sheet-fit-letter',
  onRegisterSvg,
}: MathColoringCanvasProps) {
  const scene = COLORING_SCENES[sceneId];
  const palette = THEME_PALETTES[themeId];
  const activeTheme =
    THEME_OPTIONS.find((option) => option.id === themeId) ?? THEME_OPTIONS[0];
  const showFreeWatermark = hostTier !== 'pro' && !activeTheme.isPro;

  const legend = useMemo(
    () => getLegendItems(operation, difficulty),
    [operation, difficulty]
  );

  const regionMath = useMemo(
    () => generateSceneMath(scene.regions, operation, difficulty, seed),
    [scene.regions, operation, difficulty, seed]
  );

  const difficultyLabel = useMemo(
    () => getDifficultySummary(operation, difficulty),
    [operation, difficulty]
  );

  const { widthPt, heightPt, marginPt } = paper;
  const innerX = marginPt;
  const innerY = marginPt;
  const innerW = widthPt - marginPt * 2;
  const innerH = heightPt - marginPt * 2;
  const centerX = widthPt / 2;
  const contentPad = themeId === 'playful-sky' ? 12 : 20;
  const contentX = innerX + contentPad;
  const contentW = innerW - contentPad * 2;

  const displayTitle = clampText(title || scene.defaultTitle, 44);
  const displayInstructions = clampText(
    instructions || 'Solve each math problem and color the section using the key below.',
    76
  );

  const pageModes: Array<'worksheet' | 'answer-key'> = includeAnswerKey
    ? ['worksheet', 'answer-key']
    : ['worksheet'];
  const pageCount = pageModes.length;

  const aspectClass =
    paper.id === 'a4' ? 'aspect-[595.28/841.89]' : 'aspect-[612/792]';

  // Vertical layout geometry (proportional across both US Letter and A4)
  const isBannerHeader = themeId === 'warm-classroom' && Boolean(palette.headerBandFill);
  const headerBottomY = isBannerHeader
    ? innerY + (showStudentLine ? 104 : 78)
    : innerY + (showStudentLine ? 98 : 74);

  const footerY = innerY + innerH - 12;
  const legendTopY = footerY - 94;
  const legendH = 74;

  const artZoneTopY = headerBottomY + 12;
  const artZoneBottomY = legendTopY - 12;
  const artZoneW = contentW;
  const artZoneH = Math.max(240, artZoneBottomY - artZoneTopY);

  // Uniform fit scaling for the 520x420 vector scene
  const stagePadX = palette.artStageFill ? 10 : 4;
  const stagePadY = palette.artStageFill ? 10 : 4;
  const scale = Math.min(
    (artZoneW - stagePadX * 2) / scene.artWidth,
    (artZoneH - stagePadY * 2) / scene.artHeight
  );
  const renderedArtW = scene.artWidth * scale;
  const renderedArtH = scene.artHeight * scale;
  const artOffsetX = centerX - renderedArtW / 2;
  const artOffsetY = artZoneTopY + (artZoneH - renderedArtH) / 2;

  const renderLegend = (items: LegendItem[], isAnswerKey: boolean) => {
    const useColorSwatches = palette.coloredLegend || isAnswerKey;
    const colW = contentW / items.length;
    const baseY = legendTopY + 8;

    return (
      <g>
        {/* Subtle top hairline separating scene from color key */}
        <line
          x1={contentX}
          y1={legendTopY}
          x2={contentX + contentW}
          y2={legendTopY}
          stroke={palette.headerAccentLine ?? '#E2E8F0'}
          strokeWidth={0.75}
        />

        {items.map((item, idx) => {
          const cx = contentX + colW * idx + colW / 2;

          if (!useColorSwatches) {
            // Free Ink Saver: crisp B&W ink-friendly open circle + number + printed color name
            return (
              <g key={item.slot}>
                <circle
                  cx={cx}
                  cy={baseY + 22}
                  r={15}
                  fill="#FFFFFF"
                  stroke="#111111"
                  strokeWidth={1.4}
                />
                <text
                  x={cx}
                  y={baseY + 26.5}
                  fill="#111111"
                  fontFamily={palette.titleFont}
                  fontSize={item.targetValue >= 10 ? 12.5 : 14}
                  fontWeight={700}
                  textAnchor="middle"
                  dominantBaseline="alphabetic"
                >
                  {String(item.targetValue)}
                </text>
                <text
                  x={cx}
                  y={baseY + 51}
                  fill="#1E293B"
                  fontFamily={palette.bodyFont}
                  fontSize={8.5}
                  fontWeight={600}
                  textAnchor="middle"
                  dominantBaseline="alphabetic"
                >
                  {item.shortName}
                </text>
              </g>
            );
          }

          // Pro Themes & Answer Key: reference-inspired bold colored number over vibrant paint dot + color name
          return (
            <g key={item.slot}>
              <text
                x={cx}
                y={baseY + 18}
                fill={item.legendTextHex}
                fontFamily={palette.titleFont}
                fontSize={item.targetValue >= 10 ? 15.5 : 18}
                fontWeight={700}
                textAnchor="middle"
                dominantBaseline="alphabetic"
              >
                {String(item.targetValue)}
              </text>
              <circle
                cx={cx}
                cy={baseY + 37}
                r={12.5}
                fill={item.fillHex}
                stroke={themeId === 'classic-storybook' ? '#1B365D' : 'none'}
                strokeWidth={themeId === 'classic-storybook' ? 0.75 : 0}
              />
              {/* Subtle flat white specular accent echo from reference dots */}
              <circle
                cx={cx - 3.5}
                cy={baseY + 33}
                r={2.4}
                fill="#FFFFFF"
              />
              <text
                x={cx}
                y={baseY + 60}
                fill={palette.subtitleFill}
                fontFamily={palette.bodyFont}
                fontSize={7.8}
                fontWeight={600}
                textAnchor="middle"
                dominantBaseline="alphabetic"
              >
                {item.shortName}
              </text>
            </g>
          );
        })}
      </g>
    );
  };

  return (
    <>
      {pageModes.map((mode, pageIndex) => {
        const pageNumber = pageIndex + 1;
        const isAnswerKey = mode === 'answer-key';
        const pageAriaLabel = isAnswerKey
          ? `${displayTitle} - Answer Key (Page ${pageNumber} of ${pageCount})`
          : `${displayTitle} - Worksheet (Page ${pageNumber} of ${pageCount})`;

        return (
          <div
            key={`${paper.id}-${mode}`}
            className={`print-sheet-frame mx-auto shrink-0 overflow-hidden ${aspectClass} ${sheetWidthClass} bg-white shadow-[0_12px_32px_rgba(15,23,42,0.12),0_2px_6px_rgba(15,23,42,0.06)] ring-1 ring-slate-900/8`}
          >
            <svg
              ref={(el) => onRegisterSvg(pageIndex, el)}
              xmlns="http://www.w3.org/2000/svg"
              width={widthPt}
              height={heightPt}
              viewBox={`0 0 ${widthPt} ${heightPt}`}
              preserveAspectRatio="xMidYMid meet"
              className="w-full h-auto block"
              role="img"
              aria-label={pageAriaLabel}
            >
              {/* Full-bleed flat sheet background */}
              <rect x={0} y={0} width={widthPt} height={heightPt} fill={palette.pageFill} />

              {/* Optional Safe Margin Outer Frame */}
              {palette.frameStroke ? (
                <rect
                  x={innerX}
                  y={innerY}
                  width={innerW}
                  height={innerH}
                  fill="none"
                  stroke={palette.frameStroke}
                  strokeWidth={palette.frameWidth}
                />
              ) : null}

              {/* Classic Storybook Double Inset Frame */}
              {palette.innerFrameStroke ? (
                <rect
                  x={innerX + 4}
                  y={innerY + 4}
                  width={innerW - 8}
                  height={innerH - 8}
                  fill="none"
                  stroke={palette.innerFrameStroke}
                  strokeWidth={0.6}
                />
              ) : null}

              {/* === PAGE HEADER === */}
              {isBannerHeader && palette.headerBandFill ? (
                <g>
                  <rect
                    x={innerX}
                    y={innerY}
                    width={innerW}
                    height={66}
                    fill={palette.headerBandFill}
                  />
                  <text
                    x={contentX}
                    y={innerY + 32}
                    fill={palette.headerBandText ?? '#FFFFFF'}
                    fontFamily={palette.titleFont}
                    fontSize={19.5}
                    fontWeight={700}
                    dominantBaseline="alphabetic"
                  >
                    {displayTitle}
                  </text>
                  <text
                    x={contentX}
                    y={innerY + 51}
                    fill="#FBECE4"
                    fontFamily={palette.bodyFont}
                    fontSize={9.5}
                    fontWeight={400}
                    dominantBaseline="alphabetic"
                  >
                    {isAnswerKey
                      ? 'Completed color reference showing solved answers for every section.'
                      : displayInstructions}
                  </text>
                  {isAnswerKey ? (
                    <g>
                      <rect
                        x={contentX + contentW - 84}
                        y={innerY + 14}
                        width={84}
                        height={20}
                        rx={4}
                        fill={palette.answerBadgeFill}
                      />
                      <text
                        x={contentX + contentW - 42}
                        y={innerY + 27.5}
                        fill={palette.answerBadgeText}
                        fontFamily={palette.bodyFont}
                        fontSize={8.5}
                        fontWeight={700}
                        textAnchor="middle"
                        dominantBaseline="alphabetic"
                      >
                        ANSWER KEY
                      </text>
                    </g>
                  ) : null}

                  {showStudentLine && !isAnswerKey ? (
                    <g>
                      <text
                        x={contentX}
                        y={innerY + 90}
                        fill={palette.subtitleFill}
                        fontFamily={palette.bodyFont}
                        fontSize={9.5}
                        fontWeight={600}
                        dominantBaseline="alphabetic"
                      >
                        Name:
                      </text>
                      <line
                        x1={contentX + 36}
                        y1={innerY + 92}
                        x2={contentX + contentW * 0.64}
                        y2={innerY + 92}
                        stroke={palette.studentLineStroke}
                        strokeWidth={0.9}
                      />
                      <text
                        x={contentX + contentW * 0.69}
                        y={innerY + 90}
                        fill={palette.subtitleFill}
                        fontFamily={palette.bodyFont}
                        fontSize={9.5}
                        fontWeight={600}
                        dominantBaseline="alphabetic"
                      >
                        Date:
                      </text>
                      <line
                        x1={contentX + contentW * 0.69 + 30}
                        y1={innerY + 92}
                        x2={contentX + contentW}
                        y2={innerY + 92}
                        stroke={palette.studentLineStroke}
                        strokeWidth={0.9}
                      />
                    </g>
                  ) : null}
                </g>
              ) : themeId === 'classic-storybook' ? (
                <g>
                  <text
                    x={centerX}
                    y={innerY + 34}
                    fill={palette.headingFill}
                    fontFamily={palette.titleFont}
                    fontSize={21}
                    fontWeight={700}
                    textAnchor="middle"
                    dominantBaseline="alphabetic"
                  >
                    {isAnswerKey ? `${displayTitle} — Answer Key` : displayTitle}
                  </text>
                  <text
                    x={centerX}
                    y={innerY + 52}
                    fill={palette.subtitleFill}
                    fontFamily={palette.bodyFont}
                    fontSize={10}
                    fontWeight={400}
                    textAnchor="middle"
                    dominantBaseline="alphabetic"
                  >
                    {isAnswerKey
                      ? 'Solved color guide for teachers and parents.'
                      : displayInstructions}
                  </text>
                  <line
                    x1={centerX - 88}
                    y1={innerY + 62}
                    x2={centerX + 88}
                    y2={innerY + 62}
                    stroke={palette.headerAccentLine ?? '#B08D57'}
                    strokeWidth={1}
                  />
                  {showStudentLine && !isAnswerKey ? (
                    <g>
                      <text
                        x={contentX}
                        y={innerY + 86}
                        fill={palette.subtitleFill}
                        fontFamily={palette.bodyFont}
                        fontSize={9.5}
                        fontWeight={600}
                        dominantBaseline="alphabetic"
                      >
                        Name:
                      </text>
                      <line
                        x1={contentX + 34}
                        y1={innerY + 88}
                        x2={contentX + contentW * 0.64}
                        y2={innerY + 88}
                        stroke={palette.studentLineStroke}
                        strokeWidth={0.8}
                      />
                      <text
                        x={contentX + contentW * 0.69}
                        y={innerY + 86}
                        fill={palette.subtitleFill}
                        fontFamily={palette.bodyFont}
                        fontSize={9.5}
                        fontWeight={600}
                        dominantBaseline="alphabetic"
                      >
                        Date:
                      </text>
                      <line
                        x1={contentX + contentW * 0.69 + 28}
                        y1={innerY + 88}
                        x2={contentX + contentW}
                        y2={innerY + 88}
                        stroke={palette.studentLineStroke}
                        strokeWidth={0.8}
                      />
                    </g>
                  ) : null}
                </g>
              ) : (
                <g>
                  {/* Ink Saver & Playful Sky clean left-aligned header */}
                  {themeId === 'playful-sky' ? (
                    <rect
                      x={contentX}
                      y={innerY + 6}
                      width={contentW}
                      height={4}
                      rx={2}
                      fill={palette.headerAccentLine ?? '#35BDF2'}
                    />
                  ) : null}
                  <text
                    x={contentX}
                    y={innerY + 34}
                    fill={palette.headingFill}
                    fontFamily={palette.titleFont}
                    fontSize={20}
                    fontWeight={700}
                    dominantBaseline="alphabetic"
                  >
                    {displayTitle}
                  </text>
                  <text
                    x={contentX}
                    y={innerY + 52}
                    fill={palette.subtitleFill}
                    fontFamily={palette.bodyFont}
                    fontSize={9.5}
                    fontWeight={400}
                    dominantBaseline="alphabetic"
                  >
                    {isAnswerKey
                      ? 'Completed color reference showing solved answers for every section.'
                      : displayInstructions}
                  </text>

                  {isAnswerKey ? (
                    <g>
                      <rect
                        x={contentX + contentW - 84}
                        y={innerY + 17}
                        width={84}
                        height={20}
                        rx={4}
                        fill={palette.answerBadgeFill}
                      />
                      <text
                        x={contentX + contentW - 42}
                        y={innerY + 30.5}
                        fill={palette.answerBadgeText}
                        fontFamily={palette.bodyFont}
                        fontSize={8.5}
                        fontWeight={700}
                        textAnchor="middle"
                        dominantBaseline="alphabetic"
                      >
                        ANSWER KEY
                      </text>
                    </g>
                  ) : null}

                  {showStudentLine && !isAnswerKey ? (
                    <g>
                      <text
                        x={contentX}
                        y={innerY + 84}
                        fill={palette.subtitleFill}
                        fontFamily={palette.bodyFont}
                        fontSize={9.5}
                        fontWeight={600}
                        dominantBaseline="alphabetic"
                      >
                        Name:
                      </text>
                      <line
                        x1={contentX + 35}
                        y1={innerY + 86}
                        x2={contentX + contentW * 0.64}
                        y2={innerY + 86}
                        stroke={palette.studentLineStroke}
                        strokeWidth={0.9}
                      />
                      <text
                        x={contentX + contentW * 0.69}
                        y={innerY + 84}
                        fill={palette.subtitleFill}
                        fontFamily={palette.bodyFont}
                        fontSize={9.5}
                        fontWeight={600}
                        dominantBaseline="alphabetic"
                      >
                        Date:
                      </text>
                      <line
                        x1={contentX + contentW * 0.69 + 30}
                        y1={innerY + 86}
                        x2={contentX + contentW}
                        y2={innerY + 86}
                        stroke={palette.studentLineStroke}
                        strokeWidth={0.9}
                      />
                    </g>
                  ) : null}
                </g>
              )}

              {/* === OPTIONAL FLAT ART STAGE BACKDROP === */}
              {palette.artStageFill ? (
                <rect
                  x={contentX}
                  y={artZoneTopY}
                  width={artZoneW}
                  height={artZoneH}
                  rx={12}
                  fill={themeId === 'playful-sky' ? scene.backdropColor : palette.artStageFill}
                  stroke={palette.artStageStroke ?? 'none'}
                  strokeWidth={palette.artStageStroke ? 1 : 0}
                />
              ) : null}

              {/* === MAIN VECTOR COLORING ILLUSTRATION === */}
              <g transform={`translate(${artOffsetX.toFixed(2)} ${artOffsetY.toFixed(2)}) scale(${scale.toFixed(4)})`}>
                {/* 1. Back-layer decorative strokes */}
                {renderDecorations(scene.decorations, 'back', palette.lineStroke)}

                {/* 2. Segmented Coloring Region Shapes (painter's order) */}
                {scene.regions.map((region: ColoringRegion) => {
                  const slotSpec = legend[region.colorSlot] ?? legend[0];
                  const regionFill = isAnswerKey ? slotSpec.fillHex : '#FFFFFF';
                  return (
                    <g key={`shape-${region.id}`}>
                      {renderShapePrimitive(
                        region.shape,
                        regionFill,
                        palette.lineStroke,
                        region.strokeWidth ?? 1.6
                      )}
                    </g>
                  );
                })}

                {/* 3. Front-layer decorative elements (propeller hubs, antennae, mast) */}
                {renderDecorations(scene.decorations, 'front', palette.lineStroke)}

                {/* 4. Top-layer Equations / Answer Key Numbers (guaranteed unoccluded) */}
                {scene.regions.map((region: ColoringRegion) => {
                  const math = regionMath[region.id];
                  const slotSpec = legend[region.colorSlot] ?? legend[0];
                  const regionText = isAnswerKey
                    ? String(math?.answer ?? slotSpec.targetValue)
                    : math?.expression ?? '';
                  const textFill = isAnswerKey
                    ? slotSpec.answerTextHex
                    : palette.equationFill;
                  const fontSize = computeRegionFontSize(
                    region.fontSize ?? 9,
                    regionText,
                    isAnswerKey
                  );
                  const textTransform = region.labelRotate
                    ? `rotate(${region.labelRotate} ${region.labelX} ${region.labelY})`
                    : undefined;

                  return (
                    <text
                      key={`label-${region.id}`}
                      x={region.labelX}
                      y={region.labelY + fontSize * 0.35}
                      transform={textTransform}
                      fill={textFill}
                      fontFamily='"Helvetica", Arial, sans-serif'
                      fontSize={fontSize}
                      fontWeight={isAnswerKey ? 700 : 600}
                      textAnchor="middle"
                      dominantBaseline="alphabetic"
                    >
                      {regionText}
                    </text>
                  );
                })}
              </g>

              {/* === BOTTOM 8-COLOR LEGEND === */}
              {legendH > 0 ? renderLegend(legend, isAnswerKey) : null}

              {/* === FOOTER METADATA & CONDITIONAL FREE WATERMARK === */}
              <text
                x={contentX}
                y={footerY}
                fill={palette.mutedTextFill}
                fontFamily={palette.metaFont}
                fontSize={7.8}
                dominantBaseline="alphabetic"
              >
                {`${scene.name} · ${difficultyLabel}`}
              </text>

              {showFreeWatermark ? (
                <text
                  x={centerX}
                  y={footerY}
                  fill="#94A3B8"
                  fontFamily={palette.bodyFont}
                  fontSize={7.8}
                  fontWeight={400}
                  letterSpacing={0.4}
                  textAnchor="middle"
                  dominantBaseline="alphabetic"
                >
                  PrintReadyTool.com
                </text>
              ) : null}

              <text
                x={contentX + contentW}
                y={footerY}
                fill={palette.headingFill}
                fontFamily={palette.metaFont}
                fontSize={7.8}
                fontWeight={700}
                textAnchor="end"
                dominantBaseline="alphabetic"
              >
                {isAnswerKey
                  ? `Answer Key · Page ${pageNumber} of ${pageCount}`
                  : `Page ${pageNumber} of ${pageCount}`}
              </text>
            </svg>
          </div>
        );
      })}
    </>
  );
}
