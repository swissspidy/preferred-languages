import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig( {
	plugins: [ react() ],
	test: {
		environment: 'jsdom',
		globals: false,
		restoreMocks: true,
		include: [ 'src/**/test/**/*.{ts,tsx}' ],
		setupFiles: [ './tests/js/setup.ts' ],
		coverage: {
			include: [ 'src/**/*.{ts,tsx}' ],
		},
	},
} );
