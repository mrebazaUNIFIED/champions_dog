import type { Metadata } from 'next';
import { Barlow_Condensed, JetBrains_Mono, Roboto } from 'next/font/google';
import localFont from 'next/font/local';
import AppShell from '../components/layout/AppShell';
import './globals.css';

const barlowCondensed = Barlow_Condensed({ subsets: ['latin'], weight: ['500', '600', '700'], variable: '--font-barlow-condensed' });
const roboto = Roboto({ subsets: ['latin'], weight: ['400', '500', '700'], variable: '--font-roboto' });
const jetbrainsMono = JetBrains_Mono({ subsets: ['latin'], weight: ['600', '700'], variable: '--font-jetbrains-mono' });

/** Subset de Material Symbols Outlined con solo los íconos que usa `<Icon>` en la app (ver
 * `grep -rhoE '"[a-z_]+"' src --include=Icon*` + el mapa de navItems), auto-hospedado para
 * no depender de fonts.googleapis.com (request externo que bloqueaba el render). Si se agrega
 * un ícono nuevo que no esté acá, hay que regenerar el archivo desde Google Fonts con esos
 * nombres en el parámetro `icon_names` y reemplazar fonts/MaterialSymbolsOutlined.woff2. */
const materialSymbols = localFont({
  src: './fonts/MaterialSymbolsOutlined.woff2',
  display: 'block',
  weight: '100 700',
  variable: '--font-material-symbols',
});

export const metadata: Metadata = {
  title: '4.º Campeonato Perritos Locos',
  description: 'Gestión del torneo: equipos, partidos, clasificación y rankings.',
  icons: {
    icon: '/logo.jpg',
    shortcut: '/logo.jpg',
    apple: '/logo.jpg',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <head>
        <script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-8589105320028516"
          crossOrigin="anonymous"
        />
      </head>
      <body className={`${barlowCondensed.variable} ${roboto.variable} ${jetbrainsMono.variable} ${materialSymbols.variable}`}>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
