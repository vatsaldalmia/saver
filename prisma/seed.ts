import { PrismaClient } from '../generated/prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';
import bcrypt from 'bcryptjs';
import "dotenv/config";

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  // Clear existing
  await prisma.proximityAlert.deleteMany();
  await prisma.incidentReport.deleteMany();
  await prisma.savedRoute.deleteMany();
  await prisma.challan.deleteMany();
  await prisma.parkingSlot.deleteMany();
  await prisma.parkingLot.deleteMany();
  await prisma.trafficIncident.deleteMany();
  await prisma.user.deleteMany();

  console.log('Cleared existing data.');

  // Create test user
  const passwordHash = await bcrypt.hash('Test@1234', 12);
  const testUser = await prisma.user.create({
    data: {
      name: 'Test User',
      email: 'test@saver.com',
      passwordHash,
      vehicleType: 'Car',
    }
  });

  console.log(`Created user: ${testUser.id} / test@saver.com`);

  // Create Traffic Incidents (around Vellore/Chennai)
  const incidentsData = [
    { type: 'ACCIDENT' as const, severity: 'HIGH' as const, lat: 12.9165, lng: 79.1325, desc: 'Major accident on NH48' },
    { type: 'CONGESTION' as const, severity: 'MEDIUM' as const, lat: 12.9200, lng: 79.1350, desc: 'Heavy traffic near main gate' },
    { type: 'OVERSPEEDING_ZONE' as const, severity: 'LOW' as const, lat: 12.9400, lng: 79.1550, desc: 'Speed cameras active' }
  ];

  for (const inc of incidentsData) {
    await prisma.trafficIncident.create({
      data: {
        type: inc.type,
        severity: inc.severity,
        latitude: inc.lat,
        longitude: inc.lng,
        description: inc.desc
      }
    });
  }
  console.log('Created traffic incidents.');

  // Create Parking Lots & Slots
  const lotData = [
    { name: 'K-Block Parking', lat: 12.9716, lng: 79.1539, price: 20 },
    { name: 'Main Campus Central', lat: 12.9693, lng: 79.1559, price: 30 },
  ];

  for (const lot of lotData) {
    const createdLot = await prisma.parkingLot.create({
      data: {
        name: lot.name,
        latitude: lot.lat,
        longitude: lot.lng,
        totalSlots: 10,
        availableSlots: 6,
        pricePerHour: lot.price
      }
    });

    // Create 10 slots (6 available, 4 taken)
    const slotPromises = Array.from({ length: 10 }).map((_, i) => {
      return prisma.parkingSlot.create({
        data: {
          lotId: createdLot.id,
          slotNumber: i + 1,
          isAvailable: i < 6, // First 6 are available
        }
      });
    });
    
    await Promise.all(slotPromises);
  }
  console.log('Created parking lots and slots.');

  // Create Challans for User
  await prisma.challan.createMany({
    data: [
      { userId: testUser.id, vehicleNumber: 'TN-01-AB-1234', violationType: 'Overspeeding', amount: 1000, status: 'PENDING' },
      { userId: testUser.id, vehicleNumber: 'TN-01-AB-1234', violationType: 'Illegal Parking', amount: 500, status: 'PAID', paidAt: new Date() },
    ]
  });
  console.log('Created challans.');

  // Create simulated proximity alerts for dashboard chart
  await prisma.proximityAlert.createMany({
    data: [
      { userId: testUser.id, riskLevel: 'HIGH', relativeSpeed: 45, proximityMeters: 4 },
      { userId: testUser.id, riskLevel: 'MEDIUM', relativeSpeed: 10, proximityMeters: 12 },
      { userId: testUser.id, riskLevel: 'MEDIUM', relativeSpeed: 15, proximityMeters: 10 },
    ]
  });

  console.log('Seed completed successfully 🌱');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
