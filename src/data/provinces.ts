import { Province } from '../types';

export const provinces: Province[] = [
  { code: '01', name: 'Adana', districts: ['Seyhan', 'Yüreğir', 'Çukurova', 'Sarıçam', 'Ceyhan', 'Kozan', 'İmamoğlu', 'Feke', 'Karaisalı', 'Karataş', 'Pozantı', 'Saimbeyli', 'Tufanbeyli', 'Yumurtalık', 'Aladağ'] },
  { code: '06', name: 'Ankara', districts: ['Çankaya', 'Keçiören', 'Yenimahalle', 'Mamak', 'Sincan', 'Altındağ', 'Etimesgut', 'Pursaklar', 'Gölbaşı', 'Polatlı', 'Beypazarı', 'Çubuk', 'Haymana', 'Kalecik', 'Kızılcahamam', 'Nallıhan', 'Şereflikoçhisar', 'Akyurt', 'Ayaş', 'Bala', 'Elmadağ', 'Evren', 'Güdül', 'Kazan'] },
  { code: '07', name: 'Antalya', districts: ['Muratpaşa', 'Kepez', 'Konyaaltı', 'Alanya', 'Manavgat', 'Serik', 'Kumluca', 'Kaş', 'Finike', 'Demre', 'Akseki', 'Elmalı', 'Gazipaşa', 'Gündoğmuş', 'İbradı', 'Kemer', 'Korkuteli'] },
  { code: '34', name: 'İstanbul', districts: ['Kadıköy', 'Üsküdar', 'Beşiktaş', 'Şişli', 'Beyoğlu', 'Fatih', 'Bakırköy', 'Maltepe', 'Kartal', 'Pendik', 'Ümraniye', 'Beylikdüzü', 'Bahçelievler', 'Zeytinburnu', 'Avcılar', 'Güngören', 'Bağcılar', 'Küçükçekmece', 'Büyükçekmece', 'Sarıyer', 'Eyüpsultan', 'Gaziosmanpaşa', 'Sultangazi', 'Arnavutköy', 'Başakşehir', 'Esenler', 'Sultangazi', 'Tuzla', 'Şile', 'Çatalca', 'Silivri'] },
  { code: '35', name: 'İzmir', districts: ['Konak', 'Bornova', 'Karşıyaka', 'Buca', 'Çiğli', 'Gaziemir', 'Narlıdere', 'Güzelbahçe', 'Bayraklı', 'Balçova', 'Karabağlar', 'Torbalı', 'Menemen', 'Aliağa', 'Bergama', 'Çeşme', 'Dikili', 'Foça', 'Kınık', 'Kiraz', 'Ödemiş', 'Seferihisar', 'Selçuk', 'Tire', 'Urla', 'Bayındır', 'Beydağ', 'Karaburun', 'Menderes'] },
  { code: '16', name: 'Bursa', districts: ['Osmangazi', 'Nilüfer', 'Yıldırım', 'Mudanya', 'Gemlik', 'Orhangazi', 'İnegöl', 'Karacabey', 'Mustafakemalpaşa', 'Marmara', 'Yenişehir', 'Harmancık', 'Büyükorhan', 'Gürsu', 'Kestel', 'Mudanya', 'Orhaneli'] },
  { code: '26', name: 'Eskişehir', districts: ['Odunpazarı', 'Tepebaşı', 'Sivrihisar', 'Çifteler', 'Mahmudiye', 'Sarıcakaya', 'Mihalgazi', 'Günyüzü', 'Han', 'İnönü', 'Beylikova', 'Mihalıççık', 'Alpu'] },
  { code: '41', name: 'Kocaeli', districts: ['İzmit', 'Gebze', 'Darıca', 'Körfez', 'Gölcük', 'Karamürsel', 'Kandıra', 'Başiskele', 'Kartepe', 'Çayırova', 'Dilovası', 'Derince'] },
  { code: '10', name: 'Balıkesir', districts: ['Karesi', 'Altıeylül', 'Bandırma', 'Burhaniye', 'Edremit', 'Gönen', 'Ayvalık', 'Bigadiç', 'Dursunbey', 'Erdek', 'Havran', 'İvrindi', 'Kepsut', 'Manyas', 'Marmara', 'Savaştepe', 'Sındırgı', 'Susurluk'] },
  { code: '59', name: 'Tekirdağ', districts: ['Süleymanpaşa', 'Çerkezköy', 'Çorlu', 'Ergene', 'Hayrabolu', 'Kapaklı', 'Malkara', 'Marmaraereğlisi', 'Muratlı', 'Saray', 'Şarköy'] },
  { code: '54', name: 'Sakarya', districts: ['Adapazarı', 'Akyazı', 'Arifiye', 'Erenler', 'Ferizli', 'Geyve', 'Hendek', 'Karapürçek', 'Karasu', 'Kaynarca', 'Kocaali', 'Pamukova', 'Sapanca', 'Serdivan', 'Söğütlü', 'Taraklı'] },
  { code: '31', name: 'Hatay', districts: ['Antakya', 'İskenderun', 'Dörtyol', 'Kırıkhan', 'Reyhanlı', 'Samandağ', 'Yayladağı', 'Altınözü', 'Arsuz', 'Belen', 'Defne', 'Erzin', 'Hassa', 'Kumlu', 'Payas'] },
  { code: '33', name: 'Mersin', districts: ['Akdeniz', 'Mezitli', 'Toroslar', 'Yenişehir', 'Tarsus', 'Erdemli', 'Silifke', 'Anamur', 'Bozyazı', 'Çamlıyayla', 'Gülnar', 'Mut', 'Aydıncık'] },
  { code: '32', name: 'Isparta', districts: ['Merkez', 'Eğirdir', 'Şarkikaraağaç', 'Yalvaç', 'Aksu', 'Atabey', 'Gelendost', 'Gönen', 'Keçiborlu', 'Senirkent', 'Sütçüler', 'Uluborlu', 'Yenişarbademli'] },
  { code: '20', name: 'Denizli', districts: ['Pamukkale', 'Merkezefendi', 'Çivril', 'Acıpayam', 'Buldan', 'Çal', 'Çameli', 'Çardak', 'Honaz', 'Kale', 'Sarayköy', 'Serinhisar', 'Tavas', 'Babadan', 'Bekilli', 'Beyağaç', 'Bozkurt', 'Güney', 'Kızılcabölük'] },
  { code: '38', name: 'Kayseri', districts: ['Melikgazi', 'Kocasinan', 'Talas', 'İncesu', 'Develi', 'Yahyalı', 'Yeşilhisar', 'Bünyan', 'Tomarza', 'Pınarbaşı', 'Sarıoğlan', 'Sarız', 'Felahiye', 'Hacılar', 'Özvatan', 'Akkışla', 'Felahiye'] },
  { code: '52', name: 'Ordu', districts: ['Altınordu', 'Ünye', 'Fatsa', 'Gölköy', 'Korgan', 'Kumru', 'Mesudiye', 'Perşembe', 'Ulubey', 'Aybastı', 'Çamaş', 'Çatalpınar', 'Çaybaşı', 'Gülyalı', 'Gürgentepe', 'İkizce', 'Kabataş', 'Kabadüz'] },
  { code: '55', name: 'Samsun', districts: ['İlkadım', 'Canik', 'Atakum', 'Tekkeköy', 'Çarşamba', 'Bafra', 'Vezirköprü', 'Terme', 'Havza', 'Alaçam', 'Asarcık', 'Ayvacık', 'Kavak', 'Ladik', 'Ondokuzmayıs', 'Salıpazarı', 'Yakakent'] },
  { code: '61', name: 'Trabzon', districts: ['Ortahisar', 'Akçaabat', 'Araklı', 'Arsin', 'Beşikdüzü', 'Çarşıbaşı', 'Çaykara', 'Dernekpazarı', 'Düzköy', 'Hayrat', 'Köprübaşı', 'Maçka', 'Of', 'Şalpazarı', 'Sürmene', 'Tonya', 'Vakfıkebir', 'Yomra'] },
  { code: '65', name: 'Van', districts: ['İpekyolu', 'Tuşba', 'Edremit', 'Erciş', 'Özalp', 'Başkale', 'Çaldıran', 'Çatak', 'Gevaş', 'Gürpınar', 'Muradiye', 'Saray', 'Bahçesaray'] },
  { code: '21', name: 'Diyarbakır', districts: ['Bağlar', 'Kayapınar', 'Sur', 'Yenişehir', 'Bismil', 'Çermik', 'Çınar', 'Çüngüş', 'Dicle', 'Eğil', 'Ergani', 'Hani', 'Hazro', 'Kocaköy', 'Kulp', 'Lice', 'Silvan'] }
];

