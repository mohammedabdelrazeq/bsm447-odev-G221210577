import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';

const DEFAULT_QUERY = 'an';
const API_COUNT = 50;

export default function ListScreen({ navigation }) {
  const [cities, setCities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchCities() {
      try {
        const url = `https://geocoding-api.open-meteo.com/v1/search?count=${API_COUNT}&language=tr&name=${encodeURIComponent(DEFAULT_QUERY)}`;
        const response = await fetch(url);
        if (!response.ok) {
          throw new Error('Sunucu yanıt vermedi');
        }
        const data = await response.json();
        setCities(data.results || []);
      } catch (error) {
        console.error('Şehirler yüklenirken hata oluştu:', error);
        setCities([]);
      } finally {
        setLoading(false);
      }
    }

    fetchCities();
  }, []);

  function renderCityItem({ item }) {
    const subtitle = [item.admin1, item.country].filter(Boolean).join(', ');

    return (
      <TouchableOpacity
        style={styles.card}
        onPress={() => navigation.navigate('Detay', { city: item })}
      >
        <Text style={styles.cityName}>{item.name}</Text>
        {subtitle ? <Text style={styles.citySubtitle}>{subtitle}</Text> : null}
      </TouchableOpacity>
    );
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#2563EB" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={cities}
        keyExtractor={(item) => String(item.id)}
        renderItem={renderCityItem}
        contentContainerStyle={styles.listContent}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
  },
  center: {
    flex: 1,
    backgroundColor: '#F5F7FA',
    alignItems: 'center',
    justifyContent: 'center',
  },
  listContent: {
    padding: 16,
  },
  card: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  cityName: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#0F172A',
  },
  citySubtitle: {
    fontSize: 14,
    color: '#64748B',
    marginTop: 4,
  },
});
