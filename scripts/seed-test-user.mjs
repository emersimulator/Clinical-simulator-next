import { PrismaClient } from '../src/generated/prisma/client.ts';
import { PrismaPg } from '@prisma/adapter-pg';
import 'dotenv/config';

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

const HASH = '$2b$12$9jcmbm1MfRyEMom6a3dhxOBt5hKn0b4hR2o0yYa2JCew6KvKLcneq'; // Test1234!

async function main() {
  const existing = await prisma.user.findUnique({ where: { email: 'test@clinicalsim.dev' } });
  if (existing) {
    console.log('Usuario test ya existe:', existing.email);
    return;
  }
  const user = await prisma.user.create({
    data: {
      name: 'Usuario Test',
      email: 'test@clinicalsim.dev',
      password: HASH,
      organization: 'Hospital de Pruebas',
    },
  });
  console.log('✅ Usuario creado:', user.email);
}

main().catch(console.error).finally(() => prisma.$disconnect());
