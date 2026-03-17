import type { Meta, StoryObj } from '@storybook/react-native';
import React, { useState } from 'react';
import { View } from 'react-native';
import { TextField } from '@gsv/ui/forms/text-field';

// ─── TextField ────────────────────────────────────────────────────────────────

const meta: Meta<typeof TextField> = {
  title: 'GSV / Forms / TextField',
  component: TextField,
  decorators: [
    (Story) => (
      <View style={{ flex: 1, justifyContent: 'center', padding: 24, gap: 16 }}>
        <Story />
      </View>
    ),
  ],
  argTypes: {
    isDisabled: { control: 'boolean' },
    isRequired: { control: 'boolean' },
    isQuiet: { control: 'boolean' },
  },
};

export default meta;

type Story = StoryObj<typeof TextField>;

export const Default: Story = {
  args: { label: 'Navn', placeholder: 'Indtast dit navn…' },
};

export const WithDescription: Story = {
  args: {
    label: 'Email',
    placeholder: 'navn@example.com',
    description: 'Vi sender kvitteringen hertil.',
  },
};

export const WithError: Story = {
  args: {
    label: 'Email',
    placeholder: 'navn@example.com',
    errorMessage: 'Ugyldig email-adresse',
  },
};

export const Required: Story = {
  args: { label: 'Tlf.', placeholder: '+45 12 34 56 78', isRequired: true },
};

export const Disabled: Story = {
  args: { label: 'Brugernavn', value: 'ayoublaroub', isDisabled: true },
};

export const Quiet: Story = {
  args: { label: 'Søg', placeholder: 'Søg…', isQuiet: true },
};

export const Controlled: StoryObj = {
  name: 'TextField / Controlled',
  render: () => {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    const [value, setValue] = useState('');
    return (
      <TextField
        label="Besked"
        placeholder="Skriv en besked…"
        value={value}
        onChangeText={setValue}
        description={`${value.length} tegn`}
      />
    );
  },
};
