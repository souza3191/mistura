export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            fontFamily: {
                sans: ['Inter', 'system-ui', 'sans-serif'],
            },
            colors: {
                'nexus-primary': '#0d9488',
                'nexus-accent': '#f97316',
                'brand-trgDark': '#020617',
                'brand-trgOrange': '#fb923c',
            }
        },
    },
    plugins: [],
}
