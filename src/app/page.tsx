'use client';

import TabsSection from '@/components/TabsSection';
import { Box, Typography } from '@mui/material';
import WbSunnyOutlinedIcon from '@mui/icons-material/WbSunnyOutlined';

export default function HomePage() {
  return (
    <main
      role="main"
      aria-labelledby="page-title"
      className="max-w-3xl mx-auto mt-10 px-4"
      data-testid="home-aarambham-hero"
    >
      {/* Accessible Page Heading */}
      <header className="text-center mb-6">
        <Typography
          id="page-title"
          component="h1"
          variant="h4"
          className="flex items-center justify-center gap-2"
        >
          <WbSunnyOutlinedIcon
            aria-hidden="true"
            fontSize="large"
          />
         వాజసనేయీ సంధ్యావందనం
        </Typography>

        <Typography
          component="p"
          variant="body1"
          className="mt-2 text-gray-700"
        >
          సంధ్యావందనం చేయండి — చేయించండి — ఉపదేశించండి.
        </Typography>
      </header>

      {/* Content Section */}
      <section
        aria-label="Sandhyavandanam steps"
        role="region"
      >
        <TabsSection />
      </section>
    </main>
  );
}
