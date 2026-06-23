import type { Config } from 'tailwindcss'

const config: Config = {
    content: [
        './pages/**/*.{js,ts,jsx,tsx,mdx}',
        './components/**/*.{js,ts,jsx,tsx,mdx}',
        './app/**/*.{js,ts,jsx,tsx,mdx}',
    ],
    theme: {
        extend: {
            colors: {
                'primary-green': '#10B981',
                'primary-green-hover': '#059669',
                'primary-green-light': '#D1FAE5',
                'accent-yellow': '#FBBF24',
                'whatsapp': '#25D366',
                'dark-bg': '#0F172A',
                'dark-card': '#1E293B',
            },
        },
    },
    plugins: [],
}
export default config
