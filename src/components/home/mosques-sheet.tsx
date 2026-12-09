import {
  LocationDeniedNotice,
  PanelBody,
  PanelHeading,
  type MosquesPanelProps,
} from '@/components/home/mosques-panel';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { useState } from 'react';
import { Drawer } from 'vaul';

export const SHEET_PEEK = '172px';
const SNAP_POINTS: (string | number)[] = [SHEET_PEEK, 0.55, 0.92];

export const MosquesSheet = ({
  collapse,
  ...props
}: MosquesPanelProps & { collapse?: boolean }) => {
  const [snap, setSnap] = useState<string | number | null>(SNAP_POINTS[0]);
  const expanded = snap === SNAP_POINTS[SNAP_POINTS.length - 1];

  const [prevCollapse, setPrevCollapse] = useState(collapse);
  if (collapse !== prevCollapse) {
    setPrevCollapse(collapse);
    if (collapse) setSnap(SNAP_POINTS[0]);
  }

  return (
    <Drawer.Root
      open
      modal={false}
      dismissible={false}
      snapPoints={SNAP_POINTS}
      activeSnapPoint={snap}
      setActiveSnapPoint={setSnap}
    >
      <Drawer.Portal>
        <Drawer.Content
          aria-describedby={undefined}
          className="fixed inset-x-0 bottom-0 z-30 flex h-[96dvh] flex-col rounded-t-2xl border-t bg-card shadow-[0_-8px_30px_-12px_rgb(0_0_0/0.35)] outline-none"
        >
          <Drawer.Title className="sr-only">Nearby mosques</Drawer.Title>
          <Drawer.Handle
            aria-label="Resize nearby mosques sheet"
            className="mx-auto! mt-2! mb-2! h-1.5! w-12! bg-muted-foreground/30!"
          />
          <div className="space-y-3 pb-3">
            {props.summary && <div className="px-4">{props.summary}</div>}
            <PanelHeading
              count={props.places.length}
              isLoading={props.isLoading || !!props.locating}
              action={
                <Button
                  variant="ghost"
                  size="icon"
                  className="-my-2 -mr-2 rounded-full"
                  aria-label={expanded ? 'Collapse list' : 'Expand list'}
                  onClick={() =>
                    setSnap(expanded ? SNAP_POINTS[0] : SNAP_POINTS[SNAP_POINTS.length - 1])
                  }
                >
                  {expanded ? <ChevronDown aria-hidden /> : <ChevronUp aria-hidden />}
                </Button>
              }
            />
          </div>
          <div
            className={cn(
              'min-h-0 flex-1 border-t pb-[env(safe-area-inset-bottom)]',
              expanded ? 'overflow-y-auto' : 'overflow-hidden'
            )}
          >
            {props.locationDenied && props.hasLocation && (
              <div className="pt-3">
                <LocationDeniedNotice onPickOnMap={props.onPickOnMap} />
              </div>
            )}
            <PanelBody {...props} />
          </div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
};
