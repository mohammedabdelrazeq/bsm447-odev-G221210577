import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useIsFocused } from '@react-navigation/native';

const STORAGE_KEY = 'saved_cities';

export default function SavedScreen({ navigation }) {
  const [savedCities, setSavedCities] = useState([]);
  const [loading, setLoading] = useState(true);
  const isFocused = useIsFocused();

  async function loadSavedCities() {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      const list = raw ? JSON.parse(raw) : [];
      setSavedCities(list);
    } catch (err) {
      console.log('Kaydedilen şehirler yüklenemedi:', err.message);
      setSavedCities([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (isFocused) {
      loadSavedCities();
    }
  }, [isFocused]);

  async function handleRemoveCity(cityId) {
    try {
      const updatedList = savedCities.filter((item) => item.id !== cityId);
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updatedList));
      setSavedCities(updatedList);
    } catch (err) {
      console.log('Şehir kaldırılırken hata oluştu:', err.message);
    }
  }

  function renderSavedItem({ item }) {
    const subtitle = [item.admin1, item.country].filter(Boolean).join(', ');

    return (
      <View style={styles.card}>
        <TouchableOpacity
          style={styles.cityInfo}
          onPress={() => navigation.navigate('Detay', { city: item })}
        >
          <Text style={styles.cityName}>{item.name}</Text>
          {subtitle ? <Text style={styles.citySubtitle}>{subtitle}</Text> : null}
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.removeButton}
          onPress={() => handleRemoveCity(item.id)}
        >
          <Text style={styles.removeButtonText}>Kaldır</Text>
        </TouchableOpacity>
      </View>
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
        data={savedCities}
        keyExtractor={(item) => String(item.id)}
        renderItem={renderSavedItem}
        contentContainerStyle={
          savedCities.length === 0 ? styles.emptyListContent : styles.listContent
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyTitle}>Henüz kaydedilmiş şehir yok.</Text>
            <Text style={styles.emptySubtitle}>
              Şehir detay ekranından favorilerinizi kaydedebilirsiniz.
            </Text>
          </View>
        }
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
  emptyListContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 24,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  cityInfo: {
    flex: 1,
    paddingRight: 12,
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
  removeButton: {
    backgroundColor: '#FEE2E2',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 8,
  },
  removeButtonText: {
    color: '#DC2626',
    fontSize: 14,
    fontWeight: '600',
  },
  emptyContainer: {
    alignItems: 'center',
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1E293B',
    textAlign: 'center',
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 15,
    color: '#64748B',
    textAlign: 'center',
  },
});
