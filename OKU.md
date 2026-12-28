# Tek Sepet, Bütün Sınıf

Sınıf telefonla katılır, tahta sunum bilgisayarında açılır. Kimsenin hesap açması gerekmez.

## Sınıfta kullanım (internetten, herkes kendi mobil verisiyle)

1. Sunum bilgisayarında **https://harunirsi.github.io/tek-sepet/tahta.html** adresini aç.
2. Sınıf tahtadaki QR kodu okutur, adını yazar.
3. Alttaki yeşil butonla turları ilerlet.

Kurulum, hesap ya da ortak Wi-Fi gerekmez. Bilgisayarda internet olmalı (telefonunun internetini paylaşman yeter).

### Sunumdan önce (5 dakikalık prova, mümkünse sınıfta)

1. Tahtayı sunumda kullanacağın bilgisayarda ve tarayıcıda aç. Gizli pencere kullanma.
2. Telefonunun Wi-Fi'ını kapat, QR kodu okut, adını yaz.
3. Turları baştan sona bir kez geç. Sonunda **Yeni oyun**'a bas.
4. Altta "Telefonlara ulaşılamıyor" yazarsa bilgisayarı telefonunun internetine bağlayıp sayfayı yenile.
5. Bilgisayarı şarja tak.

### Sınıfta bir şey ters giderse

| Ne oldu | Ne yap |
|---|---|
| Tarayıcı kapandı ya da sayfa yenilendi | Aynı adresi yeniden aç. 3 saat içinde oyun kaldığı yerden sürer, oda kodu değişmez |
| "Tahta başka bir sekmede açık" | **Burada devam et**'e bas |
| Bir telefon takıldı | O öğrenci sayfayı yenileyip **Katıl**'a bassın, aynı kişi olarak döner |
| "Tahta bulunamadı" yazan telefon | Tahtadaki QR kodu yeniden okutsun |
| 3. ya da 4. tur bitmiyor | **Turu bitir** |
| 5. turda bir takım bekliyor | Sırası gelen kişiyi bulsunlar. Telefonu kapandıysa görev 15 saniye sonra takımdan birine geçer |

### Bilmen gerekenler

- Mesajları ücretsiz, herkese açık üç aktarma sunucusu birlikte taşır (EMQX, Mosquitto, HiveMQ). Biri çökerse diğerleri sürdürür. Garantileri yoktur ve mesajlar dışarıdan görülebilir: öğrenciler yalnızca ilk adını ya da takma ad yazsın.
- İlk ekranda 90 saniye ses vermeyen telefon listeden düşer, ekranı açılınca kendiliğinden geri gelir.
- Kalabalık sınıfta (60+) 1. ve 2. turda tahtadaki isimler küçülür.
- Kod `docs/` klasöründedir. Aşağıdaki bölümler internetsiz yedek yöntemi anlatır.

## Yedek: başlatma (aynı Wi-Fi'da, internetsiz)

**Kolay yol (Windows):** `BASLAT.bat` dosyasına çift tıkla. Sunucu açılır, tahta tarayıcıda kendiliğinden gelir. Açılan siyah pencereyi etkinlik bitene kadar kapatma.

Elle başlatmak istersen:

1. Bu klasörde bir terminal aç (Windows: klasörün adres çubuğuna `cmd` yazıp Enter).
2. Şunu çalıştır: `dart sunucu.dart`
   Flutter kuruluysa Dart da kuruludur. Windows güvenlik duvarı sorarsa **İzin ver** de.
3. Terminalde yazan **TAHTA** adresini tarayıcıda aç ve projeksiyona yansıt.
4. Telefonlar tahtadaki QR kodu okutur.

Dart çalışmazsa ve bilgisayarda Node.js varsa: `node yedek/sunucu.js`

## Telefonlar bağlanamıyorsa

Telefonlar bilgisayarla aynı Wi-Fi'da olmalı. Bilgisayarın birden fazla adresi varsa terminaldeki diğer adresi tahtadaki "Telefon adresi" kutusuna yaz, QR kod kendiliğinden değişir.

Windows'ta okul ağı "Ortak (Public)" olarak görünüyorsa güvenlik duvarı telefonları engelleyebilir. Ayarlar > Ağ ve İnternet > Wi-Fi > ağın özellikleri bölümünden "Özel ağ" seç.

Okul Wi-Fi'ı cihazların birbirini görmesini engelliyorsa geçici bir internet adresi aç:

1. Cloudflare'ın `cloudflared` programını kur (Windows: `winget install Cloudflare.cloudflared`).
2. Sunucu açıkken ikinci bir terminalde çalıştır: `cloudflared tunnel --url http://localhost:8080`
3. Çıkan `https://....trycloudflare.com` adresini "Telefon adresi" kutusuna yapıştır.

Bu yöntemde telefonlar mobil veriyle de katılabilir. Adres yalnızca program açıkken çalışır.

## Turlar

| Tur | Ne oluyor | Ne anlatıyor |
|---|---|---|
| 1. setState | Herkes 10 saniye +1'e basar | Her telefonda ayrı bir sayı kalır |
| 2. Riverpod | Aynı buton, ortak sepet | Bütün ekranlar aynı veriye bağlanır |
| 3. Cubit | + ve − ile tam 50'de 3 saniye durulur | Fonksiyon çağrılır, yeni durum yayınlanır |
| 4. BLoC | Aynı hedef, her basış listeye düşer | Hangi olayın neyi değiştirdiği görünür |
| 5. Katmanlı mimari | Takımlar siparişi sırayla geçirir | Her katman yalnızca kendi işini yapar |

## İpuçları

- Hedef sayıyı ilk ekranda değiştirebilirsin. 10 kişiden azsanız 20 daha uygundur.
- Uygunsuz bir isim yazılırsa ilk ekranda isme tıkla, o kişi çıkarılır ve yeniden isim yazar.
- 3. veya 4. tur uzarsa "Turu bitir" de, etkinlik takılmaz.
- Tahta sekmesi açık ve önde kalsın. Yanlışlıkla yenilersen oyun kaldığı yerden sürer.
- Terminali kapatırsan oyun biter.
