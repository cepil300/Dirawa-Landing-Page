import { ArrowUpRight } from 'lucide-react';
import { HERO_IMAGE, ROASTERY_IMAGE, SHOP_INFO } from '../data/menu';
import { withBase } from '../lib/assetUrl';
import { resolveImageSrc } from '../lib/siteData';
import type { MenuCategory, SiteContent } from '../types/shop';
import { LokaleButton } from './LokaleButton';
import { ResilientImage } from './ResilientImage';

interface CeritaPageProps {
  siteContent: SiteContent;
  menuCount: number;
  onOpenMenu: (category?: 'Semua' | MenuCategory) => void;
  onVisitLocation: () => void;
}

const COLLAGE_DRINK = withBase('/src/assets/images/dirawa_cup_kopi_susu_v2_1798532306263.jpg');
const COLLAGE_TOAST = withBase('/src/assets/images/food_ref_egg_toast_1798535556953.jpg');

const MISSIONS = [
  {
    number: '01',
    title: 'Seduhan konsisten',
    text: 'Menyajikan kopi fresh brew, minuman non-kopi, dan camilan hangat yang ramah di lidah setiap hari.',
  },
  {
    number: '02',
    title: 'Suasana tepi danau',
    text: 'Menghadirkan ruang terbuka berlatar sunset di Cipondoh yang nyaman untuk bekerja santai maupun berkumpul.',
  },
  {
    number: '03',
    title: 'Teman hingga larut',
    text: 'Tetap terbuka mulai sore hingga pukul 00.00 WIB (khusus Sabtu hingga 01.00 WIB) dengan suasana akrab di setiap kunjungan.',
  },
];

