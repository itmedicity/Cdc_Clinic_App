import React, { useMemo } from 'react';
import {
  USER_DENVER_TICKS,
  DENVER_AXIS_TICKS,
  DENVER_GRID_X_MIN,
  DENVER_GRID_X_MAX,
  DENVER_ITEMS,
  SECTORS_CONFIG,
  ageToPixelX,
  getDenverAgePct
} from './denverData';

/**
 * ==============================================================================
 * DenverChart.jsx - Production-Grade Vector SVG Denver II Assessment Chart
 * ==============================================================================
 * 
 * Architecture & Key Features:
 * 1. Pure SVG Canvas (viewBox="0 0 1440 960"):
 *    Zero pixelation or sub-pixel rounding blur across any zoom level.
 * 2. Non-Linear Piecewise Age Coordinate System:
 *    - Months 0 to 24 (high-density infant milestone spacing)
 *    - Years 3 to 6 (condensed developmental spacing)
 * 3. Exact 4-Coordinate Milestone Bars:
 *    - `start` (p25): Start of milestone bar (white portion begins)
 *    - `p50` (median): Needle tick mark on top edge of white portion
 *    - `blueStart` (p75): Boundary where white ends and cyan-blue portion begins
 *    - `end` / `blueEnd` (p90): End of milestone bar (blue portion ends)
 * 4. Crisp Vector Typography & Badges:
 *    - Footnote indicator numbers
 *    - "R" pass-by-report badges
 *    - In-bar vs adjacent vector labels
 * 5. Interactive Clinical Scoring:
 *    - Hover inspection tooltips
 *    - Click-to-score toggle (Pass 'P', Fail 'F', Refuse 'R', No Opportunity 'NO')
 *    - Dynamic Red Age Line with top/bottom marker badges
 * 6. Authentic Layout:
 *    - Percent of children passing legend
 *    - Sector labels in original order: Personal-Social, Fine Motor-Adaptive, Language, Gross Motor
 *    - Integrated Test Behavior matrix
 */

// SVG Viewport Constants
const SVG_WIDTH = 1440;
const SVG_HEIGHT = 960;
const AXIS_TOP_Y = 32;
const AXIS_BOTTOM_Y = 926;
const CHART_TOP_Y = 46;
const CHART_BOTTOM_Y = 914;
const CHART_LEFT_X = 113;
const CHART_RIGHT_X = 1383;

// Color Palette matching the official Denver II sheet
const COLORS = {
  background: '#FFFFFF',
  border: '#0F172A',
  gridLine: '#E2E8F0',
  year24Divider: '#64748B',
  whiteBarFill: '#FFFFFF',
  whiteBarStroke: '#0F172A',
  blueBarFill: '#70C8E8',
  blueBarStroke: '#0F172A',
  p50TickStroke: '#0F172A',
  ageLine: '#DC2626',
  passGreen: '#10B981',
  failRed: '#EF4444',
  refuseAmber: '#F59E0B',
  sectorText: '#0F172A',
  labelText: '#0F172A',
  reportBg: '#E0F2FE',
  reportText: '#0284C7'
};

