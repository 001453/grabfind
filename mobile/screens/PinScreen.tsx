import React from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ViewStyle, TextStyle } from "react-native";

type Palette = { card: string; input: string; text: string; textMuted: string };

export type PinScreenProps = {
  styles: { card: ViewStyle; cardTitle: TextStyle; cardText: TextStyle; input: ViewStyle; btn: ViewStyle; btnText: TextStyle };
  palette: Palette;
  t: (key: string) => string;
  pinInput: string;
  setPinInput: (v: string) => void;
  onUnlock: () => void;
};

export function PinScreen({ styles, palette, t, pinInput, setPinInput, onUnlock }: PinScreenProps) {
  return (
    <View style={[styles.card, { backgroundColor: palette.card }]}>
      <Text style={[styles.cardTitle, { color: palette.text }]}>{t("appLocked")}</Text>
      <Text style={[styles.cardText, { color: palette.textMuted }]}>{t("enterPin")}</Text>
      <TextInput
        style={[styles.input, { backgroundColor: palette.input, color: palette.text }]}
        placeholder="PIN"
        placeholderTextColor={palette.textMuted}
        value={pinInput}
        onChangeText={setPinInput}
        keyboardType="number-pad"
        maxLength={6}
        secureTextEntry
        accessibilityLabel="PIN"
        accessibilityHint={t("enterPin")}
      />
      <TouchableOpacity style={styles.btn} onPress={onUnlock} accessibilityLabel={t("unlock")} accessibilityRole="button">
        <Text style={styles.btnText}>{t("unlock")}</Text>
      </TouchableOpacity>
    </View>
  );
}
