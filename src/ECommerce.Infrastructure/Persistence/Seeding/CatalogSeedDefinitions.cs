using ECommerce.Domain.Enums;

namespace ECommerce.Infrastructure.Persistence.Seeding;

internal sealed record CategorySeed(string Name, string Slug, int Order, string? ParentSlug = null);

internal sealed record BrandSeed(string Name, string Slug, string Description);

internal sealed record VariantSeed(
    string Sku,
    decimal Price,
    decimal? DiscountPrice,
    int Stock,
    params string[] VariantValues);

internal sealed record ProductSeed(
    string Name,
    string Slug,
    string Description,
    string ShortDescription,
    string BrandSlug,
    string CategorySlug,
    ProductStatus Status,
    params VariantSeed[] Variants);

internal static class CatalogSeedDefinitions
{
    public static IReadOnlyList<CategorySeed> Categories { get; } =
    [
        new("Elektronik", "elektronik", 1),
        new("Giyim & Ayakkabı", "giyim-ayakkabi", 2),
        new("Ev & Yaşam", "ev-yasam", 3),
        new("Kozmetik & Kişisel Bakım", "kozmetik", 4),
        new("Spor & Outdoor", "spor-outdoor", 5),
        new("Aksesuar & Çanta", "aksesuar-canta", 6),

        new("Telefon", "telefon", 1, "elektronik"),
        new("Bilgisayar & Tablet", "bilgisayar-tablet", 2, "elektronik"),
        new("TV & Ses Sistemleri", "tv-ses", 3, "elektronik"),
        new("Giyilebilir Teknoloji", "giyilebilir-teknoloji", 4, "elektronik"),

        new("Kadın Giyim", "kadin-giyim", 1, "giyim-ayakkabi"),
        new("Erkek Giyim", "erkek-giyim", 2, "giyim-ayakkabi"),
        new("Ayakkabı", "ayakkabi", 3, "giyim-ayakkabi"),

        new("Küçük Ev Aletleri", "kucuk-ev-aletleri", 1, "ev-yasam"),
        new("Beyaz Eşya", "beyaz-esya", 2, "ev-yasam"),
    ];

    public static IReadOnlyList<BrandSeed> Brands { get; } =
    [
        new("Apple", "apple", "Premium teknoloji ve mobil cihazlar"),
        new("Samsung", "samsung", "Elektronik, mobil ve ev teknolojileri"),
        new("Xiaomi", "xiaomi", "Akıllı telefon ve IoT ürünleri"),
        new("Sony", "sony", "Ses, görüntü ve oyun teknolojileri"),
        new("LG", "lg", "Ev elektroniği ve beyaz eşya"),
        new("Dell", "dell", "Bilgisayar ve iş istasyonları"),
        new("Lenovo", "lenovo", "Laptop, tablet ve akıllı cihazlar"),
        new("HP", "hp", "Kişisel bilgisayar ve yazıcı çözümleri"),
        new("ASUS", "asus", "Oyun ve performans bilgisayarları"),
        new("JBL", "jbl", "Taşınabilir ses sistemleri"),
        new("Nike", "nike", "Spor giyim ve ayakkabı"),
        new("Adidas", "adidas", "Spor giyim ve ayakkabı"),
        new("Puma", "puma", "Spor giyim ve lifestyle"),
        new("New Balance", "new-balance", "Koşu ve günlük ayakkabılar"),
        new("Zara", "zara", "Kadın ve erkek moda"),
        new("H&M", "hm", "Uygun fiyatlı moda"),
        new("Levi's", "levis", "Denim ve casual giyim"),
        new("LC Waikiki", "lc-waikiki", "Aile modası"),
        new("Philips", "philips", "Ev aletleri ve kişisel bakım"),
        new("Bosch", "bosch", "Beyaz eşya ve ev aletleri"),
        new("Dyson", "dyson", "Premium temizlik ve hava teknolojileri"),
        new("L'Oreal", "loreal", "Kozmetik ve cilt bakımı"),
        new("Nivea", "nivea", "Cilt bakım ve kişisel hijyen"),
        new("Maybelline", "maybelline", "Makyaj ürünleri"),
        new("Decathlon", "decathlon", "Spor ekipmanları"),
        new("Samsonite", "samsonite", "Valiz ve seyahat çantaları"),
        new("Google", "google", "Pixel telefon ve Nest cihazları"),
    ];

