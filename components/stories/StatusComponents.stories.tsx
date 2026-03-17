import type { Meta, StoryObj } from '@storybook/react-native';
import React from 'react';
import { View } from 'react-native';
import { Badge } from '@gsv/ui/status/badge';
import { Spinner } from '@gsv/ui/status/spinner';

// ─── Badge ────────────────────────────────────────────────────────────────────

const meta: Meta<typeof Badge> = {
  title: 'GSV / Status / Badge',
  component: Badge,
  decorators: [
    (Story) => (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 12 }}>
        <Story />
      </View>
    ),
  ],
  argTypes: {
    color: { control: { type: 'select', options: ['yellow', 'lightYellow'] } },
    size: { control: { type: 'select', options: ['1', '2'] } },
    rounded: { control: { type: 'select', options: ['full', 'left', 'right', 'top', 'bottom'] } },
  },
};

export default meta;

type Story = StoryObj<typeof Badge>;

export const Yellow: Story = {
  args: { children: 'New', color: 'yellow', size: '1' },
};

export const LightYellow: Story = {
  args: { children: 'In stock', color: 'lightYellow', size: '1' },
};

export const Large: Story = {
  args: { children: 'Pending', color: 'yellow', size: '2' },
};

export const AllVariants: StoryObj = {
  name: 'Badge / All variants',
  render: () => (
    <View style={{ gap: 8, flexDirection: 'row', flexWrap: 'wrap', padding: 8 }}>
      <Badge color="yellow" size="1">Yellow S</Badge>
      <Badge color="lightYellow" size="1">Light S</Badge>
      <Badge color="yellow" size="2">Yellow M</Badge>
      <Badge color="lightYellow" size="2">Light M</Badge>
    </View>
  ),
};

// ─── Spinner ──────────────────────────────────────────────────────────────────

export const SpinnerDefault: StoryObj = {
  name: 'Spinner',
  render: () => <Spinner />,
};
