/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Product {
  id: string;
  name: string;
  category: string;
  tags: string[];
  price: number;
  description: string;
  features: string[];
}

export interface User {
  id: string;
  name: string;
  role: string;
  avatar: string;
  preferredCategories: string[];
}

export interface Interaction {
  userId: string;
  productId: string;
  type: 'view' | 'cart' | 'purchase' | 'rate';
  rating?: number; // 1 to 5 for 'rate'
  timestamp: number;
}

// Initial mock dataset
export const INITIAL_PRODUCTS: Product[] = [
  {
    id: "prod-1",
    name: "Apex Elite Gaming Laptop",
    category: "Electronics",
    tags: ["gaming", "performance", "high-end", "portable", "graphics"],
    price: 1499.99,
    description: "Next-gen gaming power featuring octa-core processing, RTX 4070 graphics, and a 240Hz screen.",
    features: ["16GB VRAM", "1TB NVMe SSD", "RGB Mechanical Keyboard", "Cooling Booster"]
  },
  {
    id: "prod-2",
    name: "ErgoComfort Mechanical Keyboard",
    category: "Office",
    tags: ["ergonomic", "productivity", "office", "mechanical", "customizable"],
    price: 189.99,
    description: "Hot-swappable mechanical switches on a split ergonomic deck for premium posture and silent typing.",
    features: ["Split ortholinear keys", "Brown tactile switches", "Double-shot PBT keycaps", "OLED status screen"]
  },
  {
    id: "prod-3",
    name: "Professional Chef's Damascus Knife",
    category: "Kitchen",
    tags: ["cooking", "chef", "premium", "sharp", "handmade"],
    price: 249.50,
    description: "67-layered Damascus steel blade with a stabilized wood handle. Extremely sharp and perfectly balanced.",
    features: ["60+ Rockwell Hardness", "15-degree double bevel", "Full tang bolster", "Custom mosaic pin"]
  },
  {
    id: "prod-4",
    name: "HyperSonic Air Cushion Running Shoes",
    category: "Fitness",
    tags: ["athletics", "running", "shoes", "comfort", "breathable"],
    price: 129.99,
    description: "Ultra-responsive foam midsole with dynamic carbon fiber plate propulsion for daily high-mileage runs.",
    features: ["Engineered mesh upper", "Responsive stride bounce", "Durable grip outer", "Reflective neon tabs"]
  },
  {
    id: "prod-5",
    name: "Minimalist Dual-Headed Desk Lamp",
    category: "Office",
    tags: ["lighting", "office", "minimalist", "smart", "home-decor"],
    price: 79.99,
    description: "Eye-care LED bar with split wings design, full range color temperature adjustment, and ambient sensor.",
    features: ["No screen glare", "Touch slide dimmer", "Auto-brightness control", "Clamp-on space-saver"]
  },
  {
    id: "prod-6",
    name: "Precision Burr Espresso Machine",
    category: "Kitchen",
    tags: ["cooking", "beverage", "premium", "coffee", "automated"],
    price: 599.99,
    description: "Beans-to-cup convenience with built-in conical metal burr grinder, dual thermoblock, and microfoam wand.",
    features: ["15-bar Italian pump", "PID temperature control", "Auto-dose grinding", "Hands-free milk steamer"]
  },
  {
    id: "prod-7",
    name: "Non-Slip Alignment Yoga Mat",
    category: "Fitness",
    tags: ["athletics", "yoga", "wellness", "grip", "eco-friendly"],
    price: 45.00,
    description: "Natural organic rubber mat featuring laser-etched anatomical body alignment lines to guide your poses.",
    features: ["5mm shock cushioning", "Sanded high-grip finish", "Tear-resistant weave", "100% biodegradable"]
  },
  {
    id: "prod-8",
    name: "Aura ANC Wireless Headphones",
    category: "Electronics",
    tags: ["music", "portable", "comfort", "high-end", "travel"],
    price: 349.99,
    description: "Hybrid active noise cancellation, high-resolution audio codecs, and custom dynamic ambient mode.",
    features: ["50-hour battery life", "LDAC codec support", "Alcantara memory foam caps", "Voice-assistant assist"]
  },
  {
    id: "prod-9",
    name: "Thunderbolt 4 Multi-Port Hub",
    category: "Electronics",
    tags: ["performance", "productivity", "graphics", "office", "high-end"],
    price: 159.00,
    description: "High-speed expander featuring dual 4K display support, SD Card 4.0 slots, and ultra-fast data pass-through.",
    features: ["40Gbps transfers", "90W power delivery", "Aluminum chassis design", "Gigabit Ethernet RJ45"]
  },
  {
    id: "prod-10",
    name: "Single-Origin Organic Coffee Beans",
    category: "Kitchen",
    tags: ["cooking", "beverage", "coffee", "eco-friendly", "handmade"],
    price: 24.99,
    description: "Light-roasted Ethiopia Yirgacheffe coffee beans with delicate floral notes, peach acidity, and jasmine. 12oz.",
    features: ["100% Arabica", "Fair-trade certified", "Small-batch roasted", "Whole beans value bag"]
  }
];

