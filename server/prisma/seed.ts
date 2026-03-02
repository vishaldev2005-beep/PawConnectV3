import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const adminPassword = await bcrypt.hash('admin123', 10);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@pawconnect.org' },
    update: {},
    create: {
      name: 'PawConnect Admin',
      email: 'admin@pawconnect.org',
      phone: '9876543210',
      password: adminPassword,
      role: 'ADMIN',
    },
  });

  console.log('Admin user created:', admin.email);

  const userPassword = await bcrypt.hash('user123', 10);
  const user = await prisma.user.upsert({
    where: { email: 'user@example.com' },
    update: {},
    create: {
      name: 'Test User',
      email: 'user@example.com',
      phone: '9876543211',
      password: userPassword,
      role: 'USER',
    },
  });

  console.log('Test user created:', user.email);

  const animals = await Promise.all([
    prisma.animal.create({
      data: {
        name: 'Buddy',
        breed: 'Indian Pariah',
        estimatedAge: '2 years',
        gender: 'Male',
        weight: 15,
        color: 'Brown',
        healthStatus: 'Vaccinated, Neutered',
        description: 'Friendly and playful dog rescued from a busy highway. Loves belly rubs and is great with kids.',
        imageUrl: 'https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=600',
        status: 'AVAILABLE',
      },
    }),
    prisma.animal.create({
      data: {
        name: 'Luna',
        breed: 'Labrador Mix',
        estimatedAge: '1 year',
        gender: 'Female',
        weight: 12,
        color: 'Golden',
        healthStatus: 'Vaccinated',
        description: 'Sweet and gentle girl found abandoned near a park. Very affectionate and well-behaved.',
        imageUrl: 'https://images.unsplash.com/photo-1552053831-71594a27632d?w=600',
        status: 'AVAILABLE',
      },
    }),
    prisma.animal.create({
      data: {
        name: 'Rocky',
        breed: 'German Shepherd Mix',
        estimatedAge: '3 years',
        gender: 'Male',
        weight: 25,
        color: 'Black & Tan',
        healthStatus: 'Vaccinated, Neutered',
        description: 'Loyal and protective. Rescued from the streets and now looking for a forever home.',
        imageUrl: 'https://images.unsplash.com/photo-1589941013453-ec89f33b5e95?w=600',
        status: 'AVAILABLE',
      },
    }),
  ]);

  console.log(`Created ${animals.length} sample animals`);

  const story = await prisma.story.create({
    data: {
      title: 'How Buddy Found His Way Home',
      slug: 'how-buddy-found-his-way-home',
      content: '<p>Buddy was found wandering near a busy highway, scared and malnourished. Our rescue team responded to a call from a concerned citizen and brought him to safety.</p><p>After weeks of care, proper nutrition, and lots of love, Buddy transformed into the happiest dog you\'ve ever seen. He now waits eagerly for his forever family.</p>',
      excerpt: 'A heartwarming tale of rescue and recovery.',
      coverImageUrl: 'https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=800',
      published: true,
      publishedAt: new Date(),
    },
  });

  console.log('Created sample story:', story.title);
  console.log('\nSeed completed successfully!');
  console.log('Admin login: admin@pawconnect.org / admin123');
  console.log('User login: user@example.com / user123');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
