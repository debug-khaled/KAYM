import pg from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import { count } from "drizzle-orm";
import { categoriesTable } from "./schema/categories.js";
import { storesTable } from "./schema/stores.js";
import { productsTable } from "./schema/products.js";
import { storeListingsTable } from "./schema/storeListings.js";
import { dealsTable } from "./schema/deals.js";
import { buildsTable, buildComponentsTable } from "./schema/builds.js";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL is not set. Load .env first.");
}

const pool = new pg.Pool({ connectionString });
const db = drizzle(pool);

async function seed() {
  const [{ value: existingCategories }] = await db
    .select({ value: count() })
    .from(categoriesTable);

  if (existingCategories > 0) {
    console.log("Database already seeded — skipping.");
    return;
  }

  console.log("Seeding categories...");
  await db.insert(categoriesTable).values([
    { name: "GPUs", slug: "gpu", description: "Graphics cards for gaming and AI", icon: "monitor", productCount: 3 },
    { name: "CPUs", slug: "cpu", description: "Desktop processors", icon: "cpu", productCount: 3 },
    { name: "Laptops", slug: "laptop", description: "Gaming and student laptops", icon: "laptop", productCount: 2 },
    { name: "Memory (RAM)", slug: "ram", description: "DDR5 desktop memory kits", icon: "memory-stick", productCount: 2 },
    { name: "Storage (SSD)", slug: "storage", description: "NVMe solid-state drives", icon: "hard-drive", productCount: 2 },
  ]);

  console.log("Seeding stores...");
  const stores = await db
    .insert(storesTable)
    .values([
      {
        name: "Amazon US",
        country: "United States",
        region: "North America",
        currency: "USD",
        logoUrl: null,
        websiteUrl: "https://www.amazon.com",
        productCount: 12,
      },
      {
        name: "Newegg",
        country: "United States",
        region: "North America",
        currency: "USD",
        logoUrl: null,
        websiteUrl: "https://www.newegg.com",
        productCount: 10,
      },
      {
        name: "City Center Jordan",
        country: "Jordan",
        region: "Middle East",
        currency: "JOD",
        logoUrl: null,
        websiteUrl: "https://citycenter.jo",
        productCount: 6,
      },
    ])
    .returning();

  const [amazon, newegg, cityCenter] = stores;

  console.log("Seeding products...");
  const products = await db
    .insert(productsTable)
    .values([
      {
        name: "NVIDIA GeForce RTX 4070 Super",
        brand: "NVIDIA",
        category: "GPUs",
        categorySlug: "gpu",
        imageUrl: null,
        description: "Strong 1440p gaming GPU with DLSS 3 and 12GB GDDR6X memory.",
        specs: { vram: "12GB GDDR6X", boostClock: "2475 MHz", tdp: "220W", interface: "PCIe 4.0 x16" },
        rating: "4.8",
      },
      {
        name: "AMD Radeon RX 7800 XT",
        brand: "AMD",
        category: "GPUs",
        categorySlug: "gpu",
        imageUrl: null,
        description: "High-value 1440p card with 16GB VRAM for modern AAA titles.",
        specs: { vram: "16GB GDDR6", boostClock: "2430 MHz", tdp: "263W", interface: "PCIe 4.0 x16" },
        rating: "4.7",
      },
      {
        name: "NVIDIA GeForce RTX 4090",
        brand: "NVIDIA",
        category: "GPUs",
        categorySlug: "gpu",
        imageUrl: null,
        description: "Flagship 4K gaming and workstation GPU with 24GB GDDR6X.",
        specs: { vram: "24GB GDDR6X", boostClock: "2520 MHz", tdp: "450W", interface: "PCIe 4.0 x16" },
        rating: "4.9",
      },
      {
        name: "AMD Ryzen 7 7800X3D",
        brand: "AMD",
        category: "CPUs",
        categorySlug: "cpu",
        imageUrl: null,
        description: "8-core gaming CPU with 3D V-Cache for top frame rates.",
        specs: { cores: 8, threads: 16, socket: "AM5", boostClock: "5.0 GHz", tdp: "120W" },
        rating: "4.9",
      },
      {
        name: "AMD Ryzen 5 7600X",
        brand: "AMD",
        category: "CPUs",
        categorySlug: "cpu",
        imageUrl: null,
        description: "Balanced 6-core AM5 processor for mid-range gaming PCs.",
        specs: { cores: 6, threads: 12, socket: "AM5", boostClock: "5.3 GHz", tdp: "105W" },
        rating: "4.6",
      },
      {
        name: "Intel Core i7-14700K",
        brand: "Intel",
        category: "CPUs",
        categorySlug: "cpu",
        imageUrl: null,
        description: "20-core hybrid processor built for gaming and heavy multitasking.",
        specs: { cores: 20, threads: 28, socket: "LGA1700", boostClock: "5.6 GHz", tdp: "125W" },
        rating: "4.7",
      },
      {
        name: "Lenovo ThinkPad E16 Gen 2",
        brand: "Lenovo",
        category: "Laptops",
        categorySlug: "laptop",
        imageUrl: null,
        description: "Reliable 16-inch laptop well-suited for CS/IT students and coding.",
        specs: { cpu: "Intel Core Ultra 5", ram: "16GB DDR5", storage: "512GB NVMe", display: "16\" FHD+" },
        rating: "4.6",
      },
      {
        name: "ASUS ROG Zephyrus G14",
        brand: "ASUS",
        category: "Laptops",
        categorySlug: "laptop",
        imageUrl: null,
        description: "Compact OLED gaming and creator laptop with strong battery life.",
        specs: { cpu: "Ryzen 9 8945HS", gpu: "RTX 4060", ram: "16GB LPDDR5X", storage: "1TB NVMe", display: "14\" OLED" },
        rating: "4.8",
      },
      {
        name: "Corsair Vengeance 32GB DDR5-6000",
        brand: "Corsair",
        category: "Memory (RAM)",
        categorySlug: "ram",
        imageUrl: null,
        description: "Dual-channel 2x16GB DDR5 kit tuned for modern AM5/LGA1700 builds.",
        specs: { capacity: "32GB (2x16GB)", speed: "6000 MT/s", latency: "CL30", type: "DDR5" },
        rating: "4.8",
      },
      {
        name: "G.Skill Ripjaws S5 32GB DDR5-5600",
        brand: "G.Skill",
        category: "Memory (RAM)",
        categorySlug: "ram",
        imageUrl: null,
        description: "Low-profile DDR5 memory kit for compact air-cooled builds.",
        specs: { capacity: "32GB (2x16GB)", speed: "5600 MT/s", latency: "CL36", type: "DDR5" },
        rating: "4.5",
      },
      {
        name: "Samsung 990 Pro 2TB NVMe SSD",
        brand: "Samsung",
        category: "Storage (SSD)",
        categorySlug: "storage",
        imageUrl: null,
        description: "High-speed PCIe 4.0 NVMe SSD for fast game loads and dev workflows.",
        specs: { capacity: "2TB", interface: "PCIe 4.0 x4", readSpeed: "7450 MB/s", writeSpeed: "6900 MB/s" },
        rating: "4.9",
      },
      {
        name: "WD Black SN770 1TB NVMe SSD",
        brand: "Western Digital",
        category: "Storage (SSD)",
        categorySlug: "storage",
        imageUrl: null,
        description: "Dependable budget-friendly PCIe 4.0 boot drive.",
        specs: { capacity: "1TB", interface: "PCIe 4.0 x4", readSpeed: "5150 MB/s", writeSpeed: "4900 MB/s" },
        rating: "4.7",
      },
    ])
    .returning();

  const byName = new Map(products.map((p) => [p.name, p]));
  const rtx4070s = byName.get("NVIDIA GeForce RTX 4070 Super")!;
  const rx7800xt = byName.get("AMD Radeon RX 7800 XT")!;
  const rtx4090 = byName.get("NVIDIA GeForce RTX 4090")!;
  const r7800x3d = byName.get("AMD Ryzen 7 7800X3D")!;
  const r7600x = byName.get("AMD Ryzen 5 7600X")!;
  const i7 = byName.get("Intel Core i7-14700K")!;
  const thinkpad = byName.get("Lenovo ThinkPad E16 Gen 2")!;
  const g14 = byName.get("ASUS ROG Zephyrus G14")!;
  const corsairRam = byName.get("Corsair Vengeance 32GB DDR5-6000")!;
  const gskillRam = byName.get("G.Skill Ripjaws S5 32GB DDR5-5600")!;
  const samsungSsd = byName.get("Samsung 990 Pro 2TB NVMe SSD")!;
  const wdSsd = byName.get("WD Black SN770 1TB NVMe SSD")!;

  console.log("Seeding store listings...");
  await db.insert(storeListingsTable).values([
    { productId: rtx4070s.id, storeId: amazon.id, storeName: amazon.name, storeCountry: amazon.country, storeRegion: amazon.region, price: "599.99", currency: "USD", priceUsd: "599.99", inStock: true, productUrl: "https://www.amazon.com" },
    { productId: rtx4070s.id, storeId: newegg.id, storeName: newegg.name, storeCountry: newegg.country, storeRegion: newegg.region, price: "589.99", currency: "USD", priceUsd: "589.99", inStock: true, productUrl: "https://www.newegg.com" },
    { productId: rx7800xt.id, storeId: newegg.id, storeName: newegg.name, storeCountry: newegg.country, storeRegion: newegg.region, price: "489.99", currency: "USD", priceUsd: "489.99", inStock: true, productUrl: "https://www.newegg.com" },
    { productId: rtx4090.id, storeId: amazon.id, storeName: amazon.name, storeCountry: amazon.country, storeRegion: amazon.region, price: "1799.99", currency: "USD", priceUsd: "1799.99", inStock: true, productUrl: "https://www.amazon.com" },
    { productId: r7800x3d.id, storeId: amazon.id, storeName: amazon.name, storeCountry: amazon.country, storeRegion: amazon.region, price: "399.00", currency: "USD", priceUsd: "399.00", inStock: true, productUrl: "https://www.amazon.com" },
    { productId: r7600x.id, storeId: newegg.id, storeName: newegg.name, storeCountry: newegg.country, storeRegion: newegg.region, price: "199.99", currency: "USD", priceUsd: "199.99", inStock: true, productUrl: "https://www.newegg.com" },
    { productId: i7.id, storeId: amazon.id, storeName: amazon.name, storeCountry: amazon.country, storeRegion: amazon.region, price: "369.99", currency: "USD", priceUsd: "369.99", inStock: true, productUrl: "https://www.amazon.com" },
    { productId: thinkpad.id, storeId: cityCenter.id, storeName: cityCenter.name, storeCountry: cityCenter.country, storeRegion: cityCenter.region, price: "560.00", currency: "JOD", priceUsd: "789.00", inStock: true, productUrl: "https://citycenter.jo" },
    { productId: g14.id, storeId: amazon.id, storeName: amazon.name, storeCountry: amazon.country, storeRegion: amazon.region, price: "1399.99", currency: "USD", priceUsd: "1399.99", inStock: true, productUrl: "https://www.amazon.com" },
    { productId: corsairRam.id, storeId: newegg.id, storeName: newegg.name, storeCountry: newegg.country, storeRegion: newegg.region, price: "104.99", currency: "USD", priceUsd: "104.99", inStock: true, productUrl: "https://www.newegg.com" },
    { productId: gskillRam.id, storeId: amazon.id, storeName: amazon.name, storeCountry: amazon.country, storeRegion: amazon.region, price: "84.99", currency: "USD", priceUsd: "84.99", inStock: true, productUrl: "https://www.amazon.com" },
    { productId: samsungSsd.id, storeId: amazon.id, storeName: amazon.name, storeCountry: amazon.country, storeRegion: amazon.region, price: "159.99", currency: "USD", priceUsd: "159.99", inStock: true, productUrl: "https://www.amazon.com" },
    { productId: wdSsd.id, storeId: cityCenter.id, storeName: cityCenter.name, storeCountry: cityCenter.country, storeRegion: cityCenter.region, price: "56.00", currency: "JOD", priceUsd: "79.00", inStock: true, productUrl: "https://citycenter.jo" },
  ]);

  console.log("Seeding deals...");
  const nextWeek = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  await db.insert(dealsTable).values([
    {
      productId: rx7800xt.id,
      storeName: newegg.name,
      storeCountry: newegg.country,
      originalPriceUsd: "549.99",
      salePriceUsd: "489.99",
      discountPercent: "10.91",
      productUrl: "https://www.newegg.com",
      expiresAt: nextWeek,
    },
    {
      productId: r7600x.id,
      storeName: newegg.name,
      storeCountry: newegg.country,
      originalPriceUsd: "249.99",
      salePriceUsd: "199.99",
      discountPercent: "20.00",
      productUrl: "https://www.newegg.com",
      expiresAt: nextWeek,
    },
    {
      productId: samsungSsd.id,
      storeName: amazon.name,
      storeCountry: amazon.country,
      originalPriceUsd: "199.99",
      salePriceUsd: "159.99",
      discountPercent: "20.00",
      productUrl: "https://www.amazon.com",
      expiresAt: nextWeek,
    },
  ]);

  console.log("Seeding builds...");
  const [build1, build2] = await db
    .insert(buildsTable)
    .values([
      {
        name: "1440p Gaming Value Build",
        useCase: "Gaming",
        budgetLabel: "Mid-Range ($850 core)",
        totalPriceUsd: "853.97",
        description: "Smooth 1440p gaming core built around the RX 7800 XT and Ryzen 5 7600X.",
        componentIds: [r7600x.id, rx7800xt.id, gskillRam.id, wdSsd.id],
      },
      {
        name: "Enthusiast Gaming & Dev Core",
        useCase: "Gaming & Engineering",
        budgetLabel: "High-End ($1,250 core)",
        totalPriceUsd: "1253.97",
        description: "High-refresh 1440p gaming and fast compile times with Ryzen 7 7800X3D and RTX 4070 Super.",
        componentIds: [r7800x3d.id, rtx4070s.id, corsairRam.id, samsungSsd.id],
      },
    ])
    .returning();

  await db.insert(buildComponentsTable).values([
    { buildId: build1.id, role: "CPU", productId: r7600x.id, priceUsd: "199.99" },
    { buildId: build1.id, role: "GPU", productId: rx7800xt.id, priceUsd: "489.99" },
    { buildId: build1.id, role: "RAM", productId: gskillRam.id, priceUsd: "84.99" },
    { buildId: build1.id, role: "Storage", productId: wdSsd.id, priceUsd: "79.00" },
    { buildId: build2.id, role: "CPU", productId: r7800x3d.id, priceUsd: "399.00" },
    { buildId: build2.id, role: "GPU", productId: rtx4070s.id, priceUsd: "589.99" },
    { buildId: build2.id, role: "RAM", productId: corsairRam.id, priceUsd: "104.99" },
    { buildId: build2.id, role: "Storage", productId: samsungSsd.id, priceUsd: "159.99" },
  ]);

  console.log("Seed completed successfully.");
}

seed()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await pool.end();
  });