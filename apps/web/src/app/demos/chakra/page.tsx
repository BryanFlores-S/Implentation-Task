'use client';

import React, { useState } from 'react';
import {
  ChakraProvider,
  createSystem,
  defaultConfig,
  Box,
  Button,
  Heading,
  Text,
  Badge,
  Stack,
  Input,
} from '@chakra-ui/react';
import { DemoTabs } from '@/components/DemoTabs';

const isolatedChakraSystem = createSystem(defaultConfig, {
  preflight: false,
});

export default function ChakraDemoPage() {
  const [quickNote, setQuickNote] = useState('');
  const [saved, setSaved] = useState(false);

  return (
    <div className="max-w-2xl mx-auto">
      <DemoTabs />
      <ChakraProvider value={isolatedChakraSystem}>
        <Box
          p={6}
          borderWidth="1px"
          borderRadius="xl"
          bg="white"
          color="gray.800"
          boxShadow="sm"
        >
          <Stack gap={4}>
            <Box display="flex" justifyContent="space-between" alignItems="center">
              <Heading size="lg">Chakra UI Component Demo</Heading>
              <Badge colorPalette="teal" variant="solid">
                Chakra UI v3
              </Badge>
            </Box>
            <Text fontSize="sm" color="gray.600">
              Isolated Chakra UI provider demonstrating accessible primitives, theme tokens, and interactive feedback without affecting global Tailwind styles.
            </Text>

            <Input
              placeholder="Enter quick reservation note..."
              value={quickNote}
              onChange={(e) => {
                setQuickNote(e.target.value);
                setSaved(false);
              }}
            />

            <Box display="flex" gap={3}>
              <Button
                colorPalette="blue"
                onClick={() => setSaved(true)}
                disabled={!quickNote.trim()}
              >
                Save Chakra Note
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setQuickNote('');
                  setSaved(false);
                }}
              >
                Reset
              </Button>
            </Box>

            {saved && (
              <Box p={3} bg="green.50" borderRadius="md" borderWidth="1px" borderColor="green.200">
                <Text fontSize="xs" color="green.800" fontWeight="semibold">
                  Saved via Chakra UI state: &ldquo;{quickNote}&rdquo;
                </Text>
              </Box>
            )}
          </Stack>
        </Box>
      </ChakraProvider>
    </div>
  );
}