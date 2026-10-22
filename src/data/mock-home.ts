/** Home page datasets — paths mirror mockup; images use picsum until assets are bundled. */
const img = (seed: string, w = 400, h = 500) => `https://picsum.photos/seed/${seed}/${w}/${h}`;

export interface SliderArtwork {
  id: string;
  slug: string;
  title: string;
  artistName: string;
  artistSpecialty: string;
  artistAvatar: string;
  status: "available" | "rented" | "on_hold" | "sold";
  image: string;
}

export interface HomeArtworkCard {
  id: string;
  slug: string;
  title: string;
  artistName: string;
  artistAge?: number | null;
  artistAvatar: string;
  status: "available" | "rented" | "on_hold" | "sold";
  image: string;
  aspectRatio?: number;
  bentoCol?: number;
}

export interface HomeLiterasiCard {
  id: string;
  slug: string;
  title: string;
  author: string;
  authorAvatar: string;
  date: string;
  image: string;
  speechText: string;
}

export const stageColorMap: Record<string, { primary: string; secondary: string; accent: string }> = {
  "artwork-spektrum-jiwa": { primary: "rgba(235, 94, 40, 0.55)", secondary: "rgba(58, 134, 255, 0.45)", accent: "rgba(255, 183, 3, 0.35)" },
  "artwork-mentari-melodi": { primary: "rgba(244, 162, 97, 0.60)", secondary: "rgba(233, 196, 106, 0.48)", accent: "rgba(231, 111, 81, 0.35)" },
  "artwork-siluet-riang": { primary: "rgba(76, 201, 240, 0.55)", secondary: "rgba(114, 9, 183, 0.48)", accent: "rgba(67, 97, 238, 0.38)" },
  "artwork-taman-pelangi": { primary: "rgba(247, 37, 133, 0.52)", secondary: "rgba(148, 210, 189, 0.50)", accent: "rgba(181, 23, 158, 0.32)" },
  "artwork-pahlawan-langit": { primary: "rgba(0, 119, 182, 0.60)", secondary: "rgba(0, 180, 216, 0.48)", accent: "rgba(144, 224, 239, 0.35)" },
};

export const sliderArtworks: SliderArtwork[] = [
  { id: "artwork-spektrum-jiwa", slug: "harmoni-spektrum-jiwa", title: "Harmoni Spektrum Jiwa", artistName: "Nayla Putri", artistSpecialty: "Down Syndrome", artistAvatar: img("nayla", 200, 200), status: "available", image: img("spektrum-jiwa", 600, 800) },
  { id: "artwork-mentari-melodi", slug: "mentari-kuning-melodi", title: "Mentari Kuning Melodi", artistName: "Kenzo Rafasya", artistSpecialty: "Spektrum Autisme", artistAvatar: img("kenzo", 200, 200), status: "available", image: img("mentari-melodi", 600, 800) },
  { id: "artwork-siluet-riang", slug: "fantasi-siluet-riang", title: "Fantasi Siluet Riang", artistName: "Fathan Al-Ghifari", artistSpecialty: "ADHD", artistAvatar: img("fathan", 200, 200), status: "rented", image: img("siluet-riang", 600, 800) },
  { id: "artwork-taman-pelangi", slug: "taman-pelangi-cerita", title: "Taman Pelangi Cerita", artistName: "Rania Saraswati", artistSpecialty: "Cerebral Palsy", artistAvatar: img("rania", 200, 200), status: "available", image: img("taman-pelangi", 600, 800) },
  { id: "artwork-pahlawan-langit", slug: "pahlawan-langit-biru", title: "Pahlawan Langit Biru", artistName: "Dimas Aditya", artistSpecialty: "Spektrum Autisme", artistAvatar: img("dimas", 200, 200), status: "available", image: img("pahlawan-langit", 600, 800) },
];

