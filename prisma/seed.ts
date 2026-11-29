import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from 'generated/prisma/client';
import * as bcrypt from 'bcrypt';

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});

const prisma = new PrismaClient({
  adapter,
});

const categories = [
  { name: 'Medieval', slug: 'medieval' },
  { name: 'Modern', slug: 'modern' },
  { name: 'Fantasy', slug: 'fantasy' },
  { name: 'Japanese', slug: 'japanese' },
  { name: 'Sci-Fi', slug: 'sci-fi' },
  { name: 'Redstone', slug: 'redstone' },
  { name: 'City', slug: 'city' },
  { name: 'Nature', slug: 'nature' },
  { name: 'Interior', slug: 'interior' },
  { name: 'Other', slug: 'other' },
];

const tags = [
  { name: 'Castle', slug: 'castle' },
  { name: 'Survival', slug: 'survival' },
  { name: 'Starter', slug: 'starter' },
  { name: 'Farm', slug: 'farm' },
  { name: 'Cozy', slug: 'cozy' },
];

const users = [
  {
    name: 'Anna',
    email: 'anna@realmworks.test',
  },
  {
    name: 'Mark',
    email: 'mark@realmworks.test',
  },
  {
    name: 'Lena',
    email: 'lena@realmworks.test',
  },
];

const demoPassword = 'password123';

