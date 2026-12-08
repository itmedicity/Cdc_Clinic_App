import React from 'react';
import {
  Box, Typography, Card, CardContent, Chip, Button, Grid, Divider, Stack
} from '@mui/joy';
import {
  ArrowForward, CheckCircle
} from '@mui/icons-material';

const SCALES_LIST = [
  {
    key: 'lest',
    emoji: '🗣️',
    title: 'LEST',
    fullName: 'Language Evaluation Scale Trivandrum',
    ageRange: '0 – 3 Years (0 - 36 Months)',
    category: 'Speech & Language Development',
    color: '#0891B2',
    bgGradient: 'linear-gradient(135deg, #0F766E 0%, #0891B2 100%)',
    description: 'Screens speech, auditory comprehension, and expressive language milestones across early developmental stages.',
    features: ['33 Milestones Items', 'Auditory & Expressive Subscales', 'Language Delay Index']
  },
  {
    key: 'tdsc',
    emoji: '📈',
    title: 'TDSC',
    fullName: 'Trivandrum Developmental Screening Chart',
    ageRange: '0 – 3 Years (0 - 36 Months)',
    category: 'Developmental Milestones',
    color: '#16A34A',
    bgGradient: 'linear-gradient(135deg, #15803D 0%, #16A34A 100%)',
    description: 'Rapid 27-item developmental screening chart validated for early identification of developmental delays.',
    features: ['27 Stepped Items', 'Bar-graph Milestone Line', 'Rapid Clinical Screening']
  },
  {
    key: 'denver_ii',
    emoji: '📊',
    title: 'Denver II',
    fullName: 'Denver Developmental Screening Test II',
    ageRange: '0 – 6 Years (0 - 72 Months)',
    category: 'Comprehensive Development',
    color: '#4F46E5',
    bgGradient: 'linear-gradient(135deg, #3730A3 0%, #4F46E5 100%)',
    description: 'Evaluates Personal-Social, Fine Motor-Adaptive, Language, and Gross Motor development sectors.',
    features: ['4 Core Domains', 'Percentile Age Bars', 'Advanced / Normal / Delay Scoring']
  },
  {
    key: 'mchat_r',
    emoji: '🧩',
    title: 'M-CHAT-R',
    fullName: 'Modified Checklist for Autism in Toddlers, Revised',
    ageRange: '16 – 30 Months',
    category: 'Autism Spectrum Screening',
    color: '#2563EB',
    bgGradient: 'linear-gradient(135deg, #1E40AF 0%, #2563EB 100%)',
    description: '20-item parent-report screening tool designed to assess risk for Autism Spectrum Disorder (ASD).',
    features: ['20 Binary Items', 'Low/Medium/High Risk Cutoffs', 'Follow-up Algorithm Support']
  },
  {
    key: 'vsms',
    emoji: '👤',
    title: 'VSMS',
    fullName: 'Vineland Social Maturity Scale (Indian Adaptation)',
    ageRange: '0 – 15 Years',
    category: 'Adaptive Behavior & Social Maturity',
    color: '#475569',
    bgGradient: 'linear-gradient(135deg, #334155 0%, #475569 100%)',
    description: 'Measures self-help, communication, locomotion, socialization, and occupation adaptive abilities.',
    features: ['8 Sub-domain Clusters', 'Social Age (SA) Calculation', 'Social Quotient (SQ) Metrics']
  },
  {
    key: 'tabc',
    emoji: '📋',
    title: 'TABC',
    fullName: 'Trivandrum Autism Behavior Checklist',
    ageRange: '1 – 6 Years',
    category: 'Behavioral & Autism Assessment',
    color: '#0284C7',
    bgGradient: 'linear-gradient(135deg, #0369A1 0%, #0284C7 100%)',
    description: 'Screening and rating checklist for identifying autistic behavioral traits in young children.',
    features: ['Behavioral Item Checklist', 'Severity Rating Index', 'Local Clinical Validation']
  }
];

export default function StandardizedScalesPage({ onSelectScale }) {
  return (
    <Box sx={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', flex: 1 }}>
      <Box
        sx={{
          width: '100%',
          flex: 1,
          pb: 2
        }}
      >
        <Grid container spacing={2.5} sx={{ width: '100%' }}>
          {SCALES_LIST.map((scale) => (
            <Grid key={scale.key} xs={12} sm={6} lg={4}>
              <Card
                variant="outlined"
                sx={{
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  borderRadius: 'xl',
                  transition: 'transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: 'md',
                    borderColor: scale.color
                  }
                }}
              >
                {/* Card Top Header */}
                <Box
                  sx={{
                    p: 2,
                    borderRadius: 'lg',
                    background: scale.bgGradient,
                    color: '#FFFFFF',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 1.5
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <Typography sx={{ fontSize: '2rem', lineHeight: 1 }}>
                      {scale.emoji}
                    </Typography>
                    <Box>
                      <Typography level="title-md" sx={{ color: '#FFFFFF', fontWeight: 800, lineHeight: 1.2 }}>
                        {scale.title}
                      </Typography>
                      <Typography level="body-xs" sx={{ color: 'rgba(255,255,255,0.85)', fontWeight: 500 }}>
                        {scale.category}
                      </Typography>
                    </Box>
                  </Box>
                  <Chip
                    size="sm"
                    variant="solid"
                    sx={{
                      bgcolor: 'rgba(255, 255, 255, 0.25)',
                      backdropFilter: 'blur(4px)',
                      color: '#FFFFFF',
                      fontWeight: 700,
                      fontSize: '0.72rem',
                      px: 1
                    }}
                  >
                    {scale.ageRange.split(' ')[0]} {scale.ageRange.split(' ')[1]} {scale.ageRange.split(' ')[2]}
                  </Chip>
                </Box>

                <CardContent sx={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 1.5, p: 2 }}>
                  <Typography level="body-xs" color="neutral" sx={{ fontWeight: 600 }}>
                    {scale.fullName}
                  </Typography>

                  <Typography level="body-sm" sx={{ color: 'text.secondary', lineHeight: 1.5, minHeight: 44 }}>
                    {scale.description}
                  </Typography>

                  <Divider sx={{ my: 0.5 }} />

                  {/* Feature Bullets */}
                  <Stack spacing={0.8} sx={{ flex: 1 }}>
                    {scale.features.map((feat, i) => (
                      <Box key={i} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <CheckCircle sx={{ fontSize: 16, color: scale.color }} />
                        <Typography level="body-xs" sx={{ fontWeight: 500 }}>
                          {feat}
                        </Typography>
                      </Box>
                    ))}
                  </Stack>

                  {/* Launch Scale Action Button */}
                  <Button
                    variant="soft"
                    color="primary"
                    endDecorator={<ArrowForward sx={{ fontSize: 18 }} />}
                    onClick={() => onSelectScale && onSelectScale(scale.key)}
                    sx={{
                      mt: 2,
                      width: '100%',
                      borderRadius: 'md',
                      fontWeight: 700,
                      bgcolor: `${scale.color}15`,
                      color: scale.color,
                      '&:hover': {
                        bgcolor: scale.color,
                        color: '#FFFFFF'
                      }
                    }}
                  >
                    Open {scale.title.split(' ')[0]} Assessment
                  </Button>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Box>
    </Box>
  );
}