export const INITIAL_USERS: User[] = [
  {
    id: "user-1",
    name: "Alice Vance",
    role: "Senior Software Developer",
    avatar: "👩‍💻",
    preferredCategories: ["Electronics", "Office"]
  },
  {
    id: "user-2",
    name: "Bob Kingston",
    role: "Amateur Triathlete & Runner",
    avatar: "🏃‍♂️",
    preferredCategories: ["Fitness", "Electronics"]
  },
  {
    id: "user-3",
    name: "Claire Dubois",
    role: "Artisan Pastry Intern & Foodie",
    avatar: "👩‍🍳",
    preferredCategories: ["Kitchen", "Office"]
  },
  {
    id: "user-4",
    name: "David Sterling",
    role: "Remote Creative Director",
    avatar: "🎨",
    preferredCategories: ["Office", "Electronics"]
  },
  {
    id: "user-5",
    name: "Emma Watson",
    role: "Casual Baker & Yoga Teacher",
    avatar: "🧘‍♀️",
    preferredCategories: ["Fitness", "Kitchen"]
  }
];

// Seed some initial ratings and views to form a realistic matrix
export const INITIAL_INTERACTIONS: Interaction[] = [
  // Alice rating items she likes (Tech, Office items)
  { userId: "user-1", productId: "prod-1", type: "rate", rating: 5, timestamp: Date.now() - 10000000 },
  { userId: "user-1", productId: "prod-2", type: "rate", rating: 4, timestamp: Date.now() - 9000000 },
  { userId: "user-1", productId: "prod-8", type: "rate", rating: 5, timestamp: Date.now() - 8000000 },
  { userId: "user-1", productId: "prod-9", type: "rate", rating: 4, timestamp: Date.now() - 7000000 },
  { userId: "user-1", productId: "prod-5", type: "view", timestamp: Date.now() - 6500000 },

  // Bob rating fitness items, electronics
  { userId: "user-2", productId: "prod-4", type: "rate", rating: 5, timestamp: Date.now() - 10000000 },
  { userId: "user-2", productId: "prod-7", type: "rate", rating: 4, timestamp: Date.now() - 9000000 },
  { userId: "user-2", productId: "prod-8", type: "rate", rating: 5, timestamp: Date.now() - 8000000 },
  { userId: "user-2", productId: "prod-1", type: "rate", rating: 3, timestamp: Date.now() - 7000000 },
  { userId: "user-2", productId: "prod-10", type: "view", timestamp: Date.now() - 6000000 },

  // Claire rating kitchen and coffee items
  { userId: "user-3", productId: "prod-3", type: "rate", rating: 5, timestamp: Date.now() - 10000000 },
  { userId: "user-3", productId: "prod-6", type: "rate", rating: 5, timestamp: Date.now() - 9000000 },
  { userId: "user-3", productId: "prod-10", type: "rate", rating: 4, timestamp: Date.now() - 8000000 },
  { userId: "user-3", productId: "prod-2", type: "rate", rating: 2, timestamp: Date.now() - 7000000 },

  // David rating tech, smart home-decor
  { userId: "user-4", productId: "prod-1", type: "rate", rating: 4, timestamp: Date.now() - 10000000 },
  { userId: "user-4", productId: "prod-5", type: "rate", rating: 5, timestamp: Date.now() - 9000000 },
  { userId: "user-4", productId: "prod-8", type: "rate", rating: 4, timestamp: Date.now() - 8000000 },
  { userId: "user-4", productId: "prod-2", type: "rate", rating: 5, timestamp: Date.now() - 7000000 },

  // Emma rating yoga mat, single origin coffee, baker essentials
  { userId: "user-5", productId: "prod-7", type: "rate", rating: 5, timestamp: Date.now() - 10000000 },
  { userId: "user-5", productId: "prod-10", type: "rate", rating: 5, timestamp: Date.now() - 9000000 },
  { userId: "user-5", productId: "prod-6", type: "rate", rating: 4, timestamp: Date.now() - 8000000 },
  { userId: "user-5", productId: "prod-4", type: "view", timestamp: Date.now() - 7500000 }
];

