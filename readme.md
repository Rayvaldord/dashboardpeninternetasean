# Dashboard Penetrasi Internet ASEAN (2000–2024)

Aplikasi dashboard visualisasi data berbasis web untuk memantau perkembangan persentase penduduk pengguna internet di 9 negara ASEAN selama periode **2000–2024**. Dibangun menggunakan **HTML, CSS, JavaScript**, dan **Chart.js**, serta di-deploy secara publik melalui **GitHub** dan **Vercel**.

## Link Deployment
- **Live Demo (Vercel):** `https://penetrasiinternetasean20-24.vercel.app`
- **Repository GitHub:** `https://github.com/Rayvaldord/dashboardpeninternetasean`

## Tujuan Dashboard
Menyajikan gambaran perbandingan, komposisi tingkat adopsi, serta tren pertumbuhan penetrasi internet antarnegara ASEAN secara ringkas, interaktif, dan responsif baik di perangkat desktop maupun smartphone.

## Sumber & Deskripsi Dataset
- **Sumber:** [Our World in Data — Share of the population using the Internet](https://ourworldindata.org/grapher/share-of-individuals-using-the-internet) (indikator World Bank `IT.NET.USER.ZS`, bersumber dari *World Telecommunication/ICT Indicators Database — International Telecommunication Union (ITU)*).
- **File Dataset:** `data/asean9_internet_2000_2024.csv` (225 baris × 4 kolom, tanpa *missing values*).
- **Kolom Data:** `Entity` (nama negara), `Code` (kode ISO-3), `Year` (2000–2024), dan `Share of the population using the Internet` (persentase penduduk yang mengakses internet terhadap total populasi negara tersebut pada tahun pengamatan).
- **Cakupan 9 Negara ASEAN:** Brunei Darussalam (`BRN`), Filipina (`PHL`), Indonesia (`IDN`), Kamboja (`KHM`), Laos (`LAO`), Malaysia (`MYS`), Singapura (`SGP`), Thailand (`THA`), dan Vietnam (`VNM`). Myanmar (data berakhir pada 2020) dan Timor-Leste (berakhir pada 2021) dikecualikan agar perbandingan rentang 2000–2024 seragam tanpa kekosongan data.

## Penjelasan Visualisasi
1. **Bar Chart: Perbandingan Penetrasi Internet per Negara**
   Membandingkan persentase pengguna internet antar 9 negara ASEAN pada tahun terpilih (diurutkan dari tertinggi ke terendah).
2. **Pie Chart: Komposisi Kategori Tingkat Adopsi**
   Menampilkan proporsi jumlah negara berdasarkan tiga kelompok tingkat penetrasi:
   - **Sangat Tinggi (≥ 90%):**.
   - **Menengah-Tinggi (70%–89,9%)**.
   - **Berkembang (< 70%)**.
   Kategori ini otomatis menyesuaikan saat pengguna memilih tahun lain (2000–2024).
3. **Line Chart: Tren Pertumbuhan Penetrasi Internet (2000–2024)**
   Memperlihatkan lonjakan adopsi internet selama 25 tahun. Pengguna dapat memfilter negara tertentu atau membandingkan langsung 9 negara ASEAN.

## Fitur Tambahan
- Filter tahun interaktif (2000–2024) yang menyinkronkan KPI Cards, Bar Chart, Pie Chart, dan tabel ringkasan secara otomatis.
- Filter negara & preset perbandingan cepat pada Line Chart.
- Mode tampilan **Terang (Light)** dan **Gelap (Dark)** yang juga menyesuaikan tema warna grafik Chart.js.
- Tata letak responsif (*desktop*, *tablet*, dan *smartphone*).
