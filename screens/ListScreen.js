import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';

const DEFAULT_QUERY = 'san';
const API_COUNT = 50;
const PAGE_SIZE = 10;

export default function ListScreen({ navigation }) {
  const [searchText, setSearchText] = useState('');
  const [cities, setCities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  async function fetchCities(queryText) {
    setLoading(true);
    setError(null);
    try {
      const url = `https://geocoding-api.open-meteo.com/v1/search?count=${API_COUNT}&language=tr&name=${encodeURIComponent(queryText)}`;
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error('Sunucu yanıt vermedi');
      }
      const data = await response.json();
      setCities(data.results || []);
      setVisibleCount(PAGE_SIZE);
    } catch (err) {
      console.log('Şehirler yüklenirken hata oluştu:', err.message);
      setError('Bağlantı hatası. İnternet bağlantınızı kontrol edin.');
      setCities([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const query = searchText.trim().toLocaleLowerCase('tr-TR');

    if (query.length === 1) {
      return;
    }

    const activeQuery = query.length === 0 ? DEFAULT_QUERY : query;

    const timer = setTimeout(() => {
      fetchCities(activeQuery);
    }, 400);

    return () => clearTimeout(timer);
  }, [searchText]);

  function handleRetry() {
    const query = searchText.trim().toLocaleLowerCase('tr-TR');
    const activeQuery = query.length >= 2 ? query : DEFAULT_QUERY;
    fetchCities(activeQuery);
  }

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

  const visibleCities = cities.slice(0, visibleCount);
  const hasMore = visibleCount < cities.length;

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.searchInput}
        placeholder="Şehir ara... (ör. Sakarya, İstanbul)"
        placeholderTextColor="#94A3B8"
        value={searchText}
        onChangeText={setSearchText}
        autoCorrect={false}
      />

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#2563EB" />
        </View>
      ) : error ? (
        <View style={styles.center}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={handleRetry}>
            <Text style={styles.retryText}>Tekrar dene</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={visibleCities}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderCityItem}
          contentContainerStyle={styles.listContent}
          keyboardShouldPersistTaps="handled"
          ListEmptyComponent={
            !loading && cities.length === 0 ? (
              <Text style={styles.emptyText}>Sonuç bulunamadı.</Text>
            ) : null
          }
          ListFooterComponent={
            hasMore ? (
              <TouchableOpacity
                style={styles.loadMoreButton}
                onPress={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
              >
                <Text style={styles.loadMoreText}>
                  Daha fazla ({visibleCities.length} / {cities.length})
                </Text>
              </TouchableOpacity>
            ) : null
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
  },
  searchInput: {
    backgroundColor: '#FFFFFF',
    margin: 16,
    marginBottom: 8,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    fontSize: 16,
    color: '#0F172A',
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 16,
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
  emptyText: {
    textAlign: 'center',
    fontSize: 16,
    color: '#64748B',
    marginTop: 32,
  },
  loadMoreButton: {
    backgroundColor: '#2563EB',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 6,
    marginBottom: 12,
  },
  loadMoreText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
  },
  errorText: {
    fontSize: 16,
    color: '#DC2626',
    textAlign: 'center',
    marginBottom: 16,
  },
  retryButton: {
    backgroundColor: '#2563EB',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 10,
  },
  retryText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
  },
});
