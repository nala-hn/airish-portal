export interface EsgImpact {
  therapyHours: number;
  artKitUnits: number;
  educationSavingPct: string;
}

export interface Artwork {
  id: string;
  slug: string;
  title: string;
  category: string;
  isCorporateFavorite: boolean;
  aspectRatio: number;
  aspectClass?: string;
  bentoCol?: number;
  artistId: string;
  artistName: string;
  artistAge: number;
  artistSpecialty: string;
  priceMonthly: number;
  priceFormatted: string;
  dimensions: string;
  medium: string;
  year: number;
  status: "available" | "rented" | "on_hold";
  image: string;
  curatorNotes: string;
  visualA11yDescription: string;
  esgImpact: EsgImpact;
  artMovement: string;
  curator?: string;
}

export interface Artist {
  id: string;
  name: string;
  gender: "male" | "female";
  age: number;
  city: string;
  diagnosisLabel: string;
  avatar: string;
  heroImage?: string;
  bio: string;
  uniqueStory: string;
  creativeProcess: string;
  audioQuoteText: string;
  stats: { artworksTotal: number; rentedCurrently: number; therapyHoursEarned: number };
  tags: string[];
}

export type { ArtistFilterKey } from "@/types/artist";

import type { ArticleCard as Article } from "@/types/article";

export type { ArticleCard as Article, ArticleFilterKey } from "@/types/article";

export interface RentalRecordSource {
  id: string;
  artworkId: string;
  artworkTitleKey: string;
  artworkImage: string;
  artistName: string;
  artistAvatar: string;
  status: "active" | "completed" | "pending_payment" | "cancelled";
  startDateKey: string;
  endDateKey: string;
  totalPrice: number;
  rentalCode: string;
  durationPackageKey: string;
  remainingDaysKey: string;
  paymentMethodKey: string;
  paymentStatusKey: string;
  shippingStatusKey: string;
  shippingAddressKey: string;
  shippingCourierKey: string;
  esgImpactKey: string;
}

export interface RentalRecord {
  id: string;
  artworkId: string;
  artworkTitle: string;
  artworkImage: string;
  artistName: string;
  artistAvatar: string;
  status: "active" | "completed" | "pending_payment" | "cancelled";
  startDate: string;
  endDate: string;
  totalPrice: number;
  priceFormatted: string;
  rentalCode: string;
  durationPackage: string;
  remainingDays: string;
  paymentMethod: string;
  paymentStatus: string;
  shippingStatus: string;
  shippingAddress: string;
  shippingCourier: string;
  esgImpact: string;
}

export const userStatsMock = {
  lastRent: "12 Sep",
  totalRent: 14,
  therapyHours: 38,
};

export interface DurationOption {
  months: number;
  label: string;
  discountPercent: number;
}

export interface PaymentMethod {
  id: string;
  type: "qris" | "bank_transfer";
  label: string;
  bankName?: string;
  accountNumber?: string;
  instructions?: string;
}

export interface UserProfile {
  name: string;
  email: string;
  phone: string;
  location: string;
  bio: string;
  bioKey?: string;
  locationKey?: string;
  avatar: string;
  gender: "male" | "female";
  birthDate: string;
}

const img = (seed: string, w = 400, h = 500) => `https://picsum.photos/seed/${seed}/${w}/${h}`;

export const authorAvatars: Record<string, string> = {
  "Najjwa A.": img("najjwa", 80, 80),
  "Hallashon N.": img("hallashon", 80, 80),
  Penulis: img("penulis", 80, 80),
};

export function getAuthorAvatar(author: string): string {
  return authorAvatars[author] ?? img("avatar-child-1", 80, 80);
}

export const WHATSAPP_ADMIN_NUMBER = "6281234567890";

export const durationOptions: DurationOption[] = [
  { months: 1, label: "1 Bulan", discountPercent: 0 },
  { months: 3, label: "3 Bulan", discountPercent: 5 },
  { months: 6, label: "6 Bulan", discountPercent: 10 },
  { months: 12, label: "12 Bulan", discountPercent: 15 },
];

export const paymentMethods: PaymentMethod[] = [
  { id: "qris", type: "qris", label: "QRIS", instructions: "Scan QRIS dan upload bukti via WhatsApp" },
  { id: "bca", type: "bank_transfer", label: "Transfer BCA", bankName: "BCA", accountNumber: "1234567890" },
  { id: "mandiri", type: "bank_transfer", label: "Bank Lain", bankName: "Mandiri", accountNumber: "9876543210" },
];

