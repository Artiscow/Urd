<p align="center">
  <img src="https://raw.githubusercontent.com/Artiscow/Urd/main/docs/brand/urd-logo-turkis.svg" alt="Urd" width="180">
</p>

<p align="center">
  <strong>Sahibi olduğun, düzenleyicisi içinde gelen bir web sitesi.</strong>
</p>

<p align="center">
  <a href="../README.md">🇬🇧 English</a> ·
  <a href="README-nb.md">🇳🇴 Bokmål</a> ·
  <strong>🇹🇷 Türkçe</strong>
</p>

<p align="center">
  <a href="https://github.com/Artiscow/Urd/blob/main/docs/languages/setup-publication/SETUP-tr.md"><strong>Kurulum kılavuzu</strong></a> ·
  <a href="https://github.com/Artiscow/Urd/blob/main/docs/languages/user-guide/GUIDE-tr.md"><strong>Kullanım kılavuzu</strong></a> ·
  <a href="https://github.com/Artiscow/Urd/blob/main/docs/languages/README/README-tr.md"><strong>Urd hakkında</strong></a>
</p>

# Urd

Bu, Urd ile yapılan bir web sitesinin başlangıç noktasıdır. GitHub'da bir kopyasını oluştur; o kopya senin web sitenin **kendisidir**: sayfalar, resimler ve onları değiştirdiğin düzenleyici. Düzenleyiciyi kendi sitende `/admin` adresinde açar, sayfaya tıklayıp yazar ve **Yayımla** düğmesine basarsın.

Bakılacak bir veritabanı yok, Urd için abonelik de yok. Her şey, sana ait bir depodaki dosyalardan oluşur.

> [!IMPORTANT]
> Urd geliştirme aşamasında ve henüz günlük kullanıma hazır değil. Dene, ama güvendiğin site için bekle. [Ne kadar yol alındığına bak](https://github.com/Artiscow/Urd/blob/main/docs/ROADMAP.md) (İngilizce).

## Kendi siteni oluştur

Bir GitHub hesabına ve bir Cloudflare hesabına ihtiyacın var; ücretsiz planlar yeterlidir. Kurulumu bir kez yaparsın ve yaklaşık on dakika sürer.

1. **Kopyanı oluştur.** [Şablonun GitHub sayfasının](https://github.com/Artiscow/urd-template) üstündeki **Use this template** düğmesine, ardından **Create a new repository** seçeneğine bas.
2. **İnternete koy.** Kopyayı Cloudflare Pages'e bağla ve düzenleyicinin yayımlamasını sağlayan anahtarları ver. [Kurulum kılavuzu](https://github.com/Artiscow/Urd/blob/main/docs/languages/setup-publication/SETUP-tr.md) her adımı gösterir.
3. **Düzenleyiciyi aç.** Yeni sitende `/admin` adresine git ve GitHub ile giriş yap. Önce sitenin adını ve iki rengi sorar; bunları sonra değiştirebilirsin.

Kopyadaki sayfalar örnektir. Onları değiştir ya da sil.

## Düzenleyicide yapabileceklerin

- **Doğrudan sayfada yaz.** Düzenlerken gördüğün, ziyaretçilerin gördüğü gerçek sayfadır.
- **Bloklarla kur:** metin, resim, galeri, video, düğme, form, harita, tablo, soru ve cevaplar ve zaten kullandığın takvimi okuyan bir takvim.
- **Telefon görünümünü ayrıca düzenle;** sayfanın bilgisayardaki hali değişmez.
- **Hazır olduğunda yayımla.** O zamana kadar değişikliklerin, ziyaretçilerin görmediği taslaklardır ve son yayımlama geri alınabilir.

## Kendi bilgisayarında dene

Hiçbir şey kurmadan önce etrafa bakabilirsin. Python 3 kuruluyken dosyaları indir, klasörlerinde bir terminal aç ve şunu çalıştır:

```bash
python3 dev-server.py
```

Windows'ta komut `py dev-server.py` olabilir. Ardından site için `http://localhost:8000/`, düzenleyici için `http://localhost:8000/admin/` adresini aç; burada giriş gerekmez. Yayımlama ve başka hizmetlerdeki takvimler, site internete konana kadar bekler. Siteyi aynı Wi-Fi'daki bir telefonda görmek için komuta `--lan` ekle.

## Depoda ne var

| Klasör ya da dosya | İçinde ne var | Kime ait |
|---|---|---|
| `content/` | Sayfaların, teman, menün ve koleksiyonların | Sana |
| `media/` | Yüklediğin resimler ve dosyalar | Sana |
| `plugins/` | Dil paketleri gibi eklentiler | Sana |
| `admin/`, `assets/`, `functions/` | Düzenleyici, sayfaları çizen motor, giriş ve yayımlama | Urd'a |
| `kontakt/`, `shop/` ve benzerleri | Her sayfanın adresi, yayımladığında oluşturulur | Senin için oluşturulur |

Dosyalarını düzenleyici senin için yazar, yani onları hiç açman gerekmez. Urd'un dosyalarına dokunma: bir güncelleme onların yerine yenilerini koyar.

## Urd'u güncelleme

Yeni bir sürüm çıktığında düzenleyicide **Ayarlar**'ı, ardından **Güncelleme**'yi aç. Hiçbir şey yazılmadan önce nelerin değişeceğini gösterir; sayfalarına ve resimlerine dokunulmaz. Bu README gibi Urd'a ait bir dosyayı düzenlediysen güncelleme bunu söyler ve **Benimkini koru** senin sürümünü korur. Sitenin güvenlik kuralları olan `_headers` dosyasında eklediklerin korunur; dosyayı başka şekilde değiştirdiysen güncelleme, elle neyi kopyalayacağını gösterir.

## Eklentiler

Eklenti, `plugins/` içindeki bir klasördür ve düzenleyicide **Site**, ardından **Eklentiler** altında açılır. İsveççe dil paketi Urd ile birlikte gelir. Diğerlerini GitHub'da [`urd-plugin`](https://github.com/topics/urd-plugin) konusu altında bulabilirsin; [eklenti kılavuzu](../plugins/README.md) (İngilizce) kendi eklentini nasıl yapacağını gösterir. Bir eklenti sitene tam erişimle çalışır, bu yüzden yalnızca güvendiklerini ekle.

## Yardım ve geri bildirim

Çalışmayan bir şey mi var, yoksa bir fikrin mi? Urd'un geliştirildiği [ana depoda bir kayıt aç](https://github.com/Artiscow/Urd/issues). Bu şablon her sürümde oradan doldurulur, bu yüzden doğrudan burada yapılan değişikliklerin üzerine yazılır.

## Lisans

Urd ücretsiz ve açık kaynaklıdır. Urd'un kendi dosyaları ve başlangıçta gelen örnek sayfalar MIT Lisansı altındadır: [URD-LICENSE.md](../URD-LICENSE.md). Düzenleyicideki üçüncü taraf kodun bildirimi de oradadır. Kendi eklediklerin ve değiştirdiklerin senindir; lisans onları kapsamaz.
