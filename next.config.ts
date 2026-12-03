import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  images: {
    // Logos de equipo y banner del torneo: suben a Supabase Storage tal cual los sube el
    // usuario (fotos de varios MB a veces), así que los servimos por el optimizador de
    // imágenes de Next para que lleguen redimensionados, en formato moderno y cacheados.
    remotePatterns: [{ protocol: 'https', hostname: '*.supabase.co', pathname: '/storage/v1/object/public/**' }],
    // Supabase Storage manda `Cache-Control: private, no-cache` en estos objetos, pero cada
    // subida usa un nombre de archivo random nuevo (ver randomPath en lib/supabase/storage.ts),
    // así que el contenido de una URL dada nunca cambia: es seguro cachear un año.
    minimumCacheTTL: 31536000,
  },
};

export default nextConfig;