export const newArtworkItems: HomeArtworkCard[] = [
  { id: "artwork-lembayung-asa", slug: "lembayung-asa", title: "Lembayung Asa", artistName: "Aisyah Kirana", artistAge: 9, artistAvatar: img("aisyah", 80, 80), status: "available", image: img("lembayung", 400, 400) },
  { id: "artwork-gerak-spontan", slug: "gerak-warna-spontan", title: "Gerak Warna Spontan", artistName: "Clara Stephanie", artistAge: 11, artistAvatar: img("clara", 80, 80), status: "available", image: img("gerak-spontan", 400, 400) },
  { id: "artwork-irama-geometris", slug: "irama-geometris", title: "Irama Geometris", artistName: "Bagas Pratama", artistAge: 9, artistAvatar: img("bagas", 80, 80), status: "available", image: img("irama", 400, 400) },
  { id: "artwork-dunia-suara", slug: "dunia-dalam-suara", title: "Dunia Dalam Suara", artistName: "Rafi Alamsyah", artistAge: 11, artistAvatar: img("rafi", 80, 80), status: "available", image: img("dunia-suara", 400, 400) },
  { id: "artwork-kompilasi-ceria", slug: "kompilasi-ceria", title: "Kompilasi Ceria", artistName: "Ilham Maulana", artistAge: 12, artistAvatar: img("ilham", 80, 80), status: "available", image: img("kompilasi", 400, 400) },
  { id: "artwork-pesona-bunga", slug: "pesona-bunga-langit", title: "Pesona Bunga Langit", artistName: "Rania Saraswati", artistAge: 10, artistAvatar: img("rania", 80, 80), status: "available", image: img("pesona-bunga", 400, 400) },
];

export const foundHavenItems: HomeArtworkCard[] = [
  { id: "artwork-pelabuhan-teduh", slug: "pelabuhan-teduh", title: "Pelabuhan Teduh", artistName: "Dimas Aditya", artistAge: 12, artistAvatar: img("dimas", 80, 80), status: "available", image: img("pelabuhan", 400, 500) },
  { id: "artwork-kidung-senja", slug: "kidung-senja-bahagia", title: "Kidung Senja Bahagia", artistName: "Kenzo Rafasya", artistAge: 11, artistAvatar: img("kenzo", 80, 80), status: "available", image: img("kidung", 400, 500) },
  { id: "artwork-lentera-jiwa", slug: "lentera-jiwa-hening", title: "Lentera Jiwa Hening", artistName: "Nayla Putri", artistAge: 13, artistAvatar: img("nayla", 80, 80), status: "available", image: img("lentera", 400, 500) },
  { id: "artwork-cakrawala-asa", slug: "cakrawala-asa", title: "Cakrawala Asa", artistName: "Fathan Al-Ghifari", artistAge: 10, artistAvatar: img("fathan", 80, 80), status: "available", image: img("cakrawala", 400, 500) },
  { id: "artwork-ruang-damai", slug: "ruang-damai-sukma", title: "Ruang Damai Sukma", artistName: "Clara Stephanie", artistAge: 11, artistAvatar: img("clara", 80, 80), status: "available", image: img("ruang-damai", 400, 500) },
  { id: "artwork-bintang-pelindung", slug: "bintang-perlindungan", title: "Bintang Perlindungan", artistName: "Rafi Alamsyah", artistAge: 11, artistAvatar: img("rafi", 80, 80), status: "available", image: img("bintang", 400, 500) },
];

