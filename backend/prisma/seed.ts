import 'dotenv/config';
import { PrismaClient, asset_status, user_status, maintenance_status } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import * as bcrypt from 'bcryptjs';

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

/**
 * Seed data dummy untuk Sistem Manajemen Aset Mahkamah Konstitusi RI.
 * Script ini idempotent: semua tabel dibersihkan dulu (urutan aman FK),
 * lalu diisi ulang, sehingga aman dijalankan berkali-kali.
 *
 * Jalankan: `npm run seed`  (atau `npx prisma db seed`)
 */

async function bersihkanData() {
  // Urutan penghapusan: anak dulu baru induk (aman terhadap foreign key)
  await prisma.userActivityLog.deleteMany();
  await prisma.assetSpecDetail.deleteMany();
  await prisma.assetSpecification.deleteMany();
  await prisma.assetResponsibility.deleteMany();
  await prisma.assetPlacement.deleteMany();
  await prisma.assetLifecycle.deleteMany();
  await prisma.assetMaintenance.deleteMany();
  await prisma.assetMutation.deleteMany();
  await prisma.assetDocument.deleteMany();
  await prisma.asset.deleteMany();
  await prisma.rolePermission.deleteMany();
  await prisma.userRole.deleteMany();
  await prisma.permission.deleteMany();
  await prisma.role.deleteMany();
  await prisma.user.deleteMany();
  await prisma.assetType.deleteMany();
  await prisma.jenisDokumen.deleteMany();
  await prisma.jenisMaintenance.deleteMany();
  await prisma.location.deleteMany();
  await prisma.unitKerja.deleteMany();
}