// --- VECTOR MATHEMATICS & UTILITIES ---

/**
 * Extract all unique tags across the product list to form our content vocabulary
 */
export function getUniqueTags(products: Product[]): string[] {
  const tagSet = new Set<string>();
  products.forEach(p => p.tags.forEach(t => tagSet.add(t)));
  return Array.from(tagSet);
}

/**
 * Build a simple TF vector for a single product based on the global tags vocabulary
 */
export function getProductVector(product: Product, vocabulary: string[]): number[] {
  const vector = new Array(vocabulary.length).fill(0);
  product.tags.forEach(t => {
    const idx = vocabulary.indexOf(t);
    if (idx !== -1) {
      vector[idx] = 1; // binary term presence
    }
  });

  // Include premium rating weight (slight boost if tag overlaps but simple normalisation is clean)
  return vector;
}

/**
 * Cosine Similarity between two numeric vectors
 */
export function cosineSimilarity(vecA: number[], vecB: number[]): number {
  let dotProduct = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < vecA.length; i++) {
    dotProduct += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }
  if (normA === 0 || normB === 0) return 0;
  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}

// --- ALGORITHM 1: SIMILAR PRODUCTS (CONTENT-BASED PAIRS) ---

export interface SimilarityResult {
  product: Product;
  score: number;
  matchingTags: string[];
}

/**
 * Find other products similar to a selected product using tags and cosine similarity
 */
export function calculateSimilarProducts(
  targetProductId: string,
  products: Product[]
): SimilarityResult[] {
  const vocabulary = getUniqueTags(products);
  const targetProduct = products.find(p => p.id === targetProductId);
  if (!targetProduct) return [];

  const targetVector = getProductVector(targetProduct, vocabulary);

  return products
    .filter(p => p.id !== targetProductId)
    .map(p => {
      const pVector = getProductVector(p, vocabulary);
      const score = cosineSimilarity(targetVector, pVector);
      const matchingTags = targetProduct.tags.filter(t => p.tags.includes(t));
      return {
        product: p,
        score,
        matchingTags
      };
    })
    .sort((a, b) => b.score - a.score);
}

// --- ALGORITHM 2: PERSONALIZED CONTENT-BASED RECOMMENDATIONS ---

export interface RecommendationResult {
  product: Product;
  score: number;
  reason: string;
}

/**
 * Recommend items to a user based on content features.
 * We build a "user preference profile" vector by summing the vectors of products
 * they interacted with, scaled by their ratings or action weightings.
 * Then we score all products using Cosine Similarity against this profile vector.
 */
