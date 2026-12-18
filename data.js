/* All editable content lives here. Numbers come from resumes and project READMEs. */
window.SITE = {
  notes: [
    // keep = matters (survives "Think"), from = who asked
    { from: "Plant ops", text: "Truck telemetry lands twice on Mondays. Reports double-count.", keep: true, c: "c2" },
    { from: "Finance", text: "Synapse bill doubled this month. Why?", keep: true, c: "c4" },
    { from: "BI team", text: "Dashboard is blank since 6 a.m.", keep: true, c: "c1" },
    { from: "Me", text: "Notebook takes 40 min. Can it be 10?", keep: true, c: "c3" },
    { from: "On-call", text: "Pipeline failed at 3 a.m. Nobody knew.", keep: true, c: "c4" },
    { from: "Data science", text: "Need clean vehicle history. Three years.", keep: true, c: "c5" },
    { from: "Audit", text: "Where exactly did this number come from?", keep: true, c: "c1" },
    { from: "Someone", text: "Can we just add more nodes?", c: "c1" },
    { from: "Vendor", text: "Try our new tool. Free for 2 weeks.", c: "c2" },
    { from: "Manager", text: "Make it real-time. Everything real-time.", c: "c3" },
    { from: "Intern", text: "Rewrite it all in Rust first?", c: "c5" },
    { from: "Sales", text: "Export everything to Excel. Every day.", c: "c1" },
    { from: "Product", text: "Add AI to the pipeline. Somehow.", c: "c4" },
    { from: "Analyst", text: "Just give me SELECT * on prod.", c: "c2" },
    { from: "Ops", text: "Skip validation, we're late.", c: "c3" },
    { from: "Everyone", text: "One more column. Only one.", c: "c5" }
  ],
  steps: [
    ["Listen.", "16 asks from the plant floor to finance. Only some of them move the data."],
    ["Think.", "Cut the noise. Go after what breaks trust, burns cost or wastes time."],
    ["Design & code.", "ADF orchestrates, PySpark transforms, SQL serves. Right-sized, so it runs fast and cheap."],
    ["Ship.", "Reviewed, tested in QA, promoted to prod, with alerts wired before anyone needs them."],
    ["Measure.", "Runtime, cost and failures on one screen. If a number drifts, I hear about it first."]
  ],
  projects: [
    {
      id: "store", name: "Store Intelligence", year: "2026", cats: ["cv", "de"], art: "boxes", tint: "#eef1ff", wide: true,
      headline: "Every CCTV camera is already a data source. I made it talk.",
      line: "An event-driven pipeline that turns raw store footage into entries, exits, zone dwell time, funnels and anomalies, served through APIs and a live dashboard.",
      problem: "Stores record hours of CCTV every day, and almost none of it answers a business question: how many came in, where they spent time, and where they dropped off.",
      built: [
        "YOLOv8 person detection and ByteTrack multi-object tracking, so every visitor keeps one ID across frames.",
        "An event generator that converts tracks into business events: ENTRY, EXIT, ZONE_ENTER and ZONE_DWELL, with a strict JSON schema.",
        "A JSONL event store and a FastAPI analytics layer: health, event ingestion, store metrics, conversion funnel and anomaly detection.",
        "A Streamlit dashboard for visitor analytics, dwell monitoring and event history."
      ],
      metrics: [["4", "business event types"], ["5", "analytics APIs"], ["0", "new hardware needed"]],
      stack: ["YOLOv8", "ByteTrack", "OpenCV", "Supervision", "FastAPI", "Pydantic", "Pandas", "Streamlit", "Docker"],
      repo: "https://github.com/Vinayak-Hotanahalli/purplle-store-intelligence",
      nodes: [
        { id: "a", t: "CCTV video", s: "raw footage", c: 0, r: 1, k: "src", tip: "Existing store cameras, no extra hardware." },
        { id: "b", t: "YOLOv8", s: "person detection", c: 1, r: 1, k: "ai", tip: "Detects people frame by frame." },
        { id: "c", t: "ByteTrack", s: "IDs across frames", c: 2, r: 1, k: "ai", tip: "Keeps one identity per visitor." },
        { id: "d", t: "Event generator", s: "ENTRY · EXIT · ZONE", c: 3, r: 0, k: "proc", tip: "Entry/exit lines and zone polygons turn tracks into events." },
        { id: "e", t: "Dwell detector", s: "ZONE_DWELL ms", c: 3, r: 2, k: "proc", tip: "Measures time spent per zone." },
        { id: "f", t: "events.jsonl", s: "event store", c: 4, r: 1, k: "store", tip: "Append-only, schema'd event log." },
        { id: "g", t: "FastAPI", s: "metrics · funnel · anomalies", c: 5, r: 1, k: "serve", tip: "Swagger-documented analytics APIs." },
        { id: "h", t: "Streamlit", s: "live dashboard", c: 6, r: 1, k: "serve", tip: "Store performance at a glance." }
      ],
      edges: [["a","b"],["b","c"],["c","d"],["c","e"],["d","f"],["e","f"],["f","g"],["g","h"]]
    },
    {
      id: "recsys", name: "Hiring Test Recommender", year: "2025", cats: ["genai"], art: "vectors", tint: "#f3efff",
      headline: "Type a hiring need in plain English. Get the right tests, ranked.",
      line: "A hybrid retrieval engine that maps free-text job requirements to the most relevant assessments, served over a REST API.",
      problem: "Recruiters describe needs in messy natural language, while catalogs are keyword-shaped. Pure keyword search misses intent; pure semantic search misses exact skills.",
      built: [
        "A catalog prep step that cleans, normalizes and de-duplicates entries.",
        "Dense embeddings with Sentence Transformers (all-MiniLM-L6-v2) indexed in FAISS for fast similarity search.",
        "A TF-IDF lexical layer for keyword precision, fused with semantic scores by weighted averaging.",
        "A FastAPI /recommend endpoint plus an automation script that batch-runs a test set to CSV."
      ],
      metrics: [["2", "retrievers fused"], ["<1 s", "vector lookup"], ["100%", "runs offline"]],
      stack: ["Python", "Sentence Transformers", "FAISS", "scikit-learn TF-IDF", "FastAPI", "Uvicorn", "Pandas"],
      repo: "https://github.com/Vinayak-Hotanahalli/SHL_GenAI_Project",
      nodes: [
        { id: "a", t: "Catalog", s: "raw entries", c: 0, r: 2, k: "src", tip: "Product catalog, cleaned offline." },
        { id: "b", t: "Prepare", s: "clean · dedupe", c: 1, r: 2, k: "proc", tip: "Removes duplicates, symbols and empty descriptions." },
        { id: "q", t: "Query", s: "recruiter text", c: 0, r: 0, k: "src", tip: "Any free-text hiring need." },
        { id: "c", t: "Embed", s: "MiniLM-L6-v2", c: 2, r: 1, k: "ai", tip: "Same model embeds catalog and query." },
        { id: "d", t: "FAISS", s: "dense index", c: 3, r: 0, k: "store", tip: "Semantic similarity in milliseconds." },
        { id: "e", t: "TF-IDF", s: "lexical scores", c: 3, r: 2, k: "store", tip: "Keeps exact skill words important." },
        { id: "f", t: "Fusion", s: "weighted score", c: 4, r: 1, k: "proc", tip: "Blends both scores for recall and precision." },
        { id: "g", t: "/recommend", s: "FastAPI · top-k", c: 5, r: 1, k: "serve", tip: "Ranked assessment links as JSON." }
      ],
      edges: [["a","b"],["b","c"],["q","c"],["c","d"],["c","e"],["d","f"],["e","f"],["f","g"]]
    },
    {
      id: "t3d", name: "Imagine3D", year: "2025", cats: ["genai"], art: "cube", tint: "#fff5e6",
      headline: "Type an idea. Get a 3D model. No cloud.",
      line: "A multi-stage generative pipeline: a local LLM expands the prompt, then text-to-image and image-to-3D apps turn it into an .obj you can open.",
      problem: "Creative AI tools usually send every idea to a third-party cloud. The brief here: keep reasoning local and private, while still going from words to a 3D asset.",
      built: [
        "Prompt understanding and creative expansion with locally hosted LLMs (LLaMA / DeepSeek).",
        "Schema-driven calls to text-to-image and image-to-3D apps via the Openfabric SDK.",
        "Short-term session context and long-term memory in memory.json for recall and remixing.",
        "Streamlit UI, CLI and Docker run modes with Swagger for API testing."
      ],
      metrics: [["3", "model stages"], ["0", "external LLM APIs"], [".obj", "final output"]],
      stack: ["Python", "LLaMA", "DeepSeek", "Openfabric SDK", "Streamlit", "Docker", "Swagger"],
      repo: "https://github.com/Vinayak-Hotanahalli/text-to-3d-ai-pipeline",
      nodes: [
        { id: "a", t: "Prompt", s: "user idea", c: 0, r: 1, k: "src", tip: "e.g. a glowing spaceship over a desert." },
        { id: "b", t: "Local LLM", s: "LLaMA / DeepSeek", c: 1, r: 1, k: "ai", tip: "Expands a short idea into a rich description." },
        { id: "c", t: "Text → image", s: "Openfabric app", c: 2, r: 1, k: "ai", tip: "Generates the 2D concept." },
        { id: "d", t: "Image → 3D", s: "Openfabric app", c: 3, r: 1, k: "ai", tip: "Converts it to a depth-aware mesh." },
        { id: "e", t: "Memory", s: "memory.json", c: 4, r: 0, k: "store", tip: "Prompt, expansion, files and timestamp." },
        { id: "f", t: "Outputs", s: ".png + .obj", c: 4, r: 2, k: "store", tip: "Saved locally for reuse." },
        { id: "g", t: "Streamlit", s: "preview + remix", c: 5, r: 1, k: "serve", tip: "Interactive UI over the pipeline." }
      ],
      edges: [["a","b"],["b","c"],["c","d"],["d","e"],["d","f"],["e","g"],["f","g"]]
    },
    {
      id: "scoped", name: "Scoped Ask", year: "2025", cats: ["genai", "de"], art: "scope", tint: "#eafaf1",
      headline: "Ask school data in plain English, without leaking a single row.",
      line: "An offline assistant for administrators: natural-language questions over student data, with role-based scope enforced before the LLM ever sees it.",
      problem: "Admins need quick answers (who hasn't submitted homework?) but must only see their own grade and region. Letting an LLM read the whole table is a privacy bug.",
      built: [
        "A scope step that filters the dataset by grade and region into a temporary scoped file first.",
        "A LangChain agent restricted to that scoped data, generating and running Pandas code.",
        "Mistral running locally via Ollama, so no API keys or internet are needed.",
        "A Streamlit UI that shows the answer, the generated code and the filtered table."
      ],
      metrics: [["0", "API keys"], ["2", "scope filters"], ["100%", "offline"]],
      stack: ["Python", "LangChain", "Ollama", "Mistral", "Pandas", "Streamlit"],
      repo: "https://github.com/Vinayak-Hotanahalli/dumroo-admin-assistant",
      nodes: [
        { id: "a", t: "Admin", s: "plain-English ask", c: 0, r: 1, k: "src", tip: "e.g. students in 8A with quiz > 85." },
        { id: "b", t: "Role scope", s: "grade + region", c: 1, r: 1, k: "proc", tip: "Access is decided before any AI runs." },
        { id: "c", t: "Scoped data", s: "temp_scoped.csv", c: 2, r: 1, k: "store", tip: "The only data the agent can read." },
        { id: "d", t: "LangChain agent", s: "Pandas tool", c: 3, r: 1, k: "ai", tip: "Writes and runs Pandas code." },
        { id: "e", t: "Mistral", s: "via Ollama", c: 3, r: 0, k: "ai", tip: "Local LLM, fully offline." },
        { id: "f", t: "Answer", s: "text + code + table", c: 4, r: 1, k: "serve", tip: "Shown in Streamlit." }
      ],
      edges: [["a","b"],["b","c"],["c","d"],["e","d"],["d","f"]]
    },
    {
      id: "reviews", name: "Review Radar", year: "2025", cats: ["genai", "analytics"], art: "stars", tint: "#fff0f6",
      headline: "Reviews in. Star ratings, replies and next actions out.",
      line: "Prompting experiments that predict star ratings from text, plus a two-sided feedback app with AI replies for users and summaries for admins.",
      problem: "Teams read reviews one by one. They need the rating signal, a reply that sounds human, and a short list of what to fix next.",
      built: [
        "A notebook comparing prompting strategies to predict star ratings and judge LLM response quality.",
        "A user dashboard: submit rating and review, get an AI-generated reply.",
        "An admin dashboard: all reviews, summaries and recommended actions.",
        "Local CSV storage and a small LLM utility layer, deployed on Streamlit Cloud."
      ],
      metrics: [["2", "dashboards"], ["1", "live deployment"], ["Gemini", "LLM backbone"]],
      stack: ["Python", "Gemini", "Prompt engineering", "Streamlit", "Pandas", "Jupyter"],
      repo: "https://github.com/Vinayak-Hotanahalli/fynd-ai-assessment",
      demo: "https://fynd-ai-assessment-4vmgazmxay6hce9nwmjqji.streamlit.app/",
      nodes: [
        { id: "a", t: "Review", s: "text + stars", c: 0, r: 1, k: "src", tip: "Submitted by a user." },
        { id: "b", t: "Prompt lab", s: "rating prediction", c: 1, r: 0, k: "proc", tip: "Notebook experiments on prompts." },
        { id: "c", t: "Gemini", s: "LLM utils", c: 1, r: 2, k: "ai", tip: "Reply, summary and actions." },
        { id: "d", t: "storage.csv", s: "all feedback", c: 2, r: 1, k: "store", tip: "Simple, local, inspectable." },
        { id: "e", t: "User view", s: "AI reply", c: 3, r: 0, k: "serve", tip: "Instant, polite response." },
        { id: "f", t: "Admin view", s: "summaries + actions", c: 3, r: 2, k: "serve", tip: "What to fix next." }
      ],
      edges: [["a","b"],["a","c"],["c","d"],["b","d"],["d","e"],["d","f"]]
    },
    {
      id: "atlas", name: "Customer Atlas", year: "2025", cats: ["analytics"], art: "clusters", tint: "#eef8ff",
      headline: "Raw transactions to four customer segments, and who looks like whom.",
      line: "EDA, a lookalike model and RFM clustering on customers, products and transactions, turned into targeting strategies.",
      problem: "Three raw CSVs, missing values and outliers. The business wants to know who its customers are and who to target next.",
      built: [
        "Cleaning with mean/mode imputation and IQR outlier handling.",
        "Features: total spending, average transaction value, frequency and time-based seasonality.",
        "A cosine-similarity lookalike model on profiles and transaction history.",
        "K-Means on RFM features, evaluated with the Davies-Bouldin index, with a strategy per segment."
      ],
      metrics: [["85%", "lookalike accuracy"], ["0.65", "Davies-Bouldin"], ["4", "segments"]],
      stack: ["Python", "Pandas", "NumPy", "scikit-learn", "Matplotlib", "Seaborn", "Jupyter"],
      repo: "https://github.com/Vinayak-Hotanahalli/eCommerce_Transactions_Analysis",
      nodes: [
        { id: "a", t: "3 CSVs", s: "customers · products · txns", c: 0, r: 1, k: "src", tip: "Joined on customer and product IDs." },
        { id: "b", t: "Clean", s: "impute · IQR", c: 1, r: 1, k: "proc", tip: "No critical information lost." },
        { id: "c", t: "Features", s: "RFM · spend · freq", c: 2, r: 1, k: "proc", tip: "Plus seasonality features." },
        { id: "d", t: "EDA", s: "trends · cohorts", c: 3, r: 0, k: "proc", tip: "45% of customers aged 25-34." },
        { id: "e", t: "Lookalike", s: "cosine similarity", c: 3, r: 1, k: "ai", tip: "85% accuracy finding similar customers." },
        { id: "f", t: "K-Means", s: "DB index 0.65", c: 3, r: 2, k: "ai", tip: "Well-separated clusters." },
        { id: "g", t: "Strategy", s: "4 segments", c: 4, r: 1, k: "serve", tip: "Loyalty for high-value, re-engagement for at-risk." }
      ],
      edges: [["a","b"],["b","c"],["c","d"],["c","e"],["c","f"],["d","g"],["e","g"],["f","g"]]
    },
    {
      id: "cnn", name: "Glass Box CNN", year: "2024", cats: ["cv", "research"], art: "heat", tint: "#fff3ec",
      headline: "Where the model looks matters more than what it says.",
      line: "Explainability for convolutional networks: Grad-CAM, LIME and SHAP, plus a systematic optimizer study that lifted accuracy.",
      problem: "A CNN that is right for the wrong reasons is a liability. Accuracy alone can't tell you if the model is looking at the object or at the background.",
      built: [
        "Grad-CAM heatmaps, LIME superpixels and SHAP values to show which regions drive each prediction.",
        "Optimizer benchmarking across SGD, Adam, RMSProp, AdaGrad and Adadelta, with activation comparisons.",
        "Evaluation with ROC-AUC curves and confusion matrices across classes.",
        "Experiment tracking so every run is reproducible."
      ],
      metrics: [["89%", "baseline"], ["94.56%", "after tuning"], ["3", "XAI methods"]],
      stack: ["PyTorch", "Grad-CAM", "LIME", "SHAP", "scikit-learn", "Matplotlib"],
      repo: "https://github.com/Vinayak-Hotanahalli/CNN-Visualization-Explainability",
      nodes: [
        { id: "a", t: "Images", s: "labelled set", c: 0, r: 1, k: "src", tip: "Train / validation / test splits." },
        { id: "b", t: "CNN", s: "classifier", c: 1, r: 1, k: "ai", tip: "Convolutional network." },
        { id: "c", t: "Optimizer sweep", s: "SGD · Adam · RMSProp…", c: 2, r: 0, k: "proc", tip: "Five optimizers benchmarked." },
        { id: "d", t: "Grad-CAM · LIME · SHAP", s: "explanations", c: 2, r: 2, k: "proc", tip: "Where is the model looking?" },
        { id: "e", t: "Evaluate", s: "ROC-AUC · confusion", c: 3, r: 1, k: "store", tip: "Per-class reliability." },
        { id: "f", t: "94.56%", s: "from 89%", c: 4, r: 1, k: "serve", tip: "Better and explainable." }
      ],
      edges: [["a","b"],["b","c"],["b","d"],["c","e"],["d","e"],["e","f"]]
    },
    {
      id: "eeg", name: "DozeGuard", year: "2024", cats: ["research"], art: "eeg", tint: "#eef1ff",
      headline: "Reading brainwaves to catch a driver before sleep does.",
      line: "An EEG signal pipeline and neural network for drowsiness detection, published as a peer-reviewed IEEE paper.",
      problem: "Drowsy driving gives little visible warning. EEG signals change earlier, but they are noisy and hard to classify reliably.",
      built: [
        "Signal preprocessing and filtering to remove noise and artifacts.",
        "Time- and frequency-domain feature extraction.",
        "An ANN with hyperparameter tuning and optimizer comparison.",
        "k-fold cross-validation, then a paper at IEEE NKCon 2024."
      ],
      metrics: [["92%", "accuracy"], ["k-fold", "validated"], ["IEEE", "NKCon 2024"]],
      stack: ["Python", "TensorFlow", "NumPy", "SciPy", "scikit-learn", "LaTeX"],
      repo: "https://github.com/Vinayak-Hotanahalli/Driver-Drowsiness-Detection",
      nodes: [
        { id: "a", t: "EEG signals", s: "raw channels", c: 0, r: 1, k: "src", tip: "Brain activity over time." },
        { id: "b", t: "Filter", s: "denoise", c: 1, r: 1, k: "proc", tip: "Remove noise and artifacts." },
        { id: "c", t: "Features", s: "time + frequency", c: 2, r: 1, k: "proc", tip: "Band power and statistics." },
        { id: "d", t: "ANN", s: "classifier", c: 3, r: 1, k: "ai", tip: "Alert vs. drowsy." },
        { id: "e", t: "Tune", s: "optimizers · params", c: 3, r: 0, k: "proc", tip: "Hyperparameters and optimizers compared." },
        { id: "f", t: "k-fold CV", s: "92% accuracy", c: 4, r: 1, k: "store", tip: "Robust, not lucky." },
        { id: "g", t: "IEEE paper", s: "NKCon 2024", c: 5, r: 1, k: "serve", tip: "Peer-reviewed and published." }
      ],
      edges: [["a","b"],["b","c"],["c","d"],["e","d"],["d","f"],["f","g"]]
    },
    {
      id: "faq", name: "Polyglot FAQ", year: "2025", cats: ["de"], art: "lang", tint: "#f2fbe4",
      headline: "One FAQ, served in English, Hindi and Bengali. Cached.",
      line: "A Django backend where answers are written once in a rich-text editor and questions are auto-translated, cached and served per language over REST.",
      problem: "Translating on every request is slow and expensive. Content teams also need rich formatting without touching HTML.",
      built: [
        "An FAQ model with English questions, rich-text answers (CKEditor) and per-language fields.",
        "Automatic translation through the Google Translate API when an FAQ is saved.",
        "Redis caching of translations for fast API responses.",
        "A REST endpoint with ?lang= selection, an admin panel and unit tests."
      ],
      metrics: [["3", "languages"], ["1", "write, many reads"], ["✓", "unit-tested"]],
      stack: ["Django", "Django REST", "CKEditor", "Redis", "Google Translate API", "Docker"],
      repo: "https://github.com/Vinayak-Hotanahalli/faq-system-with-translation",
      nodes: [
        { id: "a", t: "Admin", s: "CKEditor", c: 0, r: 1, k: "src", tip: "Rich-text answers, no HTML needed." },
        { id: "b", t: "FAQ model", s: "Django ORM", c: 1, r: 1, k: "store", tip: "question, answer, question_hi, question_bn." },
        { id: "c", t: "Translate", s: "Google API · on save", c: 2, r: 0, k: "ai", tip: "Runs once, not per request." },
        { id: "d", t: "Redis", s: "translation cache", c: 2, r: 2, k: "store", tip: "Fast repeated reads." },
        { id: "e", t: "REST API", s: "/api/faqs/?lang=", c: 3, r: 1, k: "serve", tip: "en, hi, bn." }
      ],
      edges: [["a","b"],["b","c"],["c","b"],["b","d"],["d","e"],["b","e"]]
    },
    {
      id: "shop", name: "Storefront Intel", year: "2025", cats: ["de", "genai"], art: "scrape", tint: "#f5f5f2", status: "In progress",
      headline: "Any Shopify store in. Structured brand intelligence out. No official API.",
      line: "A FastAPI service that scrapes a store URL and returns catalog, hero products, policies, FAQs, socials and contacts as clean JSON.",
      problem: "Brand and competitor research means clicking through dozens of pages. The data is public but unstructured, and there's no official API to call.",
      built: [
        "Scraping with Requests and BeautifulSoup, using the /products.json pattern for catalogs.",
        "Parsers for policies, FAQs (flat and paginated), social handles, contacts and key links.",
        "Normalization into typed models, returned from POST /get-insights.",
        "Clear error handling: 401 for invalid sites, 500 for runtime failures."
      ],
      metrics: [["9", "insight types"], ["1", "endpoint"], ["JSON", "structured output"]],
      stack: ["Python", "FastAPI", "BeautifulSoup", "Requests", "Pydantic", "LangChain"],
      repo: "https://github.com/Vinayak-Hotanahalli/Shopify-Store-Insights-Fetcher",
      nodes: [
        { id: "a", t: "Store URL", s: "any Shopify site", c: 0, r: 1, k: "src", tip: "POST { url }" },
        { id: "b", t: "Scraper", s: "requests · bs4", c: 1, r: 1, k: "proc", tip: "Pages + /products.json" },
        { id: "c", t: "Parsers", s: "policies · FAQs · socials", c: 2, r: 0, k: "proc", tip: "Many page formats handled." },
        { id: "d", t: "Catalog", s: "products · heroes", c: 2, r: 2, k: "store", tip: "Full product list." },
        { id: "e", t: "Models", s: "normalize", c: 3, r: 1, k: "store", tip: "Typed, clean schema." },
        { id: "f", t: "FastAPI", s: "POST /get-insights", c: 4, r: 1, k: "serve", tip: "JSON with proper status codes." }
      ],
      edges: [["a","b"],["b","c"],["b","d"],["c","e"],["d","e"],["e","f"]]
    }
  ],
  tools: [
    // [label, abbreviation, color, layer, where used]
    ["Python", "Py", "#3575aa", "Code", "Everything: pipelines at Volvo, CV at DocketRun, all projects."],
    ["SQL / T-SQL", "SQL", "#121214", "Code", "Warehouse loads and query tuning in Synapse."],
    ["PySpark", "Sp", "#e25a1c", "Process", "Distributed transforms and validation at Volvo."],
    ["Azure Data Factory", "ADF", "#0a5cc4", "Ingest", "Orchestrating ETL/ELT pipelines at Volvo."],
    ["Synapse Analytics", "Syn", "#1f8ff0", "Process", "Spark pools, notebooks and SQL at Volvo."],
    ["ADLS Gen2", "DL", "#0b3f8f", "Store", "Bronze, silver and gold layers."],
    ["Logic Apps", "LA", "#ff3e8e", "Serve", "Failure alerts by email for pipelines."],
    ["Power BI", "BI", "#e5a50a", "Serve", "Reporting with business stakeholders."],
    ["Git / CI/CD", "Git", "#f05133", "Code", "Code reviews and versioned pipelines."],
    ["Docker", "Dk", "#1d91e6", "Serve", "Serving models at DocketRun."],
    ["FastAPI", "API", "#05998b", "Serve", "Store Intelligence, recommender, CV serving."],
    ["Streamlit", "St", "#ff4b4b", "Serve", "Dashboards for non-technical users."],
    ["Pandas", "Pd", "#150458", "Process", "Analysis and agent tools."],
    ["PyTorch", "PT", "#ee4c2c", "Model", "CNN explainability research."],
    ["TensorFlow", "TF", "#ff8f00", "Model", "EEG drowsiness ANN (IEEE)."],
    ["scikit-learn", "SK", "#f89939", "Model", "Clustering, TF-IDF, evaluation."],
    ["YOLOv8", "YO", "#7b5cff", "Model", "Detection at DocketRun and in Store Intelligence."],
    ["OpenCV", "CV", "#5c3ee8", "Process", "Video frames and preprocessing."],
    ["LangChain", "LC", "#1c3c3c", "Model", "Agents over scoped data."],
    ["FAISS", "FS", "#2342ff", "Store", "Vector search in the recommender."],
    ["Ollama", "Ol", "#121214", "Model", "Running Mistral locally."],
    ["Redis", "Rd", "#d82c20", "Store", "Translation cache in Polyglot FAQ."]
  ],
  layers: ["Ingest", "Store", "Process", "Code", "Model", "Serve"]
};
