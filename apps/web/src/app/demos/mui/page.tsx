'use client';

import React, { useState } from 'react';
import {
  ThemeProvider,
  createTheme,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Chip,
  Stack,
  Alert,
} from '@mui/material';
import EventAvailableIcon from '@mui/icons-material/EventAvailable';
import { DemoTabs } from '@/components/DemoTabs';

const muiTheme = createTheme({
  palette: {
    primary: { main: '#4f46e5' },
  },
});

export default function MuiDemoPage() {
  const [topic, setTopic] = useState('');
  const [confirmed, setConfirmed] = useState(false);

  return (
    <div className="max-w-2xl mx-auto">
      <DemoTabs />
      <ThemeProvider theme={muiTheme}>
        <Card variant="outlined" sx={{ borderRadius: 3 }}>
          <CardContent>
            <Stack spacing={2.5}>
              <Stack
                direction="row"
                sx={{ justifyContent: 'space-between', alignItems: 'center' }}
              >
                <Typography variant="h5" sx={{ fontWeight: 700 }}>
                  Material UI (MUI) Component Demo
                </Typography>
                <Chip
                  icon={<EventAvailableIcon />}
                  label="MUI Demo"
                  color="primary"
                  size="small"
                />
              </Stack>

              <Typography variant="body2" color="text.secondary">
                Self-contained Material UI demonstration showcasing Material Design inputs, elevation cards, and icon integration.
              </Typography>

              <TextField
                label="Session Topic"
                variant="outlined"
                size="small"
                fullWidth
                value={topic}
                onChange={(e) => {
                  setTopic(e.target.value);
                  setConfirmed(false);
                }}
              />

              <Stack direction="row" spacing={2}>
                <Button
                  variant="contained"
                  disabled={!topic.trim()}
                  onClick={() => setConfirmed(true)}
                >
                  Confirm Topic
                </Button>
                <Button
                  variant="outlined"
                  onClick={() => {
                    setTopic('');
                    setConfirmed(false);
                  }}
                >
                  Clear
                </Button>
              </Stack>

              {confirmed && (
                <Alert severity="success">
                  MUI Reservation Request Registered: <strong>{topic}</strong>
                </Alert>
              )}
            </Stack>
          </CardContent>
        </Card>
      </ThemeProvider>
    </div>
  );
}