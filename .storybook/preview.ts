import type { Preview } from '@storybook/react-native';

const preview: Preview = {
  parameters: {
    backgrounds: {
      default: 'white',
      values: [
        { name: 'white', value: '#FFFFFF' },
        { name: 'grey', value: '#F5F5F5' },
        { name: 'dark', value: '#1A1A2E' },
      ],
    },
  },
};

export default preview;
