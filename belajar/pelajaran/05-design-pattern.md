# Pelajaran 5 — Design pattern dimulai dari masalah perubahan kode

**Kasus kelas:** toko online dari empat pelajaran sebelumnya mulai memiliki aturan diskon, penyedia pengiriman, dan status pesanan. *Pattern* adalah nama untuk bentuk solusi yang sering berulang. Nama itu berguna setelah kita bisa menjelaskan masalahnya. Contoh memakai TypeScript sederhana; kamu boleh menerjemahkannya ke bahasa pilihanmu.

## Sebelum memilih pattern: siapa pemilik aturan?

Taruh aturan harga di domain/aplikasi, panggilan penyedia di batas integrasi, dan status pesanan di model pesanan atau layanan domain. UI boleh menampilkan hasil tetapi tidak menjadi sumber keputusan harga akhir. *Separation of concerns* berarti perubahan API kurir tidak memaksa perubahan rumus diskon. *Dependency injection* berarti fungsi menerima kemampuan yang dibutuhkan lewat parameter, sehingga pengujian dapat memberi implementasi pengganti. *Composition* menyusun kemampuan itu tanpa pohon pewarisan kelas yang panjang.

## 1. Strategy — aturan diskon benar-benar bervariasi

### Contoh A — Hanya satu aturan

Toko memberi diskon tetap 10% untuk semua pesanan. Fungsi kecil sudah cukup:

```ts
function totalAfterDiscount(subtotal: number): number {
  return Math.round(subtotal * 0.9);
}

totalAfterDiscount(100_000); // 90_000
```

Belum ada alasan membuat interface dan banyak kelas. Atur juga batas input: harga harus tidak negatif dan perhitungan uang sebaiknya memakai satuan terkecil (misalnya rupiah integer), bukan floating point yang tidak dikendalikan.

### Contoh B — Pesanan sama, kanal penjualan punya aturan berbeda

Sekarang pelanggan biasa mendapat 10%, sedangkan pelanggan grosir mendapat potongan tetap Rp15.000 dengan harga minimum nol. Pilihan aturan berasal dari kanal yang sudah divalidasi, bukan angka diskon bebas dari client.

```ts
type Discount = (subtotalRupiah: number) => number;

const regular: Discount = subtotal => Math.round(subtotal * 0.9);
const wholesale: Discount = subtotal => Math.max(0, subtotal - 15_000);

function checkout(subtotalRupiah: number, discount: Discount): number {
  if (!Number.isInteger(subtotalRupiah) || subtotalRupiah < 0) {
    throw new Error("Subtotal tidak valid");
  }
  return discount(subtotalRupiah);
}

checkout(100_000, regular);   // 90_000
checkout(100_000, wholesale); // 85_000
```

`checkout` menerima satu fungsi dengan kontrak yang sama dan tidak perlu tahu rumus masing-masing. Inilah bentuk sederhana **Strategy**: perilaku yang dapat dipilih disuntikkan sebagai dependency. Dalam bahasa OOP, fungsi bisa diganti interface dan kelas, tetapi belum tentu lebih jelas. Jika aturan dipilih di banyak tempat, pusatkan pemetaan `channel → strategy` agar kanal tidak menyebar sebagai `if` di seluruh codebase.

**Apa yang berubah?** Ada lebih dari satu algoritma diskon yang sah dan dapat berubah sendiri. Strategy membantu isolasi variasi. Biayanya adalah indirection: pembaca harus melihat implementasi strategi untuk mengetahui harga akhir. Bila hanya satu aturan dan tidak ada variasi, kembali ke fungsi sederhana.

**Uji alasan:** tambahkan promo “potongan 20% maksimal Rp20.000”. Dapatkah aturan baru diuji tanpa mengubah `checkout`? Jika ya, batas strategi membantu. Pastikan juga aturan promo dan grosir boleh digabung atau saling eksklusif; pattern tidak memutuskan kebijakan bisnis itu.

## 2. Adapter — API kurir luar tidak sama dengan bahasa domain

### Contoh A — Satu penyedia

Toko mengirim paket lewat Kurir A. SDK-nya menerima berat dalam **gram** dan mengembalikan ongkir dalam rupiah:

```ts
const fee = kurirA.quote({ destination: "JKT", weightGrams: 1500 });
```

Jika hanya satu pemanggil, panggilan langsung di modul integrasi bisa cukup. Tetapi jangan biarkan tipe SDK merembes ke logika checkout jika biaya pengiriman menjadi aturan domain.

### Contoh B — Pesanan sama, tambah Kurir B

Kurir B menerima berat dalam **kilogram**, memberi harga dalam **sen**, dan memakai nama field berbeda. Checkout tetap ingin memanggil `quote(destination, weightGrams)` serta menerima rupiah. Buat satu kontrak di sisi toko:

```ts
interface ShippingQuote {
  quote(destination: string, weightGrams: number): Promise<number>; // rupiah
}

class KurirBAdapter implements ShippingQuote {
  constructor(private api: KurirBApi) {}

  async quote(destination: string, weightGrams: number): Promise<number> {
    if (!Number.isInteger(weightGrams) || weightGrams <= 0) {
      throw new Error("Berat tidak valid");
    }
    const result = await this.api.getPrice({
      cityCode: destination,
      weightKg: weightGrams / 1000,
    });
    if (!Number.isInteger(result.cents) || result.cents < 0 || result.cents % 100 !== 0) {
      throw new Error("Harga dari kurir tidak valid");
    }
    return result.cents / 100;
  }
}
```

`KurirBApi` mewakili kontrak SDK eksternal; deklarasi tepatnya mengikuti SDK yang dipakai. Contoh sengaja menolak sen yang tidak dapat diubah persis menjadi rupiah integer. Dalam produk nyata, tentukan aturan pembulatan bersama bisnis. Pengujian adapter harus memastikan `1500 gram → 1.5 kg`, kode kota diteruskan, error provider dipetakan, dan satuan harga benar. Jika SDK Kurir B berubah, hanya adapter dan uji integrasinya yang semestinya berubah.

**Apa yang berubah?** Penyedia punya bentuk API dan satuan berbeda. **Adapter** menerjemahkan dari bahasa domain ke bahasa penyedia. Biayanya satu lapisan tambahan dan kewajiban menjaga mapping tetap benar. Adapter tidak membuat provider lebih andal: timeout, retry, dan fallback masih perlu kebijakan terpisah.

## 3. State — status pesanan mempunyai aturan transisi

### Contoh A — Dua status

Pada prototipe, pesanan hanya `pending` atau `paid`. Fungsi berikut mudah dibaca:

```ts
function markPaid(status: "pending" | "paid"): "paid" {
  if (status !== "pending") throw new Error("Transisi tidak sah");
  return "paid";
}
```

Belum perlu objek State. Jika pembayaran bisa dikirim dua kali, kontrak harus memutuskan apakah pengulangan `paid → paid` ditolak atau dianggap idempoten; contoh memilih menolak.

### Contoh B — Pesanan sama, alur bertambah

Sekarang ada `pending → paid → shipped`, sementara `pending` boleh menjadi `cancelled`. `paid → cancelled` dilarang karena refund adalah proses berbeda. Representasi transisi eksplisit memudahkan peninjauan:

```ts
type Status = "pending" | "paid" | "shipped" | "cancelled";
type Event = "pay" | "ship" | "cancel";

const transitions: Record<Status, Partial<Record<Event, Status>>> = {
  pending:   { pay: "paid", cancel: "cancelled" },
  paid:      { ship: "shipped" },
  shipped:   {},
  cancelled: {},
};

function nextStatus(status: Status, event: Event): Status {
  const next = transitions[status][event];
  if (!next) throw new Error(`Tidak boleh ${event} dari ${status}`);
  return next;
}

nextStatus("pending", "pay"); // "paid"
nextStatus("paid", "cancel"); // error
```

Ini **state machine sederhana**, yang mengajarkan inti State pattern: perilaku sah bergantung pada status saat ini. Bila tiap status memiliki banyak perilaku berbeda, objek State terpisah dapat berguna. Untuk empat status dan tiga event, tabel transisi lebih ringan dan lebih mudah diaudit.

**Apa yang berubah?** Jumlah status dan aturan transisi bertambah. Pattern membantu menyatakan tindakan yang sah; ia tidak otomatis membuat update database aman. Dua request `pay` dan `cancel` tetap bisa bersaing. Simpan perubahan dengan transaksi atau update bersyarat terhadap status lama, lalu tangani konflik.

## Cara memilih tanpa menghafal katalog

| Pertanyaan | Jika jawabannya ya | Awali dengan |
| --- | --- | --- |
| Ada beberapa aturan yang melakukan tujuan sama dan dipilih oleh konteks? | Rumus diskon/ongkir bervariasi | Strategy berupa fungsi atau interface kecil |
| Bentuk API luar tidak cocok dengan kontrak internal? | Satuan, nama field, error berbeda | Adapter di batas integrasi |
| Tindakan yang sah berubah menurut status? | Pesanan punya banyak transisi | Tabel transisi; objek State hanya bila perilakunya kompleks |

**Latihan penutup:** ambil fitur checkout milikmu atau contoh di atas. Tulis perubahan yang diminta bisnis, kode yang harus berubah sebelum pattern, dan kode yang berubah setelahnya. Jika pattern menambah file tetapi tidak memperjelas batas perubahan, sederhanakan lagi. Keberhasilan diukur dari perubahan yang lebih aman dan mudah dijelaskan, bukan jumlah nama pattern yang dipakai.