async function main() {
  console.log('🧹 Membersihkan data lama...');
  await bersihkanData();

  // ============================================================
  // 1. ROLES
  // ============================================================
  console.log('🔐 Membuat roles...');
  const [superAdmin, admin, operator, viewer] = await Promise.all([
    prisma.role.create({ data: { name: 'super_admin' } }),
    prisma.role.create({ data: { name: 'admin' } }),
    prisma.role.create({ data: { name: 'operator' } }),
    prisma.role.create({ data: { name: 'viewer' } }),
  ]);

  // ============================================================
  // 2. PERMISSIONS
  // ============================================================
  console.log('🗝️  Membuat permissions...');
  const resources = [
    'user',
    'role',
    'permission',
    'asset',
    'asset_type',
    'location',
    'unit_kerja',
    'maintenance',
    'mutation',
    'document',
    'report',
  ];
  const actions = ['create', 'read', 'update', 'delete'];

  const permissions = [] as { id: string; code: string }[];
  for (const resource of resources) {
    for (const action of actions) {
      const p = await prisma.permission.create({
        data: { code: `${resource}:${action}`, resource, action },
      });
      permissions.push({ id: p.id, code: p.code });
    }
  }

  // ============================================================
  // 3. ROLE-PERMISSIONS
  // ============================================================
  console.log('🔗 Menghubungkan role dengan permission...');
  // super_admin: semua permission
  await prisma.rolePermission.createMany({
    data: permissions.map((p) => ({ roleId: superAdmin.id, permissionId: p.id })),
  });
  // admin: semua kecuali resource role & permission
  await prisma.rolePermission.createMany({
    data: permissions
      .filter((p) => !p.code.startsWith('role:') && !p.code.startsWith('permission:'))
      .map((p) => ({ roleId: admin.id, permissionId: p.id })),
  });
  // operator: create/read/update pada asset, maintenance, mutation, document
  await prisma.rolePermission.createMany({
    data: permissions
      .filter(
        (p) =>
          ['asset', 'maintenance', 'mutation', 'document'].some((r) =>
            p.code.startsWith(`${r}:`),
          ) && !p.code.endsWith(':delete'),
      )
      .map((p) => ({ roleId: operator.id, permissionId: p.id })),
  });
  // viewer: hanya read
  await prisma.rolePermission.createMany({
    data: permissions
      .filter((p) => p.code.endsWith(':read'))
      .map((p) => ({ roleId: viewer.id, permissionId: p.id })),
  });

  // ============================================================
  // 4. UNIT KERJA (hierarkis)
  // ============================================================
  console.log('🏢 Membuat unit kerja...');
  const mkRoot = await prisma.unitKerja.create({
    data: { kode: 'MK', nama: 'Mahkamah Konstitusi RI' },
  });
  const [setjen, kepaniteraan, roUmum, pusTik] = await Promise.all([
    prisma.unitKerja.create({
      data: { kode: 'MK-SETJEN', nama: 'Sekretariat Jenderal', parentId: mkRoot.id },
    }),
    prisma.unitKerja.create({
      data: { kode: 'MK-PANITERA', nama: 'Kepaniteraan', parentId: mkRoot.id },
    }),
    prisma.unitKerja.create({
      data: { kode: 'MK-UMUM', nama: 'Biro Umum', parentId: mkRoot.id },
    }),
    prisma.unitKerja.create({
      data: {
        kode: 'MK-TIK',
        nama: 'Pusat Teknologi Informasi dan Komunikasi',
        parentId: mkRoot.id,
      },
    }),
  ]);
  const [bagRT, bagKeu, bagPBJ] = await Promise.all([
    prisma.unitKerja.create({
      data: { kode: 'MK-UMUM-RT', nama: 'Bagian Rumah Tangga', parentId: roUmum.id },
    }),
    prisma.unitKerja.create({
      data: { kode: 'MK-UMUM-KEU', nama: 'Bagian Keuangan', parentId: setjen.id },
    }),
    prisma.unitKerja.create({
      data: {
        kode: 'MK-UMUM-PBJ',
        nama: 'Bagian Pengadaan Barang dan Jasa',
        parentId: roUmum.id,
      },
    }),
  ]);
  const units = [mkRoot, setjen, kepaniteraan, roUmum, pusTik, bagRT, bagKeu, bagPBJ];

  // ============================================================
  // 5. USERS
  // ============================================================
  console.log('👤 Membuat users...');
  const passwordHash = await bcrypt.hash('Password123!', 10);

  const usersData = [
    {
      username: 'superadmin',
      email: 'superadmin@mkri.id',
      nip: '198501012010011001',
      namaLengkap: 'Budi Santoso',
      jabatan: 'Kepala Pusat TIK',
      unitKerjaId: pusTik.id,
      role: superAdmin.id,
    },
    {
      username: 'admin',
      email: 'admin@mkri.id',
      nip: '198703152011012002',
      namaLengkap: 'Siti Rahmawati',
      jabatan: 'Kepala Biro Umum',
      unitKerjaId: roUmum.id,
      role: admin.id,
    },
    {
      username: 'operator1',
      email: 'operator1@mkri.id',
      nip: '199002202015031003',
      namaLengkap: 'Agus Prasetyo',
      jabatan: 'Staf Bagian Rumah Tangga',
      unitKerjaId: bagRT.id,
      role: operator.id,
    },
    {
      username: 'operator2',
      email: 'operator2@mkri.id',
      nip: '199105102016042004',
      namaLengkap: 'Dewi Lestari',
      jabatan: 'Staf Pengadaan',
      unitKerjaId: bagPBJ.id,
      role: operator.id,
    },
    {
      username: 'viewer',
      email: 'viewer@mkri.id',
      nip: '199307252018011005',
      namaLengkap: 'Rizky Ramadhan',
      jabatan: 'Staf Keuangan',
      unitKerjaId: bagKeu.id,
      role: viewer.id,
    },
  ];

  const users = [] as { id: string; namaLengkap: string; nip: string }[];
  for (const u of usersData) {
    const created = await prisma.user.create({
      data: {
        username: u.username,
        email: u.email,
        password: passwordHash,
        status: user_status.active,
        nip: u.nip,
        namaLengkap: u.namaLengkap,
        jabatan: u.jabatan,
        unitKerjaId: u.unitKerjaId,
        lastLogin: new Date(),
        roles: { create: { roleId: u.role } },
      },
    });
    users.push({ id: created.id, namaLengkap: u.namaLengkap, nip: u.nip });
  }

  // ============================================================
  // 6. ASSET TYPES
  // ============================================================
  console.log('💻 Membuat jenis aset...');
  const assetTypeDefs = [
    { kode: 'LT', nama: 'Laptop', kategori: 'Elektronik' },
    { kode: 'PC', nama: 'Komputer Desktop', kategori: 'Elektronik' },
    { kode: 'MON', nama: 'Monitor', kategori: 'Elektronik' },
    { kode: 'PRN', nama: 'Printer', kategori: 'Elektronik' },
    { kode: 'SRV', nama: 'Server', kategori: 'Elektronik' },
    { kode: 'NET', nama: 'Perangkat Jaringan', kategori: 'Elektronik' },
    { kode: 'PROJ', nama: 'Proyektor', kategori: 'Elektronik' },
    { kode: 'AC', nama: 'Air Conditioner', kategori: 'Elektronik' },
    { kode: 'MJ', nama: 'Meja Kerja', kategori: 'Furnitur' },
    { kode: 'KRS', nama: 'Kursi Kerja', kategori: 'Furnitur' },
    { kode: 'LMR', nama: 'Lemari Arsip', kategori: 'Furnitur' },
    { kode: 'KND', nama: 'Kendaraan Dinas', kategori: 'Kendaraan' },
  ];
  const assetTypes: Record<string, string> = {};
  for (const t of assetTypeDefs) {
    const created = await prisma.assetType.create({ data: t });
    assetTypes[t.kode] = created.id;
  }

  // ============================================================
  // 7. LOCATIONS (hierarkis)
  // ============================================================
  console.log('📍 Membuat lokasi...');
  const gedung = await prisma.location.create({
    data: { kode: 'GD-MK', nama: 'Gedung Mahkamah Konstitusi' },
  });
  const lantai: Record<number, string> = {};
  for (let i = 1; i <= 4; i++) {
    const l = await prisma.location.create({
      data: { kode: `GD-MK-L${i}`, nama: `Lantai ${i}`, parentId: gedung.id },
    });
    lantai[i] = l.id;
  }
  const ruanganDefs = [
    { kode: 'GD-MK-L1-LOBI', nama: 'Lobi Utama', lt: 1 },
    { kode: 'GD-MK-L2-RT', nama: 'Ruang Rumah Tangga', lt: 2 },
    { kode: 'GD-MK-L2-KEU', nama: 'Ruang Keuangan', lt: 2 },
    { kode: 'GD-MK-L3-TIK', nama: 'Ruang Pusat TIK', lt: 3 },
    { kode: 'GD-MK-L3-SRV', nama: 'Ruang Server', lt: 3 },
    { kode: 'GD-MK-L4-RAPAT', nama: 'Ruang Rapat Pleno', lt: 4 },
    { kode: 'GD-MK-L4-GUDANG', nama: 'Gudang Aset', lt: 4 },
  ];
  const ruangan: Record<string, string> = {};
  for (const r of ruanganDefs) {
    const created = await prisma.location.create({
      data: { kode: r.kode, nama: r.nama, parentId: lantai[r.lt] },
    });
    ruangan[r.kode] = created.id;
  }
  const ruanganIds = Object.values(ruangan);

  // ============================================================
  // 8. JENIS DOKUMEN
  // ============================================================
  console.log('📄 Membuat jenis dokumen...');
  const jenisDokDefs = [
    { kode: 'FKT', nama: 'Faktur Pembelian' },
    { kode: 'BAST', nama: 'Berita Acara Serah Terima' },
    { kode: 'SRT', nama: 'Sertifikat/Garansi' },
    { kode: 'MANUAL', nama: 'Buku Manual' },
    { kode: 'SPH', nama: 'Surat Penghapusan' },
  ];
  const jenisDok: Record<string, string> = {};
  for (const d of jenisDokDefs) {
    const created = await prisma.jenisDokumen.create({ data: d });
    jenisDok[d.kode] = created.id;
  }

  // ============================================================
  // 9. JENIS MAINTENANCE
  // ============================================================
  console.log('🔧 Membuat jenis maintenance...');
  const jenisMtDefs = [
    { kode: 'PREV', nama: 'Perawatan Preventif', deskripsi: 'Perawatan rutin berkala untuk mencegah kerusakan' },
    { kode: 'KORR', nama: 'Perbaikan Korektif', deskripsi: 'Perbaikan setelah terjadi kerusakan' },
    { kode: 'KALIB', nama: 'Kalibrasi', deskripsi: 'Penyesuaian dan pengujian akurasi perangkat' },
    { kode: 'SVC', nama: 'Servis Berkala', deskripsi: 'Servis terjadwal sesuai rekomendasi pabrikan' },
  ];
  const jenisMt: Record<string, string> = {};
  for (const m of jenisMtDefs) {
    const created = await prisma.jenisMaintenance.create({ data: m });
    jenisMt[m.kode] = created.id;
  }

  // ============================================================
  // 10. ASSETS + relasi lengkap
  // ============================================================
  console.log('📦 Membuat aset beserta relasinya...');

  type AssetDef = {
    kodeAset: string;
    namaAset: string;
    nomorSeri: string;
    typeKode: string;
    status: asset_status;
    kondisi: string;
    tahunPerolehan: number;
    nilaiPerolehan: string;
    sumberAnggaran: string;
    brand: string;
    model: string;
    catatan?: string;
    specs: { atribut: string; nilai: string }[];
    ruangKode: string;
    penanggungIdx: number;
  };

  const assetDefs: AssetDef[] = [
    {
      kodeAset: 'MK-LT-2023-001',
      namaAset: 'Laptop Dinas Kepala TIK',
      nomorSeri: 'SN-DELL-XPS-0001',
      typeKode: 'LT',
      status: asset_status.aktif,
      kondisi: 'Baik',
      tahunPerolehan: 2023,
      nilaiPerolehan: '25000000.00',
      sumberAnggaran: 'APBN 2023',
      brand: 'Dell',
      model: 'XPS 15 9530',
      catatan: 'Digunakan untuk operasional pimpinan',
      specs: [
        { atribut: 'Processor', nilai: 'Intel Core i7-13700H' },
        { atribut: 'RAM', nilai: '32 GB DDR5' },
        { atribut: 'Storage', nilai: '1 TB NVMe SSD' },
      ],
      ruangKode: 'GD-MK-L3-TIK',
      penanggungIdx: 0,
    },
    {
      kodeAset: 'MK-SRV-2022-001',
      namaAset: 'Server Aplikasi Utama',
      nomorSeri: 'SN-HPE-DL380-0001',
      typeKode: 'SRV',
      status: asset_status.aktif,
      kondisi: 'Baik',
      tahunPerolehan: 2022,
      nilaiPerolehan: '185000000.00',
      sumberAnggaran: 'APBN 2022',
      brand: 'HPE',
      model: 'ProLiant DL380 Gen10',
      catatan: 'Server produksi aplikasi manajemen aset',
      specs: [
        { atribut: 'Processor', nilai: '2x Intel Xeon Gold 6338' },
        { atribut: 'RAM', nilai: '128 GB ECC' },
        { atribut: 'Storage', nilai: '4x 2 TB SAS RAID 10' },
      ],
      ruangKode: 'GD-MK-L3-SRV',
      penanggungIdx: 0,
    },
    {
      kodeAset: 'MK-PC-2021-001',
      namaAset: 'Komputer Desktop Bagian Keuangan',
      nomorSeri: 'SN-LN-M720-0001',
      typeKode: 'PC',
      status: asset_status.aktif,
      kondisi: 'Baik',
      tahunPerolehan: 2021,
      nilaiPerolehan: '12500000.00',
      sumberAnggaran: 'APBN 2021',
      brand: 'Lenovo',
      model: 'ThinkCentre M720',
      specs: [
        { atribut: 'Processor', nilai: 'Intel Core i5-9400' },
        { atribut: 'RAM', nilai: '16 GB DDR4' },
        { atribut: 'Storage', nilai: '512 GB SSD' },
      ],
      ruangKode: 'GD-MK-L2-KEU',
      penanggungIdx: 4,
    },
    {
      kodeAset: 'MK-PRN-2023-001',
      namaAset: 'Printer Multifungsi Rumah Tangga',
      nomorSeri: 'SN-EPS-L15150-0001',
      typeKode: 'PRN',
      status: asset_status.maintenance,
      kondisi: 'Perlu Servis',
      tahunPerolehan: 2023,
      nilaiPerolehan: '8500000.00',
      sumberAnggaran: 'APBN 2023',
      brand: 'Epson',
      model: 'EcoTank L15150',
      catatan: 'Sedang dalam perawatan head cleaning',
      specs: [
        { atribut: 'Tipe', nilai: 'Inkjet A3 All-in-One' },
        { atribut: 'Konektivitas', nilai: 'WiFi, Ethernet, USB' },
      ],
      ruangKode: 'GD-MK-L2-RT',
      penanggungIdx: 2,
    },
    {
      kodeAset: 'MK-PROJ-2020-001',
      namaAset: 'Proyektor Ruang Rapat Pleno',
      nomorSeri: 'SN-EPB-EB2250U-0001',
      typeKode: 'PROJ',
      status: asset_status.rusak,
      kondisi: 'Rusak Berat',
      tahunPerolehan: 2020,
      nilaiPerolehan: '18000000.00',
      sumberAnggaran: 'APBN 2020',
      brand: 'Epson',
      model: 'EB-2250U',
      catatan: 'Lampu proyektor mati total, menunggu penghapusan',
      specs: [
        { atribut: 'Resolusi', nilai: 'WUXGA 1920x1200' },
        { atribut: 'Brightness', nilai: '5000 Lumens' },
      ],
      ruangKode: 'GD-MK-L4-RAPAT',
      penanggungIdx: 2,
    },
    {
      kodeAset: 'MK-AC-2022-001',
      namaAset: 'AC Split Ruang Server',
      nomorSeri: 'SN-DKN-FTKQ-0001',
      typeKode: 'AC',
      status: asset_status.aktif,
      kondisi: 'Baik',
      tahunPerolehan: 2022,
      nilaiPerolehan: '9500000.00',
      sumberAnggaran: 'APBN 2022',
      brand: 'Daikin',
      model: 'FTKQ50UVM4',
      specs: [
        { atribut: 'Kapasitas', nilai: '2 PK' },
        { atribut: 'Tipe', nilai: 'Inverter' },
      ],
      ruangKode: 'GD-MK-L3-SRV',
      penanggungIdx: 2,
    },
    {
      kodeAset: 'MK-KND-2019-001',
      namaAset: 'Kendaraan Dinas Operasional',
      nomorSeri: 'SN-TYT-INV-0001',
      typeKode: 'KND',
      status: asset_status.aktif,
      kondisi: 'Baik',
      tahunPerolehan: 2019,
      nilaiPerolehan: '385000000.00',
      sumberAnggaran: 'APBN 2019',
      brand: 'Toyota',
      model: 'Innova Reborn 2.4 V',
      catatan: 'Nomor polisi B 1234 MKR',
      specs: [
        { atribut: 'Bahan Bakar', nilai: 'Diesel' },
        { atribut: 'Transmisi', nilai: 'Automatic' },
        { atribut: 'Nomor Polisi', nilai: 'B 1234 MKR' },
      ],
      ruangKode: 'GD-MK-L1-LOBI',
      penanggungIdx: 1,
    },
    {
      kodeAset: 'MK-LMR-2018-001',
      namaAset: 'Lemari Arsip Gudang',
      nomorSeri: 'SN-BRT-B204-0001',
      typeKode: 'LMR',
      status: asset_status.dihapus,
      kondisi: 'Tidak Layak Pakai',
      tahunPerolehan: 2018,
      nilaiPerolehan: '3500000.00',
      sumberAnggaran: 'APBN 2018',
      brand: 'Brother',
      model: 'B-204',
      catatan: 'Sudah dihapus dari daftar aset per 2025',
      specs: [
        { atribut: 'Bahan', nilai: 'Baja' },
        { atribut: 'Jumlah Pintu', nilai: '4 Pintu' },
      ],
      ruangKode: 'GD-MK-L4-GUDANG',
      penanggungIdx: 3,
    },
  ];

  for (const a of assetDefs) {
    const asset = await prisma.asset.create({
      data: {
        kodeAset: a.kodeAset,
        namaAset: a.namaAset,
        nomorSeri: a.nomorSeri,
        assetTypeId: assetTypes[a.typeKode],
        status: a.status,
        kondisi: a.kondisi,
        tahunPerolehan: a.tahunPerolehan,
        nilaiPerolehan: a.nilaiPerolehan,
        sumberAnggaran: a.sumberAnggaran,
        // Spesifikasi + detailnya
        spesifikasi: {
          create: {
            brand: a.brand,
            model: a.model,
            catatan: a.catatan ?? null,
            details: { create: a.specs },
          },
        },
        // Penempatan
        penempatan: {
          create: {
            locationId: ruangan[a.ruangKode],
            sejak: new Date(`${a.tahunPerolehan}-06-01`),
          },
        },
        // Lifecycle
        lifecycle: {
          create: [
            {
              tahap: 'Perolehan',
              tanggal: new Date(`${a.tahunPerolehan}-05-15`),
              catatan: 'Aset diterima dan dicatat',
            },
            {
              tahap: 'Operasional',
              tanggal: new Date(`${a.tahunPerolehan}-06-01`),
              catatan: 'Aset mulai digunakan',
            },
          ],
        },
      },
    });

    // Penanggung jawab
    const pj = users[a.penanggungIdx];
    const pjUnit = usersData[a.penanggungIdx].unitKerjaId;
    await prisma.assetResponsibility.create({
      data: {
        assetId: asset.id,
        nip: pj.nip,
        nama: pj.namaLengkap,
        jabatan: usersData[a.penanggungIdx].jabatan!,
        unitKerjaId: pjUnit,
        tanggalMulai: new Date(`${a.tahunPerolehan}-06-01`),
      },
    });

    // Dokumen: BAST + Faktur
    await prisma.assetDocument.createMany({
      data: [
        {
          assetId: asset.id,
          jenisDokumenId: jenisDok['BAST'],
          nomorDokumen: `BAST/${a.tahunPerolehan}/${a.kodeAset}`,
          tanggal: new Date(`${a.tahunPerolehan}-05-15`),
          filePath: `uploads/documents/${a.kodeAset}-bast.pdf`,
        },
        {
          assetId: asset.id,
          jenisDokumenId: jenisDok['FKT'],
          nomorDokumen: `FKT/${a.tahunPerolehan}/${a.kodeAset}`,
          tanggal: new Date(`${a.tahunPerolehan}-05-10`),
          filePath: `uploads/documents/${a.kodeAset}-faktur.pdf`,
        },
      ],
    });
  }

  // ============================================================
  // 11. MAINTENANCE (untuk beberapa aset)
  // ============================================================
  console.log('🛠️  Membuat data maintenance...');
  const printer = await prisma.asset.findUnique({ where: { kodeAset: 'MK-PRN-2023-001' } });
  const server = await prisma.asset.findUnique({ where: { kodeAset: 'MK-SRV-2022-001' } });
  const ac = await prisma.asset.findUnique({ where: { kodeAset: 'MK-AC-2022-001' } });
  const kendaraan = await prisma.asset.findUnique({ where: { kodeAset: 'MK-KND-2019-001' } });

  await prisma.assetMaintenance.createMany({
    data: [
      {
        assetId: printer!.id,
        jenisMaintenanceId: jenisMt['KORR'],
        status: maintenance_status.in_progress,
        tanggalDijadwalkan: new Date('2026-06-20'),
        tanggalPelaksanaan: new Date('2026-06-25'),
        biaya: '750000.00',
        penyedia: 'CV Servis Komputer Jaya',
        catatan: 'Perbaikan print head dan pembersihan',
      },
      {
        assetId: server!.id,
        jenisMaintenanceId: jenisMt['PREV'],
        status: maintenance_status.completed,
        tanggalDijadwalkan: new Date('2026-03-01'),
        tanggalPelaksanaan: new Date('2026-03-01'),
        tanggalSelesai: new Date('2026-03-02'),
        biaya: '2500000.00',
        penyedia: 'PT Solusi Data Nusantara',
        catatan: 'Pembersihan, update firmware, dan pengecekan RAID',
      },
      {
        assetId: ac!.id,
        jenisMaintenanceId: jenisMt['SVC'],
        status: maintenance_status.scheduled,
        tanggalDijadwalkan: new Date('2026-08-15'),
        penyedia: 'CV Sejuk Abadi',
        catatan: 'Servis berkala dan isi freon',
      },
      {
        assetId: kendaraan!.id,
        jenisMaintenanceId: jenisMt['SVC'],
        status: maintenance_status.overdue,
        tanggalDijadwalkan: new Date('2026-05-01'),
        penyedia: 'Auto2000 Cabang Jakarta',
        catatan: 'Servis 100.000 km — melewati jadwal',
      },
    ],
  });

  // ============================================================
  // 12. MUTASI ASET
  // ============================================================
  console.log('🔄 Membuat data mutasi aset...');
  const pc = await prisma.asset.findUnique({ where: { kodeAset: 'MK-PC-2021-001' } });
  await prisma.assetMutation.createMany({
    data: [
      {
        assetId: pc!.id,
        dariUnitId: pusTik.id,
        keUnitId: bagKeu.id,
        tanggal: new Date('2024-02-10'),
        nomorDokumen: 'MUT/2024/001',
        catatan: 'Realokasi komputer ke Bagian Keuangan',
      },
      {
        assetId: printer!.id,
        dariUnitId: roUmum.id,
        keUnitId: bagRT.id,
        tanggal: new Date('2024-07-05'),
        nomorDokumen: 'MUT/2024/002',
        catatan: 'Pemindahan printer ke Bagian Rumah Tangga',
      },
    ],
  });

  // ============================================================
  // 13. USER ACTIVITY LOG
  // ============================================================
  console.log('📝 Membuat log aktivitas...');
  await prisma.userActivityLog.createMany({
    data: [
      {
        userId: users[0].id,
        action: 'LOGIN',
        resource: 'user',
        description: 'LOGIN /api/users/login',
        ipAddress: '10.10.1.15',
        userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120.0',
      },
      {
        userId: users[1].id,
        action: 'CREATE',
        resource: 'asset',
        resourceId: 'MK-LT-2023-001',
        description: 'CREATE /api/assets',
        ipAddress: '10.10.1.22',
        userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Firefox/121.0',
      },
      {
        userId: users[2].id,
        action: 'UPDATE',
        resource: 'maintenance',
        resourceId: 'MK-PRN-2023-001',
        description: 'UPDATE /api/maintenances',
        ipAddress: '10.10.2.30',
        userAgent: 'Mozilla/5.0 (X11; Linux x86_64) Chrome/119.0',
      },
    ],
  });

  console.log('\n✅ Seed selesai!');
  console.log('   Login default → password semua user: "Password123!"');
  console.log(`   Roles: ${[superAdmin, admin, operator, viewer].length}`);
  console.log(`   Permissions: ${permissions.length}`);
  console.log(`   Unit kerja: ${units.length}`);
  console.log(`   Users: ${users.length}`);
  console.log(`   Jenis aset: ${assetTypeDefs.length}`);
  console.log(`   Lokasi: ${1 + 4 + ruanganDefs.length}`);
  console.log(`   Aset: ${assetDefs.length}`);
}

main()
  .catch((e) => {
    console.error('❌ Seed gagal:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
