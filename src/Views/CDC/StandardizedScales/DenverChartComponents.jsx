import React from 'react';
import { Box, Typography } from '@mui/joy';
import {
  SECTORS_CONFIG, DENVER_AXIS_TICKS, TOTAL_CHART_ROWS,
  getDenverAgePct
} from './denverData';

export const ageToX = (ageInMonths) => {
  return getDenverAgePct(ageInMonths);
};

export const calculateItemBarCoordinates = (item) => {
  const left = ageToX(item.p25);
  const right = ageToX(item.p90);
  const width = +(right - left).toFixed(4);

  const p50X = ageToX(item.p50);
  const p75X = ageToX(item.p75);

  const whiteWidth = +(p75X - left).toFixed(4);
  const whiteRatio = width > 0 ? +((whiteWidth / width) * 100).toFixed(2) : 0;
  const p50TickRatio = whiteWidth > 0 ? +(((p50X - left) / whiteWidth) * 100).toFixed(2) : 0;
  const isWideEnoughForInBar = whiteWidth >= 4.0 && width >= 5.5;
  const isLabelOnLeft = left >= 38;

  return {
    left,
    right,
    width,
    p50X,
    p75X,
    whiteRatio,
    p50TickRatio,
    isWideEnoughForInBar,
    isLabelOnLeft
  };
};

/**
 * 1. DenverFormHeader - Header with Examiner, Date, Name, Birthdate, ID No.
 */
export function DenverFormHeader({ form, onInputChange }) {
  return (
    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', pb: 1.5, borderBottom: '2px solid #0F172A', flexWrap: 'wrap', gap: 2 }}>
      {/* Title */}
      <Box>
        <Typography sx={{ fontSize: { xs: '1.8rem', sm: '2.4rem' }, fontWeight: 900, letterSpacing: '-0.5px', color: '#0F172A', lineHeight: 1 }}>
          DENVER II
        </Typography>
        <Typography sx={{ fontSize: '0.65rem', fontWeight: 600, color: '#64748B', mt: 0.5 }}>
          DEVELOPMENTAL SCREENING TEST
        </Typography>
      </Box>

      {/* Header Fields in 2 Columns */}
      <Box sx={{ display: 'flex', gap: { xs: 2, sm: 4 }, flexWrap: 'wrap' }}>
        {/* Column 1: Examiner & Date */}
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1 }}>
            <Typography sx={{ fontSize: '0.75rem', fontWeight: 700, minWidth: 65, color: '#0F172A' }}>Examiner:</Typography>
            <input
              type="text"
              placeholder="Clinician / Examiner"
              value={form.examinerName}
              onChange={e => onInputChange('examinerName', e.target.value)}
              style={{
                border: 'none',
                borderBottom: '1px solid #0F172A',
                outline: 'none',
                fontSize: '0.8rem',
                fontWeight: 700,
                width: '140px',
                backgroundColor: 'transparent',
                color: '#0F172A'
              }}
            />
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1 }}>
            <Typography sx={{ fontSize: '0.75rem', fontWeight: 700, minWidth: 65, color: '#0F172A' }}>Date:</Typography>
            <input
              type="date"
              value={form.date}
              onChange={e => onInputChange('date', e.target.value)}
              style={{
                border: 'none',
                borderBottom: '1px solid #0F172A',
                outline: 'none',
                fontSize: '0.8rem',
                fontWeight: 700,
                width: '140px',
                backgroundColor: 'transparent',
                color: '#0F172A'
              }}
            />
          </Box>
        </Box>

        {/* Column 2: Name, Birthdate, ID No */}
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1 }}>
            <Typography sx={{ fontSize: '0.75rem', fontWeight: 700, minWidth: 65, color: '#0F172A' }}>Name:</Typography>
            <input
              type="text"
              placeholder="Child's Full Name"
              value={form.name}
              onChange={e => onInputChange('name', e.target.value)}
              style={{
                border: 'none',
                borderBottom: '1px solid #0F172A',
                outline: 'none',
                fontSize: '0.8rem',
                fontWeight: 800,
                width: '150px',
                backgroundColor: 'transparent',
                color: '#0F172A'
              }}
            />
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1 }}>
            <Typography sx={{ fontSize: '0.75rem', fontWeight: 700, minWidth: 65, color: '#0F172A' }}>Birthdate:</Typography>
            <input
              type="date"
              value={form.dob}
              readOnly
              style={{
                border: 'none',
                borderBottom: '1px solid #0F172A',
                outline: 'none',
                fontSize: '0.8rem',
                fontWeight: 700,
                width: '150px',
                backgroundColor: 'transparent',
                color: '#0F172A'
              }}
            />
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1 }}>
            <Typography sx={{ fontSize: '0.75rem', fontWeight: 700, minWidth: 65, color: '#0F172A' }}>ID No.:</Typography>
            <input
              type="text"
              placeholder="MRD / Patient No."
              value={form.mrdNo}
              onChange={e => onInputChange('mrdNo', e.target.value)}
              style={{
                border: 'none',
                borderBottom: '1px solid #0F172A',
                outline: 'none',
                fontSize: '0.8rem',
                fontWeight: 800,
                width: '150px',
                backgroundColor: 'transparent',
                color: '#0F172A'
              }}
            />
          </Box>
        </Box>
      </Box>
    </Box>
  );
}


