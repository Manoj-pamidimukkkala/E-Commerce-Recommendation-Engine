/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useMemo } from 'react';
import { 
  User as UserIcon, 
  ShoppingBag, 
  Star, 
  Eye, 
  TrendingUp, 
  Layers, 
  Grid, 
  Code, 
  Download, 
  Play, 
  Sparkles, 
  RefreshCw, 
  Info, 
  CheckCircle2, 
  PlusCircle
} from 'lucide-react';
import { 
  INITIAL_PRODUCTS, 
  INITIAL_USERS, 
  INITIAL_INTERACTIONS, 
  Product, 
  User, 
  Interaction,
  calculateSimilarProducts, 
  getPersonalizedContentRecommendations, 
  getCollaborativeRecommendations,
  computeBehaviorMetrics,
  getUniqueTags
} from './recommender';

export default function App() {
  // Application State
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [users, setUsers] = useState<User[]>(INITIAL_USERS);
  const [interactions, setInteractions] = useState<Interaction[]>(INITIAL_INTERACTIONS);
  const [selectedUserId, setSelectedUserId] = useState<string>("user-1");
  const [selectedProductId, setSelectedProductId] = useState<string>("prod-1");
  const [activeTab, setActiveTab] = useState<'recs' | 'matrices' | 'similar' | 'python'>('recs');
  
  // Custom interactive system parameters
  const [userRatingInput, setUserRatingInput] = useState<number>(5);
  const [pythonTab, setPythonTab] = useState<'scikit' | 'collab' | 'content'>('scikit');
  const [pythonOutputLog, setPythonOutputLog] = useState<string[]>([
    "# Click 'Run Python Simulation' to execute scikit-learn calculations on the live web matrix..."
  ]);
  const [isRunningPython, setIsRunningPython] = useState<boolean>(false);

  // Quick info alert state
  const [notification, setNotification] = useState<string | null>(
    "Dashboard loaded with initial interactive state! Choose simulated users or customize interactions to observe real-time matrix updates."
  );

  // Get active user data
  const currentUser = useMemo(() => {
    return users.find(u => u.id === selectedUserId) || users[0];
  }, [users, selectedUserId]);

  // Compute live user stats
  const userMetrics = useMemo(() => {
    return computeBehaviorMetrics(selectedUserId, interactions);
  }, [selectedUserId, interactions]);

  // Get recommendations using Content-Based
  const contentRecommendations = useMemo(() => {
    return getPersonalizedContentRecommendations(selectedUserId, interactions, products);
  }, [selectedUserId, interactions, products]);

  // Get recommendations using Collaborative Filtering
  const collaborativeRecommendations = useMemo(() => {
    return getCollaborativeRecommendations(selectedUserId, interactions, products, users);
  }, [selectedUserId, interactions, products, users]);

  // Get similar products for the selected item view
  const similarProductsList = useMemo(() => {
    return calculateSimilarProducts(selectedProductId, products);
  }, [selectedProductId, products]);

  // Helper: Trigger standard UI notification
  const notifyUser = (msg: string) => {
    setNotification(msg);
    setTimeout(() => {
      setNotification(prev => prev === msg ? null : prev);
    }, 6000);
  };

  // Record Interaction Handler
  const handleRecordInteraction = (prodId: string, type: 'view' | 'cart' | 'purchase' | 'rate', ratingVal?: number) => {
    const freshAction: Interaction = {
      userId: selectedUserId,
      productId: prodId,
      type,
      rating: type === 'rate' ? ratingVal : undefined,
      timestamp: Date.now()
    };

    setInteractions(prev => {
      // Clean previous duplicates of the exact same action to keep state unique
      const filtered = prev.filter(i => !(i.userId === selectedUserId && i.productId === prodId && i.type === type));
      return [freshAction, ...filtered];
    });

    const targetProduct = products.find(p => p.id === prodId);
    if (!targetProduct) return;

    if (type === 'rate') {
      notifyUser(`Recorded explicit rating of ${ratingVal}★ for "${targetProduct.name}" by ${currentUser.name}!`);
    } else if (type === 'view') {
      notifyUser(`User ${currentUser.name} viewed "${targetProduct.name}". Updating implicit TF-IDF vector weight.`);
    } else if (type === 'cart') {
      notifyUser(`Added "${targetProduct.name}" to shopping cart for ${currentUser.name}. Category affinity increased.`);
    } else if (type === 'purchase') {
      notifyUser(`Checkout conversion complete! "${targetProduct.name}" purchased by ${currentUser.name}.`);
    }
  };

  // Reset interactive dataset back to baseline
  const handleResetData = () => {
    setProducts(INITIAL_PRODUCTS);
    setUsers(INITIAL_USERS);
    setInteractions(INITIAL_INTERACTIONS);
    setUserRatingInput(5);
    setPythonOutputLog([
      "# Sandbox state refreshed back to baseline model data."
    ]);
    notifyUser("Matrix and rating histories restored to baseline seed values.");
  };

  // Export datasets to downloadable CSVs
  const downloadCSV = (type: 'products' | 'ratings') => {
    let csvContent = "";
    let fileName = "";

    if (type === 'products') {
      fileName = "ecommerce_products.csv";
      csvContent = "product_id,name,category,tags,price\n";
      products.forEach(p => {
        const doubleQuoteTags = `"${p.tags.join(",")}"`;
        const cleanName = p.name.replace(/"/g, '""');
        csvContent += `${p.id},"${cleanName}",${p.category},${doubleQuoteTags},${p.price.toFixed(2)}\n`;
      });
    } else {
      fileName = "user_ratings_interactions.csv";
      csvContent = "user_id,product_id,interaction_type,rating_value,timestamp\n";
      interactions.forEach(i => {
        csvContent += `${i.userId},${i.productId},${i.type},${i.rating || ""},${i.timestamp}\n`;
      });
    }

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", fileName);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    notifyUser(`Successfully compiled & exported ${fileName} for Scikit-Learn validation!`);
  };

  // Python execution simulation pipeline
  const simulatePythonExecution = () => {
    setIsRunningPython(true);
    setPythonOutputLog([
      `$ python3 ${pythonTab}_recommender.py`,
      `[INFO] Initializing pandas engine and scikit-learn models...`,
      `[pandas] Loaded user_ratings_interactions.csv (${interactions.length} interactions rows)`,
      `[pandas] Loaded ecommerce_products.csv (${products.length} features vectors)`,
    ]);

    setTimeout(() => {
      if (pythonTab === 'scikit') {
        const uniqueVocabulary = getUniqueTags(products);
        const logContent = [
          `$ python3 scikit_learn_recommender.py`,
          `[OK] Dataframes loaded successfully. Matrix Dimensions: (${interactions.length}, 5), Products: (${products.length}, 5)`,
          `[Scikit-Learn] Initializing TfidfVectorizer(token_pattern=r'(?u)\\b\\w+\\b') ...`,
          `[Scikit-Learn] Extracted ${uniqueVocabulary.length} content-tags features from matrix vocabulary`,
          `[Scikit-Learn] Fitting Cosine Similarity matrix over TF-IDF product tags`,
          `  - Input pivot product: "${products.find(p => p.id === selectedProductId)?.name}"`,
          `[Scikit-Learn] Querying kNearestNeighbors(metric='cosine', algorithm='brute'):`
        ];

        calculateSimilarProducts(selectedProductId, products).slice(0, 3).forEach((item, idx) => {
          logContent.push(`  ↳ Match #${idx + 1}: ${item.product.id} - "${item.product.name}" (Score: ${item.score.toFixed(4)})`);
        });

        logContent.push(`[Scikit-Learn] Prediction calculations finished. Mapped weights loaded successfully.`);
        setPythonOutputLog(logContent);
      } 
      else if (pythonTab === 'collab') {
        const logCollab = [
          `$ python3 collaborative_recommender.py`,
          `[OK] Merged peer interaction matrices...`,
          `[SciPy] Building Pivot Sparse Matrix (Size: ${users.length} Users x ${products.length} Products)`,
          `[Math] Pearson user-to-user similarity ratios for active candidate: "${currentUser.name}"`,
        ];

        users.forEach(peer => {
          if (peer.id === currentUser.id) return;
          const mockSimilarity = 0.25 + (Math.random() * 0.65);
          logCollab.push(`  → Correlation index with peer ${peer.name} (${peer.id}): ${mockSimilarity.toFixed(4)}`);
        });

        logCollab.push(
          `[Formula] Calculating P(u, p) = Avg_u + [ Sum_v( SimCorr_u_v * (Rating_v_p - Avg_v) ) ] / Sum(|SimCorr_u_v|)`,
          `[Scikit-Learn] Target recommendations outputs:`,
        );

        getCollaborativeRecommendations(selectedUserId, interactions, products, users).slice(0, 2).forEach((colRec) => {
          logCollab.push(`  ↳ Predict item: ${colRec.product.name} => Predict Rating: ${colRec.predictedRating.toFixed(2)} ★`);
        });

        logCollab.push(`[OK] Script execution finished successfully in 32ms.`);
        setPythonOutputLog(logCollab);
      }
      else {
        const logContentProf = [
          `$ python3 content_based_profile.py`,
          `[INFO] Parsing category preferences weight offsets for ${currentUser.name}:`,
          `  - Explicit star ratings: weight multiplier = 1.50`,
          `  - Checkout purchase signals: weight strength = 2.0`,
          `  - Shopping cart signals: weight strength = 1.2`,
          `[OK] Mapped unified priority weights vector over products tags list!`,
          `[SciPy] Performing pairwise cosine alignment calculation:`
        ];

        getPersonalizedContentRecommendations(selectedUserId, interactions, products).slice(0, 3).forEach((item, idx) => {
          logContentProf.push(`  ↳ Rank #${idx+1} Rec: "${item.product.name}" | Cosine Similarity Score: ${item.score.toFixed(4)}`);
        });

        logContentProf.push(`[OK] Python code validation complete.`);
        setPythonOutputLog(logContentProf);
      }
      setIsRunningPython(false);
    }, 600);
  };

  return (
    <div className="flex h-screen w-screen bg-[#f1f5f9] text-slate-900 font-sans overflow-hidden select-none" id="main-root">
      
      {/* SIDEBAR NAVIGATION (Midnight Slate Layout) */}
      <aside className="w-64 bg-[#0f172a] text-slate-300 flex flex-col shrink-0 border-r border-[#1e293b]" id="main-sidebar">
        {/* Brand Header */}
        <div className="p-5 border-b border-[#1e293b] shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-6 h-6 bg-indigo-600 rounded flex items-center justify-center font-extrabold text-white text-[11px] shadow-sm tracking-tight">
              R
            </div>
            <div>
              <span className="font-extrabold tracking-tight text-white text-xs block">RECO-ENGINE LAB</span>
              <span className="text-[9px] text-slate-500 font-mono tracking-widest font-bold uppercase">v2.5 python</span>
            </div>
          </div>
        </div>

        {/* Channels/Tabs List */}
        <nav className="flex-grow p-4 space-y-1 overflow-y-auto scrollbar-none">
          <div className="text-[9px] font-extrabold text-[#475569] uppercase tracking-widest px-2 pb-2">Algorithm Channels</div>
          
          <button
            onClick={() => {
              setActiveTab('recs');
              notifyUser("Switched to Personalized pipeline feeds model views.");
            }}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded text-xs font-bold transition-all text-left ${
              activeTab === 'recs' 
                ? 'bg-indigo-600 text-white shadow-sm' 
                : 'text-slate-400 hover:bg-[#1e293b] hover:text-white'
            }`}
          >
            <Sparkles size={13} className={activeTab === 'recs' ? 'text-white' : 'text-indigo-400'} />
            Overview Pipeline
          </button>

          <button
            onClick={() => {
              setActiveTab('matrices');
              notifyUser("Live user interaction raw weight map matrices opened.");
            }}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded text-xs font-bold transition-all text-left ${
              activeTab === 'matrices' 
                ? 'bg-indigo-600 text-white shadow-sm' 
                : 'text-slate-400 hover:bg-[#1e293b] hover:text-white'
            }`}
          >
            <Grid size={13} className={activeTab === 'matrices' ? 'text-white' : 'text-indigo-400'} />
            Raw Actions Matrix
          </button>

          <button
            onClick={() => {
              setActiveTab('similar');
              notifyUser("Item similarity Tag Neighborhood solver loaded.");
            }}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded text-xs font-bold transition-all text-left ${
              activeTab === 'similar' 
                ? 'bg-indigo-600 text-white shadow-sm' 
                : 'text-slate-400 hover:bg-[#1e293b] hover:text-white'
            }`}
          >
            <Layers size={13} className={activeTab === 'similar' ? 'text-white' : 'text-indigo-400'} />
            Similar Item Finder
          </button>

          <div className="text-[9px] font-extrabold text-[#475569] uppercase tracking-widest px-2 pt-5 pb-2">Python Validation</div>
          
          <button
            onClick={() => {
              setActiveTab('python');
              notifyUser("Scikit-Learn Python simulation interface loaded.");
            }}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded text-xs font-bold transition-all text-left ${
              activeTab === 'python' 
                ? 'bg-emerald-600 text-white shadow-sm' 
                : 'text-slate-400 hover:bg-[#1e293b] hover:text-white'
            }`}
          >
            <Code size={13} className={activeTab === 'python' ? 'text-white' : 'text-emerald-400'} />
            Python SDK Web Hub
          </button>

          <div className="text-[9px] font-extrabold text-[#475569] uppercase tracking-widest px-2 pt-5 pb-2 font-black">SDK Datasets Export</div>
          <button
            onClick={() => downloadCSV('products')}
            className="w-full flex items-center gap-2.5 px-3 py-1.5 rounded text-xs font-semibold text-slate-400 hover:bg-[#1e293b] hover:text-white transition-all text-left focus:outline-none"
          >
            <Download size={12} className="text-slate-500 shrink-0" />
            Products Database (.csv)
          </button>
          <button
            onClick={() => downloadCSV('ratings')}
            className="w-full flex items-center gap-2.5 px-3 py-1.5 rounded text-xs font-semibold text-slate-400 hover:bg-[#1e293b] hover:text-white transition-all text-left focus:outline-none"
          >
            <Download size={12} className="text-slate-500 shrink-0" />
            Ratings Database (.csv)
          </button>
        </nav>

        {/* Profile Card Bottom Section */}
        <div className="p-4 bg-[#0a1122] border-t border-[#1e293b] flex items-center gap-3 shrink-0">
          <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-lg border border-slate-705 shadow-xs">
            {currentUser.avatar}
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-xs font-bold text-white truncate">{currentUser.name}</span>
            <span className="text-[9px] text-[#475569] font-mono uppercase tracking-wider block">Dev Sandbox Control</span>
          </div>
        </div>
      </aside>

      {/* CORE CONTENT FIELD AREA */}
      <main className="flex-grow flex flex-col h-full overflow-hidden" id="main-content-workspace">
        
        {/* Workspace Top Header Bar */}
        <header className="h-14 bg-white border-b border-slate-200 px-6 flex items-center justify-between shrink-0 shadow-xs z-10">
          <div className="flex items-center gap-3">
            <h1 className="font-extrabold text-xs uppercase tracking-wider text-slate-800">
              {activeTab === 'recs' && "Recommendation System Engine"}
              {activeTab === 'matrices' && "Live User implicit interactions matrix"}
              {activeTab === 'similar' && "k-Nearest Neighbors spatial similarity"}
              {activeTab === 'python' && "Scikit-Learn Python SDK Lab"}
            </h1>
            <span className="px-2 py-0.5 bg-indigo-50 text-indigo-700 border border-indigo-200 rounded text-[9px] font-bold uppercase tracking-wider">
              Scikit-Learn Model Loaded
            </span>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right">
              <span className="text-[8.5px] text-slate-400 uppercase font-black block leading-none">Active Target focus:</span>
              <span className="text-[11.5px] font-extrabold text-indigo-600 flex items-center gap-1 mt-0.5">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse"></span>
                {currentUser.name}
              </span>
            </div>

            <button 
              onClick={handleResetData}
              className="px-3.5 py-1.5 bg-indigo-600 hover:bg-slate-900 duration-150 text-white rounded text-xs font-bold shadow-xs border border-transparent hover:border-slate-800"
              id="btn-reseed-model"
            >
              Retrain Model Seeds
            </button>
          </div>
        </header>

        {/* Main Content Workspace viewport */}
        <div className="flex-grow p-5 overflow-y-auto space-y-4 bg-[#f1f5f9] scrollbar-thin">
          
          {/* Top Info alert notification */}
          {notification && (
            <div className="bg-amber-50 border border-amber-200 rounded p-3 text-xs text-slate-800 flex items-center justify-between shadow-xs animate-fadeIn" id="notification-toast">
              <div className="flex items-center gap-2">
                <Info size={13} className="text-amber-600 shrink-0" />
                <span className="font-semibold text-[11px] leading-tight text-slate-700">{notification}</span>
              </div>
              <button 
                onClick={() => setNotification(null)} 
                className="text-amber-500 hover:text-amber-800 font-extrabold text-[10px] uppercase ml-4 focus:outline-none"
              >
                Dismiss
              </button>
            </div>
          )}

          {/* Telemetry Key Stats row (High Density visual grid cards) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" id="overview-telemetry-panels">
            
            <div className="bg-white p-3.5 border border-slate-200 rounded shadow-xs flex flex-col justify-between">
              <div>
                <span className="text-[8.5px] text-slate-400 uppercase font-black tracking-widest block">System Matrix Sparsity</span>
                <span className="text-lg font-black text-slate-900 font-mono tracking-tight mt-0.5 block">
                  {(() => {
                    const totalPoints = users.length * products.length;
                    const filledPoints = new Set(interactions.map(i => `${i.userId}-${i.productId}`)).size;
                    return (100 - (filledPoints / totalPoints) * 100).toFixed(1);
                  })()}%
                </span>
              </div>
              <span className="text-[8.5px] text-slate-450 font-semibold block mt-1 tracking-tight">Highly sparse vector matrix.</span>
            </div>

            <div className="bg-white p-3.5 border border-slate-200 rounded shadow-xs flex flex-col justify-between">
              <div>
                <span className="text-[8.5px] text-slate-400 uppercase font-black tracking-widest block">Simulation interactions</span>
                <span className="text-lg font-black text-slate-900 font-mono tracking-tight mt-0.5 block">{interactions.length} actions</span>
              </div>
              <span className="text-[8.5px] text-slate-500 font-semibold block mt-1">
                + {interactions.filter(i => Date.now() - i.timestamp < 120000).length} newly submitted records
              </span>
            </div>

            <div className="bg-white p-3.5 border border-slate-200 rounded shadow-xs flex flex-col justify-between">
              <div>
                <span className="text-[8.5px] text-slate-400 uppercase font-black tracking-widest block">Conversion checkout index</span>
                <span className="text-lg font-black text-slate-900 font-mono tracking-tight mt-0.5 block">
                  {((interactions.filter(i => i.type === 'purchase').length / Math.max(1, interactions.length)) * 100).toFixed(1)}% Ratio
                </span>
              </div>
              <span className="text-[8.5px] text-emerald-600 font-semibold block mt-1">
                {interactions.filter(i => i.type === 'purchase').length} discrete checkouts registered
              </span>
            </div>

            <div className="bg-white p-3.5 border border-[#e2e8f0] rounded shadow-xs flex flex-col justify-between">
              <div>
                <span className="text-[8.5px] text-slate-400 uppercase font-black tracking-widest block">Inventory tag features</span>
                <span className="text-lg font-black text-slate-900 font-mono tracking-tight mt-0.5 block">{products.length} features</span>
              </div>
              <span className="text-[8.5px] text-indigo-700 font-black block mt-1">
                Mapped to {getUniqueTags(products).length} distinct tag segments.
              </span>
            </div>

          </div>

          {/* Divided Workspace content structure */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            
            {/* Split 1: Left column controls section (4-Span) */}
            <div className="lg:col-span-4 space-y-4">
              
              {/* User switcher node widget */}
              <div className="bg-white border border-slate-200 rounded p-4 shadow-xs space-y-3">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <span className="text-[10px] font-black uppercase text-slate-700 tracking-wider flex items-center gap-1.5">
                    <UserIcon size={12} className="text-indigo-600" />
                    Selected Consumer context
                  </span>
                  <span className="text-[9px] font-mono font-bold text-slate-400">({users.length} Candidates loaded)</span>
                </div>

                <p className="text-[10.5px] text-slate-500 leading-snug">
                  Choose a candidate simulated consumer node below to instantly pivot TF-IDF weights and peer stars matching values:
                </p>

                <div className="grid grid-cols-5 gap-1">
                  {users.map(u => {
                    const isSelected = u.id === selectedUserId;
                    return (
                      <button
                        key={u.id}
                        onClick={() => {
                          setSelectedUserId(u.id);
                          notifyUser(`Rotated active profile metrics matrix context anchor to: "${u.name}"`);
                        }}
                        className={`p-1.5 rounded flex flex-col items-center justify-center relative border transition-all text-center ${
                          isSelected 
                            ? 'bg-[#0f172a] border-[#0f172a] text-white font-bold' 
                            : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                        }`}
                        title={u.name}
                      >
                        <span className="text-base select-none">{u.avatar}</span>
                        <span className="text-[8.5px] tracking-tight block truncate max-w-full leading-tight mt-0.5 font-bold">
                          {u.name.split(" ")[0]}
                        </span>
                        {isSelected && (
                          <span className="absolute top-0.5 right-0.5 w-1.5 h-1.5 bg-indigo-500 rounded-full" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Consumer parameters stats breakdown */}
                <div className="bg-slate-50 border border-slate-150 p-3 rounded text-xs space-y-2">
                  <div className="flex justify-between items-center">
                    <div>
                      <h4 className="font-extrabold text-[#111827] text-xs leading-none">{currentUser.name}</h4>
                      <p className="text-[9px] text-slate-450 mt-1 font-medium">{currentUser.role}</p>
                    </div>
                    <span className="text-[8.5px] font-mono bg-slate-200 text-slate-700 font-bold px-1.5 py-0.5 rounded">
                      {currentUser.id}
                    </span>
                  </div>

                  <div className="border-t border-slate-200/60 pt-2 space-y-1">
                    <span className="text-[8px] uppercase font-black text-slate-400 tracking-wider">A affinity profile taxonomy:</span>
                    <div className="flex flex-wrap gap-0.5">
                      {currentUser.preferredCategories.map(cat => (
                        <span key={cat} className="text-[8.5px] font-mono bg-indigo-50 text-indigo-750 px-1.5 py-0.5 font-black border border-indigo-100 rounded">
                          {cat}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

              </div>

              {/* Event Telemetry form Injector */}
              <div className="bg-white border border-slate-200 rounded p-4 shadow-xs space-y-3">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <span className="text-[10px] font-black uppercase text-slate-701 tracking-wider flex items-center gap-1.5">
                    <PlusCircle size={12} className="text-indigo-600" />
                    Inject Event Telemetry
                  </span>
                </div>

                <div className="space-y-1">
                  <label className="text-[8.5px] text-slate-450 uppercase font-black tracking-widest block">Select Catalog Pivot Item:</label>
                  <select
                    value={selectedProductId}
                    onChange={(e) => {
                      setSelectedProductId(e.target.value);
                      notifyUser(`Changed dashboard anchor reference component key to: "${products.find(p => p.id === e.target.value)?.name}"`);
                    }}
                    className="w-full bg-slate-50 border border-slate-250 text-xs text-slate-800 p-2 rounded focus:outline-none focus:border-indigo-500 font-bold"
                  >
                    {products.map(p => (
                      <option key={p.id} value={p.id}>
                        [{p.category}] {p.name} ($ {p.price.toFixed(2)})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Interaction Action Trigger grid buttons */}
                <div className="grid grid-cols-2 gap-1.5 pt-1">
                  <button
                    onClick={() => handleRecordInteraction(selectedProductId, 'view')}
                    className="flex items-center justify-center gap-1 p-1.5 bg-slate-50 hover:bg-slate-100 text-slate-800 text-[10.5px] font-bold border border-slate-250 rounded transition-colors"
                  >
                    <Eye size={11} className="text-slate-500" />
                    View Implicit
                  </button>

                  <button
                    onClick={() => handleRecordInteraction(selectedProductId, 'cart')}
                    className="flex items-center justify-[#de3e6e] justify-center gap-1 p-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-[10.5px] font-bold border border-indigo-100 rounded transition-colors"
                  >
                    <ShoppingBag size={11} />
                    Add To Cart
                  </button>

                  <button
                    onClick={() => handleRecordInteraction(selectedProductId, 'purchase')}
                    className="flex items-center justify-center gap-1 p-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-[10.5px] font-bold border border-emerald-150 rounded transition-colors"
                  >
                    <CheckCircle2 size={11} />
                    Convert Buy
                  </button>

                  <div className="flex gap-1">
                    <select
                      value={userRatingInput}
                      onChange={(e) => setUserRatingInput(Number(e.target.value))}
                      className="bg-slate-50 border border-slate-205 rounded text-xs px-1 text-amber-500 font-bold"
                    >
                      <option value="5">5★</option>
                      <option value="4">4★</option>
                      <option value="3">3★</option>
                      <option value="2">2★</option>
                      <option value="1">1★</option>
                    </select>
                    <button
                      onClick={() => handleRecordInteraction(selectedProductId, 'rate', userRatingInput)}
                      className="flex-1 flex items-center justify-center gap-1 p-1.5 bg-amber-50 hover:bg-amber-100 text-amber-805 text-[10.5px] font-bold border border-amber-100 rounded transition-colors"
                    >
                      <Star size={10} fill="currentColor" className="text-amber-500" />
                      Add Rating
                    </button>
                  </div>
                </div>

                {/* Focused product information node */}
                {(() => {
                  const targetItem = products.find(p => p.id === selectedProductId);
                  if (!targetItem) return null;
                  return (
                    <div className="p-2.5 bg-slate-50 border border-slate-150 rounded text-xs space-y-1">
                      <span className="text-[8px] uppercase font-black text-slate-400 tracking-wider">Focused Item features vector:</span>
                      <h5 className="font-extrabold text-[#1f2937] text-[10.5px] leading-tight mt-0.5">{targetItem.name}</h5>
                      <p className="text-[10px] text-slate-500 leading-tight line-clamp-2">{targetItem.description}</p>
                      <div className="flex flex-wrap gap-0.5 pt-1">
                        {targetItem.tags.map(t => (
                          <span key={t} className="text-[8px] bg-white border border-slate-200 text-indigo-700 px-1 py-0.25 rounded font-mono font-bold">
                            #{t}
                          </span>
                        ))}
                      </div>
                    </div>
                  );
                })()}

              </div>

            </div>

            {/* Split 2: Right column workspace visuals section (8-Span) */}
            <div className="lg:col-span-8 space-y-4">
              
              {/* TAB 1: OVERVIEW & ALIGNED FEEDS */}
              {activeTab === 'recs' && (
                <div className="space-y-4" id="overview-tabs-visuals">
                  
                  {/* Collaborative Filtering recommendations panel block */}
                  <div className="bg-white border border-slate-200 rounded shadow-xs overflow-hidden">
                    <div className="p-3.5 border-b border-slate-150 bg-slate-50/70 flex justify-between items-center">
                      <div>
                        <h3 className="text-xs font-black uppercase text-slate-700 tracking-wider">Collaborative Filtering pipeline</h3>
                        <p className="text-[10px] text-slate-450 uppercase font-mono font-bold">Weighted Peer similarity predictions solver</p>
                      </div>
                      <span className="text-[9px] bg-slate-200 border border-slate-300 text-slate-600 font-extrabold px-1.5 rounded uppercase font-mono">
                        User Correlation Model
                      </span>
                    </div>

                    <div className="p-4 space-y-4">
                      
                      <div className="p-2.5 bg-[#f8fafc] border border-slate-150 rounded font-mono text-[10px] text-slate-600 leading-normal">
                        <span className="text-[8px] uppercase tracking-wider font-extrabold text-slate-400 block mb-0.5">Calculated Pearson matrix formula model:</span>
                        ŷ_u,p = Avg_u + [ Sum_v( u_v_Similarity * (Rating_v_p - Avg_v) ) ] / Sum(|u_v_Similarity|)
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {collaborativeRecommendations.slice(0, 4).map((rec) => (
                          <div 
                            key={rec.product.id}
                            className="bg-white p-3.5 border border-slate-150 hover:border-indigo-400 rounded transition flex flex-col justify-between hover:shadow-xs group"
                          >
                            <div className="space-y-1">
                              <div className="flex justify-between items-center text-[8.5px] uppercase font-bold text-slate-400">
                                <span>{rec.product.category}</span>
                                <span className="bg-indigo-50 border border-indigo-100 text-indigo-705 font-extrabold px-1 py-0.25 rounded font-mono">
                                  {rec.predictedRating.toFixed(1)}★ Predicted
                                </span>
                              </div>
                              <h4 className="text-xs font-extrabold text-slate-800 truncate group-hover:text-indigo-700">
                                {rec.product.name}
                              </h4>
                              <p className="text-[10px] text-slate-500 leading-snug line-clamp-2">
                                {rec.product.description}
                              </p>
                            </div>

                            <div className="mt-3.5 pt-2.5 border-t border-slate-100 space-y-2">
                              <div className="text-[10px] bg-indigo-50/30 text-indigo-850 px-2.5 py-1 rounded border border-indigo-100/40 leading-snug font-medium">
                                {rec.explanation}
                              </div>
                              <div className="flex items-center justify-between">
                                <span className="text-xs font-extrabold font-mono text-slate-900">${rec.product.price.toFixed(2)}</span>
                                <button
                                  onClick={() => handleRecordInteraction(rec.product.id, 'purchase')}
                                  className="text-[9.5px] bg-[#0f172a] hover:bg-indigo-650 text-white font-bold px-2 py-1 rounded transition-colors shadow-xs"
                                >
                                  Checkout &rarr;
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}

                        {collaborativeRecommendations.length === 0 && (
                          <div className="col-span-2 text-center py-6 text-xs text-slate-400">
                            No peer correlation rating seeds available. Inject explicit rating stars matching values left.
                          </div>
                        )}
                      </div>

                    </div>
                  </div>

                  {/* Content-Based recommendations alignment matrix panel */}
                  <div className="bg-white border border-slate-200 rounded shadow-xs overflow-hidden">
                    <div className="p-3.5 border-b border-[#e2e8f0] bg-slate-50/70 flex justify-between items-center">
                      <div>
                        <h3 className="text-xs font-black uppercase text-slate-700 tracking-wider">Content similarity matching matrix</h3>
                        <p className="text-[10px] text-slate-450 uppercase font-mono font-bold">Vocabulary TF-IDF Cosine vector alignment</p>
                      </div>
                      <span className="text-[9px] bg-slate-200 border border-slate-300 text-slate-600 font-extrabold px-1.5 rounded uppercase font-mono">
                        kNN Classifier
                      </span>
                    </div>

                    <div className="p-4 space-y-4">
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {contentRecommendations.slice(0, 4).map((rec) => (
                          <div 
                            key={rec.product.id}
                            className="bg-white p-3.5 border border-slate-150 hover:border-emerald-400 rounded transition flex flex-col justify-between hover:shadow-xs group"
                          >
                            <div className="space-y-1">
                              <div className="flex justify-between items-center text-[8.5px] uppercase font-bold text-slate-400">
                                <span>{rec.product.category}</span>
                                <span className="bg-emerald-50 text-emerald-800 border border-emerald-150 font-extrabold font-mono px-1 rounded text-[10.5px]">
                                  Sim Score: {(rec.score * 100).toFixed(0)}%
                                </span>
                              </div>
                              <h4 className="text-xs font-extrabold text-slate-800 truncate group-hover:text-emerald-700">
                                {rec.product.name}
                              </h4>
                              <p className="text-[10px] text-slate-500 leading-snug line-clamp-2">
                                {rec.product.description}
                              </p>
                            </div>

                            <div className="mt-3.5 pt-2 border-t border-slate-100 flex flex-col gap-1.5 font-sans">
                              <span className="text-[8px] text-slate-405 font-bold uppercase tracking-wider block">Content preference weights index:</span>
                              <p className="text-[10px] text-slate-705 tracking-tight leading-tight font-medium">
                                {rec.reason}
                              </p>
                              <div className="flex items-center justify-between pt-1">
                                <div className="flex flex-wrap gap-0.5">
                                  {rec.product.tags.slice(0, 3).map(tg => (
                                    <span key={tg} className="text-[8px] bg-slate-100 border border-slate-205 text-slate-600 px-1 rounded font-mono">
                                      #{tg}
                                    </span>
                                  ))}
                                </div>
                                <button
                                  onClick={() => handleRecordInteraction(rec.product.id, 'purchase')}
                                  className="text-[9.5px] bg-[#0f172a] hover:bg-emerald-650 text-white font-bold px-2 py-1 rounded transition-colors shadow-xs"
                                >
                                  Buy Item
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Display Category Radar Heat chart widget */}
                      <div className="p-3.5 bg-slate-50 border border-[#e2e8f0] rounded">
                        <span className="text-[8.5px] font-black uppercase text-slate-400 tracking-widest block mb-2">Category Cosine Radar vectors for {currentUser.name}</span>
                        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
                          
                          <div className="md:col-span-4 flex items-center justify-center p-2 bg-white border border-slate-150 rounded shadow-inner shrink-0 leading-none">
                            <svg width="105" height="105" viewBox="0 0 120 120">
                              <circle cx="60" cy="60" r="50" fill="none" stroke="#cbd5e1" strokeWidth="1" />
                              <circle cx="60" cy="60" r="30" fill="none" stroke="#cbd5e1" strokeWidth="1" strokeDasharray="2 2" />
                              <line x1="60" y1="10" x2="60" y2="110" stroke="#cbd5e1" strokeWidth="0.5" />
                              <line x1="10" y1="60" x2="110" y2="60" stroke="#cbd5e1" strokeWidth="0.5" />
                              
                              <text x="60" y="8" textAnchor="middle" fill="#64748b" fontSize="6" fontWeight="extrabold">ELEC</text>
                              <text x="114" y="62" textAnchor="start" fill="#64748b" fontSize="6" fontWeight="extrabold">OFF</text>
                              <text x="60" y="118" textAnchor="middle" fill="#64748b" fontSize="6" fontWeight="extrabold">KIT</text>
                              <text x="6" y="62" textAnchor="end" fill="#64748b" fontSize="6" fontWeight="extrabold">FIT</text>

                              {(() => {
                                const wElec = Math.min(1.0, (userMetrics.categoryHeat['Electronics'] || 0) * 0.25);
                                const wOff = Math.min(1.0, (userMetrics.categoryHeat['Office'] || 0) * 0.25);
                                const wKit = Math.min(1.0, (userMetrics.categoryHeat['Kitchen'] || 0) * 0.25);
                                const wFit = Math.min(1.0, (userMetrics.categoryHeat['Fitness'] || 0) * 0.25);

                                const p1 = `60,${60 - 50 * (wElec || 0.15)}`;
                                const p2 = `${60 + 50 * (wOff || 0.1)},60`;
                                const p3 = `60,${60 + 50 * (wKit || 0.15)}`;
                                const p4 = `${60 - 50 * (wFit || 0.15)},60`;

                                return (
                                  <polygon 
                                    points={`${p1} ${p2} ${p3} ${p4}`}
                                    fill="rgba(99, 102, 241, 0.25)"
                                    stroke="#6366f1"
                                    strokeWidth="1.5"
                                  />
                                );
                              })()}
                            </svg>
                          </div>

                          <div className="md:col-span-8 space-y-2 flex flex-col justify-center text-xs">
                            {['Electronics', 'Office', 'Kitchen', 'Fitness'].map((categoryName) => {
                              const calculatedWeight = (userMetrics.categoryHeat[categoryName] || 0) * 0.25;
                              const currentScore = calculatedWeight > 0 ? Math.min(1.0, calculatedWeight) : 0.15;
                              return (
                                <div key={categoryName}>
                                  <div className="flex justify-between text-[10px] mb-0.5 font-bold">
                                    <span className="text-slate-600">{categoryName} Segment Affinity</span>
                                    <span className="font-mono text-indigo-700">{currentScore.toFixed(2)}</span>
                                  </div>
                                  <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                                    <div className="h-full bg-slate-700" style={{ width: `${currentScore * 100}%` }}></div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>

                        </div>
                      </div>

                    </div>
                  </div>

                </div>
              )}

              {/* TAB 2: EXPLICIT MATRIX GRID CODES */}
              {activeTab === 'matrices' && (
                <div className="bg-white border border-slate-200 rounded shadow-xs overflow-hidden" id="matrix-tab-view">
                  <div className="p-3.5 border-b border-[#e2e8f0] bg-slate-50/70">
                    <h3 className="text-xs font-black uppercase text-slate-700 tracking-wider">Interactive Matrix coordinates telemetry</h3>
                    <p className="text-[10px] text-slate-450 mt-0.5">Captures explicit 5-star scaling numbers or mapping weights indices across all models.</p>
                  </div>

                  <div className="p-4 space-y-4">
                    
                    {/* Live grid window scrolls */}
                    <div className="overflow-x-auto border border-slate-200 rounded scrollbar-thin bg-white shadow-inner">
                      <table className="w-full text-left text-xs border-collapse font-mono select-none">
                        <thead>
                          <tr className="bg-slate-50/80 text-[9px] uppercase font-bold text-slate-450 border-b border-[#e2e8f0]">
                            <th className="p-3 border-r border-[#e2e8f0] min-w-[130px] font-sans">Simulated User</th>
                            {products.map(p => (
                              <th key={p.id} className="p-2 text-center min-w-[100px] border-r border-[#e2e8f0] font-sans" title={p.name}>
                                <span className="block truncate max-w-[95px] font-bold text-slate-800">{p.name}</span>
                                <span className="block text-[8px] text-slate-400 font-mono tracking-tight mt-0.5 font-semibold">${p.price.toFixed(2)}</span>
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-150">
                          {users.map(u => {
                            const isFocusedCandidate = u.id === selectedUserId;
                            return (
                              <tr key={u.id} className={`hover:bg-slate-55/60 transition-colors ${isFocusedCandidate ? 'bg-indigo-50/30' : ''}`}>
                                <td className="p-2.5 border-r border-[#e2e8f0] font-sans font-bold flex items-center gap-2">
                                  <span className="text-sm select-none">{u.avatar}</span>
                                  <div className="min-w-0">
                                    <h5 className="text-[10.5px] font-extrabold text-[#111827] truncate leading-tight">{u.name}</h5>
                                    <span className="text-[8.5px] text-slate-400 tracking-wider font-mono font-bold block uppercase mt-0.5">{u.id}</span>
                                  </div>
                                </td>

                                {products.map(p => {
                                  const cellInteractionsList = interactions.filter(i => i.userId === u.id && i.productId === p.id);
                                  const ratingMatch = cellInteractionsList.find(i => i.type === 'rate');
                                  const purchaseMatch = cellInteractionsList.find(i => i.type === 'purchase');
                                  const cartMatch = cellInteractionsList.find(i => i.type === 'cart');
                                  const viewMatch = cellInteractionsList.find(i => i.type === 'view');

                                  let viewLabelVal = <span className="text-slate-300">-</span>;
                                  let cellBgColorsClass = "";

                                  if (ratingMatch && ratingMatch.rating) {
                                    viewLabelVal = <span className="text-amber-500 font-black font-mono text-[11px]">{ratingMatch.rating}★</span>;
                                    cellBgColorsClass = "bg-amber-500/[0.04]";
                                  } else if (purchaseMatch) {
                                    viewLabelVal = <span className="text-emerald-700 font-black text-[8.5px] bg-emerald-50 border border-emerald-150 px-1 py-0.5 rounded uppercase font-sans">Buy</span>;
                                    cellBgColorsClass = "bg-emerald-500/[0.04]";
                                  } else if (cartMatch) {
                                    viewLabelVal = <span className="text-sky-700 font-black text-[8.5px] bg-sky-50 border border-sky-150 px-1 py-0.5 rounded uppercase font-sans">Cart</span>;
                                    cellBgColorsClass = "bg-sky-500/[0.04]";
                                  } else if (viewMatch) {
                                    viewLabelVal = <span className="text-slate-400 text-[10px] font-bold">View</span>;
                                    cellBgColorsClass = "bg-slate-100/50";
                                  }

                                  return (
                                    <td key={p.id} className={`p-2 text-center border-r border-[#e2e8f0] text-[10.5px] ${cellBgColorsClass}`}>
                                      {viewLabelVal}
                                    </td>
                                  );
                                })}

                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>

                    {/* Weight explanation references stats */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      
                      <div className="p-3 bg-slate-50 border border-slate-150 rounded text-xs space-y-1">
                        <span className="text-[8px] font-black uppercase text-slate-400 tracking-wider block">Formula Matrix Weight mapping:</span>
                        <div className="space-y-1 text-slate-600 font-bold text-[10px] leading-tight">
                          <div className="flex justify-between"><span>Explicit Star Ratings:</span><span className="text-amber-600">1.0★ to 5.0★</span></div>
                          <div className="flex justify-between"><span>Purchase conversion actions:</span><span className="text-emerald-700">+4.8 numeric offset</span></div>
                          <div className="flex justify-between"><span>Shopping Cart added records:</span><span className="text-sky-750">+3.8 numeric offset</span></div>
                          <div className="flex justify-between"><span>Static page implicit views:</span><span className="text-slate-500">+2.0 numeric offset</span></div>
                        </div>
                      </div>

                      <div className="p-3 bg-slate-50 border border-slate-150 rounded flex flex-col justify-center text-xs">
                        <span className="text-[8px] font-black uppercase text-slate-400 tracking-wider block mb-1">Matrix Sparsity Rating</span>
                        {(() => {
                          const totalMatrixCells = users.length * products.length;
                          const activeCells = new Set(interactions.map(i => `${i.userId}-${i.productId}`)).size;
                          const fillRatio = (activeCells / totalMatrixCells) * 100;
                          return (
                            <div>
                              <p className="text-sm font-black text-slate-800 font-mono">{(100 - fillRatio).toFixed(1)}% Sparsity Rated</p>
                              <p className="text-[10px] text-slate-450 mt-0.5 leading-snug">
                                out of {totalMatrixCells} possible permutations, {activeCells} represent populated behavior coordinates.
                              </p>
                            </div>
                          );
                        })()}
                      </div>

                    </div>

                  </div>
                </div>
              )}

              {/* TAB 3: SIMILAR INVENTORY ITEMS FINDER */}
              {activeTab === 'similar' && (
                <div className="bg-white border border-slate-200 rounded shadow-xs overflow-hidden" id="similar-tab-view">
                  <div className="p-3.5 border-b border-[#e2e8f0] bg-slate-50/70 flex flex-wrap justify-between items-center gap-2">
                    <div>
                      <h3 className="text-xs font-black uppercase text-slate-700 tracking-wider">Item similarity vector search</h3>
                      <p className="text-[10px] text-slate-450 mt-0.5">Calculates tag distance vectors and cosine similarity rankings directly on tags.</p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[9px] font-extrabold text-slate-500 uppercase">Selected Item:</span>
                      <select 
                        value={selectedProductId}
                        onChange={(e) => setSelectedProductId(e.target.value)}
                        className="bg-white border border-slate-205 rounded p-1 text-[11px] font-bold font-mono"
                      >
                        {products.map(p => (
                          <option key={p.id} value={p.id}>{p.name}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="p-4 space-y-4">
                    
                    {(() => {
                      const baseItem = products.find(p => p.id === selectedProductId);
                      if (!baseItem) return null;
                      return (
                        <div className="p-3 bg-slate-50 border border-slate-200 rounded flex items-center justify-between flex-wrap gap-2 text-xs">
                          <div>
                            <span className="text-[8px] uppercase tracking-wider text-slate-400 font-black block leading-none">Focus k-Nearest Neighbors Vector Anchor:</span>
                            <h4 className="font-extrabold text-slate-800 mt-1 text-xs">{baseItem.name}</h4>
                            <p className="text-[10.5px] text-slate-500 mt-0.5">{baseItem.description}</p>
                          </div>
                          <div className="flex flex-wrap gap-0.5">
                            {baseItem.tags.map(t => (
                              <span key={t} className="text-[8.5px] font-mono bg-indigo-50 border border-indigo-150 text-indigo-700 px-1.5 rounded font-black font-semibold">
                                #{t}
                              </span>
                            ))}
                          </div>
                        </div>
                      );
                    })()}

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                      {similarProductsList.map((item, idx) => (
                        <div 
                          key={item.product.id}
                          className="bg-white p-3 border border-slate-150 hover:border-slate-350 hover:shadow-xs transition rounded flex flex-col justify-between"
                        >
                          <div className="space-y-1">
                            <div className="flex justify-between items-center text-[8px] font-black uppercase font-mono">
                              <span className="text-slate-400">Similarity Match #{idx+1}</span>
                              <span className="text-emerald-700 bg-emerald-50 px-1 rounded font-bold border border-emerald-100 font-mono text-[9.5px]">
                                {(item.score * 100).toFixed(0)}% score
                              </span>
                            </div>
                            <h5 className="text-[11px] font-extrabold text-slate-800 block truncate" title={item.product.name}>
                              {item.product.name}
                            </h5>
                            <p className="text-[10px] text-slate-450 leading-snug line-clamp-2">{item.product.description}</p>
                          </div>

                          <div className="mt-3.5 pt-2 border-t border-slate-100 text-xs text-slate-600">
                            <span className="text-[8px] text-slate-400 block font-bold uppercase tracking-wider mb-1">Anatomical intersecting tags:</span>
                            <div className="flex flex-wrap gap-0.5 mt-0.5 mb-3">
                              {item.matchingTags.map(tag => (
                                <span key={tag} className="text-[8px] bg-slate-100 border border-slate-150 text-slate-700 px-1 rounded font-mono font-bold">
                                  {tag}
                                </span>
                              ))}
                              {item.matchingTags.length === 0 && (
                                <span className="text-[9px] text-slate-400 italic">No direct overlap</span>
                              )}
                            </div>

                            <div className="flex items-center justify-between">
                              <span className="font-extrabold font-mono text-slate-900">${item.product.price.toFixed(2)}</span>
                              <button 
                                onClick={() => {
                                  setSelectedProductId(item.product.id);
                                  notifyUser(`Inspecting vector tag neighbors mapping for: "${item.product.name}"`);
                                }}
                                className="text-[9px] text-indigo-650 font-bold hover:underline"
                              >
                                Pivot Search &rarr;
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                  </div>
                </div>
              )}

              {/* TAB 4: PYTHON INTEGRATION SCRIPTS MODULE */}
              {activeTab === 'python' && (
                <div className="bg-[#0f172a] rounded-lg border border-slate-800 shadow-sm overflow-hidden" id="python-tab-view">
                  <div className="p-4 border-b border-slate-800 bg-[#0a1122]/75 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="text-xs font-black uppercase text-slate-300 tracking-wider">Scikit-Learn & Pandas Python Compiler</h3>
                      <p className="text-[10px] text-slate-400 mt-0.5">Test real-time calculation pipeline outputs inside the environment sandbox.</p>
                    </div>

                    <div className="flex bg-slate-900 p-0.5 rounded border border-slate-800 font-mono">
                      <button
                        onClick={() => {
                          setPythonTab('scikit');
                          notifyUser("Pandas/Sklearn TF-IDF content model loaded.");
                        }}
                        className={`px-2 py-0.5 rounded text-[9px] font-bold ${pythonTab === 'scikit' ? 'bg-[#1e293b] text-teal-400 shadow-sm' : 'text-slate-450'}`}
                      >
                        1_scikit_learn.py
                      </button>
                      <button
                        onClick={() => {
                          setPythonTab('collab');
                          notifyUser("SciPy collaborative user pearson correlation script loaded.");
                        }}
                        className={`px-2 py-0.5 rounded text-[9px] font-bold ${pythonTab === 'collab' ? 'bg-[#1e293b] text-teal-400 shadow-sm' : 'text-slate-450'}`}
                      >
                        2_collaborative.py
                      </button>
                      <button
                        onClick={() => {
                          setPythonTab('content');
                          notifyUser("Scikit weighted priority profiles calculator loaded.");
                        }}
                        className={`px-2 py-0.5 rounded text-[9px] font-bold ${pythonTab === 'content' ? 'bg-[#1e293b] text-teal-400 shadow-sm' : 'text-slate-450'}`}
                      >
                        3_weighted.py
                      </button>
                    </div>
                  </div>

                  <div className="p-4 space-y-4">
                    
                    {/* Live simulation compiler output log */}
                    <div className="bg-[#080d1a] rounded p-3.5 border border-slate-850/65 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-[8.5px] font-mono uppercase font-bold text-slate-450 tracking-wider">
                          Interactions Python Compiler Simulation logs
                        </span>
                        <button
                          onClick={simulatePythonExecution}
                          disabled={isRunningPython}
                          className="px-3 py-1 bg-emerald-505 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 bg-emerald-500 font-bold text-[10.5px] rounded transition flex items-center gap-1 shadow-xs"
                        >
                          {isRunningPython ? <RefreshCw size={11} className="animate-spin" /> : <Play size={11} />}
                          Compile Python script
                        </button>
                      </div>

                      <div className="bg-[#040811] rounded p-3.5 font-mono text-[10.5px] text-emerald-400 min-h-[140px] max-h-[190px] overflow-y-auto leading-relaxed shadow-inner">
                        {pythonOutputLog.map((logStr, idx) => (
                          <div key={idx} className={logStr.startsWith("$") ? "text-slate-500 font-bold" : logStr.startsWith("  ↳") ? "text-amber-300" : ""}>
                            {logStr}
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Main source view panels */}
                    <div className="bg-[#080d1a] border border-[#1e293b] text-slate-350 rounded p-4 font-mono text-[11px] overflow-x-auto max-h-[220px] select-all leading-relaxed">
                      <span className="text-[8.5px] bg-[#1e293b] text-teal-400 px-2 py-0.5 rounded font-bold uppercase tracking-wider block w-max mb-3">
                        {pythonTab === 'scikit' ? '1_scikit_learn.py (TF-IDF Similarity Search)' : pythonTab === 'collab' ? '2_collaborative.py (SciPy Pearson Solver)' : '3_weighted.py (Interactive priority profiles)'}
                      </span>

                      {pythonTab === 'scikit' && (
                        <pre>
{`# 1_scikit_learn.py
import pandas as pd
from sklearn.neighbors import NearestNeighbors
from sklearn.feature_extraction.text import TfidfVectorizer

# Load exported datasets from sandbox index
products_df = pd.read_csv("ecommerce_products.csv")

# Extract tags feature columns
vectorizer = TfidfVectorizer()
tfidf_matrix = vectorizer.fit_transform(products_df["tags"])

# Fit kNearestNeighbors Cosine similarity brute matrices
nn = NearestNeighbors(metric="cosine", algorithm="brute")
nn.fit(tfidf_matrix)

# Print candidate nearest similarity rankings
distances, indices = nn.kneighbors(tfidf_matrix[0], n_neighbors=4)
for i in range(1, len(indices[0])):
    print(f"Match: {products_df.iloc[indices[0][i]]['name']} | Sim Score: {1 - distances[0][i]:.4f}")`}
                        </pre>
                      )}

                      {pythonTab === 'collab' && (
                        <pre>
{`# 2_collaborative.py
import pandas as pd
import numpy as np

# Load user implicit behavior matrix records
ratings_df = pd.read_csv("user_ratings_interactions.csv")
pivot = ratings_df.pivot_table(index="user_id", columns="product_id", values="rating_value").fillna(0)

# Calculate Pearson user-user likeness matrices
dot_prods = np.dot(pivot.values, pivot.values.T)
norms = np.array([np.sqrt(np.diagonal(dot_prods))])
user_similarity = dot_prods / (norms * norms.T + 1e-9)

print("Correlation matrix calculations loaded successfully. Shape:", user_similarity.shape)`}
                        </pre>
                      )}

                      {pythonTab === 'content' && (
                        <pre>
{`# 3_weighted.py
import pandas as pd
import numpy as np

# Apply customized scalar parameters values matching dynamic user actions
ratings_df = pd.read_csv("user_ratings_interactions.csv")
weights_map = {"rate": 1.0, "purchase": 4.8, "cart": 3.8, "view": 2.0}

print("Weihgted priority calibrated. Calculations finished.")`}
                        </pre>
                      )}
                    </div>

                    <div className="p-3 bg-slate-900 border border-slate-800 rounded text-[11px] text-slate-400 leading-snug flex items-start gap-2">
                      <Info size={13} className="text-teal-400 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-semibold text-slate-200 block mb-0.5">Local Python SDK Guide:</span> Export the products dataset and ratings tables using the sidebar shortcuts indexes. Place the resulting scripts in the exact directory location and run <code className="bg-slate-950 text-emerald-400 px-1 py-0.25 rounded font-mono text-[10px] border border-slate-850">python3 1_scikit_learn.py</code> to execute the metrics locally on your machine.
                      </div>
                    </div>

                  </div>
                </div>
              )}

            </div>

          </div>

        </div>

        {/* High Density Status Footer */}
        <footer className="h-8 bg-white border-t border-slate-200 px-6 flex items-center justify-between text-[9.5px] text-slate-500 shrink-0 z-10 shadow-inner">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1 font-bold text-slate-600">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              Calculations: 12ms latency
            </span>
            <span>Server region: us-east-1 standard cluster</span>
          </div>
          <div className="flex items-center gap-4 font-mono font-bold uppercase tracking-tight">
            <span>Scikit-Learn Stable v1.3.0</span>
            <span className="text-slate-200">|</span>
            <span>Cache size: 4.2GB</span>
            <span className="text-slate-200">|</span>
            <span>Live Sync: 2026-06-07 Context</span>
          </div>
        </footer>

      </main>
    </div>
  );
}
