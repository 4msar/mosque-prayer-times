import { Button } from '@/components/ui/button';
import { useI18n } from '@/i18n';
import { Share2 } from 'lucide-react';
import { toast } from 'sonner';

export function ShareMosqueButton({ placeId, name }: { placeId: string; name?: string }) {
  const { t } = useI18n();

  const handleShare = async () => {
    const url = `${window.location.origin}/mosque/${placeId}`;
    const text = t('details.shareText', { name: name ?? '' });

    if (navigator.share) {
      try {
        await navigator.share({ title: name, text, url });
        return;
      } catch (err) {
        if ((err as DOMException)?.name === 'AbortError') return;
      }
    }

    try {
      await navigator.clipboard.writeText(url);
      toast.success(t('details.linkCopied'));
    } catch {
      toast.error(t('details.shareFailed'));
    }
  };

  return (
    <Button
      variant="outline"
      size="sm"
      className="shrink-0 gap-1.5 rounded-full"
      onClick={handleShare}
    >
      <Share2 className="h-3.5 w-3.5 text-primary" aria-hidden />
      {t('details.share')}
    </Button>
  );
}
