import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';

export default function DetailScreen({ route }) {
  const { city } = route.params || {};
  const [forecast, setForecast] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (city?.latitude == null || city?.longitude == null) {
      setLoading(false);
      return;
    }

    async function fetchForecast() {
      setLoading(true);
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
        console.log('Tahmin yüklenirken hata oluştu:', err);
        setForecast([]);
      } finally {
        setLoading(false);
      }
    }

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
        <Text style={styles.sectionTitle}>7 Günlük UV ve Gün Işığı Tahmini</Text>
      </View>
    );
  }

  function renderDayItem({ item }) {
    return (
      <View style={styles.dayCard}>
        <View style={styles.row}>
          <Text style={styles.rowLabel}>Tarih</Text>
          <Text style={styles.rowValue}>{item.date}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.rowLabel}>Maks. UV</Text>
          <Text style={styles.rowValue}>{item.uvIndexMax}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.rowLabel}>Gün Doğumu</Text>
          <Text style={styles.rowValue}>{item.sunrise}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.rowLabel}>Gün Batımı</Text>
          <Text style={styles.rowValue}>{item.sunset}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.rowLabel}>Hava Kodu</Text>
          <Text style={styles.rowValue}>{item.weatherCode}</Text>
        </View>
      </View>
    );
  }

  if (loading) {
    return (
      <View style={styles.container}>
        <View style={styles.loadingHeader}>{renderHeader()}</View>
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#2563EB" />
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
  loadingHeader: {
    padding: 20,
    paddingBottom: 0,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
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
});
