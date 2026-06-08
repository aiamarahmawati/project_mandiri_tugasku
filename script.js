// 1. AMBIL ELEMEN HTML
// // Kita "ambil" elemen-elemen penting dari HTML biar bisa dipakai di JS
 
const inputJudul      = document.getElementById("judulTugas");
const inputDeskripsi  = document.getElementById("deskripsiTugas");
const inputTanggal    = document.getElementById("tanggalTugas");
const tombolTambah    = document.getElementById("tombolTambah");
const daftarTugas     = document.getElementById("daftarTugas");
const pesanError      = document.getElementById("pesanError");
 
// Tombol filter (Semua / Aktif / Selesai)
const tombolFilter    = document.querySelectorAll(".btn-filter");
 
 
// 2. LOCAL STORAGE
// Local Storage = "lemari penyimpanan" di browser.
// Data disimpan sebagai teks (string), makanya kita pakai JSON.
 
// Fungsi untuk MEMBACA data dari Local Storage
function ambilDariStorage() {
  const data = localStorage.getItem("tugasku"); // ambil data dengan kunci "tugasku"
  return data ? JSON.parse(data) : [];          // kalau ada, ubah dari string ke array; kalau kosong, return array kosong
}
 
// Fungsi untuk MENYIMPAN data ke Local Storage
function simpanKeStorage(daftar) {
  localStorage.setItem("tugasku", JSON.stringify(daftar)); // ubah array ke string, lalu simpan
}
 
 
// 3. VARIABEL GLOBAL
// Ini adalah "memori sementara" selama aplikasi berjalan
 
let daftar = ambilDariStorage(); // muat data yang sudah tersimpan
let filterAktif = "semua";       // filter yang sedang aktif
 
 
// 4. FUNGSI BANTU: CEK DEADLINE
// Fungsi ini menghitung status deadline sebuah tugas
// Mengembalikan: "terlambat", "mepet", atau "aman"
 
function cekDeadline(tanggal) {
  if (!tanggal) return "aman"; // kalau tidak ada tanggal, anggap aman
 
  const sekarang  = new Date();
  const deadline  = new Date(tanggal);
  const selisih   = deadline - sekarang;               // selisih dalam milidetik
  const hariSisa  = selisih / (1000 * 60 * 60 * 24);  // ubah ke hari
 
  if (hariSisa < 0)  return "terlambat"; // deadline sudah lewat
  if (hariSisa <= 2) return "mepet";     // kurang dari 2 hari
  return "aman";
}
 
 
// 5. FUNGSI: RENDER DAFTAR TUGAS
// Fungsi ini bertugas "menggambar ulang" seluruh daftar tugas ke layar
// Dipanggil setiap kali ada perubahan data
 
function renderDaftar() {
  daftarTugas.innerHTML = ""; // kosongkan dulu tampilan yang lama
 
  // Filter data sesuai tombol yang aktif
  const filtered = daftar.filter(tugas => {
    if (filterAktif === "aktif")   return !tugas.selesai; // tampilkan yang belum selesai
    if (filterAktif === "selesai") return tugas.selesai;  // tampilkan yang sudah selesai
    return true;                                           // "semua" = tampilkan semuanya
  });
 
  // Kalau hasil filter kosong, tampilkan pesan
  if (filtered.length === 0) {
    daftarTugas.innerHTML = `
      <div class="kosong">
        <span>📭</span>
        Tidak ada tugas di sini.
      </div>
    `;
    return;
  }
 
  // Loop: buat elemen HTML untuk setiap tugas
  filtered.forEach(tugas => {
    const status    = cekDeadline(tugas.tanggal);
    const li        = document.createElement("li");
    li.className    = `tugas-item ${tugas.selesai ? "selesai" : ""} ${!tugas.selesai ? status : ""}`;
    li.dataset.id   = tugas.id; // simpan id di elemen HTML biar mudah ditemukan nanti
 
    // Format tanggal biar lebih mudah dibaca
    const labelTanggal = tugas.tanggal
      ? new Date(tugas.tanggal).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })
      : "Tanpa tenggat";
 
    // Label badge berdasarkan status
    const labelStatus = {
      terlambat : "⚠️ Terlambat!",
      mepet     : "⏳ Mepet!",
      aman      : `📅 ${labelTanggal}`
    };
 
    // Isi HTML dari satu item tugas
    li.innerHTML = `
      <div class="tugas-header">
        <span class="judul-tugas">${tugas.judul}</span>
        <span class="badge-deadline ${status}">${labelStatus[status]}</span>
      </div>
      <p class="deskripsi-tugas">${tugas.deskripsi || "Tidak ada deskripsi."}</p>
      <div class="tugas-aksi">
        <button class="btn-selesai" onclick="toggleSelesai('${tugas.id}')">
          ${tugas.selesai ? "↩ Batalkan" : "✔ Selesai"}
        </button>
        <button class="btn-hapus" onclick="hapusTugas('${tugas.id}')">
          🗑 Hapus
        </button>
      </div>
    `;
 
    daftarTugas.appendChild(li);
  });
}
 
 
// 6. FUNGSI: TAMBAH TUGAS
 
