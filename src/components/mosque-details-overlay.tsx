import { useIsMobile } from '@/hooks/use-mobile';
import { useTranslation } from 'react-i18next';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerDescription,
} from '@/components/ui/drawer';
import { MosqueDetailsContent } from './mosque-details-content';
import type { MosqueDetailsContentProps } from '@/types';

interface MosqueDetailsOverlayProps extends MosqueDetailsContentProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function MosqueDetailsOverlay({
  open,
  onOpenChange,
  placeId,
  initialName,
  initialAddress,
  initialLatitude,
  initialLongitude,
}: MosqueDetailsOverlayProps) {
  const { t } = useTranslation();
  const isMobile = useIsMobile();

  const content = (
    <MosqueDetailsContent
      placeId={placeId}
      initialName={initialName}
      initialAddress={initialAddress}
      initialLatitude={initialLatitude}
      initialLongitude={initialLongitude}
    />
  );

  if (isMobile) {
    return (
      <Drawer open={open} onOpenChange={onOpenChange}>
        <DrawerContent className="max-h-[90svh]">
          <DrawerHeader className="sr-only">
            <DrawerTitle>{initialName ?? t('mosqueDetails.title')}</DrawerTitle>
            <DrawerDescription>{t('mosqueDetails.subtitle')}</DrawerDescription>
          </DrawerHeader>
          <div className="overflow-y-auto px-4 pb-6 pt-2">{content}</div>
        </DrawerContent>
      </Drawer>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-lg overflow-y-auto p-5 [&_.close-button]:top-1 [&_.close-button]:right-1 no-scrollbar">
        <DialogHeader className="sr-only">
          <DialogTitle>{initialName ?? t('mosqueDetails.title')}</DialogTitle>
          <DialogDescription>{t('mosqueDetails.subtitle')}</DialogDescription>
        </DialogHeader>
        {content}
      </DialogContent>
    </Dialog>
  );
}