    public static IReadOnlyDictionary<string, string[]> VariantTypes { get; } =
        new Dictionary<string, string[]>
        {
            ["Renk"] = ["Siyah", "Beyaz", "Mavi", "Kırmızı", "Gri", "Gümüş", "Altın", "Yeşil", "Lacivert"],
            ["Beden"] = ["XS", "S", "M", "L", "XL", "XXL"],
            ["Kapasite"] = ["64 GB", "128 GB", "256 GB", "512 GB", "1 TB"],
            ["Numara"] = ["38", "39", "40", "41", "42", "43", "44", "45"],
        };

    public static IReadOnlyList<ProductSeed> Products { get; } =
    [
        // Telefon
        P("iPhone 15 Pro", "iphone-15-pro", "Apple iPhone 15 Pro titanyum tasarım ve A17 Pro çip.", "A17 Pro · 48 MP kamera", "apple", "telefon",
            V("IPH15P-256-BLK", 74999, 69999, 18, "256 GB", "Siyah"),
            V("IPH15P-256-GLD", 74999, null, 12, "256 GB", "Altın")),
        P("iPhone 15", "iphone-15", "Apple iPhone 15 akıllı telefon.", "128 GB · A16 Bionic", "apple", "telefon",
            V("IPH15-128-BLK", 54999, null, 25, "128 GB", "Siyah"),
            V("IPH15-128-WHT", 54999, 49999, 20, "128 GB", "Beyaz")),
        P("Galaxy S24 Ultra", "galaxy-s24-ultra", "Samsung Galaxy S24 Ultra yapay zeka destekli amiral gemisi.", "S Pen · 200 MP kamera", "samsung", "telefon",
            V("GS24U-512-BLK", 84999, 79999, 15, "512 GB", "Siyah"),
            V("GS24U-256-GRY", 79999, null, 10, "256 GB", "Gri")),
        P("Galaxy S24", "galaxy-s24", "Samsung Galaxy S24 akıllı telefon.", "Yapay zeka destekli kamera", "samsung", "telefon",
            V("GS24-256-WHT", 49999, 44999, 30, "256 GB", "Beyaz"),
            V("GS24-128-BLK", 44999, null, 22, "128 GB", "Siyah")),
        P("Galaxy A54", "galaxy-a54", "Samsung Galaxy A54 orta segment telefon.", "120 Hz AMOLED ekran", "samsung", "telefon",
            V("GA54-128-BLK", 18999, 16999, 40, "128 GB", "Siyah")),
        P("Redmi Note 13 Pro", "redmi-note-13-pro", "Xiaomi Redmi Note 13 Pro yüksek performans.", "200 MP kamera · 67W şarj", "xiaomi", "telefon",
            V("RN13P-256-BLU", 16999, null, 35, "256 GB", "Mavi"),
            V("RN13P-128-BLK", 14999, 13999, 28, "128 GB", "Siyah")),
        P("Pixel 8", "pixel-8", "Google Pixel 8 saf Android deneyimi.", "Google Tensor G3", "google", "telefon",
            V("PIX8-128-BLK", 32999, 29999, 14, "128 GB", "Siyah")),

        // Bilgisayar & Tablet
        P("MacBook Air M3", "macbook-air-m3", "Apple MacBook Air M3 ince ve hafif dizüstü.", "13 inç · 18 saat pil", "apple", "bilgisayar-tablet",
            V("MBA-M3-256-SLV", 54999, null, 8, "256 GB", "Gümüş"),
            V("MBA-M3-512-GRY", 64999, 61999, 6, "512 GB", "Gri")),
        P("MacBook Pro 14", "macbook-pro-14", "Apple MacBook Pro 14 profesyonel performans.", "M3 Pro · Liquid Retina XDR", "apple", "bilgisayar-tablet",
            V("MBP14-M3P-512", 94999, null, 5, "512 GB", "Gümüş")),
        P("Dell XPS 15", "dell-xps-15", "Dell XPS 15 premium Windows laptop.", "Intel Core i7 · OLED", "dell", "bilgisayar-tablet",
            V("DXPS15-I7-512", 72999, 68999, 7, "512 GB", "Gümüş")),
        P("ThinkPad X1 Carbon", "thinkpad-x1-carbon", "Lenovo ThinkPad X1 Carbon iş dizüstüsü.", "Ultra hafif · 14 inç", "lenovo", "bilgisayar-tablet",
            V("TX1C-I7-512", 69999, null, 9, "512 GB", "Siyah")),
        P("HP Pavilion 15", "hp-pavilion-15", "HP Pavilion 15 günlük kullanım laptop.", "15.6 inç FHD", "hp", "bilgisayar-tablet",
            V("HPP15-I5-256", 32999, 29999, 15, "256 GB", "Gümüş")),
        P("ASUS ROG Strix G16", "asus-rog-strix-g16", "ASUS ROG Strix oyun bilgisayarı.", "RTX 4060 · 165 Hz", "asus", "bilgisayar-tablet",
            V("ROG-G16-RTX4060", 64999, null, 6, "1 TB", "Siyah")),
        P("iPad Pro 12.9", "ipad-pro-129", "Apple iPad Pro 12.9 M2 tablet.", "Liquid Retina XDR", "apple", "bilgisayar-tablet",
            V("IPADP-256-SLV", 49999, null, 11, "256 GB", "Gümüş")),
        P("Galaxy Tab S9", "galaxy-tab-s9", "Samsung Galaxy Tab S9 premium tablet.", "AMOLED · S Pen", "samsung", "bilgisayar-tablet",
            V("GTABS9-256-GRY", 34999, 31999, 13, "256 GB", "Gri")),

        // TV & Ses
        P("Samsung 55 QLED TV", "samsung-55-qled", "Samsung 55 inç QLED 4K Smart TV.", "Quantum HDR · Tizen", "samsung", "tv-ses",
            V("SAM-QLED55-2024", 42999, 39999, 10, "Siyah")),
        P("LG OLED C3 65", "lg-oled-c3-65", "LG OLED evo C3 65 inç televizyon.", "4K · webOS", "lg", "tv-ses",
            V("LG-OLED65-C3", 79999, null, 5, "Siyah")),
        P("Sony Bravia XR 50", "sony-bravia-xr-50", "Sony Bravia XR 50 inç 4K TV.", "Cognitive Processor XR", "sony", "tv-ses",
            V("SONY-XR50-2024", 54999, 49999, 7, "Siyah")),
        P("AirPods Pro 2", "airpods-pro-2", "Apple AirPods Pro 2 aktif gürültü engelleme.", "MagSafe şarj kutusu", "apple", "giyilebilir-teknoloji",
            V("APP2-WHT", 9999, 8999, 45, "Beyaz")),
        P("Galaxy Buds2 Pro", "galaxy-buds2-pro", "Samsung Galaxy Buds2 Pro kablosuz kulaklık.", "360 Audio", "samsung", "giyilebilir-teknoloji",
            V("GBUDS2P-BLK", 6999, null, 38, "Siyah")),
        P("Sony WH-1000XM5", "sony-wh1000xm5", "Sony WH-1000XM5 premium kulak üstü kulaklık.", "Industry-leading ANC", "sony", "giyilebilir-teknoloji",
            V("SONY-XM5-BLK", 12999, 11499, 20, "Siyah"),
            V("SONY-XM5-SLV", 12999, null, 15, "Gümüş")),
        P("JBL Tune 760BT", "jbl-tune-760bt", "JBL Tune 760BT kablosuz kulaklık.", "35 saat pil ömrü", "jbl", "giyilebilir-teknoloji",
            V("JBL-T760-BLK", 3499, 2999, 50, "Siyah")),

        // Giyim
        P("Nike Dri-FIT T-Shirt", "nike-dri-fit-tshirt", "Nefes alabilen spor tişört.", "Günlük antrenmanlar için", "nike", "erkek-giyim",
            V("NIKE-DFT-BLK-S", 899, null, 40, "Siyah", "S"),
            V("NIKE-DFT-BLK-M", 899, null, 50, "Siyah", "M"),
            V("NIKE-DFT-BLK-L", 899, 749, 35, "Siyah", "L"),
            V("NIKE-DFT-WHT-S", 899, null, 30, "Beyaz", "S"),
            V("NIKE-DFT-WHT-M", 899, null, 45, "Beyaz", "M"),
            V("NIKE-DFT-WHT-L", 899, null, 28, "Beyaz", "L"),
            V("NIKE-DFT-BLU-S", 899, 849, 22, "Mavi", "S"),
            V("NIKE-DFT-BLU-M", 899, null, 38, "Mavi", "M"),
            V("NIKE-DFT-BLU-L", 899, null, 25, "Mavi", "L")),
        P("Adidas Essentials Hoodie", "adidas-essentials-hoodie", "Adidas Essentials kapüşonlu sweatshirt.", "Pamuk karışımı", "adidas", "erkek-giyim",
            V("AD-HOOD-M", 1899, 1599, 30, "M"),
            V("AD-HOOD-L", 1899, null, 25, "L")),
        P("Zara Slim Fit Gömlek", "zara-slim-fit-gomlek", "Zara slim fit erkek gömlek.", "Pamuk poplin", "zara", "erkek-giyim",
            V("ZARA-SF-M", 1299, null, 22, "M"),
            V("ZARA-SF-L", 1299, 999, 18, "L")),
        P("H&M Basic Sweatshirt", "hm-basic-sweatshirt", "H&M basic kadın sweatshirt.", "Yumuşak iç yüzey", "hm", "kadin-giyim",
            V("HM-SW-S", 799, 649, 35, "S"),
            V("HM-SW-M", 799, null, 40, "M")),
        P("Levi's 501 Original Jean", "levis-501-jean", "Levi's 501 orijinal kesim jean.", "Klasik straight fit", "levis", "erkek-giyim",
            V("LV501-32", 2499, null, 20, "L"),
            V("LV501-34", 2499, 2199, 15, "L")),
        P("LC Waikiki Chino Pantolon", "lcw-chino-pantolon", "LC Waikiki chino erkek pantolon.", "Günlük kullanım", "lc-waikiki", "erkek-giyim",
            V("LCW-CH-M", 699, null, 45, "M"),
            V("LCW-CH-L", 699, 599, 38, "L")),

        // Ayakkabı
        P("Nike Air Max 90", "nike-air-max-90", "Nike Air Max 90 ikonik spor ayakkabı.", "Visible Air yastıklama", "nike", "ayakkabi",
            V("NAM90-42", 4999, 4499, 18, "42"),
            V("NAM90-43", 4999, null, 14, "43")),
        P("Adidas Ultraboost 22", "adidas-ultraboost-22", "Adidas Ultraboost 22 koşu ayakkabısı.", "Boost midsole", "adidas", "ayakkabi",
            V("AD-UB22-42", 5499, null, 12, "42"),
            V("AD-UB22-44", 5499, 4799, 10, "44")),
        P("Puma RS-X", "puma-rs-x", "Puma RS-X retro sneaker.", "Kalın taban tasarımı", "puma", "ayakkabi",
            V("PUMA-RSX-41", 3999, 3499, 16, "41"),
            V("PUMA-RSX-42", 3999, null, 20, "42")),
        P("New Balance 574", "new-balance-574", "New Balance 574 günlük sneaker.", "EVA orta taban", "new-balance", "ayakkabi",
            V("NB574-40", 4299, null, 22, "40"),
            V("NB574-42", 4299, 3899, 19, "42")),

        // Ev & Yaşam
        P("Dyson V15 Detect", "dyson-v15-detect", "Dyson V15 Detect kablosuz süpürge.", "Lazer toz algılama", "dyson", "kucuk-ev-aletleri",
            V("DYS-V15-STD", 24999, 22999, 8, "Gri")),
        P("Philips Airfryer XXL", "philips-airfryer-xxl", "Philips Airfryer XXL yağsız fritöz.", "1.4 kg kapasite", "philips", "kucuk-ev-aletleri",
            V("PH-AF-XXL", 8999, 7999, 14, "Siyah")),
        P("Bosch Çamaşır Makinesi 9kg", "bosch-camasir-makinesi", "Bosch 9 kg A+++ çamaşır makinesi.", "EcoSilence Drive", "bosch", "beyaz-esya",
            V("BOSCH-WM9", 32999, null, 5, "Beyaz")),
        P("LG Buzdolabı No Frost", "lg-buzdolabi-nofrost", "LG 520 lt no-frost buzdolabı.", "Smart Inverter", "lg", "beyaz-esya",
            V("LG-FR520", 44999, 41999, 4, "Gümüş")),

        // Kozmetik
        P("Maybelline Fit Me Fondöten", "maybelline-fit-me", "Maybelline Fit Me mat fondöten.", "24 saat kalıcı", "maybelline", "kozmetik",
            V("MB-FM-21", 449, null, 60, "M"),
            V("MB-FM-23", 449, 399, 55, "M")),
        P("L'Oreal Revitalift Serum", "loreal-revitalift-serum", "L'Oreal Revitalift anti-aging serum.", "Hyaluronik asit", "loreal", "kozmetik",
            V("LOREAL-RV-30ML", 899, 749, 40, "M")),
        P("Nivea Nemlendirici Krem", "nivea-nemlendirici", "Nivea Soft nemlendirici krem.", "24 saat nem", "nivea", "kozmetik",
            V("NIVEA-SOFT-300", 299, null, 80, "M")),

        // Spor
        P("Decathlon Koşu Ayakkabısı Run 500", "decathlon-run-500", "Decathlon Run 500 erkek koşu ayakkabısı.", "Hafif taban", "decathlon", "spor-outdoor",
            V("DEC-RUN500-42", 1999, 1699, 25, "42"),
            V("DEC-RUN500-43", 1999, null, 20, "43")),
        P("Nike Pro Spor Tayt", "nike-pro-tayt", "Nike Pro kadın spor tayt.", "Dri-FIT teknolojisi", "nike", "spor-outdoor",
            V("NIKE-PRO-S", 1499, null, 30, "S"),
            V("NIKE-PRO-M", 1499, 1299, 28, "M")),
        P("Adidas Futbol Topu", "adidas-futbol-topu", "Adidas Tiro League futbol topu.", "FIFA Quality", "adidas", "spor-outdoor",
            V("AD-TIRO-5", 899, null, 45, "M")),

        // Aksesuar
        P("Samsonite Valiz 75cm", "samsonite-valiz-75", "Samsonite hardcase valiz 75 cm.", "4 teker · TSA kilit", "samsonite", "aksesuar-canta",
            V("SAM-75-BLK", 8999, 7999, 12, "Siyah"),
            V("SAM-75-SLV", 8999, null, 8, "Gümüş")),
        P("Samsonite Laptop Çantası", "samsonite-laptop-canta", "Samsonite 15.6 inç laptop çantası.", "Su itici kumaş", "samsonite", "aksesuar-canta",
            V("SAM-LAP-BLK", 2499, null, 20, "Siyah")),

        // Ek ürünler
        P("Apple Watch Series 9", "apple-watch-series-9", "Apple Watch Series 9 akıllı saat.", "Always-On Retina", "apple", "giyilebilir-teknoloji",
            V("AW-S9-45-BLK", 18999, 17499, 16, "Siyah"),
            V("AW-S9-45-SLV", 18999, null, 12, "Gümüş")),
        P("Galaxy Watch 6", "galaxy-watch-6", "Samsung Galaxy Watch 6 akıllı saat.", "Wear OS · BioActive", "samsung", "giyilebilir-teknoloji",
            V("GW6-44-BLK", 12999, null, 18, "Siyah")),
        P("Philips Tiras Makinesi OneBlade", "philips-oneblade", "Philips OneBlade hibrit tıraş makinesi.", "3 başlık dahil", "philips", "kucuk-ev-aletleri",
            V("PH-OB-PRO", 2499, 1999, 35, "Siyah")),
        P("Bosch Blender VitaPower", "bosch-blender", "Bosch VitaPower yüksek performans blender.", "1000W motor", "bosch", "kucuk-ev-aletleri",
            V("BOSCH-BL-1000", 4999, null, 14, "Siyah")),
        P("Zara Kadın Midi Elbise", "zara-kadin-midi-elbise", "Zara kadın midi boy elbise.", "Viskon karışım", "zara", "kadin-giyim",
            V("ZARA-ELB-S", 1799, 1499, 20, "S"),
            V("ZARA-ELB-M", 1799, null, 18, "M")),
        P("Decathlon Yoga Matı", "decathlon-yoga-mati", "Decathlon 5 mm yoga matı.", "Kaymaz yüzey", "decathlon", "spor-outdoor",
            V("DEC-YOGA-5MM", 599, null, 50, "M")),
    ];

    public static IReadOnlyList<(string Code, string Description, decimal? Amount, decimal? Percent, decimal MinPurchase)> Coupons { get; } =
    [
        ("WELCOME10", "İlk alışverişe %10 indirim", null, 10m, 500m),
        ("YAZ2024", "Yaz sezonu %15 indirim", null, 15m, 1000m),
        ("KARGO50", "50 TL anında indirim", 50m, null, 750m),
        ("VIP100", "100 TL indirim kuponu", 100m, null, 2000m),
        ("TEKNO20", "Elektronikte %20 indirim", null, 20m, 5000m),
    ];

    private static ProductSeed P(
        string name,
        string slug,
        string description,
        string shortDescription,
        string brandSlug,
        string categorySlug,
        params VariantSeed[] variants) =>
        new(name, slug, description, shortDescription, brandSlug, categorySlug, ProductStatus.Published, variants);

    private static VariantSeed V(string sku, decimal price, decimal? discount, int stock, params string[] values) =>
        new(sku, price, discount, stock, values);
}
