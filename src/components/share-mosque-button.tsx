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
      variant="ghost"
      size="sm"
      className="h-7 gap-1.5 px-2 text-xs text-green-700 hover:text-green-800"
      onClick={handleShare}
    >
      <Share2 className="h-3 w-3" />
      {t('details.share')}
    </Button>
  );
}