/**
 * 2. AgeAxis - Standardized age scale rendered at top and bottom of chart.
 */
export function AgeAxis({ isTop = true }) {
  return (
    <Box
      sx={{
        position: 'relative',
        height: 38,
        bgcolor: '#FFFFFF',
        pl: '48px',
        pr: 0,
        ...(isTop ? { borderBottom: '2px solid #0F172A' } : { borderTop: '2px solid #0F172A' })
      }}
    >
      <Box sx={{ position: 'relative', width: '100%', height: '100%' }}>
        {/* MONTHS Unit Label at origin (0 months) */}
        <Typography
          sx={{
            position: 'absolute',
            ...(isTop ? { top: 3 } : { bottom: 3 }),
            left: 0,
            fontSize: '0.64rem',
            fontWeight: 900,
            letterSpacing: '0.5px',
            color: '#0F172A',
            lineHeight: 1
          }}
        >
          MONTHS
        </Typography>

        {/* YEARS Unit Label starting at 24 months (66.67%) */}
        <Typography
          sx={{
            position: 'absolute',
            ...(isTop ? { top: 3 } : { bottom: 3 }),
            left: `${ageToX(24)}%`,
            transform: 'translateX(6px)',
            fontSize: '0.64rem',
            fontWeight: 900,
            letterSpacing: '0.5px',
            color: '#0F172A',
            lineHeight: 1
          }}
        >
          YEARS
        </Typography>

        {/* Ticks and Age Numbers */}
        {DENVER_AXIS_TICKS.map((t, idx) => {
          const pct = ageToX(t.month);
          return (
            <Box
              key={`${isTop ? 'top' : 'bot'}_tick_${idx}`}
              sx={{
                position: 'absolute',
                left: `${pct}%`,
                ...(isTop ? { bottom: 0 } : { top: 0 }),
                transform: 'translateX(-50%)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                zIndex: 3
              }}
            >
              {isTop && t.label && (
                <Typography sx={{ fontSize: '0.68rem', fontWeight: 900, color: '#0F172A', mb: '2px', lineHeight: 1 }}>
                  {t.label}
                </Typography>
              )}
              <Box
                sx={{
                  width: t.isMajor ? '1.5px' : '1px',
                  height: t.isMajor ? 10 : 5,
                  bgcolor: '#0F172A'
                }}
              />
              {!isTop && t.label && (
                <Typography sx={{ fontSize: '0.68rem', fontWeight: 900, color: '#0F172A', mt: '2px', lineHeight: 1 }}>
                  {t.label}
                </Typography>
              )}
            </Box>
          );
        })}
      </Box>
    </Box>
  );
}