function tambahTugas() {
  const judul     = inputJudul.value.trim();     // .trim() = hapus spasi di awal/akhir
  const deskripsi = inputDeskripsi.value.trim();
  const tanggal   = inputTanggal.value;
 
  // VALIDASI: judul wajib diisi
  if (!judul) {
    pesanError.style.display = "block"; // tampilkan pesan error
    inputJudul.focus();                 // fokus ke input judul
    return;                             // hentikan fungsi, jangan lanjut
  }
 
  pesanError.style.display = "none"; // sembunyikan pesan error kalau valid
 
  // Buat objek tugas baru
  const tugas = {
    id       : Date.now().toString(), // id unik berdasarkan waktu sekarang (dalam milidetik)
    judul    : judul,
    deskripsi: deskripsi,
    tanggal  : tanggal,
    selesai  : false                  // tugas baru = belum selesai
  };
 
  daftar.push(tugas);      // tambahkan ke array
  simpanKeStorage(daftar); // simpan ke Local Storage
  renderDaftar();          // gambar ulang tampilan
 
  // Reset input form jadi kosong lagi
  inputJudul.value     = "";
  inputDeskripsi.value = "";
  inputTanggal.value   = "";
  inputJudul.focus();
}
 
 
// 7. FUNGSI: TOGGLE SELESAI
// Fungsi ini dipanggil saat tombol "✔ Selesai" atau "↩ Batalkan" diklik
// Parameter: id = id tugas yang diklik
 
function toggleSelesai(id) {
  daftar = daftar.map(tugas => {
    if (tugas.id === id) {
      return { ...tugas, selesai: !tugas.selesai }; // balik nilai selesai: true jadi false, false jadi true
    }
    return tugas;
  });
 
  simpanKeStorage(daftar);
  renderDaftar();
}
 
 
// 8. FUNGSI: HAPUS TUGAS
// Parameter: id = id tugas yang mau dihapus
 
function hapusTugas(id) {
  const konfirmasi = confirm("Yakin mau hapus tugas ini?");
  if (!konfirmasi) return; // kalau batal, hentikan
 
  daftar = daftar.filter(tugas => tugas.id !== id); // buang tugas dengan id tersebut
  simpanKeStorage(daftar);
  renderDaftar();
}
 
 
// 9. EVENT LISTENER
// "Pendengar" yang menunggu aksi dari pengguna
 
// Klik tombol Tambah
tombolTambah.addEventListener("click", tambahTugas);
 
// Tekan Enter di input judul = sama dengan klik Tambah
inputJudul.addEventListener("keydown", function (e) {
  if (e.key === "Enter") tambahTugas();
});
 
// Klik tombol filter
tombolFilter.forEach(tombol => {
  tombol.addEventListener("click", function () {
    // Hapus class "aktif" dari semua tombol filter
    tombolFilter.forEach(t => t.classList.remove("aktif"));
    // Tambahkan class "aktif" ke tombol yang diklik
    this.classList.add("aktif");
    // Simpan filter yang aktif
    filterAktif = this.dataset.filter;
    // Render ulang
    renderDaftar();
  });
});
 
 
// 10. INISIALISASI
// Dijalankan pertama kali saat halaman dibuka
 
renderDaftar(); // tampilkan data yang sudah tersimpan
 