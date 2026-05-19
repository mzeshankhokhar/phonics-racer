import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  Pressable,
  Animated,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { LanguageCode } from '../../types';
import { LanguagePack } from '../../types';
import {
  buildDownloadList,
  downloadLanguagePack,
  getDownloadedCount,
  isLanguageFullyDownloaded,
  deleteLanguagePack,
  registerDownloadedFiles,
  DownloadSignal,
} from '../../utils/ttsDownload';
import { COLORS } from '../../constants';

interface Props {
  visible: boolean;
  langCode: LanguageCode;
  pack: LanguagePack;
  onClose: () => void;
}

type Status = 'checking' | 'idle' | 'downloading' | 'done' | 'error';

export default function LanguageDownloadModal({ visible, langCode, pack, onClose }: Props) {
  const [status, setStatus] = useState<Status>('checking');
  const [done, setDone] = useState(0);
  const [total, setTotal] = useState(0);
  const [downloaded, setDownloaded] = useState(0);
  const progressAnim = useRef(new Animated.Value(0)).current;
  const signalRef = useRef<DownloadSignal>({ cancelled: false });

  const total_ = buildDownloadList(langCode, pack).length;

  // Check existing download status when modal opens
  useEffect(() => {
    if (!visible) return;
    signalRef.current = { cancelled: false };
    setStatus('checking');
    setDone(0);

    const count = getDownloadedCount(langCode, pack);
    const full = isLanguageFullyDownloaded(langCode, pack);
    if (full) registerDownloadedFiles(langCode, pack);
    setDownloaded(count);
    setTotal(total_);
    setStatus(full ? 'done' : 'idle');
  }, [visible, langCode]);

  // Animate progress bar
  useEffect(() => {
    if (total === 0) return;
    Animated.timing(progressAnim, {
      toValue: done / total,
      duration: 200,
      useNativeDriver: false,
    }).start();
  }, [done, total]);

  async function startDownload() {
    signalRef.current = { cancelled: false };
    setStatus('downloading');
    setDone(0);
    setTotal(total_);

    const result = await downloadLanguagePack(
      langCode,
      pack,
      (d, t) => { setDone(d); setTotal(t); },
      signalRef.current,
    );

    if (result === 'done') {
      setDownloaded(getDownloadedCount(langCode, pack));
      setStatus('done');
    } else if (result === 'cancelled') {
      setStatus('idle');
    } else {
      setStatus('error');
    }
  }

  function cancelDownload() {
    signalRef.current.cancelled = true;
    setStatus('idle');
  }

  function handleDelete() {
    deleteLanguagePack(langCode);
    setDownloaded(0);
    setStatus('idle');
  }

  function handleClose() {
    if (status === 'downloading') signalRef.current.cancelled = true;
    onClose();
  }

  const pct = total > 0 ? Math.round((done / total) * 100) : 0;
  const estMB = ((total_ * 18) / 1024).toFixed(1); // ~18KB per file

  return (
    <Modal transparent visible={visible} animationType="fade" onRequestClose={handleClose}>
      <View style={styles.overlay}>
        <LinearGradient colors={[COLORS.primaryDark, COLORS.primary]} style={styles.card}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.flag}>{pack.flag}</Text>
            <View style={styles.headerText}>
              <Text style={styles.langName}>{pack.name}</Text>
              <Text style={styles.langNative}>{pack.nativeName}</Text>
            </View>
            <Pressable onPress={handleClose} style={styles.closeBtn}>
              <Text style={styles.closeTxt}>✕</Text>
            </Pressable>
          </View>

          <Text style={styles.sectionTitle}>🎙 Voice Pack</Text>

          {/* Status content */}
          {status === 'checking' && (
            <Text style={styles.infoText}>Checking download status…</Text>
          )}

          {status === 'idle' && (
            <>
              <Text style={styles.infoText}>
                Download the {pack.name} voice pack so letters are spoken in{' '}
                <Text style={styles.bold}>{pack.nativeName}</Text> — even offline.
              </Text>
              <Text style={styles.sizeText}>
                {total_} audio clips · ~{estMB} MB
              </Text>
              {downloaded > 0 && (
                <Text style={styles.partialText}>
                  {downloaded}/{total_} files already downloaded
                </Text>
              )}
            </>
          )}

          {status === 'downloading' && (
            <>
              <Text style={styles.infoText}>
                Downloading {pack.nativeName} voice pack…
              </Text>
              <View style={styles.progressTrack}>
                <Animated.View
                  style={[
                    styles.progressFill,
                    {
                      width: progressAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: ['0%', '100%'],
                      }),
                    },
                  ]}
                />
              </View>
              <Text style={styles.progressText}>
                {done} / {total} files · {pct}%
              </Text>
            </>
          )}

          {status === 'done' && (
            <>
              <View style={styles.doneRow}>
                <Text style={styles.doneIcon}>✅</Text>
                <Text style={styles.doneText}>
                  Voice pack ready! {downloaded}/{total_} files downloaded.
                </Text>
              </View>
              <Text style={styles.infoText}>
                {pack.nativeName} letters will be spoken offline using the downloaded voice.
              </Text>
            </>
          )}

          {status === 'error' && (
            <Text style={styles.errorText}>
              Download failed. Check your internet connection and try again.
            </Text>
          )}

          {/* Action buttons */}
          <View style={styles.btnRow}>
            {(status === 'idle' || status === 'error') && (
              <Pressable style={styles.primaryBtn} onPress={startDownload}>
                <Text style={styles.primaryBtnTxt}>
                  ⬇ {downloaded > 0 ? 'Resume Download' : 'Download Voice Pack'}
                </Text>
              </Pressable>
            )}

            {status === 'downloading' && (
              <Pressable style={styles.cancelBtn} onPress={cancelDownload}>
                <Text style={styles.cancelBtnTxt}>⏹ Cancel</Text>
              </Pressable>
            )}

            {status === 'done' && (
              <>
                <Pressable style={styles.primaryBtn} onPress={handleClose}>
                  <Text style={styles.primaryBtnTxt}>Done</Text>
                </Pressable>
                <Pressable style={styles.deleteBtn} onPress={handleDelete}>
                  <Text style={styles.deleteBtnTxt}>🗑 Delete Pack</Text>
                </Pressable>
              </>
            )}
          </View>
        </LinearGradient>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  card: {
    width: '100%',
    borderRadius: 24,
    padding: 24,
    gap: 14,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  flag: { fontSize: 44 },
  headerText: { flex: 1 },
  langName: { fontSize: 20, fontWeight: '900', color: '#fff' },
  langNative: { fontSize: 15, color: 'rgba(255,255,255,0.8)' },
  closeBtn: {
    width: 32, height: 32, borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center', justifyContent: 'center',
  },
  closeTxt: { color: '#fff', fontSize: 14, fontWeight: '700' },
  sectionTitle: { fontSize: 16, fontWeight: '800', color: COLORS.starGold },
  infoText: { fontSize: 14, color: 'rgba(255,255,255,0.85)', lineHeight: 22 },
  bold: { fontWeight: '800', color: '#fff' },
  sizeText: { fontSize: 12, color: 'rgba(255,255,255,0.6)' },
  partialText: { fontSize: 12, color: COLORS.starGold, fontWeight: '600' },
  progressTrack: {
    height: 12,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 6,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.starGold,
    borderRadius: 6,
  },
  progressText: { fontSize: 13, color: 'rgba(255,255,255,0.8)', textAlign: 'center' },
  doneRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  doneIcon: { fontSize: 28 },
  doneText: { flex: 1, fontSize: 14, color: '#fff', fontWeight: '700' },
  errorText: { fontSize: 14, color: '#ff6b6b', lineHeight: 22 },
  btnRow: { gap: 10, marginTop: 4 },
  primaryBtn: {
    backgroundColor: COLORS.secondary,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
  },
  primaryBtnTxt: { fontSize: 16, fontWeight: '800', color: '#fff' },
  cancelBtn: {
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
  },
  cancelBtnTxt: { fontSize: 16, fontWeight: '700', color: '#fff' },
  deleteBtn: {
    backgroundColor: 'rgba(231,76,60,0.25)',
    borderRadius: 14,
    paddingVertical: 10,
    alignItems: 'center',
  },
  deleteBtnTxt: { fontSize: 14, fontWeight: '700', color: '#ff6b6b' },
});
