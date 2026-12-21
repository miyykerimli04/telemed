/* =====================================================================
   TeleMed — "How it works"  ·  main.js
   ---------------------------------------------------------------------
   PART 1 — DATA: every number and every piece of text on the page lives
   in this one object. Change a value here, save, push: the page updates.
   PART 2 — CODE: builds the page from DATA (you rarely need to touch it).
   ===================================================================== */

const DATA = {
  /* ---------- site-wide ---------- */
  site: {
    banner: "Class project demo — no real patient data, no real bookings.",
    // On github.io the repo link is detected automatically; this is the fallback.
    repoUrl: "https://github.com/YOUR-GITHUB-USERNAME/telemed",
    presentOn: "Present mode",
    presentOff: "Exit present mode",
    nav: [
      ["problem", "Problem"], ["app", "App"], ["visit", "Visit"],
      ["architecture", "Architecture"], ["scaling", "Scaling"],
      ["network", "Network & IAM"], ["engineering", "Choices"],
      ["business", "Pricing"], ["market", "Market"],
      ["tradeoff", "Trade-off"], ["iac", "Code"], ["sources", "Sources"]
    ]
  },

  /* ---------- 1. hero ---------- */
  hero: {
    title: "TeleMed — online video consultation platform",
    sub: "See a doctor from anywhere in Azerbaijan. Every video, record and prescription stays inside the country.",
    pills: ["SaaS for clinics", "Hybrid cloud", "Data stays in AZ"],
    meta: "MİF-1607 Cloud Computing · Anar Najafli · 21 December 2026",
    cta: "Explore how it works"
  },

  /* ---------- 2. problem ---------- */
  problem: {
    kicker: "The problem",
    title: "Doctors are where the capital is",
    bigStat: { value: "68%", text: "of Azerbaijan's 34,776 doctors work in Baku." },
    chartTitle: "Doctors per 10,000 people",
    // tone: navy | teal | ref | pink
    doctors: [
      { name: "Baku", value: 100.1, tone: "navy" },
      { name: "Ganja", value: 38.4, tone: "teal" },
      { name: "National", value: 33.9, tone: "ref" },
      { name: "Zagatala", value: 19, tone: "teal" },
      { name: "Masallı", value: 9.8, tone: "pink" },
      { name: "Bilasuvar", value: 7.2, tone: "pink" }
    ],
    pains: [
      { title: "Distance", text: "A trip to Baku for a check-up." },
      { title: "Waiting", text: "Average wait for a physician appointment in the US: 31 days (AMN Healthcare, 2025)." },
      { title: "Fragmented care", text: "Paper records that don't follow the patient." },
      { title: "Privacy risk", text: "Health data sitting on foreign clouds." }
    ],
    source: "Source: State Statistics Committee via JAMnews, 2026."
  },

  /* ---------- 3. the app ---------- */
  app: {
    kicker: "The app",
    title: "Four screens, one visit",
    lede: "Patients use a free mobile app; doctors use a clinic web app.",
    // Set to true once you have added assets/screens/s1.png … s4.png (780×1688).
    screensReady: false,
    screens: [
      { n: 1, name: "Find a doctor", img: "assets/screens/s1.png", alt: "App screen 1: Find a doctor" },
      { n: 2, name: "Book & pay", img: "assets/screens/s2.png", alt: "App screen 2: Book and pay" },
      { n: 3, name: "Video visit", img: "assets/screens/s3.png", alt: "App screen 3: Video visit" },
      { n: 4, name: "e-Prescription", img: "assets/screens/s4.png", alt: "App screen 4: e-Prescription" }
    ],
    caption: "Screens designed in Figma."
  },

  /* ---------- 4. how a visit works ---------- */
  visit: {
    kicker: "How a visit works",
    title: "Six steps, no paper",
    steps: [
      { name: "Find", text: "Search for a doctor in the app." },
      { name: "Book & pay", text: "Pick a slot and pay online." },
      { name: "Waiting room", text: "Wait in the app until the doctor joins." },
      { name: "Video visit", text: "HD video, routed through servers in Baku." },
      { name: "e-Prescription", text: "The prescription arrives in the app." },
      { name: "Follow-up (14 days)", text: "A follow-up window after the visit." }
    ],
    stats: [
      { value: "≈20 min", label: "per visit, end to end" },
      { value: "14-day", label: "follow-up" },
      { value: "0 paper", label: "records and prescriptions are digital" }
    ]
  },

  /* ---------- 5. architecture ---------- */
  arch: {
    kicker: "Architecture",
    title: "Where everything runs",
    lede: "Click any box to see what it is and what it can reach. Play a request to follow one visit through the system.",
    labels: {
      play: "▶️ Play a request", pause: "⏸ Pause", replay: "↻ Replay",
      prev: "◀ Prev", next: "Next ▶", reset: "Reset",
      cross: "What may cross the border?",
      stepOf: (n, t) => `Step ${n} of ${t}`,
      idle: "Press “Play a request” to follow one visit, step by step.",
      panelIdle: "Click any box in the diagram.",
      what: "What it is", why: "Why we chose it", can: "Can reach", cannot: "Cannot reach",
      swipe: "Swipe sideways to see the whole diagram ↔",
      zoneGlobal: "GLOBAL CLOUD · AWS + CDN",
      zoneGlobalNote: "No patient data",
      zoneAz: "IN-COUNTRY CLOUD · BAKU (AzInTelecom / AZINCLOUD)",
      border: "AZERBAIJAN BORDER — patient data never crosses",
      pub: "PUBLIC",
      priv: ["PRIVATE subnet", "app-private 10.20.1.0/24 · Kubernetes cluster"],
      iso: ["ISOLATED subnet", "data-isolated 10.20.2.0/24 · no internet route"],
      allowedKey: "Allowed to cross: public website, app downloads, anonymous totals",
      blockedKey: "Never crosses: patient records + backups, keys, video and recordings"
    },
    steps: [
      { text: "App → load balancer on :443 (TLS).", nodes: ["patient", "lb"], segs: ["f1"] },
      { text: "API checks login and role (IAM).", nodes: ["lb", "api"], segs: ["f2"] },
      { text: "Booking saved in PostgreSQL (isolated subnet).", nodes: ["api", "pg"], segs: ["f3"] },
      { text: "Video goes media entry → SFU (UDP).", nodes: ["patient", "media", "sfu"], segs: ["f4a", "f4b"] },
      { text: "Recorder encrypts with Vault key, uploads to object storage.", nodes: ["sfu", "rec", "vault", "s3"], segs: ["f5a", "f5b", "f5c", "f5d"] },
      { text: "Database replicates to Yevlakh.", nodes: ["pg", "dr"], segs: ["f6"] }
    ],
    nodes: {
      patient: { label: "Patient", sub: ["mobile app"], zone: "Users",
        what: "The patient's phone, running the TeleMed app.",
        why: "Patients install one free app. Nothing else is needed on their side.",
        can: ["Load balancer on :443 (HTTPS)", "Media entry on UDP 10000–20000", "Public website and app downloads"],
        cannot: ["The database, object storage or Vault", "Anything inside the private or isolated subnets"] },
      doctor: { label: "Doctor", sub: ["clinic web app"], zone: "Users",
        what: "A doctor's browser, using the clinic web app.",
        why: "Clinics install nothing: it runs in a browser.",
        can: ["Load balancer on :443 (HTTPS)", "Media entry on UDP 10000–20000"],
        cannot: ["The database, object storage or Vault", "Anything inside the private or isolated subnets"] },
      web: { label: "Public website", sub: [], zone: "Global cloud · AWS + CDN",
        what: "The public pages about TeleMed, served worldwide through a CDN.",
        why: "Public content is cheap and fast on a global cloud, and it holds no patient data.",
        can: ["Serve public pages to anyone"],
        cannot: ["See patient records, video or recordings", "Receive any patient data from Baku"] },
      downloads: { label: "App downloads", sub: [], zone: "Global cloud · AWS + CDN",
        what: "Where patients get the mobile app.",
        why: "An app file is public by nature, so it can live on a global cloud.",
        can: ["Serve the app files to anyone"],
        cannot: ["See patient records, video or recordings"] },
      totals: { label: "Anonymous totals", sub: [], zone: "Global cloud · AWS + CDN",
        what: "Aggregate counts only — nothing that identifies a person.",
        why: "Lets us publish growth numbers without exporting patient data.",
        can: ["Receive anonymous totals from the API"],
        cannot: ["Receive names, records, video or recordings"] },
      lb: { label: "Load balancer", sub: ["HTTPS :443"], zone: "In-country cloud · public row",
        what: "The single public door for the API. HTTPS on port 443; TLS ends here.",
        why: "One well-guarded entry point, so everything behind it can stay private.",
        can: ["Forward requests to API & signaling"],
        cannot: ["Reach PostgreSQL or object storage directly"] },
      media: { label: "Media entry", sub: ["public IP · UDP 10000–20000 only"], zone: "In-country cloud · public row",
        what: "A public IP that accepts video traffic. Only UDP 10000–20000 is open.",
        why: "WebRTC video needs open UDP ports, so we open as few as possible.",
        can: ["Pass media to the SFU pods"],
        cannot: ["Reach the API, the database, Vault or storage", "Accept any other port or protocol"] },
      api: { label: "API & signaling", sub: ["login & roles (IAM)"], zone: "Private subnet · Kubernetes",
        what: "Checks login and role (IAM), saves bookings and sets up video calls.",
        why: "Normal web requests, so it runs on the general-purpose node pool.",
        can: ["Read and write PostgreSQL in the isolated subnet", "Use Vault keys its policy allows"],
        cannot: ["Be reached from the internet except through the load balancer"] },
      sfu: { label: "SFU media pods", sub: ["autoscale 2→8 nodes"], zone: "Private subnet · Kubernetes",
        what: "Selective Forwarding Units: they forward each video stream between patient and doctor.",
        why: "Forwarding video is CPU and network work, so these run on CPU-optimised nodes that scale from 2 to 8.",
        can: ["Receive UDP from the media entry", "Hand streams to the Recorder"],
        cannot: ["Read the patient database", "Accept inbound traffic from the internet except via the media entry"] },
      rec: { label: "Recorder", sub: ["svc-recorder"], zone: "Private subnet · Kubernetes",
        what: "Takes the call stream, encrypts it with a Vault key and uploads it to object storage.",
        why: "Least privilege: it can only write, never read back.",
        can: ["s3:PutObject on consult-recordings/raw/*", "Vault: encrypt with rec-key"],
        cannot: ["Read, list or delete recordings", "Decrypt with rec-key"] },
      vault: { label: "Vault", sub: ["keys in AZ"], zone: "Private subnet · Kubernetes",
        what: "Holds the encryption keys. The keys live in Azerbaijan.",
        why: "We hold the keys ourselves, so no foreign provider can open a recording.",
        can: ["Encrypt and decrypt for services whose policy allows it"],
        cannot: ["Send keys out of Azerbaijan"] },
      pg: { label: "PostgreSQL", sub: ["patient records · SSD"], zone: "Isolated subnet",
        what: "The patient records, on SSD block storage.",
        why: "Many small, fast reads suit SSD. The isolated subnet has no route to the internet at all.",
        can: ["Be queried by the API from the private subnet", "Replicate to the Yevlakh site"],
        cannot: ["Reach the internet (no gateway, no router)"] },
      s3: { label: "Object storage", sub: ["S3-compatible", "encrypted call recordings"], zone: "In-country cloud",
        what: "Stores the encrypted call recordings.",
        why: "Big files, written once, cheap to keep.",
        can: ["Accept PutObject from svc-recorder"],
        cannot: ["Leave Azerbaijan", "Be read back by the recorder (it has no read permission)"] },
      dr: { label: "YEVLAKH DR site", sub: ["database replica + backups", "still in Azerbaijan"], zone: "In-country cloud · second site",
        what: "The disaster-recovery site: a database replica plus backups.",
        why: "A second place to recover from — still inside Azerbaijan.",
        can: ["Receive replication from PostgreSQL"],
        cannot: ["Put data in another country: both sites are in AZ"] }
    },
    legend: {
      title: "How to name this cloud",
      items: [
        ["Service model", "SaaS to clinics, built on IaaS + managed Kubernetes."],
        ["Deployment model", "Hybrid: a global cloud for the public website, an in-country cloud for patient data."]
      ],
      ambiguity: "Ambiguity note: it could also be called an in-country public cloud — or a community cloud if the Ministry ran it."
    }
  },

  /* ---------- 6. autoscaling ---------- */
  scale: {
    kicker: "Autoscaling simulator",
    title: "Servers that follow the day",
    assumption: { visitsPerDay: 12000, minutesPerVisit: 15, callsPerNode: 100, spare: 1 },
    assumptionLabel: "Assumption",
    // concurrent video calls for each hour 0h … 23h
    calls: [15, 15, 15, 15, 15, 20, 40, 80, 140, 190, 220, 230, 210, 200, 220, 240, 270, 270, 250, 200, 140, 110, 50, 25],
    minNodes: 2, maxNodes: 8,
    peakHours: [16, 17, 18],
    spikeAdd: 300, spikeMaxPresses: 3,
    hpaTrigger: 80,
    startHour: 17,
    howTitle: "How autoscaling works",
    how: [
      ["Watch", "each SFU pod reports calls in progress."],
      ["Trigger", "above 80 calls per node, the Horizontal Pod Autoscaler adds pods."],
      ["Add a server", "no room for pods → the cluster autoscaler adds a node (max 8)."],
      ["Scale in safely", "only empty nodes are removed, so no live call is cut."]
    ],
    cost: {
      title: "Cost box · cloud pricing model",
      reserved: "Reserved instances for the 2 always-on nodes",
      onDemand: "On-demand for the extra daytime nodes",
      peakLabel: "if sized for peak",
      savesWord: "less",
      spotTitle: "Spot: rejected",
      spotText: "A reclaimed node drops a live video call."
    },
    limitWarning: "beyond this: second cluster or bigger node type"
  },

  /* ---------- 7. network & IAM ---------- */
  net: {
    kicker: "Network & IAM",
    title: "Closed by default",
    subnets: {
      head: ["Subnet", "CIDR", "Internet access", "What runs there"],
      rows: [
        ["app-private", "10.20.1.0/24", "Outbound only, through a router (for updates). No inbound.", "Kubernetes cluster: API & signaling, SFU media pods, Recorder, Vault"],
        ["data-isolated", "10.20.2.0/24", "None — no gateway, no router, no internet route.", "PostgreSQL (patient records, SSD)"]
      ]
    },
    entryTitle: "The only public entry points",
    entries: [
      ["Load balancer", "HTTPS :443 / TCP"],
      ["SFU public IPs", "UDP 10000–20000"]
    ],
    entryNote: "Everything else is closed.",
    iamTitle: "IAM least privilege for svc-recorder",
    iamLead: "The recorder may write one kind of object and encrypt with one key. That is all.",
    policyJson: '{\n  "Version": "2012-10-17",\n  "Statement": [{\n    "Effect": "Allow",\n    "Action": "s3:PutObject",\n    "Resource": "arn:aws:s3:::consult-recordings/raw/*"\n  }]\n}',
    policyVault: '# Vault policy\npath "transit/encrypt/rec-key" { capabilities = ["update"] }',
    jsonLabel: "Object-storage policy (S3-compatible, AWS policy format)",
    vaultLabel: "Vault policy",
    askTitle: "Ask the policy",
    askLead: "Pick an action. Will svc-recorder be allowed?",
    askLabel: "Action",
    allowed: "✓ Allowed", denied: "✗ Denied",
    defaultDeny: "Anything not listed in a policy is denied.",
    actions: [
      { id: "put", label: "s3:PutObject → consult-recordings/raw/", ok: true, why: "The policy allows PutObject on raw/*, so the recorder can upload." },
      { id: "get", label: "s3:GetObject", ok: false, why: "Only PutObject is granted: the recorder can write but never read back." },
      { id: "list", label: "s3:ListBucket", ok: false, why: "Listing is not granted, so the recorder cannot even see what is stored." },
      { id: "del", label: "s3:DeleteObject", ok: false, why: "Delete is not granted, so a hacked recorder cannot erase evidence." },
      { id: "enc", label: "Vault: encrypt with rec-key", ok: true, why: "transit/encrypt/rec-key allows “update”, which is how Vault encrypts." },
      { id: "dec", label: "Vault: decrypt with rec-key", ok: false, why: "No policy for transit/decrypt: the recorder can lock data but never unlock it." }
    ]
  },

  /* ---------- 8. engineering choices ---------- */
  eng: {
    kicker: "Engineering choices",
    title: "Why Kubernetes, not serverless",
    chosen: { tag: "✓ CHOSEN", title: "Kubernetes", points: [
      "Calls last 15–60 min.",
      "Video needs open UDP ports.",
      "Traffic never drops to zero.",
      "The same setup runs on any provider (no lock-in)."
    ] },
    rejected: { tag: "✗ REJECTED", title: "Serverless", points: [
      "AWS Lambda runs 15 min max per invocation.",
      "It has no inbound UDP.",
      "It can cold-start in the middle of a call."
    ], note: "Still fine for side jobs: SMS reminders, PDF prescriptions." },
    tableTitle: "Compute & storage",
    table: {
      head: ["What", "Choice", "Why", "Autoscale"],
      rows: [
        ["Video (SFU)", "CPU-optimised (≈ AWS C-family)", "forwarding video is CPU + network work", "✓"],
        ["API", "general-purpose", "normal web requests", "✓"],
        ["Patient records", "SSD block + PostgreSQL", "many small, fast reads", "✗ (stateful, grow by size + replica)"],
        ["Recordings", "object storage", "big files, written once, cheap", "grows itself"]
      ]
    },
    failTitle: "Failure point",
    failText: "One SFU node dies → about 100 calls freeze for a few seconds, then reconnect to the spare node.",
    kill: { btn: "Kill a node", reset: "Reset", freezeMs: 3000,
      idle: "All nodes healthy. Each working node carries about 100 calls.",
      frozen: "Node B died: about 100 calls are frozen…",
      healed: "Reconnected: the calls moved to the spare node.",
      nodeNames: ["Node A", "Node B", "Node C", "Spare"],
      calls: "≈100 calls", none: "no calls" },
    limitTitle: "Scaling limit",
    limitValue: "800",
    limitText: "concurrent calls (8 nodes × 100)."
  },

  /* ---------- 9. business model ---------- */
  biz: {
    kicker: "Business model",
    title: "Free for patients, per-doctor for clinics",
    lede: "The app is free for patients. Clinics pay per doctor per month.",
    unit: "AZN / doctor / month",
    plans: [
      { name: "Basic", price: 29, featured: false, features: [
        "HD video visits", "Online booking + reminders", "e-Prescription",
        "Records stored in Azerbaijan", "Email support" ] },
      { name: "Pro", price: 59, featured: true, badge: "Most popular", features: [
        "Everything in Basic", "Encrypted call recording", "Clinic dashboard + reports",
        "Many doctors on one schedule", "Link to clinic systems (API)", "24/7 priority support" ] }
    ],
    checkTitle: "Price check",
    check: [
      ["Doxy.me Premium", "$35 per seat / month", "servers abroad"],
      ["Nar Online Doctor", "4 AZN / month", "for patients, not clinics"]
    ],
    note: "Our prices are assumptions for this class project."
  },

  /* ---------- 10. market & competition ---------- */
  market: {
    kicker: "Market & competition",
    title: "A big market, a small first step",
    circles: [
      { key: "TAM", value: "$130.5B", label: "Global telemedicine", note: "2025 · Grand View Research" },
      { key: "SAM", value: "$9.16M", label: "Online doctor consultations in Azerbaijan", note: "Statista" },
      { key: "SOM", value: null, label: "Year 3", note: "our assumption" }
    ],
    som: { doctors: 400, avgAzn: 41, months: 12 },
    notToScale: "Circles are not to scale.",
    whyTitle: "Why now",
    why: [
      { value: "9.23M", text: "internet users — 89% of people", src: "DataReportal 2025" },
      { value: "56 Mbps", text: "median mobile speed", src: "source not stated" },
      { value: "$37B → $169B", text: "sovereign-cloud spending by 2028", src: "Gartner" },
      { value: "≈ $251.5B", text: "telemedicine by 2030", src: "BCC Research" }
    ],
    compTitle: "Competitors",
    compLegend: "✓ yes · ✗ no · ? not stated publicly",
    comp: {
      head: ["", "TeleMed", "VideoDoktor", "Mobil Klinika", "Doxy.me"],
      rows: [
        ["Video visits", "y", "y", "y", "y"],
        ["Data stays in AZ", "y", "?", "?", "n"],
        ["Built for clinics (SaaS)", "y", "n", "n", "y"],
        ["Booking + e-prescription", "y", "?", "y", "n"],
        ["Scales with demand", "y", "?", "?", "y"],
        ["Price", "29–59 AZN", "Free", "?", "$35/seat"]
      ]
    }
  },

  /* ---------- 11. trade-off ---------- */
  trade: {
    kicker: "The trade-off",
    title: "What staying in Azerbaijan costs",
    gain: { title: "We gain", points: [
      "Legal certainty: data never crosses the border.",
      "A shorter network path, so smoother video in Azerbaijan.",
      "We hold the encryption keys."
    ] },
    give: { title: "We give up", points: [
      "Disaster recovery in another country (both sites are in AZ).",
      "Fewer ready managed services than AWS or Azure.",
      "More moving parts: two clouds + a strict data rule."
    ] },
    rejectedTitle: "Rejected alternative",
    rejectedText: "An all-AWS deployment in the Frankfurt region. It is cheaper and simpler, but patient data would leave Azerbaijan. AWS Outposts was also checked: it cannot be shipped to Azerbaijan."
  },

  /* ---------- 12. infrastructure as code ---------- */
  iac: {
    kicker: "Infrastructure as Code",
    title: "The whole setup in one Terraform file",
    note: "Written for the G-Core provider, region Baku. Not applied to a real account.",
    file: "infra/main.tf",
    copy: "Copy", copied: "Copied ✓", mapTitle: "Hover a block to see its box",
    // Each block starts at the first line that contains `start`, and runs to the next block.
    blocks: [
      { start: "terraform {", title: "Provider & settings", nodes: ["zone"], text: "Uses the G-Core provider. One project, one region — Baku. In-country only; the DR copy is in Yevlakh." },
      { start: 'resource "gcore_network" "vnet"', title: "Virtual network", nodes: ["zone", "priv", "iso"], text: "One private VXLAN network that holds both subnets." },
      { start: "# PRIVATE:", title: "Private subnet 10.20.1.0/24", nodes: ["priv"], text: "Where the app runs. A router allows outbound updates; nothing can come in." },
      { start: "# ISOLATED:", title: "Isolated subnet 10.20.2.0/24", nodes: ["iso", "pg"], text: "Gateway disabled, no router: there is no path to the internet. The database lives here." },
      { start: 'resource "gcore_k8sv2"', title: "Kubernetes cluster", nodes: ["priv"], text: "The managed cluster, placed in the private subnet." },
      { start: "  pool { # signaling", title: "API node pool", nodes: ["api"], text: "General-purpose nodes for signaling and the booking API. Fixed at 2." },
      { start: "  pool { # WebRTC", title: "SFU node pool", nodes: ["sfu", "media"], text: "CPU-optimised nodes for video: min 2 (committed baseline), max 8 (burst ceiling), public IPs for UDP media, spread across hosts." },
      { start: 'resource "gcore_loadbalancerv2"', title: "Load balancer", nodes: ["lb"], text: "The public door for the API." },
      { start: 'resource "gcore_lblistener"', title: "HTTPS listener", nodes: ["lb"], text: "Listens on port 443." },
      { start: 'resource "gcore_storage_s3_bucket"', title: "Recordings bucket", nodes: ["s3"], text: "S3-compatible bucket in Baku for encrypted recordings." }
    ],
    // Keep this identical to infra/main.tf
    code: String.raw`terraform {
  required_providers {
    gcore = { source = "G-Core/gcore", version = "~> 0.34" }
  }
}
provider "gcore" { permanent_api_token = var.gcore_token }

locals {
  project = "telemed-prod"
  region  = "Baku" # in-country only; DR copy in Yevlakh
}

resource "gcore_network" "vnet" {
  project_name = local.project
  region_name  = local.region
  name         = "telemed-net"
  type         = "vxlan"
}

# PRIVATE: has a router for outbound updates, no inbound
resource "gcore_subnet" "app" {
  project_name = local.project
  region_name  = local.region
  name         = "app-private"
  cidr         = "10.20.1.0/24"
  network_id   = gcore_network.vnet.id
}

# ISOLATED: no gateway, no router, no internet path
resource "gcore_subnet" "data" {
  project_name              = local.project
  region_name               = local.region
  name                      = "data-isolated"
  cidr                      = "10.20.2.0/24"
  network_id                = gcore_network.vnet.id
  gateway_ip                = "disable"
  connect_to_network_router = false
}

resource "gcore_k8sv2" "cluster" {
  project_name  = local.project
  region_name   = local.region
  name          = "telemed-k8s"
  version       = "v1.31.9"
  keypair       = var.ops_keypair
  fixed_network = gcore_network.vnet.id
  fixed_subnet  = gcore_subnet.app.id

  pool { # signaling + booking API
    name           = "api"
    flavor_id      = "g1-standard-2-4" # general purpose
    min_node_count = 2
    max_node_count = 2
  }
  pool { # WebRTC media (SFU)
    name               = "sfu"
    flavor_id          = var.sfu_cpu_flavor # CPU-optimized
    min_node_count     = 2    # committed baseline
    max_node_count     = 8    # burst ceiling
    is_public_ipv4     = true # UDP media from patients
    servergroup_policy = "anti-affinity"
  }
}

resource "gcore_loadbalancerv2" "lb" {
  project_name = local.project
  region_name  = local.region
  name         = "telemed-lb"
  flavor       = "lb1-1-2"
}

resource "gcore_lblistener" "https" {
  project_name    = local.project
  region_name     = local.region
  loadbalancer_id = gcore_loadbalancerv2.lb.id
  name            = "https-443"
  protocol        = "TCP"
  protocol_port   = 443
}

resource "gcore_storage_s3_bucket" "recordings" {
  name       = "consult-recordings"
  storage_id = var.baku_s3_storage_id
}`
  },

  /* ---------- 13. sources & assumptions ---------- */
  sources: {
    kicker: "Sources & assumptions",
    title: "Where the numbers come from",
    listTitle: "Sources",
    list: [
      { name: "JAMnews / State Statistics Committee", note: "doctors in Azerbaijan, beginning of 2026", url: "https://jam-news.net/baku-has-100-doctors-per-10000-people-while-lerik-has-just-four-why-are-rural-areas-facing-doctor-shortage/" },
      { name: "AMN Healthcare, 2025 Survey of Physician Appointment Wait Times", note: "31-day average US wait", url: "https://www.amnhealthcare.com/amn-insights/physician/whitepapers/2025-survey-of-physician-appointment-wait-times/" },
      { name: "Statista, Online Doctor Consultations — Azerbaijan", note: "$9.16M", url: "https://www.statista.com/outlook/dmo/digital-health/online-doctor-consultations/azerbaijan" },
      { name: "Grand View Research, telemedicine market", note: "$130.5B (2025)", url: "https://www.grandviewresearch.com/industry-analysis/telemedicine-market" },
      { name: "BCC Research, Global Markets for Telemedicine Technologies", note: "≈ $251.5B by 2030", url: "https://www.bccresearch.com/market-research/healthcare/global-markets-for-telemedicine-technologies.html" },
      { name: "DataReportal, Digital 2025: Azerbaijan", note: "9.23M internet users, 89%", url: "https://datareportal.com/reports/digital-2025-azerbaijan" },
      { name: "Gartner via DataCenterNews", note: "sovereign cloud $37B → $169B by 2028 (Gartner forecast abstract)", url: "https://www.gartner.com/en/documents/5863580" },
      { name: "doxy.me pricing page", note: "Premium, $35 per seat / month", url: "https://doxy.me/en/pricing" },
      { name: "AWS Outposts rack FAQ", note: "where Outposts can be shipped", url: "https://aws.amazon.com/outposts/rack/faqs/" },
      { name: "AWS Lambda quotas", note: "15-minute maximum per invocation", url: "https://docs.aws.amazon.com/lambda/latest/dg/gettingstarted-limits.html" }
    ],
    listNote: "Not stated: the source of the 56 Mbps mobile speed, the Nar Online Doctor price, and the competitor details marked “?”.",
    assumptionsTitle: "Our assumptions",
    assumptions: [
      "12,000 visits per day",
      "15 minutes per visit",
      "100 calls per SFU node (+1 spare node)",
      "Prices: 29 AZN (Basic) and 59 AZN (Pro) per doctor per month",
      "41 AZN average price per doctor per month",
      "Year-3 target: 400 doctors"
    ]
  },

  /* ---------- 14. footer ---------- */
  footer: {
    text: "TeleMed · MİF-1607 Cloud Computing · ASOIU · Anar Najafli · 2026",
    repoLabel: "GitHub repository"
  }
};