export const isps: string[] = [
  'Türk Telekom',
  'Superonline',
  'Vodafone',
  'D-Smart',
  'Turkcell Superbox',
  'Uydunet',
  'Millenicom',
  'Diğer'
];

export const provinceCoordinates: Record<string, [number, number]> = {
  'Adana': [37.0000, 35.3213],
  'Ankara': [39.9334, 32.8597],
  'Antalya': [36.8969, 30.7133],
  'İstanbul': [41.0082, 28.9784],
  'İzmir': [38.4237, 27.1428],
  'Bursa': [40.1826, 29.0665],
  'Eskişehir': [39.7767, 30.5206],
  'Kocaeli': [40.8533, 29.8815],
  'Balıkesir': [39.6484, 27.8826],
  'Tekirdağ': [40.9833, 27.5167],
  'Sakarya': [40.6939, 30.4058],
  'Hatay': [36.4018, 36.3498],
  'Mersin': [36.8000, 34.6333],
  'Isparta': [37.7648, 30.5566],
  'Denizli': [37.7765, 29.0864],
  'Kayseri': [38.7312, 35.4787],
  'Ordu': [40.9839, 37.8764],
  'Samsun': [41.2867, 36.3300],
  'Trabzon': [41.0015, 39.7178],
  'Van': [38.4891, 43.4089],
  'Diyarbakır': [37.9144, 40.2306]
};





