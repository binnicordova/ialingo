import { useSetAtom } from 'jotai';
import { useCallback } from 'react';
import { Share } from 'react-native';

import { EXTRA_TIME_MINUTES } from '@/domain/wellbeing/screen-time';
import { shareAppMessage } from '@/infrastructure/content/store-links';
import { grantExtraTimeAtom } from '@/state/actions';

import { useT } from '../i18n/use-t';

/**
 * Time for the parental gate's modal to fade out before the share sheet
 * opens: iOS cannot present the sheet over a modal that is still closing.
 */
export const SHARE_AFTER_GATE_MS = 450;

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/**
 * More play time, sharing first (ADR 0012). Only call it behind the parental
 * gate. The system share sheet opens with iaLingo's store links; when it
 * closes, the extra minutes are added. Sharing is offered, never required:
 * the minutes come whether the grown-up shared or closed the sheet (App Store
 * Review Guideline 3.2.2 forbids making it a condition, and Android cannot
 * tell the two apart). The app sends nothing itself.
 */
export function useShareForTime() {
  const { t } = useT();
  const grant = useSetAtom(grantExtraTimeAtom);
  return useCallback(
    async ({ afterGate }: { afterGate: boolean }) => {
      if (afterGate) await wait(SHARE_AFTER_GATE_MS);
      try {
        await Share.share({ message: shareAppMessage(t('shareAppMessage'), t('shareAppIos')) }, { dialogTitle: 'iaLingo' });
      } catch {
        // No share sheet here (a browser without the Web Share API): the minutes still come.
      }
      grant(EXTRA_TIME_MINUTES);
    },
    [grant, t],
  );
}
