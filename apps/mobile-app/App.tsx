import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View } from 'react-native';
import { REFERENCE_CATALOG, STATUS_COLOR, classify } from '@lab/shared';
import { config } from './src/config';

// Demo: one sample reading to prove the shared catalog wiring works.
const sample = REFERENCE_CATALOG[0];
const sampleValue = 19.2; // intentionally "high" to show the red status
const status = classify(sampleValue, sample);

export default function App() {
  return (
    <View style={styles.container}>
      <Text style={styles.kicker}>AI Lab Results Explainer</Text>
      <Text style={styles.label}>{sample.label}</Text>
      <Text style={[styles.value, { color: STATUS_COLOR[status] }]}>
        {sampleValue} {sample.unit}
      </Text>
      <Text style={[styles.status, { color: STATUS_COLOR[status] }]}>
        {status.toUpperCase()} (ref {sample.low}–{sample.high})
      </Text>
      <Text style={styles.hint}>Edit App.tsx to start building.</Text>
      <Text style={styles.env}>
        env: {config.appEnv} · api: {config.apiUrl || '—'}
      </Text>
      <StatusBar style="dark" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  kicker: { fontSize: 14, color: '#667085', marginBottom: 24 },
  label: { fontSize: 20, color: '#101828', marginBottom: 4 },
  value: { fontSize: 56, fontWeight: '700' },
  status: { fontSize: 16, fontWeight: '600', marginTop: 8 },
  hint: { fontSize: 13, color: '#98A2B3', marginTop: 40 },
  env: { fontSize: 12, color: '#98A2B3', marginTop: 8 },
});