export function CeritaPage({
  siteContent,
  menuCount,
  onOpenMenu,
  onVisitLocation,
}: CeritaPageProps) {
  return (
    <div className="bg-white">
      <div className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-[35px] pt-6">
        {/* 1. Full-bleed rounded hero banner with glass card + quick info card */}
        <section className="relative isolate overflow-hidden rounded-[16px] min-h-[480px] sm:min-h-[540px] lg:min-h-[600px] flex flex-col justify-between gap-8 p-6 sm:p-9 lg:p-11 bg-[#194D2E]">
          <div className="absolute inset-0 -z-10 overflow-hidden">
            <ResilientImage
              src={resolveImageSrc(siteContent.heroImageUrl, HERO_IMAGE)}
              alt={`Suasana ${siteContent.shopFullName} di tepi danau`}
              fallbackLabel={siteContent.shopFullName}
              className="w-full h-full object-cover object-center"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-b from-[#0E311C]/72 via-[#194D2E]/25 to-[#0E311C]/50"
            />
          </div>

          <div className="max-w-3xl">
            <p className="text-[15px] font-semibold text-white/95">
              Cerita Kami
            </p>
            <h1
              className="mt-3 font-bold text-white leading-[1.04] tracking-[-0.045em]"
              style={{ fontSize: 'clamp(2.2rem, 5vw, 4.25rem)' }}
            >
              Duduk sebentar, bernapas pelan, pulang lebih ringan.
            </h1>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="max-w-[390px] p-5 sm:p-6 rounded-[12px] bg-white/88 backdrop-blur-md border border-white/80">
              <p className="text-[15px] sm:text-[16px] leading-[1.55] text-[#0F1A14] mb-4">
                Lahir di sudut kecil gang Cipondoh — ruang ngopi outdoor yang
                tidak terasa terburu-buru di bawah langit terbuka.
              </p>
              <LokaleButton
                label="Lihat lokasi"
                variant="solid"
                onClick={onVisitLocation}
              />
            </div>

            <button
              type="button"
              onClick={onVisitLocation}
              className="w-full sm:w-[290px] p-4 sm:p-5 rounded-[12px] bg-white text-left flex items-center justify-between gap-4 cursor-pointer group hover:bg-[#EAF2ED] transition-colors"
            >
              <div>
                <span className="block text-[12px] font-semibold text-[#526058]">
                  {siteContent.hoursRegularDays}
                </span>
                <strong className="block mt-0.5 text-[16px] font-bold text-[#194D2E] tabular-nums">
                  {siteContent.hoursRegularTime}
                </strong>
                <span className="block text-[12px] text-[#526058] tabular-nums">
                  {siteContent.hoursSaturdayDays} {siteContent.hoursSaturdayTime}
                </span>
              </div>
              <span
                aria-hidden="true"
                className="w-10 h-10 rounded-full bg-[#EAF2ED] group-hover:bg-[#194D2E] text-[#194D2E] group-hover:text-white flex items-center justify-center shrink-0 transition-all duration-200 group-hover:rotate-45"
              >
                <ArrowUpRight className="w-5 h-5" />
              </span>
            </button>
          </div>
        </section>

        {/* 2. Opening story prose + 3-photo collage + stats */}
        <section className="pt-20 md:pt-28 grid grid-cols-1 lg:grid-cols-[0.95fr_1.05fr] gap-10 lg:gap-16 items-center">
          <div>
            <h2
              className="font-bold text-[#194D2E] leading-[1.08] tracking-[-0.04em]"
              style={{ fontSize: 'clamp(1.85rem, 3.4vw, 2.85rem)' }}
            >
              Dari sudut kecil gang, bukan dari ambisi besar.
            </h2>
            <p className="mt-5 text-[17px] leading-[1.7] text-[#526058] max-w-[540px]">
              Di balik riuhnya Tangerang, ada sebuah kedai yang lahir di sudut
              kecil gang, bukan dari ambisi besar, melainkan dari satu
              pertanyaan sederhana: di mana kita bisa duduk sebentar, bernapas
              pelan, dan pulang dengan hati yang lebih ringan?
            </p>
            <p className="mt-4 text-[17px] font-semibold leading-[1.6] text-[#194D2E]">
              Dari situlah perjalanan Dirawa Coffee dimulai.
            </p>

            <dl className="mt-9 flex flex-wrap gap-y-5">
              <div className="flex flex-col-reverse gap-1.5 pr-6 sm:pr-8">
                <dt className="text-[13px] sm:text-[14px] text-[#526058]">
                  Pilihan menu
                </dt>
                <dd
                  className="font-bold text-[#194D2E] leading-none tracking-[-0.03em] tabular-nums"
                  style={{ fontSize: 'clamp(1.75rem, 3vw, 2.5rem)' }}
                >
                  {menuCount}
                </dd>
              </div>
              <div className="flex flex-col-reverse gap-1.5 px-6 sm:px-8 border-l border-[#0F1A14]/12">
                <dt className="text-[13px] sm:text-[14px] text-[#526058]">
                  Kategori sajian
                </dt>
                <dd
                  className="font-bold text-[#194D2E] leading-none tracking-[-0.03em] tabular-nums"
                  style={{ fontSize: 'clamp(1.75rem, 3vw, 2.5rem)' }}
                >
                  5
                </dd>
              </div>
              <div className="flex flex-col-reverse gap-1.5 pl-6 sm:pl-8 border-l border-[#0F1A14]/12">
                <dt className="text-[13px] sm:text-[14px] text-[#526058]">
                  Buka setiap hari
                </dt>
                <dd
                  className="font-bold text-[#194D2E] leading-none tracking-[-0.03em] tabular-nums"
                  style={{ fontSize: 'clamp(1.75rem, 3vw, 2.5rem)' }}
                >
                  16.00
                </dd>
              </div>
            </dl>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="aspect-square rounded-[12px] overflow-hidden bg-[#EAF2ED] group">
              <ResilientImage
                src={COLLAGE_DRINK}
                alt="Es Kopi Susu DIRAWA segar dengan gula aren"
                fallbackLabel="Es Kopi Susu DIRAWA"
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
            </div>
            <div className="aspect-square rounded-[12px] overflow-hidden bg-[#EAF2ED] group">
              <ResilientImage
                src={COLLAGE_TOAST}
                alt="Toast hangat isi telur dan keju leleh"
                fallbackLabel="Toast Telur & Keju"
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
            </div>
            <div className="col-span-2 aspect-[2.1/1] rounded-[12px] overflow-hidden bg-[#EAF2ED] group">
              <ResilientImage
                src={ROASTERY_IMAGE}
                alt="Biji kopi pilihan untuk seduhan fresh brew di Dirawa Coffee Cipondoh"
                fallbackLabel="Biji Kopi DIRAWA"
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
            </div>
          </div>
        </section>

        {/* 3. Composed 4-chapter story layout */}
        <section className="pt-20 md:pt-28">
          <h2
            className="font-bold text-[#194D2E] leading-[1.06] tracking-[-0.04em] mb-8 md:mb-10"
            style={{ fontSize: 'clamp(1.9rem, 3.6vw, 3rem)' }}
          >
            Perjalanan di balik DIRAWA
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Chapter 1 */}
            <article className="flex flex-col justify-between p-7 sm:p-10 rounded-[16px] bg-[#EAF2ED]">
              <div>
                <span className="text-[13px] font-bold tracking-[0.08em] text-[#194D2E] tabular-nums">
                  01
                </span>
                <h3 className="mt-4 text-2xl sm:text-[28px] font-bold tracking-[-0.03em] leading-[1.2] text-[#194D2E]">
                  Awal dari Sebuah Ruang
                </h3>
                <p className="mt-4 text-[16px] leading-[1.7] text-[#35433B]">
                  Dirawa berawal dari mimpi sederhana dua sahabat,{' '}
                  <strong className="font-semibold text-[#0F1A14]">
                    adievmo
                  </strong>{' '}
                  dan{' '}
                  <strong className="font-semibold text-[#0F1A14]">
                    payzze_
                  </strong>
                  , yang ingin menghadirkan tempat ngopi outdoor yang tidak
                  terasa terburu-buru. Di bawah langit terbuka Cipondoh, mereka
                  menghadirkan ruang agar siapa pun yang mampir merasa seperti
                  sedang singgah di halaman rumah sendiri.
                </p>
              </div>
              <p className="mt-6 pt-4 border-t border-[#0F1A14]/10 text-[13px] font-medium text-[#526058]">
                Cipondoh · Langit terbuka
              </p>
            </article>

            {/* Chapter 2 — showcases exact lotus color #11381E */}
            <article className="flex flex-col justify-between p-7 sm:p-10 rounded-[16px] bg-[#11381E] text-white">
              <div>
                <span className="text-[13px] font-bold tracking-[0.08em] text-[#CBE2D3] tabular-nums">
                  02
                </span>
                <h3 className="mt-4 text-2xl sm:text-[28px] font-bold tracking-[-0.03em] leading-[1.2] text-white">
                  Filosofi di Balik Kelopak Teratai
                </h3>
                <p className="mt-4 text-[16px] leading-[1.7] text-white/90">
                  Logo teratai hijau tua yang menempel di setiap gelas Dirawa
                  bukan sekadar gambar. Teratai tumbuh tenang di atas air,
                  mengingatkan siapa pun yang menggenggamnya untuk tetap damai
                  meski hari di luar sedang riuh.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-white/15 flex items-center justify-between gap-4 text-[13px] text-[#DCEEE2]">
                <span>Warna kelopak teratai</span>
                <span className="inline-flex items-center gap-2 font-mono font-medium">
                  <span
                    aria-hidden="true"
                    className="w-3.5 h-3.5 rounded-full bg-[#11381E] ring-1 ring-white/60"
                  />
                  #11381E
                </span>
              </div>
            </article>

            {/* Chapter 3 */}
            <article className="flex flex-col justify-between p-7 sm:p-10 rounded-[16px] bg-white border border-[#0F1A14]/12">
              <div>
                <span className="text-[13px] font-bold tracking-[0.08em] text-[#194D2E] tabular-nums">
                  03
                </span>
                <h3 className="mt-4 text-2xl sm:text-[28px] font-bold tracking-[-0.03em] leading-[1.2] text-[#194D2E]">
                  Merawat Kenyamanan Bersama
                </h3>
                <p className="mt-4 text-[16px] leading-[1.7] text-[#526058]">
                  Perjalanan membangun ruang bukan hanya soal menyeduh kopi, tapi
                  juga merawat suasana. Mulai dari alunan musik yang diputar
                  untuk menemani malam hingga aturan kecil yang dibuat dengan
                  sopan demi menjaga meja tetap bersih dan bebas bau yang
                  mengganggu, setiap detail dikerjakan dengan niat yang sama:
                  membuat pelanggan betah berlama-lama tanpa terganggu.
                </p>
              </div>
              <p className="mt-6 pt-4 border-t border-[#0F1A14]/10 text-[13px] font-medium text-[#526058]">
                Musik malam · Meja bersih &amp; nyaman
              </p>
            </article>

            {/* Chapter 4 */}
            <article className="flex flex-col justify-between p-7 sm:p-10 rounded-[16px] bg-[#EAF2ED]">
              <div>
                <span className="text-[13px] font-bold tracking-[0.08em] text-[#194D2E] tabular-nums">
                  04
                </span>
                <h3 className="mt-4 text-2xl sm:text-[28px] font-bold tracking-[-0.03em] leading-[1.2] text-[#194D2E]">
                  Dari Malam ke Malam
                </h3>
                <p className="mt-4 text-[16px] leading-[1.7] text-[#35433B]">
                  Saat matahari mulai turun, Dirawa Coffee Cipondoh baru
                  benar-benar hidup. Dari obrolan santai sepulang kerja, tawa
                  bersama teman, hingga momen hening seseorang yang hanya ingin
                  menikmati segelas kopi sendirian — semuanya menjadi bagian
                  dari cerita Dirawa hari ini.
                </p>
              </div>
              <dl className="mt-6 pt-4 border-t border-[#0F1A14]/10 space-y-1.5 text-[14px]">
                <div className="flex items-baseline justify-between gap-4">
                  <dt className="text-[#526058]">{siteContent.hoursRegularDays}</dt>
                  <dd className="font-semibold text-[#194D2E] tabular-nums">
                    {siteContent.hoursRegularTime}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-4">
                  <dt className="text-[#526058]">{siteContent.hoursSaturdayDays}</dt>
                  <dd className="font-semibold text-[#194D2E] tabular-nums">
                    {siteContent.hoursSaturdayTime}
                  </dd>
                </div>
              </dl>
            </article>
          </div>

          {/* Closing reflection */}
          <div className="mt-14 md:mt-20 max-w-3xl mx-auto text-center px-2">
            <p
              className="font-semibold text-[#194D2E] leading-[1.4] tracking-[-0.025em]"
              style={{ fontSize: 'clamp(1.25rem, 2.5vw, 1.85rem)' }}
            >
              “Karena bagi Dirawa, perjalanan terbaik bukan soal seberapa jauh
              kita berlari, melainkan memiliki ruang untuk berhenti sejenak dan
              menikmati prosesnya.”
            </p>
          </div>
        </section>

        {/* 4. Deep green Visi & Misi panel matching lokale.coffee .lk-vm__panel */}
        <section className="pt-20 md:pt-28">
          <div className="dirawa-gradient-card rounded-[16px] text-white px-6 py-10 sm:px-12 sm:py-14 lg:px-16 lg:py-[72px]">
            <p className="text-[14px] font-semibold text-[#CBE2D3]">Visi</p>
            <h2
              className="mt-3.5 font-bold leading-[1.18] tracking-[-0.03em] max-w-[22em]"
              style={{ fontSize: 'clamp(1.6rem, 3.4vw, 2.85rem)' }}
            >
              Menjadi ruang kopi tepi danau yang hangat{' '}
              <span className="text-white/65">
                untuk bekerja santai, bercerita, dan melepas lelah hingga dini
                hari.
              </span>
            </h2>

            <p className="mt-10 sm:mt-14 lg:mt-16 text-[14px] font-semibold text-[#CBE2D3]">
              Misi
            </p>
            <ul className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-3.5">
              {MISSIONS.map((m) => (
                <li
                  key={m.number}
                  className="p-6 rounded-[12px] bg-[#0E311C]/35 border border-white/18 transition-colors hover:bg-[#0E311C]/45"
                >
                  <span className="block text-[13px] font-bold tracking-[0.08em] text-[#DCEEE2]">
                    {m.number}
                  </span>
                  <h3 className="mt-5 text-[20px] font-bold leading-[1.3] text-white">
                    {m.title}
                  </h3>
                  <p className="mt-2 text-[15px] leading-[1.6] text-white/95">
                    {m.text}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* 5. FAQ Accordion matching lokale.coffee .lk-faq__grid */}
        <section className="pt-20 md:pt-28 grid grid-cols-1 lg:grid-cols-[0.8fr_1.2fr] gap-10 lg:gap-16 items-start">
          <div>
            <h2
              className="font-bold text-[#194D2E] leading-[1.06] tracking-[-0.04em]"
              style={{ fontSize: 'clamp(1.9rem, 3.6vw, 3rem)' }}
            >
              Yang sering ditanyakan
            </h2>
            <p className="mt-4 text-[16px] leading-[1.65] text-[#526058]">
              Belum ketemu jawabannya? Hubungi kami di{' '}
              <a
                href={siteContent.phoneHref}
                className="text-[#194D2E] font-semibold underline underline-offset-4 tabular-nums"
              >
                {siteContent.phone}
              </a>
              .
            </p>
          </div>

          <div className="border-t border-[#0F1A14]/12">
            <details className="group border-b border-[#0F1A14]/12">
              <summary className="list-none [&::-webkit-details-marker]:hidden cursor-pointer flex items-center justify-between gap-5 py-5 text-[17px] sm:text-[19px] font-bold leading-[1.4] text-[#194D2E]">
                <span>Di mana lokasi Dirawa Coffee Cipondoh?</span>
                <span
                  aria-hidden="true"
                  className="relative w-9 h-9 rounded-full bg-[#EAF2ED] group-open:bg-[#194D2E] shrink-0 transition-all duration-300 group-open:rotate-45"
                >
                  <span className="absolute left-1/2 top-1/2 w-3 h-[2px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#194D2E] group-open:bg-white transition-colors" />
                  <span className="absolute left-1/2 top-1/2 w-3 h-[2px] -translate-x-1/2 -translate-y-1/2 rotate-90 rounded-full bg-[#194D2E] group-open:bg-white transition-colors" />
                </span>
              </summary>
              <p className="pb-6 pr-12 text-[16px] leading-[1.65] text-[#526058]">
                Kedai kami beralamat di {siteContent.address}, {siteContent.city}{' '}
                (kode lokasi {siteContent.plusCode}). Lihat peta interaktif di
                bagian{' '}
                <button
                  type="button"
                  onClick={onVisitLocation}
                  className="text-[#194D2E] font-semibold underline underline-offset-4 cursor-pointer"
                >
                  Lokasi &amp; Jam Buka
                </button>
                .
              </p>
            </details>

            <details className="group border-b border-[#0F1A14]/12">
              <summary className="list-none [&::-webkit-details-marker]:hidden cursor-pointer flex items-center justify-between gap-5 py-5 text-[17px] sm:text-[19px] font-bold leading-[1.4] text-[#194D2E]">
                <span>Jam berapa Dirawa buka setiap hari?</span>
                <span
                  aria-hidden="true"
                  className="relative w-9 h-9 rounded-full bg-[#EAF2ED] group-open:bg-[#194D2E] shrink-0 transition-all duration-300 group-open:rotate-45"
                >
                  <span className="absolute left-1/2 top-1/2 w-3 h-[2px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#194D2E] group-open:bg-white transition-colors" />
                  <span className="absolute left-1/2 top-1/2 w-3 h-[2px] -translate-x-1/2 -translate-y-1/2 rotate-90 rounded-full bg-[#194D2E] group-open:bg-white transition-colors" />
                </span>
              </summary>
              <p className="pb-6 pr-12 text-[16px] leading-[1.65] text-[#526058] tabular-nums">
                {siteContent.hoursRegularDays} buka pukul {siteContent.hoursRegularTime}, dan{' '}
                {siteContent.hoursSaturdayDays} buka lebih larut pukul{' '}
                {siteContent.hoursSaturdayTime}.
              </p>
            </details>

            <details className="group border-b border-[#0F1A14]/12">
              <summary className="list-none [&::-webkit-details-marker]:hidden cursor-pointer flex items-center justify-between gap-5 py-5 text-[17px] sm:text-[19px] font-bold leading-[1.4] text-[#194D2E]">
                <span>Menu apa saja yang tersedia?</span>
                <span
                  aria-hidden="true"
                  className="relative w-9 h-9 rounded-full bg-[#EAF2ED] group-open:bg-[#194D2E] shrink-0 transition-all duration-300 group-open:rotate-45"
                >
                  <span className="absolute left-1/2 top-1/2 w-3 h-[2px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#194D2E] group-open:bg-white transition-colors" />
                  <span className="absolute left-1/2 top-1/2 w-3 h-[2px] -translate-x-1/2 -translate-y-1/2 rotate-90 rounded-full bg-[#194D2E] group-open:bg-white transition-colors" />
                </span>
              </summary>
              <p className="pb-6 pr-12 text-[16px] leading-[1.65] text-[#526058]">
                Tersedia {menuCount} sajian dalam kategori Coffee Series,
                Non Coffee Series, Fusion Series, Classic Series, Toast &amp;
                Burger, dan Snacks / Bites. Seluruh daftar dan harga dapat dilihat
                di{' '}
                <button
                  type="button"
                  onClick={() => onOpenMenu('Semua')}
                  className="text-[#194D2E] font-semibold underline underline-offset-4 cursor-pointer"
                >
                  halaman Daftar Menu
                </button>
                .
              </p>
            </details>

            <details className="group border-b border-[#0F1A14]/12">
              <summary className="list-none [&::-webkit-details-marker]:hidden cursor-pointer flex items-center justify-between gap-5 py-5 text-[17px] sm:text-[19px] font-bold leading-[1.4] text-[#194D2E]">
                <span>Apakah bisa memesan langsung lewat website ini?</span>
                <span
                  aria-hidden="true"
                  className="relative w-9 h-9 rounded-full bg-[#EAF2ED] group-open:bg-[#194D2E] shrink-0 transition-all duration-300 group-open:rotate-45"
                >
                  <span className="absolute left-1/2 top-1/2 w-3 h-[2px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#194D2E] group-open:bg-white transition-colors" />
                  <span className="absolute left-1/2 top-1/2 w-3 h-[2px] -translate-x-1/2 -translate-y-1/2 rotate-90 rounded-full bg-[#194D2E] group-open:bg-white transition-colors" />
                </span>
              </summary>
              <p className="pb-6 pr-12 text-[16px] leading-[1.65] text-[#526058]">
                Website ini menampilkan profil kedai dan katalog informasi menu.
                Untuk memesan minuman atau camilan, silakan kunjungi langsung{' '}
                {siteContent.shopFullName}.
              </p>
            </details>

            <details className="group border-b border-[#0F1A14]/12">
              <summary className="list-none [&::-webkit-details-marker]:hidden cursor-pointer flex items-center justify-between gap-5 py-5 text-[17px] sm:text-[19px] font-bold leading-[1.4] text-[#194D2E]">
                <span>Bagaimana cara menghubungi kedai?</span>
                <span
                  aria-hidden="true"
                  className="relative w-9 h-9 rounded-full bg-[#EAF2ED] group-open:bg-[#194D2E] shrink-0 transition-all duration-300 group-open:rotate-45"
                >
                  <span className="absolute left-1/2 top-1/2 w-3 h-[2px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#194D2E] group-open:bg-white transition-colors" />
                  <span className="absolute left-1/2 top-1/2 w-3 h-[2px] -translate-x-1/2 -translate-y-1/2 rotate-90 rounded-full bg-[#194D2E] group-open:bg-white transition-colors" />
                </span>
              </summary>
              <p className="pb-6 pr-12 text-[16px] leading-[1.65] text-[#526058]">
                Anda dapat menghubungi telepon{' '}
                <a
                  href={siteContent.phoneHref}
                  className="text-[#194D2E] font-semibold underline underline-offset-4 tabular-nums"
                >
                  {siteContent.phone}
                </a>{' '}
                atau mengunjungi tautan resmi{' '}
                <a
                  href={siteContent.websiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#194D2E] font-semibold underline underline-offset-4"
                >
                  {siteContent.website}
                </a>
                .
              </p>
            </details>
          </div>
        </section>

        {/* 6. Full-bleed closing CTA banner matching lokale.coffee .lk-cta */}
        <section className="relative isolate overflow-hidden rounded-[16px] mt-20 md:mt-28 min-h-[400px] sm:min-h-[460px] flex flex-col items-center justify-center text-center px-6 py-16 bg-[#194D2E]">
          <div className="absolute inset-0 -z-10 overflow-hidden">
            <ResilientImage
              src={ROASTERY_IMAGE}
              alt="Kopi segar Dirawa Coffee Cipondoh"
              fallbackLabel="Dirawa Coffee Cipondoh"
              className="w-full h-full object-cover"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0"
              style={{
                background:
                  'radial-gradient(ellipse 80% 75% at 50% 46%, rgba(14,49,28,0.68) 0%, rgba(25,77,46,0.58) 55%, rgba(14,49,28,0.42) 100%)',
              }}
            />
          </div>

          <h2
            className="font-bold text-white leading-[1.03] tracking-[-0.045em]"
            style={{ fontSize: 'clamp(2.2rem, 5vw, 4.25rem)' }}
          >
            Yuk, mampir ke DIRAWA
          </h2>
          <p className="mt-4 text-[17px] text-white/95 max-w-md leading-relaxed">
            {SHOP_INFO.shortAddress} · Buka setiap hari mulai pukul 16.00 WIB.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <LokaleButton
              label="Buka Google Maps"
              variant="white"
              href={siteContent.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
            />
          </div>
        </section>
      </div>
    </div>
  );
}
