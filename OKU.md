# Tek Sepet, Bütün Sınıf

Sınıf telefonla katılır, tahta sunum bilgisayarında açılır. Kimsenin hesap açması gerekmez.

## Sınıfta kullanım (internetten, herkes kendi mobil verisiyle)

1. Sunum bilgisayarında **https://harunirsi.github.io/tek-sepet/tahta.html** adresini aç.
2. Sınıf tahtadaki QR kodu okutur, adını yazar.
3. Alttaki yeşil butonla turları ilerlet.

Kurulum, hesap ya da ortak Wi-Fi gerekmez. Bilgisayarda internet olmalı (telefonunun internetini paylaşman yeter).

- Dersten birkaç dakika önce tahtayı açıp kendi telefonunla bir kez dene.
- Prova yaptıysan ilk ekranda **Listeyi sıfırla** butonuna bas. 3 saatten eski oyun kendiliğinden silinir.
- Mesajları ücretsiz, herkese açık bir aktarma sunucusu taşır (broker.emqx.io, yedeği broker.hivemq.com). Garantisi yoktur ve mesajlar dışarıdan görülebilir: öğrenciler yalnızca ilk adını ya da takma ad yazsın.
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