/* =====================================================================
   PART 2 — CODE. Builds the page from DATA.
   ===================================================================== */
(() => {
'use strict';

/* ---------- tiny helpers ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const SVGNS = 'http://www.w3.org/2000/svg';
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const fmt = n => new Intl.NumberFormat('en-US').format(n);

function put(e, kids) {
  kids.flat(Infinity).forEach(c => { if (c == null || c === false) return; e.append(c.nodeType ? c : document.createTextNode(String(c))); });
  return e;
}
function h(tag, attrs = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k === 'class') e.className = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v === true ? '' : v);
  }
  return put(e, kids);
}
function sv(tag, attrs = {}, ...kids) {
  const e = document.createElementNS(SVGNS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else e.setAttribute(k, v);
  }
  return put(e, kids);
}
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
function highlight(code, lang) {
  try { if (window.Prism && Prism.languages[lang]) return Prism.highlight(code, Prism.languages[lang], lang); } catch (e) { /* fall through */ }
  return esc(code);
}
function reveal(el) {
  if (!('IntersectionObserver' in window)) { el.classList.add('in'); return; }
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { el.classList.add('in'); io.disconnect(); } }), { threshold: 0.25 });
  io.observe(el);
}

/* ---------- icons (hand-drawn paths, 24×24) ---------- */
const ICON = {
  pin: '<path d="M12 2.5a6.5 6.5 0 0 0-6.5 6.5c0 4.8 6.5 12 6.5 12s6.5-7.2 6.5-12A6.5 6.5 0 0 0 12 2.5z"/><circle cx="12" cy="9" r="2.4"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5.2l3.2 2"/>',
  pages: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/>',
  shield: '<path d="M12 2.5l8 3v6c0 5-3.4 8.6-8 10-4.6-1.4-8-5-8-10v-6z"/><path d="M9 12l2.2 2.2L15.5 10"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/>',
  card: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3 10h18M7 15h4"/>',
  video: '<rect x="3" y="6" width="12.5" height="12" rx="3"/><path d="M15.5 10.5L21 7.5v9l-5.5-3z"/>',
  rx: '<path d="M6 3h9l3 3v15H6z"/><path d="M9 9h6M9 13h6"/><path d="M10 17l1.6 1.6L15 15"/>',
  again: '<path d="M20 12a8 8 0 1 1-2.6-5.9"/><path d="M20 4v5h-5"/>'
};
function icon(name, cls = 'ico') {
  const s = sv('svg', { viewBox: '0 0 24 24', class: cls, fill: 'none', stroke: 'currentColor', 'stroke-width': 1.9, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' });
  s.innerHTML = ICON[name];
  return s;
}

/* ---------- logo ---------- */
function logo() {
  const s = sv('svg', { viewBox: '0 0 40 40', width: 40, height: 40, 'aria-hidden': 'true', class: 'logo-mark' },
    sv('rect', { width: 40, height: 40, rx: 11, fill: '#14215B' }),
    sv('path', { d: 'M16.5 9h7v7.5H31v7h-7.5V31h-7v-7.5H9v-7h7.5z', fill: '#fff' }));
  return h('span', { class: 'logo' }, s, h('span', { class: 'logo-word' }, 'Tele', h('span', {}, 'Med')));
}

/* ---------- section head ---------- */
function head(d, id) {
  return h('header', { class: 'sec-head' },
    h('p', { class: 'kicker' }, d.kicker),
    h('h2', { id: id + '-h' }, d.title),
    h('span', { class: 'title-bar', 'aria-hidden': 'true' }),
    d.lede ? h('p', { class: 'lede' }, d.lede) : null);
}

/* ---------- phone mockups ---------- */
function wire(n, name) {
  const W = 390, H = 844;
  const s = sv('svg', { viewBox: `0 0 ${W} ${H}`, class: 'wire', preserveAspectRatio: 'xMidYMid slice', role: 'img',
    'aria-label': `App screen ${n}: ${name} (placeholder until the Figma export is added)` });
  const R = (x, y, w, hh, f = '#fff', st = '#E1E6F2', rx = 16) => sv('rect', { x, y, width: w, height: hh, rx, fill: f, stroke: st, 'stroke-width': 2 });
  const T = (x, y, t, size = 15, fill = '#14215B', w = 700, anchor = 'start') => sv('text', { x, y, 'font-size': size, 'font-weight': w, fill, 'text-anchor': anchor, 'font-family': 'Montserrat, Inter, sans-serif' }, t);
  s.append(sv('rect', { width: W, height: H, fill: '#F2FAFC' }));
  s.append(T(28, 96, name, 28));
  if (n === 1) {
    s.append(R(28, 124, 334, 52, '#fff', '#E1E6F2', 26), T(56, 156, 'Search doctor or specialty', 15, '#5B6380', 600));
    for (let i = 0; i < 4; i++) {
      const y = 204 + i * 118;
      s.append(R(28, y, 334, 98), sv('circle', { cx: 74, cy: y + 49, r: 26, fill: '#12B5C4', opacity: .25 }),
        R(116, y + 24, 150, 14, '#E1E6F2', 'none', 7), R(116, y + 50, 100, 12, '#F2FAFC', '#E1E6F2', 6),
        R(284, y + 32, 62, 34, '#14215B', 'none', 17));
    }
  } else if (n === 2) {
    s.append(R(28, 124, 334, 250));
    for (let r = 0; r < 4; r++) for (let c = 0; c < 7; c++) {
      const on = r === 1 && c === 3;
      s.append(sv('rect', { x: 46 + c * 42, y: 150 + r * 56, width: 34, height: 40, rx: 10, fill: on ? '#12B5C4' : '#F2FAFC' }));
    }
    for (let i = 0; i < 3; i++) s.append(R(28 + i * 114, 400, 100, 44, i === 1 ? '#14215B' : '#fff', '#E1E6F2', 22));
    s.append(R(28, 480, 334, 110), R(28, 616, 334, 64, '#fff', '#E1E6F2'), R(60, 752, 270, 58, '#14215B', 'none', 29), T(195, 789, 'Pay', 20, '#fff', 800, 'middle'));
  } else if (n === 3) {
    s.append(R(28, 124, 334, 530, '#14215B', 'none', 28), sv('circle', { cx: 195, cy: 350, r: 62, fill: '#12B5C4', opacity: .35 }),
      R(262, 144, 84, 116, '#B9B4F5', 'none', 16));
    [140, 195, 250].forEach((x, i) => s.append(sv('circle', { cx: x + 0, cy: 720, r: 30, fill: i === 2 ? '#E5486B' : '#fff', stroke: '#E1E6F2', 'stroke-width': 2 })));
  } else {
    s.append(R(28, 124, 334, 470));
    for (let i = 0; i < 7; i++) s.append(R(54, 160 + i * 46, i % 3 === 2 ? 150 : 282, 14, i === 0 ? '#14215B' : '#E1E6F2', 'none', 7));
    s.append(sv('circle', { cx: 195, cy: 520, r: 36, fill: '#12B5C4' }), sv('path', { d: 'M178 520l12 12 22-24', fill: 'none', stroke: '#fff', 'stroke-width': 6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }),
      R(60, 664, 270, 58, '#14215B', 'none', 29));
  }
  return s;
}
function screenNode(sc) {
  if (DATA.app.screensReady) return h('img', { src: sc.img, alt: sc.alt, width: 780, height: 1688, loading: 'lazy', decoding: 'async' });
  return wire(sc.n, sc.name);
}
function phone(sc) {
  return h('div', { class: 'phone' }, h('span', { class: 'phone-notch', 'aria-hidden': 'true' }), h('div', { class: 'phone-screen' }, screenNode(sc)));
}

/* ---------- 1. hero ---------- */
function renderHero(sec) {
  const D = DATA.hero, scr = DATA.app.screens;
  const layers = scr.map((sc, i) => h('div', { class: 'phone-screen layer' + (i === 0 ? ' on' : ''), 'aria-hidden': i === 0 ? null : 'true' }, screenNode(sc)));
  const dots = scr.map((sc, i) => h('button', { class: 'dot-btn' + (i === 0 ? ' on' : ''), type: 'button', 'aria-label': `Show screen ${sc.n}: ${sc.name}`, 'aria-pressed': i === 0 ? 'true' : 'false' }));
  let cur = 0, timer = null;
  const go = i => {
    cur = (i + scr.length) % scr.length;
    layers.forEach((l, k) => { l.classList.toggle('on', k === cur); l.setAttribute('aria-hidden', k === cur ? 'false' : 'true'); });
    dots.forEach((d, k) => { d.classList.toggle('on', k === cur); d.setAttribute('aria-pressed', k === cur ? 'true' : 'false'); });
    const cap = $('.hero-phone-cap', sec); if (cap) cap.textContent = `${scr[cur].n} · ${scr[cur].name}`;
  };
  dots.forEach((d, i) => d.addEventListener('click', () => { go(i); stop(); }));
  const start = () => { if (reduced() || timer) return; timer = setInterval(() => go(cur + 1), 3600); };
  const stop = () => { clearInterval(timer); timer = null; };
  sec.append(h('div', { class: 'wrap hero-grid' },
    h('div', { class: 'hero-copy' },
      logo(),
      h('h1', {}, D.title),
      h('p', { class: 'hero-sub' }, D.sub),
      h('div', { class: 'pills' }, D.pills.map((p, i) => h('span', { class: 'pill' + (i === 2 ? ' teal' : '') }, p))),
      h('p', { class: 'hero-meta' }, D.meta),
      h('a', { class: 'btn', href: '#problem' }, D.cta + ' ↓')),
    h('div', { class: 'hero-art' },
      h('div', { class: 'phone big', onmouseenter: stop, onmouseleave: start }, h('span', { class: 'phone-notch', 'aria-hidden': 'true' }), h('div', { class: 'phone-stack' }, layers)),
      h('div', { class: 'dots', role: 'group', 'aria-label': 'App screens' }, dots),
      h('p', { class: 'hero-phone-cap', 'aria-live': 'polite' }, `${scr[0].n} · ${scr[0].name}`))));
  start();
  document.addEventListener('visibilitychange', () => document.hidden ? stop() : start());
}

/* ---------- 2. the problem ---------- */
function barChart(items, narrow = false) {
  const W = narrow ? 400 : 640, rowH = 52, top = 4, labelW = narrow ? 86 : 118, right = narrow ? 62 : 78, H = top + items.length * rowH + 4;
  const max = Math.max(...items.map(i => i.value)), bw = W - labelW - right;
  const svg = sv('svg', { viewBox: `0 0 ${W} ${H}`, class: 'chart bars', role: 'img',
    'aria-label': 'Doctors per 10,000 people: ' + items.map(i => `${i.name} ${i.value}`).join(', ') });
  items.forEach((it, i) => {
    const y = top + i * rowH, w = Math.max(6, it.value / max * bw);
    svg.append(
      sv('text', { x: 0, y: y + 31, class: 'bc-label' }, it.name),
      sv('rect', { x: labelW, y: y + 8, width: bw, height: 30, rx: 15, class: 'bc-track' }),
      sv('rect', { x: labelW, y: y + 8, width: w, height: 30, rx: 15, class: 'bc-bar tone-' + it.tone, style: `transition-delay:${i * 90}ms` }),
      sv('text', { x: labelW + w + 10, y: y + 31, class: 'bc-val' }, String(it.value)));
  });
  return svg;
}
function renderProblem(sec) {
  const D = DATA.problem, isNarrow = () => window.innerWidth < 640;
  const holder = h('div', { class: 'reveal-bars' }, barChart(D.doctors, isNarrow()));
  let wasNarrow = isNarrow();
  window.addEventListener('resize', () => { if (isNarrow() !== wasNarrow) { wasNarrow = isNarrow(); holder.replaceChildren(barChart(D.doctors, wasNarrow)); } });
  const painIcons = ['pin', 'clock', 'pages', 'shield'];
  sec.append(h('div', { class: 'wrap' }, head(D, 'problem'),
    h('div', { class: 'problem-grid' },
      h('div', { class: 'card band stat-big' },
        h('div', { class: 'big-num' }, D.bigStat.value),
        h('p', {}, D.bigStat.text)),
      h('div', { class: 'card chart-card' }, h('h3', {}, D.chartTitle), holder)),
    h('div', { class: 'grid4' }, D.pains.map((p, i) => h('div', { class: 'card pain' },
      h('span', { class: 'ico-wrap pink' }, icon(painIcons[i])), h('h3', {}, p.title), h('p', {}, p.text)))),
    h('p', { class: 'source' }, D.source)));
  reveal(holder);
}

/* ---------- 3. the app ---------- */
function renderApp(sec) {
  const D = DATA.app;
  sec.append(h('div', { class: 'wrap' }, head(D, 'app'),
    h('div', { class: 'phones' }, D.screens.map(sc => h('figure', { class: 'screen' },
      phone(sc),
      h('figcaption', {}, h('span', { class: 'num' }, String(sc.n)), sc.name)))),
    h('p', { class: 'caption' }, D.caption)));
}

/* ---------- 4. how a visit works ---------- */
function renderVisit(sec) {
  const D = DATA.visit, ic = ['search', 'card', 'clock', 'video', 'rx', 'again'];
  sec.append(h('div', { class: 'wrap' }, head(D, 'visit'),
    h('ol', { class: 'timeline' }, D.steps.map((s, i) => h('li', { class: 'tl-step' },
      h('span', { class: 'tl-num' }, String(i + 1)),
      h('span', { class: 'ico-wrap' }, icon(ic[i])),
      h('h3', {}, s.name), h('p', {}, s.text)))),
    h('div', { class: 'band stats' }, D.stats.map(s => h('div', { class: 'stat' }, h('strong', {}, s.value), h('span', {}, s.label))))));
}

/* ---------- 5. architecture (the main interactive part) ---------- */
// Geometry of the diagram (viewBox 1240 × 880). Text lives in DATA.arch.
const GEO = {
  patient: { x: 10, y: 330, w: 140, h: 110, user: 'phone' },
  doctor: { x: 10, y: 480, w: 140, h: 100, user: 'screen' },
  web: { x: 260, y: 52, w: 240, h: 60 },
  downloads: { x: 530, y: 52, w: 240, h: 60 },
  totals: { x: 800, y: 52, w: 240, h: 60 },
  lb: { x: 330, y: 240, w: 230, h: 56 },
  media: { x: 590, y: 240, w: 300, h: 56 },
  api: { x: 265, y: 380, w: 190, h: 90 },
  sfu: { x: 485, y: 380, w: 230, h: 90 },
  rec: { x: 745, y: 380, w: 190, h: 90 },
  vault: { x: 965, y: 380, w: 180, h: 90 },
  pg: { x: 265, y: 660, w: 360, h: 84 },
  s3: { x: 675, y: 650, w: 250, h: 130 },
  dr: { x: 955, y: 640, w: 210, h: 200 }
};
// kind: base = used by the animation · ok = may cross the border · bad = must never cross
const FLOWS = {
  fdoc: { d: 'M150,520 H170 V252 H330', kind: 'base' },
  f1: { d: 'M150,372 H185 V268 H330', kind: 'base' },
  f2: { d: 'M440,296 V380', kind: 'base' },
  f3: { d: 'M345,470 V660', kind: 'base' },
  f4a: { d: 'M150,410 H200 V318 H800 V296', kind: 'base' },
  f4b: { d: 'M650,296 V380', kind: 'base' },
  f5a: { d: 'M715,425 H745', kind: 'base' },
  f5b: { d: 'M935,412 H965', kind: 'base' },
  f5c: { d: 'M965,438 H935', kind: 'base' },
  f5d: { d: 'M840,470 V650', kind: 'base' },
  f6: { d: 'M625,720 H660 V805 H955', kind: 'base' },
  A1: { d: 'M70,330 V82 H260', kind: 'ok' },
  A2: { d: 'M95,330 V8 H650 V52', kind: 'ok' },
  A3: { d: 'M285,380 V145 H920 V112', kind: 'ok' },
  B1: { d: 'M1165,700 H1220 V162', kind: 'bad' },
  B2: { d: 'M1145,415 H1200 V162', kind: 'bad' }
};
const BADGES = [[257, 268], [440, 338], [345, 545], [500, 318], [840, 560], [760, 805]];

function buildArch(svg, opts = {}) {
  const mini = !!opts.mini, P = mini ? 'm' : 'a', A = DATA.arch, L = A.labels;
  svg.setAttribute('viewBox', '0 0 1240 880');
  svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
  svg.classList.add('arch-svg'); if (mini) svg.classList.add('mini');
  svg.innerHTML = '';
  const ctl = { el: svg, nodes: {}, groups: {}, flows: {}, badges: [], selected: null, onSelect: null };

  const marker = (id, color) => sv('marker', { id: `${P}-${id}`, viewBox: '0 0 10 10', refX: 8.5, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto' }, sv('path', { d: 'M0 0L10 5L0 10z', fill: color }));
  svg.append(sv('defs', {}, marker('ah-base', '#0B7C88'), marker('ah-ok', '#1E9E6A'), marker('ah-bad', '#E5486B')));

  const T = (x, y, t, cls, anchor = 'middle') => sv('text', { x, y, class: cls, 'text-anchor': anchor }, t);
  const zone = (id, x, y, w, hh, rx, cls) => { const g = sv('g', { class: 'zone ' + cls, 'data-id': id }, sv('rect', { x, y, width: w, height: hh, rx })); svg.append(g); ctl.groups[id] = g; return g; };

  // zones
  const zg = zone('global', 230, 20, 950, 110, 18, 'z-global');
  zg.append(T(250, 41, L.zoneGlobal, 'z-title orange', 'start'), T(1160, 41, L.zoneGlobalNote, 'z-note', 'end'));
  const za = zone('zone', 230, 185, 950, 665, 22, 'z-az');
  za.append(T(330, 209, L.zoneAz, 'z-title teal', 'start'));
  const zp = zone('pub', 245, 230, 920, 76, 14, 'z-pub');
  zp.append(T(1150, 273, L.pub, 'z-tag', 'end'));
  const zv = zone('priv', 245, 330, 920, 270, 16, 'z-priv');
  zv.append(T(1150, 353, L.priv[0], 'z-tag strong', 'end'), T(1150, 371, L.priv[1], 'z-tag', 'end'));
  const zi = zone('iso', 245, 640, 400, 190, 16, 'z-iso');
  zi.append(T(262, 792, L.iso[0], 'z-tag strong', 'start'), T(262, 812, L.iso[1], 'z-tag', 'start'));

  // border
  svg.append(sv('line', { x1: 0, y1: 160, x2: 1240, y2: 160, class: 'border-line' }));
  if (!mini) svg.append(sv('g', { class: 'border-chip' },
    sv('rect', { x: 395, y: 148, width: 450, height: 24, rx: 12 }), T(620, 165, L.border, 'border-txt')));

  // flows
  for (const [k, f] of Object.entries(FLOWS)) {
    const p = sv('path', { d: f.d, class: `flow ${f.kind}`, 'marker-end': `url(#${P}-ah-${f.kind})`, 'data-k': k });
    svg.append(p); ctl.flows[k] = p;
  }
  // border marks (shown by the "What may cross the border?" toggle)
  const mark = (x, y, ok) => sv('g', { class: 'mark ' + (ok ? 'ok' : 'bad'), transform: `translate(${x} ${y})` },
    sv('circle', { r: 11 }), sv('text', { y: 5, 'text-anchor': 'middle' }, ok ? '✓' : '✗'));
  [[70, 160], [95, 160], [285, 160]].forEach(([x, y]) => svg.append(mark(x, y, true)));
  [[1200, 160], [1220, 160]].forEach(([x, y]) => svg.append(mark(x, y, false)));
  if (!mini) {
    svg.append(sv('text', { x: 105, y: 205, class: 'flow-lbl ok' }, 'website,'), sv('text', { x: 105, y: 221, class: 'flow-lbl ok' }, 'downloads'),
      sv('text', { x: 330, y: 139, class: 'flow-lbl ok' }, 'anonymous totals'));
  }

  // nodes
  for (const [id, g] of Object.entries(GEO)) {
    const info = A.nodes[id], cx = g.x + g.w / 2, cy = g.y + g.h / 2;
    const grp = sv('g', { class: 'node' + (g.user ? ' user' : ''), 'data-id': id, tabindex: mini ? null : 0, role: mini ? null : 'button',
      'aria-label': `${info.label} ${info.sub.join(' ')}. ${info.what}`.replace(/\s+\./, '.') },
      sv('rect', { x: g.x, y: g.y, width: g.w, height: g.h, rx: 14, class: 'node-box' }));
    if (g.user) {
      const iy = g.y + 14;
      if (g.user === 'phone') grp.append(sv('rect', { x: cx - 11, y: iy, width: 22, height: 36, rx: 6, class: 'u-ico' }), sv('line', { x1: cx - 4, x2: cx + 4, y1: iy + 30, y2: iy + 30, class: 'u-ico' }));
      else grp.append(sv('rect', { x: cx - 17, y: iy + 2, width: 34, height: 24, rx: 4, class: 'u-ico' }), sv('line', { x1: cx - 9, x2: cx + 9, y1: iy + 34, y2: iy + 34, class: 'u-ico' }), sv('line', { x1: cx, x2: cx, y1: iy + 26, y2: iy + 34, class: 'u-ico' }));
      grp.append(T(cx, g.y + g.h - 30, info.label, 'lbl'), T(cx, g.y + g.h - 12, info.sub[0], 'sub'));
    } else {
      const subs = info.sub, total = 17 + subs.length * 19, y0 = cy - total / 2 + 14;
      grp.append(T(cx, y0, info.label, 'lbl'));
      subs.forEach((s, i) => grp.append(T(cx, y0 + 21 + i * 19, s, 'sub')));
    }
    if (!mini) {
      const open = () => ctl.select(id);
      grp.addEventListener('click', open);
      grp.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
    }
    svg.append(grp); ctl.nodes[id] = grp;
  }

  // numbered step badges + travelling dot
  if (!mini) {
    BADGES.forEach(([x, y], i) => { const b = sv('g', { class: 'badge', transform: `translate(${x} ${y})` }, sv('circle', { r: 13 }), sv('text', { y: 5, 'text-anchor': 'middle' }, String(i + 1))); svg.append(b); ctl.badges.push(b); });
    ctl.dot = sv('circle', { r: 9, cx: -40, cy: -40, class: 'dot' }); svg.append(ctl.dot);
  }

  const all = () => [...Object.values(ctl.nodes), ...Object.values(ctl.groups)];
  ctl.highlight = ids => { all().forEach(g => g.classList.remove('hl')); ids.forEach(id => { const g = ctl.nodes[id] || ctl.groups[id]; if (g) g.classList.add('hl'); }); };
  ctl.setActive = step => {
    ctl.highlight(step ? step.nodes : []);
    Object.values(ctl.flows).forEach(p => p.classList.remove('on'));
    ctl.badges.forEach(b => b.classList.remove('on'));
    if (step) { step.segs.forEach(k => ctl.flows[k].classList.add('on')); ctl.badges[step.n - 1].classList.add('on'); }
  };
  ctl.select = id => {
    Object.values(ctl.nodes).forEach(g => g.classList.remove('sel'));
    ctl.selected = id; if (id) ctl.nodes[id].classList.add('sel');
    if (ctl.onSelect) ctl.onSelect(id);
  };
  ctl.placeDot = (p, at = 1) => { const pt = p.getPointAtLength(p.getTotalLength() * at); ctl.dot.setAttribute('cx', pt.x); ctl.dot.setAttribute('cy', pt.y); };
  ctl.travel = (p, token) => new Promise(res => {
    const len = p.getTotalLength(), ms = clamp(len * 3.2, 450, 1500), t0 = performance.now();
    const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    const tick = now => {
      if (token.cancelled) { res(false); return; }
      const q = Math.min(1, (now - t0) / ms); ctl.placeDot(p, ease(q));
      if (q < 1) requestAnimationFrame(tick); else res(true);
    };
    requestAnimationFrame(tick);
  });
  return ctl;
}

function renderArch(sec) {
  const D = DATA.arch, L = D.labels, steps = D.steps.map((s, i) => ({ ...s, n: i + 1 }));
  const svg = sv('svg', { role: 'group', 'aria-label': 'Architecture diagram. Each box is a button.' });
  const ctl = buildArch(svg);
  const st = { step: 0, playing: false, token: { cancelled: false } };

  const btnPlay = h('button', { class: 'btn', type: 'button', id: 'archPlay' }, L.play);
  const btnPrev = h('button', { class: 'btn ghost', type: 'button' }, L.prev);
  const btnNext = h('button', { class: 'btn ghost', type: 'button' }, L.next);
  const btnReset = h('button', { class: 'btn ghost', type: 'button' }, L.reset);
  const btnCross = h('button', { class: 'btn toggle', type: 'button', 'aria-pressed': 'false' }, h('span', { class: 'sw', 'aria-hidden': 'true' }), L.cross);
  const chips = steps.map(s => h('button', { class: 'chip', type: 'button', 'aria-label': `Go to step ${s.n}` }, String(s.n)));
  const cap = h('div', { class: 'arch-cap', role: 'status', 'aria-live': 'polite' });
  const key = h('div', { class: 'xb-key', hidden: true },
    h('span', { class: 'k ok' }, '✓ ', L.allowedKey), h('span', { class: 'k bad' }, '✗ ', L.blockedKey));
  const panel = h('aside', { class: 'card arch-panel', 'aria-live': 'polite', 'aria-label': 'Box details', tabindex: '-1' });

  function setPanel(id) {
    panel.innerHTML = '';
    if (!id) { panel.append(h('p', { class: 'panel-idle' }, L.panelIdle)); return; }
    const n = D.nodes[id], list = (arr, cls) => h('ul', { class: 'plist ' + cls }, arr.map(x => h('li', {}, x)));
    panel.append(h('span', { class: 'pill small teal' }, n.zone), h('h3', {}, n.label),
      h('h4', {}, L.what), h('p', {}, n.what), h('h4', {}, L.why), h('p', {}, n.why),
      h('h4', {}, L.can), list(n.can, 'yes'), h('h4', {}, L.cannot), list(n.cannot, 'no'));
  }
  ctl.onSelect = id => {
    setPanel(id);
    if (window.matchMedia('(max-width: 1099px)').matches) panel.scrollIntoView({ block: 'nearest', behavior: reduced() ? 'auto' : 'smooth' });
  };
  setPanel(null);

  function paint() {
    chips.forEach((c, i) => { c.classList.toggle('on', st.step === i + 1); c.setAttribute('aria-current', st.step === i + 1 ? 'step' : 'false'); });
    cap.innerHTML = '';
    if (!st.step) cap.append(h('p', { class: 'cap-idle' }, L.idle));
    else cap.append(h('span', { class: 'cap-n' }, String(st.step)), h('div', {}, h('strong', {}, L.stepOf(st.step, steps.length)), h('p', {}, steps[st.step - 1].text)));
    btnPlay.textContent = st.playing ? L.pause : (st.step === steps.length ? L.replay : L.play);
    btnPlay.setAttribute('aria-pressed', st.playing ? 'true' : 'false');
    btnPrev.disabled = st.step <= 1; btnNext.disabled = st.step >= steps.length;
  }
  async function show(n, animate = true) {
    st.token.cancelled = true; const token = st.token = { cancelled: false };
    st.step = n; paint();
    ctl.setActive(n ? steps[n - 1] : null);
    if (!n) { ctl.dot.classList.remove('show'); return true; }
    const segs = steps[n - 1].segs.map(k => ctl.flows[k]);
    ctl.dot.classList.add('show');
    if (!animate || reduced()) { ctl.placeDot(segs[segs.length - 1], 1); return true; }
    for (const p of segs) { if (!(await ctl.travel(p, token))) return false; }
    return true;
  }
  const sleep = ms => { const tk = st.token; return new Promise(r => setTimeout(() => r(!tk.cancelled && st.playing), ms)); };
  async function play() {
    if (st.playing) { st.playing = false; paint(); return; }
    st.playing = true; let n = (st.step === 0 || st.step >= steps.length) ? 1 : st.step + 1; paint();
    while (st.playing && n <= steps.length) {
      const done = await show(n, true); if (!st.playing || !done) break;
      if (n === steps.length) break;
      if (!(await sleep(reduced() ? 2400 : 1000))) break; n++;
    }
    st.playing = false; paint();
  }
  btnPlay.addEventListener('click', play);
  btnPrev.addEventListener('click', () => { st.playing = false; show(Math.max(1, st.step - 1), true); });
  btnNext.addEventListener('click', () => { st.playing = false; show(Math.min(steps.length, st.step + 1), true); });
  btnReset.addEventListener('click', () => { st.playing = false; show(0); });
  chips.forEach((c, i) => c.addEventListener('click', () => { st.playing = false; show(i + 1, true); }));
  btnCross.addEventListener('click', () => {
    const on = btnCross.getAttribute('aria-pressed') !== 'true';
    btnCross.setAttribute('aria-pressed', String(on)); svg.classList.toggle('xb', on); key.hidden = !on;
  });
  paint();

  const lg = D.legend;
  sec.append(h('div', { class: 'wrap' }, head(D, 'architecture'),
    h('div', { class: 'arch-grid' },
      h('div', { class: 'arch-main' },
        h('div', { class: 'arch-controls' }, btnPlay, btnPrev, btnNext, btnReset, h('div', { class: 'chips', role: 'group', 'aria-label': 'Steps' }, chips), btnCross),
        cap,
        h('div', { class: 'arch-scroll', tabindex: '0', role: 'region', 'aria-label': 'Architecture diagram (scrollable)' }, svg),
        h('p', { class: 'swipe-hint' }, L.swipe), key),
      panel),
    h('div', { class: 'card legend' }, h('h3', {}, lg.title),
      h('div', { class: 'legend-grid' }, lg.items.map(([a, b]) => h('div', {}, h('strong', {}, a), h('p', {}, b)))),
      h('p', { class: 'ambig' }, lg.ambiguity))));
  window.__arch = ctl; // handy for debugging in the console
}

/* ---------- 6. autoscaling simulator ---------- */
function renderScale(sec) {
  const D = DATA.scale, A = D.assumption, base = D.calls;
  const nodesFor = c => Math.min(D.maxNodes, Math.max(D.minNodes, Math.ceil(c / A.callsPerNode) + A.spare));
  const LIMIT = D.maxNodes * A.callsPerNode;
  const st = { hour: D.startHour, spike: 0, spikeHour: null, timer: null };
  const callsAt = i => base[i] + (i === st.spikeHour ? st.spike * D.spikeAdd : 0);

  // cost maths, computed from the data (no spike)
  const nodesBase = base.map(nodesFor);
  const totalNH = nodesBase.reduce((a, b) => a + b, 0);
  const peakNodes = Math.max(...nodesBase), peakNH = peakNodes * 24;
  const reservedNH = D.minNodes * 24, onDemandNH = totalNH - reservedNH;
  const savePct = Math.round((1 - totalNH / peakNH) * 100);

  const chartBox = h('div', { class: 'scale-chart' });
  const slider = h('input', { type: 'range', min: 0, max: 23, step: 1, value: st.hour, id: 'hourSlider', 'aria-describedby': 'hourOut' });
  const hourOut = h('output', { id: 'hourOut', for: 'hourSlider', class: 'hour-out' });
  const vCalls = h('strong', {}), vNodes = h('strong', {}), vPer = h('strong', {});
  const perNote = h('span', { class: 'hint' });
  const srvRow = h('div', { class: 'srv-row', role: 'img', 'aria-label': 'Server nodes running' });
  const alertBox = h('div', { class: 'alert', role: 'status', 'aria-live': 'polite' });
  const btnSpike = h('button', { class: 'btn pink', type: 'button' }, `Simulate a spike (+${D.spikeAdd} calls)`);
  const btnClear = h('button', { class: 'btn ghost', type: 'button', hidden: true }, 'Clear spike');
  const btnDay = h('button', { class: 'btn ghost', type: 'button' }, '▶ Play the day');
  const tableSr = h('table', { class: 'sr-only' });

  const srv = Array.from({ length: D.maxNodes }, (_, i) => {
    const s = sv('svg', { viewBox: '0 0 40 40', 'aria-hidden': 'true' },
      sv('rect', { x: 5, y: 4, width: 30, height: 13, rx: 4 }), sv('rect', { x: 5, y: 21, width: 30, height: 13, rx: 4 }),
      sv('circle', { cx: 11, cy: 10.5, r: 1.8 }), sv('circle', { cx: 11, cy: 27.5, r: 1.8 }),
      sv('line', { x1: 17, x2: 29, y1: 10.5, y2: 10.5 }), sv('line', { x1: 17, x2: 29, y1: 27.5, y2: 27.5 }));
    return h('div', { class: 'srv' }, s, h('span', {}, `#${i + 1}`));
  });
  srv.forEach(s => srvRow.append(s));
  let prevNodes = 0;

  function drawChart() {
    const narrow = (chartBox.clientWidth || 900) < 620, W = narrow ? 480 : 960, H = narrow ? 330 : 380;
    const m = { l: narrow ? 42 : 56, r: 14, t: 22, b: narrow ? 36 : 42 }, iw = W - m.l - m.r, ih = H - m.t - m.b, bw = iw / 24;
    const vals = base.map((_, i) => callsAt(i)), nodes = vals.map(nodesFor);
    const axisMax = Math.max(500, Math.ceil((Math.max(...vals, ...nodes.map(n => n * A.callsPerNode)) + 40) / 100) * 100);
    const y = v => m.t + ih - Math.min(v, axisMax) / axisMax * ih, x = i => m.l + i * bw;
    const svg = sv('svg', { viewBox: `0 0 ${W} ${H}`, class: 'chart scale-svg', role: 'img',
      'aria-label': `Concurrent calls by hour with server capacity. Now ${st.hour}:00 — ${vals[st.hour]} calls, ${nodes[st.hour]} nodes.` });
    const step = axisMax > 700 ? 200 : 100;
    for (let v = 0; v <= axisMax; v += step) svg.append(sv('line', { x1: m.l, x2: W - m.r, y1: y(v), y2: y(v), class: 'grid' }), sv('text', { x: m.l - 8, y: y(v) + 4, class: 'axis', 'text-anchor': 'end' }, String(v)));
    svg.append(sv('rect', { x: x(st.hour), y: m.t, width: bw, height: ih, class: 'sel-band' }));
    base.forEach((b, i) => {
      const peak = D.peakHours.includes(i), bx = x(i) + bw * .15, bwid = bw * .7;
      svg.append(sv('rect', { x: bx, y: y(b), width: bwid, height: Math.max(0, y(0) - y(b)), rx: 4, class: 'bar ' + (peak ? 'peak' : 'norm') + (i === st.hour ? ' cur' : '') }));
      if (i === st.spikeHour && st.spike) svg.append(sv('rect', { x: bx, y: y(vals[i]), width: bwid, height: y(b) - y(vals[i]), rx: 4, class: 'bar spike' }));
      svg.append(sv('rect', { x: x(i), y: m.t, width: bw, height: ih + m.b - 8, class: 'hit', onclick: () => setHour(i) }));
      if (!narrow || i % 3 === 0 || i === 23) svg.append(sv('text', { x: x(i) + bw / 2, y: H - 14, class: 'axis' + (i === st.hour ? ' cur' : ''), 'text-anchor': 'middle' }, `${i}h`));
    });
    // capacity step line
    let d = `M${x(0)} ${y(nodes[0] * A.callsPerNode)}`;
    nodes.forEach((n, i) => { d += ` H${x(i + 1)}`; if (i < 23) d += ` V${y(nodes[i + 1] * A.callsPerNode)}`; });
    svg.append(sv('path', { d, class: 'cap-line' }));
    if (axisMax >= LIMIT) svg.append(sv('line', { x1: m.l, x2: W - m.r, y1: y(LIMIT), y2: y(LIMIT), class: 'limit-line' }),
      sv('text', { x: W - m.r - 4, y: y(LIMIT) - 6, class: 'limit-txt', 'text-anchor': 'end' }, `${LIMIT}-call limit`));
    const px = (x(D.peakHours[0]) + x(D.peakHours[D.peakHours.length - 1] + 1)) / 2;
    svg.append(sv('text', { x: px, y: y(Math.max(...D.peakHours.map(i => vals[i]))) - 8, class: 'peak-txt', 'text-anchor': 'middle' }, `peak ${D.peakHours[0]}–${D.peakHours[D.peakHours.length - 1]}h`));
    // legend
    const lx = m.l + 6;
    svg.append(sv('rect', { x: lx, y: 2, width: 12, height: 12, rx: 3, class: 'bar norm' }), sv('text', { x: lx + 18, y: 12, class: 'axis' }, 'calls'),
      sv('rect', { x: lx + 70, y: 2, width: 12, height: 12, rx: 3, class: 'bar peak' }), sv('text', { x: lx + 88, y: 12, class: 'axis' }, 'peak'),
      sv('line', { x1: lx + 136, x2: lx + 156, y1: 8, y2: 8, class: 'cap-line' }), sv('text', { x: lx + 162, y: 12, class: 'axis' }, 'server capacity (nodes × 100)'));
    chartBox.replaceChildren(svg);
    // text alternative
    tableSr.innerHTML = '<caption>Concurrent calls and server nodes by hour</caption><tr><th>Hour</th><th>Calls</th><th>Nodes</th></tr>' + vals.map((v, i) => `<tr><td>${i}h</td><td>${v}</td><td>${nodes[i]}</td></tr>`).join('');
  }

  function update() {
    const c = callsAt(st.hour), n = nodesFor(c);
    hourOut.textContent = `${String(st.hour).padStart(2, '0')}:00`;
    slider.setAttribute('aria-valuetext', `${st.hour}:00, ${c} calls, ${n} nodes`);
    vCalls.textContent = fmt(c); vNodes.textContent = `${n} / ${D.maxNodes}`;
    const per = c / n; vPer.textContent = per.toFixed(0);
    perNote.textContent = per > D.hpaTrigger ? `above the ${D.hpaTrigger} trigger` : `trigger at ${D.hpaTrigger}`;
    perNote.classList.toggle('warn', per > D.hpaTrigger);
    srv.forEach((s, i) => {
      const on = i < n; const was = i < prevNodes;
      s.classList.toggle('on', on); s.classList.toggle('spare', on && i === n - 1);
      s.classList.remove('pop'); if (on && !was) { void s.offsetWidth; s.classList.add('pop'); }
      s.lastChild.textContent = on && i === n - 1 ? `#${i + 1} spare` : `#${i + 1}`;
    });
    prevNodes = n;
    srvRow.setAttribute('aria-label', `${n} server nodes running of ${D.maxNodes}`);
    alertBox.className = 'alert'; alertBox.textContent = '';
    if (c >= LIMIT) { alertBox.classList.add('bad'); alertBox.textContent = `⚠ Limit reached: ${LIMIT} calls (${D.maxNodes} nodes × ${A.callsPerNode}). ${D.limitWarning[0].toUpperCase() + D.limitWarning.slice(1)}.`; }
    else if (n === D.maxNodes) { alertBox.classList.add('warn'); alertBox.textContent = `Maximum of ${D.maxNodes} nodes is running. ${LIMIT - c} calls of room left.`; }
    else if (c > base[st.hour]) { alertBox.classList.add('info'); alertBox.textContent = `Spike: +${c - base[st.hour]} calls. The autoscaler added nodes.`; }
    btnClear.hidden = !st.spike;
    btnSpike.disabled = st.spike >= D.spikeMaxPresses;
    btnSpike.textContent = st.spike ? `Add another +${D.spikeAdd} (now +${st.spike * D.spikeAdd})` : `Simulate a spike (+${D.spikeAdd} calls)`;
    drawChart();
  }
  function setHour(i) { st.hour = clamp(i, 0, 23); slider.value = st.hour; update(); }
  slider.addEventListener('input', () => { st.hour = +slider.value; update(); });
  btnSpike.addEventListener('click', () => { if (st.spikeHour !== st.hour) { st.spikeHour = st.hour; st.spike = 0; } st.spike = Math.min(D.spikeMaxPresses, st.spike + 1); update(); });
  btnClear.addEventListener('click', () => { st.spike = 0; st.spikeHour = null; update(); });
  btnDay.addEventListener('click', () => {
    if (st.timer) { clearInterval(st.timer); st.timer = null; btnDay.textContent = '▶ Play the day'; return; }
    btnDay.textContent = '⏸ Pause'; if (st.hour >= 23) setHour(0);
    st.timer = setInterval(() => { if (st.hour >= 23) { clearInterval(st.timer); st.timer = null; btnDay.textContent = '▶ Play the day'; return; } setHour(st.hour + 1); }, reduced() ? 1400 : 650);
  });
  let rz; window.addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(drawChart, 150); });

  // cost box: two stacked bars drawn as SVG
  const cw = 560, unit = (cw - 150) / peakNH;
  const costSvg = sv('svg', { viewBox: `0 0 ${cw} 132`, class: 'chart cost-svg', role: 'img',
    'aria-label': `${peakNH} node-hours if sized for peak, versus ${reservedNH} reserved plus ${onDemandNH} on-demand = ${totalNH}. ${savePct}% less.` },
    sv('text', { x: 0, y: 24, class: 'axis lb' }, D.cost.peakLabel),
    sv('rect', { x: 0, y: 32, width: peakNH * unit, height: 30, rx: 8, class: 'cb peakall' }),
    sv('text', { x: peakNH * unit + 10, y: 53, class: 'cb-val' }, `${peakNH}`),
    sv('text', { x: 0, y: 94, class: 'axis lb' }, 'TeleMed'),
    sv('rect', { x: 0, y: 102, width: reservedNH * unit, height: 28, rx: 8, class: 'cb res' }),
    sv('rect', { x: reservedNH * unit + 2, y: 102, width: onDemandNH * unit - 2, height: 28, rx: 8, class: 'cb dem' }),
    sv('text', { x: totalNH * unit + 12, y: 122, class: 'cb-val' }, `${totalNH}`),
    sv('text', { x: reservedNH * unit / 2, y: 121, class: 'cb-in', 'text-anchor': 'middle' }, `${reservedNH} reserved`),
    sv('text', { x: reservedNH * unit + onDemandNH * unit / 2, y: 121, class: 'cb-in dark', 'text-anchor': 'middle' }, `${onDemandNH}`));

  sec.append(h('div', { class: 'wrap' }, head(D, 'scaling'),
    h('div', { class: 'assume' }, h('span', { class: 'pill pink' }, D.assumptionLabel),
      h('p', {}, `${fmt(A.visitsPerDay)} visits a day × ${A.minutesPerVisit} minutes; ${A.callsPerNode} calls per SFU node plus ${A.spare} spare node.`)),
    h('div', { class: 'scale-grid' },
      h('div', { class: 'card' }, chartBox, tableSr),
      h('div', { class: 'card controls' },
        h('label', { for: 'hourSlider' }, 'Hour of day ', hourOut), slider,
        h('div', { class: 'stats3' },
          h('div', {}, h('span', {}, 'Calls now'), vCalls),
          h('div', {}, h('span', {}, 'Nodes running'), vNodes),
          h('div', {}, h('span', {}, 'Calls per node'), vPer, perNote)),
        srvRow, alertBox,
        h('div', { class: 'btn-row' }, btnSpike, btnClear, btnDay))),
    h('div', { class: 'two' },
      h('div', { class: 'card' }, h('h3', {}, D.howTitle),
        h('ol', { class: 'how' }, D.how.map(([a, b]) => h('li', {}, h('strong', {}, a + ': '), b)))),
      h('div', { class: 'card cost' }, h('h3', {}, D.cost.title), costSvg,
        h('ul', { class: 'math' },
          h('li', {}, `${D.cost.reserved} = `, h('strong', {}, `${reservedNH} node-hours/day`)),
          h('li', {}, `${D.cost.onDemand} = `, h('strong', {}, `${onDemandNH} node-hours/day`)),
          h('li', {}, `Total ${totalNH} vs ${peakNH} node-hours ${D.cost.peakLabel} (${peakNodes} nodes × 24 h)`)),
        h('p', { class: 'save' }, h('span', {}, `(${peakNH} − ${totalNH}) ÷ ${peakNH} = `), h('strong', {}, `${savePct}% ${D.cost.savesWord}`)),
        h('div', { class: 'spot' }, h('strong', {}, '✗ ' + D.cost.spotTitle), h('p', {}, D.cost.spotText))))));
  update();
}

/* ---------- 8b. "Kill a node" simulator ---------- */
function killSim() {
  const K = DATA.eng.kill, W = 720, nx = i => 14 + i * 178, DEAD = 1, SPARE = 3;
  const svg = sv('svg', { viewBox: `0 0 ${W} 290`, class: 'chart kill-svg', role: 'img', 'aria-label': 'Four SFU nodes: three working and one spare' });
  const boxes = [], dotsBy = [[], [], []];
  for (let i = 0; i < 4; i++) {
    const b = sv('rect', { x: nx(i), y: 40, width: 164, height: 220, rx: 18, class: 'k-box' + (i === SPARE ? ' spare' : '') });
    boxes.push(b);
    svg.append(b, sv('text', { x: nx(i) + 82, y: 72, class: 'k-name', 'text-anchor': 'middle' }, K.nodeNames[i]));
  }
  const status = [0, 1, 2, 3].map(i => sv('text', { x: nx(i) + 82, y: 246, class: 'k-sub', 'text-anchor': 'middle' }, i === SPARE ? K.none : K.calls));
  status.forEach(t => svg.append(t));
  for (let i = 0; i < 3; i++) for (let r = 0; r < 5; r++) for (let c = 0; c < 4; c++) {
    const d = sv('circle', { cx: nx(i) + 33 + c * 33, cy: 100 + r * 28, r: 9, class: 'k-dot' });
    svg.append(d); dotsBy[i].push(d);
  }
  const x = sv('text', { x: nx(DEAD) + 82, y: 160, class: 'k-x', 'text-anchor': 'middle' }, '✗'); svg.append(x);
  const msg = h('p', { class: 'kill-msg', role: 'status', 'aria-live': 'polite' }, K.idle);
  const btn = h('button', { class: 'btn pink', type: 'button' }, K.btn);
  const rst = h('button', { class: 'btn ghost', type: 'button' }, K.reset);
  let t = null;
  const reset = () => {
    clearTimeout(t); t = null;
    boxes.forEach(b => b.classList.remove('dead', 'alive'));
    dotsBy.flat().forEach(d => { d.classList.remove('frozen', 'moved'); d.style.transform = ''; });
    x.classList.remove('show'); status[DEAD].textContent = K.calls; status[SPARE].textContent = K.none;
    msg.textContent = K.idle; btn.disabled = false;
  };
  btn.addEventListener('click', () => {
    btn.disabled = true; boxes[DEAD].classList.add('dead'); x.classList.add('show');
    dotsBy[DEAD].forEach(d => d.classList.add('frozen')); status[DEAD].textContent = 'down'; msg.textContent = K.frozen;
    t = setTimeout(() => {
      dotsBy[DEAD].forEach(d => { d.classList.remove('frozen'); d.classList.add('moved'); d.style.transform = `translate(${nx(SPARE) - nx(DEAD)}px, 0)`; });
      boxes[SPARE].classList.add('alive'); status[SPARE].textContent = K.calls; msg.textContent = K.healed;
    }, K.freezeMs);
  });
  rst.addEventListener('click', reset);
  return h('div', { class: 'kill' }, svg, msg, h('div', { class: 'btn-row' }, btn, rst));
}

/* ---------- shared: tables, code blocks ---------- */
function table(headRow, rows, cls = '', cell) {
  return h('div', { class: 'tbl-wrap' }, h('table', { class: 'tbl ' + cls },
    h('thead', {}, h('tr', {}, headRow.map(c => h('th', { scope: 'col' }, c || h('span', { class: 'sr-only' }, 'Feature'))))),
    h('tbody', {}, rows.map(r => h('tr', {}, r.map((c, i) => i === 0 ? h('th', { scope: 'row' }, c) : h('td', {}, cell ? cell(c, i) : c)))))));
}
async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch (e) {
    const ta = h('textarea', { 'aria-hidden': 'true', style: 'position:fixed;opacity:0' }); ta.value = text; document.body.append(ta); ta.select();
    let ok = false; try { ok = document.execCommand('copy'); } catch (e2) { /* ignore */ } ta.remove(); return ok;
  }
}
function copyBtn(getText) {
  const b = h('button', { class: 'btn small ghost copy', type: 'button' }, DATA.iac.copy);
  b.addEventListener('click', async () => {
    const ok = await copyText(getText());
    b.textContent = ok ? DATA.iac.copied : 'Press Ctrl+C'; b.classList.toggle('done', ok);
    setTimeout(() => { b.textContent = DATA.iac.copy; b.classList.remove('done'); }, 1800);
  });
  return b;
}
function codeBlock(label, code, lang) {
  const c = h('code', { class: 'language-' + lang }); c.innerHTML = highlight(code, lang);
  return h('div', { class: 'codebox' },
    h('div', { class: 'codebar' }, h('span', { class: 'fname' }, label), copyBtn(() => code)),
    h('pre', { tabindex: '0', class: 'language-' + lang }, c));
}

/* ---------- 7. network & IAM ---------- */
function renderNet(sec) {
  const D = DATA.net;
  const sel = h('select', { id: 'actSel' }, D.actions.map(a => h('option', { value: a.id }, a.label)));
  const out = h('div', { class: 'verdict', role: 'status', 'aria-live': 'polite' });
  const ask = () => {
    const a = D.actions.find(x => x.id === sel.value);
    out.className = 'verdict ' + (a.ok ? 'yes' : 'no');
    out.replaceChildren(h('strong', {}, a.ok ? D.allowed : D.denied), h('p', {}, a.why));
  };
  sel.addEventListener('change', ask); sel.selectedIndex = 1; ask();

  sec.append(h('div', { class: 'wrap' }, head(D, 'network'),
    h('div', { class: 'card' }, table(D.subnets.head, D.subnets.rows, 'subnets')),
    h('div', { class: 'two' },
      h('div', { class: 'card' }, h('h3', {}, D.entryTitle),
        h('ul', { class: 'entries' }, D.entries.map(([a, b]) => h('li', {}, h('strong', {}, a), h('code', {}, b)))),
        h('p', { class: 'closed' }, '🔒 ' + D.entryNote)),
      h('div', { class: 'card' }, h('h3', {}, D.askTitle), h('p', {}, D.askLead),
        h('label', { for: 'actSel', class: 'lbl' }, D.askLabel), sel, out, h('p', { class: 'hint' }, D.defaultDeny))),
    h('h3', { class: 'sub-h' }, D.iamTitle), h('p', {}, D.iamLead),
    h('div', { class: 'two code2' }, codeBlock(D.jsonLabel, D.policyJson, 'json'), codeBlock(D.vaultLabel, D.policyVault, 'hcl'))));
}

/* ---------- 8. engineering choices ---------- */
function renderEng(sec) {
  const D = DATA.eng, pts = a => h('ul', { class: 'ticks' }, a.map(x => h('li', {}, x)));
  sec.append(h('div', { class: 'wrap' }, head(D, 'engineering'),
    h('div', { class: 'two' },
      h('div', { class: 'card choice ok' }, h('span', { class: 'tag ok' }, D.chosen.tag), h('h3', {}, D.chosen.title), pts(D.chosen.points)),
      h('div', { class: 'card choice no' }, h('span', { class: 'tag no' }, D.rejected.tag), h('h3', {}, D.rejected.title), pts(D.rejected.points), h('p', { class: 'note' }, D.rejected.note))),
    h('h3', { class: 'sub-h' }, D.tableTitle),
    h('div', { class: 'card' }, table(D.table.head, D.table.rows, 'compute', c => c === '✓' ? h('span', { class: 'yes', role: 'img', 'aria-label': 'Yes' }, '✓') : c.startsWith('✗') ? [h('span', { class: 'no', role: 'img', 'aria-label': 'No' }, '✗'), h('span', { class: 'note-s' }, c.slice(1))] : c)),
    h('div', { class: 'two' },
      h('div', { class: 'card' }, h('h3', {}, D.failTitle), h('p', {}, D.failText), killSim()),
      h('div', { class: 'card limit' }, h('h3', {}, D.limitTitle), h('div', { class: 'big-num pink' }, D.limitValue), h('p', {}, D.limitText)))));
}

/* ---------- 9. business model ---------- */
function renderBiz(sec) {
  const D = DATA.biz;
  sec.append(h('div', { class: 'wrap' }, head(D, 'business'),
    h('div', { class: 'plans' }, D.plans.map(p => h('div', { class: 'card plan' + (p.featured ? ' featured' : '') },
      p.badge ? h('span', { class: 'badge-top' }, p.badge) : null,
      h('h3', {}, p.name),
      h('div', { class: 'price' }, h('strong', {}, String(p.price)), h('span', {}, ' ' + D.unit)),
      h('ul', { class: 'ticks' }, p.features.map(f => h('li', {}, f)))))),
    h('div', { class: 'card check' }, h('h3', {}, D.checkTitle),
      h('div', { class: 'check-grid' }, D.check.map(([a, b, c]) => h('div', {}, h('strong', {}, a), h('span', { class: 'big' }, b), h('em', {}, c))))),
    h('p', { class: 'source' }, D.note)));
}

/* ---------- 10. market & competition ---------- */
function renderMarket(sec) {
  const D = DATA.market, s = D.som, som = s.doctors * s.avgAzn * s.months;
  const vals = [D.circles[0].value, D.circles[1].value, `≈ ${fmt(som)} AZN`];
  const svg = sv('svg', { viewBox: '0 0 420 420', class: 'chart circles', role: 'img',
    'aria-label': `Market size: TAM ${vals[0]}, SAM ${vals[1]}, SOM ${vals[2]}. Not to scale.` },
    sv('circle', { cx: 210, cy: 210, r: 200, class: 'c-tam' }), sv('circle', { cx: 210, cy: 280, r: 130, class: 'c-sam' }), sv('circle', { cx: 210, cy: 340, r: 70, class: 'c-som' }),
    sv('text', { x: 210, y: 62, class: 'c-key', 'text-anchor': 'middle' }, 'TAM'), sv('text', { x: 210, y: 92, class: 'c-val', 'text-anchor': 'middle' }, vals[0]),
    sv('text', { x: 210, y: 192, class: 'c-key', 'text-anchor': 'middle' }, 'SAM'), sv('text', { x: 210, y: 220, class: 'c-val', 'text-anchor': 'middle' }, vals[1]),
    sv('text', { x: 210, y: 325, class: 'c-key w', 'text-anchor': 'middle' }, 'SOM'), sv('text', { x: 210, y: 348, class: 'c-val sm w', 'text-anchor': 'middle' }, `≈ ${fmt(som)}`), sv('text', { x: 210, y: 366, class: 'c-val sm w', 'text-anchor': 'middle' }, 'AZN'));
  const cell = c => c === 'y' ? h('span', { class: 'yes', role: 'img', 'aria-label': 'Yes' }, '✓') : c === 'n' ? h('span', { class: 'no', role: 'img', 'aria-label': 'No' }, '✗') : c === '?' ? h('span', { class: 'unk', role: 'img', 'aria-label': 'Not stated publicly' }, '?') : c;
  sec.append(h('div', { class: 'wrap' }, head(D, 'market'),
    h('div', { class: 'market-grid' },
      h('div', { class: 'card' }, svg, h('p', { class: 'hint' }, D.notToScale)),
      h('div', { class: 'tam-list' }, D.circles.map((c, i) => h('div', { class: 'card tam' },
        h('span', { class: 'pill ' + (i === 2 ? 'pink' : 'teal') }, c.key),
        h('strong', {}, vals[i]),
        h('p', {}, i === 2 ? `${c.label}: ${s.doctors} doctors × ${s.avgAzn} AZN average × ${s.months} = ${fmt(som)} AZN` : c.label),
        h('em', {}, c.note))))),
    h('h3', { class: 'sub-h' }, D.whyTitle),
    h('div', { class: 'grid4' }, D.why.map(w => h('div', { class: 'card why' }, h('strong', {}, w.value), h('p', {}, w.text), h('em', {}, w.src)))),
    h('h3', { class: 'sub-h' }, D.compTitle),
    h('div', { class: 'card' }, table(D.comp.head, D.comp.rows, 'comp', cell), h('p', { class: 'hint' }, D.compLegend))));
}

/* ---------- 11. the trade-off ---------- */
function renderTrade(sec) {
  const D = DATA.trade, pts = (a, c) => h('ul', { class: 'ticks ' + c }, a.map(x => h('li', {}, x)));
  sec.append(h('div', { class: 'wrap' }, head(D, 'tradeoff'),
    h('div', { class: 'two' },
      h('div', { class: 'card choice ok' }, h('h3', {}, D.gain.title), pts(D.gain.points, 'plus')),
      h('div', { class: 'card choice no' }, h('h3', {}, D.give.title), pts(D.give.points, 'minus'))),
    h('div', { class: 'card rejected-alt' }, h('span', { class: 'tag no' }, D.rejectedTitle), h('p', {}, D.rejectedText))));
}

/* ---------- 12. Infrastructure as Code ---------- */
function renderIac(sec) {
  const D = DATA.iac, code = D.code.replace(/^\n/, ''), lines = code.split('\n');
  // find where each block starts
  let from = 0; const starts = D.blocks.map(b => { const i = lines.findIndex((l, k) => k >= from && l.includes(b.start)); if (i >= 0) from = i; return i; });
  const lineBlock = lines.map((_, i) => { let k = -1; starts.forEach((s, bi) => { if (s >= 0 && s <= i) k = bi; }); return k; });
  const hl = highlight(code, 'hcl').split('\n');
  const c = h('code', { class: 'language-hcl' });
  c.innerHTML = hl.map((l, i) => `<span class="cl" data-b="${lineBlock[i]}">${l}</span>`).join('\n');
  const pre = h('pre', { tabindex: '0', class: 'language-hcl tf' }, c);
  const miniSvg = sv('svg', { 'aria-hidden': 'true' });
  const mini = buildArch(miniSvg, { mini: true });
  const items = D.blocks.map((b, i) => h('button', { class: 'blk', type: 'button', 'data-b': i, 'aria-pressed': 'false' }, h('strong', {}, b.title), h('span', {}, b.text)));
  let pinned = -1;
  const act = i => {
    $$('.cl', pre).forEach(l => l.classList.toggle('hl', +l.dataset.b === i));
    items.forEach((it, k) => it.classList.toggle('on', k === i));
    const ids = i >= 0 ? D.blocks[i].nodes : []; mini.highlight(ids);
    if (window.__arch) window.__arch.highlight(ids);
    if (i >= 0) { const first = $('.cl.hl', pre); if (first && !pre.matches(':hover')) { /* keep scroll still on hover */ } }
  };
  items.forEach((it, i) => {
    it.addEventListener('mouseenter', () => act(i)); it.addEventListener('focus', () => act(i));
    it.addEventListener('mouseleave', () => act(pinned)); it.addEventListener('blur', () => act(pinned));
    it.addEventListener('click', () => { pinned = pinned === i ? -1 : i; items.forEach((x, k) => x.setAttribute('aria-pressed', String(k === pinned))); act(pinned); });
  });
  pre.addEventListener('mouseover', e => { const l = e.target.closest('.cl'); if (l && +l.dataset.b >= 0) act(+l.dataset.b); });
  pre.addEventListener('mouseleave', () => act(pinned));

  sec.append(h('div', { class: 'wrap' }, head(D, 'iac'),
    h('p', { class: 'iac-note' }, '⚠ ' + D.note),
    h('div', { class: 'iac-grid' },
      h('div', { class: 'codebox big' }, h('div', { class: 'codebar' }, h('span', { class: 'fname' }, D.file), copyBtn(() => code)), pre),
      h('div', { class: 'iac-side' },
        h('div', { class: 'card minimap' }, h('p', { class: 'hint' }, D.mapTitle), miniSvg),
        h('div', { class: 'blks' }, items)))));
}

/* ---------- 13. sources & assumptions ---------- */
function renderSources(sec) {
  const D = DATA.sources;
  sec.append(h('div', { class: 'wrap' }, head(D, 'sources'),
    h('div', { class: 'sources-grid' },
      h('div', { class: 'card' }, h('h3', {}, D.listTitle),
        h('ul', { class: 'src' }, D.list.map(s => h('li', {}, h('a', { href: s.url, target: '_blank', rel: 'noopener noreferrer' }, s.name), h('span', {}, ' — ' + s.note)))),
        h('p', { class: 'hint' }, D.listNote)),
      h('div', { class: 'card assume-box' }, h('h3', {}, D.assumptionsTitle),
        h('ul', { class: 'ticks' }, D.assumptions.map(a => h('li', {}, a)))))));
}

/* ---------- 14. footer ---------- */
function repoUrl() {
  const m = location.hostname.match(/^([a-z0-9-]+)\.github\.io$/i);
  return m ? `https://github.com/${m[1]}/telemed` : DATA.site.repoUrl;
}
function renderFooter(sec) {
  sec.append(h('div', { class: 'wrap foot' }, logo(), h('p', {}, DATA.footer.text),
    h('a', { class: 'btn ghost', href: repoUrl(), target: '_blank', rel: 'noopener noreferrer' }, DATA.footer.repoLabel + ' ↗')));
}

/* ---------- page shell: nav, scroll-spy, present mode ---------- */
const SECTIONS = [
  ['hero', renderHero], ['problem', renderProblem], ['app', renderApp], ['visit', renderVisit],
  ['architecture', renderArch], ['scaling', renderScale], ['network', renderNet], ['engineering', renderEng],
  ['business', renderBiz], ['market', renderMarket], ['tradeoff', renderTrade], ['iac', renderIac],
  ['sources', renderSources], ['footer', renderFooter]
];

function initPresent(slides, headerEl) {
  const btn = $('#presentBtn');
  let on = false, idx = 0;
  const count = h('span', { class: 'hud-count', 'aria-live': 'polite' });
  const prev = h('button', { class: 'hud-btn', type: 'button', 'aria-label': 'Previous slide' }, '‹');
  const next = h('button', { class: 'hud-btn', type: 'button', 'aria-label': 'Next slide' }, '›');
  const hud = h('div', { class: 'hud', hidden: true, role: 'group', 'aria-label': 'Slide controls' }, prev, count, next, h('span', { class: 'hud-tip' }, '← → keys · Esc to exit'));
  document.body.append(hud);

  const setHdr = () => document.documentElement.style.setProperty('--hdr', headerEl.offsetHeight + 'px');
  setHdr(); window.addEventListener('resize', setHdr);

  const nearest = () => { let best = 0, bd = Infinity; slides.forEach((s, i) => { const d = Math.abs(s.getBoundingClientRect().top - headerEl.offsetHeight); if (d < bd) { bd = d; best = i; } }); return best; };
  const show = i => {
    idx = clamp(i, 0, slides.length - 1);
    slides.forEach((s, k) => s.classList.toggle('current', k === idx));
    slides[idx].scrollTop = 0; window.scrollTo(0, 0);
    count.textContent = `${idx + 1} / ${slides.length}`;
    prev.disabled = idx === 0; next.disabled = idx === slides.length - 1;
    if (window.__arch) { /* diagram keeps its state between slides */ }
    window.dispatchEvent(new Event('resize'));
  };
  const enter = () => {
    idx = nearest(); on = true; document.body.classList.add('present');
    btn.textContent = DATA.site.presentOff; btn.setAttribute('aria-pressed', 'true'); hud.hidden = false; setHdr(); show(idx);
  };
  const exit = () => {
    on = false; document.body.classList.remove('present'); slides.forEach(s => s.classList.remove('current'));
    btn.textContent = DATA.site.presentOn; btn.setAttribute('aria-pressed', 'false'); hud.hidden = true;
    slides[idx].scrollIntoView({ block: 'start' });
  };
  btn.addEventListener('click', () => on ? exit() : enter());
  prev.addEventListener('click', () => show(idx - 1)); next.addEventListener('click', () => show(idx + 1));

  const scrollStep = dir => {
    const s = slides[idx], room = dir > 0 ? s.scrollHeight - s.clientHeight - s.scrollTop : s.scrollTop;
    if (room > 6) { s.scrollBy({ top: dir * s.clientHeight * .8, behavior: reduced() ? 'auto' : 'smooth' }); return true; }
    return false;
  };
  document.addEventListener('keydown', e => {
    if (!on || e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target, tag = t && t.tagName;
    if (e.key === 'Escape') { if (tag === 'INPUT' || tag === 'SELECT') { t.blur(); return; } exit(); return; }
    if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
    switch (e.key) {
      case 'ArrowRight': case 'PageDown': e.preventDefault(); show(idx + 1); break;
      case 'ArrowLeft': case 'PageUp': e.preventDefault(); show(idx - 1); break;
      case 'ArrowDown': e.preventDefault(); if (!scrollStep(1)) show(idx + 1); break;
      case 'ArrowUp': e.preventDefault(); if (!scrollStep(-1)) show(idx - 1); break;
      case 'Home': e.preventDefault(); show(0); break;
      case 'End': e.preventDefault(); show(slides.length - 1); break;
      default: break;
    }
  });
  // after using a slider or a dropdown, give the arrow keys back to the slides
  document.addEventListener('change', e => { if (on && e.target.matches && e.target.matches('input[type=range], select')) e.target.blur(); });
  let x0 = null;
  document.addEventListener('touchstart', e => { x0 = on ? e.touches[0].clientX : null; }, { passive: true });
  document.addEventListener('touchend', e => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(dx) > 70 && !e.target.closest('.arch-scroll, .tbl-wrap, pre, input')) show(idx + (dx < 0 ? 1 : -1)); }, { passive: true });
}

