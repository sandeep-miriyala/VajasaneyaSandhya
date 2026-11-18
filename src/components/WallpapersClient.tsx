'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  Box,
  Card,
  CardMedia,
  CardActions,
  IconButton,
  Typography,
  Tooltip,
  Button,
  Dialog,
} from '@yuktishaalaa/yuktai/ui';

import { Download as DownloadIcon } from "../lib/yuktai-icons";
import { WhatsApp as WhatsAppIcon } from "../lib/yuktai-icons";
import { Telegram as TelegramIcon } from "../lib/yuktai-icons";
import { Visibility as VisibilityIcon } from "../lib/yuktai-icons";
import { Close as CloseIcon } from "../lib/yuktai-icons";

type Props = {
  images: string[];
  onImageClick?: (startIndex?: number) => void;
};

const PAGE_SIZE = 20;

/* ===== CACHE CONFIG ===== */
const STORAGE_KEY = 'wallpapers-cache-v1';
const TIME_KEY = 'wallpapers-cache-time-v1';
const CACHE_TTL = 1000 * 60 * 0.5; // 30 minutes

export default function WallpapersClient({ images, onImageClick }: Props) {
  const origin =
    typeof window !== 'undefined' ? window.location.origin : '';

  const [allImages, setAllImages] = useState<string[]>([]);
  const [page, setPage] = useState(1);
  const [preview, setPreview] = useState<string | null>(null);

  /* ===== LOAD FROM CACHE OR SERVER ===== */
  useEffect(() => {
    const cached = localStorage.getItem(STORAGE_KEY);
    const cachedTime = localStorage.getItem(TIME_KEY);
    const now = Date.now();

    if (cached && cachedTime) {
      const age = now - Number(cachedTime);
      if (age < CACHE_TTL) {
        setAllImages(JSON.parse(cached));
        return;
      } else {
        localStorage.removeItem(STORAGE_KEY);
        localStorage.removeItem(TIME_KEY);
      }
    }

    setAllImages(images);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(images));
    localStorage.setItem(TIME_KEY, String(now));
  }, [images]);

  /* ===== PAGINATION ===== */
  const totalImages = allImages.length;
  const totalPages = Math.ceil(totalImages / PAGE_SIZE);

  const pageImages = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return allImages.slice(start, start + PAGE_SIZE);
  }, [allImages, page]);

  /* ===== HANDLE CLICK ===== */
  const handleCardClick = (src: string) => {
    const absoluteIndex = allImages.indexOf(src);
    if (onImageClick) {
      onImageClick(absoluteIndex >= 0 ? absoluteIndex : 0);
    } else {
      setPreview(src);
    }
  };

  return (
    <Box sx={{ px: { xs: 1, sm: 2 }, py: 2 }}>
      {/* TITLE */}
      <Typography variant="h6" align="center" fontWeight={800}>
        వాల్‌పేపర్లు ({totalImages})
      </Typography>

      <Typography
        variant="body2"
        align="center"
        sx={{ opacity: 0.7, mb: 2 }}
      >
        సంధ్యావందనం కోసం ప్రత్యేకంగా రూపొందించిన వాల్‌పేపర్లు. మీరు ఇష్టపడతారని ఆశిస్తున్నాము!
      </Typography>

      {/* GRID */}
      {pageImages.length === 0 ? (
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
          {pageImages.map((src) => (
            <Card key={src} sx={{ borderRadius: 2 }}>
              <CardMedia
                component="img"
                image={src}
                loading="lazy"
                sx={{
                  height: 220,
                  objectFit: 'cover',
                  cursor: 'pointer',
                }}
                onClick={() => handleCardClick(src)}
              />

              <CardActions sx={{ justifyContent: 'space-around' }}>
                <Tooltip title="వీక్షించండి">
                  <IconButton onClick={() => handleCardClick(src)}>
                    <VisibilityIcon />
                  </IconButton>
                </Tooltip>

                <Tooltip title="డౌన్‌లోడ్">
                  <IconButton component="a" href={src} download>
                    <DownloadIcon />
                  </IconButton>
                </Tooltip>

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

      {/* PAGINATION */}
      {totalPages > 1 && (
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'center',
            gap: 2,
            mt: 3,
          }}
        >
          <Button
            size="small"
            disabled={page === 1}
            onClick={() => setPage((p) => p - 1)}
          >
            ముందు
          </Button>

          <Typography variant="caption" sx={{ alignSelf: 'center' }}>
            పేజీ {page} / {totalPages}
          </Typography>

          <Button
            size="small"
            disabled={page === totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            తరువాత
          </Button>
        </Box>
      )}

      {/* PREVIEW */}
      <Dialog
        open={Boolean(preview)}
        onClose={() => setPreview(null)}
        maxWidth="md"
        fullWidth
      >
        <Box sx={{ position: 'relative', bgcolor: 'black' }}>
          <IconButton
            onClick={() => setPreview(null)}
            sx={{
              position: 'absolute',
              top: 8,
              right: 8,
              color: 'white',
              zIndex: 1,
            }}
          >
            <CloseIcon />
          </IconButton>

          {preview && (
            <Box
              component="img"
              src={preview}
              sx={{
                width: '100%',
                maxHeight: '85vh',
                objectFit: 'contain',
              }}
            />
          )}
        </Box>
      </Dialog>

      {/* TAGLINE */}
      <Typography
        variant="caption"
        align="center"
        sx={{ mt: 3, display: 'block', opacity: 0.6 }}
      >
        సంధ్యావందనం చేయండి — చేయించండి — ఉపదేశించండి.
      </Typography>
    </Box>
  );
}