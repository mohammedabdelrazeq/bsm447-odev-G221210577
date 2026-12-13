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

const STORAGE_KEY = 'saved_cities';

function getWeatherEmoji(code) {
  if (code === 0) return '☀️';
  if (code >= 1 && code <= 3) return '⛅';
  if (code >= 45 && code <= 48) return '🌫️';
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return '🌧️';
  if ((code >= 71 && code <= 77) || (code >= 85 && code <= 86)) return '❄️';
  if (code >= 95 && code <= 99) return '⛈️';
  return '☁️';
}

function formatTime(isoString) {
  if (!isoString) return '-';
  return isoString.includes('T') ? isoString.split('T')[1] : isoString;
}

function formatDate(dateString) {
  if (!dateString) return '-';
  return dateString.split('-').reverse().join('.');
}

export default function DetailScreen({ route }) {
  const { city } = route.params || {};
  const [forecast, setForecast] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    async function checkIfSaved() {
      if (city?.id == null) {
        setIsSaved(false);
        return;
      }

      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        const savedList = raw ? JSON.parse(raw) : [];
        const exists = savedList.some((item) => item.id === city.id);
        setIsSaved(exists);
      } catch (err) {
        console.log('Kayıt durumu kontrol edilemedi:', err.message);
      }
    }

    checkIfSaved();
  }, [city?.id]);

  async function handleToggleSave() {
    if (!city || city.id == null) {
      return;
    }

    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      const savedList = raw ? JSON.parse(raw) : [];
      const exists = savedList.some((item) => item.id === city.id);

      if (exists) {
        const updatedList = savedList.filter((item) => item.id !== city.id);
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updatedList));
        setIsSaved(false);
      } else {
        const updatedList = [city, ...savedList];
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updatedList));
        setIsSaved(true);
      }
    } catch (err) {
      console.log('Şehir kaydedilirken hata oluştu:', err.message);
    }
  }

  async function fetchForecast() {
    if (city?.latitude == null || city?.longitude == null) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${city.latitude}&longitude=${city.longitude}&timezone=Europe%2FIstanbul&daily=uv_index_max,sunrise,sunset,weather_code`;
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error('Sunucu yanıt vermedi');
      }
      const data = await response.json();

      if (data.daily && data.daily.time) {
        const mergedDays = data.daily.time.map((date, index) => ({
          date: date,
          uvIndexMax: data.daily.uv_index_max[index],
          sunrise: data.daily.sunrise[index],
          sunset: data.daily.sunset[index],
          weatherCode: data.daily.weather_code[index],
        }));
        setForecast(mergedDays);
      } else {
        setForecast([]);
      }
    } catch (err) {
      console.log('Tahmin yüklenirken hata oluştu:', err.message);
      setError('Bağlantı hatası. Tahmin yüklenemedi.');
      setForecast([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchForecast();
  }, [city?.latitude, city?.longitude]);

  function renderHeader() {
    return (
      <View>
        <Text style={styles.title}>{city?.name || 'Şehir Bilinmiyor'}</Text>
        <View style={styles.card}>
          <Text style={styles.label}>Bölge / İl</Text>
          <Text style={styles.value}>{city?.admin1 || '-'}</Text>

          <Text style={styles.label}>Ülke</Text>
          <Text style={styles.value}>{city?.country || '-'}</Text>
        </View>

        <TouchableOpacity
          style={[
            styles.saveButton,
            isSaved ? styles.saveButtonSaved : styles.saveButtonDefault,
          ]}
          onPress={handleToggleSave}
        >
          <Text style={styles.saveButtonText}>
            {isSaved ? 'Kaydedildi (Kaldır)' : 'Kaydet'}
          </Text>
        </TouchableOpacity>

        <Text style={styles.sectionTitle}>7 Günlük UV ve Gün Işığı Tahmini</Text>
      </View>
    );
  }

  function renderDayItem({ item }) {
    return (
      <View style={styles.dayCard}>
        <View style={styles.dayHeader}>
          <Text style={styles.dateText}>{formatDate(item.date)}</Text>
          <Text style={styles.weatherEmoji}>
            {getWeatherEmoji(item.weatherCode)}
          </Text>
        </View>

        <View style={styles.row}>
          <Text style={styles.rowLabel}>Maks. UV</Text>
          <Text style={styles.rowValue}>
            {item.uvIndexMax != null ? String(item.uvIndexMax) : '-'}
          </Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.rowLabel}>Gün Doğumu</Text>
          <Text style={styles.rowValue}>{formatTime(item.sunrise)}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.rowLabel}>Gün Batımı</Text>
          <Text style={styles.rowValue}>{formatTime(item.sunset)}</Text>
        </View>
      </View>
    );
  }

  if (loading) {
    return (
      <View style={styles.container}>
        <View style={styles.topHeader}>{renderHeader()}</View>
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#2563EB" />
        </View>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.container}>
        <View style={styles.topHeader}>{renderHeader()}</View>
        <View style={styles.center}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={fetchForecast}>
            <Text style={styles.retryText}>Tekrar dene</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={forecast}
        keyExtractor={(item) => item.date}
        renderItem={renderDayItem}
        ListHeaderComponent={renderHeader}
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
  listContent: {
    padding: 20,
  },
  topHeader: {
    padding: 20,
    paddingBottom: 0,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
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
  saveButton: {
    marginTop: 14,
    paddingVertical: 13,
    borderRadius: 10,
    alignItems: 'center',
  },
  saveButtonDefault: {
    backgroundColor: '#2563EB',
  },
  saveButtonSaved: {
    backgroundColor: '#16A34A',
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1E293B',
    marginTop: 20,
    marginBottom: 12,
  },
  dayCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  dayHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 10,
    marginBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  dateText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0F172A',
  },
  weatherEmoji: {
    fontSize: 26,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  rowLabel: {
    fontSize: 14,
    color: '#64748B',
  },
  rowValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0F172A',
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
