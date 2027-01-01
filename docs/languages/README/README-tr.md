<p align="center">
  <img src="../../brand/urd-logo-turkis.svg" alt="Urd" width="220">
</p>

<h3 align="center">Ücretsiz ve açık kaynaklı bir web sitesi kurucusu. Siteni doğrudan sayfanın üzerinde düzenle.</h3>

<p align="center">
  Abonelik yok. Düzenleyici dahil sitenin tamamı, kendi GitHub hesabında dosya olarak durur.
</p>

<p align="center">
  <a href="https://github.com/Artiscow/Urd/actions/workflows/tests.yml"><img src="https://img.shields.io/github/actions/workflow/status/Artiscow/Urd/tests.yml?branch=main&style=flat-square&label=testler" alt="Testler"></a>
  <a href="https://github.com/Artiscow/Urd/releases"><img src="https://img.shields.io/github/v/release/Artiscow/Urd?include_prereleases&style=flat-square&label=s%C3%BCr%C3%BCm&color=15b39a" alt="Son sürüm"></a>
  <a href="../../../LICENSE"><img src="https://img.shields.io/github/license/Artiscow/Urd?style=flat-square&label=lisans&color=15b39a" alt="MIT lisansı"></a>
</p>

<p align="center">
  <a href="../setup-publication/SETUP-tr.md"><strong>Başla</strong></a> ·
  <a href="../user-guide/GUIDE-tr.md"><strong>Kullanıcı kılavuzu</strong></a> ·
  <a href="https://urd-web.pages.dev/"><strong>Örnek site</strong></a> ·
  <a href="../../ROADMAP.md"><strong>Yol haritası</strong></a>
</p>

<p align="center">
  <a href="README-se.md">Sámegiella</a> ·
  <a href="../../../README.md">English</a> ·
  <a href="README-nb.md">Bokmål</a> ·
  <a href="README-nn.md">Nynorsk</a> ·
  <strong>Türkçe</strong>
</p>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="../../pictures/editor-dark.webp">
    <img src="../../pictures/editor-light.webp" alt="Bir kürek kulübünün ana sayfası açıkken Urd düzenleyicisi; masaüstü ve telefon görünümü yan yana">
  </picture>
</p>

README çevirisi. Ana sürüm [İngilizcedir](../../../README.md); resimlerde düzenleyici İngilizce görünür.

