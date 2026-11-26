# Namaz vaxtları (Prayer Times Mini App)

[Aladhan API](https://aladhan.com/prayer-times-api) ilə namaz vaxtlarını göstərən mini veb tətbiq. Yalnız HTML, CSS və JavaScript ilə hazırlanıb (backend və database yoxdur).

## Funksiyalar

- **Günlük görünüş:** seçilmiş gün üçün Fajr, Sunrise, Dhuhr, Asr, Maghrib və Isha vaxtları
- **Aylıq görünüş:** seçilmiş ayın bütün günləri cədvəl şəklində
- Tarix seçimi, əvvəlki/sonrakı düymələri və "Bu gün" düyməsi
- Günlük və aylıq görünüş arasında keçid
- Loading vəziyyəti və xəta mesajı ("Yenidən cəhd et" düyməsi ilə)
- Responsive dizayn (mobil, planşet, desktop)

## API

```
https://api.aladhan.com/v1/calendar/{il}/{ay}?latitude=51.508515&longitude=-0.1254872&method=2
```

Məkan: London. Hesablama metodu: 2 (ISNA).

## Qovluq strukturu

```
prayer-times/
├── index.html   # səhifənin strukturu
├── style.css    # dizayn və responsive qaydalar
├── script.js    # API sorğusu və render məntiqi
└── README.md
```

## İşə salmaq

1. Qovluğu yükləyin.
2. `index.html` faylını brauzerdə açın (və ya VS Code-da **Live Server** ilə işlədin).
3. İnternet bağlantısı lazımdır, çünki vaxtlar API-dən alınır.

## İstifadə

- Yuxarıdakı **Günlük / Aylıq** tablarından görünüşü seçin.
- Tarix sahəsindən günü seçin, ya da ‹ › düymələrindən istifadə edin (günlük rejimdə gün, aylıq rejimdə ay dəyişir).
- Tapşırıqdakı nümunə üçün tarixi `2017-04-01` seçin.

## Texnologiyalar

HTML5 · CSS3 (Flexbox, Grid) · JavaScript (ES6+, `fetch`, `async/await`)
