import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';

const DUMMY_CITY = {
  id: 1,
  name: 'Sakarya',
  admin1: 'Sakarya',
  country: 'Türkiye',
  latitude: 40.7569,
  longitude: 30.3781,
};

export default function ListScreen({ navigation }) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Şehir Ara</Text>

      <TouchableOpacity
        style={styles.button}
        onPress={() => navigation.navigate('Detay', { city: DUMMY_CITY })}
      >
        <Text style={styles.buttonText}>Sakarya Detayını Gör (Test)</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1E293B',
    marginBottom: 20,
  },
  button: {
    backgroundColor: '#2563EB',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 10,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
