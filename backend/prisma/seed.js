const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  const demoEmail = process.env.DEMO_USER_EMAIL || 'admin@pustakahub.id';
  const demoPassword = process.env.DEMO_USER_PASSWORD || 'pustaka123';
  const passwordHash = await bcrypt.hash(demoPassword, 10);

  const demoUser = await prisma.user.upsert({
    where: { email: demoEmail },
    update: {},
    create: {
      name: 'Pustakawan Demo',
      email: demoEmail,
      passwordHash,
      role: 'admin',
    },
  });

  console.log(`Seed user ready: ${demoUser.email}`);

  const bookCount = await prisma.book.count();
  if (bookCount === 0) {
    await prisma.book.createMany({
      data: [
        {
          judul: 'The Pragmatic Programmer',
          penulis: 'Andrew Hunt & David Thomas',
          kategori: 'Teknologi',
          tahunTerbit: 2019,
          stok: 5,
          tersedia: true,
          deskripsi: 'Panduan praktis pengembangan perangkat lunak modern.',
        },
        {
          judul: 'Clean Architecture',
          penulis: 'Robert C. Martin',
          kategori: 'Teknologi',
          tahunTerbit: 2017,
          stok: 4,
          tersedia: true,
          deskripsi: 'Prinsip pemisahan lapisan bisnis dari detail framework dan database.',
        },
        {
          judul: 'Laskar Pelangi',
          penulis: 'Andrea Hirata',
          kategori: 'Fiksi',
          tahunTerbit: 2005,
          stok: 6,
          tersedia: true,
          deskripsi: 'Kisah inspiratif perjuangan pendidikan anak-anak di Belitung.',
        },
        {
          judul: 'Sapiens: Riwayat Singkat Umat Manusia',
          penulis: 'Yuval Noah Harari',
          kategori: 'Sejarah',
          tahunTerbit: 2015,
          stok: 3,
          tersedia: true,
          deskripsi: 'Sejarah evolusi peradaban manusia dari masa purba hingga modern.',
        },
        {
          judul: 'Atomic Habits',
          penulis: 'James Clear',
          kategori: 'Bisnis',
          tahunTerbit: 2018,
          stok: 5,
          tersedia: true,
          deskripsi: 'Kerangka praktis membangun kebiasaan kecil yang berdampak besar.',
        },
        {
          judul: 'Cosmos',
          penulis: 'Carl Sagan',
          kategori: 'Sains',
          tahunTerbit: 1980,
          stok: 2,
          tersedia: true,
          deskripsi: 'Eksplorasi alam semesta, astronomi, dan kedudukan manusia di kosmos.',
        },
      ],
    });
    console.log('Seed initial 6 books inserted.');
  } else {
    console.log(`Books table already has ${bookCount} rows; skipping book seed.`);
  }
}

main()
  .catch((err) => {
    console.error('Production seed failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