async function init() {
  const root = $('#site-root');
  const navLinks = h('div', { class: 'nav-links', id: 'navLinks' }, DATA.site.nav.map(([id, label]) => h('a', { href: '#' + id }, label)));
  const present = h('button', { class: 'btn small', type: 'button', id: 'presentBtn', 'aria-pressed': 'false' }, DATA.site.presentOn);
  const header = h('header', { class: 'top', id: 'top' },
    h('div', { class: 'demo-banner', role: 'note' }, DATA.site.banner),
    h('nav', { class: 'nav', 'aria-label': 'Sections' }, h('a', { class: 'brand', href: '#hero', 'aria-label': 'TeleMed — top of page' }, logo()), navLinks, present));
  const main = h('main', { id: 'main' });
  root.replaceChildren(header, main);

  const slides = [];
  const tick = () => new Promise(r => setTimeout(r, 0));
  for (const [id, fn] of SECTIONS) {
    const isFooter = id === 'footer';
    const sec = h(isFooter ? 'footer' : 'section', { id, class: 'sec slide' + (id === 'hero' ? ' hero' : ''), 'data-slide': '', 'aria-labelledby': (id === 'hero' || isFooter) ? null : id + '-h', 'aria-label': id === 'hero' ? 'TeleMed introduction' : null });
    (isFooter ? root : main).append(sec); slides.push(sec);
    fn(sec);
    await tick(); // let the browser paint between sections
  }

  // scroll-spy: highlight the current section in the nav
  const links = $$('a', navLinks);
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) links.forEach(a => { const on = a.getAttribute('href') === '#' + e.target.id; a.classList.toggle('on', on); on ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); });
    }), { rootMargin: '-35% 0px -60% 0px' });
    slides.forEach(s => io.observe(s));
  }
  initPresent(slides, header);
  if (location.hash && document.getElementById(location.hash.slice(1))) document.getElementById(location.hash.slice(1)).scrollIntoView();
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