export const artists: Artist[] = [
  {
    id: "kenzo",
    name: "Kenzo Rafasya",
    gender: "male",
    age: 11,
    city: "Gunungkidul, D.I. Yogyakarta",
    diagnosisLabel: "Spektrum Autisme",
    avatar: img("kenzo", 200, 200),
    bio: "Kenzo mengekspresikan alam melalui pola fraktal dan warna zamrud.",
    uniqueStory: "Bagi Kenzo Rafasya, dunia luar kerap terasa berisik dan membingungkan. Melalui terapi seni sejak usia 8 tahun, ia menemukan bahasa visual yang lebih nyaman—pola fraktal dan gradasi zamrud yang meniru irama hutan hujan tropis.",
    creativeProcess: "Mendengarkan gemericik air hujan saat melukis dengan spatula.",
    audioQuoteText: "Warna hijau hutan adalah tempat pikiran saya paling tenang.",
    stats: { artworksTotal: 9, rentedCurrently: 4, therapyHoursEarned: 180 },
    tags: ["#AutismPride", "Tekstur Alam"],
  },
  {
    id: "nayla",
    name: "Nayla Putri",
    gender: "female",
    age: 13,
    city: "Gunungkidul, D.I. Yogyakarta",
    diagnosisLabel: "Down Syndrome",
    avatar: img("nayla", 200, 200),
    bio: "Nayla memadukan spektrum warna hangat yang menularkan kegembiraan.",
    uniqueStory: "Senyum riang Nayla terpancar dalam setiap tetesan cat di kanvasnya. Sejak usia 7 tahun melalui terapi seni di yayasan, Nayla menunjukkan intuisi alami dalam memadukan spektrum warna hangat yang menularkan kegembiraan instan kepada siapa pun yang memandangnya.",
    creativeProcess: "Nayla menggunakan teknik penuangan langsung (fluid pour) dengan gerakan tangan melingkar mengikuti alunan musik klasik anak-anak, menciptakan efek gradasi laut yang organik.",
    audioQuoteText: "Melukis seperti bermain air di pantai yang hangat.",
    stats: { artworksTotal: 12, rentedCurrently: 6, therapyHoursEarned: 240 },
    tags: ["#DownSyndromeAwareness", "Fluid Art"],
  },
  {
    id: "rania",
    name: "Rania Saraswati",
    gender: "female",
    age: 10,
    city: "Gunungkidul, D.I. Yogyakarta",
    diagnosisLabel: "Cerebral Palsy",
    avatar: img("rania", 200, 200),
    bio: "Rania mengeksplorasi warna melalui sapuan kuas penuh konsentrasi.",
    uniqueStory: "Meski tubuh Rania membutuhkan dukungan kursi roda, konsentrasi dan ketelitiannya saat melukis mengejutkan banyak orang. Setiap karya adalah bukti bahwa kreativitas tidak mengenal batas fisik—hanya tekad dan imajinasi.",
    creativeProcess: "Kuas ergonomis dan pastel lembut untuk komposisi abstrak.",
    audioQuoteText: "Melukis membuat tanganku kuat dan hatiku gembira.",
    stats: { artworksTotal: 8, rentedCurrently: 5, therapyHoursEarned: 160 },
    tags: ["#CerebralPalsyArt", "Pastel Dreams"],
  },
  {
    id: "fathan",
    name: "Fathan Al-Ghifari",
    gender: "male",
    age: 10,
    city: "Kota Yogyakarta, D.I. Yogyakarta",
    diagnosisLabel: "ADHD",
    avatar: img("fathan", 200, 200),
    bio: "Fathan memiliki energi kinetik yang melimpah dan rasa ingin tahu yang tak ada habisnya.",
    uniqueStory: "Energi Fathan yang tak pernah habis sering kali sulit disalurkan di ruang kelas biasa. Patung keramik menjadi jalan keluar—media taktil yang memungkinkannya membangun, merusak, dan membangun kembali bentuk dengan kebebasan penuh.",
    creativeProcess: "Mencampurkan tanah liat dengan tangan kosong membentuk lekukan organik.",
    audioQuoteText: "Tanah liat itu seru sekali karena bisa dibentuk jadi apa saja.",
    stats: { artworksTotal: 7, rentedCurrently: 3, therapyHoursEarned: 130 },
    tags: ["#ADHDCreativity", "Patung Keramik"],
  },
  {
    id: "dimas",
    name: "Dimas Aditya",
    gender: "male",
    age: 12,
    city: "Sleman, D.I. Yogyakarta",
    diagnosisLabel: "Spektrum Autisme",
    avatar: img("dimas", 200, 200),
    bio: "Dimas menuangkan keteraturan dan ritme batinnya ke dalam bentuk geometris presisi.",
    uniqueStory: "Dimas menemukan ketenangan dalam pola berulang dan simetri. Kanvas baginya seperti peta—setiap garis dan blok warna harus berada di tempat yang tepat, menciptakan harmoni visual yang menenangkan pikirannya.",
    creativeProcess: "Membagi kanvas menjadi kisi-kisi matematis sebelum memadukan akrilik.",
    audioQuoteText: "Saya suka bentuk dan susunan warna yang rapi.",
    stats: { artworksTotal: 10, rentedCurrently: 4, therapyHoursEarned: 210 },
    tags: ["#AutismArtist", "Geometri Presisi"],
  },
  {
    id: "aisyah",
    name: "Aisyah Kirana",
    gender: "female",
    age: 9,
    city: "Gunungkidul, D.I. Yogyakarta",
    avatar: img("aisyah", 200, 200),
    diagnosisLabel: "Low Vision",
    bio: "Aisyah mengeksplorasi tekstur dan warna melalui sentuhan taktil yang penuh konsentrasi.",
    uniqueStory: "Aisyah Putri mungkin hanya dapat menangkap bayangan kabur dari cahaya matahari karena kondisi low vision bawaan. Namun jemari kecilnya memiliki kepekaan sensorik luar biasa—setiap permukaan tekstur dan lapisan cat menjadi cara melihat dunia.",
    creativeProcess: "Menggunakan media tekstur pasir dan cat finger painting.",
    audioQuoteText: "Saya suka merasakan tekstur cat di jari-jari saya.",
    stats: { artworksTotal: 6, rentedCurrently: 2, therapyHoursEarned: 95 },
    tags: ["#TaktilArt", "Sensori Warna"],
  },
  {
    id: "clara",
    name: "Clara Stephanie",
    gender: "female",
    age: 11,
    city: "Gunungkidul, D.I. Yogyakarta",
    diagnosisLabel: "Down Syndrome",
    avatar: img("clara", 200, 200),
    bio: "Clara mengekspresikan kegembiraan melalui sapuan warna spontan penuh energi.",
    uniqueStory: "Tawa Clara yang menular terdengar setiap kali ia memulai sesi melukis. Bagi Clara, kanvas bukan sekadar permukaan—ia adalah panggung di mana warna-warna cerah menari bebas mengikuti ritme kegembiraannya.",
    creativeProcess: "Finger painting dengan palet warna cerah dan gerakan tangan bebas.",
    audioQuoteText: "Melukis membuat saya tertawa dan bahagia setiap hari.",
    stats: { artworksTotal: 8, rentedCurrently: 3, therapyHoursEarned: 140 },
    tags: ["#DownSyndromeAwareness", "Spontan Warna"],
  },
  {
    id: "bagas",
    name: "Bagas Pratama",
    gender: "male",
    age: 9,
    city: "Gunungkidul, D.I. Yogyakarta",
    diagnosisLabel: "Down Syndrome",
    avatar: img("bagas", 200, 200),
    bio: "Bagas menciptakan komposisi geometris penuh ritme dan keceriaan.",
    uniqueStory: "Bagas terpesona oleh bentuk-bentuk sederhana—kotak, lingkaran, segitiga—yang ia ulang dengan penuh antusiasme. Setiap karya geometrisnya adalah permainan visual yang penuh keceriaan dan ketelitian.",
    creativeProcess: "Block printing dan stensil dengan pola berulang.",
    audioQuoteText: "Bentuk-bentuk kotak dan lingkaran adalah favorit saya.",
    stats: { artworksTotal: 7, rentedCurrently: 2, therapyHoursEarned: 110 },
    tags: ["#GeometriCeria", "Block Print"],
  },
  {
    id: "ilham",
    name: "Ilham Maulana",
    gender: "male",
    age: 12,
    city: "Kota Yogyakarta, D.I. Yogyakarta",
    diagnosisLabel: "ADHD",
    avatar: img("ilham", 200, 200),
    bio: "Ilham mengekspresikan dinamika energi melalui goresan cat cepat dan berani.",
    uniqueStory: "Gerakan cepat Ilham saat melukis bukan sekadar impuls—itu adalah cara tubuhnya menemukan fokus. Action painting memberinya saluran energi yang produktif, mengubah kegelisahan menjadi ekspresi visual yang dinamis.",
    creativeProcess: "Action painting dengan kuas lebar dan cat akrilik cair.",
    audioQuoteText: "Gerakan cepat saat melukis membuat saya fokus dan tenang.",
    stats: { artworksTotal: 6, rentedCurrently: 2, therapyHoursEarned: 100 },
    tags: ["#ActionPainting", "Energi Kreatif"],
  },
  {
    id: "rafi",
    name: "Rafi Alamsyah",
    gender: "male",
    age: 11,
    city: "Sleman, D.I. Yogyakarta",
    diagnosisLabel: "ADHD",
    avatar: img("rafi", 200, 200),
    bio: "Rafi mengeksplorasi dunia suara dan warna dalam karya abstrak penuh imajinasi.",
    uniqueStory: "Bagi Rafi, musik dan warna selalu berjalan bersama. Saat nada-nada mengalir, tangannya bergerak otomatis—menciptakan komposisi abstrak yang mencerminkan dunia sensorik uniknya.",
    creativeProcess: "Melukis sambil mendengarkan musik klasik anak-anak.",
    audioQuoteText: "Musik dan warna selalu berjalan bersama di kepala saya.",
    stats: { artworksTotal: 5, rentedCurrently: 1, therapyHoursEarned: 85 },
    tags: ["#SynesthesiaArt", "Musik & Warna"],
  },
  {
    id: "surya",
    name: "Surya Wicaksana",
    gender: "male",
    age: 12,
    city: "Bantul, D.I. Yogyakarta",
    diagnosisLabel: "Tunarungu",
    avatar: img("surya", 200, 200),
    bio: "Surya mengubah keheningan menjadi harmoni warna dan komposisi ritmik yang memukau.",
    uniqueStory: "Sebagai anak dengan disabilitas rungu wicara sejak lahir, Surya mengamati dunia dengan kepekaan visual yang sangat mendalam. Tanpa distraksi suara, ia menangkap ritme gerak dan cahaya di sekitarnya dan memindahkannya ke atas kanvas.",
    creativeProcess: "Sapuan kuas ekspresif dan palet kontras tinggi yang menangkap getaran visual.",
    audioQuoteText: "Mata saya mendengar warna-warna yang berbicara di kanvas.",
    stats: { artworksTotal: 5, rentedCurrently: 2, therapyHoursEarned: 115 },
    tags: ["#DeafArtist", "Ritme Visual"],
  },
];

