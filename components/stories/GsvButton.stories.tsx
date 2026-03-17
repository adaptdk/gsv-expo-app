import type { Meta, StoryObj } from '@storybook/react-native';
import React from 'react';
import { View } from 'react-native';
import { Button } from '@gsv/ui/buttons/button';
import { ActionButton } from '@gsv/ui/buttons/action-button';
import { AddIcon } from '@gsv/ui/icons/action-icons/add-icon';
import { CloseIcon } from '@gsv/ui/icons/action-icons/close-icon';
import { SearchIcon } from '@gsv/ui/icons/action-icons/search-icon';

// ─── Button ───────────────────────────────────────────────────────────────────

const meta: Meta<typeof Button> = {
  title: 'GSV / Button',
  component: Button,
  decorators: [
    (Story) => (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 16 }}>
        <Story />
      </View>
    ),
  ],
};

export default meta;

type Story = StoryObj<typeof Button>;

export const Green: Story = {
  args: { children: 'Confirm', color: 'green', variant: 'solid', size: '2' },
};

export const Yellow: Story = {
  args: { children: 'Add to cart', color: 'yellow', variant: 'solid', size: '2' },
};

export const Outline: Story = {
  args: { children: 'Cancel', color: 'green', variant: 'outline', size: '2' },
};

export const TextVariant: Story = {
  args: { children: 'See more', color: 'green', variant: 'text', size: '2' },
};

export const Disabled: Story = {
  args: { children: 'Disabled', color: 'green', variant: 'solid', size: '2', isDisabled: true },
};

export const Loading: Story = {
  args: { children: 'Saving…', color: 'green', variant: 'solid', size: '2', isPending: true },
};

export const WithIcons: Story = {
  args: {
    children: 'Search',
    color: 'green',
    variant: 'solid',
    size: '2',
    iconStart: <SearchIcon size="20" />,
  },
};

// ─── ActionButton ─────────────────────────────────────────────────────────────

export const ActionAdd: StoryObj = {
  name: 'ActionButton / Add',
  render: () => (
    <View style={{ gap: 12, flexDirection: 'row', alignItems: 'center' }}>
      <ActionButton color="concrete">
        <AddIcon />
      </ActionButton>
      <ActionButton color="yellow">
        <AddIcon />
      </ActionButton>
      <ActionButton color="concrete" round>
        <CloseIcon />
      </ActionButton>
    </View>
  ),
};
