# UV Hava Durumu — BSM447 Dönem Ödevi

React Native ve Expo kullanılarak geliştirilmiş 3 ekranlı (**Liste**, **Detay**, **Kaydedilenler**) hava durumu (UV ve gün ışığı) uygulaması.

## Öğrenci ve Proje Bilgileri

- **Öğrenci No:** G221210577
- **Konu:** K12 — Hava Durumu (Open-Meteo Geocoding + Forecast API)
- **Varyant:** d — UV ve gün ışığı (`uv_index_max`, `sunrise`, `sunset`, `weather_code`)
- **Ek Kural:** 6 — 10'ar 10'ar gösterme (`Daha fazla` düğmesi ile kademeli listeleme)
- **Kalıcı Veri Yöntemi:** `AsyncStorage` (`@react-native-async-storage/async-storage`, anahtar: şehir `id`)

## Bağlantılar

- **APK İndirme Bağlantısı (EAS Build):** [APK İndir](https://expo.dev/artifacts/eas/b-utfB39BT54s5lp8ckQfYxodNLF4Zo9rrZ69ONY7LQ.apk)
- **Uygulama Ekran Kaydı (Maks. 1 Dakika):** [Demo Videosunu İzle](https://drive.google.com/file/d/1J7d6yfQmJ9VI1-1dwHQKaAadrcTh0BlY/view?usp=drivesdk)

- **GitHub Deposu:** [bsm447-odev-G221210577](https://github.com/mohammedabdelrazeq/bsm447-odev-G221210577.git)

## Kullanılan API Adresleri

- **Şehir Arama (Geocoding):** `https://geocoding-api.open-meteo.com/v1/search?count=50&language=tr&name={arama}`
- **7 Günlük Tahmin (Forecast - Varyant d):** `https://api.open-meteo.com/v1/forecast?latitude={enlem}&longitude={boylam}&timezone=Europe%2FIstanbul&daily=uv_index_max,sunrise,sunset,weather_code`

## Uygulama Özellikleri

- **Liste Ekranı:** Open-Meteo Geocoding API ile büyük/küçük harfe duyarsız Türkçe şehir araması, 10'ar 10'ar sayfalama (`Daha fazla`), yükleniyor göstergesi ve bağlantı hatası durumunda `Tekrar dene` düğmesi.
- **Detay Ekranı:** Seçilen şehrin enlem/boylam bilgisiyle 7 günlük maksimum UV indeksi, gün doğumu, gün batımı saatleri, WMO hava kodu emojileri (`☀️`, `⛅`, `🌫️`, `🌧️`, `❄️`, `⛈️`) ve `Kaydet / Kaydedildi (Kaldır)` düğmesi.
- **Kaydedilenler Ekranı:** `AsyncStorage` üzerinde kalıcı olarak saklanan favori şehirlerin listelenmesi, detaya geçiş ve tek dokunuşla listeden kaldırma.

## Ekran Görüntüleri

| Liste Ekranı | Detay Ekranı | Kaydedilenler Ekranı |
| :---: | :---: | :---: |
| ![Liste Ekranı](./screenshots/liste.jpeg) | ![Detay Ekranı](./screenshots/detay.jpeg) | ![Kaydedilenler Ekranı](./screenshots/kaydedilenler.jpeg) |

## Kurulum ve Çalıştırma

```bash
npm install
npx expo start