function art(
  id: string,
  slug: string,
  title: string,
  artistId: string,
  opts: Partial<Artwork> & Pick<Artwork, "artistName" | "artistAge" | "artistSpecialty" | "image">,
): Artwork {
  const price = opts.priceMonthly ?? 650000;
  return {
    id,
    slug,
    title,
    category: "lukisan",
    isCorporateFavorite: false,
    aspectRatio: 1.1,
    aspectClass: "aspect-1-1",
    bentoCol: 0,
    artistId,
    priceMonthly: price,
    priceFormatted: `Rp ${price.toLocaleString("id-ID")} / bln`,
    dimensions: "90 × 60 cm",
    medium: "Akrilik & Mixed Media",
    year: 2026,
    status: "available",
    curatorNotes: "Karya kurasi Airish yang menampilkan ekspresi seni inklusif.",
    visualA11yDescription: `Lukisan ${title} penuh warna cerah dan tekstur ekspresif.`,
    esgImpact: { therapyHours: 4, artKitUnits: 1, educationSavingPct: "30%" },
    artMovement: "Ekspresionisme Naif",
    curator: "Tim Kurator Airish",
    ...opts,
  };
}

export const artworks: Artwork[] = [
  art("artwork-taman-pelangi", "taman-pelangi-cerita", "Taman Pelangi Cerita", "rania", {
    artistName: "Rania Saraswati", artistAge: 10, artistSpecialty: "Cerebral Palsy", image: img("taman-pelangi"),
    aspectRatio: 1.1, aspectClass: "aspect-1-1", bentoCol: 0, priceMonthly: 600000,
    dimensions: "85 × 60 cm", medium: "Kolase Crayon & Akrilik", artMovement: "Seni Figuratif Naif",
    curatorNotes: "Kolase imajinatif berisi pelangi, flora, dan rumah impian penuh kehangatan.",
  }),
  art("artwork-spektrum-jiwa", "harmoni-spektrum-jiwa", "Harmoni Spektrum Jiwa", "nayla", {
    artistName: "Nayla Putri", artistAge: 13, artistSpecialty: "Down Syndrome", image: img("spektrum-jiwa"),
    aspectRatio: 1.2, aspectClass: "aspect-1-2", bentoCol: 1, isCorporateFavorite: true, priceMonthly: 700000,
    dimensions: "100 × 75 cm", medium: "Akrilik Impasto", artMovement: "Ekspresionisme Abstrak",
    curatorNotes: "Siluet manusia warna-warni bersatu dalam harmoni padu.",
  }),
  art("artwork-mentari-melodi", "mentari-kuning-melodi", "Mentari Kuning Melodi", "kenzo", {
    artistName: "Kenzo Rafasya", artistAge: 11, artistSpecialty: "Spektrum Autisme", image: img("mentari-melodi"),
    aspectRatio: 1, aspectClass: "aspect-1-0", bentoCol: 0, isCorporateFavorite: true, status: "rented", priceMonthly: 650000,
    medium: "Akrilik & Pastel", artMovement: "Abstrak Geometris",
    curatorNotes: "Komposisi geometris alam dengan palet emas dan zamrud.",
  }),
  art("artwork-jejak-ekspresi", "jejak-energi-spontan", "Jejak Energi Spontan", "fathan", {
    artistName: "Fathan Al-Ghifari", artistAge: 10, artistSpecialty: "ADHD", image: img("jejak-ekspresi"),
    aspectRatio: 1, aspectClass: "aspect-1-0", bentoCol: 1, isCorporateFavorite: true,
    curatorNotes: "Goresan energik penuh spontanitas dan ekspresi kinetik.",
  }),
  art("artwork-fajar-keemasan", "nuansa-fajar-keemasan", "Nuansa Fajar Keemasan", "kenzo", {
    artistName: "Kenzo Rafasya", artistAge: 11, artistSpecialty: "Spektrum Autisme", image: img("fajar-keemasan"),
    aspectRatio: 1.15, aspectClass: "aspect-1-15", bentoCol: 0,
    curatorNotes: "Gradasi fajar keemasan dengan tekstur alam yang tenang.",
  }),
  art("artwork-siluet-riang", "fantasi-siluet-riang", "Fantasi Siluet Riang", "fathan", {
    artistName: "Fathan Al-Ghifari", artistAge: 10, artistSpecialty: "ADHD", image: img("siluet-riang"),
    aspectRatio: 1.15, aspectClass: "aspect-1-15", bentoCol: 1, isCorporateFavorite: true, status: "rented",
    curatorNotes: "Siluet riang penuh fantasi dengan palet warna vibran.",
  }),
  art("artwork-lembayung-asa", "lembayung-asa", "Lembayung Asa", "aisyah", {
    artistName: "Aisyah Kirana", artistAge: 9, artistSpecialty: "Low Vision", image: img("lembayung"),
    aspectRatio: 1.05, aspectClass: "aspect-1-05", bentoCol: 0,
    curatorNotes: "Komposisi lembut dengan nuansa asa dan harapan.",
  }),
  art("artwork-gerak-spontan", "gerak-warna-spontan", "Gerak Warna Spontan", "clara", {
    artistName: "Clara Stephanie", artistAge: 11, artistSpecialty: "Down Syndrome", image: img("gerak-spontan"),
    aspectRatio: 1.1, aspectClass: "aspect-1-1", bentoCol: 1, isCorporateFavorite: true,
    curatorNotes: "Gerakan warna spontan penuh keceriaan dan energi positif.",
  }),
  art("artwork-cakrawala-asa", "cakrawala-asa", "Cakrawala Asa", "fathan", {
    artistName: "Fathan Al-Ghifari", artistAge: 10, artistSpecialty: "ADHD", image: img("cakrawala"),
    aspectRatio: 1.25, aspectClass: "aspect-1-25", bentoCol: 0,
    curatorNotes: "Horizon penuh harapan dengan gradasi langit dramatis.",
  }),
  art("artwork-nada-samudra", "nada-samudra", "Gemuruh Nada Samudra", "bagas", {
    artistName: "Bagas Pratama", artistAge: 9, artistSpecialty: "Down Syndrome", image: img("nada"),
    aspectRatio: 1.1, aspectClass: "aspect-1-1", bentoCol: 1, isCorporateFavorite: true,
    curatorNotes: "Ombak samudra dalam irama geometris penuh dinamika.",
  }),
  art("artwork-irama-geometris", "irama-geometris", "Irama Geometris", "bagas", {
    artistName: "Bagas Pratama", artistAge: 9, artistSpecialty: "Down Syndrome", image: img("irama"),
    aspectRatio: 1.15, aspectClass: "aspect-1-15", bentoCol: 0, isCorporateFavorite: true,
    curatorNotes: "Pola geometris berulang dengan ritme visual yang memukau.",
  }),
  art("artwork-pahlawan-langit", "pahlawan-langit-biru", "Pahlawan Langit Biru", "dimas", {
    artistName: "Dimas Aditya", artistAge: 12, artistSpecialty: "Spektrum Autisme", image: img("pahlawan-langit"),
    aspectRatio: 1.2, aspectClass: "aspect-1-2", bentoCol: 1,
    curatorNotes: "Figur pahlawan dengan langit biru presisi dan simbolisme kuat.",
  }),
  art("artwork-kompilasi-ceria", "kompilasi-ceria", "Kompilasi Ceria", "ilham", {
    artistName: "Ilham Maulana", artistAge: 12, artistSpecialty: "ADHD", image: img("kompilasi"),
    aspectRatio: 1.1, aspectClass: "aspect-1-1", bentoCol: 0,
    curatorNotes: "Kompilasi elemen ceria dalam satu kanvas penuh energi.",
  }),
  art("artwork-dunia-suara", "dunia-dalam-suara", "Dunia Dalam Suara", "rafi", {
    artistName: "Rafi Alamsyah", artistAge: 11, artistSpecialty: "ADHD", image: img("dunia-suara"),
    aspectRatio: 1.05, aspectClass: "aspect-1-05", bentoCol: 1,
    curatorNotes: "Visualisasi dunia suara melalui warna dan bentuk abstrak.",
  }),
  art("artwork-pesona-bunga", "pesona-bunga-langit", "Pesona Bunga Langit", "rania", {
    artistName: "Rania Saraswati", artistAge: 10, artistSpecialty: "Cerebral Palsy", image: img("pesona-bunga"),
    aspectRatio: 1.1, aspectClass: "aspect-1-1", bentoCol: 0,
    curatorNotes: "Bunga langit penuh kelembutan dengan palet pastel.",
  }),
  art("artwork-kidung-senja", "kidung-senja-bahagia", "Kidung Senja Bahagia", "kenzo", {
    artistName: "Kenzo Rafasya", artistAge: 11, artistSpecialty: "Spektrum Autisme", image: img("kidung"),
    aspectRatio: 1.15, aspectClass: "aspect-1-15", bentoCol: 1,
    curatorNotes: "Senja bahagia dengan gradasi hangat dan tenang.",
  }),
  art("artwork-lentera-jiwa", "lentera-jiwa-hening", "Lentera Jiwa Hening", "nayla", {
    artistName: "Nayla Putri", artistAge: 13, artistSpecialty: "Down Syndrome", image: img("lentera"),
    aspectRatio: 1.25, aspectClass: "aspect-1-25", bentoCol: 0,
    curatorNotes: "Cahaya lentera jiwa dalam komposisi hening dan damai.",
  }),
  art("artwork-pelabuhan-teduh", "pelabuhan-teduh", "Pelabuhan Teduh", "dimas", {
    artistName: "Dimas Aditya", artistAge: 12, artistSpecialty: "Spektrum Autisme", image: img("pelabuhan"),
    aspectRatio: 1.2, aspectClass: "aspect-1-2", bentoCol: 1,
    curatorNotes: "Pelabuhan teduh dengan presisi geometris dan nuansa biru.",
  }),
  art("artwork-ruang-damai", "ruang-damai-sukma", "Ruang Damai Sukma", "clara", {
    artistName: "Clara Stephanie", artistAge: 11, artistSpecialty: "Down Syndrome", image: img("ruang-damai"),
    aspectRatio: 1.1, aspectClass: "aspect-1-1", bentoCol: 0,
    curatorNotes: "Ruang damai sukma dengan warna-warna menenangkan.",
  }),
  art("artwork-bintang-pelindung", "bintang-perlindungan", "Bintang Perlindungan", "rafi", {
    artistName: "Rafi Alamsyah", artistAge: 11, artistSpecialty: "ADHD", image: img("bintang"),
    aspectRatio: 1.35, aspectClass: "aspect-1-35", bentoCol: 1,
    curatorNotes: "Bintang perlindungan dengan simbolisme harapan dan keamanan.",
  }),
    art("artwork-simfoni-sunyi", "simfoni-sunyi", "Simfoni Dalam Sunyi", "surya", {
    artistName: "Surya Wicaksana", artistAge: 12, artistSpecialty: "Tunarungu", image: img("simfoni-sunyi"),
    aspectRatio: 1.25, aspectClass: "aspect-1-25", bentoCol: 0,
    curatorNotes: "Simfoni visual ritmik yang menerjemahkan dunia keheningan menjadi keindahan warna.",
  }),
];