async function main() {
  for (const category of categories) {
    await prisma.category.upsert({
      where: { slug: category.slug },
      update: { name: category.name },
      create: category,
    });
  }

  for (const tag of tags) {
    await prisma.tag.upsert({
      where: { slug: tag.slug },
      update: { name: tag.name },
      create: tag,
    });
  }

  const passwordHash = await bcrypt.hash(demoPassword, 11);

  const seededUsers: { id: string }[] = [];

  for (const user of users) {
    seededUsers.push(
      await prisma.user.upsert({
        where: { email: user.email },
        update: { name: user.name },
        create: {
          name: user.name,
          email: user.email,
          passwordHash,
        },
      }),
    );
  }

  const [anna, mark, lena] = seededUsers;

  const categoryBySlug = Object.fromEntries(
    (await prisma.category.findMany()).map((category) => [category.slug, category.id]),
  );
  const tagBySlug = Object.fromEntries(
    (await prisma.tag.findMany()).map((tag) => [tag.slug, tag.id]),
  );

  const builds = [
    {
      id: '22222222-2222-4222-8222-222222222201',
      title: 'Medieval Castle',
      description: 'A hilltop castle with a courtyard, walls, and a small village gate.',
      status: 'PUBLISHED' as const,
      publishedAt: new Date('2026-10-01T12:00:00.000Z'),
      userId: anna.id,
      categoryId: categoryBySlug.medieval,
      photos: ['builds/photos/seed-castle.jpg'],
      schematicUrl: 'builds/schematics/seed-castle.schem',
      tags: ['castle', 'survival'],
    },
    {
      id: '22222222-2222-4222-8222-222222222202',
      title: 'Unfinished Tower',
      description: 'Still figuring out the upper floors.',
      status: 'DRAFT' as const,
      publishedAt: null,
      userId: anna.id,
      categoryId: categoryBySlug.medieval,
      photos: [],
      schematicUrl: null,
      tags: ['castle'],
    },
    {
      id: '22222222-2222-4222-8222-222222222203',
      title: 'Secret Base',
      description: 'Hidden under the castle. Not ready to show.',
      status: 'HIDDEN' as const,
      publishedAt: null,
      userId: anna.id,
      categoryId: categoryBySlug.fantasy,
      photos: ['builds/photos/seed-base.jpg'],
      schematicUrl: 'builds/schematics/seed-base.schem',
      tags: ['cozy'],
    },
    {
      id: '22222222-2222-4222-8222-222222222204',
      title: 'Modern House',
      description: 'A compact modern house with a glass living room.',
      status: 'PUBLISHED' as const,
      publishedAt: new Date('2026-10-12T12:00:00.000Z'),
      userId: mark.id,
      categoryId: categoryBySlug.modern,
      photos: ['builds/photos/seed-house.jpg'],
      schematicUrl: 'builds/schematics/seed-house.schem',
      tags: ['starter', 'cozy'],
    },
    {
      id: '22222222-2222-4222-8222-222222222205',
      title: 'Copied Mansion',
      description: 'Removed from the catalog.',
      status: 'BLOCKED' as const,
      publishedAt: null,
      userId: mark.id,
      categoryId: categoryBySlug.modern,
      photos: ['builds/photos/seed-mansion.jpg'],
      schematicUrl: 'builds/schematics/seed-mansion.schem',
      tags: ['starter'],
    },
    {
      id: '22222222-2222-4222-8222-222222222206',
      title: 'Japanese Garden',
      description: 'A quiet garden with a pond, a bridge, and a tea house.',
      status: 'PUBLISHED' as const,
      publishedAt: new Date('2026-11-02T12:00:00.000Z'),
      userId: lena.id,
      categoryId: categoryBySlug.japanese,
      photos: ['builds/photos/seed-garden.jpg'],
      schematicUrl: 'builds/schematics/seed-garden.schem',
      tags: ['cozy', 'survival'],
    },
    {
      id: '22222222-2222-4222-8222-222222222207',
      title: 'Starter Farm',
      description: 'A small survival farm with crops, animals, and a barn.',
      status: 'PUBLISHED' as const,
      publishedAt: new Date('2026-11-18T12:00:00.000Z'),
      userId: lena.id,
      categoryId: categoryBySlug.nature,
      photos: ['builds/photos/seed-farm.jpg'],
      schematicUrl: 'builds/schematics/seed-farm.schem',
      tags: ['farm', 'starter'],
    },
  ];

  for (const build of builds) {
    const { tags: buildTags, ...data } = build;

    await prisma.build.upsert({
      where: { id: build.id },
      update: data,
      create: data,
    });

    await prisma.buildTag.deleteMany({
      where: { buildId: build.id },
    });

    await prisma.buildTag.createMany({
      data: buildTags.map((slug) => ({
        buildId: build.id,
        tagId: tagBySlug[slug],
      })),
    });
  }

  const castleId = builds[0].id;
  const houseId = builds[3].id;
  const gardenId = builds[5].id;
  const farmId = builds[6].id;

  const likes = [
    { userId: mark.id, buildId: castleId },
    { userId: lena.id, buildId: castleId },
    { userId: anna.id, buildId: gardenId },
    { userId: mark.id, buildId: farmId },
  ];

  for (const like of likes) {
    await prisma.buildLike.upsert({
      where: {
        userId_buildId: like,
      },
      update: {},
      create: like,
    });
  }

  const comments = [
    {
      id: '33333333-3333-4333-8333-333333333301',
      content: 'The gatehouse was the hardest part so far.',
      userId: mark.id,
      buildId: castleId,
    },
    {
      id: '33333333-3333-4333-8333-333333333302',
      content: 'Finished it. The courtyard layout is great.',
      userId: lena.id,
      buildId: castleId,
    },
    {
      id: '33333333-3333-4333-8333-333333333303',
      content: 'The pond shape is tricky, but it looks right.',
      userId: anna.id,
      buildId: gardenId,
    },
  ];

  for (const comment of comments) {
    await prisma.comment.upsert({
      where: { id: comment.id },
      update: {
        content: comment.content,
        userId: comment.userId,
        buildId: comment.buildId,
      },
      create: comment,
    });
  }

  const progress = [
    { userId: mark.id, buildId: castleId, percent: 40, status: 'IN_PROGRESS' as const },
    { userId: lena.id, buildId: castleId, percent: 100, status: 'COMPLETED' as const },
    { userId: anna.id, buildId: gardenId, percent: 15, status: 'IN_PROGRESS' as const },
    { userId: mark.id, buildId: farmId, percent: 70, status: 'IN_PROGRESS' as const },
    { userId: lena.id, buildId: houseId, percent: 100, status: 'COMPLETED' as const },
  ];

  for (const item of progress) {
    await prisma.buildProgress.upsert({
      where: {
        userId_buildId: {
          userId: item.userId,
          buildId: item.buildId,
        },
      },
      update: {
        percent: item.percent,
        status: item.status,
      },
      create: item,
    });
  }

  console.log('Seed completed');
  console.log(`Demo login: anna@realmworks.test, mark@realmworks.test, lena@realmworks.test / ${demoPassword}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
