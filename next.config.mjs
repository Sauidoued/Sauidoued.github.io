/** @type {import('next').NextConfig} */
const nextConfig = {
  // Le site est 100 % statique : aucun serveur Node n'est nécessaire.
  // Idéal pour Cloud Run (coût quasi nul, démarrage instantané).
  output: 'export',
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