function articleEntry(
  id: string,
  slug: string,
  title: string,
  author: string,
  date: string,
  category: string,
  summary: string,
  speechText: string,
  content: string,
  readTime = "4 mnt baca",
): Article {
  return {
    id,
    slug,
    title,
    author,
    authorAvatar: getAuthorAvatar(author),
    date,
    category,
    readTime,
    hasAudio: true,
    summary,
    image: img(`article-${id}`, 600, 340),
    content,
    speechText,
  };
}

export const articles: Article[] = [
  articleEntry(
    "pendampingan-seni-jogja",
    "pendampingan-seni-jogja",
    "Goresan Senja Malioboro: Catatan Pendampingan Seni Komunitas ABK di Yogyakarta",
    "Najjwa A.",
    "11 Sep 2026",
    "Pendampingan ABK Jogja",
    "Di bawah naungan pendopo Kotagede, 35 anak bertalenta istimewa belajar meramu pigmen alami dan menerjemahkan cerita tradisi Yogyakarta ke atas kanvas.",
    "Goresan Senja Malioboro: Catatan Pendampingan Seni Komunitas ABK di Yogyakarta. Ditulis oleh Najjwa A.",
    `<p>Di bawah naungan pendopo cagar budaya Kotagede Yogyakarta, aroma wangi kayu jati berpadu lembut dengan harum cat air dan pigmen alami. Tiga puluh lima anak bertalenta istimewa berkumpul dalam kehangatan lokakarya seni rupa inklusif mingguan.</p><p>Bagi adik-adik dengan spektrum autisme, down syndrome, dan hambatan wicara, kanvas bukan sekadar selembar kain putih berbingkai. Kanvas adalah dunia bebas batas tempat mereka bisa menumpahkan emosi.</p><blockquote>Kami tidak mengajarkan anak-anak untuk sekadar meniru bentuk, melainkan membebaskan kepekaan rasa mereka.</blockquote><p>Program pendampingan berkelanjutan ini kini telah menghasilkan lebih dari 60 karya seni berkualitas kuratorial tinggi.</p>`,
  ),
  articleEntry(
    "ruang-tumbuh-bina-siwi",
    "ruang-tumbuh-bina-siwi",
    "Harmoni di Kaki Merapi: Menumbuhkan Kemandirian Melalui Bengkel Keramik Inklusif",
    "Penulis",
    "09 Sep 2026",
    "Pendampingan ABK Jogja",
    "Eksplorasi tanah liat vulkanik di kawasan Sleman menjadi sarana terapi motorik halus yang menenangkan bagi remaja autistik.",
    "Harmoni di Kaki Merapi: Menumbuhkan Kemandirian Melalui Bengkel Keramik Inklusif.",
    `<p>Hawa sejuk lereng Gunung Merapi di kawasan Pakem, Sleman, menyambut deru putaran roda tembikar manual. Di studio terbuka berpagar bambu ini, belasan remaja berkebutuhan khusus sedang khusyuk mengolah tanah liat alami.</p><p>Terapi tanah liat terbukti memberikan efek regulasi sensorik mendalam bagi individu dengan gangguan pemrosesan sensori.</p>`,
    "5 mnt baca",
  ),
  articleEntry(
    "csr-telkom-airish",
    "csr-telkom-airish",
    "Kolaborasi Inklusif PT Telkom & Airish: Menghadirkan Ruang Kerja Berjiwa Empati",
    "Hallashon N.",
    "08 Sep 2026",
    "CSR & Kemitraan Korporat",
    "Rotasi 20 karya lukisan anak-anak ABK di Menara Merah Putih mendanai program terapi rutin selama setahun penuh.",
    "Kolaborasi Inklusif PT Telkom dan Airish: Menghadirkan Ruang Kerja Berjiwa Empati.",
    `<p>Langkah konkret tanggung jawab sosial dan tata kelola perusahaan diwujudkan melalui inisiatif kolaborasi antara PT Telkom Indonesia bersama platform galeri inklusif Airish.</p><p>Sebanyak 20 karya lukisan karya seniman cilik difabel dipasang di lounge eksekutif, ruang rapat direksi, dan koridor kolaborasi lantai 7.</p>`,
  ),
  articleEntry(
    "csr-bank-mandiri-esg",
    "csr-bank-mandiri-esg",
    "Investasi Berkelanjutan: Sinergi Perbankan Nasional Merangkul Seniman Neurodivergen",
    "Najjwa A.",
    "06 Sep 2026",
    "CSR & Kemitraan Korporat",
    "Program kurasi galeri kantor cabang perbankan membuka peluang apresiasi pasar formal bagi seniman muda.",
    "Investasi Berkelanjutan: Sinergi Perbankan Nasional Merangkul Seniman Neurodivergen.",
    `<p>Dunia perbankan nasional kini semakin progresif dalam menerapkan pilar Keberlanjutan Sosial dengan menggandeng talenta-talenta muda neurodivergen binaan Airish.</p><p>Para nasabah perbankan yang hadir menyambut hangat konsep ini.</p>`,
    "5 mnt baca",
  ),
  articleEntry(
    "pameran-mata-hati-airish",
    "pameran-mata-hati-airish",
    "Pameran 'Mata Hati 2026': 50 Mahakarya Spektrum Luar Biasa Menggetarkan Galeri Nasional",
    "Penulis",
    "04 Sep 2026",
    "Pameran Seni Airish",
    "Pameran tahunan Airish di Jakarta menyajikan instalasi imersif WebAR dan kanvas bertekstur yang memikat lebih dari 12.000 pengunjung.",
    "Pameran Mata Hati 2026: 50 Mahakarya Spektrum Luar Biasa Menggetarkan Galeri Nasional.",
    `<p>Pameran akbar bertajuk Mata Hati 2026 resmi dibuka di Galeri Nasional Indonesia, mempersembahkan 50 mahakarya pilihan dari seniman cilik berkebutuhan khusus binaan Airish.</p><p>Pameran ini mengusung konsep kuratorial multisensori terdepan dengan fitur Augmented Reality.</p>`,
    "6 mnt baca",
  ),
  articleEntry(
    "pameran-keliling-nusantara",
    "pameran-keliling-nusantara",
    "Gema Nusa: Perjalanan Pameran Keliling Airish Merajut Toleransi di Tiga Kota",
    "Hallashon N.",
    "02 Sep 2026",
    "Pameran Seni Airish",
    "Membawa karya anak-anak istimewa dari Bandung, Solo, hingga Surabaya untuk membuktikan seni sebagai bahasa universal.",
    "Gema Nusa: Perjalanan Pameran Keliling Airish Merajut Toleransi di Tiga Kota.",
    `<p>Program roadshow pameran seni keliling bertajuk Gema Nusa sukses menyapa ribuan penikmat seni di tiga kota besar: Bandung, Surakarta, dan Surabaya.</p><p>Di setiap kota persinggahan, Airish mengadakan sesi melukis bersama antara seniman cilik disabilitas dengan anak-anak sekolah umum.</p>`,
  ),
  articleEntry(
    "kisah-kenzo-spektrum-warna",
    "kisah-kenzo-spektrum-warna",
    "Kala Nada Berubah Warna: Kisah Kenzo Mengubah Spektrum Autisme Menjadi Mahakarya Dunia",
    "Najjwa A.",
    "30 Agu 2026",
    "Kisah Inspiratif Artist",
    "Kenzo menemukan suaranya lewat sapuan akrilik tebal yang kini menghiasi lobi korporat multinasional.",
    "Kala Nada Berubah Warna: Kisah Kenzo Mengubah Spektrum Autisme Menjadi Mahakarya Dunia.",
    `<p>Bagi Kenzo Rafasya, dunia luar kerap kali terasa begitu berisik dan membingungkan. Terlahir dalam spektrum autisme, ia mengalami kesulitan besar dalam mengutarakan isi pikirannya secara verbal.</p><p>Namun segalanya berubah ketika sang ibu memperkenalkannya pada kanvas dan cat akrilik.</p>`,
    "5 mnt baca",
  ),
  articleEntry(
    "kisah-aisyah-rabaan-cahaya",
    "kisah-aisyah-rabaan-cahaya",
    "Melihat dengan Hati: Aisyah dan Lukisan Tekstur Taktil yang Menyentuh Jiwa",
    "Penulis",
    "27 Agu 2026",
    "Kisah Inspiratif Artist",
    "Aisyah memanfaatkan serbuk marmer dan benang sutra untuk menciptakan relief lanskap taktil.",
    "Melihat dengan Hati: Aisyah dan Lukisan Tekstur Taktil yang Menyentuh Jiwa.",
    `<p>Aisyah Putri mungkin hanya dapat menangkap bayangan kabur dari cahaya matahari karena kondisi low vision bawaan. Namun jemari kecil Aisyah memiliki kepekaan sensorik yang luar biasa.</p><p>Dengan memadukan media campuran berupa pasta serbuk marmer, lem alami, dan benang rajut, Aisyah membangun lanskap relief 3 dimensi di atas kanvas.</p>`,
  ),
  articleEntry(
    "donasi-studio-sensorik",
    "donasi-studio-sensorik",
    "Dari Donasi Jadi Aksi Nyata: Peresmian 3 Studio Seni Adaptif & Ruang Sensori Inklusif",
    "Hallashon N.",
    "24 Agu 2026",
    "Transparansi Fasilitas Donasi",
    "Alokasi dana donasi sewa karya kuartal ini diwujudkan menjadi peralatan kuas ergonomis dan ruang stimulasi sensori terpadu.",
    "Dari Donasi Jadi Aksi Nyata: Peresmian Tiga Studio Seni Adaptif dan Ruang Sensori Inklusif.",
    `<p>Komitmen Airish terhadap transparansi pemanfaatan dana donasi kembali dibuktikan. Minggu ini, tiga fasilitas studio seni adaptif terpadu resmi dibuka di Yogyakarta, Solo, dan Bandung.</p><p>Setiap studio dirancang khusus oleh terapis okupasi dan arsitek inklusif.</p>`,
    "5 mnt baca",
  ),
  articleEntry(
    "donasi-beasiswa-terapi",
    "donasi-beasiswa-terapi",
    "1.200 Jam Terapi Wicara & Motorik Terwujud: Bukti Transparansi Dana Donasi Airish",
    "Najjwa A.",
    "20 Agu 2026",
    "Transparansi Fasilitas Donasi",
    "Penyaluran dana pembinaan memungkinkan 45 anak mendapatkan sesi pendampingan terapi okupasi profesional.",
    "1.200 Jam Terapi Wicara dan Motorik Terwujud: Bukti Transparansi Dana Donasi Airish.",
    `<p>Biaya terapi tumbuh kembang anak berkebutuhan khusus sering kali menjadi beban finansial yang berat bagi keluarga prasejahtera.</p><p>Pada semester pertama 2026, sebanyak 1.200 jam sesi terapi okupasi, sensori integrasi, dan terapi wicara telah tersalurkan kepada 45 anak penerima manfaat.</p>`,
  ),
];

