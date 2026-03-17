import type { Meta, StoryObj } from '@storybook/react-native';
import React from 'react';
import { View } from 'react-native';
import { Heading } from '@gsv/ui/typography/heading';
import { Text } from '@gsv/ui/typography/text';

// ─── Heading ──────────────────────────────────────────────────────────────────

const headingMeta: Meta<typeof Heading> = {
  title: 'GSV / Typography / Heading',
  component: Heading,
  decorators: [
    (Story) => (
      <View style={{ flex: 1, justifyContent: 'center', padding: 24, gap: 12 }}>
        <Story />
      </View>
    ),
  ],
  argTypes: {
    variant: {
      control: { type: 'select', options: ['xs', 'sm', 'base', 'lg', 'xl', '2xl'] },
    },
    align: { control: { type: 'select', options: ['left', 'center', 'right'] } },
    transform: {
      control: { type: 'select', options: ['none', 'uppercase', 'lowercase', 'capitalize'] },
    },
  },
};

export default headingMeta;

type HeadingStory = StoryObj<typeof Heading>;

export const Base: HeadingStory = { args: { children: 'Base heading', variant: 'base' } };
export const Large: HeadingStory = { args: { children: 'Large heading', variant: 'lg' } };
export const ExtraLarge: HeadingStory = { args: { children: 'XL heading', variant: 'xl' } };
export const TwoXL: HeadingStory = { args: { children: '2XL heading', variant: '2xl' } };

export const AllVariants: StoryObj = {
  name: 'Heading / All variants',
  render: () => (
    <View style={{ gap: 8, padding: 16 }}>
      <Heading variant="xs">Extra Small heading</Heading>
      <Heading variant="sm">Small heading</Heading>
      <Heading variant="base">Base heading</Heading>
      <Heading variant="lg">Large heading</Heading>
      <Heading variant="xl">Extra large heading</Heading>
      <Heading variant="2xl">2XL heading</Heading>
    </View>
  ),
};

// ─── Text ─────────────────────────────────────────────────────────────────────

export const TextAllColors: StoryObj = {
  name: 'Text / All colours',
  render: () => (
    <View style={{ gap: 6, padding: 16 }}>
      <Text size="3" color="default">Default text</Text>
      <Text size="3" color="muted">Muted text</Text>
      <Text size="3" color="subtle">Subtle text</Text>
      <Text size="3" color="error">Error text</Text>
      <Text size="3" color="positive">Positive text</Text>
      <Text size="3" color="warning">Warning text</Text>
      <Text size="3" isDisabled>Disabled text</Text>
    </View>
  ),
};

export const TextSizes: StoryObj = {
  name: 'Text / All sizes',
  render: () => (
    <View style={{ gap: 4, padding: 16 }}>
      <Text size="1">Size 1 – xs (12px)</Text>
      <Text size="2">Size 2 – sm (14px)</Text>
      <Text size="3">Size 3 – base (16px)</Text>
      <Text size="4">Size 4 – lg (20px)</Text>
      <Text size="5">Size 5 – xl (25px)</Text>
      <Text size="6">Size 6 – 2xl (32px)</Text>
    </View>
  ),
};
