'use client';

import {
  Box,
  Card,
  CardMedia,
  CardActions,
  IconButton,
  Typography,
  Tooltip,
} from '@mui/material';

import DownloadIcon from '@mui/icons-material/Download';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import TelegramIcon from '@mui/icons-material/Telegram';

type Props = {
  images: string[];
};

export default function WallpapersClient({ images }: Props) {
  const origin =
    typeof window !== 'undefined' ? window.location.origin : '';

  return (
    <Box sx={{ px: { xs: 1, sm: 2 }, py: 2 }}>

      {/* TITLE */}
      <Typography variant="h6" align="center" fontWeight={800}>
        వాల్‌పేపర్లు
      </Typography>

      {/* SUBTITLE */}
      <Typography
        variant="body2"
        align="center"
        sx={{ opacity: 0.7, mb: 3 }}
      >
        సంధ్యావందనం • సూర్యోపాసన • ధర్మస్మరణ
      </Typography>

      {/* EMPTY STATE */}
      {images.length === 0 ? (
        <Typography align="center" sx={{ mt: 4, opacity: 0.6 }}>
          వాల్‌పేపర్లు అందుబాటులో లేవు
        </Typography>
      ) : (
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: 'repeat(2, 1fr)',
              sm: 'repeat(3, 1fr)',
              md: 'repeat(4, 1fr)',
            },
            gap: 2,
          }}
        >
          {images.map((src) => (
            <Card key={src} sx={{ borderRadius: 2 }}>

              <CardMedia
                component="img"
                image={src}
                alt="ధార్మిక వాల్‌పేపర్"
                loading="lazy"
                sx={{ height: 220, objectFit: 'cover' }}
              />

              <CardActions sx={{ justifyContent: 'space-around' }}>
                {/* DOWNLOAD */}
                <Tooltip title="డౌన్‌లోడ్">
                  <IconButton component="a" href={src} download>
                    <DownloadIcon />
                  </IconButton>
                </Tooltip>

                {/* WHATSAPP */}
                <Tooltip title="WhatsApp లో షేర్">
                  <IconButton
                    component="a"
                    target="_blank"
                    color="success"
                    href={`https://wa.me/?text=${encodeURIComponent(
                      origin + src
                    )}`}
                  >
                    <WhatsAppIcon />
                  </IconButton>
                </Tooltip>

                {/* TELEGRAM */}
                <Tooltip title="Telegram లో షేర్">
                  <IconButton
                    component="a"
                    target="_blank"
                    color="primary"
                    href={`https://t.me/share/url?url=${encodeURIComponent(
                      origin + src
                    )}`}
                  >
                    <TelegramIcon />
                  </IconButton>
                </Tooltip>
              </CardActions>
            </Card>
          ))}
        </Box>
      )}

      {/* TAGLINE */}
      <Typography
        variant="caption"
        align="center"
        sx={{ mt: 3, display: 'block', opacity: 0.6 }}
      >
        సంధ్యావందనం చేయండి — చేయించండి
      </Typography>
    </Box>
  );
}
