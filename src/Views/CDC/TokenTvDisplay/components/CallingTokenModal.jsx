import React from 'react';
import {
  Modal, ModalDialog, IconButton, Box, Typography, Divider, Chip, Button
} from '@mui/joy';
import { Close, GraphicEq, VolumeUp } from '@mui/icons-material';

export default function CallingTokenModal({
  callingTokenData,
  setCallingTokenData,
  countdown = 8,
  speakAnnouncement
}) {
  return (
    <Modal
      open={Boolean(callingTokenData)}
      onClose={() => setCallingTokenData && setCallingTokenData(null)}
      sx={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        width: '100vw',
        height: '100vh',
        zIndex: 10000,
        backdropFilter: 'blur(10px)',
        bgcolor: 'rgba(0, 0, 0, 0.65)'
      }}
    >
      <ModalDialog
        variant="outlined"
        layout="center"
        sx={{
          width: { xs: '92vw', sm: '650px', md: '780px' },
          maxWidth: '95vw',
          maxHeight: '90vh',
          overflowY: 'auto',
          bgcolor: 'background.surface',
          borderColor: 'primary.solidBg',
          borderRadius: '28px',
          p: { xs: 3, md: 5 },
          borderWidth: 3,
          boxShadow: 'xl',
          textAlign: 'center',
          position: 'fixed',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          margin: 0
        }}
      >
        <IconButton
          size="lg"
          variant="plain"
          onClick={() => setCallingTokenData && setCallingTokenData(null)}
          sx={{ position: 'absolute', top: 16, right: 16 }}
        >
          <Close sx={{ fontSize: 32 }} />
        </IconButton>

        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1.5, mb: 2 }}>
          <GraphicEq color="primary" sx={{ fontSize: 36 }} />
          <Typography
            level="title-lg"
            color="primary"
            sx={{
              fontWeight: 900,
              letterSpacing: 3,
              textTransform: 'uppercase',
              fontSize: '1.2rem'
            }}
          >
            📢 NOW CALLING TOKEN — PLEASE PROCEED
          </Typography>
        </Box>

        <Divider sx={{ my: 2 }} />

        <Typography
          color="primary"
          sx={{
            fontWeight: 900,
            fontSize: { xs: '3.5rem', sm: '5rem', md: '6.5rem' },
            lineHeight: 1,
            letterSpacing: '-2px',
            my: 1
          }}
        >
          TOKEN #{callingTokenData?.tokenNo}
        </Typography>

        <Typography
          sx={{
            color: 'text.primary',
            fontWeight: 900,
            fontSize: { xs: '2rem', sm: '2.8rem', md: '3.5rem' },
            lineHeight: 1.1,
            mt: 1,
            mb: 1.5
          }}
        >
          {callingTokenData?.patientName}
        </Typography>

        <Box
          sx={{
            bgcolor: 'primary.softBg',
            border: '2px solid',
            borderColor: 'primary.solidBg',
            borderRadius: '20px',
            p: 2.5,
            my: 2
          }}
        >
          <Typography
            color="primary"
            sx={{
              fontWeight: 900,
              letterSpacing: '1px',
              fontSize: { xs: '1.4rem', md: '2.2rem' }
            }}
          >
            PROCEED TO {callingTokenData?.roomTitle || callingTokenData?.roomName?.toUpperCase()}
          </Typography>
          <Typography level="body-sm" color="neutral" sx={{ mt: 0.5, fontWeight: 700, fontSize: '0.92rem' }}>
            {callingTokenData?.roomDescription || callingTokenData?.specialty}
          </Typography>
        </Box>

        <Box sx={{ mt: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Chip size="md" variant="soft" color="info" sx={{ fontWeight: 800 }}>
            Auto closing in {countdown}s
          </Chip>

          <Button
            size="md"
            variant="solid"
            color="primary"
            startDecorator={<VolumeUp />}
            onClick={() => speakAnnouncement && speakAnnouncement(callingTokenData?.tokenNo, callingTokenData?.roomName)}
            sx={{ fontWeight: 800, borderRadius: '12px' }}
          >
            Re-Announce Voice Call
          </Button>
        </Box>
      </ModalDialog>
    </Modal>
  );
}
