import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { Character } from '@/domain/characters/character';

import { AppText } from '../components/ui';
import { useSpeak } from '../hooks/use-speak';
import { translate, type StringKey } from '../i18n/strings';
import { useT } from '../i18n/use-t';
import { colors, radii, spacing } from '../theme/tokens';

/**
 * An exercise instruction, English first (ADR 0011). The big line is the
 * English the guide says (tap it to hear it again). For a child whose
 * language is not English, the same line in their language sits under it as
 * a small helper: tapping it is the one place where the child's own language
 * is spoken, so a child who is lost can always find out what to do.
 */
export function Instruction({ k, guide }: { k: StringKey; guide?: Character }) {
  const { t, locale } = useT();
  const { characterEnglish, native } = useSpeak();
  const english = translate('en', k);
  return (
    <View style={styles.wrap}>
      <Pressable
        testID="instruction"
        accessibilityRole="button"
        accessibilityLabel={english}
        onPress={() => characterEnglish(english, guide)}
      >
        <AppText variant="heading" center>
          {english}
        </AppText>
      </Pressable>
      {locale !== 'en' ? (
        <Pressable
          testID="instruction-help"
          accessibilityRole="button"
          accessibilityLabel={`${t('hearInMyLanguage')}: ${t(k)}`}
          onPress={() => native(t(k), guide)}
          hitSlop={8}
          style={({ pressed }) => [styles.helper, pressed && styles.helperPressed]}
        >
          <Text style={styles.helperIcon}>💬</Text>
          <AppText variant="small" color={colors.inkSoft} style={styles.helperText}>
            {t(k)}
          </AppText>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', gap: spacing.xs, marginTop: spacing.xs },
  helper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: 4,
    borderRadius: radii.pill,
    backgroundColor: 'rgba(255,255,255,0.6)',
    maxWidth: '100%',
  },
  helperPressed: { opacity: 0.6 },
  helperIcon: { fontSize: 14 },
  helperText: { flexShrink: 1 },
});