export function getPersonalizedContentRecommendations(
  userId: string,
  interactions: Interaction[],
  products: Product[]
): RecommendationResult[] {
  const vocabulary = getUniqueTags(products);
  const userInteractions = interactions.filter(i => i.userId === userId);
  
  if (userInteractions.length === 0) {
    // Cold start helper: fallback to default items from user preferences or top listed
    const user = INITIAL_USERS.find(u => u.id === userId);
    return products.map(p => {
      const matchCat = user?.preferredCategories.includes(p.category);
      return {
        product: p,
        score: matchCat ? 0.5 : 0.1,
        reason: matchCat 
          ? `Aligns with your target categories (${p.category})`
          : "Trending item in catalog"
      };
    }).sort((a, b) => b.score - a.score);
  }

  // Build aggregated user preference vector
  const userProfileVector = new Array(vocabulary.length).fill(0);
  let totalWeight = 0;

  userInteractions.forEach(action => {
    const product = products.find(p => p.id === action.productId);
    if (!product) return;

    let weight = 0.5; // default view weight
    if (action.type === 'cart') weight = 1.2;
    if (action.type === 'purchase') weight = 2.0;
    if (action.type === 'rate' && action.rating) {
      // Scale rating (1-5★) so that high rating drives positive vector, low ratings subtract or are 0
      weight = (action.rating - 2.5) * 1.5; 
    }

    const pVector = getProductVector(product, vocabulary);
    for (let i = 0; i < vocabulary.length; i++) {
      userProfileVector[i] += pVector[i] * weight;
    }
    totalWeight += Math.abs(weight);
  });

  // If user profile is empty (all actions cancelled or zeroed), return basic content matching
  if (totalWeight === 0) {
    return products.map(p => ({ product: p, score: 0, reason: "Product in catalog" }));
  }

  // Get list of product IDs user has already purchased or highly rated to avoid recommending them again
  const interactedProductIds = new Set(
    userInteractions
      .filter(i => i.type === 'purchase' || (i.type === 'rate' && (i.rating || 0) >= 4))
      .map(i => i.productId)
  );

  return products
    .filter(p => !interactedProductIds.has(p.id))
    .map(p => {
      const pVector = getProductVector(p, vocabulary);
      const score = cosineSimilarity(userProfileVector, pVector);

      // Identify which interest tags match
      const matchingTags = p.tags.filter((_, idx) => userProfileVector[idx] > 0.1);
      const reason = matchingTags.length > 0 
        ? `Matches your interests in: ${matchingTags.slice(0, 2).join(", ")}`
        : `Strong match under category ${p.category}`;

      return {
        product: p,
        score: Math.max(0, score), // cap negative weights similarity
        reason
      };
    })
    .sort((a, b) => b.score - a.score);
}

// --- ALGORITHM 3: USER COLLABORATIVE FILTERING ---

export interface CollaborativeResult {
  product: Product;
  predictedRating: number;
  explanation: string;
}

/**
 * Recommends items based on User-User Collaborative Filtering.
 * Finds similar users by computing cosine similarity of their rating arrays,
 * and makes ratings predictions for items the target user hasn't rated.
 */
