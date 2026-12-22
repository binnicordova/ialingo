import { router } from 'expo-router';
import { useAtomValue } from 'jotai';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { EXTRA_TIME_MINUTES } from '@/domain/wellbeing/screen-time';
import { activePetAccessoryAtom, activePetAtom, screenTimeAtom } from '@/state/selectors';

import { ParentGateModal } from '../components/ParentGateModal';
import { AppText, BigButton, Screen } from '../components/ui';
import { useShareForTime } from '../hooks/use-share-for-time';
import { useSpeak } from '../hooks/use-speak';
import { useT } from '../i18n/use-t';
import { PetStage3D } from '../three/PetStage3D';
import { radii, spacing } from '../theme/tokens';

const NIGHT = '#2B2D5C';

/**
 * The daily limit is reached: the pet falls asleep. A calm, story-based stop
 * instead of an alarm. Only a grown-up can add time, behind the parental
 * gate, and sharing iaLingo with another family comes first (ADR 0012): the
 * share sheet opens, then the minutes are added however it was closed.
 */
export function BedtimeScreen() {
  const { t } = useT();
  const pet = useAtomValue(activePetAtom);
  const { limitReached } = useAtomValue(screenTimeAtom);
  const { english } = useSpeak();
  const shareForTime = useShareForTime();
  const [gate, setGate] = useState(false);
  const [sharing, setSharing] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => english('Good night! See you tomorrow!'), 600);
    return () => clearTimeout(timer);
  }, [english]);

  useEffect(() => {
    if (!limitReached) router.replace('/home');
  }, [limitReached]);

  const accessory = useAtomValue(activePetAccessoryAtom);

  const shareThenPlay = async () => {
    setGate(false);
    setSharing(true);
    await shareForTime({ afterGate: true });
    // The pet wakes up and the child goes back home (the effect above).
    english(`Yay! ${EXTRA_TIME_MINUTES} more minutes!`);
    setSharing(false);
  };

  return (
    <Screen background={NIGHT}>
      {pet ? (
        <PetStage3D
          blueprint={pet.species.blueprint}
          stage={pet.stage}
          accessory={accessory}
          sleeping
          background={NIGHT}
          ground="#5C6BC0"
          style={styles.stage}
          accessibilityLabel={pet.pet.nickname}
        />
      ) : null}
      <View style={styles.text}>
        <AppText variant="title" center color="#FFFFFF">
          🌙 {t('bedtimeTitle', { name: pet?.pet.nickname ?? '' })}
        </AppText>
        <AppText variant="body" center color="#D6D8FF">
          {t('bedtimeBody')}
        </AppText>
        <View style={styles.grownups}>
          <AppText variant="small" center color="#AEB2F0">
            {t('bedtimeShareHint', { n: EXTRA_TIME_MINUTES })}
          </AppText>
          <BigButton
            label={t('shareForTime', { n: EXTRA_TIME_MINUTES })}
            icon="📤"
            tone="sky"
            disabled={sharing}
            onPress={() => setGate(true)}
            testID="bedtime-share"
          />
          <BigButton label={t('parents')} icon="🔒" tone="neutral" compact onPress={() => router.push('/parents')} testID="bedtime-parents" />
        </View>
      </View>
      <ParentGateModal visible={gate} onPass={() => void shareThenPlay()} onCancel={() => setGate(false)} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  stage: { flex: 1, marginHorizontal: spacing.lg, borderRadius: radii.xl },
  text: { padding: spacing.xl, gap: spacing.md },
  grownups: { gap: spacing.sm, marginTop: spacing.xs },
});
