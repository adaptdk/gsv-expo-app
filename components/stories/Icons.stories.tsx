import type { Meta, StoryObj } from '@storybook/react-native';
import React from 'react';
import { View } from 'react-native';
import { AddIcon } from '@gsv/ui/icons/action-icons/add-icon';
import { CloseIcon } from '@gsv/ui/icons/action-icons/close-icon';
import { CheckIcon } from '@gsv/ui/icons/action-icons/check-icon';
import { SearchIcon } from '@gsv/ui/icons/action-icons/search-icon';
import { ArrowRightIcon } from '@gsv/ui/icons/action-icons/arrow-right-icon';
import { ArrowDownIcon } from '@gsv/ui/icons/action-icons/arrow-down-icon';
import { ChevronLeftIcon } from '@gsv/ui/icons/action-icons/chevron-left-icon';
import { ChevronRightIcon } from '@gsv/ui/icons/action-icons/chevron-right-icon';
import { CancelIcon } from '@gsv/ui/icons/action-icons/cancel-icon';
import { EditIcon } from '@gsv/ui/icons/action-icons/edit-icon';
import { LogoutIcon } from '@gsv/ui/icons/action-icons/logout-icon';
import { CheckCircleIcon } from '@gsv/ui/icons/action-icons/check-circle-icon';
import { CartIcon } from '@gsv/ui/icons/action-icons/cart-icon';
import { ScheduleIcon } from '@gsv/ui/icons/action-icons/schedule-icon';

const meta: Meta = {
  title: 'GSV / Icons',
  decorators: [
    (Story) => (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 }}>
        <Story />
      </View>
    ),
  ],
};

export default meta;

export const AllIcons: StoryObj = {
  name: 'All icons (24px)',
  render: () => (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 16, padding: 16 }}>
      <AddIcon />
      <CloseIcon />
      <CheckIcon />
      <SearchIcon />
      <ArrowRightIcon />
      <ArrowDownIcon />
      <ChevronLeftIcon />
      <ChevronRightIcon />
      <CancelIcon />
      <EditIcon />
      <LogoutIcon />
      <CheckCircleIcon />
      <CartIcon />
      <ScheduleIcon />
    </View>
  ),
};

export const Sizes: StoryObj = {
  name: 'Icon sizes',
  render: () => (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16 }}>
      <AddIcon size="20" />
      <AddIcon size="24" />
      <AddIcon size="32" />
    </View>
  ),
};

export const Variants: StoryObj = {
  name: 'Icon variants (colour)',
  render: () => (
    <View style={{ flexDirection: 'row', gap: 12, padding: 16 }}>
      <CheckCircleIcon variant="success" />
      <CancelIcon variant="error" />
      <ScheduleIcon variant="warning" />
      <AddIcon variant="concrete" />
    </View>
  ),
};