> [!IMPORTANT]
> **Urd geliştirme aşamasında ve henüz ciddi kullanım için önerilmiyor.** [Yol haritası](../../ROADMAP.md) (İngilizce) ne kadar yol alındığını gösterir. Bir [örnek siteye](https://urd-web.pages.dev/) bakabilir, [sıradaki sürümde neler geleceğini](https://urdweb.pages.dev/) görebilir ya da [düzenleyiciyi kendi bilgisayarında deneyebilirsin](#kendi-bilgisayarında-dene).

## Urd nedir?

Urd ile web siteni sitenin kendi üzerinde düzenlersin. Adresin sonuna `/admin` ekleyip giriş yap; sayfayı ziyaretçilerin gördüğü gibi görürsün, yalnızca çevresinde, diğer web sitesi kurucularındakine benzer bir yönetim paneli vardır. Değiştirmek istediğin metne tıkla, blokları yerine sürükle ve hazır olduğunda yayımla.

Siteyi bir kılavuz eşliğinde bir kez kurarsın. Ondan sonra düzenleyicide çalışırsın.

## Neler yapabilirsin

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../pictures/blocks-dark.webp">
  <img src="../../pictures/blocks-light.webp" alt="Kürek kulübünün teknelerini anlatan sayfa: galeri, tablo ve alıntı; solda Ekle paneli, sağda galerinin ayarları">
</picture>

- **Bloklardan oluşan sayfalar.** Metin, resim, galeri, video, tablo, zaman çizelgesi, sık sorulan sorular, form, harita ve daha fazlası. Onları istediğin yere sürükle; ızgaraya otururlar.
- **Her sayfanın bir telefon sürümü.** Urd onu senin için yerleştirir; iki sürümü yan yana görürken elle de ayarlayabilirsin.
- **Haberler ve diğer koleksiyonlar.** Bir haberi bir kez yaz, istediğin kadar sayfada göster.
- **Sana özgü bir görünüm.** Renkleri, yazı tiplerini ve arka planları seç, menüyü ve alt bilgiyi tasarla. Bir sitenin hem açık hem koyu görünümü olabilir.
- **Eklentiler.** Bir eklenti blok, bölüm şablonu ya da dil ekleyebilir. [Kendi eklentini yapabilirsin](../../../template/plugins/README.md) (İngilizce). Urd ile gelen İsveççe dil paketi, hem bir denemedir hem de bir eklenti örneğidir.

### Yaklaşık 40 tasarımlı bir takvim

Etkinliklerini Google Takvim'de ya da herkese açık bir iCal adresi olan başka bir takvimde tut. Urd onları ay, hafta, liste, afiş, bilet ya da kalkış tablosu olarak gösterir. [Takvim kılavuzu](../calendar-guide/CALENDAR-en-GB.md) (İngilizce) hangi hizmetlerin çalıştığını listeler.

<img src="../../pictures/calendar-designs.webp" alt="Takvimin tasarımlarından altısı: yıl çarkı, art deco program, ay görünümü, kartlardan oluşan ızgara, kalkış tablosu ve biletler">

## Nasıl çalışır

Bir GitHub hesabına ve bir Cloudflare hesabına ihtiyacın var; ücretsiz planlar yeterlidir. Siteyi düzenleyecek diğer kişilerin de birer GitHub hesabı olmalıdır.

1. **Siteni oluştur.** GitHub'da [urd-template](https://github.com/Artiscow/urd-template) deposunu aç ve **Use this template** düğmesine bas.
2. **İnternete koy.** [Kurulum kılavuzunu](../setup-publication/SETUP-tr.md) izle. Bunu yalnızca bir kez yaparsın.
3. **Düzenle.** Sitende `/admin` adresine git ve GitHub ile giriş yap. Urd ilk seferinde sitenin adını ve iki rengi sorar.
4. **Yayımla.** Değişikliklerin yaklaşık bir dakika sonra sitede görünür. Her yayımladığında değişiklik, deponda bir git commit'i olarak saklanır.
5. **Güncelle.** Urd'un yeni bir sürümü çıktığında onu düzenleyiciden kurarsın. Önce nelerin değişeceğini görürsün; elle düzenlediğin dosyalar işaretlenir.

Urd siteleri şimdilik Cloudflare Pages üzerinde çalışır. GitHub Pages, Netlify ya da kendi sunucun gibi başka barındırma hizmetlerinin desteklenmesi v0.9 sürümü için planlanıyor.

## Kendi bilgisayarında dene

Python 3 gerekir, hesap gerekmez.

```bash
git clone https://github.com/Artiscow/Urd.git
cd Urd
python3 dev-server.py
```

Git kullanmıyorsan [deponun ana sayfasının](https://github.com/Artiscow/Urd) üstünde **Code**, ardından **Download ZIP** seçeneğine bas, dosyayı klasöre çıkar ve çıkan klasörde `python3 dev-server.py` komutunu çalıştır.

Ardından `http://localhost:8000/admin/` adresini aç ve karşılama penceresinde **Atla** düğmesine bas. Örnek site çoğunlukla Norveççedir. Değişikliklerin tarayıcında taslak olarak saklanır. Yayımlama yalnızca internetteki bir sitede çalışır; takvimler örnek etkinlikler gösterir.

## Urd'un verdiği sözler

<table>
  <tr>
    <td width="50%" valign="top"><h3>Sitenin sahibi sensin</h3>Sayfalar, ayarlar ve resimler kendi deponda duran dosyalardır. Onları okuyabilir, kopyalayabilir ve yanında götürebilirsin.</td>
    <td width="50%" valign="top"><h3>Güncellemeler siteni bozmaz</h3>Urd'un yeni bir sürümünde bir blok değişirse, var olan içeriğin ona uyacak şekilde dönüştürülür. Bu, v1.0 sürümünden itibaren garantidir.</td>
  </tr>
  <tr>
    <td valign="top"><h3>Derlenecek bir şey yok</h3>Deponda duran dosyalar, tarayıcının yüklediği dosyalardır.</td>
    <td valign="top"><h3>Düzenleyici gerçek sayfayı gösterir</h3>Ziyaretçilerin gördüğü siteyle aynı kodu çalıştırır; bu yüzden sayfa yayımlandığında aynı görünür.</td>
  </tr>
</table>

## Diller

Düzenleyici İngiliz İngilizcesine, Norveççe bokmål'a ve Türkçeye tamamen çevrilmiştir. Norveççe nynorsk ile Kuzey Sami dilinin yaklaşık dörtte biri hazırdır; geri kalanı bokmål olarak görünür. Kuzey Sami dilindeki metinler makine çevirisidir ve henüz ana dili bu olan biri tarafından gözden geçirilmemiştir. İsveççenin v1.0 sürümünde tam desteklenen bir dil olması planlanıyor.

Çeviriler düz metin dosyalarıdır; bu yüzden hiçbir şey derlemeden [bir çeviriyi iyileştirebilir ya da yeni bir dil ekleyebilirsin](../../../CONTRIBUTING.md#contributing-languages) (İngilizce).

## Belgeler

| Site sahipleri için | Geliştiriciler için | Proje |
|---|---|---|
| [Siteni kur](../setup-publication/SETUP-tr.md) | [Geliştirme](../../DEVELOPMENT.md) | [Vizyon](../../VISION.md) |
| [Kullanıcı kılavuzu](../user-guide/GUIDE-tr.md) | [Mimari](../../ARCHITECTURE.md) | [Yol haritası](../../ROADMAP.md) |
| [Takvim (İngilizce)](../calendar-guide/CALENDAR-en-GB.md) | [Veri modeli](../../SCHEMA.md) | [İş listesi](../../BACKLOG.md) |
| [Paylaşılan bir klasörden resimler (İngilizce)](../setup-photos/PHOTOS-en-GB.md) | [Mimari kararlar](../../adr/) | [Değişiklik günlüğü](../../CHANGELOG.md) |
| [Diğer dillerdeki kılavuzlar](../) | [Eklentiler](../../../template/plugins/README.md) | [Elle test kontrol listesi](../../TEST-ROUNDS.md) |
| | | [Diğer site kurucularıyla karşılaştırma](../../comparison/README.md) |

Geliştiriciler için olan ve projeyle ilgili belgeler İngilizcedir. İş listesindeki, değişiklik günlüğündeki ve test listesindeki eski kayıtlar Norveççedir.

## Katkıda bulun

Hata bildirimleri, çeviriler ve kod katkıları memnuniyetle karşılanır. Nasıl yapılacağını [CONTRIBUTING.md](../../../CONTRIBUTING.md) anlatır (İngilizce).

## Adı

> Urd'un, İskandinav mitolojisinde Yggdrasil'in dibinde oturup tanrıların kaderini belirleyen üç nornun en yaşlısı olduğu söylenir. Nornlar birlikte oturur, kader ipliklerini eğirir ya da kaderi tahta parçalarına kazır.
> Urd, kendi web siteni ağacın kökünden eğirmek ve kazımak için bir araçtır.

**Adı nasıl okunur:** *Urd* [ʉːɖ], kabaca **uurd**.

## Lisans

[MIT](../../../LICENSE)
