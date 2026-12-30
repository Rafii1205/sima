/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        light: {
          primary: '#005230',
          'primary-container': '#146C43',
          secondary: '#904D00',
          'secondary-container': '#FE932C',
          'on-secondary-container': '#663500',
          error: '#BA1A1A',
          'error-container': '#FFDAD6',
          'on-error-container': '#93000A',
          surface: '#F7FAF7',
          'surface-container-lowest': '#FFFFFF',
          'surface-container-low': '#F1F4F1',
          'surface-variant': '#DBE5DB',
          'on-surface': '#181C1B',
          'on-surface-variant': '#3F4941',
          'outline-variant': '#BFC9BF',
        },
      },
      fontFamily: {
        display: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        sans: ['Commissioner', 'system-ui', 'sans-serif'],
        body: ['Commissioner', 'system-ui', 'sans-serif'],
        mono: ['"Spline Sans Mono"', 'ui-monospace', 'monospace'],
      },
      fontSize: {
        'display-lg': ['2.25rem', { lineHeight: '2.75rem', letterSpacing: '-0.02em' }],
        display: ['1.875rem', { lineHeight: '2.375rem', letterSpacing: '-0.02em' }],
        headline: ['1.5rem', { lineHeight: '2rem', letterSpacing: '-0.01em' }],
        'title-lg': ['1.25rem', { lineHeight: '1.75rem' }],
        title: ['1.125rem', { lineHeight: '1.625rem' }],
        body: ['1rem', { lineHeight: '1.5rem' }],
        'body-sm': ['0.875rem', { lineHeight: '1.25rem' }],
        label: ['0.8125rem', { lineHeight: '1.125rem' }],
        caption: ['0.75rem', { lineHeight: '1rem' }],
      },
      spacing: {
        'gutter-xs': '4px',
        'gutter-sm': '8px',
        'gutter-md': '16px',
        'gutter-lg': '24px',
        'gutter-xl': '32px',
      },
      borderRadius: {
        DEFAULT: '4px',
        control: '4px',
        md: '6px',
        card: '6px',
        full: '9999px',
      },
      transitionDuration: {
        DEFAULT: '120ms',
        fast: '120ms',
      },
      transitionTimingFunction: {
        DEFAULT: 'ease-out',
        fast: 'ease-out',
      },
    },
  },
  plugins: [],
};
