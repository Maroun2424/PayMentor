require("dotenv").config();
const { connectDb } = require("./config/db");
const User = require("./models/User");
const Mission = require("./models/Mission");
const Application = require("./models/Application");
const Review = require("./models/Review");
const SupportMessage = require("./models/SupportMessage");

const demoPassword = "demo123";

async function createUserIfMissing(data) {
  const existing = await User.findOne({ username: data.username });
  if (existing) return existing;
  const user = new User(data);
  await User.register(user, demoPassword);
  return user;
}

async function seed() {
  if (!process.env.MONGO_URI) {
    console.error("Missing MONGO_URI in environment variables");
    process.exit(1);
  }

  await connectDb(process.env.MONGO_URI);

  const company1 = await createUserIfMissing({
    username: "company1",
    role: "COMPANY",
    firstName: "Claire",
    lastName: "Martin",
    companyName: "NovaTech",
    companyDescription: "Editeur SaaS B2B en forte croissance.",
    websiteUrl: "https://novatech.example",
    linkedinUrl: "https://linkedin.com/company/novatech",
  });

  const company2 = await createUserIfMissing({
    username: "company2",
    role: "COMPANY",
    firstName: "Hugo",
    lastName: "Bernard",
    companyName: "BlueLabs",
    companyDescription: "Studio data et IA pour la sante.",
    websiteUrl: "https://bluelabs.example",
    linkedinUrl: "https://linkedin.com/company/bluelabs",
  });

  const freelance1 = await createUserIfMissing({
    username: "freelance1",
    role: "FREELANCE",
    firstName: "Lina",
    lastName: "Dupont",
    headline: "UX/UI Designer",
    skills: ["Figma", "Design System", "Prototypage"],
    bio: "10 ans d'experience en produit et design.",
    dailyRate: 450,
    location: "Paris",
    linkedinUrl: "https://linkedin.com/in/lina-dupont",
    portfolioUrl: "https://lina.design",
    cvUrl: "https://cdn.paymentor.dev/cv-lina.pdf",
    availability: "Disponible",
  });

  const freelance2 = await createUserIfMissing({
    username: "freelance2",
    role: "FREELANCE",
    firstName: "Karim",
    lastName: "Saidi",
    headline: "Fullstack JS",
    skills: ["React", "Node.js", "MongoDB"],
    bio: "Freelance fullstack depuis 5 ans.",
    dailyRate: 520,
    location: "Lyon",
    linkedinUrl: "https://linkedin.com/in/karim-saidi",
    portfolioUrl: "https://karim.dev",
    cvUrl: "https://cdn.paymentor.dev/cv-karim.pdf",
    availability: "Sous 2 semaines",
  });

  const freelance3 = await createUserIfMissing({
    username: "freelance3",
    role: "FREELANCE",
    firstName: "Emma",
    lastName: "Leroy",
    headline: "Data Analyst",
    skills: ["SQL", "PowerBI", "Python"],
    bio: "J'aide les equipes a piloter leurs KPIs.",
    dailyRate: 480,
    location: "Remote",
    linkedinUrl: "https://linkedin.com/in/emma-leroy",
    portfolioUrl: "https://emma-analytics.example",
    cvUrl: "https://cdn.paymentor.dev/cv-emma.pdf",
    availability: "Disponible",
  });

  const missionsData = [
    {
      title: "Refonte landing page",
      description: "Moderniser la landing page et optimiser la conversion.",
      budget: 1200,
      company: company1._id,
    },
    {
      title: "Dashboard KPI",
      description: "Construire un dashboard analytics pour l'equipe sales.",
      budget: 2000,
      company: company1._id,
    },
    {
      title: "Prototype mobile",
      description: "Creer un prototype mobile pour une app de sante.",
      budget: 1500,
      company: company2._id,
    },
    {
      title: "Migration API",
      description: "Migrer l'API Node vers une architecture plus modulaire.",
      budget: 2400,
      company: company2._id,
    },
    {
      title: "Audit UX onboarding",
      description: "Analyser et proposer un onboarding plus fluide.",
      budget: 900,
      company: company1._id,
    },
    {
      title: "Rapports automatiques",
      description: "Mettre en place des rapports automatises hebdo.",
      budget: 1100,
      company: company2._id,
    },
    {
      title: "Design system v1",
      description: "Mettre en place un design system simple.",
      budget: 1800,
      company: company1._id,
    },
    {
      title: "Optimisation base de donnees",
      description: "Optimiser les requetes MongoDB critiques.",
      budget: 2200,
      company: company2._id,
    },
  ];

  const existingMissions = await Mission.find({
    title: { $in: missionsData.map((m) => m.title) },
  });
  const existingTitles = new Set(existingMissions.map((m) => m.title));
  const missionsToCreate = missionsData.filter(
    (m) => !existingTitles.has(m.title)
  );

  const createdMissions = await Mission.insertMany(missionsToCreate);
  const allMissions = [...existingMissions, ...createdMissions];

  const byTitle = (title) => allMissions.find((m) => m.title === title);

  const apps = [
    { mission: byTitle("Refonte landing page"), freelance: freelance1, status: "ACCEPTED" },
    { mission: byTitle("Dashboard KPI"), freelance: freelance2, status: "ACCEPTED" },
    { mission: byTitle("Prototype mobile"), freelance: freelance1, status: "PENDING" },
    { mission: byTitle("Migration API"), freelance: freelance2, status: "PENDING" },
    { mission: byTitle("Optimisation base de donnees"), freelance: freelance3, status: "ACCEPTED" },
  ].filter((item) => item.mission);

  const applicationDocs = [];
  for (const item of apps) {
    try {
      const created = await Application.findOneAndUpdate(
        { mission: item.mission._id, freelance: item.freelance._id },
        { status: item.status },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );
      applicationDocs.push(created);
    } catch (error) {
      if (error?.code !== 11000) {
        console.error("Seed application error", error.message);
      }
    }
  }

  const reviewsData = [
    {
      mission: byTitle("Refonte landing page"),
      company: company1,
      freelance: freelance1,
      rating: 5,
      comment: "Travail tres propre et communication fluide.",
    },
    {
      mission: byTitle("Dashboard KPI"),
      company: company1,
      freelance: freelance2,
      rating: 4,
      comment: "Livraison rapide et dashboard clair.",
    },
    {
      mission: byTitle("Optimisation base de donnees"),
      company: company2,
      freelance: freelance3,
      rating: 5,
      comment: "Audit complet et gains de perf immediats.",
    },
  ].filter((item) => item.mission);

  for (const review of reviewsData) {
    try {
      await Review.create({
        mission: review.mission._id,
        company: review.company._id,
        freelance: review.freelance._id,
        rating: review.rating,
        comment: review.comment,
      });
    } catch (error) {
      if (error?.code !== 11000) {
        console.error("Seed review error", error.message);
      }
    }
  }

  try {
    await SupportMessage.create({
      name: "Demo User",
      email: "demo@paymentor.dev",
      subject: "Acces plateforme",
      message: "Bonjour, comment acceder aux offres publiques ?",
      user: freelance1._id,
    });
    await SupportMessage.create({
      name: "Entreprise Test",
      email: "contact@novatech.example",
      subject: "Publication mission",
      message: "Besoin d'aide pour publier une mission urgente.",
      user: company1._id,
    });
  } catch (error) {
    console.error("Seed support error", error.message);
  }

  console.log("Seed completed");
  process.exit(0);
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