export const bentoArtworks: HomeArtworkCard[] = [
  { id: "artwork-taman-pelangi", slug: "taman-pelangi-cerita", title: "Taman Pelangi Cerita", artistName: "Rania Saraswati", artistAge: 10, artistAvatar: img("rania", 80, 80), status: "available", image: img("taman-pelangi", 400, 440), aspectRatio: 1.1, bentoCol: 0 },
  { id: "artwork-spektrum-jiwa", slug: "harmoni-spektrum-jiwa", title: "Harmoni Spektrum Jiwa", artistName: "Nayla Putri", artistAge: 13, artistAvatar: img("nayla", 80, 80), status: "available", image: img("spektrum-jiwa", 400, 480), aspectRatio: 1.2, bentoCol: 1 },
  { id: "artwork-mentari-melodi", slug: "mentari-kuning-melodi", title: "Mentari Kuning Melodi", artistName: "Kenzo Rafasya", artistAge: 11, artistAvatar: img("kenzo", 80, 80), status: "rented", image: img("mentari-melodi", 400, 400), aspectRatio: 1.0, bentoCol: 0 },
  { id: "artwork-siluet-riang", slug: "fantasi-siluet-riang", title: "Fantasi Siluet Riang", artistName: "Fathan Al-Ghifari", artistAge: 10, artistAvatar: img("fathan", 80, 80), status: "available", image: img("siluet-riang", 400, 460), aspectRatio: 1.15, bentoCol: 1 },
  { id: "artwork-lembayung-asa", slug: "lembayung-asa", title: "Lembayung Asa", artistName: "Aisyah Kirana", artistAge: 9, artistAvatar: img("aisyah", 80, 80), status: "available", image: img("lembayung", 400, 420), aspectRatio: 1.05, bentoCol: 0 },
  { id: "artwork-gerak-spontan", slug: "gerak-warna-spontan", title: "Gerak Warna Spontan", artistName: "Clara Stephanie", artistAge: 11, artistAvatar: img("clara", 80, 80), status: "available", image: img("gerak-spontan", 400, 440), aspectRatio: 1.1, bentoCol: 1 },
  { id: "artwork-cakrawala-asa", slug: "cakrawala-asa", title: "Cakrawala Asa", artistName: "Fathan Al-Ghifari", artistAge: 10, artistAvatar: img("fathan", 80, 80), status: "available", image: img("cakrawala", 400, 500), aspectRatio: 1.25, bentoCol: 0 },
  { id: "artwork-nada-samudra", slug: "nada-samudra", title: "Nada Samudra", artistName: "Bagas Pratama", artistAge: 9, artistAvatar: img("bagas", 80, 80), status: "available", image: img("nada", 400, 440), aspectRatio: 1.1, bentoCol: 1 },
];

export const literasiArticles: HomeLiterasiCard[] = [
  { id: "pendampingan-seni-jogja", slug: "pendampingan-seni-jogja", title: "Goresan Senja Malioboro: Catatan Pendampingan Seni Komunitas ABK di Yogyakarta", author: "Najjwa A.", authorAvatar: img("najjwa", 80, 80), date: "11 Sep 2026", image: img("article-jogja", 600, 360), speechText: "Goresan Senja Malioboro..." },
  { id: "csr-telkom-airish", slug: "csr-telkom-airish", title: "Kolaborasi Inklusif PT Telkom & Airish: Menghadirkan Ruang Kerja Berjiwa Empati", author: "Hallashon N.", authorAvatar: img("hallashon", 80, 80), date: "08 Sep 2026", image: img("article-csr", 600, 360), speechText: "Kolaborasi Inklusif..." },
  { id: "pameran-mata-hati", slug: "pameran-mata-hati-airish", title: "Pameran Mata Hati 2026: 50 Mahakarya Spektrum Luar Biasa", author: "Penulis", authorAvatar: img("penulis", 80, 80), date: "04 Sep 2026", image: img("article-pameran", 600, 360), speechText: "Pameran Mata Hati..." },
  { id: "kisah-kenzo", slug: "kisah-kenzo-spektrum-warna", title: "Kala Nada Berubah Warna: Kisah Kenzo Mengubah Spektrum Autisme Menjadi Mahakarya", author: "Najjwa A.", authorAvatar: img("kenzo", 80, 80), date: "30 Agu 2026", image: img("article-kenzo", 600, 360), speechText: "Kisah Kenzo..." },
  { id: "donasi-studio", slug: "donasi-studio-sensorik", title: "Dari Donasi Jadi Aksi Nyata: Peresmian 3 Studio Seni Adaptif", author: "Hallashon N.", authorAvatar: img("hallashon2", 80, 80), date: "24 Agu 2026", image: img("article-studio", 600, 360), speechText: "Peresmian studio..." },
];

export const homeBanners = {
  mid: img("banner-mid", 800, 300),
  footer: img("banner-footer", 800, 400),
};