/**
 * 3. DevelopmentalCategoryLabels - Vertical sector labels positioned on left edge.
 */
export function DevelopmentalCategoryLabels() {
  return (
    <Box
      sx={{
        width: '44px',
        minWidth: '44px',
        borderRight: '2px solid #0F172A',
        position: 'relative',
        height: '100%',
        bgcolor: '#FFFFFF',
        userSelect: 'none'
      }}
    >
      {SECTORS_CONFIG.map(sec => {
        const topPct = sec.topPct !== undefined ? sec.topPct : ((sec.labelStartRow / TOTAL_CHART_ROWS) * 100);
        const heightPct = sec.heightPct !== undefined ? sec.heightPct : (((sec.labelEndRow - sec.labelStartRow + 1) / TOTAL_CHART_ROWS) * 100);
        return (
          <Box
            key={`sec_label_${sec.key}`}
            sx={{
              position: 'absolute',
              top: `${topPct}%`,
              height: `${heightPct}%`,
              left: 0,
              right: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              p: 0.2
            }}
          >
            <Typography
              sx={{
                fontWeight: 900,
                color: '#0F172A',
                letterSpacing: '0.8px',
                fontSize: '0.62rem',
                textTransform: 'uppercase',
                writingMode: 'vertical-rl',
                transform: 'rotate(180deg)',
                whiteSpace: 'nowrap',
                textAlign: 'center'
              }}
            >
              {sec.title}
            </Typography>
          </Box>
        );
      })}
    </Box>
  );
}

/**
 * 4. PassingPercentageLegend - Percent of children passing legend box (Top Left, 0-6m, Y=17.5 to 21.8cm).
 */
