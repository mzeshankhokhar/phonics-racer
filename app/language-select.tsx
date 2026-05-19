import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
} from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSettingsStore } from '../src/store';
import { AVAILABLE_LANGUAGES } from '../src/data';
import { COLORS } from '../src/constants';
import { LanguageCode } from '../src/types';
import { hapticLight } from '../src/utils/audio';

export default function LanguageSelectScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const primaryLanguage = useSettingsStore((s) => s.primaryLanguage);
  const setLanguage = useSettingsStore((s) => s.setLanguage);

  const COMING_SOON: { name: string; nativeName: string; flag: string }[] = [
    { name: 'Bengali',    nativeName: 'বাংলা',     flag: '🇧🇩' },
    { name: 'Turkish',    nativeName: 'Türkçe',    flag: '🇹🇷' },
    { name: 'Indonesian', nativeName: 'Bahasa',    flag: '🇮🇩' },
    { name: 'Persian',    nativeName: 'فارسی',     flag: '🇮🇷' },
    { name: 'Chinese',    nativeName: '中文',       flag: '🇨🇳' },
    { name: 'Spanish',    nativeName: 'Español',   flag: '🇪🇸' },
    { name: 'French',     nativeName: 'Français',  flag: '🇫🇷' },
    { name: 'Russian',    nativeName: 'Русский',   flag: '🇷🇺' },
  ];

  function select(code: LanguageCode) {
    hapticLight();
    setLanguage(code);
    router.back();
  }

  return (
    <LinearGradient
      colors={[COLORS.primaryDark, COLORS.primary]}
      style={[styles.container, { paddingTop: insets.top }]}
    >
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backText}>← Back</Text>
        </Pressable>
        <Text style={styles.title}>Choose Language</Text>
        <Text style={styles.subtitle}>اپنی زبان چنیں • अपनी भाषा चुनें</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.sectionLabel}>🌟 Available Now</Text>

        {AVAILABLE_LANGUAGES.map((pack) => {
          const active = pack.code === primaryLanguage;

          return (
            <Pressable
              key={pack.code}
              onPress={() => select(pack.code as LanguageCode)}
              style={[styles.langCard, active && styles.langCardActive]}
            >
              <Text style={styles.flag}>{pack.flag}</Text>

              <View style={styles.langInfo}>
                <Text style={styles.langName}>{pack.name}</Text>
                <Text style={styles.langNative}>{pack.nativeName}</Text>
                <View style={styles.metaRow}>
                  <Text style={styles.metaTag}>
                    {pack.direction === 'rtl' ? '← RTL' : 'LTR →'}
                  </Text>
                  <Text style={styles.metaTag}>{pack.letters.length} letters</Text>
                  <Text style={styles.metaTag}>{pack.worlds.length} worlds</Text>
                </View>
              </View>

              {active && <Text style={styles.checkmark}>✓</Text>}
            </Pressable>
          );
        })}

        <Text style={[styles.sectionLabel, { marginTop: 24 }]}>🔜 Coming Soon</Text>
        <View style={styles.comingSoonGrid}>
          {COMING_SOON.map((lang) => (
            <View key={lang.name} style={styles.comingSoonCard}>
              <Text style={styles.comingSoonFlag}>{lang.flag}</Text>
              <Text style={styles.comingSoonName}>{lang.nativeName}</Text>
              <Text style={styles.comingSoonSub}>{lang.name}</Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 20, paddingBottom: 16 },
  backBtn: { paddingVertical: 8 },
  backText: { fontSize: 16, color: 'rgba(255,255,255,0.8)', fontWeight: '600' },
  title: { fontSize: 28, fontWeight: '900', color: '#FFFFFF', marginTop: 4 },
  subtitle: { fontSize: 13, color: 'rgba(255,255,255,0.7)', marginTop: 4 },
  scroll: { paddingHorizontal: 20, paddingBottom: 40 },
  sectionLabel: {
    fontSize: 16,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.85)',
    marginBottom: 12,
  },
  langCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: 16,
    padding: 14,
    marginBottom: 10,
    gap: 14,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  langCardActive: {
    borderColor: COLORS.starGold,
    backgroundColor: 'rgba(255,215,0,0.15)',
  },
  flag: { fontSize: 40 },
  langInfo: { flex: 1 },
  langName: { fontSize: 18, fontWeight: '800', color: '#FFFFFF' },
  langNative: { fontSize: 16, color: 'rgba(255,255,255,0.85)', marginTop: 2 },
  metaRow: { flexDirection: 'row', gap: 6, marginTop: 6, flexWrap: 'wrap' },
  metaTag: {
    fontSize: 11,
    color: COLORS.primaryLight,
    backgroundColor: 'rgba(255,255,255,0.1)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    fontWeight: '600',
  },
  checkmark: { fontSize: 28, color: COLORS.starGold },
  comingSoonGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 20 },
  comingSoonCard: {
    backgroundColor: 'rgba(255,255,255,0.07)',
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    width: '22%',
    minWidth: 72,
    opacity: 0.7,
  },
  comingSoonFlag: { fontSize: 28 },
  comingSoonName: { fontSize: 11, color: '#FFFFFF', fontWeight: '700', marginTop: 4, textAlign: 'center' },
  comingSoonSub: { fontSize: 10, color: 'rgba(255,255,255,0.6)', textAlign: 'center' },
});