export function getCollaborativeRecommendations(
  userId: string,
  interactions: Interaction[],
  products: Product[],
  users: User[]
): CollaborativeResult[] {
  // Construct rating grid matrix for utility calculations
  // Users x Products
  const ratingMatrix: { [uId: string]: { [pId: string]: number } } = {};
  
  users.forEach(u => {
    ratingMatrix[u.id] = {};
  });

  // Populate interactions (purchase = implicitly 4.5, cart = 3.5, rates = numerical rating value)
  interactions.forEach(action => {
    let score = 0;
    if (action.type === 'rate' && action.rating) {
      score = action.rating;
    } else if (action.type === 'purchase') {
      score = 4.8;
    } else if (action.type === 'cart') {
      score = 3.8;
    } else if (action.type === 'view') {
      score = 2.0;
    }

    // Capture highest interaction value
    const curVal = ratingMatrix[action.userId]?.[action.productId] || 0;
    if (score > curVal && ratingMatrix[action.userId]) {
      ratingMatrix[action.userId][action.productId] = score;
    }
  });

  // Calculate average rating of target user & all users
  const getAverageRating = (uId: string): number => {
    const ratings = Object.values(ratingMatrix[uId] || {});
    if (ratings.length === 0) return 3.0; // neutral prior
    return ratings.reduce((sum, r) => sum + r, 0) / ratings.length;
  };

  const targetUserAvg = getAverageRating(userId);

  // Calculate Cosine Similarity between target user and every other user
  const peerIdentities = users.filter(u => u.id !== userId);
  const peerWeights: { [peerId: string]: number } = {};

  peerIdentities.forEach(peer => {
    // Match common rating products
    let dotProduct = 0;
    let normTarget = 0;
    let normPeer = 0;

    products.forEach(p => {
      const ratingTarget = ratingMatrix[userId]?.[p.id] || 0;
      const ratingPeer = ratingMatrix[peer.id]?.[p.id] || 0;

      dotProduct += ratingTarget * ratingPeer;
      normTarget += ratingTarget * ratingTarget;
      normPeer += ratingPeer * ratingPeer;
    });

    if (normTarget === 0 || normPeer === 0) {
      peerWeights[peer.id] = 0;
    } else {
      peerWeights[peer.id] = dotProduct / (Math.sqrt(normTarget) * Math.sqrt(normPeer));
    }
  });

  // Predict values for products that the user has NOT purchased/highly rated yet
  const unratedProducts = products.filter(p => {
    const targetRating = ratingMatrix[userId]?.[p.id] || 0;
    return targetRating < 4.0; // look for discovery recommendation candidates
  });

  const results: CollaborativeResult[] = unratedProducts.map(product => {
    let numerator = 0;
    let denominator = 0;
    let supportUsers: string[] = [];

    peerIdentities.forEach(peer => {
      const weight = peerWeights[peer.id];
      const peerRating = ratingMatrix[peer.id]?.[product.id] || 0;

      if (weight > 0 && peerRating > 0) {
        // Standard user collaborative predictive rating deviation offset formula
        // Predict(u, p) = Avg_u + Sum(Sim_u,v * (Rating_v,p - Avg_v)) / Sum(|Sim_u,v|)
        const peerAvg = getAverageRating(peer.id);
        numerator += weight * (peerRating - peerAvg);
        denominator += Math.abs(weight);
        supportUsers.push(peer.name);
      }
    });

    let predictedRating = targetUserAvg;
    if (denominator > 0) {
      predictedRating += numerator / denominator;
    }

    // Constraint prediction range to fits 1-5 limits
    predictedRating = Math.max(1, Math.min(5, predictedRating));

    let explanation = "";
    if (supportUsers.length > 0) {
      const topPeerRef = peerIdentities
        .filter(u => peerWeights[u.id] > 0.1)
        .sort((a,b) => peerWeights[b.id] - peerWeights[a.id])[0];
      explanation = topPeerRef 
        ? `Highly recommended because your shopping style shares a ${(peerWeights[topPeerRef.id] * 100).toFixed(0)}% taste overlap with ${topPeerRef.name}.`
        : `Recommended by similar shoppers.`;
    } else {
      explanation = `Matched based on baseline preferences of community members.`;
    }

    return {
      product,
      predictedRating,
      explanation
    };
  });

  return results.sort((a, b) => b.predictedRating - a.predictedRating);
}

// --- BEHAVIOR ANALYSIS ---
export interface BehaviorSummary {
  totalClicks: number;
  totalPurchases: number;
  averageRating: number;
  categoryHeat: { [catName: string]: number };
}

export function computeBehaviorMetrics(userId: string, interactions: Interaction[]): BehaviorSummary {
  const userInterActions = interactions.filter(i => i.userId === userId);
  let totalClicks = 0;
  let totalPurchases = 0;
  let ratingSum = 0;
  let ratingCount = 0;
  const categoryHeat: { [catName: string]: number } = {};

  userInterActions.forEach(action => {
    if (action.type === 'view') totalClicks++;
    if (action.type === 'purchase') totalPurchases++;
    if (action.type === 'rate' && action.rating) {
      ratingSum += action.rating;
      ratingCount++;
    }

    // Map categories of interacted products
    const sampleProduct = INITIAL_PRODUCTS.find(p => p.id === action.productId);
    if (sampleProduct) {
      categoryHeat[sampleProduct.category] = (categoryHeat[sampleProduct.category] || 0) + 1;
    }
  });

  return {
    totalClicks,
    totalPurchases,
    averageRating: ratingCount > 0 ? Number((ratingSum / ratingCount).toFixed(1)) : 0,
    categoryHeat
  };
}