export function PassingPercentageLegend() {
  const topPct = +(((22.8 - 21.8) / 22.8) * 100).toFixed(2); // 4.39%
  const widthPct = +(((433 - 113) / 1270) * 100).toFixed(2); // ~25.2% (0 to 6 months)
  return (
    <Box
      sx={{
        position: 'absolute',
        top: `${topPct}%`,
        left: '1%',
        width: `${widthPct}%`,
        maxWidth: '225px',
        zIndex: 10,
        bgcolor: '#FFFFFF',
        border: '1.5px solid #0F172A',
        p: 0.8,
        borderRadius: 0,
        boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
        pointerEvents: 'none'
      }}
    >
      <Typography sx={{ fontSize: '0.58rem', fontWeight: 800, textAlign: 'center', mb: 0.3, color: '#0F172A' }}>
        Percent of children passing
      </Typography>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', px: 0.5, fontSize: '0.55rem', fontWeight: 800, color: '#0F172A', mb: '2px' }}>
        <span>25</span>
        <span>50</span>
        <span>75</span>
        <span>90</span>
      </Box>
      <Box sx={{ display: 'flex', height: 14, border: '1px solid #0F172A', mb: 0.5 }}>
        <Box sx={{ width: '75%', bgcolor: '#FFFFFF', position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Box sx={{ position: 'absolute', left: '50%', top: 0, bottom: 0, width: '1px', bgcolor: '#0F172A' }} />
          <Typography sx={{ fontSize: '0.52rem', fontWeight: 900, color: '#0F172A', zIndex: 1 }}>
            TEST ITEM
          </Typography>
        </Box>
        <Box sx={{ width: '25%', bgcolor: '#70C8E8', borderLeft: '1px solid #0F172A' }} />
      </Box>
      <Typography sx={{ fontSize: '0.52rem', color: '#334155', lineHeight: 1.25 }}>
        May pass by report → <b>R</b><br />
        Footnote no. → <b>1</b><br />
        <span style={{ fontSize: '0.48rem', color: '#64748B' }}>(See back of form)</span>
      </Typography>
    </Box>
  );
}

/**
 * 5. TestBehaviorTable - Lower-Right table for behavioral checks across tests 1, 2, 3 (24m-72m, below Gross Motor).
 */
export function TestBehaviorTable({ form, onToggleBehaviorCheck, onInputChange }) {
  const topPct = +(((22.8 - 7.3) / 22.8) * 100).toFixed(2); // 67.98% (Level 7.3)
  return (
    <Box
      sx={{
        position: 'absolute',
        top: `${topPct}%`,
        left: `${ageToX(24)}%`,
        right: '4px',
        bottom: '4px',
        border: '1.5px solid #0F172A',
        bgcolor: '#FFFFFF',
        p: 1.2,
        borderRadius: 0,
        zIndex: 10,
        boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between'
      }}
    >
      <Box>
        <Typography sx={{ fontSize: '0.78rem', fontWeight: 900, textAlign: 'center', color: '#0F172A', textTransform: 'uppercase', letterSpacing: '0.5px', lineHeight: 1.1 }}>
          TEST BEHAVIOR
        </Typography>
        <Typography sx={{ fontSize: '0.58rem', color: '#475569', textAlign: 'center', mb: 0.6 }}>
          (Check boxes for 1st, 2nd, or 3rd test)
        </Typography>

        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.68rem', lineHeight: 1.15 }}>
          <thead>
            <tr style={{ borderBottom: '1px solid #0F172A' }}>
              <th style={{ textAlign: 'left', padding: '2px 0', fontSize: '0.65rem', fontWeight: 800 }}>Category</th>
              <th style={{ textAlign: 'center', width: '22px', fontSize: '0.65rem' }}>1</th>
              <th style={{ textAlign: 'center', width: '22px', fontSize: '0.65rem' }}>2</th>
              <th style={{ textAlign: 'center', width: '22px', fontSize: '0.65rem' }}>3</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td colSpan={4} style={{ fontWeight: 800, paddingTop: '3px', fontSize: '0.65rem' }}>Typical</td>
            </tr>
            <tr>
              <td style={{ paddingLeft: '6px' }}>Yes</td>
              {[0, 1, 2].map(cIdx => (
                <td key={`typ_yes_${cIdx}`} style={{ textAlign: 'center' }}>
                  <input
                    type="checkbox"
                    checked={form.behaviorMatrix.typical.yes[cIdx]}
                    onChange={() => onToggleBehaviorCheck('typical', 'yes', cIdx)}
                    style={{ cursor: 'pointer', margin: 0 }}
                  />
                </td>
              ))}
            </tr>
            <tr>
              <td style={{ paddingLeft: '6px' }}>No</td>
              {[0, 1, 2].map(cIdx => (
                <td key={`typ_no_${cIdx}`} style={{ textAlign: 'center' }}>
                  <input
                    type="checkbox"
                    checked={form.behaviorMatrix.typical.no[cIdx]}
                    onChange={() => onToggleBehaviorCheck('typical', 'no', cIdx)}
                    style={{ cursor: 'pointer', margin: 0 }}
                  />
                </td>
              ))}
            </tr>

            <tr>
              <td colSpan={4} style={{ fontWeight: 800, paddingTop: '3px', fontSize: '0.65rem' }}>Compliance (See Note 31)</td>
            </tr>
            <tr>
              <td style={{ paddingLeft: '6px' }}>Always Complies</td>
              {[0, 1, 2].map(cIdx => (
                <td key={`comp_alw_${cIdx}`} style={{ textAlign: 'center' }}>
                  <input
                    type="checkbox"
                    checked={form.behaviorMatrix.compliance.always[cIdx]}
                    onChange={() => {
                      onToggleBehaviorCheck('compliance', 'always', cIdx);
                      if (cIdx === 0) onInputChange('compliance', 'Always Complies');
                    }}
                    style={{ cursor: 'pointer', margin: 0 }}
                  />
                </td>
              ))}
            </tr>
            <tr>
              <td style={{ paddingLeft: '6px' }}>Usually Complies</td>
              {[0, 1, 2].map(cIdx => (
                <td key={`comp_usu_${cIdx}`} style={{ textAlign: 'center' }}>
                  <input
                    type="checkbox"
                    checked={form.behaviorMatrix.compliance.usually[cIdx]}
                    onChange={() => {
                      onToggleBehaviorCheck('compliance', 'usually', cIdx);
                      if (cIdx === 0) onInputChange('compliance', 'Usually Complies');
                    }}
                    style={{ cursor: 'pointer', margin: 0 }}
                  />
                </td>
              ))}
            </tr>
            <tr>
              <td style={{ paddingLeft: '6px' }}>Rarely Complies</td>
              {[0, 1, 2].map(cIdx => (
                <td key={`comp_rar_${cIdx}`} style={{ textAlign: 'center' }}>
                  <input
                    type="checkbox"
                    checked={form.behaviorMatrix.compliance.rarely[cIdx]}
                    onChange={() => {
                      onToggleBehaviorCheck('compliance', 'rarely', cIdx);
                      if (cIdx === 0) onInputChange('compliance', 'Rarely Complies');
                    }}
                    style={{ cursor: 'pointer', margin: 0 }}
                  />
                </td>
              ))}
            </tr>

            <tr>
              <td colSpan={4} style={{ fontWeight: 800, paddingTop: '3px', fontSize: '0.65rem' }}>Interest in Surroundings</td>
            </tr>
            <tr>
              <td style={{ paddingLeft: '6px' }}>Alert</td>
              {[0, 1, 2].map(cIdx => (
                <td key={`int_alt_${cIdx}`} style={{ textAlign: 'center' }}>
                  <input
                    type="checkbox"
                    checked={form.behaviorMatrix.interest.alert[cIdx]}
                    onChange={() => {
                      onToggleBehaviorCheck('interest', 'alert', cIdx);
                      if (cIdx === 0) onInputChange('interest', 'Alert');
                    }}
                    style={{ cursor: 'pointer', margin: 0 }}
                  />
                </td>
              ))}
            </tr>
            <tr>
              <td style={{ paddingLeft: '6px' }}>Somewhat Disinterested</td>
              {[0, 1, 2].map(cIdx => (
                <td key={`int_som_${cIdx}`} style={{ textAlign: 'center' }}>
                  <input
                    type="checkbox"
                    checked={form.behaviorMatrix.interest.somewhat[cIdx]}
                    onChange={() => {
                      onToggleBehaviorCheck('interest', 'somewhat', cIdx);
                      if (cIdx === 0) onInputChange('interest', 'Somewhat Disinterested');
                    }}
                    style={{ cursor: 'pointer', margin: 0 }}
                  />
                </td>
              ))}
            </tr>
            <tr>
              <td style={{ paddingLeft: '6px' }}>Seriously Disinterested</td>
              {[0, 1, 2].map(cIdx => (
                <td key={`int_ser_${cIdx}`} style={{ textAlign: 'center' }}>
                  <input
                    type="checkbox"
                    checked={form.behaviorMatrix.interest.seriously[cIdx]}
                    onChange={() => {
                      onToggleBehaviorCheck('interest', 'seriously', cIdx);
                      if (cIdx === 0) onInputChange('interest', 'Seriously Disinterested');
                    }}
                    style={{ cursor: 'pointer', margin: 0 }}
                  />
                </td>
              ))}
            </tr>

            <tr>
              <td colSpan={4} style={{ fontWeight: 800, paddingTop: '3px', fontSize: '0.65rem' }}>Fearfulness</td>
            </tr>
            <tr>
              <td style={{ paddingLeft: '6px' }}>None</td>
              {[0, 1, 2].map(cIdx => (
                <td key={`fear_non_${cIdx}`} style={{ textAlign: 'center' }}>
                  <input
                    type="checkbox"
                    checked={form.behaviorMatrix.fearfulness.none[cIdx]}
                    onChange={() => {
                      onToggleBehaviorCheck('fearfulness', 'none', cIdx);
                      if (cIdx === 0) onInputChange('fearfulness', 'None');
                    }}
                    style={{ cursor: 'pointer', margin: 0 }}
                  />
                </td>
              ))}
            </tr>
            <tr>
              <td style={{ paddingLeft: '6px' }}>Mild</td>
              {[0, 1, 2].map(cIdx => (
                <td key={`fear_mil_${cIdx}`} style={{ textAlign: 'center' }}>
                  <input
                    type="checkbox"
                    checked={form.behaviorMatrix.fearfulness.mild[cIdx]}
                    onChange={() => {
                      onToggleBehaviorCheck('fearfulness', 'mild', cIdx);
                      if (cIdx === 0) onInputChange('fearfulness', 'Mild');
                    }}
                    style={{ cursor: 'pointer', margin: 0 }}
                  />
                </td>
              ))}
            </tr>
            <tr>
              <td style={{ paddingLeft: '6px' }}>Extreme</td>
              {[0, 1, 2].map(cIdx => (
                <td key={`fear_ext_${cIdx}`} style={{ textAlign: 'center' }}>
                  <input
                    type="checkbox"
                    checked={form.behaviorMatrix.fearfulness.extreme[cIdx]}
                    onChange={() => {
                      onToggleBehaviorCheck('fearfulness', 'extreme', cIdx);
                      if (cIdx === 0) onInputChange('fearfulness', 'Extreme');
                    }}
                    style={{ cursor: 'pointer', margin: 0 }}
                  />
                </td>
              ))}
            </tr>

            <tr>
              <td colSpan={4} style={{ fontWeight: 800, paddingTop: '3px', fontSize: '0.65rem' }}>Attention Span</td>
            </tr>
            <tr>
              <td style={{ paddingLeft: '6px' }}>Appropriate</td>
              {[0, 1, 2].map(cIdx => (
                <td key={`att_app_${cIdx}`} style={{ textAlign: 'center' }}>
                  <input
                    type="checkbox"
                    checked={form.behaviorMatrix.attention.appropriate[cIdx]}
                    onChange={() => {
                      onToggleBehaviorCheck('attention', 'appropriate', cIdx);
                      if (cIdx === 0) onInputChange('attention', 'Appropriate');
                    }}
                    style={{ cursor: 'pointer', margin: 0 }}
                  />
                </td>
              ))}
            </tr>
            <tr>
              <td style={{ paddingLeft: '6px' }}>Somewhat Distractable</td>
              {[0, 1, 2].map(cIdx => (
                <td key={`att_som_${cIdx}`} style={{ textAlign: 'center' }}>
                  <input
                    type="checkbox"
                    checked={form.behaviorMatrix.attention.somewhat[cIdx]}
                    onChange={() => {
                      onToggleBehaviorCheck('attention', 'somewhat', cIdx);
                      if (cIdx === 0) onInputChange('attention', 'Somewhat Distractable');
                    }}
                    style={{ cursor: 'pointer', margin: 0 }}
                  />
                </td>
              ))}
            </tr>
            <tr>
              <td style={{ paddingLeft: '6px' }}>Very Distractable</td>
              {[0, 1, 2].map(cIdx => (
                <td key={`att_ver_${cIdx}`} style={{ textAlign: 'center' }}>
                  <input
                    type="checkbox"
                    checked={form.behaviorMatrix.attention.very[cIdx]}
                    onChange={() => {
                      onToggleBehaviorCheck('attention', 'very', cIdx);
                      if (cIdx === 0) onInputChange('attention', 'Very Distractable');
                    }}
                    style={{ cursor: 'pointer', margin: 0 }}
                  />
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </Box>
    </Box>
  );
}


/**
 * 6. DevelopmentalItemBar - Single test item milestone bar with white/cyan portions and in-bar label.
 */
export function DevelopmentalItemBar({ item, score, onToggleScore, onSetScore }) {
  const {
    left,
    right,
    width,
    whiteRatio,
    p50TickRatio,
    isWideEnoughForInBar
  } = calculateItemBarCoordinates(item);

  let scoreBadgeColor = null;
  let barBorder = '1px solid #0F172A';
  if (score === 'P') {
    scoreBadgeColor = '#10B981';
    barBorder = '1.5px solid #059669';
  } else if (score === 'F') {
    scoreBadgeColor = '#EF4444';
    barBorder = '1.5px solid #DC2626';
  } else if (score === 'R') {
    scoreBadgeColor = '#F59E0B';
    barBorder = '1.5px solid #D97706';
  }

  const topPct = item.topPct !== undefined ? item.topPct : ((item.row / TOTAL_CHART_ROWS) * 100);
  const barHeight = item.barHeight || 11;

  return (
    <Box
      onClick={() => onToggleScore(item.id)}
      sx={{
        position: 'absolute',
        top: `${topPct}%`,
        left: 0,
        right: 0,
        height: `${barHeight}px`,
        display: 'flex',
        alignItems: 'center',
        cursor: 'pointer',
        userSelect: 'none',
        '&:hover .denver-bar': {
          filter: 'brightness(1.05)',
          transform: 'scaleY(1.15)',
          boxShadow: '0 2px 6px rgba(0,0,0,0.22)',
          zIndex: 15
        }
      }}
    >
      {/* OUTSIDE BAR LABEL (For narrow infant milestones) */}
      {!isWideEnoughForInBar && (
        <Box
          sx={{
            position: 'absolute',
            ...(item.id === 'gm_3' || (item.p25 >= 15)
              ? { right: `calc(100% - ${left}% + 4px)`, textAlign: 'right' }
              : { left: `calc(${right}% + 4px)`, textAlign: 'left' }
            ),
            display: 'flex',
            alignItems: 'center',
            gap: 0.3,
            zIndex: 4,
            pointerEvents: 'none',
            whiteSpace: 'nowrap'
          }}
        >
          {item.report && (
            <Typography sx={{ fontSize: '0.48rem', fontWeight: 900, color: '#0284C7', bgcolor: '#E0F2FE', px: 0.2, py: 0.05, borderRadius: '1px', lineHeight: 1 }}>
              R
            </Typography>
          )}
          {item.footnote && (
            <Typography sx={{ fontSize: '0.46rem', fontWeight: 900, color: '#64748B', lineHeight: 1 }}>
              {item.footnote}
            </Typography>
          )}
          <Typography
            sx={{
              fontSize: '0.52rem',
              fontWeight: 800,
              color: '#0F172A',
              letterSpacing: '-0.1px',
              textTransform: 'uppercase',
              lineHeight: 1
            }}
          >
            {item.name}
          </Typography>
          {item.id === 'gm_3' && (
            <Typography sx={{ fontSize: '0.55rem', fontWeight: 900, color: '#0F172A', ml: '2px', lineHeight: 1 }}>
              ➔
            </Typography>
          )}
        </Box>
      )}

      <Box
        className="denver-bar"
        sx={{
            position: 'absolute',
            left: `${left}%`,
            width: `${width}%`,
            height: `${barHeight}px`,
            border: barBorder,
            display: 'flex',
            alignItems: 'stretch',
            zIndex: 6,
            transition: 'all 0.1s ease',
            bgcolor: '#FFFFFF',
            borderRadius: 0,
            overflow: 'hidden',
            boxSizing: 'border-box'
          }}
        >
          {/* Left White Portion (25% to 75%) */}
          <Box
            sx={{
              position: 'relative',
              width: `${whiteRatio}%`,
              height: '100%',
              bgcolor: '#FFFFFF',
              overflow: 'hidden'
            }}
          >
            {/* 50% Needle Tick Mark at Top Edge */}
            <Box
              sx={{
                position: 'absolute',
                left: `${p50TickRatio}%`,
                top: 0,
                width: '1px',
                height: '6px',
                bgcolor: '#0F172A',
                zIndex: 3
              }}
            />

            {/* In-bar Label */}
            {isWideEnoughForInBar && (
              <Box
                sx={{
                  position: 'absolute',
                  left: '2px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 0.25,
                  maxWidth: 'calc(100% - 4px)',
                  overflow: 'hidden',
                  pointerEvents: 'none',
                  zIndex: 4
                }}
              >
                {item.report && (
                  <Typography sx={{ fontSize: '0.45rem', fontWeight: 900, color: '#0284C7', bgcolor: '#E0F2FE', px: 0.2, py: 0.05, borderRadius: '1px', lineHeight: 1 }}>
                    R
                  </Typography>
                )}
                {item.footnote && (
                  <Typography sx={{ fontSize: '0.44rem', fontWeight: 900, color: '#64748B', lineHeight: 1 }}>
                    {item.footnote}
                  </Typography>
                )}
                <Typography
                  sx={{
                    fontSize: '0.48rem',
                    fontWeight: 800,
                    color: '#0F172A',
                    letterSpacing: '-0.2px',
                    textTransform: 'uppercase',
                    lineHeight: 1,
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis'
                  }}
                >
                  {item.name}
                </Typography>
              </Box>
            )}
          </Box>

          {/* Right Cyan-Blue Portion (75% to 90%) */}
          <Box
            sx={{
              width: `${100 - whiteRatio}%`,
              height: '100%',
              bgcolor: '#70C8E8',
              borderLeft: '1px solid #0F172A',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              position: 'relative'
            }}
          >
            {scoreBadgeColor && (
              <Box
                sx={{
                  bgcolor: scoreBadgeColor,
                  color: '#FFFFFF',
                  fontSize: '0.52rem',
                  fontWeight: 900,
                  px: 0.3,
                  lineHeight: 1,
                  borderRadius: '1px',
                  boxShadow: '0 1px 2px rgba(0,0,0,0.25)',
                  zIndex: 4
                }}
              >
                {score}
              </Box>
            )}
          </Box>
        </Box>
    </Box>
  );
}

/**
 * 7. AgeSelectionMarker - Dynamic vertical red line indicating child's assessment age.
 */
export function AgeSelectionMarker({ ageMonths }) {
  if (ageMonths === undefined || ageMonths === null || ageMonths === '' || isNaN(Number(ageMonths))) {
    return null;
  }
  const pct = ageToX(Number(ageMonths));
  return (
    <Box
      sx={{
        position: 'absolute',
        top: 0,
        bottom: 0,
        left: `${pct}%`,
        width: '2.5px',
        bgcolor: '#DC2626',
        zIndex: 25,
        pointerEvents: 'none',
        boxShadow: '0 0 6px rgba(220, 38, 38, 0.5)'
      }}
    >
      <Box
        sx={{
          position: 'absolute',
          top: 2,
          left: '50%',
          transform: 'translateX(-50%)',
          bgcolor: '#DC2626',
          color: '#FFFFFF',
          px: 0.8,
          py: 0.2,
          borderRadius: 'xs',
          fontSize: '0.62rem',
          fontWeight: 900,
          whiteSpace: 'nowrap',
          boxShadow: '0 1px 3px rgba(0,0,0,0.3)'
        }}
      >
        {ageMonths}m
      </Box>
      <Box
        sx={{
          position: 'absolute',
          bottom: 2,
          left: '50%',
          transform: 'translateX(-50%)',
          bgcolor: '#DC2626',
          color: '#FFFFFF',
          px: 0.8,
          py: 0.2,
          borderRadius: 'xs',
          fontSize: '0.62rem',
          fontWeight: 900,
          whiteSpace: 'nowrap',
          boxShadow: '0 1px 3px rgba(0,0,0,0.3)'
        }}
      >
        {ageMonths}m
      </Box>
    </Box>
  );
}

// Re-export vector SVG DenverChart component
export { default as DenverChart } from './DenverChart';



