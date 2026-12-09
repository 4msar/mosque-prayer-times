import { useIsMobile } from '@/hooks/use-mobile';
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
import { useI18n } from '@/i18n';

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
  const isMobile = useIsMobile();
  const { t } = useI18n();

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
            <DrawerTitle>{initialName ?? t('header.mosqueDetails')}</DrawerTitle>
            <DrawerDescription>{t('details.overlayDescription')}</DrawerDescription>
          </DrawerHeader>
          <div className="overflow-y-auto px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-2">
            {content}
          </div>
        </DrawerContent>
      </Drawer>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="no-scrollbar max-h-[90vh] max-w-lg gap-3 overflow-y-auto p-5 pt-4">
        <DialogHeader className="min-h-8 justify-center pr-10 text-left">
          <DialogTitle className="text-sm font-medium text-muted-foreground">
            {t('header.mosqueDetails')}
          </DialogTitle>
          <DialogDescription className="sr-only">{t('details.overlayDescription')}</DialogDescription>
        </DialogHeader>
        {content}
      </DialogContent>
    </Dialog>
  );
}