export const mockRentals: RentalRecordSource[] = [
  {
    id: "rent-001",
    artworkId: "artwork-spektrum-jiwa",
    artworkTitleKey: "profile.mock.rental.rent001.artworkTitle",
    artworkImage: img("spektrum-jiwa", 240, 240),
    artistName: "Nayla Putri",
    artistAvatar: img("nayla", 80, 80),
    status: "active",
    startDateKey: "profile.mock.rental.rent001.startDate",
    endDateKey: "profile.mock.rental.rent001.endDate",
    totalPrice: 2100000,
    rentalCode: "#RENT-HSJ-8921",
    durationPackageKey: "profile.mock.rental.rent001.durationPackage",
    remainingDaysKey: "profile.mock.rental.rent001.remainingDays",
    paymentMethodKey: "profile.mock.rental.rent001.paymentMethod",
    paymentStatusKey: "profile.mock.rental.rent001.paymentStatus",
    shippingStatusKey: "profile.mock.rental.rent001.shippingStatus",
    shippingAddressKey: "profile.mock.rental.rent001.shippingAddress",
    shippingCourierKey: "profile.mock.rental.rent001.shippingCourier",
    esgImpactKey: "profile.mock.rental.rent001.esgImpact",
  },
  {
    id: "rent-002",
    artworkId: "artwork-mentari-melodi",
    artworkTitleKey: "profile.mock.rental.rent002.artworkTitle",
    artworkImage: img("mentari-melodi", 240, 240),
    artistName: "Kenzo Rafasya",
    artistAvatar: img("kenzo", 80, 80),
    status: "active",
    startDateKey: "profile.mock.rental.rent002.startDate",
    endDateKey: "profile.mock.rental.rent002.endDate",
    totalPrice: 1800000,
    rentalCode: "#RENT-MKM-4419",
    durationPackageKey: "profile.mock.rental.rent002.durationPackage",
    remainingDaysKey: "profile.mock.rental.rent002.remainingDays",
    paymentMethodKey: "profile.mock.rental.rent002.paymentMethod",
    paymentStatusKey: "profile.mock.rental.rent002.paymentStatus",
    shippingStatusKey: "profile.mock.rental.rent002.shippingStatus",
    shippingAddressKey: "profile.mock.rental.rent002.shippingAddress",
    shippingCourierKey: "profile.mock.rental.rent002.shippingCourier",
    esgImpactKey: "profile.mock.rental.rent002.esgImpact",
  },
  {
    id: "rent-003",
    artworkId: "artwork-taman-pelangi",
    artworkTitleKey: "profile.mock.rental.rent003.artworkTitle",
    artworkImage: img("taman-pelangi", 240, 240),
    artistName: "Rania Saraswati",
    artistAvatar: img("rania", 80, 80),
    status: "completed",
    startDateKey: "profile.mock.rental.rent003.startDate",
    endDateKey: "profile.mock.rental.rent003.endDate",
    totalPrice: 1800000,
    rentalCode: "AIR-2026-002",
    durationPackageKey: "profile.mock.rental.rent003.durationPackage",
    remainingDaysKey: "profile.mock.rental.rent003.remainingDays",
    paymentMethodKey: "profile.mock.rental.rent003.paymentMethod",
    paymentStatusKey: "profile.mock.rental.rent003.paymentStatus",
    shippingStatusKey: "profile.mock.rental.rent003.shippingStatus",
    shippingAddressKey: "profile.mock.rental.rent003.shippingAddress",
    shippingCourierKey: "profile.mock.rental.rent003.shippingCourier",
    esgImpactKey: "profile.mock.rental.rent003.esgImpact",
  },
];

