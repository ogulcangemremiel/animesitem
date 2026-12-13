# Gece Nöbeti

[Oyunu tarayıcıda aç](https://anime-katalog-og-324.moderncastle8.chatgpt.site/gece.html) · [Sunum akışı](#sunum-akışı) · [Yerel kurulum](#yerel-kurulum)

Gece Nöbeti, tarayıcıda çalışan tek oyunculu bir hayatta kalma oyunudur. Oyuncu karakteri hareket ettirir, silahlar otomatik saldırır. Bir yandan düşmanlardan kaçarken bir yandan deneyim kristallerini toplamak, hangi silahı geliştireceğine karar vermek ve doğru anda risk almak gerekir.

**Örnek karar** — Bir boss yaklaşırken etrafındaki düşmanlar hızlanır ve daha az hasar alır. Oyuncu onları turuncu çemberin dışına çekebilir veya bonusu kaynağında kesmek için önce boss'u düşürmeyi deneyebilir.

## Sunum akışı

| Süre | Ekranda göster | Anlatılacak fikir |
|---|---|---|
| 0:00–0:30 | Fener Avlusu'nda hareket et. | Karakterin yönünü oyuncu belirler. Otomatik saldırılar konum seçimini önemli hâle getirir. |
| 0:30–1:00 | Düşmanları yen, kristalleri topla. | Hasar sayıları ve geri itme, vuruşun sonucunu gösterir. Altın otomatik eklenir, deneyim için kristale yaklaşmak gerekir. |
| 1:00–1:30 | İlk seviye seçiminde üç kartı karşılaştır. | Bir eklenti kısa vadede hayatta kalmayı kolaylaştırırken ileride bir silahı evrimleştirebilir. |
| 1:30–2:00 | İlk boss'un turuncu alanını ve kalkan işaretlerini göster. | Alan kontrolü, hız ve hasar direnci aynı anda hesaplanır. İlk boss oyun süresinin 45. saniyesinde gelir. |
| 2:00–2:30 | Haritada farklı bir bölgeye ilerle. | Bambu duvarları yolu değiştirir, buzda karakter kayar, mezarlıkta kırılan taşlardan düşman çıkar. |
| 2:30–3:00 | Kodda `Night.tick` metodunu ve denge testini göster. | Oyun mantığı çizimden ayrıldığı için kurallar tarayıcı açmadan sınanabilir. |

Seçim ekranlarında oyun saati durur. Sunum süresi kısaysa kurtadamın 3. dakikadan önce çıkmadığını `balance-test.mjs` üzerinden gösterebilirsin.

## Kontroller

| Girdi | İşlev |
|---|---|
| WASD, yön tuşları veya sürükleme | Hareket |
| Esc | Duraklatma ve devam etme |
| E veya alışveriş düğmesi | Yakındaki Tanuki ile alışveriş |
| ♪ | Öldürme seslerini açma ve kapatma |

## Gelişim ve ekonomi

Kristaller turkuaz, sarı, kırmızı ve mor sırasıyla **1, 2, 4 ve 8 XP** verir. Her seviye için gereken deneyim artar. Her normal düşman 1, her boss 15 altın kazandırır. Altın yarasa 15 saniye içinde yakalanırsa 200 altın ve bir seviye verir.

Tanuki her üç dakikada bir gelir ve 45 saniye kalır. Tam iyileşme 100, eklenti seçimi 300, seviye artışı 400 altındır. Altın ve ses tercihi tarayıcının yerel depolamasında saklanır. Farklı cihazlar arasında eşitlenmez.

### Yedi silah evrimi

Silah ve karşısındaki eklenti en az **5. seviyeye** geldiğinde evrim otomatik açılır.

| Silah | Eklenti | Evrim | Etki |
|---|---|---|---|
| Kamçı | Yaşam özü | Kan Kamçısı | İki yöne saldırır ve isabette can verir. |
| Lazer | Zaman bükümü | Prizma Lazeri | Üç ışın gönderir. |
| Bıçak | İkiz Yankı | İkiz Hançer | Bıçak sayısını ikiye katlar. |
| Yörünge | Tilkinin Kolu | Güneş Halkası | Ters yönde dönen ikinci halka ekler. |
| Çapraz ateş | Çoklu Atış | Yıldız Patlaması | Eşit açılarla çıkan atışlar düşmanları delip geçer. |
| Ok | Kızıl mühür | Kaya Güllesi | Çarptığında çevreye hasar verir. |
| Zehirli iz | Uzun Menzil | Zehirli Balçık | Zehirli zemindeki düşmanları %55 yavaşlatır. |

## Düşmanlar ve zamanlama

- **Gölge Canavarı** doğrudan koşar. **Ana Slime** hayatta kaldıkça yavru çıkarır. Aynı anda en fazla iki ana slime ve 16 yavru bulunur.
- **Hayalet** uzaktan büyü atar. **Kadim Ağaç** yakınındakilere zamanla hasar verir.
- **Hırsız Goblin** yerdeki kristalleri toplar. 16 saniye içinde yenilirse çaldığı deneyim geri alınır.
- **Kurtadam ve Ak Kurtadam** ilk üç dakika sahaya çıkmaz. Ak Kurtadam 0,5 saniyelik hazırlığın başında hedefi sabitler. Oyuncu yana kaçarak saldırıyı atlatabilir.
- **Boss alanı** 240 oyun birimi içindeki normal düşmanları %25 hızlandırır ve aldıkları hasarı %25 azaltır. İki alan çakıştığında bonus bir kez uygulanır. Örneğin 40 hasar alan düşman çember içinde 30 hasar alır.
- **Grim Reaper** 15. dakikada ortaya çıkar ve temasta turu bitirir.

Kırılabilir fenerler 10 saniyede bir çıkar. Her 20 saniyede bir tapınak veya lanetli sandık etkinliği oluşur. Tapınakta 10 saniye kalmak ücretsiz eklenti kazandırır. Lanetli sandık güçlü bir ödül karşılığında düşmanları oyuncunun çevresine toplar.

## Teknik yapı

Grafikler Canvas 2D ile çizilir. Sesler Web Audio API ile üretilir. Harici oyun motoru veya çevrim içi hesap gerekmez.

| Dosya | Sorumluluk |
|---|---|
| [index.html](index.html) | Oyun ekranı, menüler ve mobil yerleşim |
| [web/gece.js](web/gece.js) | Klavye ve dokunma girdileri, çizim, ses ve kayıt |
| [web/nobet.js](web/nobet.js) | Oyun durumu, düşman davranışları, ödüller ve silahlar |
| [web/regions.js](web/regions.js) | Bölgeler, engeller, yol bulma ve tüccar |
| [web/terrain.js](web/terrain.js) | Zemin dokuları ve ışıklar |

Her karede geçen süre küçük adımlara bölünür. `Night.tick` hareketi, saldırıları, çarpışmaları ve ödülleri günceller. Çizim katmanı bu durumu ekrana taşır. Örneğin aynı `boosted` kontrolü hem düşmanın hız ve direncini hem de başının üzerindeki kalkanı belirler.

## Yerel kurulum

ZIP dosyasını çıkart. Windows'ta `index.html` dosyasının bulunduğu klasörde PowerShell aç. Python 3 kuruluysa şu komutu çalıştır.

```powershell
py -m http.server 8000 --bind 127.0.0.1
```

[Oyunu yerel sunucuda aç](http://127.0.0.1:8000/). Sunucuyu durdurmak için Ctrl+C kullan. macOS veya Linux'ta aynı komutta `py` yerine `python3` yaz.

## Testler

Node.js 24 ile proje klasöründe çalıştır. Ek paket kurulumu gerekmez.

```sh
npm test
```

Yedi test dosyası temel oyun döngüsünü, eklentileri, etkinlikleri, bölgeleri, silah evrimlerini, özel düşmanları ve denge kurallarını sınar. Örneğin [denge testi](balance-test.mjs) 179,999 ve 180. saniyeleri karşılaştırır, alan bonuslarının birikmediğini ve bir düşmandan iki kez altın alınamadığını kontrol eder.

Bu depo Gece Nöbeti'nin bağımsız sürümüdür. Anime kataloğu, kullanıcı hesapları ve Sakura Yakalama ayrı projede kalır.
