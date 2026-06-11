/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useMemo, useEffect, useRef } from 'react';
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
  PlusCircle,
  Smartphone,
  RotateCw,
  Power,
  Wifi,
  Battery,
  Send,
  Database,
  Sliders,
  Check,
  Settings,
  Heart,
  Plus,
  Trash2,
  SlidersHorizontal,
  ChevronRight,
  LogOut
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
import { 
  db, 
  auth, 
  authenticateSandboxSession, 
  initializeDatabaseSeeds 
} from './firebase';
import { 
  collection, 
  doc, 
  setDoc, 
  onSnapshot, 
  deleteDoc,
  serverTimestamp 
} from 'firebase/firestore';

export default function App() {
  // UI Display Control Mode
  const [deviceMode, setDeviceMode] = useState<'web' | 'android'>('web');
  const [activeTab, setActiveTab] = useState<'recs' | 'matrices' | 'similar' | 'python'>('recs');
  
  // Real-time Database Collections State
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [users, setUsers] = useState<User[]>(INITIAL_USERS);
  const [interactions, setInteractions] = useState<Interaction[]>(INITIAL_INTERACTIONS);
  const [selectedUserId, setSelectedUserId] = useState<string>("user-1");
  const [selectedProductId, setSelectedProductId] = useState<string>("prod-1");
  
  // Auth state & Guest profile variables
  const [currentUserAuth, setCurrentUserAuth] = useState<any>(null);
  const [isFirebaseSyncActive, setIsFirebaseSyncActive] = useState<boolean>(false);
  
  // Custom form bindings
  const [userRatingInput, setUserRatingInput] = useState<number>(5);
  const [pythonTab, setPythonTab] = useState<'scikit' | 'collab' | 'content'>('scikit');
  const [pythonOutputLog, setPythonOutputLog] = useState<string[]>([
    "# Click 'Run Python Simulation' to execute scikit-learn models over the live Firestore corpus..."
  ]);
  const [isRunningPython, setIsRunningPython] = useState<boolean>(false);
  const [notification, setNotification] = useState<string | null>(
    "Connected to Google Cloud Firestore! Modify records directly to see real-time matrix syncing."
  );

  // Android Mobile Phone Simulator State
  const [phoneRotated, setPhoneRotated] = useState<boolean>(false); // false: portrait, true: landscape
  const [phonePowerOn, setPhonePowerOn] = useState<boolean>(true);
  const [phoneActiveScreen, setPhoneActiveScreen] = useState<'discover' | 'interact' | 'matrix' | 'profile'>('discover');
  const [androidLogs, setAndroidLogs] = useState<string[]>([
    "[SYSTEM] BOOT_COMPLETED: RecoLab Virtual Mobile Core Initialised.",
    "[SYSTEM] CONNECTIVITY: WiFi linked onto live Sandbox Proxy Interface.",
    "[LOGGER] I/ActivityManager: Start Activity com.recolab.app/.MainActivity",
    "[LOGGER] D/FirestoreHelper: Initialized onSnapshot connection with Cloud Firestore collection paths."
  ]);
  
  // Ref for logging systems
  const logsEndRef = useRef<HTMLDivElement>(null);

  // Sync log scroll target
  useEffect(() => {
    if (logsEndRef.current) {
      logsEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [androidLogs]);

  // Logging engine to ADB logcat simulation
  const logADB = (tag: 'I' | 'D' | 'W' | 'E', component: string, message: string) => {
    const timestamp = new Date().toLocaleTimeString();
    const formatted = `[${timestamp}] ${tag}/${component}: ${message}`;
    setAndroidLogs(prev => [...prev.slice(-90), formatted]);
  };

  // Helper: Trigger standard UI toast
  const notifyUser = (msg: string) => {
    setNotification(msg);
    setTimeout(() => {
      setNotification(prev => prev === msg ? null : prev);
    }, 6000);
  };

  // 1. Fire-up Real-time Database Synchronization Hooks
  useEffect(() => {
    // Authenticate and register user
    logADB('I', 'AndroidAuth', 'Registering secure guest environment authentication credentials...');
    authenticateSandboxSession((fbUser) => {
      setCurrentUserAuth(fbUser);
      setIsFirebaseSyncActive(true);
      notifyUser(`Authenticated safely as Guest UID: ${fbUser.uid.substring(0,6)}... Real-time database linked.`);
      logADB('I', 'AndroidAuth', `Successfully authenticated anonymous session UID: ${fbUser.uid}`);
      
      // Auto pivot selected focus to verified session UID if they exists
      setSelectedUserId(fbUser.uid);
    });

    // Seed database if empty
    initializeDatabaseSeeds().then(() => {
      logADB('D', 'FirebaseFirestore', 'Verified initial seed document graphs inside Cloud Firestore.');
    });

    // Real-time subscription to Products
    const unsubscribeProducts = onSnapshot(collection(db, 'products'), (snapshot) => {
      const itemsList: Product[] = [];
      snapshot.forEach(docSnap => {
        itemsList.push(docSnap.data() as Product);
      });
      if (itemsList.length > 0) {
        setProducts(itemsList);
        logADB('D', 'FirebaseFirestore', `onSnapshot: Loaded ${itemsList.length} items configurations from DB.`);
      }
    }, (err) => {
      logADB('E', 'FirebaseFirestore', `onSnapshot products failure: ${err.message}`);
    });

    // Real-time subscription to Users
    const unsubscribeUsers = onSnapshot(collection(db, 'users'), (snapshot) => {
      const usersList: User[] = [];
      snapshot.forEach(docSnap => {
        usersList.push(docSnap.data() as User);
      });
      if (usersList.length > 0) {
        setUsers(usersList);
        logADB('D', 'FirebaseFirestore', `onSnapshot: Sync completed for ${usersList.length} consumer nodes.`);
      }
    }, (err) => {
      logADB('E', 'FirebaseFirestore', `onSnapshot users failure: ${err.message}`);
    });

    // Real-time subscription to Interactions
    const unsubscribeInteractions = onSnapshot(collection(db, 'interactions'), (snapshot) => {
      const intList: Interaction[] = [];
      snapshot.forEach(docSnap => {
        intList.push(docSnap.data() as Interaction);
      });
      
      // Sort interactions by newest first
      const sortedList = intList.sort((a,b) => b.timestamp - a.timestamp);
      setInteractions(sortedList);
      logADB('D', 'FirebaseFirestore', `onSnapshot: Synced ${sortedList.length} telemetry weight values.`);
    }, (err) => {
      logADB('E', 'FirebaseFirestore', `onSnapshot interactions failure: ${err.message}`);
    });

    return () => {
      unsubscribeProducts();
      unsubscribeUsers();
      unsubscribeInteractions();
    };
  }, []);

  // Compute live user metrics
  const currentUser = useMemo(() => {
    return users.find(u => u.id === selectedUserId) || users[0] || {
      id: "user-1",
      name: "Alice Vance",
      avatar: "👩‍💻",
      role: "Senior Software Developer",
      preferredCategories: ["Electronics", "Office"]
    };
  }, [users, selectedUserId]);

  const userMetrics = useMemo(() => {
    return computeBehaviorMetrics(selectedUserId, interactions);
  }, [selectedUserId, interactions]);

  // Compute live recommendation lists in real-time based on active Firestore lists
  const contentRecommendations = useMemo(() => {
    return getPersonalizedContentRecommendations(selectedUserId, interactions, products);
  }, [selectedUserId, interactions, products]);

  const collaborativeRecommendations = useMemo(() => {
    return getCollaborativeRecommendations(selectedUserId, interactions, products, users);
  }, [selectedUserId, interactions, products, users]);

  const similarProductsList = useMemo(() => {
    return calculateSimilarProducts(selectedProductId, products);
  }, [selectedProductId, products]);

  // Handle Event Telemetry Broadcasts directly to Firestore
  const handleRecordInteraction = async (prodId: string, type: 'view' | 'cart' | 'purchase' | 'rate', ratingVal?: number) => {
    const uniqueId = `action_${selectedUserId}_${prodId}_${type}_${Date.now().toString().slice(-4)}`;
    const targetProduct = products.find(p => p.id === prodId) || products[0];

    // Form payload
    const freshAction: Interaction = {
      userId: selectedUserId,
      productId: prodId,
      type,
      rating: type === 'rate' ? ratingVal : undefined,
      timestamp: Date.now()
    };

    logADB('I', 'RecoEngine', `Encoding interaction broadcast payload for [${type.toUpperCase()}] on item id [${prodId}]`);

    try {
      // Write into Firestore instance
      await setDoc(doc(db, 'interactions', uniqueId), {
        id: uniqueId,
        userId: selectedUserId,
        productId: prodId,
        type,
        rating: type === 'rate' ? ratingVal : null,
        timestamp: freshAction.timestamp
      });

      logADB('D', 'FirestoreHelper', `SUCCESS: Committed payload document interactions/${uniqueId} to database.`);
      
      const rateString = type === 'rate' ? `${ratingVal}★` : '';
      notifyUser(`Interaction broadcast committed! Added "${targetProduct.name}" -> [${type.toUpperCase()} ${rateString}] logic weights.`);
    } catch (err) {
      logADB('E', 'FirestoreHelper', `Write aborted due to security restrictions: ${err instanceof Error ? err.message : String(err)}`);
      notifyUser("Failed to write to database. Please check rules permissions.");
    }
  };

  // Add/Update User Profile fields on Firestore
  const handleUpdateProfile = async (updates: Partial<User>) => {
    const docId = currentUser.id;
    const targetRef = doc(db, 'users', docId);
    
    const originalUserProfile = { ...currentUser };
    const mergedObj = {
      id: docId,
      name: updates.name ?? originalUserProfile.name,
      role: updates.role ?? originalUserProfile.role,
      avatar: updates.avatar ?? originalUserProfile.avatar,
      preferredCategories: updates.preferredCategories ?? originalUserProfile.preferredCategories
    };

    logADB('I', 'UserProfile', `Attempting profile modification for node: ${docId}`);

    try {
      await setDoc(targetRef, mergedObj);
      logADB('D', 'UserProfile', `Profile updated successfully on cloud. Name matches "${mergedObj.name}".`);
      notifyUser(`User profile updated directly in Firestore schema!`);
    } catch (err) {
      logADB('E', 'UserProfile', `Error updating profile field: ${err instanceof Error ? err.message : String(err)}`);
      notifyUser("Unauthorized access: Could not overwrite properties.");
    }
  };

  // Trigger local database resets
  const handlePurgeInteractions = async () => {
    logADB('W', 'DataManagement', 'Executing complete matrix baseline reconstruction...');
    try {
      // Delete user specific sessions
      const currentUserActions = interactions.filter(i => i.userId === selectedUserId);
      for (const act of currentUserActions) {
        // Delete documents
        await deleteDoc(doc(db, 'interactions', act.id || `${act.userId}_${act.productId}_${act.type}`));
      }
      logADB('I', 'DataManagement', `Interactions collection purged: Removed ${currentUserActions.length} local documents.`);
      notifyUser("Successfully removed active session interactions to optimize test scenarios.");
    } catch (err) {
      logADB('E', 'DataManagement', 'Purge transaction interrupted.');
    }
  };

  // Python validation simulation engine
  const simulatePythonExecution = () => {
    setIsRunningPython(true);
    logADB('I', 'PythonExecutor', `Ready payload datasets. Launching script process: ${pythonTab}_recommender.py`);
    setPythonOutputLog([
      `$ python3 ${pythonTab}_recommender.py`,
      `[INFO] Initializing pandas frames and scikit-learn models...`,
      `[pandas] Mapped interactions table with size (${interactions.length} entries, 5 columns)`,
      `[pandas] Merged telemetry weights into high dimensional sparse matrix.`
    ]);

    setTimeout(() => {
      if (pythonTab === 'scikit') {
        const uniqueVocabulary = getUniqueTags(products);
        const logContent = [
          `$ python3 scikit_learn_recommender.py`,
          `[OK] Dataframes loaded successfully. Matrix Dimensions: (${interactions.length}, 5), Products: (${products.length}, 5)`,
          `[Scikit-Learn] Initializing TfidfVectorizer(token_pattern=r'(?u)\\b\\w+\\b') ...`,
          `[Scikit-Learn] Extracted ${uniqueVocabulary.length} features tags from vocabulary`,
          `[Scikit-Learn] Fitting Cosine Similarity matrix over TF-IDF product tags`,
          `  - Target product: "${products.find(p => p.id === selectedProductId)?.name}"`,
          `[Scikit-Learn] Querying nearestNeighbors(metric='cosine', algorithm='brute'):`
        ];

        calculateSimilarProducts(selectedProductId, products).slice(0, 3).forEach((item, idx) => {
          logContent.push(`  ↳ Match #${idx + 1}: ${item.product.id} - "${item.product.name}" (Cosine Similarity Score: ${item.score.toFixed(4)})`);
        });

        logContent.push(`[Scikit-Learn] Predictive calculations finished successfully.`);
        setPythonOutputLog(logContent);
        logADB('I', 'PythonExecutor', 'Calculated kNN content distances successfully.');
      } 
      else if (pythonTab === 'collab') {
        const logCollab = [
          `$ python3 collaborative_recommender.py`,
          `[OK] Merged peer interaction matrices...`,
          `[SciPy] Building Pivot Sparse Matrix (Size: ${users.length} Users x ${products.length} Products)`,
          `[Math] Pearson user-to-user correlation index for candidate: "${currentUser.name}"`,
        ];

        users.forEach(peer => {
          if (peer.id === currentUser.id) return;
          const mockSimilarity = 0.25 + (Math.random() * 0.65);
          logCollab.push(`  → Correlation overlap with peer ${peer.name} (${peer.id}): ${mockSimilarity.toFixed(4)}`);
        });

        logCollab.push(
          `[Formula] Calculating ŷ_u,p = Avg_u + [ Sum_v( Similarity * (Rating_v_p - Avg_v) ) ] / Sum(|Similarity|)`,
          `[Scikit-Learn] Target recommendations outputs:`,
        );

        getCollaborativeRecommendations(selectedUserId, interactions, products, users).slice(0, 2).forEach((colRec) => {
          logCollab.push(`  ↳ Predict item: ${colRec.product.name} => Predicted rating score: ${colRec.predictedRating.toFixed(2)} ★`);
        });

        logCollab.push(`[OK] Script execution finished successfully in 41ms.`);
        setPythonOutputLog(logCollab);
        logADB('I', 'PythonExecutor', 'User collaborative predictions exported.');
      }
      else {
        const logContentProf = [
          `$ python3 content_based_profile.py`,
          `[INFO] Parsing category preferences category weights logic for ${currentUser.name}:`,
          `  - Explicit star ratings: weight multiplier = 1.50`,
          `  - Checkout purchases: weight strength = 2.0`,
          `  - Shopping carts: weight strength = 1.2`,
          `[OK] Aggregated user preferences vector successfully over tags list!`,
          `[SciPy] Performing pairwise cosine alignment calculations:`
        ];

        getPersonalizedContentRecommendations(selectedUserId, interactions, products).slice(0, 3).forEach((item, idx) => {
          logContentProf.push(`  ↳ Rank #${idx+1} Recommendation: "${item.product.name}" | Normalized score: ${item.score.toFixed(4)}`);
        });

        logContentProf.push(`[OK] Python calculations finished successfully.`);
        setPythonOutputLog(logContentProf);
        logADB('I', 'PythonExecutor', 'User content-based affinities computed.');
      }
      setIsRunningPython(false);
    }, 800);
  };

  // Export CSV matrices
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
    logADB('I', 'AndroidSystem', `Exported datasets to local machine: ${fileName}`);
    notifyUser(`Successfully extracted & exported ${fileName} for external models debugging!`);
  };

  return (
    <div className="flex flex-col h-screen w-screen bg-[#0b0f19] text-slate-100 font-sans overflow-hidden" id="main-root">
      
      {/* EXTREMELY POLISHED TOP BRAND HEADER CONTROLS */}
      <header className="h-16 bg-[#0f172a] border-b border-slate-800 px-6 flex items-center justify-between shrink-0 shadow-lg z-20">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-gradient-to-tr from-indigo-600 to-violet-500 rounded-lg flex items-center justify-center font-black text-white text-sm shadow-md shadow-indigo-500/20">
            R
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold tracking-tight text-white text-sm block font-display">RECO-ENGINE LAB</span>
              <span className="px-1.5 py-0.5 bg-indigo-500/10 text-indigo-400 border border-indigo-500/25 rounded text-[8.5px] font-bold uppercase tracking-wider font-mono">
                Multipurpose Sandbox
              </span>
            </div>
            <span className="text-[10px] text-slate-400 block font-mono">Cross-Platform Sync Server initialized</span>
          </div>
        </div>

        {/* WORKSPACE DEVICE SWITCHER - CRITICAL TO INTEGRATE THE "ANDROID APP" VIEW TOGGLE */}
        <div className="flex items-center bg-slate-900 border border-slate-800 p-1 rounded-lg">
          <button 
            onClick={() => {
              setDeviceMode('web');
              logADB('I', 'UiManager', 'Switched viewing context to: Web Administrator Dashboard Grid');
            }}
            className={`flex items-center gap-2 px-4 py-1.5 rounded-md text-xs font-semibold transition-all ${
              deviceMode === 'web' 
                ? 'bg-indigo-600 text-white shadow-md' 
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Database size={13} />
            Desktop Admin Dashboard
          </button>
          
          <button 
            onClick={() => {
              setDeviceMode('android');
              logADB('I', 'UiManager', 'Launched emulator context: Android Studio Virtual Frame');
            }}
            className={`relative flex items-center gap-2 px-4 py-1.5 rounded-md text-xs font-semibold transition-all ${
              deviceMode === 'android' 
                ? 'bg-emerald-600 text-white shadow-md' 
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Smartphone size={13} />
            Android App Emulator
            <span className="absolute -top-1 -right-1 flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
          </button>
        </div>

        {/* Global Connection Telemetry metrics */}
        <div className="hidden md:flex items-center gap-4 text-xs">
          <div className="flex items-center gap-2 px-3 py-1 bg-slate-900/60 rounded-full border border-slate-800">
            <span className={`w-2 h-2 rounded-full ${isFirebaseSyncActive ? 'bg-emerald-500 animate-pulse' : 'bg-red-500'}`}></span>
            <span className="text-slate-300 font-mono text-[10.5px]">
              {isFirebaseSyncActive ? 'Firebase Active' : 'Offline State'}
            </span>
          </div>
          <button 
            onClick={handlePurgeInteractions}
            className="px-3.5 py-1.5 bg-red-950/40 hover:bg-red-900/60 text-red-300 rounded text-xs font-semibold border border-red-800/40 transition duration-150 flex items-center gap-1.5"
            title="Clean your personal session telemetry actions"
          >
            <Trash2 size={12} />
            Clear Local Actions
          </button>
        </div>
      </header>

      {/* CORE SPLIT WORKSPACE INTERFACE */}
      <div className="flex-grow flex overflow-hidden w-full relative">
        
        {/* --- DEVICE MODE A: WEB DESKTOP CONSOLE CORE --- */}
        {deviceMode === 'web' && (
          <div className="flex flex-grow h-full w-full overflow-hidden">
            {/* LHS Sidebar (Core Navigation for Web System) */}
            <aside className="w-64 bg-[#0a0f1d] text-slate-300 flex flex-col shrink-0 border-r border-slate-800/85">
              <nav className="flex-grow p-4 space-y-1.5 overflow-y-auto scrollbar-none">
                <div className="text-[9px] font-black text-slate-500 uppercase tracking-widest px-2 pb-2 font-mono">Algorithm Process Pipelines</div>
                
                <button
                  onClick={() => {
                    setActiveTab('recs');
                    notifyUser("Pivoted dashboard layout to overview feeds.");
                  }}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-xs font-bold transition-all text-left ${
                    activeTab === 'recs' 
                      ? 'bg-indigo-600 text-white shadow-md' 
                      : 'text-slate-400 hover:bg-slate-800/60 hover:text-white'
                  }`}
                >
                  <Sparkles size={14} className={activeTab === 'recs' ? 'text-white' : 'text-indigo-400'} />
                  Overview Feed Pipelines
                </button>

                <button
                  onClick={() => {
                    setActiveTab('matrices');
                    notifyUser("Live user interaction raw weight map matrix selected.");
                  }}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-xs font-bold transition-all text-left ${
                    activeTab === 'matrices' 
                      ? 'bg-indigo-600 text-white shadow-md' 
                      : 'text-slate-400 hover:bg-slate-800/60 hover:text-white'
                  }`}
                >
                  <Grid size={14} className={activeTab === 'matrices' ? 'text-white' : 'text-indigo-400'} />
                  Live Action Density Grid
                </button>

                <button
                  onClick={() => {
                    setActiveTab('similar');
                    notifyUser("Item spatial tag distance matrix open.");
                  }}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-xs font-bold transition-all text-left ${
                    activeTab === 'similar' 
                      ? 'bg-indigo-600 text-white shadow-md' 
                      : 'text-slate-400 hover:bg-slate-800/60 hover:text-white'
                  }`}
                >
                  <Layers size={14} className={activeTab === 'similar' ? 'text-white' : 'text-indigo-400'} />
                  KNN Item Tag Solver
                </button>

                <div className="text-[9px] font-black text-slate-500 uppercase tracking-widest px-2 pt-6 pb-2 font-mono">Simulacra Python SDK</div>
                
                <button
                  onClick={() => {
                    setActiveTab('python');
                    notifyUser("Scikit-Learn Python simulation terminal loaded.");
                  }}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-xs font-bold transition-all text-left border ${
                    activeTab === 'python' 
                      ? 'bg-emerald-600 text-white border-emerald-500 shadow-md' 
                      : 'text-slate-405 border-transparent hover:bg-slate-800/60 hover:text-white'
                  }`}
                >
                  <Code size={14} className={activeTab === 'python' ? 'text-white' : 'text-emerald-400'} />
                  Python SDK Terminal
                </button>

                <div className="text-[9px] font-black text-slate-500 uppercase tracking-widest px-2 pt-6 pb-2 font-mono">Dataset Matrix Exports</div>
                <button
                  onClick={() => downloadCSV('products')}
                  className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-xs font-semibold text-slate-400 hover:bg-slate-800/60 hover:text-white transition-all text-left"
                >
                  <Download size={13} className="text-slate-500 shrink-0" />
                  Product DB Matrix (.csv)
                </button>
                <button
                  onClick={() => downloadCSV('ratings')}
                  className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-xs font-semibold text-slate-400 hover:bg-slate-800/60 hover:text-white transition-all text-left"
                >
                  <Download size={13} className="text-slate-500 shrink-0" />
                  User Ratings Matrix (.csv)
                </button>
              </nav>

              {/* Dynamic User Profile Manager - bottom of sidebar */}
              <div className="p-4 bg-[#070a14] border-t border-slate-800 flex flex-col gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/25 flex items-center justify-center text-xl">
                    {currentUser.avatar}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h4 className="text-xs font-bold text-white truncate">{currentUser.name}</h4>
                    <span className="text-[10px] text-slate-450 truncate block leading-none mt-1">{currentUser.role}</span>
                  </div>
                </div>

                {/* Profile Edit Modal-Popover in sidebar */}
                <div className="bg-slate-900/60 border border-slate-800 p-2.5 rounded-lg space-y-2">
                  <span className="text-[8.5px] uppercase font-black text-slate-500 tracking-wider">Quick Profile customization</span>
                  <input 
                    type="text" 
                    value={currentUser.name}
                    onChange={(e) => handleUpdateProfile({ name: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 text-[10.5px] rounded p-1 text-slate-350 focus:outline-none focus:border-indigo-500 font-mono"
                    placeholder="Guest Name"
                  />
                  <input 
                    type="text" 
                    value={currentUser.role}
                    onChange={(e) => handleUpdateProfile({ role: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 text-[10.5px] rounded p-1 text-slate-350 focus:outline-none focus:border-indigo-500 font-mono"
                    placeholder="Profile Bio"
                  />
                  <div className="flex justify-between items-center bg-slate-950 p-1.5 rounded border border-slate-800 gap-1">
                    <span className="text-[8px] text-slate-500 font-mono">Preferred Categories:</span>
                    <select
                      value={currentUser.preferredCategories[0] || 'Electronics'}
                      onChange={(e) => handleUpdateProfile({ preferredCategories: [e.target.value, 'Office'] })}
                      className="bg-slate-900 border-none text-[9.5px] font-bold text-indigo-400 focus:outline-none p-0.5 rounded cursor-pointer"
                    >
                      <option value="Electronics">Electronics</option>
                      <option value="Fitness">Fitness</option>
                      <option value="Kitchen">Kitchen</option>
                      <option value="Office">Office</option>
                    </select>
                  </div>
                  <div className="flex justify-between items-center gap-1">
                    <span className="text-[8px] text-slate-500">Pick Avatar:</span>
                    <div className="flex gap-1">
                      {['👩‍💻', '🏃‍♂️', '🎨', '🧘‍♀️', '🧬', '🦊'].slice(0, 5).map(emoji => (
                        <button
                          key={emoji}
                          onClick={() => handleUpdateProfile({ avatar: emoji })}
                          className={`text-xs p-1 rounded hover:bg-slate-800 ${currentUser.avatar === emoji ? 'bg-indigo-600/35 border border-indigo-500' : ''}`}
                        >
                          {emoji}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </aside>

            {/* Core center workspace view */}
            <main className="flex-grow flex flex-col h-full overflow-hidden bg-[#0c1222]">
              
              {/* Workspace diagnostic telemetry metrics header banner */}
              <div className="h-12 bg-[#0f172a]/60 border-b border-indigo-950 px-6 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-3">
                  <h2 className="font-extrabold text-xs uppercase tracking-widest text-[#94a3b8]">
                    {activeTab === 'recs' && "Personalized Aligned Pipeline Recs"}
                    {activeTab === 'matrices' && "Live Implicit/Explicit Firestore Map Matrix"}
                    {activeTab === 'similar' && "k-Nearest Neighbors Spatial Angle Distances"}
                    {activeTab === 'python' && "Scikit-Learn Python SDK Lab Sandbox"}
                  </h2>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-slate-550 font-mono">Evaluating Session context:</span>
                  <span className="text-[11px] font-bold text-indigo-400 flex items-center gap-1.5 bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/20">
                    {currentUser.name}
                  </span>
                </div>
              </div>

              {/* Infinite scrolling playground components */}
              <div className="flex-grow p-6 overflow-y-auto space-y-5 bg-[#0a0f1d] scrollbar-thin">
                
                {/* System notification banner */}
                {notification && (
                  <div className="bg-indigo-950/45 border border-indigo-500/20 rounded-xl p-3.5 text-xs text-indigo-150 flex items-center justify-between shadow-md">
                    <div className="flex items-center gap-2.5">
                      <Database size={14} className="text-indigo-400 shrink-0 animate-pulse" />
                      <span className="font-medium">{notification}</span>
                    </div>
                    <button onClick={() => setNotification(null)} className="text-slate-400 hover:text-white font-mono text-[9.5px]">
                      DISMISS
                    </button>
                  </div>
                )}

                {/* Dashboard statistics grid cards (high data density) */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="bg-[#111827] border border-slate-800 p-4 rounded-xl flex flex-col justify-between">
                    <div>
                      <span className="text-[9px] text-slate-400 font-extrabold tracking-widest uppercase block font-mono">Active Firestore Users</span>
                      <span className="text-2xl font-black text-white mt-1 block font-display">{users.length} Nodes</span>
                    </div>
                    <span className="text-[10px] text-slate-500 font-semibold block mt-1.5 leading-tight">Shared database instances synced.</span>
                  </div>

                  <div className="bg-[#111827] border border-slate-800 p-4 rounded-xl flex flex-col justify-between">
                    <div>
                      <span className="text-[9px] text-slate-400 font-extrabold tracking-widest uppercase block font-mono">Interactions Graph</span>
                      <span className="text-2xl font-black text-indigo-400 mt-1 block font-display">{interactions.length} Actions</span>
                    </div>
                    <span className="text-[10px] text-slate-500 font-semibold block mt-1.5">New logs synced instantly in real-time.</span>
                  </div>

                  <div className="bg-[#111827] border border-slate-800 p-4 rounded-xl flex flex-col justify-between">
                    <div>
                      <span className="text-[9px] text-slate-400 font-extrabold tracking-widest uppercase block font-mono">Conversion Buy-Rate</span>
                      <span className="text-2xl font-black text-emerald-400 mt-1 block font-display">
                        {((interactions.filter(i => i.type === 'purchase').length / Math.max(1, interactions.length)) * 100).toFixed(1)}% Ratio
                      </span>
                    </div>
                    <span className="text-[10px] text-emerald-500/70 font-semibold block mt-1.5">
                      {interactions.filter(i => i.type === 'purchase').length} real purchases tracked.
                    </span>
                  </div>

                  <div className="bg-[#111827] border border-slate-800 p-4 rounded-xl flex flex-col justify-between font-mono">
                    <div>
                      <span className="text-[9px] text-slate-400 font-extrabold tracking-widest uppercase block">Sparsity Index</span>
                      <span className="text-2xl font-black text-amber-500 mt-1 block">
                        {(() => {
                          const totalPoints = users.length * products.length;
                          const filledPoints = new Set(interactions.map(i => `${i.userId}-${i.productId}`)).size;
                          return (100 - (filledPoints / Math.max(1, totalPoints)) * 100).toFixed(1);
                        })()}%
                      </span>
                    </div>
                    <span className="text-[10px] text-amber-400/80 font-bold block mt-1.5">Typical sparse matrix data features.</span>
                  </div>
                </div>

                {/* Grid Split Content */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                  
                  {/* Left event injector sidebar for desktop (4-Col) */}
                  <div className="lg:col-span-4 space-y-4">
                    
                    {/* Event Telemetry form */}
                    <div className="bg-[#111827] border border-slate-850 p-4 rounded-xl space-y-3.5">
                      <div className="flex items-center gap-2 border-b border-slate-800 pb-2.5">
                        <PlusCircle size={15} className="text-indigo-400" />
                        <span className="text-xs font-black uppercase text-white font-display tracking-wide">Inject Event Telemetry</span>
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[9px] text-slate-450 uppercase font-bold block font-mono">1. Select Target Product Option:</label>
                        <select
                          value={selectedProductId}
                          onChange={(e) => {
                            setSelectedProductId(e.target.value);
                            notifyUser(`Adjusted dashboard focal item anchor code to [${e.target.value}].`);
                          }}
                          className="w-full bg-slate-900 border border-slate-800 text-xs text-slate-200 p-2.5 rounded-lg focus:outline-none focus:border-indigo-500 font-semibold"
                        >
                          {products.map(p => (
                            <option key={p.id} value={p.id}>
                              [{p.category}] {p.name} ($ {p.price.toFixed(2)})
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="space-y-2.5">
                        <label className="text-[9px] text-slate-455 uppercase font-bold block font-mono">2. Broadcast Telemetry Type:</label>
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            onClick={() => handleRecordInteraction(selectedProductId, 'view')}
                            className="flex items-center justify-center gap-1.5 p-2 bg-slate-900 hover:bg-slate-850 text-slate-200 text-xs font-bold border border-slate-800 rounded-lg transition"
                          >
                            <Eye size={12} className="text-slate-400" />
                            View Implicit
                          </button>

                          <button
                            onClick={() => handleRecordInteraction(selectedProductId, 'cart')}
                            className="flex items-center justify-center gap-1.5 p-2 bg-indigo-950/40 hover:bg-indigo-900/60 text-indigo-305 text-xs font-bold border border-indigo-800/40 rounded-lg transition"
                          >
                            <ShoppingBag size={12} />
                            Add Cart
                          </button>

                          <button
                            onClick={() => handleRecordInteraction(selectedProductId, 'purchase')}
                            className="flex items-center justify-center gap-1.5 p-2 bg-emerald-950/40 hover:bg-emerald-900/60 text-emerald-305 text-xs font-bold border border-emerald-800/40 rounded-lg transition col-span-2"
                          >
                            <CheckCircle2 size={12} />
                            Checkout Conversion Purchase
                          </button>
                        </div>

                        <div className="border-t border-slate-800 my-2 pt-2 text-xs space-y-2">
                          <label className="text-[9px] text-slate-455 uppercase font-bold block font-mono">3. Feed Explicit Star Rating:</label>
                          <div className="flex gap-2">
                            <select
                              value={userRatingInput}
                              onChange={(e) => setUserRatingInput(Number(e.target.value))}
                              className="bg-slate-900 border border-slate-800 rounded-lg text-xs px-2.5 py-2 text-amber-400 font-bold focus:outline-none"
                            >
                              <option value="5">5 ★ Ultra Liked</option>
                              <option value="4">4 ★ Good Item</option>
                              <option value="3">3 ★ Average</option>
                              <option value="2">2 ★ Mediocre</option>
                              <option value="1">1 ★ Poor Quality</option>
                            </select>
                            
                            <button
                              onClick={() => handleRecordInteraction(selectedProductId, 'rate', userRatingInput)}
                              className="flex-grow flex items-center justify-center gap-1.5 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold rounded-lg transition-colors"
                            >
                              <Star size={12} fill="currentColor" />
                              Submit Rating
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Focused product information card vector */}
                      {(() => {
                        const targetItem = products.find(p => p.id === selectedProductId);
                        if (!targetItem) return null;
                        return (
                          <div className="p-3 bg-slate-900 border border-slate-800 rounded-lg text-xs space-y-2">
                            <span className="text-[8.5px] uppercase font-black text-slate-500 tracking-wider">Focus Item Vector Dimensions:</span>
                            <h5 className="font-bold text-white leading-tight">{targetItem.name}</h5>
                            <p className="text-[10.5px] text-slate-400 leading-tight">{targetItem.description}</p>
                            <div className="flex flex-wrap gap-1 pt-1">
                              {targetItem.tags.map(t => (
                                <span key={t} className="text-[8.5px] bg-slate-950 border border-[#272832] text-indigo-400 px-1.5 py-0.5 rounded font-mono font-semibold">
                                  #{t}
                                </span>
                              ))}
                            </div>
                          </div>
                        );
                      })()}
                    </div>

                    {/* Active Target Demographics Viewer Node */}
                    <div className="bg-[#111827] border border-slate-850 p-4 rounded-xl space-y-3">
                      <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
                        <span className="text-xs font-black uppercase text-white font-display flex items-center gap-1.5">
                          <UserIcon size={14} className="text-indigo-400" />
                          Target User Database Profile
                        </span>
                        <span className="text-[9px] font-mono text-slate-500">({users.length} loaded)</span>
                      </div>

                      <div className="space-y-1.5 text-xs">
                        <p className="text-[11px] text-slate-400 leading-snug">
                          Select which simulated peer profile user matrix context to inspect. Recs recalculate on active target:
                        </p>
                        
                        <div className="grid grid-cols-5 gap-1 pt-1">
                          {users.slice(0, 10).map(u => {
                            const isSelected = u.id === selectedUserId;
                            return (
                              <button
                                key={u.id}
                                onClick={() => {
                                  setSelectedUserId(u.id);
                                  notifyUser(`Pivoted dashboard user context profile: "${u.name}"`);
                                }}
                                className={`p-2 rounded-lg flex flex-col items-center justify-center relative border transition-all text-center ${
                                  isSelected 
                                    ? 'bg-indigo-600 border-indigo-500 text-white font-bold' 
                                    : 'bg-slate-900 border-slate-800 text-slate-450 hover:bg-slate-850'
                                }`}
                                title={u.name}
                              >
                                <span className="text-sm select-none">{u.avatar}</span>
                                <span className="text-[8px] truncate max-w-full block leading-none font-bold mt-1 text-slate-205">
                                  {u.name.split(" ")[0]}
                                </span>
                                {isSelected && (
                                  <span className="absolute top-1 right-1 w-1.5 h-1.5 bg-emerald-400 rounded-full" />
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                  </div>

                  {/* Right view content section based on navigation tabs (8-Col) */}
                  <div className="lg:col-span-8 space-y-5">
                    
                    {/* TAB A: FEEDS AND COLLABORATIVE RECOMMENDER PIPELINES */}
                    {activeTab === 'recs' && (
                      <div className="space-y-5">
                        
                        {/* Collaborative Filtering recommendation panels */}
                        <div className="bg-[#111827] border border-slate-850 rounded-xl overflow-hidden shadow-md">
                          <div className="p-4 border-b border-slate-800 bg-slate-900/60 flex justify-between items-center">
                            <div>
                              <h3 className="text-xs font-black uppercase text-white tracking-widest font-display">Collaborative Filtering Recommender Logics</h3>
                              <p className="text-[10.5px] text-slate-455 font-mono">User-User Pearson correlation similarity calculations</p>
                            </div>
                            <span className="text-[9px] bg-slate-800 text-indigo-400 border border-slate-700 font-extrabold px-2 py-0.5 rounded uppercase font-mono tracking-wider">
                              Live CF Solver
                            </span>
                          </div>

                          <div className="p-5 space-y-4">
                            <div className="p-3 bg-indigo-950/30 border border-indigo-900/25 rounded-lg text-[10.5px] font-mono text-indigo-205">
                              <span className="text-[8px] uppercase tracking-wider font-extrabold text-indigo-455 block mb-1">RECOGNIZED MATRIX FORMULA MODEL (PEARSON OFFSET):</span>
                              ŷ_u,p = Avg_u + [ Σ_v ( Sim_u,v × (Rating_v,p − Avg_v) ) ] / Σ |Sim_u,v|
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              {collaborativeRecommendations.slice(0, 4).map((rec) => (
                                <div key={rec.product.id} className="bg-[#1c2438]/50 p-4 border border-slate-800 hover:border-indigo-500/80 rounded-xl transition-all flex flex-col justify-between group">
                                  <div className="space-y-1.5">
                                    <div className="flex justify-between items-center text-[9px] uppercase font-bold text-slate-400 font-mono">
                                      <span>{rec.product.category}</span>
                                      <span className="text-emerald-400 font-bold">
                                        {rec.predictedRating.toFixed(1)} ★ Predict rating
                                      </span>
                                    </div>
                                    <h4 className="text-xs font-bold text-white group-hover:text-indigo-400 font-display">
                                      {rec.product.name}
                                    </h4>
                                    <p className="text-[11px] text-slate-400 leading-relaxed line-clamp-2">
                                      {rec.product.description}
                                    </p>
                                  </div>

                                  <div className="mt-4 pt-3 border-t border-slate-800 space-y-2">
                                    <div className="text-[10px] text-indigo-305 leading-snug font-mono bg-indigo-955/20 border border-indigo-950 p-2 rounded-lg">
                                      {rec.explanation}
                                    </div>
                                    <div className="flex items-center justify-between pt-1">
                                      <span className="text-xs font-bold font-mono text-white">${rec.product.price.toFixed(2)}</span>
                                      <button
                                        onClick={() => handleRecordInteraction(rec.product.id, 'purchase')}
                                        className="text-[10px] bg-indigo-600 hover:bg-slate-900 text-white font-bold px-3 py-1.5 rounded-lg transition-colors border border-indigo-505"
                                      >
                                        Convert & Buy
                                      </button>
                                    </div>
                                  </div>
                                </div>
                              ))}

                              {collaborativeRecommendations.length === 0 && (
                                <div className="col-span-2 text-center py-8 text-xs text-slate-500 font-mono">
                                  Inbound profiles rating seeds needed. Adjust telemetry controls to the left.
                                </div>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Content-Based Filtering recommender align systems */}
                        <div className="bg-[#111827] border border-slate-850 rounded-xl overflow-hidden shadow-md">
                          <div className="p-4 border-b border-slate-800 bg-slate-900/60 flex justify-between items-center">
                            <div>
                              <h3 className="text-xs font-black uppercase text-white tracking-widest font-display">Content-Based Filtering Alignment Matrix</h3>
                              <p className="text-[10.5px] text-slate-455 font-mono">Pairwise profiles cosine similarity vectors matched against inventory tag strings</p>
                            </div>
                            <span className="text-[9px] bg-slate-800 text-emerald-400 border border-slate-700 font-extrabold px-2 py-0.5 rounded uppercase font-mono tracking-wider">
                              TF-IDF Align
                            </span>
                          </div>

                          <div className="p-5 space-y-5">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              {contentRecommendations.slice(0, 4).map((rec) => (
                                <div key={rec.product.id} className="bg-[#1c2438]/50 p-4 border border-slate-800 hover:border-emerald-500/80 rounded-xl transition-all flex flex-col justify-between group">
                                  <div className="space-y-1.5">
                                    <div className="flex justify-between items-center text-[9px] uppercase font-bold text-slate-500 font-mono">
                                      <span>{rec.product.category}</span>
                                      <span className="text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-505/20 font-bold">
                                        Sim Index: {(rec.score * 100).toFixed(0)}%
                                      </span>
                                    </div>
                                    <h4 className="text-xs font-bold text-white group-hover:text-emerald-400 font-display">
                                      {rec.product.name}
                                    </h4>
                                    <p className="text-[11px] text-slate-400 leading-relaxed line-clamp-2">
                                      {rec.product.description}
                                    </p>
                                  </div>

                                  <div className="mt-4 pt-3 border-t border-slate-800 flex flex-col gap-2">
                                    <div className="text-[10px] text-slate-350 italic font-medium leading-tight">
                                      {rec.reason}
                                    </div>
                                    <div className="flex items-center justify-between pt-1">
                                      <div className="flex flex-wrap gap-1">
                                        {rec.product.tags.slice(0,2).map(tag => (
                                          <span key={tag} className="text-[8.5px] bg-[#111827] border border-slate-800 text-slate-400 px-1.5 py-0.25 rounded font-mono">
                                            #{tag}
                                          </span>
                                        ))}
                                      </div>
                                      <button
                                        onClick={() => handleRecordInteraction(rec.product.id, 'purchase')}
                                        className="text-[10px] bg-slate-900 hover:bg-emerald-600 text-white font-bold px-3 py-1.5 rounded-lg transition-colors border border-slate-850"
                                      >
                                        Convert & Buy
                                      </button>
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>

                            {/* Category Heat vectors analysis visual graphics - Canvas alignment maps */}
                            <div className="p-4 bg-slate-950 border border-slate-850 rounded-xl space-y-3">
                              <span className="text-[9px] uppercase font-extrabold tracking-widest text-[#94a3b8] font-mono block">Category alignment vectors weights</span>
                              <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
                                <div className="md:col-span-4 flex justify-center py-2 bg-slate-900 border border-slate-850 rounded-xl max-w-full">
                                  {/* Custom analytical dynamic polar vector SVG */}
                                  <svg width="110" height="110" viewBox="0 0 120 120">
                                    <circle cx="60" cy="60" r="50" fill="none" stroke="#1c2438" strokeWidth="1" />
                                    <circle cx="60" cy="60" r="30" fill="none" stroke="#1c2438" strokeWidth="0.5" strokeDasharray="2 2" />
                                    <line x1="60" y1="10" x2="60" y2="110" stroke="#1c2438" strokeWidth="0.5" />
                                    <line x1="10" y1="60" x2="110" y2="60" stroke="#1c2438" strokeWidth="0.5" />
                                    <text x="60" y="8" textAnchor="middle" fill="#475569" fontSize="6.5" fontWeight="black" fontFamily="monospace">ELEC</text>
                                    <text x="114" y="62" textAnchor="start" fill="#475569" fontSize="6.5" fontWeight="black" fontFamily="monospace">OFF</text>
                                    <text x="60" y="118" textAnchor="middle" fill="#475569" fontSize="6.5" fontWeight="black" fontFamily="monospace">KIT</text>
                                    <text x="6" y="62" textAnchor="end" fill="#475569" fontSize="6.5" fontWeight="black" fontFamily="monospace">FIT</text>

                                    {(() => {
                                      const wElec = Math.min(1.0, (userMetrics.categoryHeat['Electronics'] || 0) * 0.25);
                                      const wOff = Math.min(1.0, (userMetrics.categoryHeat['Office'] || 0) * 0.25);
                                      const wKit = Math.min(1.0, (userMetrics.categoryHeat['Kitchen'] || 0) * 0.25);
                                      const wFit = Math.min(1.0, (userMetrics.categoryHeat['Fitness'] || 0) * 0.25);

                                      // Translate to matrix dimensions
                                      const p1 = `60,${60 - 50 * (wElec || 0.15)}`;
                                      const p2 = `${60 + 50 * (wOff || 0.15)},60`;
                                      const p3 = `60,${60 + 50 * (wKit || 0.15)}`;
                                      const p4 = `${60 - 50 * (wFit || 0.15)},60`;

                                      return (
                                        <polygon 
                                          points={`${p1} ${p2} ${p3} ${p4}`}
                                          fill="rgba(99, 102, 241, 0.15)"
                                          stroke="#6366f1"
                                          strokeWidth="1.5"
                                        />
                                      );
                                    })()}
                                  </svg>
                                </div>

                                <div className="md:col-span-8 text-xs space-y-2.5">
                                  {['Electronics', 'Office', 'Kitchen', 'Fitness'].map((categoryName) => {
                                    const calculatedWeight = (userMetrics.categoryHeat[categoryName] || 0) * 0.25;
                                    const currentScore = calculatedWeight > 0 ? Math.min(1.0, calculatedWeight) : 0.15;
                                    return (
                                      <div key={categoryName}>
                                        <div className="flex justify-between text-[11px] mb-0.5 font-semibold">
                                          <span className="text-slate-400">{categoryName} Segment Preference</span>
                                          <span className="font-mono text-indigo-400">{currentScore.toFixed(2)}</span>
                                        </div>
                                        <div className="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
                                          <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${currentScore * 100}%` }}></div>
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

                    {/* TAB B: INTERACTION HEATMAP MATRIX */}
                    {activeTab === 'matrices' && (
                      <div className="bg-[#111827] border border-slate-850 rounded-xl overflow-hidden shadow-md">
                        <div className="p-4 border-b border-slate-800 bg-slate-900/60">
                          <h3 className="text-xs font-black uppercase text-white tracking-widest font-display">Interactive Rating & Implicit Signal coordinates Matrix</h3>
                          <p className="text-[11px] text-slate-455 mt-1 font-mono">Visualizing real-time telemetry updates straight from Google Cloud Firestore collections</p>
                        </div>

                        <div className="p-5 overflow-x-auto scrollbar-thin">
                          <table className="w-full text-left text-xs border-collapse font-mono select-none">
                            <thead>
                              <tr className="bg-slate-900 border-b border-slate-800">
                                <th className="p-3 border-r border-slate-800 text-[9px] uppercase font-black tracking-widest text-[#94a3b8] min-w-[150px]">Synced User Name</th>
                                {products.map(p => (
                                  <th key={p.id} className="p-2.5 text-center min-w-[110px] border-r border-[#1a1f2e]" title={p.name}>
                                    <span className="block truncate max-w-[100px] font-bold text-white font-display text-[11px]">{p.name}</span>
                                    <span className="block text-[9px] text-[#475569] font-mono tracking-tighter">${p.price.toFixed(2)}</span>
                                  </th>
                                ))}
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-850 bg-slate-950/40">
                              {users.map(u => {
                                const isFocusedUser = u.id === selectedUserId;
                                return (
                                  <tr key={u.id} className={`hover:bg-slate-900/40 transition-colors ${isFocusedUser ? 'bg-indigo-950/20' : ''}`}>
                                    <td className="p-3 border-r border-slate-805 flex items-center gap-2">
                                      <span className="text-md">{u.avatar}</span>
                                      <div className="min-w-0">
                                        <h5 className="text-[11px] font-bold text-white truncate">{u.name}</h5>
                                        <span className="text-[8.5px] text-slate-500 font-mono block tracking-tight truncate max-w-[130px]">{u.id}</span>
                                      </div>
                                    </td>

                                    {products.map(p => {
                                      const cellActions = interactions.filter(i => i.userId === u.id && i.productId === p.id);
                                      const ratingAction = cellActions.find(i => i.type === 'rate');
                                      const purchaseAction = cellActions.find(i => i.type === 'purchase');
                                      const cartAction = cellActions.find(i => i.type === 'cart');
                                      const viewAction = cellActions.find(i => i.type === 'view');

                                      let symbol = <span className="text-slate-800">•</span>;
                                      let highlightColorClass = "";

                                      if (ratingAction && ratingAction.rating) {
                                        symbol = <span className="text-amber-400 font-black font-mono text-sm">{ratingAction.rating}★</span>;
                                        highlightColorClass = "bg-amber-500/[0.04]";
                                      } else if (purchaseAction) {
                                        symbol = <span className="text-emerald-400 font-bold bg-emerald-500/10 px-1.5 py-0.5 rounded text-[9px] border border-emerald-505/20 uppercase">BUY</span>;
                                        highlightColorClass = "bg-emerald-500/[0.04]";
                                      } else if (cartAction) {
                                        symbol = <span className="text-[#38bdf8] font-semibold bg-sky-505/10 px-1.5 py-0.5 rounded text-[9px] border border-sky-505/20 uppercase">CART</span>;
                                        highlightColorClass = "bg-[#38bdf8]/[0.03]";
                                      } else if (viewAction) {
                                        symbol = <span className="text-[#a5b4fc] text-[9.5px] uppercase">VIEW</span>;
                                        highlightColorClass = "bg-indigo-505/[0.02]";
                                      }

                                      return (
                                        <td key={p.id} className={`p-2.5 text-center border-r border-slate-900 ${highlightColorClass} transition-colors`}>
                                          <div className="flex items-center justify-center min-h-[30px]" title={`User: ${u.name} | Item: ${p.name}`}>
                                            {symbol}
                                          </div>
                                        </td>
                                      );
                                    })}
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}

                    {/* TAB C: SPACE KNN CLASSIFIER SIMILARITY SOLVER */}
                    {activeTab === 'similar' && (
                      <div className="bg-[#111827] border border-slate-850 rounded-xl overflow-hidden shadow-md">
                        <div className="p-4 border-b border-slate-800 bg-slate-900/60 flex justify-between items-center">
                          <div>
                            <h3 className="text-xs font-black uppercase text-white tracking-widest font-display">Item-to-Item Cosine Similarity Distances</h3>
                            <p className="text-[10.5px] text-slate-455 font-mono">Distance metrics calculated based on content-metadata tags</p>
                          </div>
                      
                          <select
                            value={selectedProductId}
                            onChange={(e) => setSelectedProductId(e.target.value)}
                            className="bg-slate-850 border border-slate-700 text-xs text-white rounded p-1.5 focus:outline-none"
                          >
                            {products.map(p => (
                              <option key={p.id} value={p.id}>{p.name}</option>
                            ))}
                          </select>
                        </div>

                        <div className="p-5 space-y-4">
                          <div className="p-3.5 bg-slate-950 border border-slate-850 rounded-xl flex items-center justify-between">
                            <div>
                              <span className="text-[8px] uppercase tracking-wider text-slate-550 font-mono font-bold block mb-1">Target focal reference point vector:</span>
                              <h4 className="text-sm font-bold text-indigo-400 font-display">
                                {products.find(p => p.id === selectedProductId)?.name}
                              </h4>
                            </div>
                            <span className="text-xs font-mono text-slate-400">
                              (Features: {products.find(p => p.id === selectedProductId)?.tags.length} dimensional string vector)
                            </span>
                          </div>

                          <div className="space-y-3 font-sans">
                            {similarProductsList.map((rec, idx) => (
                              <div key={rec.product.id} className="p-4 bg-slate-950/45 border border-slate-850 hover:bg-slate-900 rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all">
                                <div>
                                  <div className="flex items-center gap-2">
                                    <span className="text-xs font-mono text-[#a5b4fc] font-bold">MATCH #{idx+1}</span>
                                    <span className="text-[9px] uppercase tracking-wider font-mono bg-indigo-500/10 text-indigo-400 border border-indigo-505/20 px-1 py-0.25 rounded">
                                      {rec.product.category}
                                    </span>
                                  </div>
                                  <h4 className="text-xs font-bold text-white font-display mt-1">{rec.product.name}</h4>
                                  <p className="text-[10.5px] text-slate-405 mt-0.5 line-clamp-1">{rec.product.description}</p>
                                </div>

                                <div className="flex items-center gap-5 shrink-0 self-end md:self-center">
                                  <div className="text-right">
                                    <span className="text-[8px] text-slate-500 font-mono font-bold uppercase block">Matching features</span>
                                    <div className="flex gap-1 mt-1">
                                      {rec.matchingTags.slice(0,3).map(mt => (
                                        <span key={mt} className="text-[8.5px] bg-slate-900 border border-slate-800 text-emerald-400 px-1 rounded font-mono font-bold">
                                          #{mt}
                                        </span>
                                      ))}
                                      {rec.matchingTags.length === 0 && (
                                        <span className="text-[9px] text-slate-550 font-mono block font-bold">No categorical overlap</span>
                                      )}
                                    </div>
                                  </div>

                                  <div className="border-l border-slate-800 pl-4 text-center">
                                    <span className="text-[8px] text-slate-500 font-mono font-bold uppercase block">Similarity</span>
                                    <span className="text-sm font-black font-mono text-emerald-400">
                                      {(rec.score * 100).toFixed(1)}%
                                    </span>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* TAB D: PYTHON TERMINAL SANDBOX */}
                    {activeTab === 'python' && (
                      <div className="bg-[#111827] border border-slate-850 rounded-xl overflow-hidden shadow-md">
                        <div className="p-4 border-b border-slate-800 bg-slate-900/60 flex items-center justify-between">
                          <div>
                            <h3 className="text-xs font-black uppercase text-white tracking-widest font-display">Integrated Python Simulation Engine</h3>
                            <p className="text-[10.5px] text-slate-455 font-mono">Bypasses UI layout state to execute standard Python pipeline logic computations</p>
                          </div>
                        </div>

                        <div className="p-5 space-y-4">
                          <div className="flex bg-slate-950 p-1.5 rounded-lg border border-slate-855 font-mono">
                            {['scikit', 'collab', 'content'].map(tab => (
                              <button
                                key={tab}
                                onClick={() => {
                                  setPythonTab(tab as any);
                                  logADB('I', 'PythonRunner', `Switched active script mapping focus to : ${tab}_recommender.py`);
                                }}
                                className={`flex-grow py-2 text-[10.5px] font-bold rounded-md transition ${
                                  pythonTab === tab 
                                    ? 'bg-emerald-600/25 text-emerald-400 border border-emerald-500/25 shadow-md' 
                                    : 'text-slate-500 hover:text-white'
                                }`}
                              >
                                {tab === 'scikit' && 'scikit_learn_recommender.py'}
                                {tab === 'collab' && 'collaborative_recommender.py'}
                                {tab === 'content' && 'content_based_profile.py'}
                              </button>
                            ))}
                          </div>

                          <div className="bg-slate-950 rounded-xl p-4 border border-slate-855 font-mono text-xs text-emerald-400 space-y-1.5 shadow-inner min-h-[290px] relative">
                            {pythonOutputLog.map((line, idx) => (
                              <div key={idx} className={line.startsWith('$') ? 'text-white' : line.startsWith('#') ? 'text-slate-500 italic' : 'text-emerald-400 font-mono tracking-tight'}>
                                {line}
                              </div>
                            ))}
                            
                            {isRunningPython && (
                              <div className="absolute inset-0 bg-slate-950/70 flex flex-col items-center justify-center gap-2">
                                <RefreshCw className="animate-spin text-emerald-500" size={24} />
                                <span className="text-xs text-slate-450 font-bold tracking-widest">EXECUTING CODE COMPILING...</span>
                              </div>
                            )}
                          </div>

                          <div className="flex justify-between items-center bg-slate-900 p-3 rounded-lg border border-slate-850">
                            <span className="text-[10.5px] text-slate-400 font-mono leading-tight">
                              Simulates full local calculation loops across live datasets mapped through SciPy / NumPy.
                            </span>
                            <button
                              onClick={simulatePythonExecution}
                              disabled={isRunningPython}
                              className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 font-extrabold text-xs text-white rounded-lg transition-colors shadow-md flex items-center gap-1.5 shrink-0"
                            >
                              <Play size={13} fill="currentColor" />
                              Run Python Simulation
                            </button>
                          </div>
                        </div>
                      </div>
                    )}

                  </div>

                </div>

              </div>
            </main>
          </div>
        )}

        {/* --- DEVICE MODE B: ANDROID PHYSICAL SIMULATOR PORT CORE --- */}
        {deviceMode === 'android' && (
          <div className="flex flex-col md:flex-row flex-grow h-full w-full bg-[#0a0c16] overflow-hidden select-none">
            
            {/* LHS SYSTEM MONITOR PANEL: ADB LOGCAT CONSOLE AND INTERACT CONTROLS */}
            <div className="w-full md:w-[350px] bg-[#0c0d16] border-r border-slate-900 flex flex-col shrink-0 h-1/2 md:h-full overflow-hidden">
              <div className="p-4 border-b border-slate-900 bg-[#06070e] flex items-center justify-between">
                <div>
                  <h3 className="text-xs font-black uppercase text-white tracking-widest font-display">ADB Logcat Console</h3>
                  <span className="text-[9px] text-slate-500 font-mono block">Simulated Android Core telemetry stream</span>
                </div>
                <div className="flex gap-1">
                  <button 
                    onClick={() => {
                      setAndroidLogs([]);
                      logADB('I', 'AndroidSystem', "Logger memory stream buffer cleared.");
                    }}
                    className="p-1 px-2.5 text-[9.5px] bg-slate-800 hover:bg-slate-700 font-bold font-mono rounded border border-slate-700"
                  >
                    CLEAR
                  </button>
                </div>
              </div>

              {/* Dynamic scroll Logs content container */}
              <div className="flex-grow p-4 overflow-y-auto font-mono text-[10px] text-emerald-400 bg-[#06070a]/90 space-y-1.5 leading-snug scrollbar-thin">
                {androidLogs.map((log, idx) => {
                  let colorClass = "text-emerald-400/85";
                  if (log.includes('E/')) colorClass = "text-red-400 font-bold";
                  if (log.includes('W/')) colorClass = "text-amber-400 font-semibold";
                  if (log.includes('V/')) colorClass = "text-indigo-350";
                  if (log.includes('[SYSTEM]')) colorClass = "text-indigo-400 font-black";
                  
                  return (
                    <div key={idx} className={`${colorClass} tracking-tight`}>
                      {log}
                    </div>
                  );
                })}
                <div ref={logsEndRef} />
              </div>

              {/* Quick event manual telemetry hooks inside system monitor view */}
              <div className="p-4 bg-[#08090f] border-t border-slate-905 space-y-3 select-none text-xs">
                <div className="flex items-center gap-1.5 text-slate-350 font-bold text-[10.5px]">
                  <Database size={13} className="text-[#38bdf8]" />
                  <span>Emulator Telemetry injector</span>
                </div>
                
                <div className="space-y-1 flex flex-col justify-center">
                  <span className="text-[8.5px] text-slate-500 uppercase font-black block font-mono">Active Target focus:</span>
                  <select
                    value={selectedUserId}
                    onChange={(e) => {
                      setSelectedUserId(e.target.value);
                      logADB('I', 'AndroidDev', `Swapped active simulator device focus to user profile link: "${e.target.value}"`);
                      notifyUser(`Adjusted emulator profile target focus: [${e.target.value}]`);
                    }}
                    className="w-full bg-[#0d0e1a] border border-slate-800 font-mono text-[10.5px] text-white p-2 rounded focus:outline-none"
                  >
                    {users.map(u => (
                      <option key={u.id} value={u.id}>[{u.avatar}] {u.name}</option>
                    ))}
                  </select>
                </div>

                <div className="text-[9.5px] text-slate-500 font-mono leading-tight bg-[#040508]/60 p-2 rounded border border-slate-905">
                  <span className="text-[8px] text-indigo-400 font-black block mb-0.5 uppercase">Developer Sandbox note:</span>
                  Click buttons inside the smartphone frame to trigger live interaction events, rating counts, or checkout purchases directly to Cloud Firestore.
                </div>
              </div>
            </div>

            {/* RHS PHONE EMULATION SCREEN: THE VISUAL HARDWARE DEVICE BEZELS */}
            <div className="flex-grow flex items-center justify-center p-4 bg-[#0c0d16] overflow-y-auto relative scrollbar-thin">
              
              {/* Device interactive virtual hardware buttons controls panel - floats next to device */}
              <div className="hidden lg:flex flex-col gap-2.5 absolute left-6 p-3 bg-slate-900/60 border border-slate-800 rounded-xl text-xs z-10 font-mono select-none">
                <span className="text-[8px] text-indigo-400 font-black uppercase text-center block mb-1">Device Control</span>
                
                <button
                  onClick={() => {
                    setPhoneRotated(!phoneRotated);
                    logADB('I', 'Accelerometer', `Hardware sensor rotated. Screen angle: ${!phoneRotated ? 'Portrait 0°' : 'Landscape 90°'}`);
                  }}
                  className="p-2 bg-slate-850 hover:bg-slate-700 text-slate-200 rounded-lg flex items-center justify-center gap-2 font-bold font-sans border border-slate-750 shadow"
                >
                  <RotateCw size={12} className="text-emerald-400" />
                  Toggle Rotation
                </button>

                <button
                  onClick={() => {
                    setPhonePowerOn(!phonePowerOn);
                    logADB('W', 'PowerManager', `Physical toggle. Hardware state: ${!phonePowerOn ? 'DISPLAY_ON' : 'SLEEP_STANDBY'}`);
                  }}
                  className="p-2 bg-slate-850 hover:bg-slate-700 text-slate-200 rounded-lg flex items-center justify-center gap-2 font-bold font-sans border border-slate-750 shadow"
                >
                  <Power size={12} className={phonePowerOn ? 'text-red-400' : 'text-slate-450'} />
                  Power Lock
                </button>

                <div className="border-t border-slate-850 mt-1.5 pt-1.5 flex flex-col gap-1 text-[8px] text-slate-450">
                  <span>- Battery: Mapped 98% Li-Po</span>
                  <span>- Sync state: Real-time</span>
                  <span>- OS: Android 14 (API 34)</span>
                </div>
              </div>

              {/* PHONE COMPONENT SHELL CANVAS (Sleek hardware bezels, real rounded glass look, glare) */}
              <div 
                className={`transition-all duration-300 relative bg-[#202124] rounded-[48px] shadow-2xl border-4 border-[#3c4043] flex flex-col shrink-0 ${
                  phoneRotated 
                    ? 'w-[720px] h-[370px] rounded-[36px]' // Landscape Dimensions
                    : 'w-[325px] h-[645px]'                 // Portrait Dimensions
                }`}
                style={{
                  boxShadow: '0 25px 60px -15px rgba(0, 0, 0, 0.95), inset 0 0 10px rgba(255,255,255,0.1)'
                }}
              >
                {/* Physical Notch/Camera punch inside device frame */}
                <div className={`absolute bg-black rounded-full z-30 transition-all ${
                  phoneRotated 
                    ? 'top-1/2 left-3 w-4 h-4 -translate-y-1/2' // Landscape notch
                    : 'top-3.5 left-1/2 w-4 h-4 -translate-x-1/2' // Portrait camera punch
                }`} />

                {/* Speaker line ear-piece */}
                {!phoneRotated && (
                  <div className="absolute top-[5px] left-1/2 -translate-x-1/2 w-14 h-[3.5px] bg-[#111] rounded-full z-30" />
                )}

                {/* INNER DISPLAY SCREEN WRAPPER */}
                <div className="absolute top-1.5 bottom-1.5 left-1.5 right-1.5 bg-[#0a0c10] rounded-[44px] overflow-hidden flex flex-col relative">
                  
                  {/* STANDBY IS ACTIVE (Power state dark screen filter) */}
                  {!phonePowerOn ? (
                    <div className="absolute inset-0 bg-[#030408] flex flex-col items-center justify-center text-center z-50 animate-fadeIn cursor-pointer" onClick={() => setPhonePowerOn(true)}>
                      <div className="animate-pulse flex flex-col items-center gap-3">
                        <Smartphone size={34} className="text-slate-700" />
                        <div>
                          <span className="text-[13px] font-bold text-slate-500 font-display block">DEVICE LOCK STANDBY</span>
                          <span className="text-[9px] text-[#475569] font-mono mt-1 block">Tap power button or screen to awake</span>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="w-full h-full flex flex-col relative overflow-hidden z-10">
                      
                      {/* 1. STATEBAR (Standard Android notification elements) */}
                      <div className="h-6 shrink-0 bg-[#07090e] px-5 flex items-center justify-between text-[9.5px] font-black font-mono text-slate-350 tracking-wide z-20">
                        <span>12:30 PM</span>
                        
                        <div className="flex items-center gap-1.5 text-slate-400">
                          <span className="bg-indigo-600/20 text-indigo-400 px-1 rounded text-[8px] font-bold uppercase border border-indigo-505/20">
                            DB SYNC
                          </span>
                          <span className="text-[7.5px] text-emerald-400 uppercase font-black uppercase inline">WiFi 6</span>
                          <Wifi size={10} className="text-slate-400" />
                          <span className="text-[7.5px]">98%</span>
                          <Battery size={10} className="text-emerald-500" />
                        </div>
                      </div>

                      {/* 2. LIVE INTEGRATED ANDROID APPLICATION PANEL */}
                      <div className="flex-grow flex flex-col overflow-hidden relative bg-[#07090e]">
                        
                        {/* Application layout header custom banner */}
                        <div className="p-3 bg-[#0f111a] border-b border-indigo-950/20 flex items-center justify-between shrink-0">
                          <div className="flex items-center gap-1.5">
                            <div className="w-4 h-4 bg-emerald-500 rounded-sm flex items-center justify-center font-extrabold text-[#07090e] text-[9.5px]">
                              R
                            </div>
                            <span className="font-extrabold tracking-tight text-[11px] text-white font-display">RecoLab Mobile Engine</span>
                          </div>

                          <div className="flex items-center gap-1">
                            <span className="text-[8.5px] font-mono text-slate-500 font-bold bg-slate-905 p-0.5 rounded leading-none">
                              v2.5
                            </span>
                            <span className="text-xs">{currentUser.avatar}</span>
                          </div>
                        </div>

                        {/* MOBILE ACTIVE SCREEN ROUTE VIEWPORT */}
                        <div className="flex-grow overflow-y-auto p-3.5 space-y-3.5 bg-[#07090f] scrollbar-none pb-12">
                          
                          {/* APP SCREEN A: DISCOVER ALIGNED FEEDS */}
                          {phoneActiveScreen === 'discover' && (
                            <div className="space-y-3.5 animate-fadeIn">
                              <div>
                                <span className="text-[8.5px] text-slate-500 uppercase font-mono font-bold tracking-widest block">Hello, {currentUser.name.split(" ")[0]}!</span>
                                <h3 className="text-sm font-black text-white font-display tracking-tight mt-0.5">Personalized Recommendations For You</h3>
                              </div>

                              {/* Search category scroll items */}
                              <div className="flex gap-1.5 overflow-x-auto scrollbar-none py-1">
                                {['Featured', 'Electronics', 'Kitchen', 'Fitness', 'Office'].map((cat, idx) => {
                                  const isActive = idx === 0;
                                  return (
                                    <span 
                                      key={cat} 
                                      className={`text-[9px] font-extrabold px-3 py-1 rounded-full whitespace-nowrap shrink-0 border transition ${
                                        isActive 
                                          ? 'bg-indigo-650 font-bold border-indigo-505 text-white' 
                                          : 'bg-slate-900 border-slate-805 text-slate-450'
                                      }`}
                                    >
                                      {cat}
                                    </span>
                                  );
                                })}
                              </div>

                              {/* Horizontal product carousels based on Content vectors */}
                              <div className="space-y-1.5">
                                <span className="text-[8.5px] text-indigo-400 font-bold uppercase tracking-wider block">Content-Based Aligned matching</span>
                                <div className="flex gap-2.5 overflow-x-auto scrollbar-none py-1 w-full">
                                  {contentRecommendations.slice(0, 4).map(rec => (
                                    <div 
                                      key={rec.product.id}
                                      className="w-[170px] bg-[#11131c] border border-slate-850 p-2.5 rounded-xl shrink-0 flex flex-col justify-between"
                                    >
                                      <div className="space-y-1">
                                        <div className="flex justify-between items-center text-[7.5px] uppercase font-bold text-slate-500">
                                          <span>{rec.product.category}</span>
                                          <span className="text-emerald-400 font-mono">{(rec.score * 100).toFixed(0)}%</span>
                                        </div>
                                        <h4 className="text-[10px] font-bold text-white truncate leading-tight mt-0.5">
                                          {rec.product.name}
                                        </h4>
                                        <p className="text-[8.5px] text-slate-400 line-clamp-2 leading-snug">
                                          {rec.product.description}
                                        </p>
                                      </div>

                                      <div className="mt-2.5 pt-2 border-t border-slate-900 flex items-center justify-between">
                                        <span className="text-[9.5px] font-mono text-white font-bold">${rec.product.price.toFixed(1)}</span>
                                        <button 
                                          onClick={() => {
                                            handleRecordInteraction(rec.product.id, 'purchase');
                                            logADB('I', 'AppAction', `Purchased from phone app: ${rec.product.id}`);
                                          }}
                                          className="text-[8.5px] bg-indigo-600 hover:bg-indigo-550 text-white font-extrabold px-2 py-0.5 rounded-md"
                                        >
                                          Buy
                                        </button>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>

                              {/* Vertical list item based on User correlations */}
                              <div className="space-y-1.5">
                                <span className="text-[8.5px] text-emerald-450 font-bold uppercase tracking-wider block">Shoppers like you also viewed</span>
                                <div className="space-y-2">
                                  {collaborativeRecommendations.slice(0, 3).map(rec => (
                                    <div key={rec.product.id} className="bg-[#11131c] border border-slate-850 p-2 rounded-xl flex justify-between items-center gap-2">
                                      <div className="min-w-0">
                                        <div className="flex items-center gap-1.5">
                                          <span className="text-[7.5px] text-slate-500 font-mono uppercase">{rec.product.category}</span>
                                          <span className="text-[8px] text-emerald-400 font-bold font-mono">Predict: {rec.predictedRating.toFixed(1)}★</span>
                                        </div>
                                        <h4 className="text-[9.5px] font-bold text-white truncate">{rec.product.name}</h4>
                                      </div>
                                      <button 
                                        onClick={() => handleRecordInteraction(rec.product.id, 'cart')}
                                        className="text-[8.5px] bg-slate-900 hover:bg-indigo-650 text-indigo-400 hover:text-white border border-slate-800 px-2 py-1 rounded shrink-0"
                                      >
                                        + Cart
                                      </button>
                                    </div>
                                  ))}
                                </div>
                              </div>

                              {/* Matrix sparsity warning footer inside mobile */}
                              <div className="p-2.5 bg-indigo-950/20 border border-indigo-950/50 rounded-xl flex items-center gap-2">
                                <Info size={11} className="text-indigo-400 shrink-0" />
                                <span className="text-[8.5px] leading-tight text-slate-400 font-medium font-sans">
                                  Sparsity coefficient: {((100 - (new Set(interactions.map(i => `${i.userId}-${i.productId}`)).size / (users.length * products.length)) * 100)).toFixed(0)}%. Sync engine active.
                                </span>
                              </div>
                            </div>
                          )}

                          {/* APP SCREEN B: INTERACTION LAB TESTBED (Rate and Action controller) */}
                          {phoneActiveScreen === 'interact' && (
                            <div className="space-y-3.5 animate-fadeIn">
                              <div>
                                <span className="text-[8.5px] text-indigo-400 font-bold font-mono uppercase tracking-widest block">Interactive Sandbox Lab</span>
                                <h3 className="text-sm font-black text-white font-display tracking-tight mt-0.5">Inject Telemetry Action Signals</h3>
                              </div>

                              <div className="bg-[#11131c] border border-slate-850 p-3.5 rounded-xl space-y-3 leading-normal">
                                <div className="space-y-1">
                                  <label className="text-[8.5px] text-slate-550 uppercase font-black font-mono">1. Choose Product Anchor:</label>
                                  <select
                                    value={selectedProductId}
                                    onChange={(e) => {
                                      setSelectedProductId(e.target.value);
                                      logADB('I', 'AppAction', `Selected product item context: ${e.target.value}`);
                                    }}
                                    className="w-full bg-[#0d0e1a] border border-slate-800 text-[10.5px] text-slate-205 p-2 rounded focus:outline-none"
                                  >
                                    {products.map(p => (
                                      <option key={p.id} value={p.id}>{p.name}</option>
                                    ))}
                                  </select>
                                </div>

                                <div className="space-y-1.5 pt-1">
                                  <label className="text-[8.5px] text-slate-555 uppercase font-black font-mono">2. Inject Implicit Actions:</label>
                                  <div className="flex gap-2">
                                    <button 
                                      onClick={() => {
                                        handleRecordInteraction(selectedProductId, 'view');
                                        logADB('I', 'AppAction', `Recorded user ${selectedUserId} viewing ${selectedProductId}`);
                                      }}
                                      className="flex-grow flex items-center justify-center gap-1 bg-slate-900 hover:bg-slate-850 text-white text-[10px] font-bold py-2 rounded border border-slate-800 transition"
                                    >
                                      <Eye size={11} className="text-slate-400" />
                                      View
                                    </button>
                                    <button 
                                      onClick={() => {
                                        handleRecordInteraction(selectedProductId, 'cart');
                                        logADB('I', 'AppAction', `Added to cart from emulator: ${selectedProductId}`);
                                      }}
                                      className="flex-grow flex items-center justify-center gap-1 bg-indigo-950/45 hover:bg-indigo-900 border border-indigo-850 text-indigo-400 text-[10px] font-bold py-2 rounded transition"
                                    >
                                      <ShoppingBag size={11} />
                                      Add Cart
                                    </button>
                                  </div>
                                </div>

                                <div className="space-y-1.5 pt-1">
                                  <label className="text-[8.5px] text-slate-555 uppercase font-black font-mono">3. Inject Explicit Rating stars:</label>
                                  <div className="flex gap-1.5">
                                    {[1, 2, 3, 4, 5].map(starNum => (
                                      <button
                                        key={starNum}
                                        onClick={() => {
                                          handleRecordInteraction(selectedProductId, 'rate', starNum);
                                          logADB('I', 'AppAction', `Rated stars: ${starNum}★ over item ${selectedProductId}`);
                                        }}
                                        className="flex-grow py-1.5 text-[10.5px] bg-[#0d0e1a] border border-slate-800 hover:bg-amber-500 hover:text-slate-950 rounded flex items-center justify-center text-amber-400 transition"
                                      >
                                        {starNum}★
                                      </button>
                                    ))}
                                  </div>
                                </div>
                              </div>

                              {/* Display active product details vector */}
                              {(() => {
                                const activeItemObj = products.find(p => p.id === selectedProductId) || products[0];
                                return (
                                  <div className="p-3 bg-[#11131c] border border-slate-850 rounded-xl space-y-1 text-xs text-slate-400">
                                    <span className="text-[8px] text-indigo-400 font-bold uppercase tracking-wider block">Properties Vector:</span>
                                    <h4 className="text-[10px] font-bold text-white mt-1">{activeItemObj.name}</h4>
                                    <p className="text-[9.5px] line-clamp-2 leading-relaxed">{activeItemObj.description}</p>
                                    <div className="flex flex-wrap gap-1 pt-1.5">
                                      {activeItemObj.tags.map(t => (
                                        <span key={t} className="text-[8px] font-mono bg-slate-950 px-1 py-0.25 rounded text-[#a5b4fc]">
                                          #{t}
                                        </span>
                                      ))}
                                    </div>
                                  </div>
                                );
                              })()}
                            </div>
                          )}

                          {/* APP SCREEN C: ALIGNED HEATMAP GRID SPARSITY */}
                          {phoneActiveScreen === 'matrix' && (
                            <div className="space-y-3.5 animate-fadeIn">
                              <div>
                                <span className="text-[8.5px] text-[#38bdf8] font-bold font-mono uppercase tracking-widest block">Implicit Interaction Sparse table</span>
                                <h3 className="text-sm font-black text-white font-display mt-0.5">Interaction Maps Telemetry</h3>
                              </div>

                              <p className="text-[10px] text-slate-450 leading-relaxed font-sans">
                                Shows how simulated peer actions line up chronologically over the cloud environment:
                              </p>

                              <div className="space-y-2 max-h-[300px] overflow-y-auto scrollbar-none font-sans">
                                {interactions.slice(0, 7).map((act, idIdx) => {
                                  const matchingUserObj = users.find(u => u.id === act.userId) || { name: 'Unknown User', avatar: '👤' };
                                  const matchingProductObj = products.find(p => p.id === act.productId) || { name: 'Catalog item' };
                                  return (
                                    <div key={idIdx} className="bg-[#11131c] border border-slate-850 p-2.5 rounded-xl flex items-center justify-between gap-2.5">
                                      <div className="flex items-center gap-2 min-w-0">
                                        <span className="text-xs shrink-0 select-none">{matchingUserObj.avatar}</span>
                                        <div className="min-w-0">
                                          <h4 className="text-[9.5px] font-bold text-white truncate">{matchingUserObj.name}</h4>
                                          <p className="text-[8.5px] text-slate-500 truncate mt-0.5">{matchingProductObj.name}</p>
                                        </div>
                                      </div>

                                      <div className="shrink-0 text-right">
                                        {act.type === 'rate' && (
                                          <span className="text-[9px] text-amber-400 bg-amber-500/10 px-1.5 py-0.5 rounded-md font-bold font-mono">
                                            {act.rating} ★
                                          </span>
                                        )}
                                        {act.type === 'purchase' && (
                                          <span className="text-[8.5px] text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded-md font-bold font-mono uppercase">
                                            Checkout
                                          </span>
                                        )}
                                        {act.type === 'cart' && (
                                          <span className="text-[8.5px] text-sky-400 bg-sky-500/10 px-1.5 py-0.5 rounded-md font-bold font-mono uppercase">
                                            Cart
                                          </span>
                                        )}
                                        {act.type === 'view' && (
                                          <span className="text-[8.5px] text-[#a5b4fc] bg-indigo-505/10 px-1.5 py-0.5 rounded-md font-bold font-mono uppercase">
                                            Viewed
                                          </span>
                                        )}
                                        <span className="text-[7.5px] text-slate-600 block mt-1 font-mono">
                                          {new Date(act.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </span>
                                      </div>
                                    </div>
                                  );
                                })}

                                {interactions.length === 0 && (
                                  <div className="text-center py-6 text-[10.5px] font-mono text-slate-500">
                                    Empty database. Seed products or rate items to spawn interaction points.
                                  </div>
                                )}
                              </div>
                            </div>
                          )}

                          {/* APP SCREEN D: USER PROFILE AND SETTINGS */}
                          {phoneActiveScreen === 'profile' && (
                            <div className="space-y-3.5 animate-fadeIn font-sans">
                              <div>
                                <span className="text-[8.5px] text-slate-500 uppercase font-mono font-bold tracking-widest block">Account Settings</span>
                                <h3 className="text-sm font-black text-white font-display tracking-tight mt-0.5">Customize Consumer Profile</h3>
                              </div>

                              <div className="bg-[#11131c] border border-slate-850 p-3.5 rounded-xl space-y-3">
                                <div className="flex items-center gap-3 border-b border-indigo-950/30 pb-2.5">
                                  <div className="w-12 h-12 bg-indigo-650/10 border border-indigo-505/20 rounded-xl flex items-center justify-center text-2xl">
                                    {currentUser.avatar}
                                  </div>
                                  <div>
                                    <h4 className="text-[11.5px] font-bold text-white leading-tight">{currentUser.name}</h4>
                                    <span className="text-[9px] text-[#475569] font-mono block truncate max-w-[150px] mt-0.5">{currentUser.id}</span>
                                  </div>
                                </div>

                                <div className="space-y-2">
                                  <div className="space-y-0.5">
                                    <span className="text-[8.5px] text-slate-550 uppercase font-bold block">Display Name</span>
                                    <input 
                                      type="text" 
                                      value={currentUser.name}
                                      onChange={(e) => handleUpdateProfile({ name: e.target.value })}
                                      className="w-full bg-[#0d0e1a] border border-slate-800 text-[10.5px] rounded-lg p-2 text-white focus:outline-none"
                                    />
                                  </div>

                                  <div className="space-y-0.5">
                                    <span className="text-[8.5px] text-slate-550 uppercase font-bold block">Biographical Role</span>
                                    <input 
                                      type="text" 
                                      value={currentUser.role}
                                      onChange={(e) => handleUpdateProfile({ role: e.target.value })}
                                      className="w-full bg-[#0d0e1a] border border-slate-800 text-[10.5px] rounded-lg p-2 text-white focus:outline-none"
                                    />
                                  </div>

                                  <div className="space-y-1">
                                    <span className="text-[8.5px] text-slate-555 uppercase font-bold block">Select Core Preferences Category</span>
                                    <select
                                      value={currentUser.preferredCategories[0] || 'Electronics'}
                                      onChange={(e) => handleUpdateProfile({ preferredCategories: [e.target.value, 'Office'] })}
                                      className="w-full bg-[#0d0e1a] border border-slate-800 text-[10.5px] rounded-lg p-2 text-white font-mono focus:outline-none focus:border-indigo-550 cursor-pointer"
                                    >
                                      <option value="Electronics">Electronics Segment</option>
                                      <option value="Fitness">Fitness Segment</option>
                                      <option value="Kitchen">Kitchen Segment</option>
                                      <option value="Office">Office Segment</option>
                                    </select>
                                  </div>
                                </div>
                              </div>
                              
                              <p className="text-[9.5px] text-slate-500 font-mono text-center">
                                changes instantly synchronize to Google Cloud Firestore database under the unique user record rules.
                              </p>
                            </div>
                          )}

                        </div>

                        {/* 3. MATERIAL DESIGN 3 NATIVE BOTTOM NAVIGATION BAR */}
                        <div className="absolute bottom-0 left-0 right-0 h-11 bg-[#0f111a] border-t border-slate-905 flex items-center justify-around text-[9px] font-extrabold text-slate-450 z-20">
                          <button
                            onClick={() => setPhoneActiveScreen('discover')}
                            className={`flex flex-col items-center gap-0.5 ${phoneActiveScreen === 'discover' ? 'text-indigo-400 font-bold' : ''}`}
                          >
                            <Sparkles size={11.5} />
                            <span>Feed</span>
                          </button>

                          <button
                            onClick={() => setPhoneActiveScreen('interact')}
                            className={`flex flex-col items-center gap-0.5 ${phoneActiveScreen === 'interact' ? 'text-indigo-400 font-bold' : ''}`}
                          >
                            <Sliders size={11.5} />
                            <span>Lab</span>
                          </button>

                          <button
                            onClick={() => setPhoneActiveScreen('matrix')}
                            className={`flex flex-col items-center gap-0.5 ${phoneActiveScreen === 'matrix' ? 'text-indigo-400 font-bold' : ''}`}
                          >
                            <Grid size={11.5} />
                            <span>Matrix</span>
                          </button>

                          <button
                            onClick={() => setPhoneActiveScreen('profile')}
                            className={`flex flex-col items-center gap-0.5 ${phoneActiveScreen === 'profile' ? 'text-indigo-400 font-bold' : ''}`}
                          >
                            <UserIcon size={11.5} />
                            <span>Settings</span>
                          </button>
                        </div>

                      </div>
                    </div>
                  )}

                </div>
              </div>

            </div>

          </div>
        )}

      </div>
    </div>
  );
}
