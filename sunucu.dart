// Tek Sepet, Bütün Sınıf: etkinlik sunucusu
// Çalıştır:  dart sunucu.dart        (--ac eklenirse tahta tarayıcıda kendiliğinden açılır)
// Ek paket gerekmez. Sunucu yalnızca mesaj taşır, oyunun kuralları web/tahta.html içindedir.
import 'dart:convert';
import 'dart:io';
import 'dart:math';

String durum = '{"v":0}'; // tahtanın yayınladığı son state
int surum = 0; // state her değiştiğinde artar
final List<Map<String, dynamic>> olaylar = []; // telefonlardan gelen olaylar
final String anahtar = (100000 + Random.secure().nextInt(900000)).toString();
late final String webKlasoru;

const Map<String, String> sayfalar = {
  '/': 'telefon.html',
  '/tahta': 'tahta.html',
  '/qrcode.js': 'qrcode.js',
  '/font-1.woff2': 'font-1.woff2',
  '/font-2.woff2': 'font-2.woff2',
};

Future<void> main(List<String> args) async {
  final List<String> sayilar =
      args.where((String a) => !a.startsWith('--')).toList();
  final int port = sayilar.isEmpty ? 8080 : int.parse(sayilar.first);
  final String ayrac = Platform.pathSeparator;
  final String betikYani =
      '${File.fromUri(Platform.script).parent.path}${ayrac}web';
  webKlasoru = Directory(betikYani).existsSync()
      ? betikYani
      : '${Directory.current.path}${ayrac}web';

  final HttpServer sunucu =
      await HttpServer.bind(InternetAddress.anyIPv4, port);
  print('');
  print('  TAHTA (bu bilgisayarda aç):');
  print('  http://localhost:$port/tahta?k=$anahtar');
  print('');
  print('  TELEFONLAR:');
  for (final String adres in await yerelAdresler()) {
    print('  http://$adres:$port');
  }
  print('');
  print('  Kapatmak için Ctrl+C');

  if (args.contains('--ac') && Platform.isWindows) {
    await Process.run('rundll32', <String>[
      'url.dll,FileProtocolHandler',
      'http://localhost:$port/tahta?k=$anahtar',
    ]);
  }

  await for (final HttpRequest istek in sunucu) {
    cevapla(istek, port);
  }
}

Future<void> cevapla(HttpRequest istek, int port) async {
  final HttpResponse yanit = istek.response;
  try {
    final String yol = istek.uri.path;
    final Map<String, String> soru = istek.uri.queryParameters;
    final bool tahtaMi = soru['k'] == anahtar;
    yanit.headers.set('Cache-Control', 'no-store');

    if (istek.method == 'GET' && sayfalar.containsKey(yol)) {
      if (yol == '/tahta' && !tahtaMi) {
        yanit.statusCode = 403;
        yanit.headers.contentType = ContentType.html;
        yanit.write('Tahta adresini terminalden kopyala.');
      } else {
        await dosyaGonder(yanit, sayfalar[yol]!);
      }
    } else if (istek.method == 'GET' && yol == '/api/durum') {
      if (soru['v'] == '$surum') {
        yanit.statusCode = 204; // değişen bir şey yok
      } else {
        yanit.headers.contentType = ContentType.json;
        yanit.write('{"surum":$surum,"durum":$durum}');
      }
    } else if (istek.method == 'POST' && yol == '/api/olay') {
      final Map<String, dynamic> olay =
          jsonDecode(await govde(istek, 2000)) as Map<String, dynamic>;
      olaylar.add(olay);
      yanit.statusCode = 204;
    } else if (tahtaMi && istek.method == 'POST' && yol == '/api/durum') {
      final String yeni = await govde(istek, 2000000);
      jsonDecode(yeni); // bozuk veri gelirse hata verir
      durum = yeni;
      surum++;
      yanit.statusCode = 204;
    } else if (tahtaMi && istek.method == 'GET' && yol == '/api/olaylar') {
      final int sonra = int.tryParse(soru['sonra'] ?? '') ?? 0;
      final int bas = min(max(sonra, 0), olaylar.length);
      yanit.headers.contentType = ContentType.json;
      yanit.write(jsonEncode(
          {'son': olaylar.length, 'olaylar': olaylar.sublist(bas)}));
    } else if (tahtaMi && istek.method == 'GET' && yol == '/api/bilgi') {
      yanit.headers.contentType = ContentType.json;
      yanit.write(jsonEncode({
        'adresler': [
          for (final String a in await yerelAdresler()) 'http://$a:$port'
        ]
      }));
    } else {
      yanit.statusCode = 404;
    }
  } catch (_) {
    try {
      yanit.statusCode = 400;
    } catch (_) {}
  }
  try {
    await yanit.close();
  } catch (_) {}
}

Future<String> govde(HttpRequest istek, int enFazla) async {
  final List<int> bayt = [];
  await for (final List<int> parca in istek) {
    bayt.addAll(parca);
    if (bayt.length > enFazla) throw const FormatException('çok uzun');
  }
  return utf8.decode(bayt);
}

Future<void> dosyaGonder(HttpResponse yanit, String ad) async {
  final List<int> icerik =
      await File('$webKlasoru${Platform.pathSeparator}$ad').readAsBytes();
  if (ad.endsWith('.html')) {
    yanit.headers.contentType = ContentType.html;
  } else if (ad.endsWith('.js')) {
    yanit.headers.contentType =
        ContentType('text', 'javascript', charset: 'utf-8');
  } else {
    yanit.headers.contentType = ContentType('font', 'woff2');
  }
  yanit.add(icerik);
}

Future<List<String>> yerelAdresler() async {
  final List<String> sonuc = [];
  final List<NetworkInterface> kartlar =
      await NetworkInterface.list(type: InternetAddressType.IPv4);
  for (final NetworkInterface kart in kartlar) {
    for (final InternetAddress adres in kart.addresses) {
      if (!adres.isLoopback) sonuc.add(adres.address);
    }
  }
  // Ev ve okul ağlarında en sık görülen 192.168 ile başlayanlar öne gelsin.
  sonuc.sort((a, b) => (a.startsWith('192.168.') ? 0 : 1)
      .compareTo(b.startsWith('192.168.') ? 0 : 1));
  return sonuc;
}
