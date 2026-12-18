export interface DrillQuestion4dk {
  id: string;
  topic: "mac" | "arq" | "ipv4" | "tcp-nat";
  topicLabel: string;
  source: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export const DRILL_QUESTIONS_4DK: DrillQuestion4dk[] = [
  {
    id: "dk-q1",
    topic: "mac",
    topicLabel: "MAC & CSMA-CD",
    source: "FinalReview · ALOHA",
    prompt: "What are the maximum throughput S and corresponding offered load G for Pure ALOHA vs Slotted ALOHA?",
    options: [
      "Pure: 36.8% at G = 1; Slotted: 18.4% at G = 0.5",
      "Pure: 18.4% at G = 0.5; Slotted: 36.8% at G = 1",
      "Pure: 18.4% at G = 1; Slotted: 36.8% at G = 0.5",
      "Pure: 50% at G = 0.5; Slotted: 100% at G = 1",
    ],
    correctIndex: 1,
    explanation:
      "Pure ALOHA has a 2T_f vulnerable period so S = G·e^(-2G), peaking at 1/(2e) ≈ 18.4% when G = 0.5. Slotted ALOHA cuts the vulnerable period in half to T_f so S = G·e^(-G), peaking at 1/e ≈ 36.8% when G = 1.",
  },
  {
    id: "dk-q2",
    topic: "mac",
    topicLabel: "MAC & CSMA-CD",
    source: "2020 / 2024 / 2025 Finals",
    prompt:
      "In a Reservation ALOHA superframe with M mini-slots (using Slotted ALOHA) and D data slots, what is the expected number of used data slots per cycle?",
    options: [
      "M · D",
      "min(M / (2e), D)",
      "min(M / e, D)",
      "max(M / e, D)",
    ],
    correctIndex: 2,
    explanation:
      "Each Slotted ALOHA mini-slot succeeds with max probability 1/e, so M mini-slots yield at most M/e successful reservations. You can never fill more than D data slots, so used slots = min(M/e, D). Optimal D equals M/e.",
  },
  {
    id: "dk-q3",
    topic: "mac",
    topicLabel: "MAC & CSMA-CD",
    source: "FinalReview · CSMA-CD",
    prompt:
      "A 100 Mbps CSMA-CD Ethernet cable is 250 m long with signal speed v = 2×10^8 m/s. What is the minimum frame size L_min required so collisions are always detected before transmission ends?",
    options: ["125 bits", "250 bits", "500 bits", "1000 bits"],
    correctIndex: 1,
    explanation:
      "One-way t_prop = d/v = 250 / (2×10^8) = 1.25 µs. Worst-case collision detection takes 2·t_prop = 2.5 µs. L_min = 2·t_prop·R = 2.5×10^-6 × 10^8 = 250 bits.",
  },
  {
    id: "dk-q4",
    topic: "mac",
    topicLabel: "MAC & CSMA-CD",
    source: "FinalReview · CSMA-CD",
    prompt: "Why does CSMA-CD NOT work in 802.11 wireless LANs?",
    options: [
      "Wireless frames have no CRC error check",
      "Transmitter signal overwhelms its own receiver, and hidden terminals cannot hear each other anyway",
      "Wireless propagation speed is slower than copper cables",
      "802.11 uses token rings instead of contention",
    ],
    correctIndex: 1,
    explanation:
      "A wireless transceiver cannot simultaneously transmit and listen because its own transmit power saturates its receiver. Plus, hidden terminals out of range of each other collide at the receiver without detecting each other.",
  },
  {
    id: "dk-q5",
    topic: "mac",
    topicLabel: "MAC & CSMA-CD",
    source: "FinalReview · WLAN",
    prompt: "In IEEE 802.11, why is SIFS shorter than DIFS?",
    options: [
      "To give ongoing handshake frames (ACK, CTS) higher priority than new data frames",
      "To increase the vulnerable period of RTS frames",
      "To make ad-hoc mode faster than infrastructure mode",
      "To allow hubs to share collision domains",
    ],
    correctIndex: 0,
    explanation:
      "A node waiting SIFS accesses the channel before any station waiting DIFS. This lets ACKs and CTS replies finish immediately without contending against new data transmissions.",
  },
  {
    id: "dk-q6",
    topic: "mac",
    topicLabel: "MAC & CSMA-CD",
    source: "FinalReview · WLAN",
    prompt: "How does Virtual Carrier Sensing (NAV) work in 802.11?",
    options: [
      "Nodes physically sense radio energy every microsecond",
      "RTS, CTS, and DATA headers include a duration field; overhearing nodes count down their NAV timer and stay silent",
      "The access point polls every device in round-robin order",
      "Nodes transmit a jamming signal when they detect a collision",
    ],
    correctIndex: 1,
    explanation:
      "Control frames (RTS/CTS) carry the remaining transmission duration. Any station that hears RTS or CTS sets its Network Allocation Vector (NAV) and defers until the timer hits zero.",
  },
  {
    id: "dk-q7",
    topic: "arq",
    topicLabel: "ARQ & Error Control",
    source: "2025 Q1 · 2020 Q3",
    prompt:
      "On a noisy link with bit error rate p, a data frame has n_p bits and an ACK frame has n_a bits. What is the probability that a Stop-and-Wait sender experiences a timeout?",
    options: [
      "(1 − p)^(n_p + n_a)",
      "1 − (1 − p)^(n_p) · (1 − p)^(n_a)",
      "p^(n_p) + p^(n_a)",
      "1 − p^(n_p + n_a)",
    ],
    correctIndex: 1,
    explanation:
      "Both the data frame AND the ACK must arrive completely error-free to avoid a timeout. That succeeds with probability (1 − p)^n_p · (1 − p)^n_a, so timeout probability is 1 minus that product.",
  },
  {
    id: "dk-q8",
    topic: "arq",
    topicLabel: "ARQ & Error Control",
    source: "FinalReview · GBN & SR",
    prompt:
      "With m = 4 bits for sequence numbers (16 total values), what are the maximum legal send window sizes for Go-Back-N and Selective Repeat?",
    options: [
      "GBN: 16, SR: 8",
      "GBN: 15, SR: 8",
      "GBN: 15, SR: 15",
      "GBN: 8, SR: 7",
    ],
    correctIndex: 1,
    explanation:
      "Go-Back-N requires W_s ≤ 2^m − 1 = 15. Selective Repeat requires W_s + W_r ≤ 2^m, so with equal windows W_s = W_r ≤ 2^(m−1) = 8.",
  },
  {
    id: "dk-q9",
    topic: "arq",
    topicLabel: "ARQ & Error Control",
    source: "FinalReview · Error Control",
    prompt:
      "Even if Layer 2 ARQ fixes every single bit error on every physical link, why is Layer 4 (TCP) error control still necessary?",
    options: [
      "Layer 2 cannot detect bit flips",
      "Routers can still drop packets due to buffer overflow, reorder packets across paths, or corrupt memory",
      "Layer 2 only works on wireless networks",
      "TCP does not use sequence numbers",
    ],
    correctIndex: 1,
    explanation:
      "Layer 2 only operates hop-by-hop on one link. End-to-end delivery still faces router queue drops, routing changes causing out-of-order arrival, and host/router crashes.",
  },
  {
    id: "dk-q10",
    topic: "arq",
    topicLabel: "ARQ & Error Control",
    source: "FinalReview · GBN",
    prompt:
      "In Go-Back-N ARQ with W_s = 5, frames 0, 1, 2, 3, 4 are sent, and frame 1 is lost in transit while frames 2, 3, 4 arrive intact. What does the receiver do with frames 2, 3, and 4?",
    options: [
      "Buffers them and sends individual ACKs for 2, 3, and 4",
      "Discards them because it only accepts R_next = 1",
      "Delivers them immediately to the upper layer",
      "Sends a NACK and halves the sequence number space",
    ],
    correctIndex: 1,
    explanation:
      "Go-Back-N has receive window W_r = 1. It strictly expects R_next = 1 and discards out-of-order frames 2, 3, and 4 without buffering. Selective Repeat is the one that buffers them.",
  },
  {
    id: "dk-q11",
    topic: "ipv4",
    topicLabel: "IPv4, ARP & Routing",
    source: "2024 Final · Subnetting",
    prompt:
      "You need to split a /24 network into 7 equal subnets that each hold at least 24 usable hosts. What subnet mask must you use?",
    options: [
      "255.255.255.192 (/26)",
      "255.255.255.224 (/27)",
      "255.255.255.240 (/28)",
      "255.255.255.128 (/25)",
    ],
    correctIndex: 1,
    explanation:
      "24 usable hosts requires 2^h − 2 ≥ 24 → h = 5 host bits (2^5 − 2 = 30 usable hosts). That leaves 32 − 5 = 27 prefix bits (mask 255.255.255.224), which yields 2^3 = 8 subnets (enough for 7).",
  },
  {
    id: "dk-q12",
    topic: "ipv4",
    topicLabel: "IPv4, ARP & Routing",
    source: "2019 / 2020 / 2024 / 2025 Finals",
    prompt:
      "Host A sends an IP packet to Host C on a different subnet. The path is Host A → Bridge B1 → Router R1 → Host C. Which headers change as the frame crosses Bridge B1, and which change across Router R1?",
    options: [
      "Bridge B1 rewrites MACs; Router R1 rewrites IPs",
      "Bridge B1 changes nothing (transparent); Router R1 rewrites Source & Dest MACs while keeping Source & Dest IPs unchanged",
      "Both Bridge B1 and Router R1 rewrite Source & Dest MACs",
      "Neither changes MACs; only TTL changes",
    ],
    correctIndex: 1,
    explanation:
      "Bridges operate transparently at Layer 2 and do not alter MAC or IP headers. Routers operate at Layer 3: they keep end-to-end IPs intact (barring NAT), decrement TTL, and build a new Layer-2 frame with the next hop's MAC addresses.",
  },
  {
    id: "dk-q13",
    topic: "ipv4",
    topicLabel: "IPv4, ARP & Routing",
    source: "FinalReview · IPv4",
    prompt: "In an IP routing table, what does the 'G' flag indicate?",
    options: [
      "The destination is directly attached on the same LAN",
      "The route is indirect and packets must be sent to the listed Gateway router (ARP for the gateway's MAC)",
      "The route is a gigabit Ethernet link",
      "The route uses Go-Back-N error control",
    ],
    correctIndex: 1,
    explanation:
      "G = Gateway (indirect route). The router forwards the Layer-2 frame to the Gateway IP's MAC address rather than ARPing for the final destination IP directly.",
  },
  {
    id: "dk-q14",
    topic: "ipv4",
    topicLabel: "IPv4, ARP & Routing",
    source: "2019 Q3 · FinalReview",
    prompt: "Do Split Horizon and Poisoned Reverse always prevent routing loops after a link failure in Distance Vector routing?",
    options: [
      "Yes, they completely eliminate count-to-infinity in all topologies",
      "No, they stop 2-node ping-pong loops, but loops can still form in topologies with cycles of 3 or more routers",
      "Yes, because Distance Vector floods the full topology graph",
      "No, because Split Horizon only works in Link State protocols",
    ],
    correctIndex: 1,
    explanation:
      "Split horizon / poisoned reverse prevents two directly connected routers from bouncing a broken route back and forth, but a 3-router cycle can still feed stale costs around the loop.",
  },
  {
    id: "dk-q15",
    topic: "ipv4",
    topicLabel: "IPv4, ARP & Routing",
    source: "2025 Q3 · 2019 Q4",
    prompt: "In Spanning Tree Protocol (STP) for transparent bridges, how is the Root Bridge selected?",
    options: [
      "The bridge with the highest IP address",
      "The bridge with the most ports",
      "The bridge with the lowest Bridge ID",
      "The bridge closest to the ISP router",
    ],
    correctIndex: 2,
    explanation:
      "Every bridge announces its Bridge ID, and the bridge with the smallest Bridge ID becomes the Root Bridge. Non-root bridges then pick their lowest-cost Root Port toward the root.",
  },
  {
    id: "dk-q16",
    topic: "tcp-nat",
    topicLabel: "TCP Reno & NAT",
    source: "2024 Q6 · FinalReview",
    prompt:
      "In TCP Reno, cwnd is currently 16 MSS. What are the new (ssthresh, cwnd) values after (A) 3 duplicate ACKs vs (B) a timeout?",
    options: [
      "(A) ssthresh = 8, cwnd = 8   |   (B) ssthresh = 8, cwnd = 1",
      "(A) ssthresh = 8, cwnd = 1   |   (B) ssthresh = 8, cwnd = 8",
      "(A) ssthresh = 16, cwnd = 8  |   (B) ssthresh = 8, cwnd = 1",
      "(A) ssthresh = 8, cwnd = 16  |   (B) ssthresh = 1, cwnd = 1",
    ],
    correctIndex: 0,
    explanation:
      "Both loss events set ssthresh = cwnd/2 = 8. On 3 duplicate ACKs (Fast Recovery), Reno cuts cwnd to ssthresh (8) and grows linearly. On a timeout, Reno drops cwnd all the way to 1 MSS and restarts Slow Start.",
  },
  {
    id: "dk-q17",
    topic: "tcp-nat",
    topicLabel: "TCP Reno & NAT",
    source: "FinalReview · TCP",
    prompt: "In TCP, what is the difference between the advertised window (rwnd) and the congestion window (cwnd)?",
    options: [
      "rwnd is set by the sender to prevent router congestion; cwnd is set by the receiver",
      "rwnd is set by the receiver for flow control (buffer space); cwnd is set by the sender to avoid network congestion",
      "rwnd is only used in Slow Start; cwnd is only used in Congestion Avoidance",
      "They are two names for the exact same header field",
    ],
    correctIndex: 1,
    explanation:
      "Flow control (rwnd) protects the receiver's buffer and travels in the TCP header. Congestion control (cwnd) is maintained locally by the sender to protect network routers. Effective send window = min(cwnd, rwnd).",
  },
  {
    id: "dk-q18",
    topic: "tcp-nat",
    topicLabel: "TCP Reno & NAT",
    source: "FinalReview · NAT (New 2026)",
    prompt:
      "Two laptops behind one home router (IP masquerading) both open HTTPS connections to the exact same web server (93.184.216.34:443) using the same local port 54321. How does the NAT router send each reply to the right laptop?",
    options: [
      "It checks the laptops' MAC addresses inside the returning IP packet",
      "It rewrites each outbound packet's source port to a distinct public port on the router, then uses the reply's destination port to look up the original private IP:port",
      "It alternates replies round-robin between the two laptops",
      "It blocks the second laptop until the first closes TCP",
    ],
    correctIndex: 1,
    explanation:
      "IP masquerading (PAT) translates both source IP and source port into unique (public IP, public port) pairs in its NAT table. Returning packets carry that unique public port as their destination port, letting the router map each reply back cleanly.",
  },
];