export const defaultUserProfile: UserProfile = {
  name: "Lembayung Nada",
  email: "lembayung.nada@gmail.com",
  phone: "+62 8123 456 789",
  location: "",
  bio: "",
  bioKey: "profile.mock.user.bio",
  locationKey: "profile.mock.user.location",
  avatar: "/assets/images/user-1.jpg",
  gender: "female",
  birthDate: "12-11-2000",
};

export const favoriteArtworkIds = [
  "artwork-spektrum-jiwa",
  "artwork-taman-pelangi",
  "artwork-kompilasi-ceria",
];

export const artworkFilterChips = [
  { id: "all", label: "Semua" },
  { id: "available", label: "Tersedia" },
  { id: "lukisan", label: "Lukisan" },
  { id: "corporate", label: "Favorit Korporat" },
];

export function getArtworkBySlug(slug: string) {
  return artworks.find((a) => a.slug === slug);
}

export function getArtworkById(id: string) {
  return artworks.find((a) => a.id === id);
}

export function getArtistById(id: string) {
  return artists.find((a) => a.id === id);
}

export function getArticleBySlug(slug: string) {
  return articles.find((a) => a.slug === slug);
}

export function getArticleById(id: string) {
  return articles.find((a) => a.id === id);
}

export function formatIdr(n: number) {
  return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(n);
}
