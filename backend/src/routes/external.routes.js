const express = require("express");
const fetch = require("node-fetch");
const { fetchExampleProduct } = require("../services/external.service");

const router = express.Router();

const cache = new Map();
const CACHE_TTL_MS = 10 * 60 * 1000;

async function fetchFromExchangeHost(base, symbols) {
  const url = `https://api.exchangerate.host/latest?base=${encodeURIComponent(
    base
  )}&symbols=${symbols}`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error("exchange host unavailable");
  }
  const data = await response.json();
  if (!data || !data.rates) {
    throw new Error("invalid exchange host response");
  }
  return {
    base: data.base || base,
    date: data.date || null,
    rates: data.rates,
  };
}

async function fetchFromFrankfurter(base, symbols) {
  const url = `https://api.frankfurter.app/latest?from=${encodeURIComponent(
    base
  )}&to=${symbols}`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error("frankfurter unavailable");
  }
  const data = await response.json();
  if (!data || !data.rates) {
    throw new Error("invalid frankfurter response");
  }
  return {
    base: data.base || base,
    date: data.date || null,
    rates: data.rates,
  };
}

router.get("/rates", async (req, res) => {
  const base = req.query.base || "EUR";
  const symbols = "USD,GBP";
  const cacheKey = base.toUpperCase();
  const cached = cache.get(cacheKey);
  const now = Date.now();

  if (cached && cached.expiresAt > now) {
    return res.json(cached.data);
  }

  try {
    const data = await fetchFromExchangeHost(base, symbols);
    cache.set(cacheKey, { data, expiresAt: now + CACHE_TTL_MS });
    return res.json(data);
  } catch (error) {
    try {
      const data = await fetchFromFrankfurter(base, symbols);
      cache.set(cacheKey, { data, expiresAt: now + CACHE_TTL_MS });
      return res.json(data);
    } catch (fallbackError) {
      if (cached && cached.data) {
        return res.json(cached.data);
      }
      return res.status(502).json({ message: "External API unavailable" });
    }
  }
});

router.get("/example", async (req, res) => {
  try {
    const data = await fetchExampleProduct();
    return res.json({ source: "dummyjson", data });
  } catch (error) {
    return res
      .status(502)
      .json({ message: "External example API unavailable" });
  }
});

module.exports = router;
