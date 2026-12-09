import { fileURLToPath } from 'node:url';
import { eslintConfig } from '@maxigarcia/eslint-config';
import tailwindcss from 'eslint-plugin-tailwindcss';

const cssConfigPath = fileURLToPath(
  new URL('./src/index.css', import.meta.url),
);

export default eslintConfig(
  {
    typescript: true,
    react: true,
    tailwindcss: true,
  },
  {
    plugins: {
      tailwindcss,
    },
    settings: {
      tailwindcss: {
        cssConfigPath,
      },
    },
    rules: {
      'tailwindcss/no-custom-classname': [
        'warn',
        {
          whitelist: ['material-symbols-outlined', 'sky-scrubber'],
        },
      ],
    },
  },
);