export default function DenverChart({
  form = {},
  onToggleScore = () => {},
  onSetScore = () => {},
  onToggleBehaviorCheck = () => {},
  onInputChange = () => {},
  showAgeLine = true,
  ageMonths = '',
  interactive = true,
  customItems = null
}) {
  const rawAge = form?.ageMonths !== undefined && form?.ageMonths !== '' ? form?.ageMonths : ageMonths;
  const hasAge = rawAge !== null && rawAge !== undefined && rawAge !== '' && !isNaN(Number(rawAge)) && Number(rawAge) >= 0;
  const activeAge = hasAge ? Number(rawAge) : null;
  const items = customItems || DENVER_ITEMS;
  const scores = form.scores || {};

  // Calculate dynamic X coordinate for child's age
  const ageLineX = useMemo(() => {
    return hasAge && activeAge !== null ? ageToPixelX(activeAge) : 0;
  }, [activeAge, hasAge]);

  return (
    <div style={{ position: 'relative', width: '100%', overflowX: 'auto', backgroundColor: '#FFFFFF' }}>
      <svg
        viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
        style={{
          width: '100%',
          height: 'auto',
          display: 'block',
          fontFamily: "'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, sans-serif",
          shapeRendering: 'geometricPrecision',
          textRendering: 'geometricPrecision'
        }}
      >
        {/* Background Canvas */}
        <rect x="0" y="0" width={SVG_WIDTH} height={SVG_HEIGHT} fill={COLORS.background} />

        {/* Outer Chart Border */}
        <rect
          x={CHART_LEFT_X}
          y={CHART_TOP_Y}
          width={CHART_RIGHT_X - CHART_LEFT_X}
          height={CHART_BOTTOM_Y - CHART_TOP_Y}
          fill="none"
          stroke={COLORS.border}
          strokeWidth="1.5"
        />

        {/* ================================================================ */}
        {/* 1. VERTICAL GRID LINES (2, 4, 6, 9, 12, 15, 18, 24m & 3, 4, 5, 6y) */}
        {/* ================================================================ */}
        <g id="vertical-grid-lines">
          {USER_DENVER_TICKS.map((tick) => {
            if (tick.a === 0) return null;
            return (
              <line
                key={`grid-${tick.a}`}
                x1={tick.x}
                y1={CHART_TOP_Y}
                x2={tick.x}
                y2={CHART_BOTTOM_Y}
                stroke={COLORS.gridLine}
                strokeWidth="1"
              />
            );
          })}
        </g>

        {/* ================================================================ */}
        {/* 2. TOP & BOTTOM AGE AXES (Months 0-24 & Years 3-6)              */}
        {/* ================================================================ */}
        {/* Top Axis */}
        <g id="top-age-axis">
          {/* Top Axis Baseline */}
          <line
            x1={CHART_LEFT_X}
            y1={CHART_TOP_Y}
            x2={CHART_RIGHT_X}
            y2={CHART_TOP_Y}
            stroke={COLORS.border}
            strokeWidth="1.5"
          />
          {/* Header Labels */}
          <text x={CHART_LEFT_X - 10} y={AXIS_TOP_Y - 12} fontSize="11" fontWeight="800" textAnchor="end" fill={COLORS.border}>
            MONTHS
          </text>
          <text x={USER_DENVER_TICKS.find(t => t.a === 36)?.x || 1064} y={AXIS_TOP_Y - 12} fontSize="11" fontWeight="800" textAnchor="middle" fill={COLORS.border}>
            YEARS
          </text>

          {/* Ticks and Age Values */}
          {DENVER_AXIS_TICKS.map((tick) => {
            const xPos = ageToPixelX(tick.month);
            return (
              <g key={`top-tick-${tick.month}`}>
                <line
                  x1={xPos}
                  y1={CHART_TOP_Y - (tick.isMajor ? 8 : 4)}
                  x2={xPos}
                  y2={CHART_TOP_Y}
                  stroke={COLORS.border}
                  strokeWidth={tick.isMajor ? '1.5' : '1'}
                />
                {tick.label && (
                  <text
                    x={xPos}
                    y={CHART_TOP_Y - 12}
                    fontSize="10"
                    fontWeight="800"
                    textAnchor="middle"
                    fill={COLORS.border}
                  >
                    {tick.label}
                  </text>
                )}
              </g>
            );
          })}
        </g>

        {/* Bottom Axis */}
        <g id="bottom-age-axis">
          {/* Bottom Axis Baseline */}
          <line
            x1={CHART_LEFT_X}
            y1={CHART_BOTTOM_Y}
            x2={CHART_RIGHT_X}
            y2={CHART_BOTTOM_Y}
            stroke={COLORS.border}
            strokeWidth="1.5"
          />
          {/* Header Labels */}
          <text x={CHART_LEFT_X - 10} y={AXIS_BOTTOM_Y + 18} fontSize="11" fontWeight="800" textAnchor="end" fill={COLORS.border}>
            MONTHS
          </text>

          {/* Ticks and Age Values */}
          {DENVER_AXIS_TICKS.map((tick) => {
            const xPos = ageToPixelX(tick.month);
            return (
              <g key={`bottom-tick-${tick.month}`}>
                <line
                  x1={xPos}
                  y1={CHART_BOTTOM_Y}
                  x2={xPos}
                  y2={CHART_BOTTOM_Y + (tick.isMajor ? 8 : 4)}
                  stroke={COLORS.border}
                  strokeWidth={tick.isMajor ? '1.5' : '1'}
                />
                {tick.label && (
                  <text
                    x={xPos}
                    y={CHART_BOTTOM_Y + 20}
                    fontSize="10"
                    fontWeight="800"
                    textAnchor="middle"
                    fill={COLORS.border}
                  >
                    {tick.label}
                  </text>
                )}
              </g>
            );
          })}
        </g>

        {/* ================================================================ */}
        {/* 3. Y-AXIS SECTORS (Personal-Social, Fine Motor, Language, Gross)  */}
        {/* ================================================================ */}
        <g id="sector-headers">
          {/* Far Left Vertical Sector Labels */}
          {/* Sector 1: PERSONAL - SOCIAL */}
          <text
            x={28}
            y={240}
            transform="rotate(-90 28,240)"
            fontSize="13"
            fontWeight="900"
            letterSpacing="1px"
            textAnchor="middle"
            fill={COLORS.sectorText}
          >
            PERSONAL - SOCIAL
          </text>

          {/* Sector 2: FINE MOTOR - ADAPTIVE */}
          <text
            x={28}
            y={460}
            transform="rotate(-90 28,460)"
            fontSize="13"
            fontWeight="900"
            letterSpacing="1px"
            textAnchor="middle"
            fill={COLORS.sectorText}
          >
            FINE MOTOR - ADAPTIVE
          </text>

          {/* Sector 3: LANGUAGE */}
          <text
            x={28}
            y={670}
            transform="rotate(-90 28,670)"
            fontSize="13"
            fontWeight="900"
            letterSpacing="1px"
            textAnchor="middle"
            fill={COLORS.sectorText}
          >
            LANGUAGE
          </text>

          {/* Sector 4: GROSS MOTOR */}
          <text
            x={28}
            y={830}
            transform="rotate(-90 28,830)"
            fontSize="13"
            fontWeight="900"
            letterSpacing="1px"
            textAnchor="middle"
            fill={COLORS.sectorText}
          >
            GROSS MOTOR
          </text>
        </g>

        {/* Normative Population Percentages at Far Right (88% and 86%) */}
        <text x={1400} y={170} fontSize="10" fontWeight="900" fill="#64748B" textAnchor="start">
          86%
        </text>
        <text x={1400} y={270} fontSize="10" fontWeight="900" fill="#64748B" textAnchor="start">
          88%
        </text>

        {/* ================================================================ */}
        {/* 4. PERCENT OF CHILDREN PASSING LEGEND BOX                        */}
        {/* ================================================================ */}
        <g id="passing-percentage-legend" transform="translate(145, 62)">
          <text x={65} y={0} fontSize="8.5" fontWeight="700" fill="#0F172A" textAnchor="middle">
            Percent of children passing
          </text>
          <text x={0} y={12} fontSize="8" fontWeight="800" fill="#0F172A" textAnchor="start">25</text>
          <text x={42} y={12} fontSize="8" fontWeight="800" fill="#0F172A" textAnchor="middle">50</text>
          <text x={84} y={12} fontSize="8" fontWeight="800" fill="#0F172A" textAnchor="middle">75</text>
          <text x={126} y={12} fontSize="8" fontWeight="800" fill="#0F172A" textAnchor="end">90</text>

          {/* Sample Bar Container */}
          <g transform="translate(0, 16)">
            {/* White portion (25% to 75%) */}
            <rect x="0" y="0" width="84" height="15" fill={COLORS.whiteBarFill} stroke={COLORS.border} strokeWidth="1" />
            {/* Blue portion (75% to 90%) */}
            <rect x="84" y="0" width="42" height="15" fill={COLORS.blueBarFill} stroke={COLORS.border} strokeWidth="1" />
            {/* 50% Median needle tick */}
            <line x1="42" y1="0" x2="42" y2="4" stroke={COLORS.border} strokeWidth="1.5" />
            {/* Sample Label inside white box */}
            <text x="42" y="11" fontSize="7.5" fontWeight="800" textAnchor="middle" fill="#0F172A">
              TEST ITEM
            </text>
          </g>

          {/* Explanatory Annotations */}
          <text x="-12" y="22" fontSize="6.5" fontWeight="700" fill="#0F172A" textAnchor="end">
            May pass by report ➔
          </text>
          <rect x="-10" y="24" width="8" height="8" fill={COLORS.reportBg} stroke={COLORS.reportText} strokeWidth="0.5" />
          <text x="-6" y="30.5" fontSize="6.5" fontWeight="900" fill={COLORS.reportText} textAnchor="middle">R</text>

          <text x="-12" y="36" fontSize="6.5" fontWeight="700" fill="#0F172A" textAnchor="end">
            Footnote no. ➔
          </text>
          <rect x="-10" y="38" width="8" height="8" fill="#F1F5F9" stroke="#64748B" strokeWidth="0.5" />
          <text x="-6" y="44.5" fontSize="6.5" fontWeight="900" fill="#64748B" textAnchor="middle">1</text>
          <text x="-12" y="47" fontSize="5.5" fontWeight="600" fill="#64748B" textAnchor="end">
            (See back of form)
          </text>
        </g>

        {/* ================================================================ */}
        {/* 5. TEST BEHAVIOR TABLE (Bottom Right: 24m to 72m)                */}
        {/* ================================================================ */}
        <g id="test-behavior-table" transform="translate(970, 640)">
          {/* Table Container Box */}
          <rect x="0" y="0" width="370" height="260" fill="#FFFFFF" stroke={COLORS.border} strokeWidth="1.5" />
          <text x="185" y="22" fontSize="13" fontWeight="900" textAnchor="middle" fill={COLORS.border}>
            TEST BEHAVIOR
          </text>
          <text x="10" y="38" fontSize="8" fontWeight="600" fill="#475569">
            (Check boxes for 1st, 2nd, or 3rd test)
          </text>

          {/* Test Columns 1, 2, 3 Header */}
          <text x="280" y="38" fontSize="9" fontWeight="800" textAnchor="middle" fill={COLORS.border}>1</text>
          <text x="310" y="38" fontSize="9" fontWeight="800" textAnchor="middle" fill={COLORS.border}>2</text>
          <text x="340" y="38" fontSize="9" fontWeight="800" textAnchor="middle" fill={COLORS.border}>3</text>

          {/* Behavior Categories */}
          {[
            {
              categoryKey: 'typical',
              label: 'Typical',
              options: [
                { key: 'yes', label: 'Yes' },
                { key: 'no', label: 'No' }
              ]
            },
            {
              categoryKey: 'compliance',
              label: 'Compliance (See Note 31)',
              options: [
                { key: 'always', label: 'Always Complies' },
                { key: 'usually', label: 'Usually Complies' },
                { key: 'rarely', label: 'Rarely Complies' }
              ]
            },
            {
              categoryKey: 'interestInSurroundings',
              label: 'Interest in Surroundings',
              options: [
                { key: 'alert', label: 'Alert' },
                { key: 'somewhatDisinterested', label: 'Somewhat Disinterested' },
                { key: 'seriouslyDisinterested', label: 'Seriously Disinterested' }
              ]
            },
            {
              categoryKey: 'fearfulness',
              label: 'Fearfulness',
              options: [
                { key: 'none', label: 'None' },
                { key: 'mild', label: 'Mild' },
                { key: 'extreme', label: 'Extreme' }
              ]
            },
            {
              categoryKey: 'attentionSpan',
              label: 'Attention Span',
              options: [
                { key: 'appropriate', label: 'Appropriate' },
                { key: 'somewhatDistractable', label: 'Somewhat Distractable' },
                { key: 'veryDistractable', label: 'Very Distractable' }
              ]
            }
          ].map((cat, catIdx) => {
            const startY = 46 + catIdx * 42;
            return (
              <g key={cat.label}>
                <line x1="0" y1={startY} x2="370" y2={startY} stroke="#CBD5E1" strokeWidth="0.8" />
                <text x="10" y={startY + 12} fontSize="8.5" fontWeight="800" fill={COLORS.border}>
                  {cat.label}
                </text>
                {cat.options.map((opt, sIdx) => {
                  const rowY = startY + 14 + sIdx * 9;
                  return (
                    <g key={opt.key}>
                      <text x="18" y={rowY + 7} fontSize="7" fontWeight="600" fill="#334155">
                        {opt.label}
                      </text>
                      {/* Checkboxes 1, 2, 3 */}
                      {[0, 1, 2].map(colIdx => {
                        const isChecked = Boolean(form?.behaviorMatrix?.[cat.categoryKey]?.[opt.key]?.[colIdx]);
                        return (
                          <g
                            key={`chk-${cat.categoryKey}-${opt.key}-${colIdx}`}
                            style={{ cursor: interactive ? 'pointer' : 'default' }}
                            onClick={() => {
                              if (!interactive) return;
                              onToggleBehaviorCheck(cat.categoryKey, opt.key, colIdx);
                              if (cat.categoryKey === 'compliance' && colIdx === 0 && onInputChange) {
                                onInputChange('compliance', opt.label);
                              }
                            }}
                          >
                            <rect
                              x={240 + (colIdx + 1) * 30}
                              y={rowY}
                              width="24"
                              height="8.5"
                              fill={isChecked ? '#0284C7' : '#FFFFFF'}
                              stroke={COLORS.border}
                              strokeWidth="0.6"
                            />
                            {isChecked && (
                              <text
                                x={240 + (colIdx + 1) * 30 + 12}
                                y={rowY + 6.8}
                                fontSize="7"
                                fontWeight="900"
                                fill="#FFFFFF"
                                textAnchor="middle"
                              >
                                ✓
                              </text>
                            )}
                          </g>
                        );
                      })}
                    </g>
                  );
                })}
              </g>
            );
          })}
        </g>

        {/* ================================================================ */}
        {/* 6. ALL 125 DEVELOPMENTAL MILESTONE BARS                          */}
        {/* ================================================================ */}
        <g id="milestone-bars">
          {items.map((item) => {
            // Milestone Bar Exact Boundaries
            const startX = item.startPx || ageToPixelX(item.p25);
            const p50X = item.medianPx || ageToPixelX(item.p50);
            const blueStartX = item.p75Px || ageToPixelX(item.p75);
            const endX = item.endPx || ageToPixelX(item.p90);

            // Bar dimensions
            const whiteWidth = Math.max(1, blueStartX - startX);
            const blueWidth = Math.max(1, endX - blueStartX);
            const totalWidth = whiteWidth + blueWidth;
            const barHeight = 11;

            // Vertical positioning (mapped from calibrated Y-levels)
            // Denver sheet height is 22.8 cm, mapped to active chart height (914 - 46 = 868 px)
            const itemYCm = item.yCm !== undefined ? item.yCm : 10;
            const barY = +(CHART_BOTTOM_Y - (itemYCm / 22.8) * (CHART_BOTTOM_Y - CHART_TOP_Y) - (barHeight / 2)).toFixed(1);

            // Scoring state
            const score = scores[item.id] || 'NO';
            const ageNum = Number(ageMonths) || 0;
            const p75 = Number(item.p75 || 0);
            const p90 = Number(item.p90 || 0);
            let statusColor = null;
            if (score === 'P') {
              statusColor = COLORS.passGreen;
            } else if (score === 'F' || score === 'R') {
              if (ageNum > p90) {
                statusColor = COLORS.failRed;
              } else if (ageNum >= p75 && ageNum <= p90) {
                statusColor = '#0284C7';
              } else {
                statusColor = score === 'F' ? COLORS.failRed : COLORS.refuseAmber;
              }
            }

            // Label placement logic: In-bar vs Adjacent outside
            const isWideEnough = whiteWidth >= 45 && totalWidth >= 65;
            const isLabelLeft = startX >= 550;

            return (
              <g
                key={item.id}
                id={`milestone-${item.id}`}
                style={{ cursor: interactive ? 'pointer' : 'default' }}
                onClick={() => interactive && onToggleScore(item.id)}
              >
                {/* 6a. Adjacent Outside Label (for infant & narrow bars) */}
                {!isWideEnough && (
                  <g>
                    <text
                      x={isLabelLeft ? startX - 4 : endX + 4}
                      y={barY + 8}
                      fontSize="6.8"
                      fontWeight="800"
                      textAnchor={isLabelLeft ? 'end' : 'start'}
                      fill={COLORS.labelText}
                    >
                      {item.report ? 'R ' : ''}
                      {item.footnote ? `${item.footnote} ` : ''}
                      {item.name}
                      {item.id === 'gm_3' ? ' ➔' : ''}
                    </text>
                  </g>
                )}

                {/* 6b. White Portion of Milestone Bar (p25 to p75) */}
                <rect
                  x={startX}
                  y={barY}
                  width={whiteWidth}
                  height={barHeight}
                  fill={COLORS.whiteBarFill}
                  stroke={statusColor || COLORS.whiteBarStroke}
                  strokeWidth={statusColor ? '1.5' : '1'}
                />

                {/* 6c. Blue Portion of Milestone Bar (p75 to p90) */}
                <rect
                  x={blueStartX}
                  y={barY}
                  width={blueWidth}
                  height={barHeight}
                  fill={COLORS.blueBarFill}
                  stroke={statusColor || COLORS.blueBarStroke}
                  strokeWidth={statusColor ? '1.5' : '1'}
                />

                {/* 6d. 50% Median Needle Tick Mark */}
                <line
                  x1={p50X}
                  y1={barY}
                  x2={p50X}
                  y2={barY + 3.5}
                  stroke={COLORS.p50TickStroke}
                  strokeWidth="1.2"
                />

                {/* 6e. Pass by Report 'R' Indicator Badge */}
                {item.report && isWideEnough && (
                  <g transform={`translate(${startX + 1.5}, ${barY + 1.5})`}>
                    <rect width="7.5" height="8" fill={COLORS.reportBg} stroke={COLORS.reportText} strokeWidth="0.5" rx="0.5" />
                    <text x="3.75" y="6.2" fontSize="5.5" fontWeight="900" fill={COLORS.reportText} textAnchor="middle">
                      R
                    </text>
                  </g>
                )}

                {/* 6f. Footnote Number Badge */}
                {item.footnote && isWideEnough && (
                  <text
                    x={startX + (item.report ? 11 : 3)}
                    y={barY + 7.5}
                    fontSize="5.8"
                    fontWeight="900"
                    fill="#64748B"
                  >
                    {item.footnote}
                  </text>
                )}

                {/* 6g. In-Bar Label (for sufficiently wide milestone bars) */}
                {isWideEnough && (
                  <text
                    x={startX + (item.report ? 18 : 6) + (item.footnote ? 8 : 0)}
                    y={barY + 8}
                    fontSize="6.8"
                    fontWeight="800"
                    fill={COLORS.labelText}
                    style={{ pointerEvents: 'none', letterSpacing: '-0.1px' }}
                  >
                    {item.name}
                  </text>
                )}

                {/* 6h. Interactive Score Status Badge */}
                {score !== 'NO' && (
                  <circle
                    cx={endX + 7}
                    cy={barY + 5.5}
                    r="4"
                    fill={statusColor}
                  />
                )}
              </g>
            );
          })}
        </g>

        {/* ================================================================ */}
        {/* 7. DYNAMIC VERTICAL RED AGE LINE                                */}
        {/* ================================================================ */}
        {showAgeLine && hasAge && (
          <g id="dynamic-age-line">
            {/* Red Vertical Guideline */}
            <line
              x1={ageLineX}
              y1={CHART_TOP_Y - 8}
              x2={ageLineX}
              y2={CHART_BOTTOM_Y + 8}
              stroke={COLORS.ageLine}
              strokeWidth="2"
              strokeDasharray="4 2"
            />

            {/* Top Age Badge */}
            <rect
              x={ageLineX - 22}
              y={CHART_TOP_Y - 24}
              width="44"
              height="16"
              fill={COLORS.ageLine}
              rx="3"
            />
            <text
              x={ageLineX}
              y={CHART_TOP_Y - 12}
              fontSize="9"
              fontWeight="900"
              fill="#FFFFFF"
              textAnchor="middle"
            >
              {activeAge} mo
            </text>

            {/* Bottom Age Badge */}
            <rect
              x={ageLineX - 22}
              y={CHART_BOTTOM_Y + 8}
              width="44"
              height="16"
              fill={COLORS.ageLine}
              rx="3"
            />
            <text
              x={ageLineX}
              y={CHART_BOTTOM_Y + 20}
              fontSize="9"
              fontWeight="900"
              fill="#FFFFFF"
              textAnchor="middle"
            >
              {activeAge} mo
            </text>
          </g>
        )}
      </svg>
    </div>
  );
}

