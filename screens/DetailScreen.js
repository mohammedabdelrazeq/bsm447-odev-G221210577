import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function DetailScreen({ route }) {
  const { city } = route.params || {};

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{city?.name || 'Şehir Bilinmiyor'}</Text>
      <View style={styles.card}>
        <Text style={styles.label}>Bölge / İl</Text>
        <Text style={styles.value}>{city?.admin1 || '-'}</Text>

        <Text style={styles.label}>Ülke</Text>
        <Text style={styles.value}>{city?.country || '-'}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1E293B',
    marginBottom: 16,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  label: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 8,
  },
  value: {
    fontSize: 18,
    fontWeight: '600',
    color: '#0F172A',
    marginTop: 2,
  },
});
