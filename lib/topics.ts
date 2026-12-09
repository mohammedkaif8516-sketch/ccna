export type NoteBlock =
  | { type: 'heading'; text: string }
  | { type: 'paragraph'; text: string }
  | { type: 'bullets'; items: string[] }
  | { type: 'code'; language: string; code: string }
  | { type: 'table'; headers: string[]; rows: string[][] }

export type Diagram = {
  src: string
  alt: string
  caption?: string
}

export type Subtopic = {
  slug: string
  title: string
  description: string
  group?: string;
  blocks: NoteBlock[]
  quickReference: { label: string; value: string }[]
  diagrams?: Diagram[]
}

export type Topic = {
  slug: string
  number: string
  title: string
  description: string
  wide?: boolean
  icon: string
  summary?: string
  subtopics: Subtopic[]
}

const slugify = (title: string) =>
  title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')

// Placeholder generator — still used for Topics 4 & 5 subtopics not yet transcribed.
const basics = (
  title: string,
  description: string,
  bullets: string[],
  quickReference = [{ label: 'Study cue', value: 'Explain the concept in your own words, then connect it to a real network.' }]
): Subtopic => ({
  slug: slugify(title),
  title,
  description,
  blocks: [
    { type: 'heading', text: 'Core ideas' },
    { type: 'paragraph', text: description },
    { type: 'bullets', items: bullets },
    { type: 'heading', text: 'Why it matters' },
    { type: 'paragraph', text: 'CCNA questions often test how this idea behaves in a real network. Focus on the role, the boundary, and what changes when traffic moves to the next layer.' },
  ],
  quickReference,
})

export const topics: Topic[] = [
  // ─────────────────────────────────────────────────────────────
  // 01 · INTRODUCTION TO NETWORKING
  // ─────────────────────────────────────────────────────────────
  {
    slug: 'introduction-to-networking',
    number: '01',
    title: 'Introduction to Networking',
    icon: 'network',
    summary: 'intro',
    description: 'The vocabulary, models, and architectures that make networking easier to reason about.',
    subtopics: [
      {
        slug: 'network-definitions-uses-and-device-examples',
        title: 'Network definitions, uses, and device examples',
        description: 'A computer network is a collection of devices connected through a wired or wireless medium for the specific purpose of exchanging information.',
        blocks: [
          { type: 'heading', text: 'What a network is' },
          { type: 'paragraph', text: 'A computer network is a collection of devices connected through a wired or wireless medium for a specific purpose — exchanging information. These devices can share a virtually limitless range of information and services through the network.' },
          { type: 'heading', text: 'Device examples' },
          { type: 'bullets', items: ['Computers', 'Mobile phones & tablets', 'Printers', 'Servers', 'Authentication devices', 'CCTV cameras'] },
          { type: 'heading', text: 'Information & services carried over a network' },
          { type: 'bullets', items: ['Documents & files', 'Emails', 'Instant messaging (IM)', 'Websites', 'Storing and accessing databases', 'Streaming audio and video', 'Audio & video conferencing'] },
        ],
        quickReference: [{ label: 'Network', value: 'Devices + medium + purpose (exchanging information)' }],
      },
      {
        slug: 'protocols-and-reference-models-osi-tcp-ip',
        title: 'Protocols and Reference Models (OSI, TCP/IP)',
        description: 'Protocols are sets of rules that enable communication; reference models are blueprints that let devices from different vendors interoperate.',
        blocks: [
          { type: 'heading', text: 'Protocols' },
          { type: 'paragraph', text: 'Protocols are sets of rules that enable communication between devices.' },
          { type: 'bullets', items: ['HTTP', 'HTTPS', 'FTP', 'TFTP', 'SFTP', 'SMTP'] },
          { type: 'heading', text: 'Reference models' },
          { type: 'paragraph', text: 'A reference model is developed to allow products from different vendors/manufacturers to interoperate in a network. It acts as a blueprint — a detailed standard for how devices should work in a network environment and how communication should work.' },
          { type: 'bullets', items: ['OSI reference model', 'TCP/IP model'] },
        ],
        quickReference: [{ label: 'Protocol examples', value: 'HTTP, HTTPS, FTP, TFTP, SFTP, SMTP' }, { label: 'Reference models', value: 'OSI, TCP/IP' }],
      },
      {
        slug: 'types-of-networks-lan-wan-man-san-can-pan-vpn',
        title: 'Types of Networks (LAN, WAN, MAN, SAN, CAN, PAN, VPN)',
        description: 'Network types describe scope, ownership, and purpose — from a single office LAN up to a global WAN, plus specialized types like SAN and VPN.',
        blocks: [
          { type: 'heading', text: 'LAN (Local Area Network)' },
          {
            type: 'bullets', items: [
              'A single network or collection of networks in a small geographical area.',
              'A private network for private data transmission.',
              'A high-speed network.',
              'Managed by a person, administrator, or a group of engineers under an organization.',
              'Example: the network inside an office building, inside a home, or inside a campus.',
            ]
          },
          { type: 'heading', text: 'WAN (Wide Area Network)' },
          {
            type: 'bullets', items: [
              'A collection of LANs in a large geographical area — simply, the internet.',
              'Managed by an organization/ISP.',
              'Example: Vi, JIO, Airtel.',
            ]
          },
          { type: 'heading', text: 'MAN (Metropolitan Area Network)' },
          { type: 'bullets', items: ['A public network that spans across a city.', 'Example: ACT Fibernet, Hathway.'] },
          { type: 'heading', text: 'SAN (Storage Area Network)' },
          {
            type: 'bullets', items: [
              'A network used for a single purpose — storing and accessing information and providing services.',
              'A network with high-capacity devices, high speed, and lowless (low-loss) connectivity.',
              'Example: Data Center Network.',
            ]
          },
          { type: 'heading', text: 'CAN & PAN' },
          {
            type: 'bullets', items: [
              'CAN: network inside a campus with multiple locations & buildings.',
              'PAN: personal area network — a personal network at home, which is technically a LAN.',
            ]
          },
          { type: 'heading', text: 'VPN (Virtual Private Network)' },
          {
            type: 'bullets', items: [
              'A virtual tunnel through the public domain (internet) to forward private traffic securely.',
              'Site-to-site VPN connects branch offices to the main (HQ) office.',
              'Remote access VPN / user VPN / SSL VPN connects individual client machines to the office network.',
              'VPNs can also mask the original IP with another IP, changing apparent location and providing anonymity.',
            ]
          },
        ],
        quickReference: [
          { label: 'LAN', value: 'Small geographical area, private, high speed' },
          { label: 'WAN', value: 'Large geographical area, essentially the internet' },
          { label: 'SAN', value: 'Storage-only, high capacity, low loss' },
          { label: 'VPN types', value: 'Site-to-site, Remote access (SSL VPN)' },
        ],
        diagrams: [{ src: '/diagrams/wan1_wide.png', alt: 'WAN ISP topology', caption: 'WAN (ISP) topology' }, { src: '/diagrams/vpn1_wide.png', alt: 'Site-to-site VPN tunnel', caption: 'Internet site-to-site VPN' },],
      },
      {
        slug: 'host-devices-client-server-peer',
        title: 'Host Devices (Client, Server, Peer)',
        description: 'A host is any client device connected to a network with an assigned IP address that generates and receives network traffic.',
        blocks: [
          { type: 'heading', text: 'What a host is' },
          { type: 'paragraph', text: 'A host is a client device connected to a network. A host can also be defined as any device with an assigned IP address that is generating and receiving network traffic. Examples: computers, printers, servers, IoT devices.' },
          { type: 'heading', text: 'Types of host devices' },
          {
            type: 'bullets', items: [
              'Client: a device that requests information/services.',
              'Server: the device that provides information/services.',
              'Peer: a device that can both request and provide information/services.',
            ]
          },
        ],
        quickReference: [{ label: 'Host', value: 'Any device with an IP address sending/receiving traffic' }],
      },
      {
        slug: 'network-architectures-client-server-mainframe-terminal-peer-to-peer',
        title: 'Network Architectures (Client/Server, Mainframe/Terminal, Peer-to-Peer)',
        description: 'Architecture describes how applications and processing responsibilities are distributed across the network — centralized, terminal-based, or fully distributed.',
        blocks: [
          { type: 'heading', text: '1. Client/Server Architecture' },
          { type: 'paragraph', text: 'Client devices connect to a server and request information/services from it. This is a centralized device and storage setup.' },
          {
            type: 'bullets', items: [
              'Advantages: easily accessible, easily manageable, centralized security, centralized data management, cost effective.',
              'Disadvantage: since it is centralized, if something happens to the server, data will be lost or inaccessible.',
              'Solution: have a backup server spread across locations.',
            ]
          },
          { type: 'heading', text: '2. Mainframe / Terminal Architecture' },
          { type: 'paragraph', text: 'Operates similarly to client/server, but with a massive shift in where the "thinking" happens.' },
          {
            type: 'bullets', items: [
              'Mainframe: the central powerhouse where all computing, processing, and data storage takes place.',
              'Terminal: a "dumb device" used purely for input (keyboard) and output (display screen) — it has no local processing power.',
            ]
          },
          { type: 'heading', text: '3. Peer-to-Peer (P2P) Architecture' },
          { type: 'paragraph', text: 'Unlike centralized models, every host device on a P2P network acts as both a client and server at the same time. Every peer can request services from others and share its own resources.' },
        ],
        quickReference: [
          { label: 'Client/Server', value: 'Centralized, easy to manage, single point of failure' },
          { label: 'Mainframe/Terminal', value: 'All processing central; terminal is I/O only' },
          { label: 'P2P', value: 'Every host is client + server' },
        ],
        diagrams: [
          { src: '/diagrams/clientserver1.png', alt: 'Client/Server architecture', caption: 'Client/Server architecture' },
          { src: '/diagrams/mainframe1.png', alt: 'Mainframe/Terminal architecture', caption: 'Mainframe/Terminal architecture' },
          { src: '/diagrams/p2p1.png', alt: 'Peer-to-Peer architecture', caption: 'Peer-to-Peer architecture' },
        ],
      },
    ],
  },

  // ─────────────────────────────────────────────────────────────
  // 02 · THE OSI REFERENCE MODEL
  // ─────────────────────────────────────────────────────────────
  {
    slug: 'osi-reference-model',
    number: '02',
    title: 'The OSI Reference Model',
    icon: 'layers',
    summary: 'osi',
    description: 'A layered mental model for tracing data from an application to a physical link.',
    subtopics: [
      {
        slug: 'upper-layers-application-presentation',
        title: 'Upper Layers (Application, Presentation)',
        description: 'The Application layer is the interface between the user and the network; the Presentation layer converts user data to machine data and back.',
        blocks: [
          { type: 'heading', text: 'OSI overview' },
          { type: 'paragraph', text: 'Developed by the International Organisation for Standardisation (ISO), OSI (Open Systems Interconnection) is a conceptual framework of 7 layers that standardizes how data moves across a network.' },
          {
            type: 'bullets', items: [
              'Layer 7 — Application: where the user interacts with network-based applications (web browser, email clients).',
              'Layer 6 — Presentation: translates, encrypts, and compresses data so the application can read it.',
              'Layer 5 — Session: establishes, manages, and terminates connection sessions between devices.',
              'Layer 4 — Transport (core layer): manages end-to-end communication, flow control, error detection (TCP/UDP).',
              'Layer 3 — Network: handles logical routing and IP addressing between different networks.',
              'Layer 2 — Data-Link: handles physical addressing (MAC) and frames data on the local network.',
              'Layer 1 — Physical: the actual physical medium (cables, radio waves) transmitting raw binary bits.',
            ]
          },
          { type: 'paragraph', text: 'When data is sent, it travels down the layers on the sender\'s side and up the layers on the receiver\'s side. Each layer is governed by specific rules and protocols.' },
          { type: 'heading', text: 'Application Layer (7th Layer)' },
          {
            type: 'bullets', items: [
              'Acts as an interface between the user and the network.',
              'Works based on application layer protocols — HTTP, HTTPS, FTP, SMTP.',
              'These protocols control the user applications we interact with; the applications themselves are not part of the layer, but the protocols are.',
              'Other responsibilities: synchronizing communication, determining resource availability, identifying communication partners.',
              'The Application layer only interacts with the Presentation layer.',
            ]
          },
          { type: 'heading', text: 'Presentation Layer (6th Layer)' },
          {
            type: 'bullets', items: [
              'On the sender side, removes data syntaxes/extensions and converts user data into machine data.',
              'On the receiver side, converts machine data back into user data format by reattaching syntaxes, then presents it to the Application layer.',
              'Also responsible for compression and encryption, if required.',
            ]
          },
          { type: 'heading', text: 'Syntax examples' },
          {
            type: 'table', headers: ['Type', 'Extensions'], rows: [
              ['Video', '.mp4, .mkv, .mpeg'],
              ['Text', '.doc, .docx, .txt, .csv'],
              ['Audio', '.mp3, .amr, .wav'],
              ['Image', '.jpg, .jpeg, .png, .gif'],
            ]
          },
        ],
        quickReference: [
          { label: 'Layer 7', value: 'Application — user/network interface' },
          { label: 'Layer 6', value: 'Presentation — translate, compress, encrypt' },
        ],
        diagrams: [
          { src: '/diagrams/senderosi1.png', alt: 'Sender and Receiver vertical layers', caption: 'Sender and Receiver vertical layers' },
        ],
      },
      {
        slug: 'session-layer-simplex-half-duplex-full-duplex',
        title: 'Session Layer (Simplex, Half-Duplex, Full-Duplex)',
        description: 'The Session layer establishes, maintains, terminates, and recovers sessions between client and server, and defines the direction traffic can flow.',
        blocks: [
          { type: 'heading', text: 'Session Layer (5th Layer)' },
          { type: 'paragraph', text: 'Responsible for establishing, maintaining, terminating, and recovering sessions between client and server.' },
          { type: 'heading', text: 'Types of communication' },
          {
            type: 'bullets', items: [
              'Simplex: one-way communication only. Example: FM radio.',
              'Half-Duplex: two-way communication, but not simultaneous. Example: walkie-talkie.',
              'Full-Duplex: simultaneous two-way communication. Example: mobile phone.',
            ]
          },
        ],
        quickReference: [
          { label: 'Simplex', value: 'One-way (FM radio)' },
          { label: 'Half-Duplex', value: 'Two-way, not simultaneous (walkie-talkie)' },
          { label: 'Full-Duplex', value: 'Two-way, simultaneous (mobile phone)' },
        ],
        diagrams: [
          { src: '/diagrams/session1.png', alt: 'Session is created / Simplex, Half-duplex, Full-duplex arrows', caption: 'Session is created / Simplex, Half-duplex, Full-duplex arrows' },
        ],
      },
      {
        slug: 'transport-layer-segmentation-sequencing-mtu-pdu-tcp-vs-udp-error-control-flow-control-sliding-windowing',
        title: 'Transport Layer (Segmentation, Sequencing, MTU, PDU, TCP vs. UDP, Error Control, Flow Control, Sliding Windowing)',
        description: 'The Transport layer — also called the core layer, the heart of OSI — is responsible for the reliability of data through segmentation, sequencing, error control, and flow control.',
        blocks: [
          { type: 'heading', text: 'Overview' },
          { type: 'paragraph', text: 'Also called the core layer and the heart of OSI. The Transport layer is not responsible for transporting data as the name suggests, but for the reliability of the data. Its main functionality is segmentation and sequencing.' },
          {
            type: 'bullets', items: [
              'Segmentation: on the sender side, the entire data is segmented into smaller pieces so it can be easily transferred through the network.',
              'Sequencing: every segment is assigned a sequence number in order, so the receiving device can reassemble the data correctly.',
              'Data is segmented as per the MTU configured on the device, which is 1500 bytes by default.',
            ]
          },
          { type: 'heading', text: 'Memory units' },
          {
            type: 'table', headers: ['Unit', 'Equals'], rows: [
              ['1 Byte', '8 bits'],
              ['1 Kilobyte', '1024 Bytes'],
              ['1 Megabyte', '1024 Kilobytes'],
              ['1 Gigabyte', '1024 Megabytes'],
              ['1 Terabyte', '1024 Gigabytes'],
              ['1 Petabyte', '1024 Terabytes'],
              ['1 Hexabyte', '1024 Petabytes'],
            ]
          },
          { type: 'heading', text: 'PDU (Protocol Data Unit)' },
          { type: 'paragraph', text: 'The PDU is the name of the data at each layer.' },
          {
            type: 'table', headers: ['Layer', 'PDU name'], rows: [
              ['Transport', 'Segment'],
              ['Network', 'Packet'],
              ['Data-Link', 'Frame'],
              ['Physical', 'Bits'],
            ]
          },
          { type: 'paragraph', text: 'MSS (Maximum Segment Size) is the payload portion of the MTU. A jumbo frame extends this up to 9216 bytes.' },
          { type: 'heading', text: 'TCP vs. UDP' },
          {
            type: 'bullets', items: [
              'The Transport layer has two protocols: TCP (Transmission Control Protocol) and UDP (User Datagram Protocol).',
              'Acknowledgements (ACK): the receiver sends a receipt to the sender confirming data was received without issues — this only happens with TCP.',
            ]
          },
          { type: 'heading', text: 'Error Control' },
          {
            type: 'bullets', items: [
              'When using TCP, ensuring data integrity is the Transport layer\'s responsibility.',
              'The sender generates a hash value (a math value based on the data, using hashing algorithms) and attaches it to the TCP header.',
              'Once the data reaches the destination, the destination machine also generates a hash value based on the received data and compares both hash values.',
              'If the hashes match, the data is not corrupted. Even a 1-bit change produces a different hash value, failing the integrity check.',
            ]
          },
          { type: 'heading', text: 'Flow Control' },
          {
            type: 'bullets', items: [
              'Controls the flow of traffic to ensure smoother communication.',
              'Flow control only happens in TCP — there is no flow control in UDP.',
            ]
          },
          { type: 'heading', text: 'Windowing' },
          { type: 'paragraph', text: 'Single windowing (old approach): inefficient, sends segments one by one.' },
          { type: 'paragraph', text: 'Sliding windowing: sender and receiver agree on a window size through the TCP handshake. After the handshake, the sender constantly tries to negotiate (increase) the window size. When a packet goes missing, the sender reverts to the previous window size and retransmits the missing packet. This happens continuously throughout the transmission.' },
        ],
        quickReference: [
          { label: 'TCP PDU', value: 'Segment' },
          { label: 'UDP PDU', value: 'Datagram' },
          { label: 'Default MTU', value: '1500 bytes' },
          { label: 'Jumbo frame', value: '9216 bytes' },
          { label: 'Flow control', value: 'TCP only, not UDP' },
        ],
        diagrams: [
          { src: '/diagrams/mtu1.png', alt: 'MTU 1500 bytes payload and headers', caption: 'MTU (1500 Bytes) — payload and headers' },
          { src: '/diagrams/jumbo1.png', alt: 'Jumbo frame structure', caption: 'Jumbo frame (9216 Bytes)' },
          { src: '/diagrams/sender1.png', alt: 'Sender data payload to hash value', caption: 'Sender — data payload hashed' },
          { src: '/diagrams/receiver1.png', alt: 'Receiver data payload to hash matching', caption: 'Receiver — hash matching (no error)' },
          { src: '/diagrams/windowing1.png', alt: 'Windowing tree — single vs sliding', caption: 'Windowing: single vs sliding' },
          { src: '/diagrams/tcp3way1.png', alt: 'Single windowing sequence', caption: 'Single windowing — 1-ACK-2-ACK-3-ACK' },
          { src: '/diagrams/tcp4way1.png', alt: 'Sliding windowing sequence', caption: 'Sliding windowing — window negotiates up' },
        ],
      },
      {
        slug: 'network-layer-packets-ip-headers-routing-basics',
        title: 'Network Layer (Packets, IP Headers, Routing Basics)',
        description: 'Layer 3 is responsible for forwarding packets based on the IP header (source and destination IP) and finding the best path between networks.',
        blocks: [
          { type: 'heading', text: 'Network Layer (3rd Layer)' },
          {
            type: 'bullets', items: [
              'The PDU name is packet.',
              'Responsible for forwarding packets based on the IP header (source IP, destination IP).',
              'IP belongs to the Network layer, so this layer is responsible for communication between networks.',
              'A router belongs to the Network layer — this is why it is called a Layer 3 device.',
              'Responsible for encapsulation and decapsulation of the IP header.',
              'Responsible for finding the best path between networks; once calculated, the best path is stored in the routing table, and the router forwards traffic based on these available routes.',
              'Before IP, other protocols existed for this purpose — IPX (Internetwork Packet Exchange), AppleTalk.',
              'Also responsible for error control: the IP header contains a hash/checksum value to check packet integrity.',
            ]
          },
        ],
        quickReference: [
          { label: 'Layer 3 PDU', value: 'Packet' },
          { label: 'Layer 3 device', value: 'Router' },
          { label: 'Path storage', value: 'Routing table' },
        ],
        diagrams: [
          { src: '/diagrams/ipheader1.png', alt: 'IP header segment structure', caption: 'IP header segment' },
          { src: '/diagrams/switchnet1.png', alt: 'Switch network with MAC address table', caption: 'Switch network & MAC address table' },
        ],
      },
      {
        slug: 'data-link-layer-frames-mac-addressing-oui-cam-tables',
        title: 'Data-Link Layer (Frames, MAC Addressing/OUI, CAM Tables)',
        description: 'Layer 2 handles communication inside the network using MAC addresses, and switches maintain CAM tables that map MAC addresses to switchports.',
        blocks: [
          { type: 'heading', text: 'Data-Link Layer (2nd Layer)' },
          {
            type: 'bullets', items: [
              'The PDU name is frame.',
              'Responsible for communication inside the network (L2 communication), based on the MAC address of devices.',
              'A switch is a Layer 2 device because it forwards frames between devices inside the network.',
              'A switch maintains the MAC address table, also called the CAM table (Content Addressable Memory), which stores the MAC address of connected devices and their switchport information.',
            ]
          },
          { type: 'heading', text: 'MAC Address (Media Access Control)' },
          {
            type: 'bullets', items: [
              '48-bit address, written in hexadecimal format.',
              'Assigned by the manufacturer on every device — globally unique.',
              'Contains two parts: first 24 bits = OUI (Organisationally Unique Identifier, represents the manufacturer); remaining bits = Host ID (represents the device).',
            ]
          },
          { type: 'paragraph', text: 'The Data-Link layer is responsible for encapsulating the Layer 2 header (source/destination MAC address) and decapsulating it. The Layer 2 header also contains a checksum (hash value) for error checking. MAC address aging time in switches is 300 seconds (5 minutes).' },
        ],
        quickReference: [
          { label: 'Layer 2 PDU', value: 'Frame' },
          { label: 'MAC address', value: '48-bit, hex, globally unique' },
          { label: 'OUI', value: 'First 24 bits — manufacturer' },
          { label: 'CAM/MAC table aging', value: '300 seconds (5 min)' },
        ],
        diagrams: [
          { src: '/diagrams/mac481.png', alt: '48-bit MAC address structure', caption: '48-bit MAC address — OUI + Host ID' },
          { src: '/diagrams/pcswitch1.png', alt: 'PC to Switch network with MAC address table', caption: 'PC to Switch — MAC table & frame format' },
        ],
      },
      {
        slug: 'physical-layer-binary-format-physical-transmission',
        title: 'Physical Layer (Binary format, physical transmission)',
        description: 'Layer 1 is responsible for transferring data through the physical medium in binary format, along with sending and receiving the signals.',
        blocks: [
          { type: 'heading', text: 'Physical Layer (1st Layer)' },
          {
            type: 'bullets', items: [
              'Responsible for transferring data through the physical medium (cables) in binary format.',
              'Responsible for sending and receiving the data.',
              'Also responsible for sending the signals along with the data.',
              'All the "dumb" hardware with no intelligence capability belongs to the Physical layer — cables, consoles, transceivers, CCTV cameras, authentication terminals, and hubs.',
            ]
          },
        ],
        quickReference: [{ label: 'Layer 1 devices', value: 'Cables, consoles, transceivers, hubs' }],
      },
    ],
  },

  // ─────────────────────────────────────────────────────────────
  // 03 · ETHERNET & NETWORK CABLING
  // ─────────────────────────────────────────────────────────────
  {
    slug: 'ethernet-network-cabling',
    number: '03',
    title: 'Ethernet & Network Cabling',
    icon: 'cable',
    summary: 'ethernet',
    description: 'The standards, media, and physical choices that connect network devices.',
    subtopics: [
      {
        slug: 'ethernet-standards-and-speeds-10mbps-to-400gbps',
        title: 'Ethernet Standards and Speeds (10Mbps to 400Gbps)',
        description: 'Ethernet is a family of technologies that connects devices and enables communication in both LAN and WAN, standardized publicly by the IEEE.',
        blocks: [
          { type: 'heading', text: 'History' },
          {
            type: 'bullets', items: [
              'Originally invented for the LAN environment by a company called Xerox, at 2.94 Mbps.',
              'A consortium of three companies then developed the first version of Ethernet at 10 Mbps.',
              'IEEE (Institute of Electrical and Electronic Engineers) standardized this as Ethernet Version 2 for the public.',
              'It is now an open-source technology that anyone can use.',
            ]
          },
          { type: 'heading', text: 'Types of Ethernet' },
          {
            type: 'table', headers: ['Standard', 'Speed'], rows: [
              ['Ethernet', '10 Mbps'],
              ['Fast Ethernet', '100 Mbps'],
              ['Gigabit Ethernet', '1000 Mbps (1 Gbps)'],
              ['10 Gigabit Ethernet', '10 Gbps'],
              ['25 Gigabit Ethernet', '25 Gbps'],
              ['40 Gigabit Ethernet', '40 Gbps'],
              ['100 Gigabit Ethernet', '100 Gbps'],
              ['200 Gigabit Ethernet', '200 Gbps'],
              ['400 Gigabit Ethernet', '400 Gbps'],
            ]
          },
          { type: 'heading', text: 'Advantages of Ethernet' },
          { type: 'bullets', items: ['Open-source', 'Simple to install & manage', 'Inexpensive', 'Flexible', 'Scalable', 'Easy to interoperate between multiple vendors'] },
        ],
        quickReference: [{ label: 'Gigabit Ethernet', value: '1000 Mbps' }, { label: 'Origin', value: 'Xerox → 3-company consortium → IEEE standard' }],
      },
      {
        slug: 'twisted-pair-cables-categories-3-5-5e-6-shielding',
        title: 'Twisted Pair Cables (Categories 3, 5, 5e, 6, shielding)',
        description: 'Twisted pair cable contains 8 wires in 4 pairs with color codes, categorized by the number of twists per inch, with shielded and unshielded variants.',
        blocks: [
          { type: 'heading', text: 'Construction' },
          {
            type: 'bullets', items: [
              '8 wires inside with different color codes — 4 pairs of 4 wires.',
              'Shielded: 3 layers of insulation — one above the thin copper wire, one above each pair, one above all pairs.',
              'Unshielded: 8 wires, 4 pairs, 2 layers of insulation — one above the thin copper wire, one above all pairs.',
            ]
          },
          { type: 'heading', text: 'Categories of twisted pair' },
          { type: 'paragraph', text: 'Categories are defined by the number of twists on a pair, per inch.' },
          {
            type: 'table', headers: ['Category', 'Twists per inch / notes'], rows: [
              ['Category 3', '3 twists per inch'],
              ['Category 5', '5 twists per inch'],
              ['Cat 5e', 'Pairs are also twisted around each other'],
              ['Category 6', '6 twists per inch, with improved insulation'],
            ]
          },
          { type: 'heading', text: 'Limitations of twisted pair' },
          { type: 'bullets', items: ['Maximum distance: 100 metres', 'Maximum speed: 1 Gbps'] },
        ],
        quickReference: [
          { label: 'Max distance', value: '100 metres' },
          { label: 'Max speed', value: '1 Gbps' },
          { label: 'Cat 5e', value: 'Pairs twisted around each other' },
        ],
        diagrams: [
          { src: '/diagrams/utpstp_wide.png', alt: 'Shielded vs unshielded twisted pair cross-section', caption: 'STP vs UTP — shielding layers' },
          { src: '/diagrams/catt_wide.png', alt: 'Cat 5 and Cat 5e cross-section with plastic separator', caption: 'Cat 5 vs Cat 5e — plastic separator' },
        ],
      },
      {
        slug: 'coaxial-cables',
        title: 'Coaxial Cables',
        description: 'Coaxial cable uses a thick copper wire protected by three layers of insulation, no longer used in networking but still common for television service.',
        blocks: [
          { type: 'heading', text: 'Construction' },
          { type: 'paragraph', text: 'A thick copper wire inside, protected by three layers of insulation:' },
          { type: 'bullets', items: ['Synthetic rubber insulation', 'Metallic mesh insulation', 'Plastic insulation'] },
          { type: 'paragraph', text: 'This type of cable is not used in networking anymore, but is still widely used to provide television service.' },
        ],
        quickReference: [{ label: 'Modern use', value: 'Television service, not networking' }],
        diagrams: [
          { src: '/diagrams/coaxial.png', alt: 'Coaxial cable layers — plastic, braided metal, insulator, copper', caption: 'Coaxial cable — protective plastic, braided metal conductor, insulator, copper conductor' },
        ],
      },
      {
        slug: 'fiber-optic-cables-single-mode-multi-mode-transceivers-like-sfp-qsfp',
        title: 'Fiber Optic Cables (Single-mode, Multi-mode, Transceivers like SFP/QSFP)',
        description: 'Fiber cables transmit data as light — single-mode over long distances with one ray of light, multi-mode over shorter distances with multiple rays.',
        blocks: [
          { type: 'heading', text: 'Single-mode fibre' },
          {
            type: 'bullets', items: [
              'Consists of a small glass core that reflects light waves.',
              'Can only transmit a single ray of light.',
              'Can transmit information over a larger distance, measured in KM (e.g. 40 KM, 100 KM).',
              'Used to connect countries and distant locations.',
            ]
          },
          { type: 'heading', text: 'Multi-mode fibre' },
          {
            type: 'bullets', items: [
              'Consists of a larger glass core.',
              'Can transmit multiple rays of light over a shorter distance.',
              'Used to connect devices inside an environment (LAN, WAN).',
            ]
          },
          { type: 'heading', text: 'Transceiver' },
          { type: 'paragraph', text: 'Transceiver = Transmitter + Receiver. It can both transmit and receive data, converting digital signals into light signals to send through the fibre cable. It is a small module that plugs into the port of a networking device, and the fibre cable connects to the transceiver.' },
          {
            type: 'table', headers: ['Type', 'Speed'], rows: [
              ['SFP (Small Form-factor Pluggable)', '1 Gbps'],
              ['SFP+', '10 Gbps'],
              ['QSFP', '100 Gbps'],
            ]
          },
        ],
        quickReference: [
          { label: 'Single-mode', value: 'Single ray, long distance (KM)' },
          { label: 'Multi-mode', value: 'Multiple rays, short distance (LAN/WAN)' },
          { label: 'SFP / SFP+ / QSFP', value: '1 Gbps / 10 Gbps / 100 Gbps' },
        ],
        diagrams: [
          { src: '/diagrams/single.png', alt: 'Single-mode fibre — single ray of light', caption: 'Single-mode fibre — single ray' },
          { src: '/diagrams/multi.png', alt: 'Multi-mode fibre — multiple rays of light', caption: 'Multi-mode fibre — multiple rays' },
          { src: '/diagrams/transceiver.png', alt: 'Transceiver connecting a fibre cable to a device', caption: 'Transceiver — fibre cable connects' },
        ],
      },
      {
        slug: 'color-codes-and-standards-eia-tia-568b',
        title: 'Color Codes and Standards (EIA/TIA-568B)',
        description: 'Twisted pair cables use a standardized color code (EIA/TIA-568B) for crimping RJ-45 connectors consistently.',
        blocks: [
          { type: 'heading', text: 'Overview' },
          {
            type: 'bullets', items: [
              'A typical twisted pair cable consists of 8 wires in 4 pairs, each with a specific color code.',
              'The process of attaching an RJ-45 (Registered Jack) connector to the twisted pair cable is called crimping.',
              'Pair colors: orange & orange-white, blue & blue-white, green & green-white, brown & brown-white.',
              'Even though there are 8 wires, the Ethernet standard only uses 4 wires for data transmission — the Tx (Transmit) and Rx (Receive) pins.',
            ]
          },
          { type: 'heading', text: 'EIA/TIA-568B pinout' },
          {
            type: 'table', headers: ['Pin', 'Color'], rows: [
              ['1', 'Orange White'],
              ['2', 'Orange'],
              ['3', 'Green White'],
              ['4', 'Blue'],
              ['5', 'Blue White'],
              ['6', 'Green'],
              ['7', 'Brown White'],
              ['8', 'Brown'],
            ]
          },
        ],
        quickReference: [{ label: 'Standard', value: 'EIA/TIA-568B' }, { label: 'Crimping', value: 'Attaching RJ-45 to twisted pair' }],
        diagrams: [
          { src: '/diagrams/txrx.png', alt: 'Transmission and receive pins on RJ-45', caption: 'Tx and Rx pins — only 4 of 8 wires carry data' },
        ],
      },
      {
        slug: 'cabling-types-straight-through-crossover-auto-mdi-x',
        title: 'Cabling Types (Straight-Through, Crossover, Auto MDI-X)',
        description: 'Straight-through cables connect different device types, crossover cables connect like device types, and Auto MDI-X lets modern devices handle either automatically.',
        blocks: [
          { type: 'heading', text: '1. Straight-Through Cable' },
          { type: 'paragraph', text: 'Used to connect different types of devices — e.g. Switch ↔ PC, Switch ↔ Router, Switch ↔ Firewall, Router ↔ Firewall. Both ends use the same pin/color mapping.' },
          {
            type: 'table', headers: ['Pin', 'Side 1', 'Side 2'], rows: [
              ['1', 'Orange White', 'Orange White'],
              ['2', 'Orange', 'Orange'],
              ['3', 'Green White', 'Green White'],
              ['4', 'Blue', 'Blue'],
              ['5', 'Blue White', 'Blue White'],
              ['6', 'Green', 'Green'],
              ['7', 'Brown White', 'Brown White'],
              ['8', 'Brown', 'Brown'],
            ]
          },
          { type: 'heading', text: '2. Crossover Cable' },
          { type: 'paragraph', text: 'Used to connect the same type of devices — e.g. Switch to Switch, Router to Router. This type of cabling is no longer strictly required, as newer devices can identify neighbour devices and change the Rx/Tx pins accordingly to enable communication — meaning a straight-through cable can be used for same-type devices too. This capability is called Auto MDI/MDI-X.' },
          {
            type: 'table', headers: ['Pin', 'Side 1', 'Side 2'], rows: [
              ['1', 'Orange White', 'Green White'],
              ['2', 'Orange', 'Green'],
              ['3', 'Green White', 'Orange White'],
              ['4', 'Blue', 'Blue'],
              ['5', 'Blue White', 'Blue White'],
              ['6', 'Green', 'Orange'],
              ['7', 'Brown White', 'Brown White'],
              ['8', 'Brown', 'Brown'],
            ]
          },
        ],
        quickReference: [
          { label: 'Straight-through', value: 'Different device types (Switch↔PC, Switch↔Router)' },
          { label: 'Crossover', value: 'Same device types (Switch↔Switch)' },
          { label: 'Auto MDI-X', value: 'Modern devices auto-correct pin mapping' },
        ],
      },
      {
        slug: 'power-over-ethernet-poe',
        title: 'Power over Ethernet (PoE)',
        description: 'PoE lets a single Ethernet cable carry both data and electrical power, so devices like access points and IP cameras can be installed without a separate power outlet.',
        blocks: [
          { type: 'heading', text: 'What is PoE?' },
          { type: 'paragraph', text: 'PoE stands for Power over Ethernet. It is a technology that lets a single Ethernet cable carry BOTH data and electrical power at the same time.' },
          { type: 'paragraph', text: 'Before PoE, every device needed two cables — one for data and one for power. PoE combines them into one, which makes installation much simpler and cheaper.' },

          { type: 'heading', text: 'Why PoE is useful' },
          {
            type: 'bullets', items: [
              'Only one cable needed — no separate power adapter or wall socket.',
              'Devices can be placed where there is no power outlet nearby (e.g. a camera on the ceiling, an access point on the wall).',
              'Cabling is cleaner and cheaper — one run of cable instead of two.',
              'Devices can be centrally powered from a single switch, making them easy to reboot or shut down remotely.',
            ]
          },

          { type: 'heading', text: 'Common devices that use PoE' },
          {
            type: 'bullets', items: [
              'Wireless access points (Wi-Fi APs)',
              'IP cameras (CCTV)',
              'IP phones (VoIP phones)',
              'Door access control systems',
              'Some LED lighting',
            ]
          },

          { type: 'heading', text: 'PoE components' },
          {
            type: 'bullets', items: [
              'PSE (Power Sourcing Equipment) — the device that PROVIDES power. Example: a PoE switch.',
              'PD (Powered Device) — the device that RECEIVES power. Example: an IP camera or an access point.',
            ]
          },

          { type: 'heading', text: 'PoE standards' },
          {
            type: 'table', headers: ['Standard', 'Name', 'Max power per port'], rows: [
              ['802.3af', 'PoE (original)', '15.4 W'],
              ['802.3at', 'PoE+', '30 W'],
              ['802.3bt', 'PoE++ (Type 3)', '60 W'],
              ['802.3bt', 'PoE++ (Type 4)', '90 W'],
            ]
          },
          { type: 'paragraph', text: 'Higher standard numbers deliver more power per port — useful for bigger cameras, faster access points, and newer PoE devices.' },

          { type: 'heading', text: 'How PoE works (in simple terms)' },
          {
            type: 'bullets', items: [
              'The PoE switch detects a device on the other end of the cable.',
              'If the device supports PoE, the switch sends a small test signal first to confirm.',
              'Once confirmed, the switch supplies the required power along with the data.',
              'If the device does NOT support PoE, no power is sent — so ordinary devices like laptops are not damaged.',
            ]
          },

          { type: 'heading', text: 'Quick check' },
          {
            type: 'bullets', items: [
              'One cable = data + power. Two jobs, one wire.',
              'PoE switch = PSE. IP camera = PD.',
              'Match the standard to the power needed: af (15 W) → at (30 W) → bt (60–90 W).',
              'PoE does not send power to devices that do not ask for it.',
            ]
          },
        ],
        quickReference: [
          { label: 'PoE', value: 'Power + data over one Ethernet cable' },
          { label: 'PSE', value: 'Provides power (e.g. PoE switch)' },
          { label: 'PD', value: 'Receives power (e.g. IP camera, AP)' },
          { label: '802.3af / at', value: '15.4 W / 30 W (PoE, PoE+)' },
          { label: '802.3bt', value: '60 W / 90 W (PoE++)' },
        ],
        diagrams: [
          { src: '/diagrams/poe.png', alt: 'PoE switch sending data and power to an IP camera over one Ethernet cable', caption: 'PoE — one cable carries data + power (PSE → PD)' },
        ],
      },
    ],
  },

  // ─────────────────────────────────────────────────────────────
  // 04 · NETWORK DEVICES & TRAFFIC FLOW
  // ─────────────────────────────────────────────────────────────
  {
    slug: 'network-devices-traffic-flow', number: '04', title: 'Network Devices & Traffic Flow', icon: 'router',
    summary: 'devices',
    description: 'How hubs, switches, routers, and communication patterns move traffic.',
    subtopics: [
      {
        slug: 'hubs-csma-cd-half-duplex-broadcast-collision-domains',
        title: 'Hubs (CSMA/CD, Half-Duplex, Broadcast & Collision Domains)',
        description: 'A hub is a Layer 1 device that cannot make forwarding decisions, so it always broadcasts incoming traffic to every other port.',
        blocks: [
          { type: 'heading', text: 'What a hub is' },
          {
            type: 'bullets', items: [
              'A Layer 1 device (belongs to the Physical layer). Used to connect host devices inside a network, but not used anymore.',
              'Cannot take any decision because it has no database/table to maintain connected-device information.',
              'Cannot forward traffic intelligently — with no table or intelligent forwarding capability, a hub always broadcasts incoming traffic.',
              'The destination device accepts the traffic after checking the L2 & L3 header; other devices discard it.',
              'Operates in half-duplex.',
            ]
          },
          { type: 'heading', text: 'CSMA/CD and CSMA/CA' },
          {
            type: 'bullets', items: [
              'CSMA/CD (Carrier Sense Multiple Access / Collision Detection): used to identify whether the medium is free or not before sending signals to client machines.',
              'CSMA/CA (Carrier Sense Multiple Access / Collision Avoidance): the wireless equivalent.',
            ]
          },
          { type: 'heading', text: 'Broadcast Domain & Collision Domain' },
          {
            type: 'bullets', items: [
              'Broadcast domain: a domain/area where a broadcast message can propagate/spread. In hubs, all ports belong to a single broadcast domain — it broadcasts to everyone except the incoming port.',
              'Collision domain: an area/domain where collisions can occur. In hubs, all ports belong to a single collision domain. There is no error checking on hub ports, so it will forward corrupted frames as well.',
            ]
          },
          { type: 'paragraph', text: 'There is no Spanning Tree in hubs, so hubs can create loops in the topology if there is a closed connection — because there is no STP, these become infinite loops that consume all available bandwidth.' },
        ],
        quickReference: [
          { label: 'Hub layer', value: 'Layer 1 (Physical)' },
          { label: 'Duplex', value: 'Half-duplex' },
          { label: 'Broadcast domain', value: 'All ports = 1 single domain' },
          { label: 'Collision domain', value: 'All ports = 1 single domain' },
        ],
        diagrams: [
          { src: '/diagrams/hubpc.png', alt: 'Hub connected to multiple PCs', caption: 'Hub and PC connection' },
          { src: '/diagrams/hub4.png', alt: 'Hub with 4 PCs — single broadcast and collision domain', caption: 'Hub with 4 PCs — 1 broadcast + 1 collision domain' },
          { src: '/diagrams/hubtopo.png', alt: 'Multiple hubs topology forming a loop', caption: 'Multiple hubs — closed connection = infinite loop' },
        ],
      },
      {
        slug: 'switches-mac-cam-tables-intelligent-forwarding-manageable-vs-non-manageable-layer-2-vs-layer-3-mls-asic',
        title: 'Switches (MAC/CAM Tables, Intelligent Forwarding, Manageable vs. Non-Manageable, Layer 2 vs. Layer 3/MLS, ASIC)',
        description: 'A switch is a Layer 2 device that maintains a MAC/CAM table and forwards frames intelligently based on what it has learned.',
        blocks: [
          { type: 'heading', text: 'What a switch is' },
          {
            type: 'bullets', items: [
              'A Layer 2 device that operates in the Data-Link layer.',
              'Enables L2 connectivity (connectivity inside the network).',
              'Maintains the MAC address table, also called the CAM (Content Addressable Memory) table.',
            ]
          },
          { type: 'heading', text: 'What the CAM table stores' },
          { type: 'bullets', items: ['MAC address', 'Switch port', 'Static or Dynamic learning', 'VLAN / WLAN'] },
          { type: 'heading', text: 'Intelligent forwarding' },
          {
            type: 'bullets', items: [
              'When a switch receives a frame, it checks the source and destination MAC address.',
              'If the source MAC address is new, it stores that information in the MAC address table.',
              'If the destination MAC address is not in the table, the switch broadcasts the traffic. If it is in the table, the switch unicasts the traffic.',
              'A switch is basically an observing device — it observes every incoming frame and learns from it.',
              'A switch can perform error checking, since every switch port has buffer memory for checking headers (errors).',
            ]
          },
          { type: 'heading', text: 'Non-manageable switches' },
          {
            type: 'bullets', items: [
              'Non-manageable/non-configurable.',
              'No console port.',
              'Provide basic switching function (forwarding frames inside the network).',
              'Lower price — ideal for small office/home network environments.',
            ]
          },
          { type: 'heading', text: 'Manageable switches' },
          {
            type: 'bullets', items: [
              'Can be configured and managed; console port is present.',
              'Provide switch functionality and more; ideal for large enterprise environments; higher price.',
            ]
          },
          { type: 'heading', text: 'L2 switches vs. L3 switches (MLS)' },
          {
            type: 'bullets', items: [
              'L2 switches: operate in the Data-Link layer, forward frames between devices based only on the MAC table, and can only check Layer 2 headers.',
              'L3 switches (also called MLS — Multi-Layer Switch): provide both L2 and L3 functionality, meaning they can perform switching and routing.',
              'An L3 switch forwards frames based on the MAC table after checking the L2 header, and can also forward packets based on the routing table after checking the L3 header.',
              'Routing is disabled by default on an L3 switch.',
            ]
          },
          { type: 'heading', text: 'ASIC (Application Specific Integrated Circuit)' },
          { type: 'paragraph', text: 'Responsible for high-speed data traffic forwarding in switches — a special hardware circuit that helps switches handle high volumes of traffic.' },
          { type: 'heading', text: 'Broadcast Domain & Collision Domain in switches' },
          {
            type: 'bullets', items: [
              'Every switch port belongs to a single (shared) broadcast domain.',
              'Every switch port has its own collision domain.',
            ]
          },
        ],
        quickReference: [
          { label: 'Switch layer', value: 'Layer 2 (Data-Link)' },
          { label: 'CAM table stores', value: 'MAC, port, learning type, VLAN/WLAN' },
          { label: 'MLS', value: 'Multi-Layer Switch = L2 + L3, routing off by default' },
          { label: 'Collision domain (switch)', value: 'Per-port' },
          { label: 'Broadcast domain (switch)', value: 'Shared across ports' },
        ],
        diagrams: [
          { src: '/diagrams/int.png', alt: 'Interface buffer memory and frame checking on a switch port', caption: 'Interface buffer memory — error checking before forwarding' },
          { src: '/diagrams/sw.png', alt: 'Types of switches tree — manageable, non-manageable, L2, L3/MLS', caption: 'Types of switches' },
          { src: '/diagrams/sww.png', alt: 'Switch collision domains per port', caption: 'Switch collision domains — one per port' },
        ],
      },
      {
        slug: 'spanning-tree-protocol-stp',
        title: 'Spanning Tree Protocol (STP)',
        description: 'STP is a technology in switches that prevents traffic looping by calculating and disabling redundant paths.',
        blocks: [
          { type: 'heading', text: 'STP' },
          {
            type: 'bullets', items: [
              'A technology in switches to prevent traffic looping.',
              'Enabled by default in switches.',
              'STP performs multiple calculations to find loops in the topology and disables the port to prevent the loop.',
            ]
          },
        ],
        quickReference: [{ label: 'Default state', value: 'Enabled on switches' }, { label: 'Purpose', value: 'Prevent Layer 2 loops' }],
      },
      {
        slug: 'routers-routing-tables-l3-forwarding-decisions',
        title: 'Routers (Routing Tables, L3 forwarding decisions)',
        description: 'A router is a Layer 3 device that connects networks and forwards traffic based on the routing table it maintains.',
        blocks: [
          { type: 'heading', text: 'What a router is' },
          {
            type: 'bullets', items: [
              'A Layer 3 device that operates in the Network layer.',
              'Used for connecting networks and enabling connectivity between networks.',
              'Each router interface is connected to a network.',
            ]
          },
          { type: 'heading', text: 'How routing works' },
          {
            type: 'bullets', items: [
              'When traffic (a packet) comes into the router, it takes a forwarding decision based on the L3 header of the packet.',
              'The router has intelligent forwarding capability because it maintains a routing table.',
              'The routing table contains the best paths (routes) to reach a destination network.',
              'The router forwards traffic based on these available best paths — this process is called routing.',
              'Every router port has its own broadcast domain and its own collision domain.',
            ]
          },
        ],
        quickReference: [
          { label: 'Router layer', value: 'Layer 3 (Network)' },
          { label: 'Decision based on', value: 'Routing table + L3 header' },
          { label: 'Domains per port', value: 'Own broadcast domain + own collision domain' },
        ],
        diagrams: [
          { src: '/diagrams/rlan.png', alt: 'Routers connected to multiple LANs', caption: 'Routers and LANs — each router interface connects to a network' },
        ],
      },
      {
        slug: 'types-of-communication-unicast-multicast-broadcast-anycast',
        title: 'Types of Communication (Unicast, Multicast, Broadcast, Anycast)',
        description: 'Delivery type describes how many receivers should process a transmission — from one-to-one up to one-to-nearest.',
        blocks: [
          { type: 'heading', text: 'Types of communication' },
          {
            type: 'bullets', items: [
              'Unicast — one-to-one communication.',
              'Multicast — one-to-group communication.',
              'Broadcast — one-to-all communication.',
              'Anycast — one-to-nearest communication.',
            ]
          },
          { type: 'paragraph', text: 'In IPv6, broadcasting was completely removed and multicasting is used instead of broadcasting; IPv6 also introduced anycast.' },
        ],
        quickReference: [
          { label: 'Unicast', value: 'One-to-one' },
          { label: 'Multicast', value: 'One-to-group' },
          { label: 'Broadcast', value: 'One-to-all' },
          { label: 'Anycast', value: 'One-to-nearest' },
          { label: 'IPv6 note', value: 'No broadcast — uses multicast + anycast' },
        ],
      },
    ],
  },

  // ─────────────────────────────────────────────────────────────
  // 05 · IP ADDRESSING & SUBNETTING
  // ─────────────────────────────────────────────────────────────
  {
    slug: 'ip-addressing-subnetting', number: '05', title: 'IP Addressing & Subnetting', icon: 'brackets',
    summary: 'ip',
    description: 'Logical addressing, CIDR notation, and the calculations behind efficient networks.',
    subtopics: [
      {
        slug: 'ipv4-vs-ipv6-basics-memory-units',
        title: 'IPv4 vs. IPv6 Basics & Memory Units',
        description: 'An IP address is a logical address assigned to identify each device in the network, with a network side and a host side.',
        blocks: [
          { type: 'heading', text: 'IP Address' },
          {
            type: 'bullets', items: [
              'A logical address assigned by the network administrator/engineer to identify each device in the network.',
              'Every IP address has two sections: the network side (represents the network) and the host side (represents the host device).',
            ]
          },
          { type: 'code', language: 'text', code: '192.168.1.1\n|_______| |\nNetwork   Host side\nside' },
          { type: 'heading', text: 'IPv4' },
          {
            type: 'bullets', items: [
              '32-bit address → 2^32 → about 4 billion addresses.',
              'Written in decimal, split into octets — e.g. 8.8.8.8.',
              'Each octet is 8 bits — e.g. 8 = 00001000.',
            ]
          },
          { type: 'heading', text: 'IPv6' },
          {
            type: 'bullets', items: [
              '128-bit address → 2^128.',
              'Written in hexadecimal — e.g. AD12:1306:1034:0000:1111:2222:3333:4444.',
              'Each field is a nibble (16 bits) — compare to a MAC address, which has 6 fields.',
            ]
          },
        ],
        quickReference: [
          { label: 'IPv4', value: '32-bit, decimal octets, ~4 billion addresses' },
          { label: 'IPv6', value: '128-bit, hexadecimal, 8 fields of 16 bits' },
          { label: '1 Byte', value: '8 bits' },
        ],
        diagrams: [
          { src: '/diagrams/rpc.png', alt: 'Router connecting to 4 PCs', caption: 'Router connecting to 4 PCs' },
          { src: '/diagrams/ip_wide.png', alt: 'IP tree diagram — IPv4 and IPv6', caption: 'IP tree — IPv4 and IPv6' },
        ],
      },
      {
        slug: 'number-system-conversions-hex-to-binary',
        title: 'Number System Conversions (Hexadecimal to Binary)',
        description: 'Binary and hexadecimal are compact ways to represent network values — one hex digit always maps to exactly four binary bits.',
        blocks: [
          { type: 'heading', text: 'Core ideas' },
          { type: 'paragraph', text: 'Binary and hexadecimal are compact ways to represent network values — one hex digit always maps to exactly four binary bits.' },
          {
            type: 'bullets',
            items: [
              'One hexadecimal digit maps exactly to four binary bits (a nibble).',
              'A byte (8 bits) is represented by exactly two hexadecimal digits.',
              'IPv6 addresses are written in hexadecimal for this reason — it is far more compact than writing 128 bits in binary.',
              'Use place values (8-4-2-1 for each nibble) to convert between hex and binary and to validate address fields.',
            ],
          },
          { type: 'heading', text: 'Why it matters' },
          { type: 'paragraph', text: 'CCNA questions often test how this idea behaves in a real network. Focus on the role, the boundary, and what changes when traffic moves to the next layer.' },
        ],
        quickReference: [
          { label: '1 hex digit', value: '4 bits (a nibble)' },
          { label: '1 byte', value: '8 bits = 2 hex digits' },
          { label: 'Place values', value: '8-4-2-1 per nibble' },
        ],
      },
      {
        slug: 'ip-address-classes-a-b-c-d-e-and-default-subnet-masks',
        title: 'IP Address Classes (A, B, C, D, E) and Default Subnet Masks',
        description: 'Classful addressing divides the IPv4 space into five classes, each with a defined range, default mask, and purpose.',
        blocks: [
          { type: 'heading', text: 'Overview of Classful Addressing' },
          {
            type: 'bullets', items: [
              'An IPv4 address is 32 bits long, written as four octets (e.g., 192.168.10.1).',
              'Classful addressing was the original scheme: the class is decided by the first octet (or the leading bits of the first octet).',
              'N = Network bits, H = Host bits. The default subnet mask marks the boundary between them.',
              'Leading bits identify the class: A = 0, B = 10, C = 110, D = 1110, E = 1111.',
              'Classful addressing has been replaced by CIDR / classless addressing (VLSM), but classes are still used for exams, defaults, and general terminology.',
            ]
          },

          { type: 'heading', text: 'Class A' },
          {
            type: 'bullets', items: [
              'Range: 1 – 126 → total range 1.0.0.0 – 126.255.255.255 (first bit is 0).',
              'Structure: N | H | H | H — subnet mask 255.0.0.0 (/8).',
              'Number of networks: 2^7 − 2 = 126 (0 and 127 are reserved).',
              'Usable host IPs per network: 2^24 − 2 = 16,777,214.',
              'Example: 10.1.1.1 → network 10.0.0.0, broadcast 10.255.255.255.',
              '10.0.0.0/8 is a private network (RFC 1918).',
              '127.0.0.0/8 is the Loopback range (127.0.0.1 – 127.255.255.255), used for testing the local TCP/IP stack.',
              '0.0.0.0/8 is reserved (0.0.0.0 means "this host" or the default route).',
              'The rest of Class A is public.',
            ]
          },

          { type: 'heading', text: 'Class B' },
          {
            type: 'bullets', items: [
              'Range: 128 – 191 → total range 128.0.0.0 – 191.255.255.255 (first two bits are 10).',
              'Structure: N | N | H | H — subnet mask 255.255.0.0 (/16).',
              'Number of networks: 2^14 = 16,384.',
              'Usable host IPs per network: 2^16 − 2 = 65,536 − 2 = 65,534.',
              'Example: 150.10.10.10, mask 255.255.0.0.',
              'Example network: 150.10.0.0/16 → network address; hosts 150.10.0.1 – 150.10.255.254; broadcast 150.10.255.255.',
              'Private range: 172.16.0.0 – 172.31.255.255 (172.16.0.0/12).',
              'APIPA (link-local) range: 169.254.0.0/16, self-assigned when no DHCP server responds.',
            ]
          },

          { type: 'heading', text: 'Class C' },
          {
            type: 'bullets', items: [
              'Range: 192 – 223 → total range 192.0.0.0 – 223.255.255.255 (first three bits are 110).',
              'Structure: N | N | N | H — subnet mask 255.255.255.0 (/24).',
              'Number of networks: 2^21 = 2,097,152.',
              'Usable host IPs per network: 2^8 − 2 = 256 − 2 = 254.',
              'Example: 192.168.10.0/24 → network address; hosts 192.168.10.1 – 192.168.10.254; broadcast 192.168.10.255.',
              'Private range: 192.168.0.0 – 192.168.255.255 (192.168.0.0/16).',
              'Most common class for small LANs, home networks, and offices.',
            ]
          },

          { type: 'heading', text: 'Class D' },
          {
            type: 'bullets', items: [
              'Reserved for multicasting purposes.',
              'Range: 224 – 239 → total range 224.0.0.0 – 239.255.255.255 (first four bits are 1110, i.e. 224.0.0.0/4).',
              'No network address, broadcast address, usable IP address, or subnet mask in this range — each IP represents a multicast group.',
              'Used as a destination address only; it is never assigned to a host interface as a source address.',
              'Well-known examples: 224.0.0.1 (all hosts), 224.0.0.2 (all routers), 224.0.0.5 / 224.0.0.6 (OSPF), 224.0.0.9 (RIPv2), 224.0.0.10 (EIGRP).',
            ]
          },

          { type: 'heading', text: 'Class E' },
          {
            type: 'bullets', items: [
              'Reserved for scientific, experimental, and research purposes.',
              'Range: 240 – 255 → total range 240.0.0.0 – 255.255.255.255 (first four bits are 1111).',
              'No network address, no broadcast address, no usable IP, no subnetting, and no subnet mask.',
              '255.255.255.255 is the limited broadcast address (sent to all hosts on the local network, not forwarded by routers).',
              'Not used on the public internet and not supported for normal host assignment.',
            ]
          },

          { type: 'heading', text: 'Private vs Public Address Ranges (RFC 1918)' },
          {
            type: 'bullets', items: [
              'Class A private: 10.0.0.0 – 10.255.255.255 (10.0.0.0/8).',
              'Class B private: 172.16.0.0 – 172.31.255.255 (172.16.0.0/12).',
              'Class C private: 192.168.0.0 – 192.168.255.255 (192.168.0.0/16).',
              'Private addresses are not routable on the internet; NAT is used to translate them to public addresses.',
              'All other unicast addresses in Classes A, B, and C are public.',
            ]
          },

          { type: 'heading', text: 'Special Reserved Addresses' },
          {
            type: 'bullets', items: [
              '0.0.0.0 — default route / unspecified address.',
              '127.0.0.0/8 — loopback.',
              '169.254.0.0/16 — APIPA / link-local.',
              '255.255.255.255 — limited broadcast.',
              'Network address — all host bits set to 0 (identifies the network).',
              'Broadcast address — all host bits set to 1 (reaches every host in the network).',
            ]
          },

          { type: 'heading', text: 'Key Points to Remember' },
          {
            type: 'bullets', items: [
              'Only Classes A, B, and C are used for normal host (unicast) addressing.',
              'Usable hosts formula: 2^H − 2 (subtract the network and broadcast addresses).',
              'The first octet decides the class: 1–126 = A, 128–191 = B, 192–223 = C, 224–239 = D, 240–255 = E.',
              '127 is skipped between Class A and Class B because it is reserved for loopback.',
              'Classful addressing wasted many addresses, which led to subnetting, VLSM, CIDR, and NAT.',
            ]
          },
        ],
        quickReference: [
          { label: 'Class A', value: '1–126 · /8 · 255.0.0.0 · 126 networks · 16,777,214 hosts' },
          { label: 'Class B', value: '128–191 · /16 · 255.255.0.0 · 16,384 networks · 65,534 hosts' },
          { label: 'Class C', value: '192–223 · /24 · 255.255.255.0 · 2,097,152 networks · 254 hosts' },
          { label: 'Class D', value: '224–239 · Multicast, no mask' },
          { label: 'Class E', value: '240–255 · Research, no mask' },
          { label: 'Leading Bits', value: 'A = 0 · B = 10 · C = 110 · D = 1110 · E = 1111' },
          { label: 'Private Ranges', value: '10.0.0.0/8 · 172.16.0.0/12 · 192.168.0.0/16' },
          { label: 'Special', value: '127.0.0.0/8 loopback · 169.254.0.0/16 APIPA' },
        ],
      },
      {
        slug: 'public-vs-private-ip-addresses',
        title: 'Public vs. Private IP Addresses',
        description: 'Private networks were created for private users to communicate in a private environment (LAN), separate from public/globally routable addresses.',
        blocks: [
          { type: 'paragraph', text: 'Private networks are used by private users for private communication in a private environment (LAN).' },
          { type: 'heading', text: 'Worked example — private Class C network' },
          { type: 'code', language: 'text', code: '192.168.10.0/24 -> Network Address\n192.168.10.1   }\n192.168.10.254 } Host Range\n192.168.10.255 -> Broadcast Address' },
          { type: 'paragraph', text: 'Usable host IP addresses: 2^8 − 2 = 256 − 2 = 254.' },
        ],
        quickReference: [
          { label: 'Private (Class A)', value: '10.0.0.0/8' },
          { label: 'Private (Class C example)', value: '192.168.10.0/24' },
          { label: 'Usable hosts /24', value: '254' },
        ],
      },
      {
        slug: 'special-addresses-loopback',
        title: 'Special Addresses (Loopback)',
        description: 'The 127.0.0.0/8 range is reserved as the Class A loopback address, used by a device to test itself.',
        blocks: [
          {
            type: 'bullets', items: [
              '127.0.0.0/8 → Loopback Address.',
              'Range: 127.0.0.1 – 127.255.255.255.',
              'This range falls inside Class A (10.0.0.0/8 is private, 127.0.0.0/8 is loopback, the rest of Class A is public).',
            ]
          },
        ],
        quickReference: [{ label: 'Loopback range', value: '127.0.0.0/8' }, { label: 'Common address', value: '127.0.0.1' }],
      },
      {
        slug: 'iana-internet-assigned-numbers-authority-hierarchy',
        title: 'IANA (Internet Assigned Numbers Authority) Hierarchy',
        description: 'IANA coordinates global IP address, ASN, and protocol parameter allocations, delegating large blocks down through regional and local registries.',
        blocks: [
          { type: 'heading', text: 'What IANA does' },
          { type: 'paragraph', text: 'IANA (Internet Assigned Numbers Authority) coordinates global IP address, ASN, and protocol parameter allocations, delegating large blocks down through regional and local registries.' },

          { type: 'heading', text: 'How allocation flows' },
          {
            type: 'bullets', items: [
              'IANA allocates large address blocks to Regional Internet Registries (RIRs).',
              'RIRs allocate address space to ISPs and organizations within their regions.',
              'This hierarchy is why address classes and private ranges are globally consistent — allocation flows top-down from IANA.',
            ]
          },

          { type: 'heading', text: 'Quick check' },
          {
            type: 'bullets', items: [
              'IANA sits at the very top — it decides which big blocks go where.',
              'RIRs sit below IANA — they hand out smaller chunks to ISPs and organizations.',
              'ISPs then hand out even smaller blocks to end customers.',
            ]
          },
        ],
        quickReference: [
          { label: 'IANA', value: 'Top-level global allocation authority' },
          { label: 'RIR', value: 'Regional Internet Registry — receives blocks from IANA' },
          { label: 'Flow', value: 'IANA → RIR → ISP → customer' },
        ],
        diagrams: [
          { src: '/diagrams/iana_wide.png', alt: 'IANA hierarchy tree', caption: 'IANA hierarchy — top-down allocation' },
        ],
      },
      {
        slug: 'subnetting-concepts-flsm-vs-vlsm',
        title: 'Subnetting Concepts (FLSM vs. VLSM)',
        description: 'Subnetting divides bigger networks into smaller networks as per requirement, either in equal blocks (FLSM) or variable blocks (VLSM).',
        blocks: [
          { type: 'heading', text: 'What subnetting is' },
          { type: 'paragraph', text: 'Subnetting is the concept of dividing bigger networks into smaller networks as per requirement. It helps avoid IP address wastage and shortage problems.' },
          { type: 'heading', text: '1. FLSM (Fixed Length Subnet Mask)' },
          { type: 'paragraph', text: 'Subnets the network into equal block sizes.' },
          { type: 'code', language: 'text', code: 'FLSM of Class C, /25:\n128 64 32 16 8 4 2 1\n/25 = 11111111.11111111.11111111.10000000 = 255.255.255.128' },
          { type: 'heading', text: '2. VLSM (Variable Length Subnet Mask)' },
          { type: 'paragraph', text: 'Subnets the network into variable block sizes as per actual host requirement, avoiding the waste that FLSM causes when subnet needs differ in size.' },
          { type: 'heading', text: 'Bits-to-hosts reference (powers of two)' },
          {
            type: 'table', headers: ['Host bits', 'Addresses', 'Class C prefix', 'Class B prefix', 'Class A prefix'], rows: [
              ['1', '2', '/31', '', ''],
              ['2', '4', '/30', '', ''],
              ['3', '8', '/29', '', ''],
              ['4', '16', '/28', '', ''],
              ['5', '32', '/27', '', ''],
              ['6', '64', '/26', '', ''],
              ['7', '128', '/25', '', ''],
              ['8', '256', '/24 (Class C)', '/16 (Class B, 65536)', '/8 (Class A, 16777216)'],
            ]
          },
          { type: 'paragraph', text: 'Class boundary structure: Class A = N|H|H|H, Class B = N|N|H|H, Class C = N|N|N|H (network-bit boundaries fall at /8, /16, /24, with the next octet giving /9, /17, /25 and so on).' },
        ],
        quickReference: [
          { label: 'FLSM', value: 'Equal-size subnets' },
          { label: 'VLSM', value: 'Variable-size subnets, matched to need' },
          { label: '/25 mask', value: '255.255.255.128' },
        ],
        diagrams: [
          { src: '/diagrams/flsm.png', alt: 'FLSM /26 pie chart — equal-sized subnets', caption: 'FLSM /26 — equal-sized subnets' },
          { src: '/diagrams/vlsm.png', alt: 'VLSM pie chart — variable-sized subnets', caption: 'VLSM — variable-sized subnets' },
        ],
      },
      {
        slug: 'subnetting-calculations',
        title: 'Subnetting Calculations',
        description: 'Turn an IPv4 address and prefix into the exact boundaries of its subnet — network address, host range, and broadcast address.',
        blocks: [
          { type: 'heading', text: 'The repeatable method' },
          { type: 'paragraph', text: 'Find the interesting octet from the subnet mask, calculate the block size, then locate the address inside that block. The calculator below follows the same binary logic without requiring manual conversion.' },
          { type: 'bullets', items: ['Network address: all host bits set to 0.', 'Broadcast address: all host bits set to 1.', 'Usable hosts exclude network and broadcast addresses for ordinary subnets.', 'Block size is 256 minus the mask value in the interesting octet.'] },
          { type: 'code', language: 'text', code: '/26 → 255.255.255.192 → block size 64\n10.20.30.77 belongs to 10.20.30.64/26\nUsable range: 10.20.30.65 – 10.20.30.126' },
          { type: 'heading', text: 'Worked example' },
          { type: 'table', headers: ['CIDR', 'Block size', 'Usable hosts'], rows: [['/24', '256', '254'], ['/25', '128', '126'], ['/26', '64', '62'], ['/28', '16', '14']] },
          { type: 'heading', text: 'Worked example — 192.168.10.0/24 as /28 (16 blocks of 16)' },
          { type: 'paragraph', text: '256 / 16 = 16 blocks. Each block: first address = network, last address = broadcast, everything between = host range.' },
          {
            type: 'table', headers: ['Block', 'Network', 'Host Range', 'Broadcast'], rows: [
              ['N1', '0', '1 – 14', '15'],
              ['N2', '16', '17 – 30', '31'],
              ['N3', '32', '33 – 46', '47'],
              ['N4', '48', '49 – 62', '63'],
              ['N5', '64', '65 – 78', '79'],
              ['N6', '80', '81 – 94', '95'],
              ['N7', '96', '97 – 110', '111'],
              ['N8', '112', '113 – 126', '127'],
              ['N9', '128', '129 – 142', '143'],
              ['N10', '144', '145 – 158', '159'],
              ['N11', '160', '161 – 174', '175'],
              ['N12', '176', '177 – 190', '191'],
              ['N13', '192', '193 – 206', '207'],
              ['N14', '208', '209 – 222', '223'],
              ['N15', '224', '225 – 238', '239'],
              ['N16', '240', '241 – 254', '255'],
            ]
          },
          { type: 'heading', text: 'Worked example — 192.168.1.0/24 split into 4 × /26 (block size 64)' },
          { type: 'paragraph', text: 'Requirement: 35 PCs (N1), 40 PCs (N2), 50 PCs (N3), 45 PCs (N4). Mask: 255.255.255.192.' },
          {
            type: 'table', headers: ['Block', 'Network', 'Host Range', 'Broadcast'], rows: [
              ['N1 (64)', '0', '1 – 62', '63'],
              ['N2 (64)', '64', '65 – 126', '127'],
              ['N3 (64)', '128', '129 – 190', '191'],
              ['N4 (64)', '192', '193 – 254', '255'],
            ]
          },
          { type: 'heading', text: 'Worked example — 192.168.10.0/24 split into 2 × /25 (block size 128)' },
          { type: 'paragraph', text: 'Requirement: 100 PCs (N1), 80 PCs (N2). Mask: 255.255.255.128.' },
          {
            type: 'table', headers: ['Block', 'Network', 'First IP', 'Last IP', 'Broadcast'], rows: [
              ['N1 (128)', '0', '1', '126', '127'],
              ['N2 (128)', '128', '129', '254', '255'],
            ]
          },
          { type: 'heading', text: 'Homework (practice these)' },
          {
            type: 'bullets', items: [
              '192.168.101.0/24 — subnet for 10 PCs, 8 PCs, 12 PCs, 14 PCs.',
              '192.168.60.0/24 — subnet for 5 PCs, 4 PCs, 3 PCs.',
            ]
          },
        ],
        quickReference: [
          { label: 'Usable hosts', value: '2^(32 − prefix) − 2' },
          { label: 'Network', value: 'IP AND subnet mask' },
          { label: 'Broadcast', value: 'Network OR inverse mask' },
          { label: '/28 block size', value: '16 (256 ÷ 16 blocks)' },
          { label: '/26 block size', value: '64' },
          { label: '/25 block size', value: '128' },
        ],
        diagrams: [
          { src: '/diagrams/c1.png', alt: 'Circle divided into 16 slices', caption: '192.168.10.0/24 divided into 16 × /28' },
          { src: '/diagrams/c2.png', alt: 'Circle divided into 4 quarters labeled 64', caption: '192.168.1.0/24 split into 4 × /26 (block size 64)' },
          { src: '/diagrams/c3.png', alt: 'Circle divided in half, labeled 128 and 128', caption: '192.168.10.0/24 split into 2 × /25 (block size 128)' },
        ],
      },
    ],
  },
  // ─────────────────────────────────────────────────────────────
  // 06 · TRANSPORT LAYER PROTOCOLS AND PORTS
  // ─────────────────────────────────────────────────────────────

  {
    slug: 'transport-layer-protocols-ports',
    number: '06',
    title: 'Transport Layer Protocols & Ports',
    icon: 'plug',
    summary: 'transport',
    description: 'TCP and UDP behavior, the three-way handshake, TCP flags, and how port numbers identify services.',
    subtopics: [
      {
        slug: 'packet-structure-mtu-mss-negotiation',
        title: 'Packet Structure & MTU/MSS negotiation',
        description: 'MSS is the usable payload size once headers are subtracted from the MTU, and it gets negotiated during the TCP handshake.',
        blocks: [
          { type: 'heading', text: 'MTU vs. MSS' },
          { type: 'paragraph', text: 'During the TCP handshake, both devices negotiate the MTU and settle on the MSS (Maximum Segment Size) supported by both.' },
          { type: 'heading', text: 'Worked example' },
          { type: 'paragraph', text: 'Q: A client has a 1500 MTU and is communicating over the internet — what MTU is actually used for this communication?' },
          { type: 'paragraph', text: 'A: 1400. During the TCP handshake, both sides negotiate the MTU and settle on the MSS supported by both devices. Here, 1360 is the supported MSS, so the effective MTU used is 1400.' },
        ],
        quickReference: [{ label: 'MSS', value: 'Usable payload after subtracting headers from MTU' }],
        diagrams: [
          { src: '/diagrams/tmtu_wide.png', alt: 'Packet structure and MTU', caption: 'Packet structure — MTU and MSS' },
          { src: '/diagrams/ttcp_wide.png', alt: 'TCP handshake attributes table', caption: 'TCP handshake attributes' },
        ],
      },
      {
        slug: 'tcp-vs-udp-characteristics',
        title: 'TCP vs. UDP characteristics',
        description: 'UDP is fast and connectionless with no guarantees; TCP is slower but reliable, ordered, and connection-oriented.',
        blocks: [
          { type: 'heading', text: 'UDP' },
          { type: 'bullets', items: ['Not secure', 'Connectionless', 'Fast', 'No guarantee of delivery', 'Used by real-time applications', 'No flow control', 'No packet reorder', '8 bytes header', 'No acknowledgement', 'No handshake', 'Example protocols: TFTP, RTP, RTCP, DHCP', 'No reliability', 'Basic error checking'] },
          { type: 'heading', text: 'TCP' },
          { type: 'bullets', items: ['Secure', 'Connection-oriented', 'Slow', 'Guaranteed delivery', 'Used by critical applications', 'Flow control mechanism', 'Packet reorder', '20 bytes header minimum', 'Acknowledgement mechanism', 'Handshake mechanism', 'Example protocols: HTTP, HTTPS, FTP, SMTP', 'Provides reliability', 'Advanced error checking'] },
        ],
        quickReference: [{ label: 'UDP header', value: '8 bytes' }, { label: 'TCP header', value: '20 bytes minimum' }],
      },
      {
        slug: 'tcp-handshakes-3-way-4-way',
        title: 'TCP Handshakes (3-way for connection establishment, 4-way for termination)',
        description: 'TCP is connection-oriented, so a three-way handshake establishes the connection before data flows, a four-way handshake tears it down, and a sliding window controls how much data may be in flight in between.',
        blocks: [
          // ───────────── Why a handshake ─────────────
          { type: 'heading', text: 'Why TCP needs a handshake' },
          { type: 'paragraph', text: 'TCP is a connection-oriented protocol, which means a condition (connection) must be in place before sending TCP traffic. The three-way handshake ensures this connection exists before any traffic is sent.' },
          { type: 'paragraph', text: 'TCP works at the transport layer (Layer 4) and gives applications a reliable, ordered, error-checked stream of bytes. To do that, both hosts keep state about the conversation: starting sequence numbers, window sizes, timers and buffers. The handshake is how both ends agree on that state and confirm that the other side is reachable and ready.' },
          { type: 'paragraph', text: 'UDP is connectionless — there is no need for any connection to be in place before sending UDP traffic.' },





          // ───────────── Three-way handshake ─────────────
          { type: 'heading', text: 'Three-way handshake' },
          { type: 'paragraph', text: 'The host that starts the connection is the client (active open). The host that waits for connections is the server (passive open), which is already listening on a port. Three segments are exchanged: SYN, SYN-ACK, ACK.' },
          {
            type: 'code', language: 'text', code: `   Client                                           Server
   (CLOSED)                                         (LISTEN)
      |                                                |
      |  1) SYN            seq=1000                    |
      | ---------------------------------------------> |   server: SYN-RECEIVED
      |    client: SYN-SENT                            |
      |                                                |
      |  2) SYN, ACK       seq=5000  ack=1001          |
      | <--------------------------------------------- |
      |                                                |
      |  3) ACK            seq=1001  ack=5001          |
      | ---------------------------------------------> |
      |                                                |
   (ESTABLISHED)                                   (ESTABLISHED)
      |  ======== data can now flow both ways ======== |` },
          {
            type: 'table', headers: ['Step', 'Direction', 'Flags', 'Example numbers', 'What it means'], rows: [
              ['1', 'Client → Server', 'SYN', 'seq=1000', 'I want to connect. My first sequence number is 1000. Here are my options: MSS, window scale, SACK.'],
              ['2', 'Server → Client', 'SYN, ACK', 'seq=5000, ack=1001', 'I got your SYN and expect byte 1001 next. My own first sequence number is 5000. Here are my options.'],
              ['3', 'Client → Server', 'ACK', 'seq=1001, ack=5001', 'I got your SYN and expect byte 5001 next. The connection is open.'],
            ]
          },
          {
            type: 'bullets', items: [
              'A SYN uses up one sequence number even though it carries no data, which is why the ACK for seq=1000 is ack=1001.',
              'Each side picks its own initial sequence number (ISN). Modern systems choose it unpredictably so that attackers cannot easily guess it.',
              'The third segment (the final ACK) is allowed to carry data, so the client can start sending straight away.',
              'Options such as MSS, window scale, SACK permitted and timestamps are exchanged only in the SYN and SYN-ACK segments. If one side leaves an option out, it is not used for the connection.',
              'After step 3 both sides are in the ESTABLISHED state and either side may send data.',
            ]
          },
          { type: 'heading', text: 'Why three steps and not two?' },
          {
            type: 'bullets', items: [
              'Both directions need their own sequence number, and each one must be confirmed. That is four messages in theory: SYN, ACK, SYN, ACK. The middle two are combined into one SYN-ACK segment, which gives three.',
              'It protects against old, delayed SYN segments from an earlier connection. Without the final ACK, the server could open a connection nobody asked for.',
              'It proves both directions work. The server learns the client can receive (it answered the SYN-ACK), and the client learns the server can receive and reply.',
            ]
          },
          { type: 'heading', text: 'TCP states during connection establishment' },
          {
            type: 'table', headers: ['State', 'Side', 'Meaning'], rows: [
              ['CLOSED', 'Both', 'No connection exists.'],
              ['LISTEN', 'Server', 'Waiting for an incoming SYN on a port.'],
              ['SYN-SENT', 'Client', 'SYN sent, waiting for the SYN-ACK.'],
              ['SYN-RECEIVED', 'Server', 'SYN received and SYN-ACK sent, waiting for the final ACK.'],
              ['ESTABLISHED', 'Both', 'Handshake complete. Data can flow.'],
            ]
          },



          // ───────────── Four-way handshake ─────────────
          { type: 'heading', text: 'Four-way handshake (termination)' },
          { type: 'paragraph', text: 'A TCP connection is full-duplex: data flows independently in each direction. Each direction has to be closed on its own, which takes one FIN and one ACK per direction. That is four segments. Either side can start the close; the side that sends the first FIN is the active closer.' },
          { type: 'code', language: 'text', code: '1st FIN → 1st ACK → 2nd FIN → 2nd ACK' },
          {
            type: 'code', language: 'text', code: `   Client (active closer)                           Server (passive closer)
   (ESTABLISHED)                                    (ESTABLISHED)
      |                                                |
      |  1) FIN, ACK      seq=x                        |
      | ---------------------------------------------> |
      |    FIN-WAIT-1                                  |   CLOSE-WAIT
      |                                                |
      |  2) ACK           ack=x+1                      |
      | <--------------------------------------------- |
      |    FIN-WAIT-2                                  |   (server may still send data)
      |                                                |
      |  3) FIN, ACK      seq=y                        |
      | <--------------------------------------------- |
      |                                                |   LAST-ACK
      |  4) ACK           ack=y+1                      |
      | ---------------------------------------------> |
      |    TIME-WAIT (2 x MSL)                         |   CLOSED
      |    CLOSED                                      |` },
          {
            type: 'table', headers: ['Step', 'Direction', 'Flags', 'Meaning', 'State after'], rows: [
              ['1', 'Active closer → Passive', 'FIN', 'I have no more data to send.', 'Active: FIN-WAIT-1. Passive: CLOSE-WAIT'],
              ['2', 'Passive → Active', 'ACK', 'I got your FIN. (My side can still send data.)', 'Active: FIN-WAIT-2'],
              ['3', 'Passive → Active', 'FIN', 'I am also finished sending.', 'Passive: LAST-ACK'],
              ['4', 'Active → Passive', 'ACK', 'I got your FIN. The connection is closed.', 'Active: TIME-WAIT then CLOSED. Passive: CLOSED'],
            ]
          },
          {
            type: 'bullets', items: [
              'A FIN uses up one sequence number, so the ACK for a FIN is the FIN sequence number plus 1.',
              'Half-close: after step 2, the passive side may keep sending data until it is ready to send its own FIN. The closed direction is finished, the other is still open.',
              'Steps 2 and 3 are often combined into a single FIN-ACK segment when the passive side has nothing left to send. The close then takes three segments instead of four.',
              'TIME-WAIT: the active closer waits twice the maximum segment lifetime (2 x MSL) before it reaches CLOSED. This makes sure the last ACK arrives (if it is lost, the passive side resends its FIN) and lets stray old segments die out. RFC 793 suggests a MSL of 2 minutes, while Linux uses a fixed 60 seconds.',
              'Simultaneous close: if both sides send FIN at the same moment, both pass through the CLOSING state and then TIME-WAIT.',
              'RST is the abrupt alternative: one segment ends the connection immediately and the receiver discards its state.',
            ]
          },


          // ───────────── Windowing ─────────────
          { type: 'heading', text: 'Windowing: how TCP controls the flow of data' },
          { type: 'paragraph', text: 'Two problems appear once a connection is open. First, a fast sender can overwhelm a slow receiver and overflow its buffer. Second, if the sender transmitted one segment and then waited for its ACK every time (stop-and-wait), most of the time would be spent idle, especially on long links.' },
          { type: 'paragraph', text: 'Windowing solves both. The window is the amount of data, in bytes, that a sender is allowed to transmit before it must stop and wait for an acknowledgment. Several segments can be in flight at once, and the receiver controls how large the window is.' },
          {
            type: 'bullets', items: [
              'The Window size field in every TCP header tells the other side how many more bytes this host can accept right now. It reflects the free space in the receive buffer. This value is the receive window (rwnd).',
              'Each side advertises its own window, so the two directions are controlled independently.',
              'The ACK number and the window work together: the sender may transmit bytes from the ACK number up to ACK number + window − 1.',
              'This mechanism is called flow control. It protects the receiver. (Protecting the network is a different job, covered under congestion control below.)',
            ]
          },
          { type: 'heading', text: 'The sliding window' },
          { type: 'paragraph', text: 'At any moment the sender sees its data stream in four groups. The window covers the middle two groups, and it slides to the right every time new acknowledgments arrive.' },
          {
            type: 'bullets', items: [
              'Sent and acknowledged: finished. The sender can free that memory.',
              'Sent but not yet acknowledged: in flight. Must be kept in case it needs to be resent.',
              'Not yet sent, but allowed: still inside the window, can be sent immediately.',
              'Not yet sent and not allowed: beyond the window, must wait.',
            ]
          },

          { type: 'heading', text: 'Worked example: window shrinks, hits zero, then reopens' },
          { type: 'paragraph', text: 'Segment size (MSS) is 1000 bytes and the receiver first advertises a window of 3000 bytes. Sequence numbers are counted from byte 1 to keep the numbers small.' },
          {
            type: 'table', headers: ['Step', 'What happens', 'Unacknowledged bytes', 'Sender may send up to'], rows: [
              ['1', 'Sender transmits segments 1 – 3 (bytes 1 – 3000).', '3000', 'Byte 3000. The window is full, so the sender waits.'],
              ['2', 'ACK 1001, window 3000. Segment 1 is confirmed, so the sender sends segment 4.', '3000', 'Byte 4000'],
              ['3', 'ACK 2001, window 3000. Sender sends segment 5.', '3000', 'Byte 5000'],
              ['4', 'ACK 3001, window 2000. The receiving application is slow, so the buffer is filling up and the advertised window shrinks.', '2000', 'Byte 5000. Nothing new can be sent.'],
              ['5', 'ACK 5001, window 0. The receive buffer is full.', '0', 'Nothing. Zero window: the sender stops.'],
              ['6', 'The application reads data. Receiver sends a window update: ACK 5001, window 4000.', '0, then 4000 after sending', 'Byte 9000. The sender sends segments 6 – 9.'],
            ]
          },
          {
            type: 'bullets', items: [
              'The window can grow or shrink during a connection. The receiver is in charge of it.',
              'More ACKs let the window slide forward. A smaller advertised window slows the sender down.',
              'A window of 0 means stop. The sender must not send data (except tiny probes, below) until the window reopens.',
            ]
          },





        ],
        quickReference: [
          { label: 'Establish', value: '3-way handshake (SYN, SYN-ACK, ACK)' },
          { label: 'Terminate', value: '4-way handshake (FIN, ACK, FIN, ACK)' },
          { label: 'ACK number', value: 'Next byte expected. SYN and FIN each use one sequence number.' },
          { label: 'Window', value: 'Receiver advertises free buffer space. 16 bits = 65,535 bytes max' },
          { label: 'Window scale', value: 'Shift 0 – 14, set in SYN. Max about 1 GiB' },
          { label: 'Throughput limit', value: 'Window size ÷ round-trip time' },
        ],

      },

      {
        slug: 'tcp-flags-syn-ack-fin-psh-urg-rst',
        title: 'TCP Flags (SYN, ACK, FIN, PSH, URG, RST)',
        description: 'TCP flags signal connection state and intent — from establishing a connection (SYN) to forcefully resetting it (RST).',
        blocks: [
          { type: 'heading', text: 'SYN (Synchronization)' },
          { type: 'paragraph', text: 'Used to establish a connection between two devices. The client sends a TCP packet with the SYN flag enabled to the destination, indicating it wants to establish a TCP connection.' },
          { type: 'heading', text: 'ACK (Acknowledgement)' },
          { type: 'paragraph', text: 'Used to acknowledge a TCP packet. When a device receives a packet with ACK enabled, the packet was received successfully — ensuring reliable communication.' },
          { type: 'heading', text: 'FIN (Finish)' },
          { type: 'paragraph', text: 'Used to terminate a TCP connection. A device sends a packet with FIN enabled to indicate it has no more data to send and wants to close the connection.' },
          { type: 'heading', text: 'PSH (Push)' },
          { type: 'paragraph', text: 'Used to forward a data packet out of the TCP queue to its application immediately, based on the sequence number.' },
          { type: 'heading', text: 'URG (Urgent)' },
          { type: 'paragraph', text: 'Indicates the presence of an urgent packet in the TCP queue. Such a packet is forwarded to the application immediately, without waiting for its turn based on sequence number. Used to send signals during communication — example: Ctrl+C.' },
          { type: 'heading', text: 'RST (Reset)' },
          { type: 'paragraph', text: 'Used to forcefully terminate a TCP connection without a handshake process. Used in situations like:' },
          { type: 'bullets', items: ['Unreliable TCP connection', 'Too many packet retransmissions', 'Too many out-of-order packets', 'Too many corrupted packets', 'Too many packet drops', 'Too much delay during data transmission, intentionally'] },
        ],
        quickReference: [
          { label: 'SYN', value: 'Establish connection' },
          { label: 'ACK', value: 'Acknowledge receipt' },
          { label: 'FIN', value: 'Graceful termination' },
          { label: 'RST', value: 'Forceful termination, no handshake' },
        ],
        diagrams: [
          { src: '/diagrams/tcpflags_wide.png', alt: 'TCP header flags — SYN, ACK, FIN, PSH, URG, RST', caption: 'TCP header flags — SYN, ACK, FIN, PSH, URG, RST' },
        ],
      },
      {
        slug: 'protocol-numbers-and-port-ranges-well-known-registered-ephemeral',
        title: 'Protocol Numbers and Port Ranges (Well-known, Registered, Ephemeral)',
        description: 'A protocol number identifies the transport protocol itself, while a 16-bit port number identifies the application/service on top of it.',
        blocks: [
          { type: 'heading', text: 'Protocol number' },
          { type: 'paragraph', text: 'The protocol number represents the protocol.' },
          { type: 'table', headers: ['Protocol', 'Number'], rows: [['TCP', '6'], ['UDP', '17'], ['ICMP', '1'], ['IGMP', '2']] },
          { type: 'heading', text: 'Port number' },
          { type: 'paragraph', text: 'The port number represents the application layer protocol/service. It is a 16-bit number (0 – 65535).' },
          {
            type: 'table', headers: ['Range', 'Category', 'Example'], rows: [
              ['0 – 1023', 'Well-known port numbers', 'HTTP = 80'],
              ['1024 – 49151', 'Registered port numbers', 'MySQL = 3306, RDP = 3389'],
              ['49152 – 65535', 'Ephemeral port numbers', 'Unused/dynamically assigned'],
            ]
          },
        ],
        quickReference: [
          { label: 'TCP / UDP', value: 'Protocol 6 / 17' },
          { label: 'Well-known ports', value: '0 – 1023' },
          { label: 'Registered ports', value: '1024 – 49151' },
          { label: 'Ephemeral ports', value: '49152 – 65535' },
        ],
        diagrams: [
          { src: '/diagrams/tcpudp_wide.png', alt: 'Protocol numbers and port ranges for TCP/UDP', caption: 'Protocol numbers & port ranges' },
        ],
      },
    ],
  },
  // ─────────────────────────────────────────────────────────────
  // 07 · ROUTER FUNDAMENTALS AND CLI
  // ─────────────────────────────────────────────────────────────


  {
    slug: 'router-fundamentals-cli',
    number: '07',
    title: 'Router Fundamentals & CLI',
    icon: 'terminal',
    summary: 'router',
    description: 'Router memory, the boot process, interfaces and lines, and the CLI modes and commands used to configure a device.',
    subtopics: [
      {
        slug: 'router-memory-types-rom-ram-nvram-flash',
        title: 'Router Memory Types (ROM, RAM, NVRAM, Flash) and their specific contents',
        description: 'Cisco switches and routers have four types of memory, each holding a different piece of the device\'s configuration or software.',
        blocks: [
          { type: 'heading', text: 'Types of memory' },
          {
            type: 'table', headers: ['Memory', 'Contents'], rows: [
              ['ROM (Read Only Memory)', 'Bootstrap program / ROM Monitor (ROMMON)'],
              ['RAM (Random Access Memory)', 'Running-Config — the currently running configuration'],
              ['NVRAM (Non-Volatile RAM)', 'Startup-Config — the saved configuration of the device'],
              ['FLASH', 'Cisco IOS (Internetwork Operating System) — the operating system'],
            ]
          },
        ],
        quickReference: [
          { label: 'ROM', value: 'ROMMON bootstrap' },
          { label: 'RAM', value: 'Running-config' },
          { label: 'NVRAM', value: 'Startup-config' },
          { label: 'Flash', value: 'IOS' },
        ],
      },
      {
        slug: 'cisco-booting-sequence-post-bootstrap-ios-loading-configuration-loading',
        title: 'Cisco Booting Sequence (POST, Bootstrap, IOS loading, Configuration loading)',
        description: 'On power-up, a Cisco device runs a hardware self-test, loads the IOS from Flash, then loads its configuration — falling back to a TFTP request or an unconfigured state if either step fails.',
        blocks: [
          {
            type: 'bullets', items: [
              'Step 1: Device is powered on.',
              'Step 2: The bootstrap program (ROM Monitor) is loaded.',
              'Step 3: The bootstrap program runs a hardware diagnostic test called POST (Power On Self Test) to identify any hardware issues.',
              'Step 4: If POST fails, the device gets stuck in ROMmon mode.',
              'Step 5: If POST succeeds, the bootstrap program tries to load the IOS from Flash into RAM.',
              'Step 6: If the IOS is not found or is corrupted, the device gets stuck in ROMmon mode.',
              'Step 7: If the IOS is found in Flash, it is loaded and booted into RAM.',
              'Step 8: Once the IOS is booted, it attempts to locate and load the startup configuration from NVRAM into RAM.',
              'Step 9: If the startup configuration cannot be found, the device tries to load a configuration from a TFTP server by sending a TFTP request as a broadcast using 255.255.255.255.',
              'Step 10: If a TFTP server responds with a configuration, it is loaded into RAM and becomes the running configuration.',
              'Step 11: If no TFTP server responds, the router enters initial configuration mode (no configuration).',
            ]
          },
        ],
        quickReference: [{ label: 'POST failure', value: 'Stuck in ROMmon' }, { label: 'No startup-config', value: 'TFTP broadcast request, else unconfigured' }],
        diagrams: [
          { src: '/diagrams/boot_wide.png', alt: 'Cisco router boot process flowchart', caption: 'Cisco boot process — POST → IOS → config' },
        ],
      },
      {
        slug: 'router-interfaces-physical-modules-and-lines-console-vty',
        title: 'Router Interfaces (Physical modules) and Lines (Console, VTY)',
        description: 'Interfaces forward and receive data traffic to connected devices; lines are used purely for managing the device itself, either physically or remotely.',
        blocks: [
          { type: 'heading', text: 'Interfaces' },
          {
            type: 'bullets', items: [
              'Ports that forward and receive data traffic, connecting client machines and other devices.',
              'Examples: Serial interface, Ethernet interface, Fast Ethernet interface.',
              'Interface numbering identifies the interface — Cisco devices start numbering from 0 (other vendors may differ).',
              'Format: f0/0 → interface / module. On modular devices this extends to f0/0/0 → interface / module / slot.',
            ]
          },
          { type: 'heading', text: 'Lines' },
          {
            type: 'bullets', items: [
              'Line ports are used for management purposes — accessing and managing the device console. Traffic through these ports is management traffic.',
              'Physical lines: used to access and manage a device physically. Example: console port.',
              'Virtual lines: used to configure and manage a device remotely using protocols such as Telnet and SSH. This line type is called VTY (Virtual Tele Type).',
            ]
          },
        ],
        quickReference: [{ label: 'Interface example', value: 'f0/0 = interface/module' }, { label: 'Physical line', value: 'Console port' }, { label: 'Virtual line', value: 'VTY (Telnet/SSH)' }],
        diagrams: [
          { src: '/diagrams/switchmodular_wide.png', alt: 'Switch interface naming — module and slot layout', caption: 'Switch modular interface — interface / module / slot' },
        ],
      },
      {
        slug: 'remote-access-protocols-telnet-vs-ssh',
        title: 'Remote Access Protocols (Telnet vs. SSH)',
        description: 'Telnet is fast but sends traffic in plain text; SSH is slightly slower but encrypts the session using asymmetric encryption.',
        blocks: [
          { type: 'heading', text: 'Telnet' },
          {
            type: 'bullets', items: [
              'A TCP-based protocol/service used to connect to and manage networking devices.',
              'Port number 23.',
              'Not secure — traffic inside the Telnet session is plain text (no encryption).',
              'Faster.',
            ]
          },
          { type: 'heading', text: 'SSH (Secure Shell)' },
          {
            type: 'bullets', items: [
              'A TCP-based protocol/service used to connect to and manage devices.',
              'Port number 22.',
              'Secure — traffic is encrypted.',
              'Uses asymmetric encryption with the RSA algorithm.',
            ]
          },
        ],
        quickReference: [{ label: 'Telnet', value: 'Port 23, plain text' }, { label: 'SSH', value: 'Port 22, encrypted (RSA)' }],
        diagrams: [
          { src: '/diagrams/telnetshhh.png', alt: 'TELNET vs SSH remote access — port 23 vs port 22', caption: 'TELNET (23) vs SSH (22) — remote access paths' },
        ],
      },
      {
        slug: 'cisco-cli-router-modes-user-exec-idle-privilege-enable-global-configuration',
        title: 'Cisco CLI Router Modes (User EXEC / Idle, Privilege / Enable, Global Configuration)',
        description: 'Cisco CLI has three core modes, each unlocking a different level of visibility and control over the device.',
        blocks: [
          { type: 'heading', text: 'User EXEC mode (Idle mode)' },
          { type: 'paragraph', text: 'Also called idle mode — more like a sleep mode of the device, where show commands or configuration commands cannot be run.' },
          { type: 'heading', text: 'Privilege mode (Enable mode)' },
          {
            type: 'bullets', items: [
              'To enter from idle mode, type: enable',
              'Show commands, ping, and traceroute can be run here.',
              'No configuration commands are allowed.',
            ]
          },
          { type: 'heading', text: 'Global Configuration mode' },
          {
            type: 'bullets', items: [
              'All configuration happens in this mode.',
              'To enter from enable mode, type: configure terminal',
              'To exit a mode, use: exit. To exit directly from any mode, use: end',
            ]
          },
          { type: 'code', language: 'text', code: 'idle mode        <- Router>\nRouter> enable\nenable mode      <- Router#\nRouter# configure terminal\nconfiguration    <- (Router-config)#\nmode' },
        ],
        quickReference: [{ label: 'User EXEC', value: 'Router>' }, { label: 'Privilege', value: 'Router#' }, { label: 'Global Config', value: '(Router-config)#' }],
        diagrams: [
          { src: '/diagrams/puttymodes.png', alt: 'PuTTY terminal showing CLI shortcuts — Tab, ?, and no keyword', caption: 'CLI shortcuts — Tab autocomplete, ? keyword browsing, no keyword' },
        ],
      },
      {
        slug: 'basic-interface-configurations-hostname-ip-assignment-no-shutdown-saving-config-to-nvram',
        title: 'Basic Interface Configurations (Hostname, IP assignment, "no shutdown", saving config to NVRAM)',
        description: 'Every device should get a unique hostname, its interfaces need an IP address and "no shutdown" to come up, and the config must be saved to NVRAM to survive a reboot.',
        blocks: [
          { type: 'heading', text: 'Changing the hostname' },
          { type: 'paragraph', text: 'Every device has a default hostname that should be changed — otherwise multiple devices share the same hostname, making them hard to identify remotely.' },
          { type: 'code', language: 'text', code: 'Router# conf t                          -> default hostname\n(Router-config)# hostname R1_BLR\n(R1_BLR-config)#                        -> new hostname' },
          { type: 'heading', text: 'Configuring a router interface' },
          { type: 'code', language: 'text', code: '(R1-conf)# interface fastethernet 0/0\n(R1-conf-if)# description <text>\n              ip address <address> <mask>\n              no shutdown\n              exit' },
          { type: 'heading', text: 'Saving configuration to NVRAM' },
          {
            type: 'bullets', items: [
              'Method 1: R1# copy running-config startup-config (short form: R1# copy run start)',
              'Method 2: R1# write',
            ]
          },
          { type: 'heading', text: 'Copying startup-config from NVRAM back to RAM' },
          { type: 'code', language: 'text', code: 'R1# copy startup-config running-config' },
          { type: 'heading', text: 'Disabling an interface' },
          { type: 'code', language: 'text', code: 'interface <name>\n  shutdown\n  exit' },
        ],
        quickReference: [
          { label: 'Save config', value: 'copy run start   /   write' },
          { label: 'Restore config', value: 'copy startup-config running-config' },
          { label: 'Bring interface up', value: 'no shutdown' },
        ],
      },
      {
        slug: 'cli-shortcuts-verification-commands',
        title: 'CLI Shortcuts & Verification Commands',
        description: 'A handful of keyboard shortcuts make the Cisco CLI much faster to work in day to day.',
        blocks: [
          {
            type: 'bullets', items: [
              'Press Tab to autofill keywords.',
              'Use short keywords rather than typing the full command (e.g. "conf t" instead of "configure terminal").',
              'Use "?" to browse available keywords at any point (e.g. Router> ? lists all available keywords).',
              'Use the "no" keyword to delete or disable a setting (e.g. "no ip address ..." or "no shutdown").',
              'Use the Up and Down arrow keys to recall previously used commands.',
            ]
          },
          { type: 'heading', text: 'Keyboard shortcuts' },
          {
            type: 'table', headers: ['Shortcut', 'Action'], rows: [
              ['Ctrl + A', 'Move cursor to the front of the command'],
              ['Ctrl + E', 'Move cursor to the end of the command line'],
              ['Ctrl + U', 'Delete the entire command line'],
              ['Ctrl + W', 'Delete a single keyword'],
              ['Ctrl + Z', 'Exit from all modes'],
              ['Ctrl + C', 'Break the current process'],
            ]
          },
          { type: 'paragraph', text: 'Note: verification commands (show version, show environment, show process cpu) are still pending from your notes — this subtopic will be extended once you send that batch.' },
        ],
        quickReference: [{ label: 'Autocomplete', value: 'Tab' }, { label: 'Browse keywords', value: '?' }, { label: 'Undo/disable', value: 'no <command>' }],
        diagrams: [
          { src: '/diagrams/cliii_wide.png', alt: 'CLI terminal window', caption: 'CLI terminal window' },
          { src: '/diagrams/cli_wide.png', alt: 'CLI terminal window with question mark help', caption: 'CLI terminal — ? keyword browser' },
        ],
      },
      {
        slug: 'applied-subnetting-3-router-lab',
        title: 'Applied Subnetting — 3-Router Lab (LAN1, LAN2, LAN3)',
        description: 'A worked lab: three routers (R1, R2, R3), each with its own LAN plus point-to-point links between routers, configured end to end.',
        blocks: [
          { type: 'heading', text: 'Topology' },
          { type: 'paragraph', text: 'LAN1 = 192.168.1.0/24, LAN2 = 192.168.2.0/24, LAN3 = 192.168.3.0/24. Router-to-router links use their own /24s (e.g. 192.168.4.0/24 for R1–R2, 192.168.5.0/24 for R2–R3).' },
          { type: 'heading', text: 'R1 configuration' },
          { type: 'code', language: 'text', code: 'Router> enable\nRouter# configure terminal\n(Router-config)# hostname R1\n(R1-config)# interface fast-ethernet 0/0\n(R1-config-if)# description LAN1-GW\n  ip address 192.168.1.100 255.255.255.0\n  no shutdown\n  exit\n(R1-config)# interface fast-ethernet 0/1\n  description R1-R2\n  ip address 192.168.4.1 255.255.255.0\n  no shutdown\n  exit\n(R1-config)# exit\nR1# write' },
          { type: 'heading', text: 'R2 configuration' },
          { type: 'code', language: 'text', code: 'Router> enable\nRouter# configure terminal\n(Router-config)# hostname R2\n(R2-config)# interface fast-ethernet 0/0\n(R2-config-if)# description LAN2-GW\n  ip address 192.168.2.100 255.255.255.0\n  no shutdown\n  exit\n(R2-config)# interface fast-ethernet 0/1\n  description R2-R1\n  ip address 192.168.4.2 255.255.255.0\n  no shutdown\n  exit\n(R2-config)# interface fast-ethernet 0/2\n  description R2-R3\n  ip address 192.168.5.1 255.255.255.0\n  no shutdown\n  exit\nR2# end\nR2# write' },
          { type: 'heading', text: 'R3 configuration' },
          { type: 'code', language: 'text', code: 'Router> enable\nRouter# configure terminal\n(Router-config)# hostname R3\n(R3-config)# interface fastethernet 0/0\n  description R3-R2\n  ip address 192.168.5.2 255.255.255.0\n  no shutdown\n  exit\n(R3-config)# interface fastethernet 0/1\n  description GW-LAN3\n  ip address 192.168.3.100 255.255.255.0\n  no shutdown\n  exit\nR3# end\nR3# write' },
          { type: 'heading', text: 'New addition — extra LANs on R1 & R3' },
          { type: 'paragraph', text: 'R1 gains fast-ethernet 0/2 as LAN6-GW (192.168.6.100/24); R3 gains fast-ethernet 0/2 as LAN7-GW (192.168.7.100/24). R2\'s configuration stays the same.' },
        ],
        quickReference: [{ label: 'R1', value: 'LAN1 (.1.0) + link to R2 (.4.0)' }, { label: 'R2', value: 'LAN2 (.2.0) + links to R1 (.4.0) & R3 (.5.0)' }, { label: 'R3', value: 'LAN3 (.3.0) + link to R2 (.5.0)' }],
        diagrams: [
          { src: '/diagrams/topo3_wide.png', alt: 'R1, R2, R3 topology with LAN1, LAN2, LAN3', caption: 'Topology — 3 routers with LAN1/2/3' },
          { src: '/diagrams/topo3new_wide.png', alt: 'Topology with LAN6 and LAN7 added', caption: 'Topology with LAN6 and LAN7 added' },
        ],
      },
      {
        slug: 'applied-subnetting-4-router-diamond-lab',
        title: 'Applied Subnetting — 4-Router Diamond Lab (/30 links + /26 LANs)',
        description: 'Two worked labs: a 3-router topology with per-LAN gateways, and a 4-router diamond topology combining /30 router links with /26 LAN subnets.',
        blocks: [
          { type: 'heading', text: 'Worked example 1 — 3-router topology' },
          { type: 'paragraph', text: 'LAN1 = 192.168.1.0/24, LAN2 = 192.168.2.0/24, LAN3 = 192.168.3.0/24. Router-to-router links use their own /24s (e.g. 192.168.4.0/24 for R1–R2, 192.168.5.0/24 for R2–R3).' },
          { type: 'code', language: 'text', code: 'Router> enable\nRouter# configure terminal\n(Router-config)# hostname R1\n(R1-config)# interface fast-ethernet 0/0\n(R1-config-if)# description LAN1-GW\n  ip address 192.168.1.100 255.255.255.0\n  no shutdown\n  exit\n(R1-config)# interface fast-ethernet 0/1\n  description R1-R2\n  ip address 192.168.4.1 255.255.255.0\n  no shutdown\n  exit\nR1# write' },
          { type: 'paragraph', text: 'R2 and R3 follow the same pattern (LAN2-GW / LAN3-GW plus their router-to-router links). A later addition gave R1 a second LAN (LAN6-GW, 192.168.6.100/24) and R3 a second LAN (LAN7-GW, 192.168.7.100/24).' },
          { type: 'heading', text: 'Worked example 2 — 4-router diamond topology' },
          { type: 'paragraph', text: 'R1, R2, R3, R4 form a diamond: R1–R2, R2–R3, R3–R4, and R1–R4 are all directly linked. Each router also has its own local LAN.' },
          {
            type: 'bullets', items: [
              'Router-to-router links (R–R) use /30 subnets from 10.10.10.0/24.',
              'Local LANs use /26 subnets from 192.168.10.0/24.',
              'The gateway IP for each LAN is always the first usable IP of its /26.',
            ]
          },
          { type: 'heading', text: 'Task 1 — subnetting the /30 links' },
          { type: 'paragraph', text: '/30 gives a block size of 4. 256 / 4 = 64 possible /30 subnets inside 10.10.10.0/24; only 4 are actually used for the four router links, leaving 60 unused.' },
          {
            type: 'table', headers: ['Subnet', 'Link', 'Network', 'Host Range', 'Broadcast'], rows: [
              ['10.10.10.0/30', 'R1–R2', '.0', '.1 – .2', '.3'],
              ['10.10.10.4/30', 'R2–R3', '.4', '.5 – .6', '.7'],
              ['10.10.10.8/30', 'R3–R4', '.8', '.9 – .10', '.11'],
              ['10.10.10.12/30', 'R1–R4', '.12', '.13 – .14', '.15'],
            ]
          },
          { type: 'heading', text: 'Task 2 & 3 — subnetting the /26 LANs' },
          { type: 'paragraph', text: 'Each router\'s LAN gets a /26 from 192.168.10.0/24 (block size 64), with the first usable IP of each block reserved as the gateway.' },
          { type: 'heading', text: 'Router configurations' },
          { type: 'code', language: 'text', code: 'R1\nRouter> enable\nRouter# configure terminal\nRouter(config)# hostname R1\nR1(config)# int f0/0\nR1(config-if)# des LAN1-GW\n  ip add 192.168.10.1 255.255.255.192\n  no sh\n  exit\nR1(config)# int f0/1\n  des R1-R2\n  ip add 10.10.10.1 255.255.255.252\n  no sh\n  exit\n  int f0/2\n  des R1-R4\n  ip add 10.10.10.14 255.255.255.252\n  no sh\n  exit\nR1(config)# end\nR1# write' },
          { type: 'code', language: 'text', code: 'R2\nRouter> enable\nRouter# config\nRouter(config)# hostname R2\nRouter(config)# int f0/0\nRouter(config-if)# des R2-R1\n  ip add 10.10.10.2 255.255.255.252\n  no sh\n  exit\n  int f0/1\n  des LAN2-GW\n  ip add 192.168.10.65 255.255.255.192\n  no sh\n  exit\n  int f0/2\n  des R2-R3\n  ip add 10.10.10.5 255.255.255.252\n  no sh\n  exit\nRouter(config)# end\nR2# write' },
          { type: 'code', language: 'text', code: 'R3\n> enable\n# conf t\n# hostname R3\n# int f0/0\n# des R3-R2\n  ip add 10.10.10.6 255.255.255.252\n  no sh\n  exit\n  int f0/1\n  des LAN3-GW\n  ip add 192.168.10.129 255.255.255.192\n  no sh\n  exit\n  int f0/2\n  des R3-R4\n  ip add 10.10.10.9 255.255.255.252\n  no sh\n  exit\n# end\n# write' },
          { type: 'paragraph', text: 'R4 configuration follows the same pattern (LAN4-GW plus links to R3 and R1) — not given verbatim in the notes.' },
          { type: 'heading', text: 'Remaining tasks (routing behavior)' },
          {
            type: 'bullets', items: [
              'Task 4: configure static routing and enable full connectivity across the topology.',
              'Task 5: traffic from LAN1 to LAN3 should go via R2, and the return traffic should come back via R4 (asymmetric routing).',
              'Task 6: traffic from LAN4 to LAN2 should go via R1, and the return traffic should come back via R3.',
            ]
          },
        ],
        quickReference: [
          { label: 'R–R links', value: '/30 from 10.10.10.0/24' },
          { label: 'LANs', value: '/26 from 192.168.10.0/24' },
          { label: 'Gateway rule', value: 'First usable IP of each /26' },
        ],
        diagrams: [
          { src: '/diagrams/diamond.png', alt: 'Diamond topology with R1, R2, R3, R4 and LANs', caption: 'Diamond topology — R1, R2, R3, R4 with LANs' },
        ],
      },
    ],
  },
  // ─────────────────────────────────────────────────────────────
  // 08 · ROUTING TABLES AND TRAFFIC FORAWRDING
  // ─────────────────────────────────────────────────────────────

  {
    slug: 'routing',
    number: '08',
    title: 'Routing',
    icon: 'route',
    summary: 'routing',
    description: 'How routers build routing tables, forward traffic with static and default routes, and exchange routes dynamically with RIP and EIGRP.',
    subtopics: [
      {
        slug: 'routing-table-basics-connected-vs-unknown-networks',
        title: 'Routing Table basics (Connected vs. Unknown networks)',
        group: 'Routing Basics',
        description: 'A router forwards traffic between networks using entries in its routing table — the best available paths to reach each destination network.',
        blocks: [
          { type: 'heading', text: 'Routing' },
          { type: 'paragraph', text: 'Routing is the process of forwarding traffic from one network to another network.' },
          { type: 'heading', text: 'Router' },
          { type: 'paragraph', text: 'The device that performs routing is called a router, and it operates in the Network layer.' },
          { type: 'heading', text: 'Routing table' },
          { type: 'paragraph', text: 'The router maintains a database/table called the routing table, storing the best path information to reach each destination network. The router forwards traffic based on these best paths.' },
          { type: 'heading', text: 'Routes' },
          { type: 'paragraph', text: 'Routes are entries in the routing table — the best paths, with the lowest metric value, to reach a destination network. From the router\'s point of view, there are two types:' },
          {
            type: 'bullets', items: [
              'Known networks: directly connected to the router. The router already knows these, and they appear in the routing table as Connected (C).',
              'Unknown networks: not directly connected to the router. Routes must be configured in the table to reach these networks.',
            ]
          },
        ],
        quickReference: [{ label: 'Connected (C)', value: 'Directly attached network' }, { label: 'Static (S)', value: 'Manually configured route to a non-connected network' }],
        diagrams: [
          { src: '/diagrams/rbasic.png', alt: 'Router routing topology R1, R2, R3 with paths', caption: 'Routing topology — R1, R2, R3 with paths' },
        ],
      },
      {
        slug: 'static-routing-mechanics-and-configuration-syntax',
        title: 'Static Routing mechanics and configuration syntax',
        group: 'Routing Basics',
        description: 'Static routing means manually configuring a route in every router for every unknown network, using the ip route command.',
        blocks: [
          { type: 'heading', text: 'Static routing' },
          { type: 'paragraph', text: 'In static routing, the routes must be manually configured in the routing table of every router, for every unknown network.' },
          { type: 'heading', text: 'Configuration syntax' },
          { type: 'code', language: 'text', code: '(conf)# ip route <destination network> <subnet mask> <next-hop IP>\n\nExample:\n(conf)# ip route 192.168.2.0 255.255.255.0 192.168.4.2' },
          { type: 'heading', text: 'Worked example — 3-router topology' },
          { type: 'code', language: 'text', code: 'R1 routing table\nKnown (Connected):\n  C - 192.168.1.0/24 - f0/0\n  C - 192.168.6.0/24 - f0/1\n  C - 192.168.4.0/24 - f0/2\nUnknown (Static):\n  S - 192.168.2.0/24 -> 192.168.4.2\n  S - 192.168.3.0/24 -> 192.168.4.2\n  S - 192.168.5.0/24 -> 192.168.4.2\n  S - 192.168.7.0/24 -> 192.168.4.2' },
          { type: 'code', language: 'text', code: 'R2 routing table\nC - 192.168.4.0/24 - f0/0\nC - 192.168.2.0/24 - f0/1\nC - 192.168.5.0/24 - f0/2\nS - 192.168.1.0/24 -> 192.168.4.1\nS - 192.168.3.0/24 -> 192.168.5.2\nS - 192.168.6.0/24 -> 192.168.4.1\nS - 192.168.7.0/24 -> 192.168.5.2' },
          { type: 'code', language: 'text', code: 'R3 routing table\nC - 192.168.5.0/24 - f0/0\nC - 192.168.3.0/24 - f0/1\nC - 192.168.7.0/24 - f0/2\nS - 192.168.2.0/24 -> 192.168.5.2\nS - 192.168.4.0/24 -> 192.168.5.2\nS - 192.168.1.0/24 -> 192.168.5.2\nS - 192.168.6.0/24 -> 192.168.5.2' },
          { type: 'heading', text: 'Worked example — R2 in the 4-router diamond topology' },
          { type: 'paragraph', text: 'Unknown networks from R2\'s perspective: 192.168.7.0 (via R3), 192.168.6.0 (via R1), 192.168.1.0 (via R1), 192.168.3.0 (via R3).' },
          { type: 'code', language: 'text', code: '(conf)# hostname R2\n(conf-R2)# ip route 192.168.7.0 255.255.255.0 192.168.5.3\n            ip route 192.168.6.0 255.255.255.0 192.168.4.1\n            ip route 192.168.1.0 255.255.255.0 192.168.4.1\n            ip route 192.168.3.0 255.255.255.0 192.168.5.3\n            do write\n            end' },
          { type: 'paragraph', text: 'This is also where asymmetric routing is configured deliberately — e.g. forcing LAN1→LAN3 traffic through R2 while its return path comes back through R4, by choosing next-hops that don\'t mirror each other.' },
        ],
        quickReference: [{ label: 'Command', value: 'ip route <network> <mask> <next-hop>' }, { label: 'Pattern', value: 'Non-connected network -> next-hop IP toward it' }],
      },
      {
        slug: 'static-vs-dynamic-routing-advantages-and-disadvantages',
        title: 'Static vs. Dynamic Routing (Advantages and Disadvantages)',
        group: 'Routing Basics',
        description: 'Static routing gives full control with no overhead but doesn\'t adapt to change; dynamic routing adapts automatically at the cost of CPU and bandwidth.',
        blocks: [
          { type: 'heading', text: 'Advantages of static routing' },
          {
            type: 'bullets', items: [
              'Minimal CPU/processor overhead.',
              'Total control on how traffic should be routed.',
              'No bandwidth is utilised to share updates/network information.',
            ]
          },
          { type: 'heading', text: 'Disadvantages of static routing' },
          {
            type: 'bullets', items: [
              'Topology changes must be manually adjusted.',
              'No fault tolerance if a device/link goes down.',
              'Not practical in larger environments.',
            ]
          },
          { type: 'heading', text: 'Advantages of dynamic routing' },
          {
            type: 'bullets', items: [
              'Simpler to configure on a large network environment.',
              'Less workload for the network administrator/engineer.',
              'Automatically finds an alternate path if the best path goes down.',
              'Fault tolerance capability.',
            ]
          },
          { type: 'heading', text: 'Disadvantages of dynamic routing' },
          {
            type: 'bullets', items: [
              'Puts additional load on CPU/processor.',
              'Consumes bandwidth to share updates/network information.',
              'The choice of best path is in the hands of the routing protocol, not the network engineer.',
            ]
          },
        ],
        quickReference: [{ label: 'Static', value: 'Full control, no overhead, manual maintenance' }, { label: 'Dynamic', value: 'Automatic, fault-tolerant, uses CPU + bandwidth' }],
      },
      {
        slug: 'administrative-distance-ad-and-route-selection-criteria',
        title: 'Administrative Distance (AD) and Route Selection Criteria',
        group: 'Static & Default Routing',
        description: 'A router picks the best route using three criteria in order: longest prefix match, lowest metric, then lowest Administrative Distance.',
        blocks: [
          { type: 'heading', text: 'Route decision criteria (in order)' },
          {
            type: 'bullets', items: [
              'Highest prefix / longest subnet match wins first, regardless of metric or AD.',
              'If prefixes tie, the lowest metric value wins (dynamic routing protocols).',
              'If metrics also tie (or routes come from different sources), the lowest Administrative Distance (AD) wins.',
            ]
          },
          { type: 'paragraph', text: 'AD is used to decide which route source is more trustworthy — the lower the AD value, the more trustworthy the source.' },
          { type: 'heading', text: 'Default AD values' },
          {
            type: 'table', headers: ['Route source', 'AD'], rows: [
              ['Connected', '0'],
              ['Static', '1'],
              ['Default', '1'],
              ['EIGRP Summary', '5'],
              ['EBGP', '20'],
              ['EIGRP Internal', '90'],
              ['OSPF', '110'],
              ['RIP', '120'],
              ['EIGRP External', '170'],
              ['IBGP', '200'],
            ]
          },
          { type: 'heading', text: 'Worked scenarios' },
          {
            type: 'bullets', items: [
              'Scenario 1: Static route to 192.168.30.0/24 (AD 1) via R2, and static route to 192.168.30.0/25 (AD 1) via R4. Ping to 192.168.30.1 uses the /25 route — longer prefix match wins even though AD is identical.',
              'Scenario 2: Same two routes, but ping to 192.168.30.254. That address doesn\'t exist inside the /25 range, so the /24 route is used instead — the longest prefix match must actually contain the destination.',
              'Scenario 3: Two EIGRP routes to the same /24 network, same AD (90), but metrics 1000 and 2000 — the lower metric (1000) wins.',
              'Scenario 4a: EIGRP (AD 90, metric 1000), OSPF (AD 110, metric 2000), and Static (AD 1) all offer the same /24 network — the lowest AD (Static) wins, regardless of metric.',
              'Scenario 4b: Two static routes to the same /24, same AD (1) — the router load-balances, using both routes as primary paths.',
            ]
          },
        ],
        quickReference: [
          { label: 'Selection order', value: 'Longest prefix → lowest metric → lowest AD' },
          { label: 'Static AD', value: '1' },
          { label: 'EIGRP Internal / External', value: '90 / 170' },
          { label: 'OSPF / RIP', value: '110 / 120' },
        ],
      },
      {
        slug: 'advanced-static-routing-floating-static-routes-for-redundancy-null-0-routes-for-discarding-traffic',
        title: 'Advanced Static Routing (Floating Static Routes for redundancy, Null 0 Routes for discarding traffic)',
        group: 'Static & Default Routing',
        description: 'Floating static routes create a primary/backup pair by manipulating AD; Null0 routes silently discard traffic to a given network.',
        blocks: [
          { type: 'heading', text: 'Floating static routes' },
          {
            type: 'bullets', items: [
              'The router always chooses the route with the lowest AD value, since a lower AD means more trust.',
              'The default AD of a static route is 1.',
              'If two static routes to the same destination (same prefix, same AD) point to different next hops, the router load-balances traffic across both — both are treated as primary paths.',
              'To create a true primary/secondary pair using static routing, manipulate the AD value of the secondary route — this is called a floating static route.',
              'The primary static route keeps the default (lower) AD; the secondary is configured with a higher AD.',
              'When the primary goes down, the secondary (floating) route takes over.',
            ]
          },
          { type: 'code', language: 'text', code: '(conf)# ip route 192.168.30.0 255.255.255.0 192.168.3.4 250\n                                              ^ next-hop      ^ AD (250 = floating/backup)' },
          { type: 'heading', text: 'Null0 static routes' },
          { type: 'paragraph', text: 'A static route can also be used to deliberately discard traffic to a specific network, by directing it to a virtual Null0 interface.' },
          { type: 'code', language: 'text', code: '(conf)# ip route 192.168.30.0 255.255.255.0 null0' },
        ],
        quickReference: [
          { label: 'Floating static', value: 'Same prefix, higher AD = backup path' },
          { label: 'Null0', value: 'Discards/black-holes matching traffic' },
        ],
        diagrams: [
          { src: '/diagrams/lowestad.png', alt: 'Diamond topology showing primary path (AD=1) and secondary floating static path (AD=250)', caption: 'Floating static route — primary (AD 1) vs backup (AD 250)' },
        ],
      },
      {
        slug: 'default-routing-gateway-of-last-resort-pe-to-ce-internet-routing',
        title: 'Default Routing (Gateway of Last Resort / PE to CE internet routing)',
        group: 'Static & Default Routing',
        description: 'A default route matches any destination not found elsewhere in the routing table — in Cisco terms, the gateway of last resort.',
        blocks: [
          { type: 'heading', text: 'Gateway of last resort' },
          {
            type: 'bullets', items: [
              'In Cisco, the default route is also called the gateway of last resort.',
              'Once configured, the router forwards all traffic using this route, even when no other routes exist in the table for that destination.',
              'In real deployments, a default route is mostly used to forward customer traffic through the internet, so the customer device doesn\'t need to carry full BGP routes from the internet.',
              'Using the default route, the customer can reach every network on the internet.',
            ]
          },
          { type: 'heading', text: 'CE / PE terminology' },
          { type: 'bullets', items: ['CE — Customer Edge', 'PE — Provider Edge'] },
          { type: 'heading', text: 'Configuration' },
          { type: 'code', language: 'text', code: '# ip route 0.0.0.0 0.0.0.0 <next-hop or exit-interface>' },
          { type: 'heading', text: 'Default route AD and tie-breaking' },
          {
            type: 'bullets', items: [
              'The AD value of a default route is 1 — the same as a static route.',
              'If a router has both a static route and a default route that could match the same traffic, the more specific (higher prefix) route is used, regardless of AD.',
            ]
          },
          { type: 'code', language: 'text', code: 'R1, ping 192.168.1.1:\n  S - 192.168.1.0/24 -> R2   (used — higher prefix match)\n  D - 0.0.0.0/0      -> R4   (default, only used if no other route matches)' },
        ],
        quickReference: [{ label: 'Default route', value: '0.0.0.0/0' }, { label: 'Cisco name', value: 'Gateway of last resort' }, { label: 'Default route AD', value: '1' },],
        diagrams: [
          { src: '/diagrams/ce_wide.png', alt: 'ISP cloud network with CE and PE routers', caption: 'ISP cloud — CE and PE routers' },
          { src: '/diagrams/ce1_wide.png', alt: 'CE default route to PE Internet cloud', caption: 'CE default route toward PE / Internet' },
        ],
      },
      {
        slug: 'dynamic-routing-protocols-overview-autonomous-systems-igp-vs-egp-distance-vector-link-state-hybrid',
        title: 'Dynamic Routing Protocols Overview (Autonomous Systems, IGP vs. EGP, Distance Vector / Link State / Hybrid)',
        group: 'Dynamic & RIP',
        description: 'Dynamic routing protocols are grouped by scope — IGP within an autonomous system, EGP between them — and by the algorithm used to calculate routes.',
        blocks: [
          { type: 'heading', text: 'Autonomous System (AS)' },
          { type: 'paragraph', text: 'An AS is a collection of devices (routers) and networks under one organization. Example: a corporate environment (private) or an ISP (public).' },
          { type: 'heading', text: 'IGP — Interior Gateway Protocol' },
          { type: 'paragraph', text: 'Enables routing inside an autonomous system/organization. These autonomous systems can be public (e.g. a service provider) or private (e.g. a corporate environment). Examples: RIP, EIGRP, OSPF.' },
          { type: 'heading', text: 'EGP — Exterior Gateway Protocol' },
          { type: 'paragraph', text: 'Enables routing between organizations, such as across the internet. Example: BGP.' },
          {
            type: 'table', headers: ['Protocol', 'Algorithm type', 'Category'], rows: [
              ['RIP', 'Distance Vector', 'IGP'],
              ['EIGRP', 'Hybrid', 'IGP'],
              ['OSPF', 'Link State', 'IGP'],
              ['BGP', 'Path Vector', 'EGP'],
            ]
          },
        ],
        quickReference: [{ label: 'IGP examples', value: 'RIP, EIGRP, OSPF' }, { label: 'EGP example', value: 'BGP' }],
        diagrams: [
          { src: '/diagrams/rh.png', alt: 'Routing hierarchy tree — manual vs dynamic, IGP vs EGP, distance vector vs link state vs hybrid', caption: 'Routing hierarchy — manual, dynamic, IGP, EGP' },
        ],
      },
      {
        slug: 'rip-fundamentals-distance-vector-hop-count-limit-of-15-bellman-ford-algorithm',
        title: 'RIP Fundamentals (Distance Vector, Hop count limit of 15, Bellman-Ford algorithm)',
        group: 'Dynamic & RIP',
        description: 'RIP is a simple, open-source distance-vector protocol that picks the path with the fewest hops, capped at 15 within an autonomous system.',
        blocks: [
          {
            type: 'bullets', items: [
              'Distance Vector routing protocol; its metric is hop count.',
              'Uses the Bellman-Ford algorithm to calculate the best path — it counts hops (number of routers) in update packets and selects the path with the least hop count as the best path, storing it in the routing table.',
              'RIP is open-source and supported by every vendor — one of the first routing protocols.',
              'Sends routing updates (network information) every 30 seconds, since it is a periodic-updating protocol.',
              'Uses UDP port 520 to share updates.',
              'Has a hop count limitation — supports a maximum of 15 routers inside an autonomous system.',
              'Can support both IP and IPX routing.',
              'The Administrative Distance (AD) of RIP routes is 120.',
              'In dynamic routing protocols, load balancing is enabled by default when multiple best paths are available — except BGP, where load balancing is disabled by default.',
            ]
          },
        ],
        quickReference: [
          { label: 'Metric', value: 'Hop count' },
          { label: 'Algorithm', value: 'Bellman-Ford' },
          { label: 'Update interval', value: '30 seconds' },
          { label: 'Port', value: 'UDP 520' },
          { label: 'Max hops', value: '15 (16 = unreachable)' },
          { label: 'AD', value: '120' },
        ],
      },
      {
        slug: 'rip-path-selection-equal-cost-load-balancing-hexagonal-topology',
        title: 'RIP Path Selection (Equal-Cost Load Balancing, Hexagonal Topology)',
        group: 'Dynamic & RIP',
        description: 'RIP selects the path with the lowest hop count. When two paths have the same hop count, RIP load-balances across both by default.',
        blocks: [
          { type: 'heading', text: 'How RIP picks a path' },
          { type: 'paragraph', text: 'RIP uses hop count as its metric — the number of routers a packet must pass through to reach the destination. The path with the fewest hops wins.' },
          { type: 'paragraph', text: 'When two or more paths to the same destination have the same hop count, RIP load-balances across all of them (equal-cost load balancing). This is enabled by default in RIP — unlike BGP, where it is disabled by default.' },

          { type: 'heading', text: 'Hexagonal topology — R1 through R8' },
          { type: 'paragraph', text: 'A hexagonal topology where R1 reaches the destination network 192.168.4.0 through two equal-cost paths: via R5 (2 hops) and via R6 (4 hops as drawn in the topology).' },

          { type: 'heading', text: 'R1 routing table' },
          {
            type: 'table', headers: ['Destination network', 'Path 1', 'Path 2'], rows: [
              ['192.168.4.0', 'via R5 (2 hops)', 'via R6 (4 hops)'],
            ]
          },
          { type: 'paragraph', text: 'Both entries stay in the routing table as best paths, and R1 forwards traffic across both — this is RIP\'s equal-cost load balancing in action.' },

          { type: 'heading', text: 'Why this matters' },
          {
            type: 'bullets', items: [
              'Equal-cost load balancing is a default behavior in most dynamic routing protocols, including RIP and OSPF.',
              'BGP is the exception — load balancing is disabled by default and must be explicitly enabled.',
              'If paths differ in hop count, only the lower-hop path is used — the other becomes a backup.',
            ]
          },
        ],
        quickReference: [
          { label: 'RIP metric', value: 'Hop count (lower = better)' },
          { label: 'Equal cost', value: 'Load-balance across both paths' },
          { label: 'Exception', value: 'BGP — no load balancing by default' },
        ],
        diagrams: [
          { src: '/diagrams/rippath_wide.png', alt: 'RIP path selection — hexagonal topology R1 to R8', caption: 'RIP path selection — hexagonal topology (R1 → R8)' },
          { src: '/diagrams/riprt_wide.png', alt: 'R1 routing table showing equal-cost paths via R5 and R6 to 192.168.4.0/24', caption: 'R1 routing table — equal-cost paths via R5 and R6 to 192.168.4.0/24' },
        ],
      },
      {
        slug: 'ripv1-classful-broadcast-vs-ripv2-classless-multicast-224-0-0-9',
        title: 'RIPv1 (Classful, Broadcast) vs. RIPv2 (Classless, Multicast 224.0.0.9)',
        group: 'Dynamic & RIP',
        description: 'RIPv2 improved on RIPv1 by supporting classless addressing (FLSM/VLSM) and switching from broadcast to multicast updates.',
        blocks: [
          { type: 'heading', text: 'RIPv1' },
          {
            type: 'bullets', items: [
              'A classful routing protocol — only supports classful networks (Class A, B, C).',
              'Does not support classless networks, and does not support FLSM or VLSM.',
              'Uses the Layer 3 broadcast address (255.255.255.255) to share its routing updates.',
            ]
          },
          { type: 'heading', text: 'RIPv2' },
          {
            type: 'bullets', items: [
              'A classless routing protocol — supports classless networks (both FLSM and VLSM).',
              'Uses multicast (224.0.0.9) to share its updates.',
            ]
          },
        ],
        quickReference: [{ label: 'RIPv1', value: 'Classful, broadcast (255.255.255.255)' }, { label: 'RIPv2', value: 'Classless, multicast (224.0.0.9)' }],
        diagrams: [
          { src: '/diagrams/rtype.png', alt: 'Types of RIP — RIPv1, RIPv2, RIPng', caption: 'Types of RIP — IPv4 (v1, v2) and IPv6 (RIPng)' },
          { src: '/diagrams/rip1.png', alt: 'RIPv1 four-way broadcast update', caption: 'RIPv1 — broadcast update (255.255.255.255)' },
          { src: '/diagrams/rip2.png', alt: 'RIPv2 multicast target', caption: 'RIPv2 — multicast update (224.0.0.9)' },
        ],
      },
      {
        slug: 'rip-timers-update-invalid-hold-down-flush',
        title: 'RIP Timers (Update, Invalid, Hold-down, Flush)',
        group: 'Dynamic & RIP',
        description: 'RIP relies on four timers to send updates and to age out and remove a route that stops being heard from.',
        blocks: [
          { type: 'heading', text: 'Update Timer' },
          { type: 'bullets', items: ['Default: 30 seconds.', 'Indicates how often the router sends out routing table updates.', 'Every RIP route maintains this timer — it resets to zero each time an update occurs.'] },
          { type: 'heading', text: 'Invalid Timer' },
          { type: 'bullets', items: ['Default: 180 seconds.', 'How long a route stays in the routing table before being marked Invalid if no new update is heard about it.', 'Once invalid, the metric/hop count becomes 16 (unreachable), and the route enters hold-down state.'] },
          { type: 'heading', text: 'Hold-down Timer' },
          { type: 'bullets', items: ['Default: 180 seconds.', 'How long RIP suppresses a route while it is in the hold-down state.', 'No new updates are accepted for that route until the hold-down timer expires.'] },
          { type: 'heading', text: 'Flush Timer' },
          { type: 'bullets', items: ['Default: 240 seconds.', 'How long a route can remain in the routing table before being flushed out entirely.', 'Once a route leaves hold-down state, it is flushed 60 seconds later.'] },
        ],
        quickReference: [{ label: 'Update', value: '30s' }, { label: 'Invalid', value: '180s' }, { label: 'Hold-down', value: '180s' }, { label: 'Flush', value: '240s' }],
        diagrams: [
          { src: '/diagrams/rtimerr.png', alt: 'RIP timer sequence — update 30s, invalid 180s, hold-down 180s, flush 240s', caption: 'RIP timers — update → invalid → hold-down → flush' },
        ],
      },
      {
        slug: 'rip-configuration-passive-interfaces-route-summarization-auto-summary',
        title: 'RIP Configuration, Passive Interfaces, & Route Summarization (Auto-summary)',
        group: 'Dynamic & RIP',
        description: 'Enabling RIP, controlling which interfaces advertise, and summarizing routes to keep the routing table efficient.',
        blocks: [
          { type: 'heading', text: 'RIPv1 configuration' },
          { type: 'code', language: 'text', code: '(conf)# router rip\n(conf-router)# network 192.168.1.0\n               network 192.168.2.0\n               network 192.168.3.0' },
          { type: 'heading', text: 'RIPv2 configuration' },
          { type: 'code', language: 'text', code: '(conf)# router rip\n(conf-router)# version 2\n               network 192.168.1.0\n               network 192.168.1.64\n               network 192.168.1.128' },
          { type: 'heading', text: 'Troubleshooting commands' },
          { type: 'bullets', items: ['show ip route', 'show ip route rip', 'show run | section rip', 'show ip protocol'] },
          { type: 'heading', text: 'Changing RIP timers' },
          { type: 'paragraph', text: 'Timers should match on every router in the topology, or a massive instability issue can occur. Timers can be reduced to speed up convergence (at the cost of router performance/utilization), or increased to reduce router load (at the cost of convergence speed).' },
          { type: 'code', language: 'text', code: '(conf)# router rip\n(conf-router)# timers basic <update> <invalid> <hold-down> <flush>\n               timers basic 5 15 20 30\n\nReverting to default:\n(conf-router)# timers basic default' },
          { type: 'heading', text: 'Verification' },
          { type: 'bullets', items: ['show ip protocols', 'show ip rip', 'show run | section rip'] },
          { type: 'heading', text: 'Passive interface' },
          { type: 'paragraph', text: 'A passive interface prevents updates from being sent out through it, but it still receives updates. Useful for troubleshooting, change management, and migrations. User-facing interfaces are commonly set passive, since the router doesn\'t need to advertise toward end hosts — this also reduces bandwidth utilization.' },
          { type: 'code', language: 'text', code: 'Enable:\n(conf)# router rip\n(conf-router)# passive-interface default        (all interfaces become passive)\n               passive-interface fastethernet 0/0\n\nDisable:\n(conf)# router rip\n(conf-router)# no passive-interface default\n               no passive-interface fastethernet 0/0' },
          { type: 'heading', text: 'Route summarization' },
          { type: 'paragraph', text: 'Summarization is the process of condensing multiple routes into a single route, to optimize the routing table.' },
          {
            type: 'code', language: 'text', code:
              `10.10.10.0/24  }
10.10.20.0/24  }
10.10.30.0/24  } -> 10.10.0.0/16 }
10.10.40.0/24  }                 }
10.10.50.0/24  }                 } 
                                 } -> 10.0.0.0/8
10.20.10.0/24  }                 }
10.20.20.0/24  }                 }
10.20.30.0/24  } -> 10.20.0.0/16 }
10.20.40.0/24  }
10.20.50.0/24  }` },
          { type: 'paragraph', text: 'RIPv2 supports automatic summarization by default, condensing classless networks back to their classful form. To disable it:' },
          { type: 'code', language: 'text', code: '(conf)# router rip\n(conf-router)# version 2\n               no auto-summary' },
        ],
        quickReference: [{ label: 'Default timers', value: '30 / 180 / 180 / 240 (update/invalid/hold-down/flush)' }, { label: 'Passive default (all)', value: 'passive-interface default' }, { label: 'Auto-summary (RIPv2)', value: 'Enabled by default' }],
        diagrams: [
          { src: '/diagrams/rip3net.png', alt: 'Router advertising 3 connected networks via RIP', caption: 'RIPv1 — advertising 3 connected networks' },
          { src: '/diagrams/rip26.png', alt: 'Router advertising classless /26 networks via RIPv2', caption: 'RIPv2 — advertising classless /26 networks' },
          { src: '/diagrams/rippass_wide.png', alt: 'Passive interface topology with R1–R4 and user LANs', caption: 'Passive interfaces — R1–R4 and user-facing LANs' },
        ],
      },
      {
        slug: 'eigrp-fundamentals-advanced-distance-vector-hybrid-dual-algorithm-as-numbers-rtp-protocol-88',
        title: 'EIGRP Fundamentals (Advanced Distance Vector/Hybrid, DUAL algorithm, AS numbers, RTP, Protocol 88)',
        group: 'EIGRP Theory',
        description: 'EIGRP combines distance-vector and link-state ideas into a hybrid protocol, using its own transport (Protocol 88) and only updating when the topology actually changes.',
        blocks: [
          { type: 'heading', text: 'What EIGRP is' },
          {
            type: 'bullets', items: [
              'A Cisco-proprietary protocol until 2013 — now an open standard.',
              'A classless routing protocol, supporting subnetted networks (FLSM and VLSM). Its classful predecessor is IGRP.',
              'Called an advanced distance-vector (or hybrid) routing protocol — it uses a distance-vector parameter (hop count) together with a link-state parameter (bandwidth) to calculate the best path.',
            ]
          },
          { type: 'heading', text: 'DUAL algorithm' },
          { type: 'paragraph', text: 'EIGRP uses the Diffusing Update Algorithm (DUAL) to calculate the best path.' },
          { type: 'heading', text: 'Transport' },
          {
            type: 'bullets', items: [
              'Unlike RIP (which rides on UDP), EIGRP does not use TCP or UDP — it uses its own protocol, Protocol number 88.',
              'EIGRP uses RTP (Reliable Transport Protocol) to guarantee delivery of its valuable packets.',
              'It uses multicast address 224.0.0.10 to share some packet types, and unicast for the rest.',
            ]
          },
          { type: 'heading', text: 'Triggered updates' },
          { type: 'paragraph', text: 'EIGRP is a triggered-updating protocol — it only exchanges updates when there is an actual change in the topology (unlike RIP\'s periodic updates).' },
          {
            type: 'bullets', items: [
              'Full update: the initial update between routers to fully converge the topology — sent as unicast.',
              'Partial update: notifies routers of a new change in the topology — sent as multicast.',
            ]
          },
          { type: 'heading', text: 'Autonomous System (AS) number' },
          {
            type: 'bullets', items: [
              'EIGRP uses the AS concept to differentiate autonomous systems.',
              'It is a 16-bit number, ranging from 1 to 65536.',
              'Every autonomous system has its own AS number.',
            ]
          },
          { type: 'heading', text: 'Protocol support & scale' },
          {
            type: 'bullets', items: [
              'EIGRP can support IP, IPX, and AppleTalk routing.',
              'Hop count limitation: a maximum of 255 routers inside an autonomous system.',
              'By default this is limited to 100, but the limit can be changed/disabled.',
            ]
          },
        ],
        quickReference: [
          { label: 'Protocol number', value: '88 (not TCP/UDP)' },
          { label: 'Algorithm', value: 'DUAL' },
          { label: 'AS number', value: '16-bit, range 1–65536' },
          { label: 'Multicast', value: '224.0.0.10' },
          { label: 'Hop limit', value: '255 max (default 100)' },
        ],
        diagrams: [
          { src: '/diagrams/asbasicc.png', alt: 'EIGRP AS number — routers must share the same AS to become neighbors', caption: 'EIGRP AS number — a group ID (1–65535)' },
        ],
      },
      {
        slug: 'eigrp-route-types-internal-ad-90-external-redistributed-ad-170-summarized-ad-5',
        title: 'EIGRP Route Types (Internal [AD 90], External/Redistributed [AD 170], Summarized [AD 5])',
        group: 'EIGRP Theory',
        description: 'EIGRP marks routes differently in the routing table depending on whether they originated inside the AS, were redistributed from elsewhere, or were manually summarized.',
        blocks: [
          { type: 'heading', text: '1. Internal routes' },
          {
            type: 'bullets', items: [
              'Routes to networks inside the autonomous system.',
              'Represented in the routing table with the code "D".',
              'AD value: 90.',
            ]
          },
          { type: 'heading', text: '2. External routes' },
          {
            type: 'bullets', items: [
              'Routes learned from another autonomous system.',
              'Two autonomous systems (running the same or different protocols) can be merged through a process called redistribution.',
              'Represented in the routing table with the code "EX".',
              'AD value: 170.',
            ]
          },
          { type: 'code', language: 'text', code: 'Routing table of R1:\nD  - 10.0.0.0/24 - AD 90    (Internal route)\nEX - 20.0.0.0/24 - AD 170   (External / redistributed route)' },
          { type: 'heading', text: '3. Summarized routes' },
          {
            type: 'bullets', items: [
              'EIGRP supports "any-point summarization" — any router in the AS can summarize any network.',
              'Summarized routes carry AD value 5.',
            ]
          },
        ],
        quickReference: [
          { label: 'Internal (D)', value: 'AD 90' },
          { label: 'External (EX)', value: 'AD 170' },
          { label: 'Summarized', value: 'AD 5' },
        ],
        diagrams: [
          { src: '/diagrams/as.png', alt: 'EIGRP Autonomous System (AS) number diagram', caption: 'EIGRP AS number — 16-bit, 1 to 65536' },
        ],
      },
      {
        slug: 'eigrp-tables-neighbourhood-routing-topology',
        title: 'EIGRP Tables (Neighbourhood, Routing, Topology)',
        group: 'EIGRP Theory',
        description: 'EIGRP maintains three tables — one for neighbors, one for the best routes in use, and one holding every known path including backups.',
        blocks: [
          { type: 'heading', text: '1. Neighbourhood table' },
          {
            type: 'bullets', items: [
              'Stores the neighbour relationship and its complete details — neighbour IP, interface information between neighbours, packet transmission rates.',
              'All neighbours must belong to the same autonomous system.',
            ]
          },
          { type: 'paragraph', text: 'Verification: show ip eigrp neighbors / show ip eigrp neighbors <AS number, e.g. 100>' },
          { type: 'heading', text: '2. Routing table' },
          { type: 'paragraph', text: 'Stores the best paths (lowest metric) for each destination network, as calculated by EIGRP.' },
          { type: 'paragraph', text: 'Verification: show ip route / show ip route eigrp' },
          { type: 'heading', text: '3. Topology table' },
          { type: 'paragraph', text: 'Stores the best and backup path information, with calculated metric values, for every network in the autonomous system.' },
          { type: 'paragraph', text: 'Verification: show ip eigrp topology / show ip eigrp topology <AS number> / show ip eigrp topology <network/subnet>' },
        ],
        quickReference: [{ label: '3 tables', value: 'Neighbor, Routing, Topology' }, { label: 'Neighbor cmd', value: 'show ip eigrp neighbors' }, { label: 'Topology cmd', value: 'show ip eigrp topology' }],
      },
      {
        slug: 'eigrp-metric-k-values-bandwidth-load-delay-reliability-mtu-and-path-calculation-equation',
        title: 'EIGRP Metric "K" Values (Bandwidth, Load, Delay, Reliability, MTU) and Path Calculation equation',
        group: 'EIGRP Theory',
        description: 'EIGRP calculates a composite metric from up to five interface parameters, but only Bandwidth and Delay are used by default.',
        blocks: [
          { type: 'heading', text: 'The 5 K values' },
          {
            type: 'table', headers: ['K value', 'Parameter', 'Default state'], rows: [
              ['K1', 'Bandwidth', 'Enabled'],
              ['K2', 'Load', 'Disabled'],
              ['K3', 'Delay', 'Enabled'],
              ['K4', 'Reliability', 'Disabled'],
              ['K5', 'MTU', 'Disabled'],
            ]
          },
          { type: 'heading', text: 'K1 — Bandwidth' },
          { type: 'paragraph', text: 'Interface bandwidth in kbps. kbps = Mbps × 1000. Example: Ethernet = 10 × 1000 = 10,000.' },
          { type: 'heading', text: 'K2 — Load' },
          { type: 'paragraph', text: 'The cumulative load value of the interface, representing traffic load. An 8-bit value (0–255).' },
          { type: 'heading', text: 'K3 — Delay' },
          { type: 'paragraph', text: 'The cumulative delay of interfaces, in microseconds.' },
          {
            type: 'table', headers: ['Interface', 'Default delay'], rows: [
              ['Serial Interface', '20,000 µs'],
              ['Ethernet', '1,000 µs'],
              ['Fast Ethernet', '100 µs'],
              ['Gigabit Ethernet', '10 µs'],
            ]
          },
          { type: 'heading', text: 'K4 — Reliability' },
          { type: 'paragraph', text: 'The average reliability of the interface — an 8-bit value (0–255). 255 = most reliable, 0 = least reliable. Reliability falls whenever there are packet drops/errors on the interface.' },
          { type: 'heading', text: 'K5 — MTU' },
          { type: 'paragraph', text: 'The maximum transmission unit of the interface, which defaults to 1500 bytes.' },
          { type: 'paragraph', text: 'Although EIGRP can use all 5 K values, by default it only uses K1 and K3 (Bandwidth and Delay): K1=1 (used), K2=0 (not used), K3=1 (used), K4=0 (not used), K5=0 (not used).' },
          { type: 'heading', text: 'The equation' },
          { type: 'code', language: 'text', code: 'metric = 256 × ( K1×BW + (K2×BW)/(256−load) + K3×delay ) × [K5 / (reliability + K4)]\n\nWith default K-values (K1=1, K3=1, everything else = 0), this simplifies to:\n\nmetric = 256 × (BW + delay)\nBW    = 10^7 / bandwidth(kbps)\ndelay = delay(µs) / 10' },
          { type: 'paragraph', text: 'Cisco designed this equation so that higher bandwidth produces a lower metric (making that path the best path), while lower bandwidth produces a higher metric (making it a backup path). Every interface\'s metric is calculated this way and advertised to neighbors via update packets.' },
          { type: 'heading', text: 'Worked example' },
          { type: 'paragraph', text: 'From R1 to network 192.168.40.0/24, three candidate paths exist: via R5 = metric 3000 (best/successor), via R2 = metric 4000 (backup/feasible successor), via R6 = metric 5000 (not used).' },
        ],
        quickReference: [{ label: 'Default K-values used', value: 'K1 (Bandwidth) & K3 (Delay)' }, { label: 'BW formula', value: '10^7 / bandwidth(kbps)' }, { label: 'Delay formula', value: 'delay(µs) / 10' }],
        diagrams: [
          { src: '/diagrams/pathcalc.png', alt: 'EIGRP path calculation — R1 to R4 topology', caption: 'EIGRP path calculation — R1 to R4 (metric comparison)' },
        ],
      },
      {
        slug: 'eigrp-terminology-successor-feasible-successor-advertised-distance-feasible-distance-feasibility-condition',
        title: 'EIGRP Terminology (Successor, Feasible Successor, Advertised Distance, Feasible Distance, Feasibility Condition)',
        group: 'EIGRP Theory',
        description: 'These terms describe how EIGRP identifies the best path (Successor) and any guaranteed loop-free backup (Feasible Successor).',
        blocks: [
          {
            type: 'bullets', items: [
              'Successor = the best path.',
              'Feasible Successor = the backup path.',
              'Advertised Distance (AD) = the metric value of a network as advertised by a neighbor.',
              'Feasible Distance (FD) = the router\'s own calculated metric value for the best path.',
            ]
          },
          { type: 'heading', text: 'Feasibility Condition' },
          { type: 'paragraph', text: 'A neighbor\'s route only qualifies as a Feasible Successor when FD > AD — the router\'s own calculated metric to a destination must be greater than the metric advertised by that neighbor for the same destination.' },
        ],
        quickReference: [{ label: 'Successor', value: 'Best path' }, { label: 'Feasible Successor', value: 'Backup path' }, { label: 'Feasibility condition', value: 'FD > AD' }],
      },
      {
        slug: 'eigrp-packet-types-hello-update-acknowledgement-query-reply-sia-query-sia-reply',
        title: 'EIGRP Packet Types (Hello, Update, Acknowledgement, Query, Reply, SIA Query, SIA Reply)',
        group: 'EIGRP Theory',
        description: 'EIGRP has 7 packet types used to discover neighbors, share routes reliably, and recover when a route goes down with no backup available.',
        blocks: [
          { type: 'paragraph', text: 'EIGRP has 7 packet types in total: Hello, Update, Acknowledgement, Query, Reply, SIA Query, SIA Reply.' },
          { type: 'heading', text: '1. Hello packet' },
          {
            type: 'bullets', items: [
              'Exchanged to form and maintain the EIGRP neighborship.',
              'Sent periodically between routers to maintain the neighborship.',
              'Uses multicast address 224.0.0.10.',
            ]
          },
          { type: 'heading', text: 'EIGRP timers' },
          {
            type: 'bullets', items: [
              'Hello Timer: default 5 seconds — routers exchange hellos every 5 seconds.',
              'Hold-down Timer: default 15 seconds (EIGRP keeps a 1:3 ratio between hello and hold-down timers) — how long a router waits for a reply hello from its neighbor before marking that neighbor dead.',
            ]
          },
          { type: 'code', language: 'text', code: 'Hello 1 -> 5 seconds\nHello 2 -> 10 seconds\nHello 3 -> 15 seconds  (if none received, neighbor is removed from the table)' },
          { type: 'heading', text: '2. Update packet' },
          {
            type: 'bullets', items: [
              'Once the neighborship forms, routers exchange update packets containing routing (network) information.',
              'A full update (the initial update) is sent as unicast.',
              'Once the topology has converged, any subsequent change is shared as a partial update, sent as multicast.',
            ]
          },
          { type: 'heading', text: '3. Acknowledgement packet' },
          {
            type: 'bullets', items: [
              'EIGRP uses RTP (Reliable Transport Protocol) to exchange update packets, ensuring reliable delivery of valuable packets like Update and Reply.',
              'Acknowledgements are sent as unicast.',
            ]
          },
          { type: 'code', language: 'text', code: 'Hello <-> Hello  (neighborship established)\nUpdate ->\n       <- Ack\n       <- Update\nAck ->\n(Topology converged)' },
          { type: 'heading', text: '4. Query packet' },
          {
            type: 'bullets', items: [
              'Sent when the best path is down and no backup (feasible successor) is available in the topology table, asking neighbors for an alternate route.',
              'Shared as multicast, using 224.0.0.10.',
              'The route stays in Active state until a Reply is received.',
            ]
          },
          { type: 'heading', text: '5. Reply packet' },
          {
            type: 'bullets', items: [
              'Sent in response to a Query, when the neighbor has an alternate route for the queried network.',
              'Sent as unicast.',
              'Since it carries routing information (the alternate path), it is acknowledged.',
            ]
          },
          { type: 'heading', text: '6 & 7. SIA Query and SIA Reply packets' },
          { type: 'paragraph', text: 'If 60 seconds pass after a Query with no Reply, the router doesn\'t immediately declare the neighbor dead — this can happen to any router along the query path. Instead, EIGRP sends a follow-up: an SIA Query, essentially checking "are you still working on my query?"' },
          {
            type: 'bullets', items: [
              'This SIA Query / SIA Reply exchange repeats every 60 seconds, up to 3 times.',
              'If, after 3 rounds (180 seconds total), there is still no Reply, the queried network\'s route is removed from the topology table.',
            ]
          },
        ],
        quickReference: [{ label: 'Hello / Hold-down', value: '5s / 15s' }, { label: 'SIA cycle', value: '3 × 60s follow-ups = 180s before route removal' }, { label: 'Hello & Query', value: 'Multicast 224.0.0.10' }, { label: 'Update (full)', value: 'Unicast' }, { label: 'Update (partial, post-convergence)', value: 'Multicast' }, { label: 'Reply', value: 'Unicast' }],
        diagrams: [
          { src: '/diagrams/ehello_wide.png', alt: 'EIGRP Hello packets — R1 and R2 forming a neighborship', caption: 'Hello exchange — neighborship established (5s hello / 15s hold-down)' },
          { src: '/diagrams/eupdate_wide.png', alt: 'EIGRP Update and ACK exchange — R1 and R2 converging', caption: 'Update & ACK — topology convergence' },
          { src: '/diagrams/equery_wide.png', alt: 'EIGRP Query and Reply — R1 queries R3 for an alternate path', caption: 'Query & Reply — alternate path request' },
          { src: '/diagrams/esia_wide.png', alt: 'EIGRP Stuck-in-Active — Query follow-ups at 60s and 120s', caption: 'Stuck in Active — SIA Query/Reply cycle' },
        ],
      },
      {
        slug: 'eigrp-route-states-active-vs-passive-and-stuck-in-active-sia-mechanism',
        title: 'EIGRP Route States (Active vs. Passive) and Stuck In Active (SIA) mechanism',
        group: 'EIGRP Theory',
        description: 'A route is Active while EIGRP is searching for a path, and Passive once it is stable and ready to forward traffic.',
        blocks: [
          { type: 'heading', text: 'Active state' },
          { type: 'paragraph', text: 'The learning phase of an EIGRP route — the router exchanges and learns updates, and calculates the metric for both the best and backup path.' },
          { type: 'heading', text: 'Passive state' },
          { type: 'paragraph', text: 'Once the active/learning phase completes, the route moves to passive state, meaning it is ready to forward traffic. In a fully converged topology, every EIGRP route should be in the passive state.' },
          { type: 'heading', text: 'Stuck In Active (SIA)' },
          { type: 'paragraph', text: 'If the best path goes down and there is no feasible successor available, the router sends a Query packet to its neighbors asking for an alternate route, and the route remains in Active state until a Reply arrives. Until that Reply is received, the query route stays "stuck in active."' },
        ],
        quickReference: [{ label: 'Passive', value: 'Stable, ready to forward' }, { label: 'Active', value: 'Searching for a new path' }, { label: 'SIA', value: 'Stuck waiting for a Reply' }],
      },
      {
        slug: 'loopback-interfaces-virtual-interfaces-32-subnet-usage',
        title: 'Loopback Interfaces (Virtual interfaces, /32 subnet usage)',
        group: 'EIGRP Setup',
        description: 'A loopback is a virtual interface with no physical connection, commonly used with a /32 mask to guarantee a stable address for services like EIGRP\'s Router ID.',
        blocks: [
          { type: 'heading', text: 'What a loopback is' },
          {
            type: 'bullets', items: [
              'A virtual/logical interface created on a router.',
              'Since it\'s virtual, no device can be physically connected to it.',
              'Multiple loopbacks can be created on a single router with no physical constraints.',
              'Since no user machines connect to a loopback, there\'s no need for a network with usable host addresses — so a /32 mask is used most of the time.',
            ]
          },
          { type: 'heading', text: 'Configuration' },
          { type: 'code', language: 'text', code: '(conf)# interface loopback 0\n(conf-if)# ip address 1.1.1.1 255.255.255.255\n            no shutdown\n            exit' },
          { type: 'heading', text: 'Verification' },
          { type: 'bullets', items: ['show ip int brief', 'show int loopback 0'] },
          { type: 'heading', text: 'Common uses' },
          { type: 'paragraph', text: 'Loopbacks are normally used to enable redundancy for various services, or for IBGP neighborships — for example, an NTP server reachable at loopback address 2.2.2.2 in a triangular R1–R2–R3 topology, regardless of which physical link is up.' },
        ],
        quickReference: [
          { label: 'Typical mask', value: '/32' },
          { label: 'Config command', value: 'interface loopback <number>' },
        ],
        diagrams: [
          { src: '/diagrams/lback_wide.png', alt: 'Router with loopback 0 configured as 1.1.1.1/32', caption: 'Loopback 0 — 1.1.1.1 /32 (virtual interface)' },
          { src: '/diagrams/ntp_wide.png', alt: 'Triangular topology R1, R2, R3 with NTP server on R2 loopback', caption: 'Loopback redundancy — NTP server reachable via 2.2.2.2' },
        ],
      },
      {
        slug: 'eigrp-router-id-selection-manual-vs-automatic-via-loopbacks-or-highest-physical-ip',
        title: 'EIGRP Router ID Selection (Manual vs. Automatic via Loopbacks or Highest Physical IP)',
        group: 'EIGRP Setup',
        description: 'The Router ID identifies a router inside the autonomous system, and can be set manually or chosen automatically using a priority order.',
        blocks: [
          { type: 'heading', text: 'What a Router ID is' },
          {
            type: 'bullets', items: [
              'Identifies a router inside the autonomous system.',
              'A 32-bit ID — meaning an IPv4 address is configured as the Router ID.',
              'Every router has a unique Router ID inside the autonomous system.',
            ]
          },
          { type: 'heading', text: 'Manual configuration' },
          { type: 'code', language: 'text', code: 'router eigrp <AS number>\n  eigrp router-id 1.1.1.1\n  exit' },
          { type: 'heading', text: 'Automatic selection (if not manually configured)' },
          {
            type: 'bullets', items: [
              'If a loopback interface exists, its IP address becomes the Router ID.',
              'If multiple loopbacks exist, the highest loopback IP address becomes the Router ID.',
              'If no loopbacks exist, the highest physical interface IP address becomes the Router ID.',
            ]
          },
          { type: 'heading', text: 'Verification' },
          { type: 'bullets', items: ['show ip protocols', 'show ip eigrp <AS number>', 'show run | section eigrp'] },
        ],
        quickReference: [{ label: 'Priority order', value: 'Manual > Highest loopback IP > Highest physical IP' }],
      },
      {
        slug: 'eigrp-configuration-neighbourship-conditions-verification',
        title: 'EIGRP Configuration & Neighbourship Conditions',
        group: 'EIGRP Setup',
        description: 'Before two EIGRP routers can become neighbors, several conditions must match exactly — AS number, K-values, passwords, and basic Layer 1 connectivity.',
        blocks: [
          { type: 'heading', text: 'EIGRP Neighbourship Conditions' },
          { type: 'paragraph', text: 'Two routers only form an EIGRP neighborship if all of the following match.' },
          {
            type: 'bullets', items: [
              'Proper Layer 1 connectivity — cable status, speed configuration, duplex configuration, interface status, and MTU must all be in order.',
              'Same network — both routers must be in the same subnet.',
              'Same AS number — the neighbor must belong to the same autonomous system.',
              'Same password — if authentication is configured, both sides must use the same password.',
              'Same K values — both neighbors must use the same K values for metric calculation.',
            ]
          },
          { type: 'heading', text: 'Verifying AS number match' },
          { type: 'bullets', items: ['show ip protocol — check if neighbors show the same AS number.', 'show run | section EIGRP', 'show ip eigrp interfaces'] },
          { type: 'heading', text: 'Verifying password match' },
          { type: 'bullets', items: ['show run interface f0/0', 'show run | section key chain', 'show log | include EIGRP'] },
          { type: 'heading', text: 'Verifying K-value match' },
          { type: 'bullets', items: ['show ip protocols — confirms both routers are using the same K values.'] },
          { type: 'heading', text: 'Verifying Layer 1 connectivity' },
          {
            type: 'bullets', items: [
              'show ip int brief',
              'show interface f0/0',
              'test cable-diagnostics tdr interface f0/0',
              'show cable-diagnostics tdr interface f0/0',
              'show run interface f0/0',
            ]
          },
          { type: 'heading', text: 'EIGRP Configuration' },
          { type: 'code', language: 'text', code: 'router eigrp <AS number>\n  eigrp router-id 1.1.1.1\n  network 192.168.1.0 255.255.255.0   -- (1) advertise a specific network + mask\n  network 0.0.0.0                     -- (2) advertise using the interface\'s own IP/mask (wildcard form)' },
          { type: 'paragraph', text: 'Form (1) advertises a network with an explicit mask. Form (2) advertises by matching any interface IP against 0.0.0.0 — a shortcut that picks up the interface\'s own subnet automatically (e.g. matching an interface configured with 192.168.1.50).' },
          { type: 'heading', text: 'EIGRP Topology practice tasks' },
          {
            type: 'bullets', items: [
              'Task 1: R3 and R6 should each have 7 neighbors in their neighbor table.',
              'Task 2: enable connectivity to all loopbacks in the topology through EIGRP.',
              'Task 3: the lowest loopback IP should become the Router ID.',
            ]
          },
          { type: 'paragraph', text: 'Example topology: EIGRP AS 100, with router-to-router links from the 150.10.xx.0/24 range, across routers R1 through R8 plus their loopbacks.' },
        ],
        quickReference: [
          { label: 'Neighborship needs', value: 'L1 up, same subnet, same AS, same password, same K-values' },
          { label: 'network 0.0.0.0', value: 'Wildcard form — matches interface\'s own IP/mask' },
          { label: 'Verify AS match', value: 'show ip protocol' },
          { label: 'Verify K-values', value: 'show ip protocols' },
        ],
        diagrams: [
          { src: '/diagrams/asnum_wide.png', alt: 'R1 EIGRP 100 and R2 EIGRP 200 — AS number mismatch', caption: 'Prerequisite 1 — same AS number' },
          { src: '/diagrams/passwd_wide.png', alt: 'R1 and R2 with matching password CCNA123', caption: 'Prerequisite 2 — same password' },
          { src: '/diagrams/kval_wide.png', alt: 'R1 and R2 with matching K1 and K3 values', caption: 'Prerequisite 3 — same K values' },
          { src: '/diagrams/topor8_wide.png', alt: 'EIGRP AS 100 topology with R1 through R8', caption: 'EIGRP AS 100 — R1 to R8 topology' },
        ],

      },
      {
        slug: 'eigrp-advanced-settings-timers-traffic-percentage-k-values-path-manipulation',
        title: 'EIGRP Advanced Settings (Timers, Traffic Percentage, K-Values, Path Manipulation)',
        group: 'EIGRP Tuning',
        description: 'EIGRP timers, bandwidth usage, and metric weights can all be tuned per interface, and path selection can be manipulated by adjusting delay.',
        blocks: [
          { type: 'heading', text: '1. Changing EIGRP timers' },
          { type: 'paragraph', text: 'EIGRP maintains two timers in a 1:3 ratio — the Hello Timer (default 5 seconds) and the Hold-down Timer (default 15 seconds). Timers can be adjusted to improve convergence time. Timer configuration happens per interface, so each EIGRP interface can have different timers.' },
          { type: 'code', language: 'text', code: 'interface f0/0\n  ip eigrp hello-interval 2\n  ip eigrp hold-time 6\n  no shutdown\n  exit' },
          { type: 'paragraph', text: 'Verification: show run interface f0/0, show ip eigrp interfaces, show ip protocols, show ip eigrp neighbors.' },
          { type: 'heading', text: '2. Configuring EIGRP traffic percentage on interfaces' },
          { type: 'paragraph', text: 'This controls how much of an interface\'s bandwidth percentage EIGRP is allowed to use.' },
          { type: 'code', language: 'text', code: 'interface f0/0\n  ip bandwidth-percent eigrp 100 40\n  no shutdown\n  exit' },
          { type: 'paragraph', text: 'Verification: show run interface f0/0.' },
          { type: 'heading', text: '3. Changing K-values' },
          { type: 'paragraph', text: 'By default EIGRP uses K1 and K3 (Bandwidth and Delay) for metric calculation, but this can be changed — for example, to also include MTU in the calculation.' },
          { type: 'code', language: 'text', code: 'router eigrp <AS number>\n  metric weights 0 1 0 1 0 1\n  no shutdown\n  exit' },
          { type: 'paragraph', text: 'Every router in the autonomous system must use the same K-values — this is one of the EIGRP neighborship conditions.' },
          { type: 'paragraph', text: 'Verification: show ip protocols, show run | section eigrp.' },
          { type: 'heading', text: 'EIGRP path manipulation via delay' },
          { type: 'paragraph', text: 'Path selection can be manipulated by changing the delay value on an interface. Configuring a higher delay produces a higher metric value on that path — so a previously-backup path can be forced to become the best path (or vice versa).' },
          { type: 'code', language: 'text', code: 'interface <name>\n  delay 200\n  no shutdown\n  exit' },
          { type: 'paragraph', text: 'Verification: show run interface, show ip eigrp topology <network/subnet> (e.g. 192.168.30.0/24), show ip route <network/subnet>.' },
        ],
        quickReference: [
          { label: 'Hello / Hold-down default', value: '5s / 15s, 1:3 ratio' },
          { label: 'Default K-values used', value: 'K1 (Bandwidth), K3 (Delay)' },
          { label: 'Path manipulation', value: 'Higher delay -> higher metric -> less preferred path' },
        ],
        diagrams: [
          { src: '/diagrams/we1_wide.png', alt: 'R1, R2, R3 EIGRP timers diagram', caption: 'EIGRP timers — Hello 5s / Hold-down 15s' },
          { src: '/diagrams/we2_wide.png', alt: 'EIGRP interface traffic percentage', caption: 'EIGRP traffic — interface utilization %' },
          { src: '/diagrams/we3_wide.png', alt: 'EIGRP path calculation hexagon', caption: 'EIGRP path calculation — hexagonal topology' },
        ],
      },
      {
        slug: 'eigrp-load-balancing-equal-cost-vs-unequal-cost-verification',
        title: 'EIGRP Load Balancing (Equal-cost vs. Unequal-cost) and Verification',
        group: 'EIGRP Tuning',
        description: 'EIGRP can spread traffic across multiple best paths by default, and across best-plus-backup paths when variance is configured.',
        blocks: [
          { type: 'heading', text: 'Load balancing basics' },
          {
            type: 'bullets', items: [
              'If a router has multiple best paths to reach a destination network, it can balance traffic across them — this is called load balancing.',
              'In IGP protocols, load balancing is enabled by default.',
              'EIGRP load-balances across up to 4 paths by default, and a maximum of 16 paths.',
              'EIGRP supports two types: Equal-cost load balancing and Unequal-cost load balancing.',
            ]
          },
          { type: 'heading', text: 'Equal-cost load balancing' },
          {
            type: 'bullets', items: [
              'Load-balances traffic only through the best (equal-metric) paths.',
              'Enabled by default.',
            ]
          },
          { type: 'code', language: 'text', code: 'router eigrp <AS number>\n  maximum-paths 1    -> load balancing disabled\n  maximum-paths 4    -> default\n  maximum-paths 16   -> maximum\n  exit' },
          { type: 'heading', text: 'Unequal-cost load balancing' },
          {
            type: 'bullets', items: [
              'Performs load balancing across both best and backup paths.',
              'Disabled by default — enabled by changing the variance value.',
              'Variance range: 1 – 128. Default variance is 1, meaning unequal-cost load balancing is off.',
              'Formula: a backup path qualifies for load balancing if its metric ≤ Variance × FD (the Feasible Distance of the best path).',
            ]
          },
          { type: 'code', language: 'text', code: 'Example: Variance = 3, FD = 1000\n3 × 1000 = 3000 — any path with metric ≤ 3000 qualifies\n\nR1 routing table for 192.168.30.0/24:\n  via R3 — metric 1000 (best)\n  via R2 — metric 2000 (qualifies, ≤ 3000)\n  via R4 — metric 3000 (qualifies, ≤ 3000)' },
          { type: 'paragraph', text: 'Because of the variance change, these backup paths are now stored in the routing table (not just the topology table) and actively used for forwarding.' },
          { type: 'heading', text: 'Verification and debugging commands' },
          {
            type: 'bullets', items: [
              'show ip route',
              'show ip eigrp topology',
              'show run | section eigrp',
              'show log | include <text>',
              'debug ip eigrp neighbors — live logs of neighbor events',
              'debug ip eigrp route — live logs of route changes',
              'debug ip eigrp ? — lists available debug options',
              'undebug all — disables all active debugging',
            ]
          },
          { type: 'heading', text: 'Interface bandwidth reference' },
          {
            type: 'table', headers: ['Interface', 'BW formula (10^7 / bandwidth)', 'Result'], rows: [
              ['Fast Ethernet', '10,000,000 / 100,000 kbps', '100'],
              ['Gigabit Ethernet', '10,000,000 / 1,000,000 kbps', '10'],
            ]
          },
        ],
        quickReference: [
          { label: 'Default max paths', value: '4 (max 16)' },
          { label: 'Equal-cost', value: 'Enabled by default, best paths only' },
          { label: 'Unequal-cost', value: 'Disabled by default, controlled by variance' },
          { label: 'Variance formula', value: 'Path qualifies if metric ≤ Variance × FD' },
          { label: 'Debug all off', value: 'undebug all' },
        ],
        diagrams: [
          { src: '/diagrams/unequalloadd_wide.png', alt: 'Unequal cost load balancing — R1 to R5 topology with EIGRP variance', caption: 'Unequal-cost load balancing — EIGRP variance' },
        ],
      },
      {
        slug: 'ospf-introduction-open-shortest-path-first-link-state-routing-protocol',
        title: 'OSPF Introduction (Open Shortest Path First, Link-State Routing Protocol)',
        group: 'OSPF Theory',
        description: 'OSPF is an open-standard link-state routing protocol developed by the IETF. It uses interface bandwidth to calculate the best path and comes in two active versions — OSPFv2 for IPv4 and OSPFv3 for IPv6.',
        blocks: [
          { type: 'heading', text: 'What OSPF is' },
          { type: 'paragraph', text: 'OSPF stands for Open Shortest Path First. It is a link-state routing protocol designed to enable communication inside an autonomous system.' },

          { type: 'heading', text: 'Key characteristics' },
          {
            type: 'bullets', items: [
              'It is a link-state routing protocol.',
              'It uses interface bandwidth to calculate the best path.',
              'It is an open-standard routing protocol — supported by every vendor.',
              'It was developed by the IETF (Internet Engineering Task Force).',
              'It is an Interior Gateway Protocol (IGP) — used for routing inside an autonomous system.',
              'Its metric is called "cost", which is derived from interface bandwidth.',
            ]
          },

          { type: 'heading', text: 'Why "link-state"' },
          { type: 'paragraph', text: 'Unlike distance-vector protocols (RIP, EIGRP) where a router only knows what its neighbours tell it, a link-state protocol builds a complete map of the topology. Every router floods information about its own links to every other router, and each router independently runs the Shortest Path First (SPF) algorithm on that shared map to calculate the best route to every destination.' },

          { type: 'heading', text: 'Versions of OSPF' },
          {
            type: 'table', headers: ['Version', 'Purpose'], rows: [
              ['OSPFv1', 'Never made it out of the drawing board — experimental only'],
              ['OSPFv2', 'IPv4 routing — the version in production today'],
              ['OSPFv3', 'IPv6 routing'],
            ]
          },

          { type: 'heading', text: 'Verification commands' },
          {
            type: 'bullets', items: [
              '# show ip route',
              '# show ip ospf topology',
              '# show run | section ospf',
              '# show log | include <keyword>',
              '# debug ip ospf neighbor',
              '# debug ip ospf route',
              '# debug ip ospf ?',
              '# u all  — disable all debugging',
            ]
          },
        ],
        quickReference: [
          { label: 'Full name', value: 'Open Shortest Path First' },
          { label: 'Type', value: 'Link-state routing protocol' },
          { label: 'Metric', value: 'Cost (from interface bandwidth)' },
          { label: 'Standard', value: 'Open — IETF' },
          { label: 'Scope', value: 'IGP — inside an autonomous system' },
          { label: 'OSPFv2 / OSPFv3', value: 'IPv4 / IPv6' },
        ],
      },
      {
        slug: 'ospf-cost-calculation-reference-bandwidth-adjustment',
        title: 'OSPF Cost Calculation & Reference Bandwidth Adjustment',
        group: 'OSPF Theory',
        description: 'OSPF\'s metric is called Cost, calculated from reference bandwidth divided by interface bandwidth — the lowest cost path wins.',
        blocks: [
          { type: 'heading', text: 'OSPF Cost' },
          {
            type: 'bullets', items: [
              'The metric of OSPF is interface bandwidth.',
              'The metric value OSPF uses to calculate the best path is called Cost.',
              'The lowest cost path becomes the best path.',
            ]
          },
          { type: 'heading', text: 'Cost equation' },
          { type: 'code', language: 'text', code: 'Cost = Reference Bandwidth / Interface Bandwidth' },
          { type: 'paragraph', text: 'Default reference bandwidth is 100.' },
          { type: 'heading', text: 'Default cost values (reference bandwidth = 100)' },
          {
            type: 'table', headers: ['Interface', 'Calculation', 'Cost'], rows: [
              ['Ethernet', '100 / 10', '10'],
              ['Fast Ethernet', '100 / 100', '1'],
              ['Gigabit Ethernet', '100 / 1000', '0.1'],
            ]
          },
          { type: 'heading', text: 'The problem' },
          { type: 'paragraph', text: 'OSPF cost cannot be a fraction — a calculated value of 0.1 gets rounded up to 1. This means Fast Ethernet and Gigabit Ethernet end up with the same cost value (1), even though Gigabit is 10× faster — which distorts path calculation.' },
          { type: 'heading', text: 'The fix — increase the reference bandwidth' },
          { type: 'paragraph', text: 'Raising the reference bandwidth to 1000 fixes the rounding problem:' },
          {
            type: 'table', headers: ['Interface', 'Calculation', 'Cost'], rows: [
              ['Ethernet', '1000 / 10', '100'],
              ['Fast Ethernet', '1000 / 100', '10'],
              ['Gigabit Ethernet', '1000 / 1000', '1'],
            ]
          },
          { type: 'paragraph', text: 'The reference bandwidth must be identical on every router in the autonomous system, or it will distort path calculation across the topology.' },
        ],
        quickReference: [
          { label: 'Cost formula', value: 'Reference Bandwidth / Interface Bandwidth' },
          { label: 'Default reference BW', value: '100' },
          { label: 'Fast Ethernet cost (default)', value: '1' },
          { label: 'Gigabit Ethernet cost (default)', value: '0.1 -> rounds to 1 (problem)' },
          { label: 'Fix', value: 'Raise reference bandwidth (e.g. to 1000), same on every router' },
        ],
        diagrams: [
          { src: '/diagrams/efg.png', alt: 'OSPF path calculation — Ethernet, FastEthernet, and GigabitEthernet link costs', caption: 'OSPF path calculation — Ethernet / FastEthernet / GigabitEthernet cost comparison' },
        ],
      },
      {
        slug: 'ospf-process-id-vs-eigrp-as-number',
        title: 'OSPF Process ID vs EIGRP AS Number',
        group: 'OSPF Theory',
        description: 'OSPF uses a Process ID instead of an AS number, but unlike EIGRP\'s AS number, it is only locally significant to the router.',
        blocks: [
          {
            type: 'bullets', items: [
              'To identify the autonomous system, EIGRP uses an AS number — OSPF instead uses a Process ID.',
              'It is a 16-bit number (1 – 65536).',
              'Key difference: the Process ID in OSPF is only locally significant — the OSPF router does not share Process ID information through its packets.',
            ]
          },
        ],
        quickReference: [
          { label: 'OSPF Process ID', value: '16-bit (1–65536), locally significant only' },
          { label: 'vs. EIGRP AS number', value: 'EIGRP AS must match between neighbors; OSPF Process ID does not' },
        ],
        diagrams: [
          { src: '/diagrams/evsos.png', alt: 'EIGRP AS 100 vs OSPF Process ID 100 comparison', caption: 'EIGRP AS 100 vs OSPF Process ID 100 — different meanings' },
        ],
      },
      {
        slug: 'ospf-area-concept-backbone-standard-stub',
        title: 'OSPF Area Concept (Backbone, Standard, Stub)',
        group: 'OSPF Theory',
        description: 'OSPF divides a large autonomous system into areas to prevent performance overload, with Area 0 as the mandatory backbone connecting all other areas.',
        blocks: [
          { type: 'heading', text: 'Why areas exist' },
          {
            type: 'bullets', items: [
              'OSPF has no hop count limitation, so it can support an unlimited number of routers/networks inside an autonomous system.',
              'This can create a performance overload issue on routers.',
              'To solve this, OSPF uses the area concept — the entire autonomous system is divided into multiple areas, each with its own database.',
            ]
          },
          { type: 'heading', text: 'Backbone area' },
          {
            type: 'bullets', items: [
              'Area 0 is the backbone area — it connects all other standard areas.',
              'Every standard area must be connected to Area 0, or there will be no inter-area communication.',
            ]
          },
          { type: 'heading', text: 'Standard area' },
          {
            type: 'bullets', items: [
              'Any number can be used to represent a standard area.',
              'Cisco recommends a maximum of 50 routers per standard area.',
            ]
          },
          { type: 'heading', text: 'Stub area' },
          {
            type: 'bullets', items: [
              'Used to filter routes within an area.',
              'Can filter routes coming from other areas and from other autonomous systems.',
            ]
          },
        ],
        quickReference: [
          { label: 'Area 0', value: 'Backbone — mandatory hub for all standard areas' },
          { label: 'Standard area', value: 'Any number, Cisco recommends max 50 routers' },
          { label: 'Stub area', value: 'Filters routes from other areas/AS' },
        ],
        diagrams: [
          { src: '/diagrams/ospfarea.png', alt: 'OSPF multi-area topology — Area 0 (backbone), Area 16, Area 21, Area 45, Area 89', caption: 'OSPF areas — backbone (Area 0) and non-backbone areas' },
        ],
      },
      {
        slug: 'ospf-tables-neighbor-routing-topology',
        title: 'OSPF Tables (Neighbor, Routing, Topology)',
        group: 'OSPF Theory',
        description: 'OSPF maintains three tables — the neighbor table tracks adjacencies, the routing table holds the lowest-cost paths, and the topology table holds every known path in the area.',
        blocks: [
          { type: 'heading', text: '1. Neighbor table' },
          { type: 'paragraph', text: 'Stores neighborship information — in OSPF, this relationship is called adjacency.' },
          { type: 'bullets', items: ['show ip ospf neighbor', 'show ip ospf neighbor <process ID, e.g. 100>', 'show ip ospf neighbor <interface>'] },
          { type: 'heading', text: '2. Routing table' },
          { type: 'paragraph', text: 'Stores the best paths, based on lowest cumulative cost.' },
          { type: 'bullets', items: ['show ip route', 'show ip route ospf', 'show ip route ospf <process ID>', 'show ip route <network/subnet> (e.g. 192.168.1.0/24)'] },
          { type: 'heading', text: '3. Topology table' },
          { type: 'paragraph', text: 'Contains the list of all networks and all possible routes inside an area.' },
        ],
        quickReference: [
          { label: 'OSPF adjacency', value: 'OSPF\'s term for a neighbor relationship' },
          { label: 'Routing table sort key', value: 'Lowest cumulative cost' },
        ],
      },
      {
        slug: 'ospf-area-types-backbone-standard-stub',
        title: 'OSPF Area Types',
        group: 'OSPF Theory',
        description: 'A more detailed look at the three area types — Backbone, Standard, and Stub — and what each is used for.',
        blocks: [
          { type: 'heading', text: 'Backbone area' },
          { type: 'paragraph', text: 'Area 0 is the backbone area. Every standard/normal area must connect to Area 0 to enable inter-area communication.' },
          { type: 'heading', text: 'Standard area' },
          { type: 'paragraph', text: 'Any number can represent this area type. Cisco recommends a maximum of 50 routers in a standard area.' },
          { type: 'heading', text: 'Stub area' },
          { type: 'paragraph', text: 'Used to filter routes in an area — it can filter routes from other areas and routes from other autonomous systems.' },
        ],
        quickReference: [
          { label: 'Area 0', value: 'Backbone — required hub' },
          { label: 'Standard', value: 'Max 50 routers (Cisco recommendation)' },
          { label: 'Stub', value: 'Filters external/inter-area routes' },
        ],
      },
      {
        slug: 'ospf-packet-types-hello-dbd-lsr-lsu-lsack',
        title: 'OSPF Packet Types (Hello, DBD, LSR, LSU, LSAck)',
        group: 'OSPF Theory',
        description: 'OSPF uses five packet types to discover neighbours, exchange topology information, and acknowledge delivery. Each plays a distinct role in building and maintaining the link-state database.',
        blocks: [
          { type: 'heading', text: '1. Hello packet' },
          {
            type: 'bullets', items: [
              'Establishes and maintains OSPF neighborship.',
              'OSPF maintains a 1:4 ratio between its hello and dead timers.',
              'Hello Interval — 10 seconds (default).',
              'Dead Interval — 40 seconds (default).',
              'The timers are critical — they are one of the conditions two routers must agree on to become neighbours.',
            ]
          },

          { type: 'heading', text: '2. DBD packet (Database Descriptor)' },
          {
            type: 'bullets', items: [
              'Contains a summarized view of the router\'s LSDB (Link-State Database) — the routing / topology information.',
              'During the initial (full) update, the DBD acts like an introduction packet between neighbours.',
              'During a partial update, routers exchange DBDs to compare topology changes.',
            ]
          },

          { type: 'heading', text: '3. LSR packet (Link-State Request)' },
          { type: 'paragraph', text: 'Used to request specific link-state records that the neighbour has but this router does not — the router asks for the missing portion of the LSDB.' },

          { type: 'heading', text: '4. LSU packet (Link-State Update)' },
          {
            type: 'bullets', items: [
              'Carries the actual link-state database contents.',
              'Contains multiple types of link-state information called LSAs (Link-State Advertisements).',
              'There are 9 types of LSAs in total, but the basic/commonly used ones are 7.',
            ]
          },

          { type: 'heading', text: '5. LSAck packet' },
          { type: 'paragraph', text: 'Acknowledges receipt of an LSA — confirms the LSU was received without error.' },

          { type: 'heading', text: 'How they work together' },
          { type: 'code', language: 'text', code: 'Hello        →  establish/maintain neighborship\nDBD          →  summarize my LSDB, compare with yours\nLSR          →  request the LSAs I am missing\nLSU          →  send the requested LSAs\nLSAck        →  confirm I received the LSU' },
          { type: 'heading', text: '6. Loading state — where LSR/LSU/LSAck actually flow' },
          { type: 'paragraph', text: 'After the Exchange state, routers enter Loading — this is where they finally exchange the actual link-state records they were missing. The LSR, LSU, and LSAck packets all occur in this state.' },

          { type: 'heading', text: '7. Full state — converged' },
          { type: 'paragraph', text: 'Once every LSR has been answered with an LSU and acknowledged, the routers have identical LSDBs. Full state means the routers are fully converged and a full-level adjacency has been established.' },
        ],
        quickReference: [
          { label: 'Hello interval', value: '10 seconds (default)' },
          { label: 'Dead interval', value: '40 seconds (default)' },
          { label: 'Timer ratio', value: '1:4 (hello : dead)' },
          { label: 'Packet types', value: 'Hello, DBD, LSR, LSU, LSAck' },
          { label: 'LSA types', value: '9 total, 7 basic' },
          { label: 'MTU check', value: 'Happens during the DBD exchange — mismatch leaves neighbors stuck in ExStart' },
        ],
      },
      {
        slug: 'ospf-adjacency-states-down-init-two-way-exstart-exchange-loading-full',
        title: 'OSPF Adjacency States (Down → Init → Two-Way → ExStart → Exchange → Loading → Full)',
        group: 'OSPF Theory',
        description: 'OSPF neighbours progress through seven states as they discover each other, exchange topology information, and reach full adjacency.',
        blocks: [
          { type: 'heading', text: 'The seven states' },
          {
            type: 'table', headers: ['State', 'What happens'], rows: [
              ['Down', 'No Hello packets received from the neighbour yet — the initial state.'],
              ['Init', 'Hello received, but the neighbour has not yet listed this router in its own Hello.'],
              ['Two-Way', 'Both routers have seen each other in Hellos — bidirectional communication established. DR/BDR election happens here.'],
              ['ExStart', 'Master/slave negotiation — routers agree on who initiates the DBD exchange and at what sequence number.'],
              ['Exchange', 'DBD packets are exchanged — each router summarizes its LSDB so the other can see what it needs.'],
              ['Loading', 'LSR / LSU exchange — each router requests and receives the missing LSAs.'],
              ['Full', 'Both routers have identical LSDBs — the adjacency is complete and routes can be installed.'],
            ]
          },

          { type: 'heading', text: 'Key points' },
          {
            type: 'bullets', items: [
              'Two-Way is the minimum required state for DR/BDR election to happen — before that, OSPF doesn\'t know who the candidates are.',
              'Full is the final, stable state — this is what you want to see in "show ip ospf neighbor" for adjacencies that should be working.',
              'Point-to-point networks skip the DR/BDR election — they go straight from Two-Way to ExStart because there\'s no election needed.',
              'Two DRothers on the same broadcast segment only ever reach Two-Way with each other (that\'s normal and expected).',
            ]
          },
        ],
        quickReference: [
          { label: 'Order', value: 'Down → Init → Two-Way → ExStart → Exchange → Loading → Full' },
          { label: 'Election happens at', value: 'Two-Way' },
          { label: 'Route installation', value: 'Only at Full' },
          { label: 'Point-to-point networks', value: 'Skip DR/BDR election' },
        ],
        diagrams: [
          { src: '/diagrams/ospfadj.png', alt: 'OSPF adjacency state progression — Down through Full', caption: 'OSPF adjacency states — Down to Full' },
        ],
      },
      {
        slug: 'ospf-router-id-selection-resetting-ospf-process',
        title: 'OSPF Router-ID Selection & Resetting OSPF Process',
        group: 'OSPF Operation',
        description: 'Router-ID can be set manually or chosen automatically from loopback/interface IPs, but a manual change only takes effect after the OSPF process is restarted.',
        blocks: [
          { type: 'heading', text: 'Manual configuration' },
          { type: 'code', language: 'text', code: 'router ospf 100\n  router-id 1.1.1.1\n  exit' },
          { type: 'heading', text: 'Automatic selection' },
          {
            type: 'bullets', items: [
              'The router automatically selects the loopback IP address as the Router-ID.',
              'If multiple loopbacks exist, the highest loopback IP address becomes the Router-ID.',
              'If there are no loopbacks, the highest interface IP address becomes the Router-ID.',
            ]
          },
          { type: 'heading', text: 'Resetting the OSPF process' },
          { type: 'paragraph', text: 'Router-ID election only happens once. If a Router-ID is already elected and you try to change it manually, the change will not take effect until the OSPF process is restarted.' },
          { type: 'code', language: 'text', code: 'R1# clear ip ospf process\n# yes' },
          { type: 'heading', text: 'Verification' },
          {
            type: 'bullets', items: [
              'show ip protocols',
              'show run | section ospf — shows whether the Router-ID was selected automatically or configured manually',
            ]
          },
        ],
        quickReference: [
          { label: 'Auto selection priority', value: 'Highest loopback IP > highest interface IP' },
          { label: 'Apply manual change', value: 'clear ip ospf process' },
        ],
      },
      {
        slug: 'ospf-router-types-abr-asbr',
        title: 'OSPF Router Types (ABR, ASBR)',
        group: 'OSPF Operation',
        description: 'An ABR sits between a standard area and the backbone; an ASBR sits at the boundary between two autonomous systems and handles redistribution.',
        blocks: [
          { type: 'heading', text: 'ABR (Area Border Router)' },
          { type: 'paragraph', text: 'The border router that connects a standard area with the backbone area.' },
          { type: 'heading', text: 'ASBR (Autonomous System Border Router)' },
          {
            type: 'bullets', items: [
              'The border router that connects two autonomous systems.',
              'Redistribution configuration takes place on this router.',
            ]
          },
          { type: 'paragraph', text: 'Other OSPF router roles — DR (Designated Router), BDR (Backup Designated Router), and DROther — are covered in the DR/BDR election subtopic.' },
        ],
        quickReference: [
          { label: 'ABR', value: 'Standard area <-> Backbone area' },
          { label: 'ASBR', value: 'Between two autonomous systems; handles redistribution' },
        ],
        diagrams: [
          { src: '/diagrams/ospfrouters.png', alt: 'OSPF router types — ABR, ASBR, DR, BDR, DRother with two AS clouds', caption: 'OSPF router types — ABR, ASBR, DR, BDR, DRother' },
        ],
      },
      {
        slug: 'ospf-dr-bdr-election-in-bma-networks-multicast-addresses',
        title: 'OSPF DR/BDR Election in BMA Networks & Multicast Addresses (224.0.0.5, 224.0.0.6)',
        group: 'OSPF Operation',
        description: 'On broadcast multi-access networks, OSPF elects a DR and BDR to prevent update-flooding, using two dedicated multicast addresses instead of the split-horizon rule other protocols use.',
        blocks: [
          { type: 'heading', text: 'The flooding problem' },
          {
            type: 'bullets', items: [
              'In a BMA (Broadcast Multi-Access) network, routers form a full mesh neighborship.',
              'Normally, a router shares any update it receives with all of its neighbors — in a full mesh, this creates a flooding situation (LSA flooding).',
              'EIGRP, RIP, and BGP solve this with the split-horizon rule: a router will not send an update back out the same interface it learned it from.',
              'OSPF does not use split-horizon — it solves the problem differently.',
            ]
          },
          { type: 'heading', text: 'DR / BDR election' },
          {
            type: 'bullets', items: [
              'One router in the BMA network is elected DR (Designated Router) — it acts as the leader for the group.',
              'Another router is elected BDR (Backup Designated Router) — a backup for the DR, for redundancy.',
              'The remaining routers become DROther.',
            ]
          },
          { type: 'heading', text: 'How updates flow' },
          {
            type: 'bullets', items: [
              'When a router receives an update, it shares it with the DR and BDR using multicast address 224.0.0.6.',
              'The DR then shares it with the rest of the routers using multicast address 224.0.0.5.',
              'This two-step relay avoids the flooding problem entirely.',
            ]
          },

        ],
        quickReference: [
          { label: 'To DR/BDR', value: 'Multicast 224.0.0.6' },
          { label: 'DR to everyone', value: 'Multicast 224.0.0.5' },
          { label: 'DROther', value: 'Non-DR/BDR routers in a BMA network' },
          { label: 'Adjacency states', value: 'Down -> Two-way -> Full' },
        ],
        diagrams: [
          { src: '/diagrams/ospfdr.png', alt: 'OSPF DR/BDR topology — Full and Two-way adjacency relationships', caption: 'DR / BDR — Full and Two-way adjacencies' },
        ],
      },
      {
        slug: 'ospf-dr-bdr-election-criteria-priority-and-router-id',
        title: 'OSPF DR / BDR Election (Priority & Router-ID)',
        group: 'OSPF Operation',
        description: 'The Designated Router and Backup Designated Router are elected on broadcast segments using two criteria: highest OSPF priority, then highest Router-ID as a tiebreaker.',
        blocks: [
          { type: 'heading', text: 'Why DR / BDR exist' },
          { type: 'paragraph', text: 'On a broadcast segment (like an Ethernet LAN), every router would otherwise need to form a full adjacency with every other router — an n × (n−1) / 2 problem. OSPF elects one Designated Router (DR) and one Backup (BDR) so the rest of the routers only form full adjacencies with those two.' },

          { type: 'heading', text: 'Election criteria — two rules' },
          { type: 'paragraph', text: 'DR and BDR are elected based on two criteria, applied in order:' },

          { type: 'heading', text: '1. Highest priority' },
          {
            type: 'bullets', items: [
              'Priority is an 8-bit value — range 0 to 255.',
              'Default priority is 1.',
              'The router with the highest priority becomes the DR.',
              'Priority can be manually changed to influence the election.',
              'If priority is set to 0, that router will not participate in DR / BDR election.',
            ]
          },

          { type: 'heading', text: '2. Highest Router-ID (tiebreaker)' },
          { type: 'paragraph', text: 'If two or more routers tie on priority, the router with the highest Router-ID becomes DR, and the router with the second-highest Router-ID becomes BDR.' },

          { type: 'heading', text: 'Changing priority' },
          { type: 'code', language: 'text', code: '# interface f0/0\n# ip ospf priority 10\n# no shutdown\n# exit' },

          { type: 'heading', text: 'Neighbour state indicators' },
          {
            type: 'bullets', items: [
              'DR | Full — neighbour is a DR and has a full-level adjacency.',
              'BDR | Full — neighbour is a BDR and has a full-level adjacency.',
              'DR-Other | Full — neighbour is a DR-Other and has a full-level adjacency.',
              'DR-Other | Two-way — neighbour is a DR-Other with only a two-way adjacency.',
              '– | Full — neighbour has no DR / BDR / DR-Other role but has a full-level adjacency. This happens on a point-to-point OSPF network, where no DR / BDR election occurs.',
            ]
          },

          { type: 'heading', text: 'Verification' },
          { type: 'code', language: 'text', code: '# show ip ospf neighbor\n# show run interface f0/0' },
        ],
        quickReference: [
          { label: 'Priority range', value: '0 – 255 (8-bit)' },
          { label: 'Default priority', value: '1' },
          { label: 'Priority 0', value: 'Router does not participate in election' },
          { label: 'Tiebreaker', value: 'Highest Router-ID' },
          { label: 'Verify', value: 'show ip ospf neighbor' },
        ],
        diagrams: [
          { src: '/diagrams/ospfdrelect.png', alt: 'OSPF DR/BDR election topology — R1, R2, R3, R4 with priority values', caption: 'DR/BDR election — R1 to R4 with priority values' },
        ],
      },
      {
        slug: 'ospf-lsa-types-and-external-routes',
        title: 'OSPF LSA Types & External Routes (Type 1–7)',
        group: 'OSPF Theory',
        description: 'The seven practical LSA types OSPF uses to share topology information, and the four kinds of external routes they produce (E1, E2, N1, N2).',
        blocks: [
          { type: 'heading', text: 'LSA types — the ones that matter' },

          { type: 'heading', text: 'Type 1 — Router LSA' },
          {
            type: 'bullets', items: [
              'Generated by every router inside the autonomous system.',
              'Represents the link-state information of networks inside an area.',
              'Propagated only between routers inside the same area.',
              'Responsible for Intra-Area communication.',
              'Appears in the routing table as [O].',
            ]
          },

          { type: 'heading', text: 'Type 2 — Network LSA' },
          {
            type: 'bullets', items: [
              'Generated by the DR (Designated Router) of a broadcast segment.',
              'Contains the list of neighbors connected to the DR.',
            ]
          },

          { type: 'heading', text: 'Type 3 — Summary LSA' },
          {
            type: 'bullets', items: [
              'Represents routing/network information from other areas.',
              'Generated by the ABR (Area Border Router).',
              'Responsible for Inter-Area communication.',
            ]
          },

          { type: 'heading', text: 'Type 4 — ASBR Summary LSA' },
          {
            type: 'bullets', items: [
              'Generated by the ABR.',
              'Carries information about the ASBR.',
            ]
          },

          { type: 'heading', text: 'Type 5 — External LSA' },
          {
            type: 'bullets', items: [
              'Represents routing/network information from another autonomous system.',
              'Generated by the ASBR.',
              'Responsible for Inter-AS communication.',
              'Appears in the routing table as [E2].',
            ]
          },

          { type: 'heading', text: 'Type 6 — Multicast LSA' },
          { type: 'paragraph', text: 'Responsible for multicast routing and communication. (Not commonly used — multicast OSPF is a separate feature.)' },

          { type: 'heading', text: 'Type 7 — NSSA LSA (Not-So-Stub-Area)' },
          {
            type: 'bullets', items: [
              'Used inside NSSA stub areas.',
              'LSA 5 gets converted to LSA 7 for these areas.',
              'When converting E-route types to N-route types: E2 -> N2, E1 -> N1.',
            ]
          },

          { type: 'heading', text: 'External route types (E1, E2, N1, N2)' },
          { type: 'paragraph', text: 'External routes come in four flavors, depending on which LSA carries them and whether they include internal cost.' },
          {
            type: 'table', headers: ['Type', 'LSA', 'Priority', 'Carries internal cost?'], rows: [
              ['E1', 'LSA 5', 'More', 'Yes'],
              ['E2', 'LSA 5', 'Less', 'No (this is the default external route)'],
              ['N1', 'LSA 7', 'More', 'Yes'],
              ['N2', 'LSA 7', 'Less', 'No (default external route in NSSA)'],
            ]
          },
          { type: 'paragraph', text: 'These external route types can be used to enable high availability on an ASBR — E1/N1 for the primary path, E2/N2 for the backup.' },

          { type: 'heading', text: 'What a single LSU can contain' },
          { type: 'paragraph', text: 'One LSU packet can carry multiple LSA types at once. Example of what each router role contributes:' },
          { type: 'code', language: 'text', code: 'DROther  DR      ABR      ASBR\n-------  ------  -------  ------\nLSA 1    LSA 1   LSA 1    LSA 1\n         LSA 2   LSA 3    LSA 5\n                 LSA 4' },
        ],
        quickReference: [
          { label: 'Type 1 (Router)', value: 'All routers, intra-area, [O] in routing table' },
          { label: 'Type 2 (Network)', value: 'Generated by DR, lists attached neighbors' },
          { label: 'Type 3 (Summary)', value: 'Generated by ABR, inter-area' },
          { label: 'Type 4 (ASBR Summary)', value: 'Generated by ABR, locates the ASBR' },
          { label: 'Type 5 (External)', value: 'Generated by ASBR, inter-AS, [E2]' },
          { label: 'Type 6 (Multicast)', value: 'Multicast routing (MOSPF)' },
          { label: 'Type 7 (NSSA)', value: 'NSSA areas, replaces LSA 5 inside them' },
          { label: 'E1 / E2', value: 'E1 = with internal cost (preferred); E2 = without (default)' },
          { label: 'N1 / N2', value: 'Same idea for NSSA areas; N1 preferred over N2' },
        ],
        diagrams: [
          { src: '/diagrams/ospflsa_wide.png', alt: 'OSPF LSA type overview — types 1 through 7', caption: 'OSPF LSA types overview' },
          { src: '/diagrams/asbrredund.png', alt: 'ASBR redundancy with primary (E1) and secondary (E2) paths', caption: 'ASBR redundancy — E1 primary, E2 backup' },
        ],
      },
      {
        slug: 'ospf-basic-configuration-wildcard-masks-neighborship-conditions',
        title: 'OSPF Basic Configuration, Wildcard Masks & Neighborship Conditions',
        group: 'OSPF Theory',
        description: 'How to configure OSPF, how wildcard masks differ from subnet masks, and the seven things two routers must match before they form an adjacency.',
        blocks: [
          { type: 'heading', text: 'OSPF Configuration' },
          { type: 'paragraph', text: 'OSPF is enabled with a process ID, a Router-ID, and one or more network statements. Each network statement binds an interface to an area.' },
          { type: 'code', language: 'text', code: 'router ospf 100\n  router-id 1.1.1.1\n  network 192.168.1.0 0.0.0.255 area 1     -- (1) network + wildcard mask\n  network 0.0.0.0 area 1                  -- (2) match by interface IP + wildcard\n  exit' },
          { type: 'paragraph', text: 'Form (1) advertises a network with an explicit wildcard mask. Form (2) uses 0.0.0.0 as a wildcard and matches any interface whose IP equals the address given on the statement — a shortcut to enable OSPF on exactly one interface without having to write out the subnet.' },

          { type: 'heading', text: 'Wildcard Mask vs Subnet Mask' },
          { type: 'paragraph', text: 'A wildcard mask is the inverse of a subnet mask. Where a subnet mask uses 1 to mean "network" and 0 to mean "host", the wildcard uses 0 to mean "must match" and 1 to mean "don\'t care".' },
          { type: 'paragraph', text: 'To convert a subnet mask to a wildcard mask, subtract the subnet mask from 255.255.255.255:' },
          { type: 'code', language: 'text', code: '255.255.255.255\n(-) 255.255.255.128\n-----------------\n    0.  0.  0.127\n\n255.255.255.255\n(-) 255.255.255.252\n-----------------\n    0.  0.  0.  3' },
          { type: 'heading', text: 'Common wildcard masks' },
          {
            type: 'table', headers: ['Subnet mask', 'Wildcard mask'], rows: [
              ['255.0.0.0     (Class A)', '0.255.255.255'],
              ['255.255.0.0   (Class B)', '0.0.255.255'],
              ['255.255.255.0 (Class C)', '0.0.0.255'],
              ['/25  255.255.255.128', '0.0.0.127'],
              ['/30  255.255.255.252', '0.0.0.3'],
            ]
          },

          { type: 'heading', text: 'OSPF Neighborship Conditions' },
          { type: 'paragraph', text: 'Two routers will only form an OSPF adjacency if every one of these conditions matches.' },
          {
            type: 'bullets', items: [
              '(i) Same Area',
              '(ii) Same Network',
              '(iii) Same Timers',
              '(iv) Same MTU — if the MTU differs, the neighborship gets stuck in ExStart state',
              '(v) Same Authentication',
              '(vi) Same Stub Area',
              '(vii) Different Router ID — each router must have a unique Router-ID',
            ]
          },
          { type: 'paragraph', text: 'Note: the OSPF process ID is NOT one of these conditions. It is locally significant — OSPF packets do not carry the process ID, so two routers with different process IDs can still become neighbors as long as everything above matches.' },

          { type: 'heading', text: 'Scenarios (worked)' },
        ],
        quickReference: [
          { label: 'Config skeleton', value: 'router ospf <process-id>; router-id <id>; network <nw> <wildcard> area <area>' },
          { label: 'Wildcard formula', value: '255.255.255.255 minus subnet mask' },
          { label: 'Neighborship needs', value: 'Same area, network, timers, MTU, auth, stub; different Router ID' },
          { label: 'MTU mismatch symptom', value: 'Stuck in ExStart state' },
          { label: 'Process ID', value: 'Locally significant — does NOT need to match' },
          { label: 'Area 0', value: 'Only required when there are multiple areas' },
        ],
        diagrams: [
          { src: '/diagrams/ospfwildcard_wide.png', alt: 'Subnet mask to wildcard mask conversion table with worked /26 example', caption: 'Subnet mask → wildcard mask' },
          { src: '/diagrams/ospfpid_wide.png', alt: 'Process ID scenarios — same area, different areas', caption: 'Process ID scenarios — same vs different areas' },
          { src: '/diagrams/ospfarea0_wide.png', alt: 'Area 0 scenarios — single-area topology and intersecting areas', caption: 'Area 0 scenarios — single-area vs intersecting areas' },
          { src: '/diagrams/ospfarea1_wide.png', alt: 'Area 0 scenarios — single-area topology and intersecting areas', caption: 'Area 0 scenarios — single-area vs intersecting areas' },
        ],
      },
      {
        slug: 'ospf-passive-interface-interface-level-network-advertisement',
        title: 'OSPF Passive Interface & Interface-Level Network Advertisement',
        group: 'OSPF Theory',
        description: 'How passive interfaces stop OSPF hellos on user-facing links, and the alternate way to advertise a network by enabling OSPF directly on the interface.',
        blocks: [
          { type: 'heading', text: 'Passive Interface' },
          {
            type: 'bullets', items: [
              'A passive interface does not send hello packets, so no neighborship can form through it.',
              'Used to block hellos towards user networks (no routers there, so no reason to send them).',
              'Also used to temporarily shut down a neighborship for troubleshooting.',
              'The network on a passive interface is still advertised into OSPF — only the hellos are blocked.',
            ]
          },
          { type: 'heading', text: 'Configuration' },
          { type: 'code', language: 'text', code: 'router ospf 100\n  passive-interface default        -- all interfaces become passive\n  passive-interface f0/0           -- one single interface\n  exit' },
          { type: 'paragraph', text: 'To disable passive mode, use the no form:' },
          { type: 'code', language: 'text', code: 'router ospf 100\n  no passive-interface default     -- or: no passive-interface f0/0\n  exit' },
          { type: 'heading', text: 'Verification' },
          { type: 'code', language: 'text', code: 'show ip protocols\nshow run | section ospf\nshow ip ospf interface\nshow ip ospf neighbor' },

          { type: 'heading', text: 'Advertising Networks Through the Interface' },
          { type: 'paragraph', text: 'This is an alternate method to advertise a network into OSPF. Instead of a network statement under the OSPF process, OSPF is enabled directly under the interface with the process ID and the area.' },
          { type: 'code', language: 'text', code: 'interface f0/0\n  ip address 192.168.1.1 255.255.255.0\n  ip ospf 100 area 10             -- ip ospf <process-id> area <area-id>\n  no shutdown\n  exit' },
        ],
        quickReference: [
          { label: 'Passive interface', value: 'Blocks hello packets — no neighborship through it' },
          { label: 'Enable (all)', value: 'passive-interface default' },
          { label: 'Enable (one)', value: 'passive-interface <interface>' },
          { label: 'Disable', value: 'no passive-interface <default / interface>' },
          { label: 'Interface-level advertisement', value: 'ip ospf <process-id> area <area-id> (under the interface)' },
        ],
        diagrams: [
          { src: '/diagrams/ospfpassive_wide.png', alt: 'Passive interface topology showing hellos blocked towards user networks', caption: 'Passive interface — hellos blocked towards user networks' },
        ],
      },

      {
        slug: 'ospf-virtual-link',
        title: 'OSPF Virtual Link',
        group: 'OSPF Theory',
        description: 'How a virtual link connects a disconnected area to Area 0 through a transit area, and how to configure it on both ABRs.',
        blocks: [
          { type: 'heading', text: 'Why a Virtual Link?' },
          {
            type: 'bullets', items: [
              'Every standard area must be connected to Area 0.',
              'If an area is not connected to Area 0, there is no communication to or from that area.',
              'A virtual link is the solution: a logical link configured between two ABRs.',
              'The two ABRs form an OSPF adjacency over the virtual link, exchange routes, and restore connectivity.',
            ]
          },
          { type: 'heading', text: 'Transit Area' },
          { type: 'paragraph', text: 'Many virtual links can exist inside one autonomous system, but each virtual link passes through only one area — called the transit area.' },
          {
            type: 'table', headers: ['Virtual link', 'Transit area'], rows: [
              ['Virtual link 1', 'Area 11'],
              ['Virtual link 2', 'Area 51'],
            ]
          },
          { type: 'heading', text: 'Configuration' },
          { type: 'paragraph', text: 'The configuration is bidirectional — it must be done on both ABRs. Each side names the transit area and the Router-ID of the other ABR.' },
          { type: 'code', language: 'text', code: 'router ospf 100\n  area 1 virtual-link 1.1.1.1     -- area <transit-area> virtual-link <remote-ABR-router-id>\n  exit' },
          { type: 'heading', text: 'Verification' },
          { type: 'code', language: 'text', code: 'show ip ospf virtual-link\nshow run | section ospf\nshow ip ospf neighbor\nshow ip route\nping <destination>' },
        ],
        quickReference: [
          { label: 'Purpose', value: 'Connect an area to Area 0 through another area' },
          { label: 'Runs between', value: 'Two ABRs' },
          { label: 'Command', value: 'area <transit-area> virtual-link <remote-router-id>' },
          { label: 'Configure on', value: 'Both ABRs (bidirectional)' },
          { label: 'Transit area', value: 'Each virtual link passes through exactly one area' },
          { label: 'Verify', value: 'show ip ospf virtual-link' },
        ],
        diagrams: [
          { src: '/diagrams/ospfvlink_wide.png', alt: 'Virtual link topology with Area 1, Area 0, Area 11, Area 51 and Area 5 and virtual links 1, 2 and 3', caption: 'Virtual links across transit areas' },
        ],
      },

      {
        slug: 'ospf-stub-areas-lsa-filtering',
        title: 'OSPF Stub Areas: Stub, Total Stub, NSSA & Total NSSA',
        group: 'OSPF Theory',
        description: 'The four stub area types, which LSAs each one blocks, how default routes are injected, and the configuration for each.',
        blocks: [
          { type: 'heading', text: 'Stub Area Concept' },
          {
            type: 'bullets', items: [
              'Stub areas filter routes inside an area to reduce router overhead (memory and CPU).',
              'The stub setting must be configured on every router in the area — it is a neighborship condition.',
              'A router configured as stub sets the stub flag in its hello packets. A neighbor without it will not set the flag, and the adjacency is not established.',
            ]
          },
          { type: 'paragraph', text: 'A normal OSPF routing table contains three types of routes:' },
          {
            type: 'table', headers: ['Route type', 'LSA', 'Code'], rows: [
              ['Intra-area', 'Router LSA (LSA 1)', 'O'],
              ['Inter-area', 'Summary LSA (LSA 3)', 'O IA'],
              ['External', 'External LSA (LSA 5)', 'E2'],
            ]
          },

          { type: 'heading', text: 'Stub Area' },
          {
            type: 'bullets', items: [
              'The ABR blocks LSA 4 and LSA 5.',
              'The ABR injects a default route into the area for reaching the blocked networks.',
              'External routes disappear from the routing table and are replaced by the default route, reducing memory use.',
            ]
          },
          { type: 'code', language: 'text', code: 'router ospf 100\n  area 10 stub\n  exit' },

          { type: 'heading', text: 'Total Stub Area' },
          {
            type: 'bullets', items: [
              'The ABR blocks LSA 3, 4 and 5.',
              'A default route replaces both the inter-area [O IA] and external [E2] routes.',
              'The routing table contains only [O] routes and the default route.',
            ]
          },
          { type: 'code', language: 'text', code: 'router ospf 100\n  area 20 stub no-summary         -- no-summary is needed on the ABR only\n  exit' },

          { type: 'heading', text: 'NSSA (Not-So-Stubby Area)' },
          {
            type: 'bullets', items: [
              'Every standard area can be stub or total stub except the area that contains the ASBR.',
              'If the ASBR area were stub or total stub, LSA 5 would be blocked at the source and the rest of the AS would never receive the external routes.',
              'So the ASBR area is configured as NSSA (or Total NSSA).',
              'The ASBR converts incoming LSA 5 into LSA 7 (E2 becomes N2), which is flooded inside the area and not blocked.',
              'When the N2 routes reach the ABR, they are converted back to E2 (LSA 7 to LSA 5) for the rest of the AS.',
            ]
          },
          { type: 'code', language: 'text', code: 'router ospf 100\n  area 20 nssa\n  exit' },

          { type: 'heading', text: 'Total NSSA (TNSSA)' },
          {
            type: 'bullets', items: [
              'Blocks LSA 3, 4 and 5 (like a total stub).',
              'Still converts LSA 5 into LSA 7 for the ASBR.',
            ]
          },
          { type: 'code', language: 'text', code: 'router ospf 100\n  area 20 nssa no-summary\n  exit' },

          { type: 'heading', text: 'Comparison' },
          {
            type: 'table', headers: ['Area type', 'Blocked LSAs', 'Allowed extras', 'Default route'], rows: [
              ['Stub', 'LSA 4, 5', 'LSA 3', 'Yes'],
              ['Total stub', 'LSA 3, 4, 5', '-', 'Yes'],
              ['NSSA', 'LSA 4, 5', 'LSA 3, LSA 7 (ASBR in area)', 'Not automatic'],
              ['Total NSSA', 'LSA 3, 4, 5', 'LSA 7 (ASBR in area)', 'Yes'],
            ]
          },
          { type: 'paragraph', text: 'Note: a plain NSSA does not automatically get a default route from the ABR. It is injected with no-summary (Total NSSA) or with area <id> nssa default-information-originate on the ABR.' },

          { type: 'heading', text: 'Verification' },
          { type: 'code', language: 'text', code: 'show ip route\nshow ip ospf database\nshow run | section ospf' },
        ],
        quickReference: [
          { label: 'Stub', value: 'area <id> stub — blocks LSA 4, 5; default route added' },
          { label: 'Total stub', value: 'area <id> stub no-summary — blocks LSA 3, 4, 5' },
          { label: 'NSSA', value: 'area <id> nssa — LSA 5 becomes LSA 7 (E2 to N2)' },
          { label: 'Total NSSA', value: 'area <id> nssa no-summary — blocks LSA 3, 4, 5; converts 5 to 7' },
          { label: 'Neighborship rule', value: 'Stub setting must match on every router in the area' },
          { label: 'ASBR area', value: 'Cannot be stub or total stub — use NSSA / Total NSSA' },
          { label: 'LSA 7 at ABR', value: 'Converted back to LSA 5 (N2 to E2)' },
        ],
        diagrams: [
          { src: '/diagrams/ospfnssa_wide.png', alt: 'NSSA topology with Area 10, Area 0 and Area 20 showing ABR, ASBR, E2 to N2 and N2 to E2 conversion', caption: 'NSSA — E2 to N2 at the ASBR, N2 to E2 at the ABR' },
        ],
      },

      {
        slug: 'route-redistribution-ospf-eigrp',
        title: 'Route Redistribution: OSPF, EIGRP & Metric Translation',
        group: 'Redistribution',
        description: 'How to redistribute between OSPF and OSPF, EIGRP and EIGRP, and OSPF and EIGRP, and why the metric must be set when going into EIGRP.',
        blocks: [
          { type: 'paragraph', text: 'Redistribution is configured on the ASBR, the router that sits between the two routing domains.' },

          { type: 'heading', text: 'OSPF to OSPF' },
          { type: 'code', language: 'text', code: 'router ospf 100\n  redistribute ospf 200 subnets\n  exit\n\nrouter ospf 200\n  redistribute ospf 100 subnets\n  exit' },
          { type: 'paragraph', text: 'The subnets keyword is needed so that subnetted (classless) networks are redistributed, not just classful ones.' },

          { type: 'heading', text: 'EIGRP to EIGRP' },
          { type: 'code', language: 'text', code: 'router eigrp 100\n  redistribute eigrp 200\n  exit\n\nrouter eigrp 200\n  redistribute eigrp 100\n  exit' },
          { type: 'paragraph', text: 'No metric is needed here: both sides are EIGRP, so the metric is carried across automatically.' },

          { type: 'heading', text: 'OSPF to EIGRP' },
          {
            type: 'bullets', items: [
              'The two protocols work differently and use different metrics.',
              'OSPF uses cost, which is derived from interface bandwidth.',
              'EIGRP uses a composite metric: bandwidth, delay, reliability, load and MTU.',
              'Because the metrics are not compatible, a metric must be supplied when redistributing into EIGRP.',
            ]
          },
          {
            type: 'table', headers: ['EIGRP metric field', 'Used in metric formula by default?'], rows: [
              ['Bandwidth (K1)', 'Yes'],
              ['Load (K2)', 'No'],
              ['Delay (K3)', 'Yes'],
              ['Reliability (K4, K5)', 'No'],
              ['MTU', 'No — carried only, not used in the calculation'],
            ]
          },

          { type: 'heading', text: 'Redistributing EIGRP into OSPF' },
          { type: 'code', language: 'text', code: 'router ospf 100\n  redistribute eigrp 200 subnets\n  exit' },

          { type: 'heading', text: 'Redistributing OSPF into EIGRP' },
          { type: 'code', language: 'text', code: 'router eigrp 200\n  redistribute ospf 100 metric <bandwidth> <delay> <reliability> <load> <mtu>\n  redistribute ospf 100 metric 10000 100 255 1 1500\n  exit' },
          { type: 'paragraph', text: 'Metric order: bandwidth (kbps), delay (tens of microseconds), reliability (255 = best), load (1 = lowest), MTU (bytes). Enter the numbers without commas.' },
          { type: 'heading', text: 'Verification' },
          { type: 'code', language: 'text', code: 'show ip route\nshow ip protocols\nshow run | section eigrp\nshow run | section ospf\nshow ip eigrp topology\nshow ip ospf database' },
        ],
        quickReference: [
          { label: 'Where to configure', value: 'On the ASBR' },
          { label: 'OSPF to OSPF', value: 'redistribute ospf <pid> subnets' },
          { label: 'EIGRP to EIGRP', value: 'redistribute eigrp <as> (metric carried automatically)' },
          { label: 'EIGRP into OSPF', value: 'redistribute eigrp <as> subnets' },
          { label: 'OSPF into EIGRP', value: 'redistribute ospf <pid> metric <bw> <delay> <rel> <load> <mtu>' },
          { label: 'Why metrics differ', value: 'OSPF = cost (bandwidth); EIGRP = bandwidth + delay (default K-values)' },
        ],
        diagrams: [
          { src: '/diagrams/redistospf.png', alt: 'OSPF 100 to OSPF 200 redistribution through an ASBR', caption: 'OSPF to OSPF redistribution' },
          { src: '/diagrams/redisteigrp.png', alt: 'EIGRP 100 to EIGRP 200 redistribution through an ASBR', caption: 'EIGRP to EIGRP redistribution' },
          { src: '/diagrams/redistospfeigrp.png', alt: 'OSPF 100 to EIGRP 200 redistribution through an ASBR', caption: 'OSPF to EIGRP redistribution' },
        ],
      },

      {
        slug: 'ospf-timers-dr-bdr-election-router-id',
        title: 'OSPF Timers, DR/BDR Election & Router-ID',
        group: 'OSPF Advanced',
        description: 'Changing hello and dead timers, influencing the DR/BDR election with priority, and manually setting the OSPF Router-ID.',
        blocks: [
          { type: 'heading', text: 'Changing OSPF Timers' },
          {
            type: 'bullets', items: [
              'OSPF keeps a 1:4 ratio between its timers.',
              'Default Hello interval = 10 seconds.',
              'Default Dead interval = 40 seconds.',
              'Timers must be identical on neighbors — it is a neighborship condition.',
              'Timers are configured on the OSPF interface.',
            ]
          },
          { type: 'code', language: 'text', code: 'interface f0/0\n  ip ospf hello-interval 5\n  ip ospf dead-interval 20\n  no shutdown\n  exit' },
          { type: 'code', language: 'text', code: 'show run interface f0/0\nshow ip ospf neighbor\nshow ip ospf interface' },

          { type: 'heading', text: 'DR/BDR Election Manipulation' },
          { type: 'paragraph', text: 'The DR/BDR election happens on BMA (broadcast) networks and uses two criteria, in this order:' },
          {
            type: 'bullets', items: [
              '(i) Highest priority (default = 1)',
              '(ii) Highest Router-ID',
              'The BDR is elected first, then the DR.',
              'The election is not preemptive: it happens once and is not repeated when a better router joins.',
              'So the priority must be changed before advertising networks and forming adjacencies.',
              'A priority of 0 means the router never takes part in the election.',
            ]
          },
          { type: 'code', language: 'text', code: 'interface f0/0\n  ip ospf priority 100\n  no shutdown\n  exit' },
          { type: 'code', language: 'text', code: 'show ip ospf neighbor\nshow run interface f0/0' },

          { type: 'heading', text: 'Changing the OSPF Router-ID' },
          {
            type: 'bullets', items: [
              'The Router-ID election is not preemptive: it is chosen once.',
              'Default order: manual router-id, then highest loopback IP, then highest active physical interface IP.',
              'To set it manually, use a 32-bit value in dotted format.',
            ]
          },
          { type: 'code', language: 'text', code: 'router ospf 100\n  router-id 1.1.1.1\n  exit' },
          { type: 'paragraph', text: 'If OSPF is already running, the new Router-ID takes effect only after the process is restarted with clear ip ospf process.' },
          { type: 'code', language: 'text', code: 'show ip protocols\nshow run | section ospf\nshow ip ospf neighbor' },
        ],
        quickReference: [
          { label: 'Default timers', value: 'Hello 10s, Dead 40s (1:4 ratio)' },
          { label: 'Timer commands', value: 'ip ospf hello-interval <s>; ip ospf dead-interval <s>' },
          { label: 'DR/BDR election', value: 'Highest priority, then highest Router-ID' },
          { label: 'Default priority', value: '1 (0 = never DR/BDR)' },
          { label: 'Priority command', value: 'ip ospf priority <0-255>' },
          { label: 'Election behaviour', value: 'Non-preemptive; BDR elected first, then DR' },
          { label: 'Router-ID command', value: 'router-id <32-bit id>' },
          { label: 'Apply new Router-ID', value: 'clear ip ospf process' },
        ],
        diagrams: [],
      },

      {
        slug: 'ospf-path-manipulation-reference-bandwidth',
        title: 'OSPF Path Manipulation & Reference Bandwidth',
        group: 'OSPF Advanced',
        description: 'Influencing the best path by changing interface cost, and raising the reference bandwidth so Fast and Gigabit links get different costs.',
        blocks: [
          { type: 'heading', text: 'OSPF Path Manipulation' },
          { type: 'paragraph', text: 'OSPF path selection is changed by raising the cost on the OSPF interfaces. The path with the lowest total cost is the best path; the higher-cost path becomes the backup.' },
          { type: 'code', language: 'text', code: 'interface f0/0\n  ip ospf cost 50\n  no shutdown\n  exit' },
          { type: 'heading', text: 'Verification' },
          { type: 'code', language: 'text', code: 'show ip route\nshow run interface f0/0\ntraceroute <destination>\nshow ip ospf database\nshow ip ospf interface' },

          { type: 'heading', text: 'Changing the Reference Bandwidth' },
          {
            type: 'bullets', items: [
              'OSPF cost = reference bandwidth / interface bandwidth.',
              'The default reference bandwidth is 100 Mbps.',
              'On Fast Ethernet and Gigabit networks the cost works out the same (1), so both links look equally good and are treated as equal best paths.',
              'The fix is to raise the reference bandwidth.',
              'It must be set to the same value on every router in the OSPF domain.',
            ]
          },
          { type: 'code', language: 'text', code: 'router ospf 100\n  auto-cost reference-bandwidth 1000     -- value in Mbps\n  exit' },
          {
            type: 'table', headers: ['Interface', 'Cost at 100 Mbps reference', 'Cost at 1000 Mbps reference'], rows: [
              ['FastEthernet (100 Mbps)', '1', '10'],
              ['GigabitEthernet (1 Gbps)', '1', '1'],
            ]
          },
          { type: 'heading', text: 'Verification' },
          { type: 'code', language: 'text', code: 'show ip protocols\nshow run | section ospf\nshow ip ospf' },
        ],
        quickReference: [
          { label: 'Path manipulation', value: 'ip ospf cost <value> on the interface' },
          { label: 'Best path', value: 'Lowest total cost' },
          { label: 'Cost formula', value: 'Reference bandwidth / interface bandwidth' },
          { label: 'Default reference bw', value: '100 Mbps' },
          { label: 'Change it', value: 'auto-cost reference-bandwidth <Mbps>' },
          { label: 'Rule', value: 'Same reference bandwidth on all routers' },
        ],
        diagrams: [
          { src: '/diagrams/ospfpath_wide.png', alt: 'Path manipulation topology with R1, R2, R3 and R4 showing best and backup paths and cost changes', caption: 'Path manipulation — best path vs backup path after a cost change' },
        ],
      },



    ],
  },
  // ─────────────────────────────────────────────────────────────
  // 09 · PACKET FLOW
  // ─────────────────────────────────────────────────────────────

  {
    slug: 'packet-flow',
    number: '09',
    title: 'Packet Flow',
    icon: 'arrow-right-left',
    summary: 'packetflow',
    description: 'How communication happens within and between networks',
    subtopics: [
      {
        slug: 'packet-flow-within-the-same-network',
        title: 'Packet Flow Within the Same Network (AND, ARP, ICMP)',
        description: 'How PC1 pings PC2 in the same network: the AND check, the ARP broadcast and unicast reply, switch MAC learning, and the actual ICMP echo.',
        blocks: [
          { type: 'heading', text: 'Goal' },
          { type: 'paragraph', text: 'PC1 wants to ping PC2 (192.168.1.2). It happens in three steps:' },
          {
            type: 'bullets', items: [
              '(i) AND - is the destination in my network or a different one?',
              '(ii) ARP - what is the destination MAC address?',
              '(iii) Traffic - send the actual data.',
            ]
          },
          { type: 'heading', text: 'Broadcast addresses' },
          {
            type: 'table', headers: ['Layer', 'Broadcast address'], rows: [
              ['Layer 3 (IP)', '255.255.255.255'],
              ['Layer 2 (MAC)', 'ffff.ffff.ffff'],
            ]
          },

          { type: 'heading', text: 'Step 1: AND operation' },
          { type: 'paragraph', text: 'Do an AND between the destination IP and the source mask, in binary. The result is compared with the source network.' },
          {
            type: 'table', headers: ['A', 'B', 'A AND B'], rows: [
              ['0', '0', '0'],
              ['0', '1', '0'],
              ['1', '0', '0'],
              ['1', '1', '1'],
            ]
          },
          { type: 'code', language: 'text', code: 'Dest IP : 192.168.1.2   = 11000000.10101000.00000001.00000010\nMask    : 255.255.255.0 = 11111111.11111111.11111111.00000000\n                          ---------------------------------------\nAND     :                 11000000.10101000.00000001.00000000\n                        = 192.168.1.0' },
          { type: 'paragraph', text: 'The result 192.168.1.0 is the same as PC1 own network, so PC2 is local. Deliver directly, no gateway needed. Move on to step 2.' },

          { type: 'heading', text: 'Step 2: ARP operation' },
          {
            type: 'bullets', items: [
              'PC1 knows PC2 IP but not its MAC address, and without the MAC address it cannot build the frame.',
              'PC1 first checks its ARP cache. At the start it is empty, so it has to ask.',
              'It sends an ARP request as a broadcast, using the Layer 2 broadcast address ffff.ffff.ffff (PC1 to everyone).',
            ]
          },
          {
            type: 'table', headers: ['ARP operation', 'Src IP', 'Target IP', 'Src MAC', 'Target MAC'], rows: [
              ['Request', '192.168.1.1', '192.168.1.2', 'aaa', 'ffff.ffff.ffff'],
            ]
          },
          { type: 'paragraph', text: 'The frame arrives on switch port 0/0, so the switch learns the source MAC and stores it:' },
          {
            type: 'table', headers: ['Port', 'MAC address'], rows: [
              ['0/0', 'aaa'],
            ]
          },
          {
            type: 'bullets', items: [
              'The switch floods the broadcast frame out of all other ports (0/2, 0/3).',
              'The gateway and PC3 discard the request because the target IP is not theirs.',
              'PC2 receives it, recognizes its own IP, and learns PC1 into its ARP cache: 192.168.1.1 = aaa.',
            ]
          },
          { type: 'paragraph', text: 'PC2 then sends the ARP reply. It is unicast because PC2 now knows PC1 MAC address.' },
          {
            type: 'table', headers: ['ARP operation', 'Src IP', 'Dest IP', 'Src MAC', 'Dest MAC'], rows: [
              ['Reply', '192.168.1.2', '192.168.1.1', 'bbb', 'aaa'],
            ]
          },
          {
            type: 'bullets', items: [
              'The switch receives the reply frame on 0/2, learns bbb = 0/2, and forwards it (unicast) out of 0/0 to PC1.',
              'PC1 receives the frame and updates its ARP cache: 192.168.1.2 = bbb.',
            ]
          },
          {
            type: 'table', headers: ['Switch MAC table (port)', 'MAC'], rows: [
              ['0/0', 'aaa'],
              ['0/2', 'bbb'],
            ]
          },

          { type: 'heading', text: 'Step 3: Traffic (the actual ping)' },
          { type: 'paragraph', text: 'PC1 now has everything it needs and sends the ICMP echo to PC2.' },
          {
            type: 'table', headers: ['Protocol', 'Src IP', 'Dest IP', 'Src MAC', 'Dest MAC'], rows: [
              ['ICMP echo', '192.168.1.1', '192.168.1.2', 'aaa', 'bbb'],
            ]
          },
          { type: 'paragraph', text: 'The switch receives the frame on 0/0, finds bbb in its MAC table, and forwards it only out of 0/2 to PC2. PC2 receives the echo and answers with the echo reply:' },
          {
            type: 'table', headers: ['Protocol', 'Src IP', 'Dest IP', 'Src MAC', 'Dest MAC'], rows: [
              ['ICMP echo reply', '192.168.1.2', '192.168.1.1', 'bbb', 'aaa'],
            ]
          },
        ],
        quickReference: [
          { label: 'Order of events', value: 'AND, then ARP, then traffic' },
          { label: 'AND result = own network', value: 'Destination is local, deliver directly' },
          { label: 'ARP request', value: 'Broadcast, Dest MAC ffff.ffff.ffff' },
          { label: 'ARP reply', value: 'Unicast back to the requester' },
          { label: 'Switch', value: 'Learns the source MAC, floods unknown or broadcast, forwards known MACs out one port' },
          { label: 'L3 / L2 broadcast', value: '255.255.255.255 / ffff.ffff.ffff' },
        ],
        diagrams: [
          { src: '/diagrams/packetflow_intra_wide.png', alt: 'Packet flow topology with PC1, PC2, PC3, a switch and a gateway showing the ARP request, ARP reply and ICMP echo', caption: 'Packet flow inside one network' },
        ],
      },

      {
        slug: 'packet-flow-between-networks-forward-path',
        title: 'Packet Flow Between Networks: Forward Path (PC1 to PC3)',
        description: 'How a ping from PC1 (192.168.1.1) reaches PC3 (192.168.2.1) across two routers: IP stays end to end, MAC changes at every hop.',
        blocks: [
          { type: 'heading', text: 'Goal' },
          { type: 'paragraph', text: 'PC1 (192.168.1.1) sends a ping to PC3 (192.168.2.1) through SW1, R1, R2 and SW2. The rule to remember: the IP addresses stay the same end to end, but the MAC addresses change at every hop.' },

          { type: 'heading', text: 'Step 1: AND operation (local or remote)' },
          { type: 'code', language: 'text', code: 'Dest IP : 192.168.2.1   = 11000000.10101000.00000010.00000001\nMask    : 255.255.255.0 = 11111111.11111111.11111111.00000000\n                          ---------------------------------------\nAND     :                 11000000.10101000.00000010.00000000\n                        = 192.168.2.0' },
          {
            type: 'bullets', items: [
              'PC1 own network is 192.168.1.0. The result is 192.168.2.0, so PC3 is remote.',
              'PC1 cannot deliver it directly. It must hand the packet to its default gateway (192.168.1.100).',
            ]
          },

          { type: 'heading', text: 'Step 2: PC1 sends an ARP for the gateway (not for PC3)' },
          {
            type: 'bullets', items: [
              'PC1 knows the gateway IP but not its MAC. The gateway is in the same network, so the communication is Layer 2 and cannot happen without a MAC address.',
              'PC1 ARP cache is empty at the start.',
            ]
          },
          {
            type: 'table', headers: ['ARP operation', 'Src IP', 'Target IP', 'Src MAC', 'Dest MAC'], rows: [
              ['Request', '192.168.1.1', '192.168.1.100', 'aaa', 'ffff.ffff.ffff'],
            ]
          },
          {
            type: 'bullets', items: [
              'SW1 learns aaa = 0/0 and floods the broadcast out of the other ports (0/2 and 0/3).',
              'PC2 (1.2) ignores it. R1 sees its own IP and answers.',
              'R1 also learns from the request and saves 1.1 = aaa in its ARP table.',
            ]
          },
          {
            type: 'table', headers: ['ARP operation', 'Src IP', 'Dest IP', 'Src MAC', 'Dest MAC'], rows: [
              ['Reply (unicast)', '192.168.1.100', '192.168.1.1', 'ccc', 'aaa'],
            ]
          },
          {
            type: 'bullets', items: [
              'SW1 learns ccc = 0/3 and forwards the reply frame only out of 0/0.',
              'PC1 saves 1.100 = ccc in its ARP cache.',
            ]
          },

          { type: 'heading', text: 'Step 3: PC1 sends the ICMP echo to the gateway' },
          {
            type: 'table', headers: ['Protocol', 'Src IP', 'Dest IP', 'Src MAC', 'Dest MAC'], rows: [
              ['ICMP echo', '192.168.1.1', '192.168.2.1 (PC3, the final target)', 'aaa', 'ccc (the gateway, not PC3)'],
            ]
          },
          { type: 'paragraph', text: 'PC1 is saying "deliver this to R1, who will take it toward 2.1". SW1 already knows ccc = 0/3, so it forwards the frame only out of port 0/3.' },

          { type: 'heading', text: 'Step 4: R1 routes the packet' },
          {
            type: 'bullets', items: [
              '(i) R1 removes the MAC header and reads Dest IP = 2.1.',
              '(ii) It checks the routing table: 192.168.2.0/24 via next hop 3.2.',
              '(iii) Its ARP table only has 1.1 = aaa, but it needs the MAC of 3.2, so it sends an ARP request toward R2.',
            ]
          },
          {
            type: 'table', headers: ['ARP operation', 'Src IP', 'Target IP', 'Src MAC', 'Dest MAC'], rows: [
              ['Request', '192.168.3.1', '192.168.3.2 (next hop, not 2.1)', 'ddd', 'ffff.ffff.ffff'],
              ['Reply', '192.168.3.2', '192.168.3.1', 'eee', 'ddd'],
            ]
          },
          {
            type: 'table', headers: ['Device', 'ARP table after this step'], rows: [
              ['R1', '1.1 = aaa, 3.2 = eee'],
              ['R2', '3.1 = ddd'],
            ]
          },

          { type: 'heading', text: 'Step 5: R1 forwards the echo to R2' },
          {
            type: 'table', headers: ['Protocol', 'Src IP', 'Dest IP', 'Src MAC', 'Dest MAC'], rows: [
              ['ICMP echo', '192.168.1.1', '192.168.2.1', 'ddd', 'eee'],
            ]
          },
          { type: 'paragraph', text: 'There is no switch on the 3.0 link, so the frame goes straight to R2. The IPs are unchanged, the MACs are new, and TTL is reduced by 1.' },

          { type: 'heading', text: 'Step 6: R2 routes the packet and ARPs for PC3' },
          {
            type: 'bullets', items: [
              'Dest MAC is eee (its own), so R2 accepts the frame, removes the Ethernet header and reads Dest IP = 2.1.',
              'Routing table: 192.168.2.0/24 is directly connected on its 2.100 interface, so no next router is needed.',
              'R2 has no MAC for 2.1 yet, so it sends an ARP request to PC3.',
            ]
          },
          {
            type: 'table', headers: ['ARP operation', 'Src IP', 'Target IP', 'Src MAC', 'Dest MAC'], rows: [
              ['Request', '192.168.2.100', '192.168.2.1', 'nnn', 'ffff.ffff.ffff'],
              ['Reply (unicast)', '192.168.2.1', '192.168.2.100', 'ggg', 'nnn'],
            ]
          },
          {
            type: 'bullets', items: [
              'SW2 learns nnn = 0/0 from the request and floods it out of its other ports.',
              'PC3 learns 2.100 = nnn, then replies. SW2 learns ggg = 0/1 and forwards the reply only out of 0/0.',
              'R2 saves 2.1 = ggg in its ARP table.',
            ]
          },

          { type: 'heading', text: 'Step 7: R2 forwards the echo to PC3' },
          {
            type: 'table', headers: ['Protocol', 'Src IP', 'Dest IP', 'Src MAC', 'Dest MAC'], rows: [
              ['ICMP echo', '192.168.1.1', '192.168.2.1', 'nnn', 'ggg'],
            ]
          },
          { type: 'paragraph', text: 'SW2 already knows ggg = 0/1, so it forwards the frame only out of 0/1. PC3 accepts it because the MAC and the IP both match.' },

          { type: 'heading', text: 'The whole forward journey' },
          {
            type: 'table', headers: ['Hop', 'Src IP', 'Dest IP', 'Src MAC', 'Dest MAC'], rows: [
              ['PC1 to R1', '1.1', '2.1', 'aaa', 'ccc'],
              ['R1 to R2', '1.1', '2.1', 'ddd', 'eee'],
              ['R2 to PC3', '1.1', '2.1', 'nnn', 'ggg'],
            ]
          },

          { type: 'heading', text: 'State after the forward path' },
          {
            type: 'table', headers: ['Device', 'Table'], rows: [
              ['PC1 ARP', '1.100 = ccc'],
              ['R1 ARP', '1.1 = aaa, 3.2 = eee'],
              ['R2 ARP', '3.1 = ddd, 2.1 = ggg'],
              ['PC3 ARP', '2.100 = nnn'],
              ['SW1 MAC table', 'aaa = 0/0, ccc = 0/3'],
              ['SW2 MAC table', 'nnn = 0/0, ggg = 0/1'],
            ]
          },
        ],
        quickReference: [
          { label: 'Golden rule', value: 'IP stays end to end, MAC changes at every hop' },
          { label: 'Remote destination', value: 'ARP for the default gateway, not for the final target' },
          { label: 'Router steps', value: 'Remove the MAC header, read Dest IP, route lookup, ARP for the next hop, rebuild the frame' },
          { label: 'Next hop ARP', value: 'Router ARPs for the next-hop IP (3.2), not for the final IP (2.1)' },
          { label: 'ARPs on the forward path', value: '3 (PC1 for gateway, R1 for R2, R2 for PC3)' },
          { label: 'TTL', value: 'Reduced by 1 at every router' },
        ],
      },

      {
        slug: 'packet-flow-between-networks-reply-path',
        title: 'Packet Flow Between Networks: Reply Path (PC3 to PC1)',
        description: 'How the echo reply travels back from PC3 (192.168.2.1) to PC1 (192.168.1.1): IP stays end to end, MAC changes at every hop, and every ARP table is already filled.',
        blocks: [
          { type: 'heading', text: 'Goal' },
          { type: 'paragraph', text: 'PC3 (192.168.2.1) has received the ICMP echo from PC1 and now sends the echo reply back to PC1 (192.168.1.1) through SW2, R2, R1 and SW1. The rule is the same as the forward path: the IP addresses stay the same end to end, but the MAC addresses change at every hop. This time the ARP tables are already filled from the forward path, so no ARP is needed.' },

          { type: 'heading', text: 'Starting state (from the forward path)' },
          {
            type: 'table', headers: ['Device', 'Table'], rows: [
              ['PC1 ARP', '1.100 = ccc'],
              ['R1 ARP', '1.1 = aaa, 3.2 = eee'],
              ['R2 ARP', '3.1 = ddd, 2.1 = ggg'],
              ['PC3 ARP', '2.100 = nnn'],
              ['SW1 MAC table', 'aaa = 0/0, ccc = 0/3'],
              ['SW2 MAC table', 'nnn = 0/0, ggg = 0/1'],
            ]
          },

          { type: 'heading', text: 'Step 1: AND operation (local or remote)' },
          { type: 'code', language: 'text', code: 'Dest IP : 192.168.1.1   = 11000000.10101000.00000001.00000001\nMask    : 255.255.255.0 = 11111111.11111111.11111111.00000000\n                          ---------------------------------------\nAND     :                 11000000.10101000.00000001.00000000\n                        = 192.168.1.0' },
          {
            type: 'bullets', items: [
              'PC3 own network is 192.168.2.0. The result is 192.168.1.0, so PC1 is remote.',
              'PC3 cannot deliver it directly. It must hand the packet to its default gateway (192.168.2.100).',
            ]
          },

          { type: 'heading', text: 'Step 2: PC3 checks its ARP cache for the gateway (no ARP needed)' },
          {
            type: 'bullets', items: [
              'PC3 needs the MAC of the gateway 2.100, because the gateway is in the same network and the communication is Layer 2.',
              'The ARP cache already has 2.100 = nnn, learned from the ARP request R2 sent in the forward path.',
              'So PC3 does not send any ARP request.',
            ]
          },

          { type: 'heading', text: 'Step 3: PC3 sends the ICMP echo reply to the gateway' },
          {
            type: 'table', headers: ['Protocol', 'Src IP', 'Dest IP', 'Src MAC', 'Dest MAC'], rows: [
              ['ICMP echo reply', '192.168.2.1', '192.168.1.1 (PC1, the final target)', 'ggg', 'nnn (the gateway, not PC1)'],
            ]
          },
          { type: 'paragraph', text: 'PC3 is saying "deliver this to R2, who will take it toward 1.1". SW2 already knows ggg = 0/1 and nnn = 0/0, so it forwards the frame only out of port 0/0.' },

          { type: 'heading', text: 'Step 4: R2 routes the packet' },
          {
            type: 'bullets', items: [
              '(i) R2 removes the MAC header and reads Dest IP = 1.1.',
              '(ii) It checks the routing table: 192.168.1.0/24 via next hop 3.1.',
              '(iii) It checks its ARP table: 3.1 = ddd is already there, so no ARP request is needed.',
              'TTL is reduced by 1.',
            ]
          },

          { type: 'heading', text: 'Step 5: R2 forwards the echo reply to R1' },
          {
            type: 'table', headers: ['Protocol', 'Src IP', 'Dest IP', 'Src MAC', 'Dest MAC'], rows: [
              ['ICMP echo reply', '192.168.2.1', '192.168.1.1', 'eee', 'ddd'],
            ]
          },
          { type: 'paragraph', text: 'There is no switch on the 3.0 link, so the frame goes straight to R1. The IPs are unchanged, the MACs are new.' },

          { type: 'heading', text: 'Step 6: R1 routes the packet' },
          {
            type: 'bullets', items: [
              '(i) R1 removes the MAC header and reads Dest IP = 1.1.',
              '(ii) It checks the routing table: 192.168.1.0/24 is directly connected on its 1.100 interface, so no next router is needed.',
              '(iii) It checks its ARP table: 1.1 = aaa is already there, so no ARP request is needed.',
              'TTL is reduced by 1 again.',
            ]
          },

          { type: 'heading', text: 'Step 7: R1 forwards the echo reply to PC1' },
          {
            type: 'table', headers: ['Protocol', 'Src IP', 'Dest IP', 'Src MAC', 'Dest MAC'], rows: [
              ['ICMP echo reply', '192.168.2.1', '192.168.1.1', 'ccc', 'aaa'],
            ]
          },
          { type: 'paragraph', text: 'SW1 already knows ccc = 0/3 and aaa = 0/0, so it forwards the frame only out of port 0/0. PC1 accepts it because the MAC and the IP both match. The ping is successful.' },

          { type: 'heading', text: 'The whole reply journey' },
          {
            type: 'table', headers: ['Hop', 'Src IP', 'Dest IP', 'Src MAC', 'Dest MAC'], rows: [
              ['PC3 to R2', '2.1', '1.1', 'ggg', 'nnn'],
              ['R2 to R1', '2.1', '1.1', 'eee', 'ddd'],
              ['R1 to PC1', '2.1', '1.1', 'ccc', 'aaa'],
            ]
          },

          { type: 'heading', text: 'State after the reply path (no new entries)' },
          { type: 'paragraph', text: 'The reply path adds nothing new, because everything it needed was already learned during the forward path.' },
          {
            type: 'table', headers: ['Device', 'Table'], rows: [
              ['PC1 ARP', '1.100 = ccc'],
              ['R1 ARP', '1.1 = aaa, 3.2 = eee'],
              ['R2 ARP', '3.1 = ddd, 2.1 = ggg'],
              ['PC3 ARP', '2.100 = nnn'],
              ['SW1 MAC table', 'aaa = 0/0, ccc = 0/3'],
              ['SW2 MAC table', 'nnn = 0/0, ggg = 0/1'],
            ]
          },
        ],
        quickReference: [
          { label: 'Golden rule', value: 'IP stays end to end, MAC changes at every hop' },
          { label: 'Remote destination', value: 'Send to the default gateway (MAC from the ARP cache)' },
          { label: 'Router steps', value: 'Remove the MAC header, read Dest IP, route lookup, ARP table lookup, rebuild the frame' },
          { label: 'ARPs on the reply path', value: '0 (the forward path already filled every cache)' },
          { label: 'Forward vs reply', value: 'Forward needs 3 ARPs, reply needs none' },
          { label: 'TTL', value: 'Reduced by 1 at every router' },
        ],

      },
      {
        slug: 'pdu-names-segment-packet-frame-bits',
        title: 'PDU Names: Segment, Packet, Frame & Bits',
        description: 'Each layer has its own name for a chunk of data, and which word to use depends on whether the focus is the IP address or the MAC address.',
        blocks: [
          { type: 'heading', text: 'Protocol Data Unit (PDU)' },
          { type: 'paragraph', text: 'Each layer has its own name for a chunk of data, called a PDU (Protocol Data Unit).' },
          {
            type: 'table', headers: ['Layer', 'PDU name'], rows: [
              ['Layer 4 (Transport)', 'Segment (TCP) or datagram (UDP)'],
              ['Layer 3 (Network)', 'Packet'],
              ['Layer 2 (Data Link)', 'Frame'],
              ['Layer 1 (Physical)', 'Bits'],
            ]
          },
          { type: 'heading', text: 'Frame or packet?' },
          {
            type: 'bullets', items: [
              'A switch works at Layer 2 and reads the MAC addresses in the Ethernet header, so what it handles is a frame.',
              'The ICMP echo is an IP packet (it has Src IP and Dst IP). Once it is placed inside an Ethernet header with Src MAC and Dst MAC, it travels as a frame.',
              'A router looks at the Dst IP and routes the packet.',
              'ARP sits between Layer 2 and Layer 3 and travels directly inside an Ethernet frame, so "ARP reply frame" is correct when talking about what the switch does.',
            ]
          },
          { type: 'heading', text: 'Easy way to remember' },
          {
            type: 'bullets', items: [
              'IP address in focus: packet',
              'MAC address in focus: frame',
            ]
          },
          { type: 'paragraph', text: 'In casual talk many people say "packet" for everything. In notes and exams, use frame whenever the switch or MAC addresses are involved.' },
        ],
        quickReference: [
          { label: 'Layer 4', value: 'Segment (TCP) / datagram (UDP)' },
          { label: 'Layer 3', value: 'Packet (IP addresses, router)' },
          { label: 'Layer 2', value: 'Frame (MAC addresses, switch)' },
          { label: 'Layer 1', value: 'Bits' },
          { label: 'ARP', value: 'Travels inside an Ethernet frame' },
        ],
        diagrams: [],
      },
    ]

  },
  // ─────────────────────────────────────────────────────────────
  // 10 · SWITCHING
  // ─────────────────────────────────────────────────────────────
  {
    slug: 'switching-vlans-and-trunking',
    number: '10',
    title: 'Switching',
    icon: 'network',
    summary: 'switching',
    description: 'How switches forward frames, how VLANs segment a network, and how trunks, DTP and the native VLAN carry and secure multi-VLAN traffic.',
    subtopics: [
      {
        slug: 'traffic-forwarding-methods-in-switches',
        title: 'Traffic forwarding methods in switches',
        group: 'Network Design & Switching Architecture',
        description: 'Switches forward frames using store & forward, cut-through, or modified cut-through (fragment-free), trading speed against error checking.',
        blocks: [
          { type: 'heading', text: '1. Store & forward' },
          {
            type: 'bullets', items: [
              'The switchport copies the entire frame into buffer memory and performs a CRC (Cyclic Redundancy Check) to ensure frame integrity.',
              'This level of error checking produces latency.',
              'Ensures the frame is not corrupted before forwarding.',
              'Suitable for sensitive environments.',
            ]
          },
          { type: 'heading', text: '2. Cut-through' },
          {
            type: 'bullets', items: [
              'The switchport copies only enough of the frame header to determine the destination MAC address (usually the first six bytes).',
              'Frames are forwarded at much higher speed with the lowest latency.',
              'No error checking.',
              'Suitable for real-time communication environments, e.g. voice & video networks.',
            ]
          },
          { type: 'heading', text: '3. Modified cut-through (fragment-free)' },
          {
            type: 'bullets', items: [
              'The switchport copies the first 64 bytes of the frame into buffer memory for error checking and to learn the destination MAC.',
              'Most collisions and corruption happen within the first 64 bytes.',
              'A combination of store & forward and cut-through.',
              'Faster than store & forward (but not as fast as cut-through).',
              'Has error checking (but not as thorough as store & forward).',
            ]
          },
        ],
        quickReference: [
          { label: 'Store & forward', value: 'Full frame + CRC, highest latency, most reliable' },
          { label: 'Cut-through', value: 'First 6 bytes (dest MAC), fastest, no error checking' },
          { label: 'Modified cut-through', value: 'First 64 bytes, balance of speed and checking' },
        ],
      },
      {
        slug: 'mls-routing-and-l2-l3-port-conversion',
        title: 'MLS routing, L2/L3 port conversion & interface reset',
        group: 'Layer 3 Services & Inter-VLAN Routing',
        description: 'Routing is disabled on a multilayer switch by default; enable it globally and convert switchports into routed ports as needed.',
        blocks: [
          { type: 'heading', text: 'Enable routing on an MLS' },
          { type: 'paragraph', text: 'By default the routing capability is disabled on a multilayer switch (MLS).' },
          { type: 'bullets', items: ['(conf)# ip routing'] },
          { type: 'heading', text: 'L2 port to L3 port (switchport to routed port)' },
          {
            type: 'bullets', items: [
              '(conf)# interface f0/0',
              '(conf-if)# no switchport',
              '(conf-if)# ip address 192.168.1.1 255.255.255.0',
              '(conf-if)# no shutdown',
              '(conf-if)# exit',
            ]
          },
          { type: 'heading', text: 'L3 port back to L2 port' },
          {
            type: 'bullets', items: [
              '(conf)# interface f0/0',
              '(conf-if)# switchport',
              '(conf-if)# no sh',
              '(conf-if)# exit',
            ]
          },
          { type: 'heading', text: 'Reset an interface to default settings' },
          {
            type: 'bullets', items: [
              '(conf)# default interface f0/0',
              'Multiple interfaces: (conf)# default interface range f0/0-3, f2/1-2, f3/0, f4/0, f5/1',
            ]
          },
        ],
        quickReference: [
          { label: 'Enable routing', value: 'ip routing (global config)' },
          { label: 'L2 to L3 port', value: 'no switchport, then assign IP' },
          { label: 'Reset interface', value: 'default interface <id>' },
        ],
      },
      {
        slug: 'vlan-concepts-ranges-and-advantages',
        title: 'VLAN concepts, ranges & advantages',
        group: 'VLAN Fundamentals & Port Membership',
        description: 'A VLAN is a broadcast domain; VLANs logically segment a switched network and need a Layer 3 device for inter-VLAN communication.',
        blocks: [
          { type: 'heading', text: 'What a VLAN is' },
          {
            type: 'bullets', items: [
              'A VLAN is a broadcast domain.',
              'By default every switchport belongs to a single broadcast domain called VLAN 1 (the default VLAN, which cannot be deleted).',
              'VLAN technology lets you logically segregate networks within switches.',
              'Traffic between devices inside the same VLAN is forwarded by switching (L2 connectivity).',
              'Traffic between different VLANs is not forwarded without a L3 device, because each VLAN is a separate network and needs inter-VLAN routing.',
            ]
          },
          { type: 'heading', text: 'VLAN ranges' },
          { type: 'bullets', items: ['Old (normal) range: 1 - 1005', 'New (extended) range: 1 - 4094'] },
          { type: 'heading', text: 'Example VLAN plan' },
          {
            type: 'bullets', items: [
              'VLAN 10 = HR: 192.168.10.0/24',
              'VLAN 20 = IT: 192.168.20.0/24',
              'VLAN 30 = Mgmt: 192.168.30.0/24',
              'VLAN 40 = R&D: 192.168.40.0/24',
              'VLAN 50 = Sales: 192.168.50.0/24',
              'VLAN 60 = CCTV: 192.168.60.0/24',
              'VLAN 999 = Unused ports (best practice: park unused ports here)',
            ]
          },
          { type: 'heading', text: 'Advantages of VLANs' },
          {
            type: 'bullets', items: [
              'Performance: eliminates unnecessary broadcast traffic.',
              'Security: logically separates users and departments, and lets administrators control inter-VLAN traffic with ACLs (Access Control Lists).',
              'Flexibility: removes physical boundaries, so a user can be located anywhere in the network.',
            ]
          },
        ],
        quickReference: [
          { label: 'Default VLAN', value: 'VLAN 1, cannot be deleted' },
          { label: 'VLAN range', value: '1-1005 (old), 1-4094 (new)' },
          { label: 'Inter-VLAN traffic', value: 'Requires a L3 device (inter-VLAN routing)' },
        ],
        diagrams: [
          { src: '/diagrams/vlan-interswitch1.png', alt: 'Inter-switch VLAN topology with SW1 and SW2', caption: 'Inter-switch VLAN topology (VLANs 10-60, unused ports in VLAN 999)' },
        ],
      },
      {
        slug: 'vlan-membership-static-and-dynamic-vmps',
        title: 'VLAN membership (Static vs Dynamic / VMPS)',
        group: 'VLAN Fundamentals & Port Membership',
        description: 'A switchport can join a VLAN statically by manual configuration or dynamically through a VMPS server based on the host MAC address.',
        blocks: [
          { type: 'heading', text: 'Static membership' },
          {
            type: 'bullets', items: [
              'VLAN membership is manually configured on the switchport.',
              'The port immediately becomes a member of the VLAN.',
              'No negotiation.',
            ]
          },
          { type: 'heading', text: 'Dynamic membership (VMPS)' },
          {
            type: 'bullets', items: [
              'A VLAN database is stored on a separate server along with host MAC address information.',
              'This server is the VMPS (VLAN Membership Policy Server).',
              'When a host connects, the switch sends a VMPS request asking for VLAN membership information.',
              'Once the server responds, the switchport becomes a member of that VLAN.',
              'Complex and inefficient, Cisco proprietary, and prone to negotiation delays and errors, so rarely used in real-world networks.',
            ]
          },
        ],
        quickReference: [
          { label: 'Static', value: 'Manual, immediate, no negotiation' },
          { label: 'Dynamic', value: 'VMPS server maps MAC to VLAN, Cisco proprietary, rarely used' },
        ],
        diagrams: [
          { src: '/diagrams/vmps1.png', alt: 'VMPS dynamic VLAN membership', caption: 'VMPS dynamic VLAN membership (MAC aaa to VLAN lookup)' },
        ],
      },
      {
        slug: 'vlan-configuration-database-and-verification',
        title: 'VLAN configuration, database & verification',
        group: 'VLAN Fundamentals & Port Membership',
        description: 'Create, name, and delete VLANs (singly or in batches), and verify them; the VLAN database lives in flash as vlan.dat.',
        blocks: [
          { type: 'heading', text: 'Create a VLAN' },
          {
            type: 'bullets', items: [
              '(conf)# vlan 10',
              '(conf-vlan)# name HR',
              '(conf-vlan)# exit',
              'Batch: (conf)# vlan 10-20, 25-30, 31, 36, 51, 60-90',
            ]
          },
          { type: 'paragraph', text: 'Each VLAN has its own CAM / MAC address table, created when the VLAN is created and deleted when the VLAN is deleted.' },
          { type: 'heading', text: 'Delete a VLAN' },
          {
            type: 'bullets', items: [
              '(conf)# no vlan 10',
              'Batch: (conf)# no vlan 15-17, 20-32, 41, 45',
            ]
          },
          { type: 'heading', text: 'VLAN database' },
          { type: 'paragraph', text: 'The VLAN database is stored in the switch flash memory as a file called vlan.dat.' },
          { type: 'bullets', items: ['# show flash'] },
          { type: 'heading', text: 'Verification commands' },
          {
            type: 'bullets', items: [
              '# show vlan',
              '# show vlan id 10',
              '# show vlan name <name>',
              '# show run',
            ]
          },
        ],
        quickReference: [
          { label: 'Create', value: 'vlan <id> then name <name>' },
          { label: 'Delete', value: 'no vlan <id or range>' },
          { label: 'Database file', value: 'vlan.dat in flash' },
        ],
      },
      {
        slug: 'vlan-ports-access-port-configuration',
        title: 'VLAN ports and access port configuration',
        group: 'VLAN Fundamentals & Port Membership',
        description: 'Cisco VLAN-enabled switches use access ports for hosts (one VLAN) and trunk ports for uplinks (many VLANs).',
        blocks: [
          { type: 'heading', text: 'Interview question' },
          { type: 'paragraph', text: 'Q. The user in VLAN 192.168.30.1 (on SW1) cannot connect to VLAN 192.168.30.2 (on SW3 side via SW2). Why?' },
          { type: 'paragraph', text: 'Ans. SW2 has no VLAN 30 in its database. SW1 forwards the traffic to SW2, but SW2 does not have VLAN 30, so it drops the packet.' },
          { type: 'heading', text: 'Two port types' },
          { type: 'bullets', items: ['Access port', 'Trunk port'] },
          { type: 'heading', text: 'Access port' },
          {
            type: 'bullets', items: [
              'Member of a single VLAN only.',
              'Carries only that VLAN traffic.',
              'All client and host devices connect to access ports.',
            ]
          },
          { type: 'heading', text: 'Configuration' },
          {
            type: 'bullets', items: [
              'Step 1: configure the switchport as an access port. Step 2: make it a member of the proper VLAN.',
              '# interface f0/0',
              '# description CCTV-VLAN30',
              '# switchport mode access',
              '# switchport access vlan 30',
              '# no sh',
              '# exit',
            ]
          },
          { type: 'heading', text: 'Multiple interfaces with range' },
          { type: 'bullets', items: ['# interface range f0/0-3, f1/2-3, f2/0-2, f4/3, f5/2'] },
          { type: 'heading', text: 'Verification' },
          {
            type: 'bullets', items: [
              '# show vlan',
              '# sh ip int br',
              '# sh int status',
              '# sh run int f0/0',
            ]
          },
          { type: 'heading', text: 'Example VLAN plan' },
          {
            type: 'bullets', items: [
              'VLAN 10 = HR (192.168.10.0/24)',
              'VLAN 20 = IT (192.168.20.0/24)',
              'VLAN 30 = Marketing (192.168.30.0/24)',
              'VLAN 40 = Management (192.168.40.0/24)',
            ]
          },
        ],
        quickReference: [
          { label: 'Access port', value: 'One VLAN, untagged, for hosts' },
          { label: 'Config', value: 'switchport mode access + switchport access vlan <id>' },
          { label: 'Missing VLAN on a transit switch', value: 'Traffic for that VLAN is dropped' },
        ],
        diagrams: [
          { src: '/diagrams/vlan-interview1_wide.png', alt: 'Interview topology SW1, SW2, SW3 with missing VLAN 30 on SW2', caption: 'Interview question: VLAN 30 missing on SW2' },
          { src: '/diagrams/vlan-access-ports1_wide.png', alt: 'Access ports mapped to VLANs 10, 20, 30, 40 across three switches', caption: 'Access ports mapped to VLANs 10, 20, 30, 40' },
        ],
      },
      {
        slug: 'trunk-ports-and-frame-tagging-isl-vs-dot1q',
        title: 'Trunk ports and frame tagging (ISL vs 802.1Q)',
        group: 'Trunking Protocols & Operations',
        description: 'Trunk ports carry multiple VLANs between switches by tagging frames with ISL or IEEE 802.1Q.',
        blocks: [
          { type: 'heading', text: 'Trunk port' },
          {
            type: 'bullets', items: [
              'Not a member of a single VLAN; carries traffic of multiple VLANs.',
              'Used to build uplinks between switches.',
              'To identify VLAN traffic, the switch uses frame tagging protocols (trunk encapsulation).',
              'When forwarding, the trunk port attaches a VLAN tag inside the Layer 2 header; when receiving, it reads the tag to identify the VLAN and forwards accordingly.',
              'Frames are tagged only on trunk ports; on access ports they are untagged.',
              'Native VLAN traffic is not tagged in dot1q.',
            ]
          },
          { type: 'paragraph', text: 'Frame layout: Dst MAC | Src MAC | VLAN tag | IP header | TCP header | Data payload' },
          { type: 'heading', text: '1. ISL (Inter-Switch Link)' },
          {
            type: 'bullets', items: [
              'Cisco proprietary; works only on Cisco devices.',
              'Attaches a 26-byte tag to frames.',
              'Supports only the old VLAN range (1-1005).',
              'Rarely used: no multivendor support, and the 26-byte tag adds latency.',
            ]
          },
          { type: 'heading', text: '2. IEEE 802.1Q (dot1q)' },
          {
            type: 'bullets', items: [
              'Developed by IEEE; open standard supported by every vendor.',
              'Attaches a 4-byte VLAN tag to the frame.',
              'Faster than ISL.',
              'Supports the new VLAN range (1-4094).',
              'Newer Cisco switches use dot1q by default.',
            ]
          },
        ],
        quickReference: [
          { label: 'ISL', value: 'Cisco only, 26-byte tag, VLANs 1-1005' },
          { label: 'dot1q', value: 'Open standard, 4-byte tag, VLANs 1-4094' },
          { label: 'Tagging', value: 'Tagged on trunks, untagged on access ports' },
        ],
        diagrams: [
          { src: '/diagrams/fss.png', alt: 'Structure', caption: 'Frame Structure' },
        ],
      },
      {
        slug: 'trunk-configuration-verification-and-troubleshooting',
        title: 'Trunk configuration, verification & troubleshooting',
        group: 'Trunking Protocols & Operations',
        description: 'Configure encapsulation, trunk mode and allowed VLANs, then verify and check the conditions that must match on both ends.',
        blocks: [
          { type: 'heading', text: 'Configuration steps' },
          {
            type: 'bullets', items: [
              'Step 1: set the frame tagging / encapsulation protocol (not needed on new devices, which use dot1q).',
              'Step 2: configure the switchport as a trunk port.',
              'Step 3: allow / filter VLANs on the trunk (VLAN pruning).',
            ]
          },
          {
            type: 'bullets', items: [
              '# interface f0/0',
              '# switchport trunk encapsulation <isl/dot1q>',
              '# switchport mode trunk',
              '# switchport trunk allowed vlan 10',
              '# switchport trunk allowed vlan 10,20,30-35',
              '# switchport trunk allowed vlan none',
              '# switchport trunk allowed vlan add 50',
              '# switchport trunk allowed vlan remove 40',
              '# no sh',
              '# exit',
            ]
          },
          { type: 'paragraph', text: 'By default all VLANs are allowed on a trunk.' },
          { type: 'heading', text: 'Verification' },
          {
            type: 'bullets', items: [
              '# show interface trunk',
              '# show ip interface brief',
              '# show interface status',
              '# show vlan',
              '# show run interface f0/0',
              '# show interface f0/0 (everything related to the interface)',
              '# show log | include f0/0',
            ]
          },
          { type: 'heading', text: 'Trunk conditions (troubleshooting checklist)' },
          {
            type: 'bullets', items: [
              'Check the L1 status (transceiver).',
              'Check speed and duplex.',
              'Same allowed VLANs.',
              'Same native VLAN.',
              'Same trunk encapsulation protocol.',
            ]
          },
        ],
        quickReference: [
          { label: 'Make a trunk', value: 'switchport mode trunk' },
          { label: 'Allowed VLANs', value: 'allowed vlan <list> | add | remove | none' },
          { label: 'Must match both ends', value: 'Allowed VLANs, native VLAN, encapsulation, speed/duplex' },
        ],
      },
      {
        slug: 'native-vlan-vs-default-vlan-and-interview-questions',
        title: 'Native VLAN vs Default VLAN & interview questions',
        group: 'VLAN Security & Operations',
        description: 'The default VLAN is VLAN 1 and cannot be deleted; the native VLAN is the untagged VLAN on a dot1q trunk and can be changed.',
        blocks: [
          { type: 'heading', text: 'Default VLAN vs Native VLAN' },
          {
            type: 'bullets', items: [
              'Default VLAN: VLAN 1, the default, non-deletable VLAN.',
              'Native VLAN: the untagged VLAN on a dot1q trunk.',
            ]
          },
          { type: 'heading', text: 'Native VLAN' },
          {
            type: 'bullets', items: [
              'The untagged VLAN on a dot1q trunk port, but it can be changed to any VLAN.',
              'Untagged frames are processed faster by switches, enabling faster communication.',
              'Switching control frames such as negotiation frames and spanning-tree messages are forwarded in the native VLAN.',
              'All other VLANs on a dot1q trunk are tagged.',
            ]
          },
          { type: 'heading', text: 'Interview question 1' },
          { type: 'paragraph', text: 'Q. Can a PC communicate through a trunk port? Ans. Yes. VLAN 1 is untagged and all others are tagged, so VLAN 1 traffic can reach the PC through the trunk port.' },
          { type: 'heading', text: 'Interview question 2' },
          { type: 'paragraph', text: 'Q. Can VLAN 10 communicate with VLAN 20 over an untagged uplink between SW1 (port in VLAN 10) and SW2 (port in VLAN 20)? Ans. Yes, because the uplink is untagged (an access link), traffic passes between the two VLAN ports, as if they were one segment.' },
          { type: 'heading', text: 'Interview question 3' },
          { type: 'paragraph', text: 'Q. SW1 and SW2 are both in VLAN 10 over a trunk uplink; PCs are 10.1/24 and 10.2/25. Can they communicate? Ans. Yes, when the AND operation (IP with subnet mask) is performed, both IPs fall in the same network.' },
        ],
        quickReference: [
          { label: 'Default VLAN', value: 'VLAN 1, non-deletable' },
          { label: 'Native VLAN', value: 'Untagged on dot1q trunk, changeable' },
          { label: 'Native VLAN carries', value: 'Negotiation frames, STP messages' },
        ],
        diagrams: [
          { src: '/diagrams/trunk-pc-interview1.png', alt: 'Switch with access ports 10-60 connected to a PC via a trunk port', caption: 'Interview question 1: PC connected via a trunk port' },
          { src: '/diagrams/untagged-uplink1.png', alt: 'SW1 port 10 to SW2 port 20 over an untagged uplink', caption: 'Interview question 2: untagged uplink' },
          { src: '/diagrams/tagged-trunk-uplink1.png', alt: 'SW1 and SW2 in VLAN 10 over a trunk uplink', caption: 'Interview question 3: tagged trunk uplink (10.1/24 and 10.2/25)' },
        ],
      },
      {
        slug: 'native-vlan-security-double-tagging-attack',
        title: 'Native VLAN security: double tagging attack',
        group: 'VLAN Security & Operations',
        description: 'Untagged native VLAN traffic can be abused by an attacker who double-tags frames; fix it by changing the native VLAN or tagging it.',
        blocks: [
          { type: 'heading', text: 'The threat' },
          {
            type: 'bullets', items: [
              'On trunk interfaces, all untagged traffic belongs to the native VLAN because no VLAN tag is attached; the rest of the VLAN traffic is tagged.',
              'This untagged traffic is a security threat: an attacker can double tag a frame and launch an attack towards a victim VLAN. This is the VLAN double tagging attack.',
              'It is a one-way communication attack, but it is enough to launch a DoS (denial of service) attack.',
            ]
          },
          { type: 'heading', text: 'Solution 1: change the native VLAN' },
          { type: 'paragraph', text: 'Change the native VLAN from the obvious VLAN 1 to some other random VLAN.' },
          {
            type: 'bullets', items: [
              '# interface f0/0',
              '# switchport trunk native vlan 10',
              '# no shut',
              '# exit',
            ]
          },
          { type: 'heading', text: 'Solution 2: tag the native VLAN (more effective)' },
          { type: 'paragraph', text: 'The first solution is not that effective on its own; the better solution is to attach a VLAN tag to native VLAN traffic as well.' },
          {
            type: 'bullets', items: [
              '# interface f0/0',
              '# switchport trunk native vlan tagged',
              '# no shut',
              '# exit',
              'ISL does not have this issue because all VLAN traffic is tagged.',
            ]
          },
        ],
        quickReference: [
          { label: 'Attack', value: 'VLAN double tagging, one-way, enables DoS' },
          { label: 'Fix 1', value: 'Move native VLAN away from VLAN 1' },
          { label: 'Fix 2', value: 'Tag native VLAN traffic as well' },
        ],
      },
      {
        slug: 'dtp-dynamic-trunking-protocol',
        title: 'DTP (Dynamic Trunking Protocol)',
        group: 'Trunking Protocols & Operations',
        description: 'DTP negotiates trunks between switches (tagging protocol, native VLAN, allowed VLANs) using Dynamic Desirable and Dynamic Auto modes.',
        blocks: [
          { type: 'heading', text: 'Overview' },
          {
            type: 'bullets', items: [
              'DTP establishes a trunk between switches after a negotiation.',
              'Negotiated parameters: (i) trunk or access, (ii) frame tagging protocol (ISL or dot1q).',
              'Not negotiated: the native VLAN and the allowed VLANs. Configure both manually and make sure they match on both ends.',
            ]
          },
          { type: 'heading', text: 'DTP modes' },
          {
            type: 'bullets', items: [
              'Dynamic Desirable (DD): actively tries to form a trunk with the neighbor by sending DTP frames periodically.',
              'Dynamic Auto (DA): passively waits for DTP frames; it does not initiate negotiation, it only responds.',
            ]
          },
          { type: 'heading', text: 'DTP timers' },
          {
            type: 'bullets', items: [
              'Hello timer: 30 seconds by default; how often the switch sends DTP frames.',
              'Hold timer: 300 seconds by default; how long the switch keeps DTP frames before discarding them.',
            ]
          },
          { type: 'heading', text: 'DTP mode combinations' },
          {
            type: 'bullets', items: [
              'DD + DA = Trunk',
              'DA + DD = Trunk',
              'DD + DD = Trunk',
              'DA + DA = No trunk',
              'DD + Trunk = Trunk',
              'Trunk + DA = Trunk',
              'Trunk + Trunk = Trunk',
            ]
          },
          { type: 'paragraph', text: 'Best practice: avoid DTP and configure trunks manually, so there are no negotiation delays or errors.' },
        ],
        quickReference: [
          { label: 'Hello / Hold timers', value: '30 s / 300 s' },
          { label: 'No trunk formed', value: 'DA + DA' },
          { label: 'Best practice', value: 'Manual trunk, disable DTP' },
        ],
        diagrams: [
          { src: '/diagrams/dtp1.png', alt: 'DTP negotiation between Dynamic Desirable and Dynamic Auto switches', caption: 'DTP negotiation (native=10, allowed=10,20,30, dot1q)' },
        ],
      },
      {
        slug: 'dtp-configuration-and-disabling-negotiation',
        title: 'DTP configuration & disabling negotiation',
        group: 'Trunking Protocols & Operations',
        description: 'Example DD/DA trunk configuration between SW1 and SW2, verification commands, and switchport nonegotiate.',
        blocks: [
          { type: 'heading', text: 'SW1 (Dynamic Desirable)' },
          {
            type: 'bullets', items: [
              '# interface f0/0',
              '# switchport trunk encapsulation dot1q',
              '# switchport trunk native vlan 10',
              '# switchport trunk allowed vlan 10,20,30,40',
              '# switchport mode dynamic desirable',
              '# no sh',
              '# exit',
            ]
          },
          { type: 'heading', text: 'SW2 (Dynamic Auto)' },
          {
            type: 'bullets', items: [
              '# interface f0/1',
              '# switchport mode dynamic auto',
              '# no sh',
              '# exit',
            ]
          },
          { type: 'heading', text: 'Verification' },
          { type: 'bullets', items: ['# show interface trunk', '# show run interface f0/0'] },
          { type: 'heading', text: 'Disable DTP negotiation' },
          {
            type: 'bullets', items: [
              '# interface f0/0',
              '# switchport nonegotiate',
            ]
          },
        ],
        quickReference: [
          { label: 'DD / DA', value: 'switchport mode dynamic desirable / auto' },
          { label: 'Disable DTP', value: 'switchport nonegotiate' },
          { label: 'Verify', value: 'show interface trunk' },
        ],
      },
      {
        slug: 'etherchannel-fundamentals',
        title: 'Etherchannel fundamentals',
        group: 'EtherChannel (Link Aggregation)',
        description: 'Etherchannel bundles multiple physical links into one logical link for more bandwidth and redundancy, and STP treats the bundle as a single link.',
        blocks: [
          { type: 'heading', text: 'What is Etherchannel?' },
          {
            type: 'bullets', items: [
              'Also called Port-Channel, Link Aggregation Group (LAG) or Port-Aggregation.',
              'Etherchannel is the Cisco term.',
              'Bundles multiple physical links so they act as a single logical link.',
              'Provides high bandwidth for uplinks and link redundancy.',
              'STP treats an Etherchannel bundle as a single link, so no ports inside the bundle are blocked.',
            ]
          },
          { type: 'heading', text: 'Why it is needed' },
          {
            type: 'bullets', items: [
              'Without Etherchannel, STP blocks all but one of the parallel links between two switches, wasting bandwidth.',
              'If one member link fails, traffic continues over the remaining links without an STP recalculation.',
              'Can also be configured on L3 devices (L3 Etherchannel).',
            ]
          },
          { type: 'heading', text: 'Establishment methods' },
          {
            type: 'bullets', items: [
              'Manual link: configured manually, without any negotiation protocol.',
              'Dynamic link: established dynamically using a negotiation protocol (LACP or PAgP).',
            ]
          },
        ],
        quickReference: [
          { label: 'Other names', value: 'Port-Channel, LAG, Port-Aggregation' },
          { label: 'STP behaviour', value: 'Bundle seen as one link, no member blocked' },
          { label: 'Methods', value: 'Manual (mode on) or dynamic (LACP / PAgP)' },
        ],
        diagrams: [
          { src: '/diagrams/etherchannel-stp-blocking1_wide.png', alt: 'Four parallel links between SW1 and SW2 with STP blocking three of them', caption: 'Without Etherchannel: STP blocks the redundant links' },
          { src: '/diagrams/etherchannel-bundle1_wide.png', alt: 'Four physical links between SW1 and SW2 bundled into one logical port-channel', caption: 'With Etherchannel: four links act as one logical link' },
        ],
      },
      {
        slug: 'etherchannel-protocols-lacp-vs-pagp',
        title: 'Etherchannel protocols (LACP vs PAgP)',
        group: 'EtherChannel (Link Aggregation)',
        description: 'LACP is the open standard (16 links, 8 active, Active/Passive); PAgP is Cisco proprietary (8 links, all active, Desirable/Auto).',
        blocks: [
          { type: 'heading', text: '1. LACP (Link Aggregation Control Protocol)' },
          {
            type: 'bullets', items: [
              'Open-standard protocol (IEEE 802.3ad), supported by every vendor.',
              'Supports up to 16 links in a bundle.',
              'Only 8 links are active (forwarding traffic); the remaining 8 stay in standby.',
              'Active mode: initiates negotiation.',
              'Passive mode: listens for negotiation and only responds.',
            ]
          },
          { type: 'heading', text: '2. PAgP (Port Aggregation Protocol)' },
          {
            type: 'bullets', items: [
              'Cisco proprietary; works only with Cisco devices.',
              'Supports a maximum of 8 links in a bundle, and all 8 are active and forwarding traffic.',
              'Desirable mode: initiates negotiation.',
              'Auto mode: listens for negotiation and only responds.',
            ]
          },
          { type: 'heading', text: 'Mode combinations' },
          {
            type: 'bullets', items: [
              'LACP: Active + Active = Etherchannel',
              'LACP: Active + Passive = Etherchannel',
              'LACP: Passive + Passive = No Etherchannel',
              'PAgP: Desirable + Desirable = Etherchannel',
              'PAgP: Desirable + Auto = Etherchannel',
              'PAgP: Auto + Auto = No Etherchannel',
              'Manual: On + On = Etherchannel (no negotiation); On does not negotiate with LACP or PAgP.',
            ]
          },
          { type: 'paragraph', text: 'Protocols can differ per segment (for example LACP between SW1 and SW2, PAgP between SW2 and SW3), but both ends of each point-to-point bundle must use the same protocol.' },
          { type: 'heading', text: '3. Layer 3 EtherChannel Configuration' },
          { type: 'paragraph', text: 'EtherChannel can be configured in Layer 3 (L3) devices as well.' },
          { type: 'heading', text: '4. Network Topology Architecture' },
          {
            type: 'bullets', items: [
              'Server connects to SW1 via an L2 EtherChannel (Trunk).',
              'SW1 connects to SW2 (Multi-Layer Switch / MLS) via an L2 EtherChannel (Trunk).',
              'SW2 (MLS) connects to a Layer 3 Router via an L3 EtherChannel (IP endpoints: SW2 side .10.1, Router side .10.2).',
              'The Router links directly to a Firewall (FW) device (IP endpoints: Router side .20.1, Firewall side .20.2).'
            ]
          }
        ],
        quickReference: [
          { label: 'LACP', value: 'Open standard, 16 links (8 active + 8 standby), Active / Passive' },
          { label: 'PAgP', value: 'Cisco proprietary, 8 links (all active), Desirable / Auto' },
          { label: 'No bundle formed', value: 'Passive + Passive, Auto + Auto' },
          { label: 'L3 Support', value: 'Supported on L3 devices (e.g., Multi-Layer Switches and Routers)' }
        ],
        diagrams: [
          { src: '/diagrams/lacp-vs-pagp-topology1_wide.png', alt: 'LACP between SW1 and SW2, PAgP between SW2 and SW3', caption: 'LACP on SW1-SW2 and PAgP on SW2-SW3 (protocol matches per link)' },
          { src: '/diagrams/l2-l3-etherchannel-topology_wide.png', alt: 'Topology showing Server, SW1, SW2 (MLS) with L2 Trunk EtherChannels, leading to an L3 EtherChannel connection to a Router and Firewall', caption: 'End-to-end topology combining L2 Trunk and L3 routed EtherChannels' }
        ],
      },
      {
        slug: 'etherchannel-formation-conditions',
        title: 'Etherchannel formation conditions',
        group: 'EtherChannel (Link Aggregation)',
        description: 'All member interfaces must match on type, bundle number, STP type, speed/duplex, protocol, trunk encapsulation, allowed VLANs and native VLAN.',
        blocks: [
          { type: 'heading', text: 'Conditions (troubleshooting checklist)' },
          {
            type: 'bullets', items: [
              '(i) Same type of interfaces: cannot bundle Fast Ethernet with Gigabit Ethernet.',
              '(ii) Same Etherchannel number: the bundle number must match on both sides.',
              '(iii) Same type of Spanning Tree: both switches must run the same STP type (7 types exist).',
              '(iv) Same speed and duplex on all member interfaces.',
              '(v) Same Etherchannel protocol: both devices must use LACP or both must use PAgP.',
              '(vi) Same trunk encapsulation, e.g. dot1q.',
              '(vii) Same allowed VLANs.',
              '(viii) Same native VLAN.',
              '(ix) Check the L1 status: the physical layer must be up.',
            ]
          },
          { type: 'paragraph', text: 'If a member port does not match the others, it is suspended from the bundle (shown as s or I in show etherchannel summary) while the remaining links keep working.' },
        ],
        quickReference: [
          { label: 'Must match', value: 'Interface type, bundle #, STP type, speed/duplex, protocol' },
          { label: 'Also match', value: 'Trunk encapsulation, allowed VLANs, native VLAN' },
          { label: 'First check', value: 'L1 status (cable / transceiver)' },
        ],
        diagrams: [
          { src: '/diagrams/etherchannel-mismatch1.png', alt: 'Bundle with one member port mismatched on speed and suspended', caption: 'Mismatched member port is suspended from the bundle' },
        ],
      },
      {
        slug: 'etherchannel-configuration-manual-lacp-pagp',
        title: 'Etherchannel configuration (Manual, LACP, PAgP)',
        group: 'EtherChannel (Link Aggregation)',
        description: 'Create the bundle with channel-group on the physical interfaces, then configure the logical port-channel interface as trunk, access or L3.',
        blocks: [
          { type: 'heading', text: 'Manual Etherchannel' },
          { type: 'paragraph', text: 'Step 1: configure the bundle. This creates the logical port-channel interface.' },
          {
            type: 'bullets', items: [
              '(conf)# interface range f0/0-3',
              '(conf-if)# description port channel 10',
              '(conf-if)# channel-group 10 mode on',
              '(conf-if)# no sh',
              '(conf-if)# exit',
            ]
          },
          { type: 'paragraph', text: 'Step 2: configure the logical interface (trunk, access or L3).' },
          {
            type: 'bullets', items: [
              '(conf)# interface port-channel 10',
              '(conf-if)# description Trunk-switch2',
              '(conf-if)# switchport trunk allowed vlan 1,10,20,30,40',
              '(conf-if)# no sh',
              '(conf-if)# exit',
            ]
          },
          { type: 'heading', text: 'LACP configuration' },
          { type: 'paragraph', text: 'Step 2 is the same as manual; step 1 changes as follows.' },
          {
            type: 'bullets', items: [
              '(conf)# interface range f0/0-3',
              '(conf-if)# description LACP_SW2',
              '(conf-if)# channel-protocol lacp',
              '(conf-if)# channel-group 10 mode <active/passive>',
              '(conf-if)# no sh',
              '(conf-if)# exit',
            ]
          },
          { type: 'heading', text: 'PAgP configuration' },
          {
            type: 'bullets', items: [
              '(conf)# interface range f0/0-3',
              '(conf-if)# description PAgP_SW2',
              '(conf-if)# channel-protocol pagp',
              '(conf-if)# channel-group 10 mode <desirable/auto>',
              '(conf-if)# no sh',
              '(conf-if)# exit',
            ]
          },
          { type: 'heading', text: 'Verification' },
          {
            type: 'bullets', items: [
              '# show etherchannel summary',
              '# show etherchannel 10 detail',
              '# show run interface',
              '# show ip int br',
              '# show int',
              '# show log | include port-channel 10',
            ]
          },
        ],
        quickReference: [
          { label: 'Manual', value: 'channel-group <n> mode on' },
          { label: 'LACP', value: 'channel-protocol lacp + channel-group <n> mode active/passive' },
          { label: 'PAgP', value: 'channel-protocol pagp + channel-group <n> mode desirable/auto' },
          { label: 'Verify', value: 'show etherchannel summary' },
        ],
        diagrams: [
          { src: '/diagrams/etherchannel-config-topology1.png', alt: 'SW1 and SW2 connected by f0/0-3 bundled into port-channel 10', caption: 'Port-channel 10 built from f0/0-3 between SW1 and SW2' },
        ],
      },
      {
        slug: 'inter-vlan-routing-router-on-a-stick',
        title: 'Inter-VLAN routing: Router on a Stick',
        group: 'Layer 3 Services & Inter-VLAN Routing',
        description: 'A router uses one physical trunk link split into dot1q subinterfaces, one per VLAN, to route between VLANs when all switches are L2.',
        blocks: [
          { type: 'heading', text: 'Concept' },
          {
            type: 'bullets', items: [
              'Used when all switches are L2 switches (L2 cannot route), so an L3 device (a router) performs the routing.',
              'Enables inter-VLAN routing using subinterfaces.',
              'One physical routing port is split into multiple virtual / logical subinterfaces, one per VLAN.',
              'VLAN traffic is identified using dot1q tags.',
              'The switch side is configured as a trunk so multi-VLAN traffic reaches the router with dot1q tags.',
              'Each subinterface IP address is the default gateway of its VLAN.',
            ]
          },
          { type: 'heading', text: 'Router configuration' },
          { type: 'paragraph', text: 'Step 1: bring up the physical interface.' },
          {
            type: 'bullets', items: [
              '# int f0/0',
              '# no sh',
              '# exit',
            ]
          },
          { type: 'paragraph', text: 'Step 2: create a subinterface per VLAN (repeat for VLAN 20, 30, 40).' },
          {
            type: 'bullets', items: [
              '(conf)# interface f0/0.10',
              '(conf-if)# description GW - vlan 10',
              '(conf-if)# encapsulation dot1q 10',
              '(conf-if)# ip address 192.168.10.100 255.255.255.0',
              '(conf-if)# no sh',
              '(conf-if)# exit',
            ]
          },
          { type: 'heading', text: 'Switch side' },
          {
            type: 'bullets', items: [
              'Configure the port facing the router as a trunk (switchport mode trunk) and allow the required VLANs.',
              'Alternative variant: one access port per VLAN on the switch, each connected to its own router interface (uses more physical ports).',
            ]
          },
          { type: 'heading', text: 'Verification' },
          {
            type: 'bullets', items: [
              '# show ip interface brief',
              '# show ip route',
              '# show interface trunk (on the switch)',
              '# ping between hosts in different VLANs',
            ]
          },
        ],
        quickReference: [
          { label: 'Used when', value: 'Only L2 switches are available' },
          { label: 'Subinterface', value: 'interface f0/0.<vlan> + encapsulation dot1q <vlan>' },
          { label: 'Switch port to router', value: 'Trunk (or one access port per VLAN in the variant)' },
        ],
        diagrams: [
          { src: '/diagrams/router-on-a-stick1_wide.png', alt: 'Router connected by a single trunk link to a switch carrying VLANs 10, 20, 30, 40', caption: 'Router on a stick: one trunk link, one subinterface per VLAN' },
          { src: '/diagrams/roas-subinterfaces1_wide.png', alt: 'Router physical interface f0/0 split into subinterfaces f0/0.10 to f0/0.40', caption: 'Subinterfaces f0/0.10 - f0/0.40 acting as VLAN gateways' },
        ],
      },
      {
        slug: 'inter-vlan-routing-mls-and-svi',
        title: 'Inter-VLAN routing: MLS & SVI',
        group: 'Layer 3 Services & Inter-VLAN Routing',
        description: 'A multilayer switch routes between VLANs using one SVI per VLAN; enable ip routing and make sure the VLAN exists before creating the SVI.',
        blocks: [
          { type: 'heading', text: 'SVI (Switched Virtual Interface)' },
          {
            type: 'bullets', items: [
              'A virtual / logical interface created on an L3 switch for every VLAN.',
              'No physical switchport is wasted for inter-VLAN routing.',
              'Has the bandwidth of a physical switchport, but is handled by the CPU.',
              'The SVI IP address is the default gateway of that VLAN.',
            ]
          },
          { type: 'heading', text: 'Configuration' },
          { type: 'paragraph', text: 'Step 1: enable routing (disabled by default on an MLS).' },
          { type: 'bullets', items: ['(conf)# ip routing'] },
          { type: 'paragraph', text: 'Step 2: make sure the VLAN exists in the VLAN database. The SVI will not come up without it.' },
          { type: 'bullets', items: ['(conf)# vlan 10', '# show vlan'] },
          { type: 'paragraph', text: 'Step 3: create the SVI and configure its parameters.' },
          {
            type: 'bullets', items: [
              '(conf)# interface vlan 10',
              '(conf-if)# description GW-VLAN10',
              '(conf-if)# ip address 192.168.10.100 255.255.255.0',
              '(conf-if)# no sh',
              '(conf-if)# exit',
            ]
          },
          { type: 'heading', text: 'Verification' },
          {
            type: 'bullets', items: [
              '# show ip interface brief',
              '# show ip route',
              '# show vlan',
              '# ping between hosts in different VLANs',
            ]
          },
          { type: 'heading', text: 'Router on a stick vs SVI' },
          {
            type: 'bullets', items: [
              'Router on a stick: external router, single trunk link (a possible bottleneck), used with L2 switches.',
              'SVI: routing inside the multilayer switch, no extra router needed, preferred in modern networks.',
            ]
          },
        ],
        quickReference: [
          { label: 'Enable routing', value: 'ip routing (global config)' },
          { label: 'SVI', value: 'interface vlan <id> + ip address' },
          { label: 'SVI stays down if', value: 'The VLAN does not exist in the VLAN database' },
        ],
        diagrams: [
          { src: '/diagrams/mls-svi1.png', alt: 'Multilayer switch with SVIs for VLANs 10, 20, 30, 40 and access switches below', caption: 'MLS with one SVI per VLAN acting as the gateway' },
        ],
      },
      {
        slug: 'cisco-3-tier-network-architecture',
        title: 'Cisco 3-tier network architecture',
        group: 'Network Design & Switching Architecture',
        description: 'The 3-tier model splits the network into Core, Distribution and Access layers, with edge routers connecting the core to the ISPs.',
        blocks: [
          { type: 'heading', text: 'Layers' },
          {
            type: 'bullets', items: [
              'Core: high-speed backbone; connects the distribution layers and the edge routers to the ISPs.',
              'Distribution: policy enforcement, routing between VLANs, and aggregation of access switches.',
              'Access: end-device connectivity (servers, PCs); L2 switching and VLAN access ports.',
            ]
          },
          { type: 'heading', text: 'How it fits together' },
          {
            type: 'bullets', items: [
              'Traffic flows Access to Distribution to Core, with edge routers connecting the core to the ISPs.',
              'Inter-VLAN routing (SVIs on MLS) typically lives at the distribution layer.',
              'Etherchannel is commonly used for uplinks between access and distribution, and between distribution and core.',
              'Redundant links and devices at each layer avoid a single point of failure.',
            ]
          },
        ],
        quickReference: [
          { label: 'Core', value: 'Fast backbone, links distribution and edge routers' },
          { label: 'Distribution', value: 'Policies, inter-VLAN routing, aggregation' },
          { label: 'Access', value: 'End devices, L2 switching, VLAN access ports' },
        ],
        diagrams: [
          { src: '/diagrams/three-tier-architecture1.png', alt: 'Core, distribution and access layers with edge routers connecting to ISPs', caption: 'Cisco 3-tier: Core, Distribution, Access with edge routers to ISPs' },
        ],
      },
      {
        slug: 'dhcp-purpose-and-server-client-architecture',
        title: 'DHCP Purpose & Server-Client Architecture',
        group: 'DHCP (Dynamic Host Configuration Protocol)',
        description: 'DHCP dynamically assigns IP address information to client machines through a server-client handshake called DORA, using UDP ports 67 and 68.',
        blocks: [
          { type: 'heading', text: 'Why DHCP is needed' },
          {
            type: 'bullets', items: [
              'In a network environment with a large number of client devices, statically assigning IP address information — device IP, subnet mask, gateway IP, DNS server IP, company domain name — is extremely difficult.',
              'DHCP helps network engineers/administrators dynamically configure this information on client machines rather than manually configuring each one.',
            ]
          },
          { type: 'heading', text: 'How it works' },
          {
            type: 'bullets', items: [
              'It is a server-client architecture: the client requests the information and the server provides it through a handshake called the DORA process.',
              'All DHCP messages use the UDP protocol with two port numbers: 67 and 68.',
              'The server listens on port 67.',
              'The client listens on port 68.',
            ]
          },
          { type: 'heading', text: 'DORA process' },
          {
            type: 'table', headers: ['Step', 'Message', 'Direction'], rows: [
              ['D', 'Discover', 'Client → Server'],
              ['O', 'Offer', 'Server → Client'],
              ['R', 'Request', 'Client → Server'],
              ['A', 'Ack', 'Server → Client'],
            ]
          },
          { type: 'heading', text: 'DHCP server options' },
          {
            type: 'bullets', items: [
              'In a Windows environment, if there is no DHCP, the Windows machine autoconfigures an IP address from the APIPA range (Automatic Private IP Address Allocation), which is 169.254.0.0/16.',
              'In a larger environment, a Windows/Linux/cloud server is configured as the DHCP server for the entire company.',
              'A Layer 3 device — MLS, router, or firewall — can also be configured as the DHCP server.',
            ]
          },
        ],
        quickReference: [
          { label: 'UDP ports', value: 'Server listens on 67, client listens on 68' },
          { label: 'Handshake', value: 'DORA — Discover, Offer, Request, Ack' },
          { label: 'APIPA range', value: '169.254.0.0/16' },
          { label: 'Server options', value: 'Windows/Linux/cloud server, or L3 device (MLS/router/firewall)' },
        ],
      },
      {
        slug: 'dhcp-dora-process-frame-structure',
        title: 'The DORA Process — Detailed Frame Structure',
        group: 'DHCP (Dynamic Host Configuration Protocol)',
        description: 'Each DORA message has a specific frame structure: Discover and Request are broadcast from the client, while Offer and Ack come back from the server.',
        blocks: [
          { type: 'heading', text: 'DHCP Discover (1) — Client → Server' },
          { type: 'paragraph', text: 'When the client boots up it broadcasts a DHCP Discover message searching for a DHCP server. This is broadcast in both L3 and L2.' },
          {
            type: 'table', headers: ['Message', 'Src UDP', 'Dst UDP', 'IP Src', 'IP Dst', 'MAC Src', 'MAC Dst'], rows: [
              ['DHCP Discover (1)', '68', '67', '0.0.0.0', '255.255.255.255', 'aaa', 'FFFF.FFFF.FFFF'],
            ]
          },
          { type: 'heading', text: 'DHCP Offer (2) — Server → Client' },
          { type: 'paragraph', text: 'If a server exists in the network it responds with an offer containing the IP address information, including:' },
          {
            type: 'bullets', items: [
              'First available IP from the pool',
              'Subnet mask',
              'Gateway IP address',
              'Company domain name',
              'DNS server IP address',
              'Lease time',
            ]
          },
          {
            type: 'table', headers: ['Message', 'Src UDP', 'Dst UDP', 'IP Src', 'IP Dst', 'MAC Src', 'MAC Dst'], rows: [
              ['DHCP Offer (2)', '67', '68', '192.168.1.100', '255.255.255.255', 'ccc', 'aaa'],
            ]
          },
          { type: 'heading', text: 'DHCP Request (3) — Client → Server' },
          { type: 'paragraph', text: 'Once the client receives the offer it responds with a Request, requesting to accept the offered information.' },
          {
            type: 'table', headers: ['Message', 'Src UDP', 'Dst UDP', 'IP Src', 'IP Dst', 'MAC Src', 'MAC Dst'], rows: [
              ['DHCP Request (3)', '68', '67', '0.0.0.0', '255.255.255.255', 'aaa', 'ccc'],
            ]
          },
          { type: 'heading', text: 'DHCP Acknowledgment (4) — Server → Client' },
          { type: 'paragraph', text: 'Finally the server responds with an ACK packet acknowledging the client accepted the offered information.' },
          {
            type: 'table', headers: ['Message', 'Src UDP', 'Dst UDP', 'IP Src', 'IP Dst', 'MAC Src', 'MAC Dst'], rows: [
              ['DHCP Ack (4)', '67', '68', '1.100', '255.255.255.255', 'ccc', 'aaa'],
            ]
          },
        ],
        quickReference: [
          { label: 'Discover', value: 'UDP 68→67, IP 0.0.0.0→255.255.255.255, MAC aaa→FFFF.FFFF.FFFF' },
          { label: 'Offer', value: 'UDP 67→68, IP 1.100→255.255.255.255, MAC ccc→aaa' },
          { label: 'Request', value: 'UDP 68→67, IP 0.0.0.0→255.255.255.255, MAC aaa→ccc' },
          { label: 'Ack', value: 'UDP 67→68, IP 1.100→255.255.255.255, MAC ccc→aaa' },
          { label: 'Offer contains', value: 'IP, mask, gateway, domain name, DNS, lease time' },
        ],
        diagrams: [
          { src: '/diagrams/dhcp-dora-topology1_wide.png', alt: 'DORA process topology between PC and DHCP server showing Discover, Offer, Request, Ack', caption: 'DORA process — PC ↔ DHCP server' },
        ],
      },
      {
        slug: 'dhcp-lease-period-mechanics',
        title: 'DHCP Lease Period Mechanics',
        group: 'DHCP (Dynamic Host Configuration Protocol)',
        description: 'The lease period determines how long a client can keep an IP; renewal attempts happen at 50% and 87.5% of the lease, with the IP returning to the pool at 100%.',
        blocks: [
          { type: 'heading', text: 'Lease period' },
          {
            type: 'bullets', items: [
              'The DHCP lease period determines how much time a client machine can keep the IP address.',
              'In most vendors this lease period is 8 days.',
            ]
          },
          { type: 'heading', text: 'Renewal timeline' },
          {
            type: 'bullets', items: [
              'At 50% of the lease period, the client tries to renew the lease by sending a DHCP Request message to the server.',
              'If the server acknowledges the request, the lease is extended for another 8 days.',
              'If not acknowledged, the client tries again at 87.5% of the lease period.',
              'If still not acknowledged and the 100% lease is over, the IP goes back to the pool and the client must initiate the DORA process again.',
            ]
          },
          {
            type: 'table', headers: ['Lease stage', 'Action'], rows: [
              ['50%', 'Client sends DHCP Request to renew. If ACKed, lease extends another 8 days.'],
              ['87.5%', 'Client tries to renew again.'],
              ['100%', 'IP returns to the pool; client must re-run DORA.'],
            ]
          },
        ],
        quickReference: [
          { label: 'Default lease', value: '8 days (most vendors)' },
          { label: 'First renewal', value: '50% of lease' },
          { label: 'Second renewal', value: '87.5% of lease' },
          { label: 'Lease expiry', value: '100% — IP returns to pool, DORA restarts' },
        ],
        diagrams: [
          { src: '/diagrams/dhcp-lease-timeline1_wide.png', alt: 'DHCP lease timeline showing 50% and 87.5% renewal attempts', caption: 'DHCP lease timeline — 50% / 87.5% / 100%' },
        ],
      },
      {
        slug: 'dhcp-configuration-on-cisco-router-mls',
        title: 'DHCP Server Configuration on a Cisco Router / MLS',
        group: 'DHCP (Dynamic Host Configuration Protocol)',
        description: 'Configure a DHCP pool with network information, gateway, DNS, domain name, and lease period — then repeat for each network.',
        blocks: [
          { type: 'heading', text: 'Configuration steps' },
          {
            type: 'bullets', items: [
              'Step 1: Create a DHCP pool for the network.',
              'Step 2: Configure network information inside the DHCP pool.',
              'Step 3: Configure the default router/gateway IP of the network.',
              'Step 4: Configure the DNS server IP.',
              'Step 5: Configure the company domain name.',
              'Step 6: Configure the lease period.',
              'Step 7: Repeat the same for other networks.',
            ]
          },
          { type: 'heading', text: 'Example configuration' },
          {
            type: 'code', language: 'text', code: '(conf)# ip dhcp pool VLAN10\n(conf-dhcp)# network 192.168.10.0 255.255.255.0\n(conf-dhcp)# default-router 192.168.10.100\n(conf-dhcp)# dns-server <dns-ip>\n(conf-dhcp)# domain-name www.BSOFT.com\n(conf-dhcp)# lease 2 0        ! 2 days 0 hours\n(conf-dhcp)# exit'
          },
        ],
        quickReference: [
          { label: 'Create pool', value: 'ip dhcp pool <name>' },
          { label: 'Network', value: 'network <nw> <mask>' },
          { label: 'Gateway', value: 'default-router <ip>' },
          { label: 'DNS / domain', value: 'dns-server <ip> / domain-name <name>' },
          { label: 'Lease', value: 'lease <days> <hours>' },
        ],

      },
      {
        slug: 'dhcp-verification-and-troubleshooting',
        title: 'DHCP Verification & Troubleshooting Commands',
        group: 'DHCP (Dynamic Host Configuration Protocol)',
        description: 'Verify pools and bindings, filter bindings by IP or MAC, and clear bindings for refresh or reset (lab use only).',
        blocks: [
          { type: 'heading', text: 'Verification commands' },
          {
            type: 'code', language: 'text', code: '# sh ip dhcp pool\n# sh ip dhcp binding\n# sh ip dhcp binding | include <IP/MAC>'
          },
          { type: 'heading', text: 'Clearing bindings' },
          {
            type: 'bullets', items: [
              '# clear ip dhcp binding * — refresh all bindings.',
              '# clear ip dhcp binding — reset a single binding (only do this in labs).',
            ]
          },
          { type: 'paragraph', text: 'On the EVE platform: ip dhcp.' },
        ],
        quickReference: [
          { label: 'Pools', value: 'sh ip dhcp pool' },
          { label: 'Bindings', value: 'sh ip dhcp binding' },
          { label: 'Filter binding', value: 'sh ip dhcp binding | include <IP/MAC>' },
          { label: 'Refresh all', value: 'clear ip dhcp binding *' },
        ],

      },
      {
        slug: 'dhcp-ip-helper-address-relay',
        title: 'DHCP IP Helper Address (Relay Agent)',
        group: 'DHCP (Dynamic Host Configuration Protocol)',
        description: 'A DHCP client broadcasts a Discover to find a server. If the server is in a different network, the gateway interface uses an IP helper-address to convert that broadcast into a unicast directed at the server.',
        blocks: [
          { type: 'heading', text: 'The problem' },
          {
            type: 'bullets', items: [
              'DHCP clients broadcast their messages (DHCP Discover) inside the local network when searching for a DHCP server.',
              'If the DHCP server is located inside the same network, it will receive this broadcast message and respond back with an offer.',
              'In normal situations, the DHCP server is a Windows/Linux server located in another network (either in the same location or a different location).',
              'Because routers block broadcasts by default, the Discover will never reach that remote server.',
            ]
          },
          { type: 'heading', text: 'The solution: IP Helper Address' },
          {
            type: 'bullets', items: [
              'Also called DHCP Relay Agent (IP Helper Address is the Cisco term).',
              'Configure the helper address on the Gateway (GW) interface of the network (the SVI or subinterface).',
              'The helper address is the original DHCP server IP address.',
              'It redirects the traffic to the original server as a unicast communication.',
              'Inside the DHCP pool on the server, the GW IP address (default-router) is configured to redirect the traffic back to the correct network.',
            ]
          },
          { type: 'heading', text: 'Packet flow' },
          {
            type: 'code', language: 'text', code: 'Client -> GW (Broadcast)\n| DHCP Discover | 68 | 67 | 0.0.0.0 | 255.255.255.255 |\n\nGW -> DHCP Server (Unicast)\n| DHCP Server | 68 | 67 | 10.100 | 4.4.4.1 |'
          },
          { type: 'heading', text: 'Configuration' },
          { type: 'paragraph', text: 'If you use Router on a Stick (sub-interface):' },
          {
            type: 'code', language: 'text', code: '# interface f0/0.10\n# description GW-VLAN10\n# encap dot1q 10\n# ip address 192.168.10.100 255.255.255.0\n# ip helper-address 4.4.4.1\n# no sh\n# exit'
          },
          { type: 'paragraph', text: 'If you use an SVI on a multilayer switch:' },
          {
            type: 'code', language: 'text', code: '# interface vlan 10\n# description GW-VLAN10\n# ip address 192.168.10.100 255.255.255.0\n# ip helper-address 4.4.4.1\n# no sh\n# exit'
          },
          { type: 'heading', text: 'Verification' },
          {
            type: 'bullets', items: [
              'All DHCP verification commands apply (show ip dhcp pool, show ip dhcp binding).',
              '# show run interface f0/0.10',
              '# ping 4.4.4.1',
            ]
          },
        ],
        quickReference: [
          { label: 'Other name', value: 'DHCP Relay Agent' },
          { label: 'Where configured', value: 'GW interface (SVI or subinterface)' },
          { label: 'Command', value: 'ip helper-address <server-ip>' },
          { label: 'Effect', value: 'Converts client broadcast to server unicast' },
          { label: 'Verify', value: 'show run interface <intf>' },
        ],
        diagrams: [
          { src: '/diagrams/dhcp-relay-topology1_wide.png', alt: 'DHCP Relay Topology showing Broadcast from Client to R1, and Unicast from R1 to R4 (DHCP Server at 4.4.4.1), routing via OSPF 200', caption: 'DHCP Relay — broadcast to GW, unicast to remote server' },
        ],
      },
      {
        slug: 'vtp-vlan-trunking-protocol-architecture',
        title: 'VTP Architecture (Server-Client VLAN Database Syncing)',
        group: 'VTP (VLAN Trunking Protocol)',
        description: 'VTP is a Cisco-proprietary protocol that simplifies VLAN database management by using a server-client architecture to periodically share VLAN updates across switches.',
        blocks: [
          { type: 'heading', text: 'Why VTP is needed' },
          {
            type: 'bullets', items: [
              'Maintaining a consistent VLAN database can be a very difficult task in a larger switching environment.',
              'VTP enables us to simplify this task.',
            ]
          },
          { type: 'heading', text: 'How it works' },
          {
            type: 'bullets', items: [
              'It is a Server-Client architecture where one or more switches are configured as servers and the remaining switches are configured as clients.',
              'VLAN database changes are made on the server switches.',
              'The server shares the new updated VLAN database as a VTP advertisement periodically to the other client switches in the topology.',
              'When a client switch receives the new VLAN database, it accepts and stores it, making it their current VLAN database.',
              'The client will then share its new database with other clients.',
              'VTP is a Cisco-proprietary technology.',
            ]
          },
        ],
        quickReference: [
          { label: 'Owner', value: 'Cisco proprietary' },
          { label: 'Model', value: 'Server-Client' },
          { label: 'Function', value: 'Central VLAN DB management' },
          { label: 'Updates', value: 'Periodic VTP advertisements' },
        ],
      },
      {
        slug: 'vtp-operational-conditions',
        title: 'VTP Operational Conditions (Trunk & Native VLAN)',
        group: 'VTP (VLAN Trunking Protocol)',
        description: 'For VTP to function, switches must be connected by active trunk interfaces, and the native VLAN carrying VTP advertisements must be allowed and configured on those trunks.',
        blocks: [
          { type: 'heading', text: '(i) Trunk interfaces' },
          {
            type: 'bullets', items: [
              'Trunk interfaces must be up and running between the switches.',
              'VTP advertisements pass through the trunk port via the native VLAN (not through access ports).',
            ]
          },
          { type: 'heading', text: '(ii) Native VLAN' },
          {
            type: 'bullets', items: [
              'VTP advertisements pass through the native VLAN.',
              'If the native VLAN is not allowed or configured on the trunk, switches will not receive VTP advertisements.',
            ]
          },
        ],
        quickReference: [
          { label: 'Interface', value: 'Trunk must be up' },
          { label: 'Transport', value: 'VTP advertisements ride the native VLAN' },
          { label: 'Blocked if', value: 'Native VLAN is not allowed on the trunk' },
        ],
      },
      {
        slug: 'vtp-authentication-and-versions',
        title: 'VTP Authentication & Versions',
        group: 'VTP (VLAN Trunking Protocol)',
        description: 'VTP requires switches to share the same domain, password, and version. Domains and passwords are case-sensitive, and passwords are transmitted using MD5 hashing.',
        blocks: [
          { type: 'heading', text: '(iii) Same VTP Domain' },
          {
            type: 'bullets', items: [
              'Every switch must be part of the same VTP domain.',
              'The domain name must be the same on all switches.',
              'A switch can only be part of a single domain.',
              'Domain name is case-sensitive.',
            ]
          },
          { type: 'heading', text: 'Same VTP password' },
          {
            type: 'bullets', items: [
              'Passwords can use the MD5 (Message-Digest 5) hashing algorithm to authenticate VTP advertisements.',
              'The password must be the same on all switches and is case-sensitive.',
            ]
          },

          { type: 'heading', text: '(iv) Same VTP Version' },
          {
            type: 'bullets', items: [
              'The switches in the topology should run the same VTP version.',
              'There are 3 versions:',
            ]
          },
          {
            type: 'table', headers: ['Version', 'Notes'], rows: [
              ['VTP V1', 'Old version'],
              ['VTP V2', 'Default version'],
              ['VTP V3', 'New version'],
            ]
          },
          { type: 'paragraph', text: 'Versions are not compatible.' },
        ],
        quickReference: [
          { label: 'Domain', value: 'Must match, case-sensitive' },
          { label: 'Password', value: 'Must match, MD5 hashed' },
          { label: 'Versions', value: 'V1 (old), V2 (default), V3 (new)' },
          { label: 'Compatibility', value: 'Versions are not compatible' },
        ],
        diagrams: [
          {
            src: '/diagrams/vtp_hash_wide.png',
            alt: 'VTP password authentication: domain name CCNA and password 123 are combined using MD5 to produce a hash value, which is attached to the VTP advertisement exchanged between SW1 and SW2',
            caption: 'VTP Authentication: MD5 hash of domain and password attached to every advertisement',
          },
        ],
      },

      {
        slug: 'vtp-versions-comparison-v1-v2-v3',
        title: 'VTP Versions Comparison (V1 vs V2 vs V3)',
        group: 'VTP (VLAN Trunking Protocol)',
        description: 'VTP has three versions. Each newer version adds support for more VLANs, better authentication and extra safety features. Version 2 is the default on Cisco switches.',
        blocks: [
          { type: 'heading', text: 'VTP Version 1' },
          {
            type: 'bullets', items: [
              'Supports only the old VLAN range (1-1005).',
              'Supports only ISL trunking.',
              'No authentication.',
              'Not compatible with Version 2.',
            ]
          },
          { type: 'heading', text: 'VTP Version 2' },
          {
            type: 'bullets', items: [
              'Supports both the old and new VLAN range.',
              'Supports ISL and dot1q trunking.',
              'Provides authentication using the MD5 hashing algorithm.',
              'Performs VLAN consistency checks.',
              'Domain-independent transparent passthrough: even if the domain name is different, a transparent switch will still forward the VTP advertisement.',
              'This is the default version on Cisco switches.',
            ]
          },
          { type: 'heading', text: 'VTP Version 3' },
          {
            type: 'bullets', items: [
              'Supports the old and new VLAN range (1-4094).',
              'Improved authentication.',
              'Can forward private VLAN information from the server switch to client switches.',
              'Protects against accidental database overwrite by using a primary server and a secondary server.',
              'VTP advertisements can be enabled on a per-port basis.',
              'Can also share other information such as MST (Multiple Spanning Tree) information.',
            ]
          },
        ],
        quickReference: [
          { label: 'V1', value: 'VLAN 1-1005, ISL only, no auth' },
          { label: 'V2', value: 'ISL + dot1q, MD5 auth (default)' },
          { label: 'V3', value: 'VLAN 1-4094, primary/secondary server' },
          { label: 'Compatibility', value: 'V1 is not compatible with V2' },
        ],
      },

      {
        slug: 'vtp-modes-server-client-transparent',
        title: 'VTP Modes (Server, Client, Transparent)',
        group: 'VTP (VLAN Trunking Protocol)',
        description: 'Every switch in a VTP domain runs in one of three modes: Server, Client or Transparent. The mode decides whether the switch can edit the VLAN database and how it handles VTP advertisements.',
        blocks: [
          { type: 'heading', text: 'Server Mode' },
          {
            type: 'bullets', items: [
              'VLANs can be created, modified and deleted in this mode.',
              'There should be at least one VTP server inside the VTP domain.',
              'This is the default mode of the switches.',
              'The server advertises its VLAN database (vlan.dat) through VTP advertisements to all client switches over the trunk ports using the native VLAN.',
            ]
          },
          { type: 'heading', text: 'Client Mode' },
          {
            type: 'bullets', items: [
              'VLANs cannot be created, modified or deleted in this mode.',
              'The client depends on the VLAN database coming from the server.',
              'Once the client receives the database, it accepts it and updates its own VLAN database.',
              'After updating, it shares the new database with the other clients.',
            ]
          },
          { type: 'heading', text: 'Transparent Mode' },
          {
            type: 'bullets', items: [
              'The switch does not store any VLAN database coming from the server.',
              'It maintains its own VLAN database and does not advertise it to any other switch.',
              'It still forwards VTP frames coming from the server to the other clients, hence the name "transparent".',
            ]
          },
        ],
        quickReference: [
          { label: 'Server', value: 'Create/modify/delete VLANs, advertises DB (default)' },
          { label: 'Client', value: 'Read-only, accepts DB from server' },
          { label: 'Transparent', value: 'Own DB, forwards VTP frames only' },
          { label: 'Advertisement path', value: 'Trunk ports using native VLAN' },
        ],
      },

      {
        slug: 'vtp-transparent-mode-benefits',
        title: 'Benefits of VTP Transparent Mode (Isolation, Security)',
        group: 'VTP (VLAN Trunking Protocol)',
        description: 'A transparent switch keeps its own VLAN database and ignores the server database, which makes it useful for isolating a switch, improving security and configuring private VLANs.',
        blocks: [
          { type: 'heading', text: 'Key benefits' },
          {
            type: 'bullets', items: [
              'It maintains its own VLAN database.',
              'A switch can be isolated from the rest of the switches in the topology by configuring it as transparent.',
              'Provides security, since it cannot be overwritten by a VTP advertisement.',
              'Supports private VLANs.',
            ]
          },
          { type: 'heading', text: 'Private VLANs and VTP versions' },
          {
            type: 'bullets', items: [
              'In VTP version 1 and 2, private VLANs are enabled only if the switch is in transparent mode.',
              'In VTP version 3, private VLANs can be created on the server switches and shared to the clients through VTP advertisements.',
            ]
          },
        ],
        quickReference: [
          { label: 'Database', value: 'Own, independent VLAN DB' },
          { label: 'Use case', value: 'Isolation and security' },
          { label: 'PVLAN in V1/V2', value: 'Only in transparent mode' },
          { label: 'PVLAN in V3', value: 'Can be created on server and shared' },
        ],
      },

      {
        slug: 'private-vlan-community-isolated-promiscuous',
        title: 'Private VLAN Concepts (Community, Isolated, Promiscuous Ports)',
        group: 'VTP (VLAN Trunking Protocol)',
        description: 'A private VLAN is a way of controlling a VLAN with another VLAN. It is used when different groups or categories of devices exist in the same network and need controlled reachability.',
        blocks: [
          { type: 'heading', text: 'Why Private VLANs are used' },
          {
            type: 'bullets', items: [
              'Private VLAN means controlling a VLAN with a VLAN.',
              'If there are different groups or categories of devices in the same network, the private VLAN concept can be used.',
            ]
          },
          { type: 'heading', text: 'Port types' },
          {
            type: 'bullets', items: [
              'Community: devices within the same community can reach each other.',
              'Isolated: the port is isolated and has no reachability to other devices, except through the gateway.',
              'Promiscuous: can be accessed by anyone.',
            ]
          },
        ],
        quickReference: [
          { label: 'Community', value: 'Reachable within the community' },
          { label: 'Isolated', value: 'No reachability, only via gateway' },
          { label: 'Promiscuous', value: 'Can be accessed by anyone' },
          { label: 'Concept', value: 'Controlling a VLAN with a VLAN' },
        ],
      },

      {
        slug: 'vtp-revision-number',
        title: 'VTP Revision Number (Definition, Synchronization, Resetting)',
        group: 'VTP (VLAN Trunking Protocol)',
        description: 'The VTP revision number is a 32-bit number that represents the newest VLAN database. A higher revision number means a newer database, and it can be reset to zero by switching to transparent mode.',
        blocks: [
          { type: 'heading', text: 'What it is' },
          {
            type: 'bullets', items: [
              'It is a 32-bit number that represents the newest VLAN database.',
              'Whenever the VLAN database is changed (create, modify or delete), the switch increments the revision number.',
              'A higher revision number means the latest VLAN database.',
            ]
          },
          { type: 'heading', text: 'Synchronization' },
          {
            type: 'bullets', items: [
              'Once all the switches are synchronized, the revision number is the same on every switch.',
            ]
          },
          { type: 'heading', text: 'Resetting the revision number' },
          {
            type: 'bullets', items: [
              'To reset the revision number, change the mode to transparent.',
              'The revision number resets to zero when the mode is changed to transparent.',
            ]
          },
        ],
        quickReference: [
          { label: 'Size', value: '32-bit number' },
          { label: 'Incremented on', value: 'Create / modify / delete VLAN' },
          { label: 'Higher value', value: 'Newer VLAN database' },
          { label: 'Reset method', value: 'Change mode to transparent' },
        ],
      },

      {
        slug: 'vtp-revision-number-attack-issue',
        title: 'VTP Revision Number Attack/Issue (New Client Overwriting Production DB)',
        group: 'VTP (VLAN Trunking Protocol)',
        description: 'Connecting a new switch with a higher revision number and an empty VLAN database can cause every switch to delete its VLANs, bringing the production network down.',
        blocks: [
          { type: 'heading', text: 'What happens' },
          {
            type: 'bullets', items: [
              'When a new client switch was introduced into the topology, the entire production network went down.',
              'The new client switch had a higher revision number and no VLANs in its database.',
              'The client also shares its VLAN database with the other switches.',
              'Because of the higher revision number, every switch in the topology accepted this client database with no VLANs.',
              'Every switch deleted its own VLANs, and the production network went down.',
            ]
          },
          { type: 'heading', text: 'Solution' },
          {
            type: 'bullets', items: [
              'Always make sure the revision number is zero before connecting a new switch into the topology.',
              'To do that, change the mode to transparent, which resets the revision number.',
              'Then connect the switch to the topology.',
              'Later, change the mode back to client.',
            ]
          },
        ],
        quickReference: [
          { label: 'Cause', value: 'Higher revision number + empty VLAN DB' },
          { label: 'Impact', value: 'All switches delete VLANs, network down' },
          { label: 'Prevention', value: 'Reset revision number to zero first' },
          { label: 'Fix method', value: 'Transparent mode, connect, then client' },
        ],
      },

      {
        slug: 'vtp-configurations-domain-password-version-mode',
        title: 'VTP Configurations (Domain, Password, Version, Mode)',
        group: 'VTP (VLAN Trunking Protocol)',
        description: 'VTP is configured in global configuration mode by setting the domain name, password, version and mode on each switch.',
        blocks: [
          { type: 'heading', text: 'Configuration commands' },
          {
            type: 'code',
            language: 'text',
            code: `(config)# vtp domain <domain-name>
(config)# vtp password <password>
(config)# vtp version <1 | 2 | 3>
(config)# vtp mode <server | client | transparent>`
          },
          { type: 'heading', text: 'Important note' },
          {
            type: 'bullets', items: [
              'The revision number resets to zero if the mode is changed to transparent.',
            ]
          },
        ],
        quickReference: [
          { label: 'Domain', value: 'vtp domain <name>' },
          { label: 'Password', value: 'vtp password <password>' },
          { label: 'Version', value: 'vtp version <1|2|3>' },
          { label: 'Mode', value: 'vtp mode <server|client|transparent>' },
        ],
      },

      {
        slug: 'vtp-status-verification',
        title: 'VTP Status Verification',
        group: 'VTP (VLAN Trunking Protocol)',
        description: 'Use the show commands to verify the VTP configuration, including the domain, mode, version, revision number and password.',
        blocks: [
          { type: 'heading', text: 'Verification commands' },
          {
            type: 'code',
            language: 'text',
            code: `# show vtp status
# show vtp password`
          },
          { type: 'heading', text: 'What to check' },
          {
            type: 'bullets', items: [
              'show vtp status displays the VTP version, domain name, mode and configuration revision number.',
              'show vtp password displays the configured VTP password.',
            ]
          },
        ],
        quickReference: [
          { label: 'Status', value: 'show vtp status' },
          { label: 'Password', value: 'show vtp password' },
          { label: 'Run from', value: 'Privileged EXEC mode (#)' },
        ],
      },
      {
        slug: 'acl-introduction-purpose-and-rules',
        title: 'ACL Introduction (Purpose, Rules, Sequence Numbers)',
        group: 'ACL',
        description: 'An Access Control List (ACL) is an ordered set of permit/deny rules used to filter traffic or to identify traffic for other features.',
        blocks: [
          { type: 'heading', text: 'Purposes of an ACL' },
          {
            type: 'bullets', items: [
              'Traffic filtering - control which traffic is allowed or blocked on an interface.',
              'Traffic identification - select traffic for manipulation, condition based routing and Quality of Service (QoS) configuration.',
            ]
          },
          { type: 'heading', text: 'How an ACL works' },
          {
            type: 'bullets', items: [
              'An ACL is a set of rules organised in a rule table, in order.',
              'Every rule (statement) has one of two conditions: permit or deny.',
              'Every rule has a sequence number, assigned in increments of 10 (10, 20, 30...).',
              'Traffic is checked from the lowest sequence number to the highest.',
            ]
          },
          { type: 'heading', text: 'Permit and deny meaning' },
          {
            type: 'bullets', items: [
              'Traffic filtering on an interface: permit allows the traffic, deny blocks it.',
              'Traffic identification: permit includes the traffic, deny excludes it.',
            ]
          },
        ],
        quickReference: [
          { label: 'Purposes', value: 'Filtering and Identification' },
          { label: 'Conditions', value: 'permit / deny' },
          { label: 'Sequence step', value: '10, 20, 30...' },
          { label: 'Check order', value: 'Lowest to highest sequence number' },
        ],
      },

      {
        slug: 'acl-rule-processing-and-implicit-deny',
        title: 'ACL Rule Processing and Implicit Deny',
        group: 'ACL',
        description: 'Traffic is matched against ACL rules from top to bottom, and every ACL ends with a hidden implicit deny that blocks everything not matched.',
        blocks: [
          { type: 'heading', text: 'Processing order' },
          {
            type: 'bullets', items: [
              'Traffic moves from the lowest sequence number to the highest.',
              'The first matching rule is applied and the remaining rules are not checked.',
              'At the bottom of every ACL (standard and extended) there is an implicit deny that blocks all traffic not matched above.',
            ]
          },
          { type: 'heading', text: 'Example rule table' },
          {
            type: 'code',
            language: 'text',
            code: `Seq no   Rule
10       Rule 1
20       Rule 2
30       Rule 3
(hidden) Implicit Deny`
          },
          { type: 'heading', text: 'Important notes' },
          {
            type: 'bullets', items: [
              'The implicit deny does not need to be written in the rulebook.',
              'To allow the remaining traffic, add an explicit permit any at the end.',
            ]
          },
        ],
        quickReference: [
          { label: 'Match type', value: 'First match wins' },
          { label: 'Last rule', value: 'Implicit deny (hidden)' },
          { label: 'Allow the rest', value: 'permit any' },
        ],
      },

      {
        slug: 'acl-types-ip-based-and-mac-based',
        title: 'ACL Types (IP Based and MAC Based)',
        group: 'ACL',
        description: 'ACLs are divided by scope into IP based ACLs, which check Layer 3 and Layer 4 headers, and MAC based ACLs, which check the Layer 2 header.',
        blocks: [
          { type: 'heading', text: 'IP based ACL' },
          {
            type: 'bullets', items: [
              'Used on routers, firewalls and Layer 3 switches.',
              'Checks the IP header and the TCP/UDP header.',
              'Filters or identifies traffic using: source IP address, destination IP address, source port number, destination port number and protocol.',
            ]
          },
          { type: 'heading', text: 'MAC based ACL' },
          {
            type: 'bullets', items: [
              'Used on Layer 2 switches.',
              'Checks the Layer 2 (MAC) header.',
              'Filters or identifies traffic using: source MAC address and destination MAC address.',
            ]
          },
        ],
        diagrams: [
          {
            src: '/diagrams/acl_types_ip_mac_wide.png',
            alt: 'ACL types: IP based ACL checks the IP header and TCP/UDP header on routers, firewalls and L3 switches; MAC based ACL checks the L2 header on L2 switches',
            caption: 'IP based ACL vs MAC based ACL',
          },
        ],
        quickReference: [
          { label: 'IP based', value: 'Routers / Firewalls / L3 switches' },
          { label: 'MAC based', value: 'L2 switches' },
          { label: 'IP ACL checks', value: 'Src/Dst IP, Src/Dst port, protocol' },
          { label: 'MAC ACL checks', value: 'Src/Dst MAC' },
        ],

      },

      {
        slug: 'acl-numbered-vs-named-and-number-ranges',
        title: 'Numbered vs Named ACL and Number Ranges',
        group: 'ACL',
        description: 'IP ACLs are either numbered (identified by a number range) or named (identified by any name or number), each available as standard or extended.',
        blocks: [
          { type: 'heading', text: 'Numbered ACL' },
          {
            type: 'bullets', items: [
              'Uses a range of numbers to represent the ACL type.',
              'Standard ACL: 1-99 (old range) and 1300-1999 (new range).',
              'Extended ACL: 100-199 (old range) and 2000-2699 (new range).',
              'Example: 50 is a standard ACL and 150 is an extended ACL.',
            ]
          },
          { type: 'heading', text: 'Named ACL' },
          {
            type: 'bullets', items: [
              'Uses any name or number to represent the ACL, with no limit on how many can be created.',
              'Available as standard and extended.',
              'Examples: ACL-RP, TELNET, BL_UDP, HTTP, NL_TCP-SSH.',
            ]
          },
          { type: 'heading', text: 'ACL number ranges by type' },
          {
            type: 'code',
            language: 'text',
            code: `1-99       => IP standard ACL
100-199    => IP extended ACL
200-299    => Protocol type-code ACL
300-399    => DECnet ACL
400-499    => XNS standard ACL
500-599    => XNS extended ACL
600-699    => AppleTalk ACL
700-799    => MAC ACL
800-899    => IPX standard ACL
900-999    => IPX extended ACL
1000-1099  => IPX SAP ACL
1100-1199  => MAC extended ACL
1200-1299  => IPX summary ACL
1300-1999  => IP standard ACL (new range)
2000-2699  => IP extended ACL (new range)`
          },
        ],
        quickReference: [
          { label: 'Standard', value: '1-99, 1300-1999' },
          { label: 'Extended', value: '100-199, 2000-2699' },
          { label: 'MAC ACL', value: '700-799, 1100-1199' },
          { label: 'Named ACL', value: 'Any name or number' },
        ],
      },

      {
        slug: 'acl-applying-on-interfaces',
        title: 'Applying ACL on Interfaces (Inbound / Outbound)',
        group: 'ACL',
        description: 'Traffic filtering with an ACL needs three steps: configure the ACL, identify the interface, and apply the ACL in the correct direction.',
        blocks: [
          { type: 'heading', text: 'Steps for traffic filtering' },
          {
            type: 'bullets', items: [
              'Step 1: Configure the ACL.',
              'Step 2: Identify the interface to apply the ACL on.',
              'Step 3: Apply the ACL on the interface in the correct direction (inbound or outbound) according to the traffic flow.',
            ]
          },
          { type: 'heading', text: 'Direction' },
          {
            type: 'bullets', items: [
              'Inbound - traffic entering the router through the interface.',
              'Outbound - traffic leaving the router through the interface.',
            ]
          },
          { type: 'heading', text: 'Apply command' },
          {
            type: 'code',
            language: 'text',
            code: `(config)# interface f0/0
(config-if)# ip access-group <acl-number | acl-name> <in | out>`
          },
        ],
        diagrams: [
          {
            src: '/diagrams/acl_interface_direction_wide.png',
            alt: 'A router with an ACL applied on interface f0/0: inbound traffic enters the router through the ACL and outbound traffic leaves through it; permit allows traffic and deny blocks it',
            caption: 'ACL on a router interface: inbound and outbound direction',
          },
        ],
        quickReference: [
          { label: 'Apply', value: 'ip access-group <no|name> <in|out>' },
          { label: 'Inbound', value: 'Traffic entering the interface' },
          { label: 'Outbound', value: 'Traffic leaving the interface' },
        ],
      },

      {
        slug: 'numbered-standard-acl',
        title: 'Numbered Standard ACL',
        group: 'ACL',
        description: 'A standard ACL is source based: it checks only the source IP address of the traffic to permit or deny it.',
        blocks: [
          { type: 'heading', text: 'Key points' },
          {
            type: 'bullets', items: [
              'Standard ACL is a source based ACL - only the source IP address is checked.',
              'Each rule gets a sequence number automatically, in increments of 10.',
              'Traffic is checked from the lowest to the highest sequence number.',
              'An implicit deny sits at the bottom of the ACL.',
            ]
          },
          { type: 'heading', text: 'Configuration syntax' },
          {
            type: 'code',
            language: 'text',
            code: `(config)# access-list <1-99> <permit | deny> host <ip-address>
(config)# access-list <1-99> <permit | deny> <network> <wildcard-mask>
(config)# access-list <1-99> <permit | deny> any`
          },
          { type: 'heading', text: 'Examples' },
          {
            type: 'code',
            language: 'text',
            code: `(config)# access-list 1 deny host 192.168.10.1
(config)# access-list 1 permit 192.168.10.0 0.0.0.255
(config)# access-list 1 permit any`
          },
        ],
        quickReference: [
          { label: 'Range', value: '1-99, 1300-1999' },
          { label: 'Checks', value: 'Source IP only' },
          { label: 'Single host', value: 'host <ip>' },
          { label: 'All traffic', value: 'any' },
          { label: 'Network', value: '<network> <wildcard-mask>' },
        ],
      },

      {
        slug: 'numbered-standard-acl-examples',
        title: 'Numbered Standard ACL Examples',
        group: 'ACL',
        description: 'Worked examples showing why rule order matters: specific deny rules must be placed before the broader permit rules.',
        blocks: [
          { type: 'heading', text: 'Requirement 1' },
          {
            type: 'bullets', items: [
              'Block 192.168.10.1 and 192.168.10.10, allow the rest of 192.168.10.0/24.',
              'Allow only 192.168.20.1, 192.168.20.2 and 192.168.20.200 from 192.168.20.0/24.',
              'Everything else (for example 192.168.20.30 or 100.x.x.x) is blocked by the implicit deny.',
            ]
          },
          {
            type: 'code',
            language: 'text',
            code: `(config)# access-list 1 deny host 192.168.10.1
(config)# access-list 1 deny host 192.168.10.10
(config)# access-list 1 permit 192.168.10.0 0.0.0.255
(config)# access-list 1 permit host 192.168.20.1
(config)# access-list 1 permit host 192.168.20.2
(config)# access-list 1 permit host 192.168.20.200`
          },
          { type: 'heading', text: 'Resulting rule table' },
          {
            type: 'code',
            language: 'text',
            code: `Seq no   Rule
10       deny host 192.168.10.1
20       deny host 192.168.10.10
30       permit 192.168.10.0 0.0.0.255
40       permit host 192.168.20.1
50       permit host 192.168.20.2
60       permit host 192.168.20.200
70       deny any (implicit - not written)`
          },
          { type: 'heading', text: 'Requirement 2' },
          {
            type: 'bullets', items: [
              'Block 192.168.100.1 and 192.168.100.2 and allow all other traffic.',
              'The permit any rule must come last, after the specific deny rules.',
            ]
          },
          {
            type: 'code',
            language: 'text',
            code: `(config)# access-list 9 deny host 192.168.100.1
(config)# access-list 9 deny host 192.168.100.2
(config)# access-list 9 permit any`
          },
        ],
        quickReference: [
          { label: 'Rule order', value: 'Specific deny first, broad permit later' },
          { label: 'Allow the rest', value: 'permit any (last rule)' },
          { label: 'Unlisted traffic', value: 'Blocked by implicit deny' },
        ],
      },

      {
        slug: 'acl-modification-numbered-vs-named',
        title: 'Modifying ACLs (Numbered vs Named)',
        group: 'ACL',
        description: 'Numbered ACLs are hard to modify because new rules land at the bottom, while named ACLs let you choose the sequence number of each rule.',
        blocks: [
          { type: 'heading', text: 'Numbered ACL limitation' },
          {
            type: 'bullets', items: [
              'Modification is extremely difficult.',
              'A new or modified rule is added at the bottom of the ACL, so it may not work as expected because earlier rules are matched first.',
            ]
          },
          { type: 'heading', text: 'Named ACL advantage' },
          {
            type: 'bullets', items: [
              'You can specify the sequence number of the rule when configuring it, so a rule can be inserted at any position.',
              'If no sequence number is given, one is assigned automatically.',
            ]
          },
        ],
        quickReference: [
          { label: 'Numbered ACL', value: 'New rule goes to the bottom' },
          { label: 'Named ACL', value: 'Rule position set by sequence number' },
          { label: 'No sequence given', value: 'Assigned automatically' },
        ],
      },

      {
        slug: 'numbered-extended-acl',
        title: 'Numbered Extended ACL',
        group: 'ACL',
        description: 'An extended ACL filters on protocol, source and destination IP address, and source and destination port, giving much finer control than a standard ACL.',
        blocks: [
          { type: 'heading', text: 'Standard vs Extended (interview question)' },
          {
            type: 'bullets', items: [
              'Standard ACL: checks only the source IP address; range 1-99 and 1300-1999.',
              'Extended ACL: checks protocol, source IP, destination IP, source port and destination port; range 100-199 and 2000-2699.',
            ]
          },
          { type: 'heading', text: 'IP protocol hierarchy and ports' },

          { type: 'heading', text: 'Configuration syntax' },
          {
            type: 'code',
            language: 'text',
            code: `(config)# access-list <100-199> <permit | deny> <protocol> <source> <destination> [eq <port>]

# Network to network
(config)# access-list 150 permit tcp 192.168.1.0 0.0.0.255 192.168.2.0 0.0.0.255 eq 443

# Host to host
(config)# access-list 150 permit tcp host 192.168.1.1 host 192.168.2.1 eq 443

# Any source to any destination
(config)# access-list 150 permit tcp any any eq 443`
          },
          { type: 'heading', text: 'Port keyword options' },
          {
            type: 'code',
            language: 'text',
            code: `eq 80
eq 22
eq 443
eq www
eq ftp`
          },
        ],
        diagrams: [
          {
            src: '/diagrams/acl_ip_protocol_hierarchy_wide.png',
            alt: 'IP protocol hierarchy: IP splits into TCP (SSH 22, HTTP 80, HTTPS 443, FTP 20/21, TELNET 23), UDP (DHCP 67/68, DNS 53, TFTP 69) and ICMP (echo request, echo reply)',
            caption: 'IP protocol hierarchy with common port numbers used in extended ACLs',
          },
        ],
        quickReference: [
          { label: 'Range', value: '100-199, 2000-2699' },
          { label: 'Checks', value: 'Protocol, Src/Dst IP, Src/Dst port' },
          { label: 'Port match', value: 'eq <port | keyword>' },
          { label: 'Single host', value: 'host <ip>' },
          { label: 'All traffic', value: 'any' },
        ],
      },

      {
        slug: 'extended-acl-task-example',
        title: 'Extended ACL Task Example (Web, Telnet, SSH, FTP, TFTP)',
        group: 'ACL',
        description: 'A worked task that creates one extended ACL to permit and deny web, Telnet, SSH, FTP and TFTP access from host 192.168.10.10 to several servers.',
        blocks: [
          { type: 'heading', text: 'Task' },
          {
            type: 'bullets', items: [
              'Allow web access from 192.168.10.10 to 192.168.20.20.',
              'Allow Telnet access from 192.168.10.10 to 192.168.30.30.',
              'Deny SSH access from 192.168.10.10 to 192.168.30.30.',
              'Deny FTP access from 192.168.10.10 to 192.168.50.100.',
              'Allow TFTP access from 192.168.10.10 to 192.168.50.100.',
              'Allow the rest of all traffic from 192.168.10.10 to 192.168.30.0/24.',
            ]
          },
          { type: 'heading', text: 'Solution' },
          {
            type: 'code',
            language: 'text',
            code: `(config)# access-list 150 permit tcp host 192.168.10.10 host 192.168.20.20 eq www
(config)# access-list 150 permit tcp host 192.168.10.10 host 192.168.30.30 eq 23
(config)# access-list 150 deny tcp host 192.168.10.10 host 192.168.30.30 eq 22
(config)# access-list 150 deny tcp host 192.168.10.10 host 192.168.50.100 eq 21
(config)# access-list 150 permit udp host 192.168.10.10 host 192.168.50.100 eq 69
(config)# access-list 150 permit ip host 192.168.10.10 192.168.30.0 0.0.0.255`
          },
          { type: 'heading', text: 'Important notes' },
          {
            type: 'bullets', items: [
              'FTP uses TCP port 21 for control (and 20 for data); TFTP uses UDP port 69.',
              'The SSH deny rule must come before the permit ip rule for 192.168.30.0/24, otherwise SSH to 192.168.30.30 would be allowed.',
              'Optimization: rules already covered by the implicit deny or by a later broader permit can be removed to shorten the ACL.',
            ]
          },
        ],
        quickReference: [
          { label: 'Web', value: 'tcp eq www (80)' },
          { label: 'Telnet', value: 'tcp eq 23' },
          { label: 'SSH', value: 'tcp eq 22' },
          { label: 'FTP', value: 'tcp eq 21 (20 data)' },
          { label: 'TFTP', value: 'udp eq 69' },
          { label: 'Rest of traffic', value: 'permit ip ... (last)' },
        ],
      },

      {
        slug: 'named-acl-configuration',
        title: 'Named ACL Configuration (Standard and Extended)',
        group: 'ACL',
        description: 'Named ACLs are configured in ACL configuration mode and allow each rule to be given an optional sequence number.',
        blocks: [
          { type: 'heading', text: 'Named standard ACL' },
          {
            type: 'code',
            language: 'text',
            code: `(config)# ip access-list standard <name | number>
(config-std-nacl)# <permit | deny> <network> <wildcard-mask>
(config-std-nacl)# <permit | deny> host <ip-address>
(config-std-nacl)# <permit | deny> any

# With a sequence number
(config-std-nacl)# <seq-no> <permit | deny> <network> | host <ip> | any
(config-std-nacl)# exit`
          },
          { type: 'heading', text: 'Named extended ACL' },
          {
            type: 'code',
            language: 'text',
            code: `(config)# ip access-list extended <name | number>
(config-ext-nacl)# <permit | deny> <protocol> <source> <destination> [eq <port>]

# With a sequence number
(config-ext-nacl)# <seq-no> <permit | deny> <protocol> <source> <destination> [eq <port>]
(config-ext-nacl)# exit`
          },
          { type: 'heading', text: 'Important note' },
          {
            type: 'bullets', items: [
              'If the sequence number is not mentioned, it is assigned automatically.',
              'Using a sequence number lets you insert a rule at any position in the ACL.',
            ]
          },
        ],
        quickReference: [
          { label: 'Standard', value: 'ip access-list standard <name|no>' },
          { label: 'Extended', value: 'ip access-list extended <name|no>' },
          { label: 'Insert a rule', value: '<seq-no> <permit|deny> ...' },
          { label: 'Leave mode', value: 'exit' },
        ],
      },

      {
        slug: 'acl-verification-commands',
        title: 'ACL Verification Commands',
        group: 'ACL',
        description: 'Use the show commands to view the configured ACLs, their rules and sequence numbers.',
        blocks: [
          { type: 'heading', text: 'Verification commands' },
          {
            type: 'code',
            language: 'text',
            code: `# show ip access-list
# show ip access-list <name | number>
# show run | include <ACL name | number>
# show run | section access-list`
          },
          { type: 'heading', text: 'What to check' },
          {
            type: 'bullets', items: [
              'show ip access-list displays all IP ACLs with their rules and sequence numbers.',
              'show ip access-list <name|number> displays one specific ACL.',
              'show run | include and show run | section filter the running configuration for ACL entries.',
            ]
          },
        ],
        quickReference: [
          { label: 'All ACLs', value: 'show ip access-list' },
          { label: 'One ACL', value: 'show ip access-list <name|no>' },
          { label: 'Config filter', value: 'show run | section access-list' },
          { label: 'Run from', value: 'Privileged EXEC mode (#)' },
        ],
      },

      {
        slug: 'acl-interface-implementation',
        title: 'ACL Interface Implementation and Verification',
        group: 'ACL',
        description: 'Apply standard or extended ACLs to router interfaces or subinterfaces using ip access-group to control traffic entering or leaving an interface.',
        blocks: [
          { type: 'heading', text: 'Applying an ACL to an interface' },
          {
            type: 'code',
            language: 'text',
            code: `(config)# interface <interface-name | vlan-number | subinterface>
(config-if)# ip access-group <ACL-name | ACL-number> <in | out>
(config-if)# no shutdown
(config-if)# exit`
          },
          { type: 'heading', text: 'Direction of ACL filtering' },
          {
            type: 'bullets',
            items: [
              'in — Filters packets as they enter the interface.',
              'out — Filters packets as they leave the interface.',
              'An ACL must be applied to an interface before it filters traffic.',
              'An ACL can be applied inbound or outbound, but only one ACL per protocol, per direction, per interface.',
              'ACLs end with an implicit deny any. Add an explicit permit statement if other traffic must be allowed.'
            ]
          },
          { type: 'heading', text: 'Verification commands' },
          {
            type: 'code',
            language: 'text',
            code: `# show running-config interface <interface-name>
# show ip interface brief
# show interfaces <interface-name>
# show ip access-lists`
          },
          { type: 'heading', text: 'Practical task — Branch ACL requirements' },
          {
            type: 'bullets',
            items: [
              'VLAN 10 must not access any other VLAN, except host 10.1 (gateway IP ending in .100).',
              'VLAN 10 and VLAN 20 must not access VLAN 40.',
              'VLAN 30 is allowed to access VLAN 40 on both branches.',
              'VLAN 10 hosts, except host 10.1, must not access VLAN 20 or VLAN 30 on either branch.'
            ]
          },
          { type: 'heading', text: 'Important design considerations' },
          {
            type: 'bullets',
            items: [
              'Use extended ACLs when filtering based on source and destination networks.',
              'Use host <ip-address> to identify a specific device.',
              'Place extended ACLs close to the traffic source where practical.',
              'Account for return traffic when designing ACL rules.',
              'Apply equivalent policy on both branches if the requirements specify both branches.'
            ]
          }
        ],
        diagrams: [],
        quickReference: [
          { label: 'Enter interface', value: 'interface <name>' },
          { label: 'Apply inbound', value: 'ip access-group <ACL> in' },
          { label: 'Apply outbound', value: 'ip access-group <ACL> out' },
          { label: 'Show ACLs', value: 'show ip access-lists' },
          { label: 'Show interface ACL', value: 'show running-config interface <name>' },
          { label: 'Interface status', value: 'show ip interface brief' }
        ]
      },
      {
        slug: 'nat-fundamentals-private-public-ip',
        title: 'NAT Fundamentals (Public vs Private IP Addresses)',
        group: 'NAT',
        description: 'Understand Network Address Translation, private IPv4 address ranges, public addressing, and why NAT is required for internet connectivity.',
        blocks: [
          { type: 'heading', text: 'What is NAT?' },
          {
            type: 'bullets',
            items: [
              'NAT stands for Network Address Translation.',
              'NAT translates IP addresses as packets move between networks.',
              'It commonly allows devices using private IP addresses to communicate with the public internet.',
              'A NAT-enabled router translates the private source address into a public address for outbound communication.',
              'The router maintains translation information so returning traffic can reach the correct internal device.'
            ]
          },
          { type: 'heading', text: 'Private IPv4 address ranges' },
          {
            type: 'table',
            headers: ['Classful range', 'Private range', 'Number of /8 blocks'],
            rows: [
              ['Class A', '10.0.0.0/8', '1'],
              ['Class B', '172.16.0.0/12', '16'],
              ['Class C', '192.168.0.0/16', '256']
            ]
          },
          { type: 'heading', text: 'Public vs Private IP addresses' },
          {
            type: 'table',
            headers: ['Public IP', 'Private IP'],
            rows: [
              ['Globally routable on the public internet', 'Not globally routable on the public internet'],
              ['Allocated through address registries and ISPs', 'Can be freely reused in different private networks'],
              ['Used for public internet communication', 'Used inside LANs and private networks'],
              ['Must be globally unique within its routing scope', 'Can exist in multiple unrelated networks']
            ]
          },
          { type: 'heading', text: 'Why do we need NAT?' },
          {
            type: 'bullets',
            items: [
              'Private IP addresses cannot be routed across the public internet.',
              'ISPs commonly filter packets carrying private source addresses.',
              'NAT translates private addresses into public addresses.',
              'This allows internal devices to communicate with external internet hosts.'
            ]
          },

          { type: 'heading', text: 'Important note' },
          {
            type: 'bullets',
            items: [
              'NAT is not the same thing as routing.',
              'NAT translates addresses, whereas routing determines where packets should be forwarded.',
              'NAT does not automatically provide firewall protection.'
            ]
          }
        ],
        diagrams: [
          {
            src: '/diagrams/nat_packet_flow_wide.png',
            alt: 'Private LAN connected through a CE router to the internet and a public server, illustrating source NAT.',
            caption: 'NAT allows private-addressed clients to communicate with public internet servers.'
          }
        ],
        quickReference: [
          { label: 'NAT', value: 'Network Address Translation' },
          { label: 'Private Class A', value: '10.0.0.0/8' },
          { label: 'Private Class B', value: '172.16.0.0/12' },
          { label: 'Private Class C', value: '192.168.0.0/16' },
          { label: 'Main purpose', value: 'Translate private and public addresses' }
        ]
      },
      {
        slug: 'nat-types-static-dynamic-pat',
        title: 'Types of NAT (Static, Dynamic and PAT)',
        group: 'NAT',
        description: 'Understand Source NAT, Destination NAT, Static NAT, Dynamic NAT, and Port Address Translation with practical examples.',
        blocks: [
          { type: 'heading', text: 'Source NAT vs Destination NAT' },
          {
            type: 'table',
            headers: ['Type', 'What changes?', 'Typical direction'],
            rows: [
              ['Source NAT', 'Source IP address', 'LAN to WAN'],
              ['Destination NAT', 'Destination IP address', 'WAN to LAN']
            ]
          },
          { type: 'heading', text: '1. Static NAT' },
          {
            type: 'bullets',
            items: [
              'Creates a fixed one-to-one IP address mapping.',
              'One private IP is mapped to one public IP.',
              'The mapping remains configured even when no traffic is flowing.',
              'Can be used to make an internal server reachable through a public address when routing and filtering permit it.'
            ]
          },
          {
            type: 'code',
            language: 'text',
            code: `Private IP        Public IP
192.168.1.1   <->  150.10.10.100

One-to-one mapping`
          },
          { type: 'heading', text: '2. Dynamic NAT' },
          {
            type: 'bullets',
            items: [
              'Uses a pool of public IP addresses.',
              'Inside devices are dynamically mapped to available public addresses.',
              'Translations are created when traffic requires them.',
              'The number of simultaneous mappings is limited by the available pool addresses.'
            ]
          },
          {
            type: 'code',
            language: 'text',
            code: `Private IP       Public IP
192.168.1.1  ->  150.10.10.1
192.168.1.2  ->  150.10.10.2
192.168.1.3  ->  150.10.10.3

Public IPs are allocated from a configured pool.`
          },
          { type: 'heading', text: '3. PAT (Port Address Translation)' },
          {
            type: 'bullets',
            items: [
              'Also called NAT Overload in Cisco terminology.',
              'Allows multiple internal devices or sessions to share one public IP address.',
              'Uses transport-layer port numbers to distinguish sessions.',
              'The NAT router maintains translation entries to identify the correct internal device for returning traffic.',
              'PAT is widely used in home and enterprise internet connections.'
            ]
          },
          { type: 'heading', text: 'PAT example — Two simultaneous sessions' },
          {
            type: 'code',
            language: 'text',
            code: `SESSION 1:
Before NAT:
192.168.1.1:45000 -> 160.10.10.10:443

After NAT:
150.10.1.100:30100 -> 160.10.10.10:443

SESSION 2:
Before NAT:
192.168.1.1:46000 -> 160.10.10.10:443

After NAT:
150.10.1.100:30200 -> 160.10.10.10:443

TRANSLATION TABLE:
192.168.1.1:45000 -> 150.10.1.100:30100
192.168.1.1:46000 -> 150.10.1.100:30200`
          },
          { type: 'heading', text: 'Comparison of NAT types' },
          {
            type: 'table',
            headers: ['Feature', 'Static NAT', 'Dynamic NAT', 'PAT'],
            rows: [
              ['Mapping', 'Fixed', 'Dynamic', 'Dynamic'],
              ['Public IP requirement', 'One per mapping', 'Pool of IPs', 'Can share one IP'],
              ['Port translation', 'Not normally required', 'Not normally required', 'Yes'],
              ['Multiple devices sharing one IP', 'No', 'No, not in ordinary Dynamic NAT', 'Yes'],
              ['Common use', 'Fixed address mapping', 'Public IP pool allocation', 'Internet access']
            ]
          },
          { type: 'heading', text: 'Important note' },
          {
            type: 'bullets',
            items: [
              'Static NAT is a fixed mapping.',
              'Dynamic NAT selects addresses from a pool.',
              'PAT distinguishes sessions using transport-layer ports.',
              'PAT is configured using the overload keyword in Cisco IOS.',
              'Dynamic NAT can also use overload to support PAT.'
            ]
          }
        ],
        diagrams: [],
        quickReference: [
          { label: 'Static NAT', value: 'Fixed one-to-one mapping' },
          { label: 'Dynamic NAT', value: 'Public IP pool' },
          { label: 'PAT', value: 'Multiple sessions share an IP' },
          { label: 'Cisco PAT keyword', value: 'overload' },
          { label: 'Source NAT', value: 'Changes source IP' },
          { label: 'Destination NAT', value: 'Changes destination IP' }
        ]
      },
      {
        slug: 'nat-inside-outside-terminology',
        title: 'NAT Terminology (Inside Local, Inside Global and Outside Addresses)',
        group: 'NAT',
        description: 'Learn the four NAT address categories used in Cisco networking: Inside Local, Inside Global, Outside Local, and Outside Global.',
        blocks: [
          { type: 'heading', text: 'Four NAT address categories' },
          {
            type: 'table',
            headers: ['Term', 'Meaning', 'Example'],
            rows: [
              ['Inside Local', 'Address assigned to the inside host on the internal network.', '192.168.1.1'],
              ['Inside Global', 'Address representing the inside host to the outside network.', '150.10.10.100'],
              ['Outside Global', 'Actual address of the external destination host.', '160.10.10.10'],
              ['Outside Local', 'Address representing the outside host to the inside network.', '10.10.10.10']
            ]
          },
          { type: 'heading', text: 'Understanding each term' },
          {
            type: 'bullets',
            items: [
              'Inside Local — The original address of an internal device, usually a private IP.',
              'Inside Global — The translated address representing the internal device to external networks.',
              'Outside Global — The actual address assigned to the external destination.',
              'Outside Local — The address by which the external destination is represented to the internal network.'
            ]
          },

          { type: 'heading', text: 'Important note' },
          {
            type: 'bullets',
            items: [
              'Inside and outside identify which side of the NAT device the host belongs to.',
              'Local and global distinguish the address representation on the inside and outside networks.',
              'Outside Local does not necessarily mean a private IP address.',
              'Outside Local and Outside Global may be identical when the outside address is not translated.'
            ]
          }
        ],
        diagrams: [
          {
            src: '/diagrams/nat_terminology_wide.png',
            alt: 'NAT topology showing internal client, NAT router, internet and external server with the four NAT address categories.',
            caption: 'Understanding the four NAT address categories.'
          }
        ],
        quickReference: [
          { label: 'Inside Local', value: 'Original inside host address' },
          { label: 'Inside Global', value: 'Translated inside host address' },
          { label: 'Outside Global', value: 'Actual outside host address' },
          { label: 'Outside Local', value: 'Outside host address as seen internally' }
        ]
      },
      {
        slug: 'nat-static-configuration',
        title: 'Static NAT Configuration',
        group: 'NAT',
        description: 'Configure one-to-one Static NAT rules and apply inside/outside roles on Cisco IOS interfaces.',
        blocks: [
          { type: 'heading', text: 'Step 1: NAT rule configuration' },
          {
            type: 'code',
            language: 'text',
            code: `(conf)# ip nat inside source static <private IP> <public IP>
! Example:
(conf)# ip nat inside source static 192.168.1.1 150.10.10.100`
          },
          { type: 'heading', text: 'Step 2: Apply NAT translation on interfaces' },
          {
            type: 'code',
            language: 'text',
            code: `! LAN Interface
# interface <name>
# ip nat inside
# no sh
# exit

! WAN Interface
# interface <name>
# ip nat outside
# no sh
# exit`
          },
          { type: 'heading', text: 'Static NAT + PAT (Overload)' },
          {
            type: 'code',
            language: 'text',
            code: `(conf)# ip nat inside source static <private IP> <public IP> overload
! Example:
(conf)# ip nat inside source static 192.168.1.1 150.10.10.10 overload`
          },
        ],
        quickReference: [
          { label: 'Static rule', value: 'ip nat inside source static <priv> <pub>' },
          { label: 'LAN interface', value: 'ip nat inside' },
          { label: 'WAN interface', value: 'ip nat outside' },
          { label: 'Enable PAT', value: 'Append overload keyword' },
        ],
      },
      {
        slug: 'nat-dynamic-configuration',
        title: 'Dynamic NAT Configuration',
        group: 'NAT',
        description: 'Configure a public IP pool, standard ACL, and Dynamic NAT rule on Cisco IOS routers.',
        blocks: [
          { type: 'heading', text: 'Step 1: Create a pool for public addresses' },
          {
            type: 'code',
            language: 'text',
            code: `(conf)# ip nat pool <pool name> <starting IP> <ending IP> netmask <mask>
! Example:
(conf)# ip nat pool NAT_POOL 150.10.10.1 150.10.10.10 netmask 255.255.255.0`
          },
          { type: 'heading', text: 'Step 2: Create an ACL to identify private networks' },
          {
            type: 'code',
            language: 'text',
            code: `(conf)# ip access-list standard NAT_ACL
(conf-acl)# permit 192.168.1.0 0.0.0.255
# exit`
          },
          { type: 'heading', text: 'Step 3: Dynamic NAT rule configuration' },
          {
            type: 'code',
            language: 'text',
            code: `(conf)# ip nat inside source list <ACL> pool <pool name>
! Example:
(conf)# ip nat inside source list NAT_ACL pool NAT_POOL`
          },
          { type: 'heading', text: 'Step 4: Apply translation on interfaces' },
          {
            type: 'code',
            language: 'text',
            code: `! LAN Interface (<f0/0>, <f0/0.10>, or vlan<no>)
# interface <name>
# ip nat inside
# no sh
# exit

! WAN Interface (<f0/0>, <f0/0.10>, or vlan<no>)
# interface <name>
# ip nat outside
# no sh
# exit`
          },
          { type: 'heading', text: 'Dynamic NAT + PAT (Overload)' },
          {
            type: 'code',
            language: 'text',
            code: `(conf)# ip nat inside source list <ACL> pool <pool name> overload`
          },
        ],
        quickReference: [
          { label: 'Create pool', value: 'ip nat pool <name> <start> <end> netmask <mask>' },
          { label: 'Match LAN', value: 'ip access-list standard <name>' },
          { label: 'Bind rule', value: 'ip nat inside source list <ACL> pool <pool>' },
          { label: 'Add PAT', value: 'Append overload keyword' },
        ],
      },
      {
        slug: 'nat-pat-configuration',
        title: 'PAT (NAT Overload) Configuration',
        group: 'NAT',
        description: 'Configure Port Address Translation using the WAN interface IP and the overload keyword.',
        blocks: [
          { type: 'heading', text: 'Step 1: Identify private network using an ACL' },
          {
            type: 'code',
            language: 'text',
            code: `# ip access-list standard NAT_ACL
# permit 192.168.1.0 0.0.0.255
# exit`
          },
          { type: 'heading', text: 'Step 2: Configure the NAT rule with overload' },
          {
            type: 'code',
            language: 'text',
            code: `(conf)# ip nat inside source list <ACL> interface <WAN interface name> overload
! Example:
(conf)# ip nat inside source list NAT_ACL interface fastEthernet 0/0 overload`
          },
          { type: 'heading', text: 'Step 3: Apply NAT translation on interfaces' },
          {
            type: 'code',
            language: 'text',
            code: `! LAN Interface
# int <name>
# ip nat inside

! WAN Interface
# int <name>
# ip nat outside`
          },
          { type: 'heading', text: 'Notes' },
          {
            type: 'bullets',
            items: [
              'The overload keyword enables PAT and can also be used with Static NAT and Dynamic NAT rules.',
            ]
          },
        ],
        quickReference: [
          { label: 'PAT rule', value: 'ip nat inside source list <ACL> interface <WAN> overload' },
          { label: 'Key parameter', value: 'overload' },
          { label: 'LAN side', value: 'ip nat inside' },
          { label: 'WAN side', value: 'ip nat outside' },
        ],
      },
      {
        slug: 'nat-verification-commands',
        title: 'NAT Verification & Troubleshooting Commands',
        group: 'NAT',
        description: 'Inspect active NAT translation tables, verify NAT configuration, and clear or debug translations.',
        blocks: [
          { type: 'heading', text: 'Verification commands' },
          {
            type: 'code',
            language: 'text',
            code: `# show ip nat translations
# show run | section nat
# show ip access-list
# show run interface <name>
# debug ip nat translations
# clear ip nat translation *
# clear ip nat translation`
          },
          { type: 'heading', text: 'What each command does' },
          {
            type: 'bullets',
            items: [
              'show ip nat translations: Displays the active NAT translation table.',
              'show run | section nat: Displays NAT configuration from the running configuration.',
              'show ip access-list: Displays the configured ACLs used by NAT.',
              'show run interface <name>: Displays the interface configuration (inside/outside).',
              'debug ip nat translations: Live troubleshooting — do not use in production, only in a lab environment.',
              'clear ip nat translation *: Refreshes all dynamic NAT translation entries.',
              'clear ip nat translation: Resets NAT translations.',
            ]
          },
        ],
        quickReference: [
          { label: 'NAT table', value: 'show ip nat translations' },
          { label: 'NAT config', value: 'show run | section nat' },
          { label: 'Refresh table', value: 'clear ip nat translation *' },
          { label: 'Lab debug', value: 'debug ip nat translations' },
        ],
      },
      {
        slug: 'stp-fundamentals-switching-loops-bpdu-bridge-id',
        title: 'STP Fundamentals: Switching Loops, BPDUs & Bridge ID',
        group: 'STP',
        description: 'Understand switching loops, broadcast storms, STP basics (802.1D), BPDUs, and the Bridge ID (Switch Priority + MAC Address).',
        blocks: [
          { type: 'heading', text: 'Spanning Tree Protocol (STP)' },
          {
            type: 'bullets',
            items: [
              'A switch is a broadcasting device and it will broadcast traffic inside the broadcast domain / VLAN.',
              'It will broadcast to every port except the incoming port.',
              'If switches are connected in a closed-circuit method, this broadcasting behaviour can create a traffic loop.',
              'This infinite traffic loop is a destructive storm of traffic which can consume all the bandwidth and CPU resources within minutes or even seconds.',
              'These traffic loops can choke real-time data traffic and bring the whole production network down.'
            ]
          },
          {
            type: 'bullets',
            items: [
              'To solve this problem, we have STP.',
              'STP is a Layer 2 technology designed by IEEE (802.1D).',
              'It is enabled by default in switches.',
              'STP will identify the loop and block ports to eliminate the loop.',
              'STP messages are called BPDUs (Bridge Protocol Data Units).',
              'When switches are connected, they will periodically send out BPDUs between each other and map the topology.',
              'BPDUs are exchanged every 2-second interval and use an L2 multicast MAC address (0180.c200.0000).',
              'Every switch generates its own BPDU, which will be unique in the topology.',
              'Once the BPDUs are exchanged, switches perform several elections and identify the blocking port.',
              'Once the blocking port is identified, real-time data traffic will not be forwarded or received on this port, but BPDUs will.'
            ]
          },
          { type: 'heading', text: 'BPDU (Bridge Protocol Data Unit)' },
          {
            type: 'bullets',
            items: [
              'Apart from L2 header information, the main content of a BPDU is the Bridge ID.'
            ]
          },
          { type: 'heading', text: 'Bridge ID' },
          {
            type: 'bullets',
            items: [
              'Bridge ID consists of two components: Switch Priority Value and Switch MAC Address.'
            ]
          },
          { type: 'heading', text: '1. Switch Priority Value' },
          {
            type: 'bullets',
            items: [
              '16-bit value (0–65535).',
              'Default priority of the switch is 32768 (same across every vendor).',
              'Lowest will be preferred.'
            ]
          },
          { type: 'heading', text: '2. Switch MAC Address' },
          {
            type: 'bullets',
            items: [
              '48-bit address.',
              'Lowest will be preferred.'
            ]
          }
        ],
        diagrams: [
          {
            src: '/diagrams/stp_switching_loop.png',
            alt: 'SW1, SW2, SW3 in a triangle showing broadcast loop and an STP Blocking Port on SW3.',
            caption: 'Switching loop diagram: broadcast loop in a triangle topology with a blocking port on SW3.'
          }
        ],
        quickReference: [
          { label: 'STP Standard', value: 'IEEE 802.1D' },
          { label: 'BPDU Multicast MAC', value: '0180.c200.0000' },
          { label: 'BPDU Interval', value: '2 seconds' },
          { label: 'Default Switch Priority', value: '32768' },
          { label: 'Bridge ID', value: 'Priority (16-bit) + MAC (48-bit)' }
        ]
      }
      ,
      {
        slug: 'stp-elections-root-bridge-root-port-designated-blocking',
        title: 'STP Elections: Root Bridge, Root Port, Designated Port & Blocking Port',
        group: 'STP',
        description: 'Learn the four STP elections: Root Bridge election, Root Port election, Designated Port election, and Blocking Port election, including default interface costs and Port-ID tie-breaking.',
        blocks: [
          { type: 'heading', text: 'Spanning Tree Elections' },
          {
            type: 'bullets',
            items: [
              'There are 4 elections that take place in the STP process:',
              '1. Root Bridge election',
              '2. Root Port election',
              '3. Designated Port election',
              '4. Blocking Port election'
            ]
          },
          { type: 'heading', text: '1. Root Bridge Election' },
          {
            type: 'bullets',
            items: [
              'First step in the STP process.',
              'Root Bridge acts as a reference point / leader for the spanning tree process in the topology.',
              'Root Bridge is elected based on the lowest Bridge ID.',
              'First, switches check the lowest priority (default is 32768 on every switch).',
              'If there is a tie in priority, the switch with the lowest MAC address wins the election and becomes the Root Bridge.',
              'This causes a vulnerability, as the lowest MAC address will be the oldest switch in the topology.',
              'To solve this, we can manipulate the priority value to control the election.',
              'The lowest Bridge ID BPDU is called a Superior BPDU, and the other BPDUs are Inferior BPDUs.'
            ]
          },
          { type: 'heading', text: '2. Root Port Election' },
          {
            type: 'bullets',
            items: [
              'Second step in the STP process is identifying the Root Port on every switch except the Root Bridge.',
              'The Root Port of a switch will have the lowest path cost / interface cost to reach the Root Bridge.',
              'Only one port will be elected as the Root Port per switch, and the Root Bridge will not have any Root Port.',
              'Purpose of the Root Port is to identify the best path to reach the Root Bridge from other switches.'
            ]
          },
          { type: 'heading', text: 'Interfaces & Default Cost Values' },
          {
            type: 'bullets',
            items: [
              'Ethernet — 100',
              'Fast Ethernet — 19',
              'Gigabit Ethernet — 4',
              '10 Gigabit Ethernet — 2'
            ]
          },
          { type: 'heading', text: '3. Designated Port Election' },
          {
            type: 'bullets',
            items: [
              'Third step in the STP process: a single Designated Port is elected in each segment / connection between switches.',
              'Designated Port is elected based on the lowest cost value to reach other switches from the Root Bridge.',
              'All ports of the Root Bridge become Designated Ports.',
              'If two Designated Ports are elected in a segment (same cost), it means there is a loop (e.g., segment between SW4 and SW5), so one port must be placed in the Blocking state to eliminate the loop.',
              'A port cannot become a Root Port and a Designated Port at the same time.'
            ]
          },
          { type: 'heading', text: '4. Blocking Port Election' },
          {
            type: 'bullets',
            items: [
              'If there are two DPs in a segment, one needs to be placed as a Blocking Port (BP).',
              'Another election is conducted between the switches:',
              'First, they check the cost (if same, move to next).',
              'Next, they check the Bridge ID — the lowest wins the election (stays DP) and the other becomes the Blocking Port (e.g., SW4 has a lower Bridge ID than SW5, so SW5\'s port becomes BP).',
              'If Bridge ID is also the same, Port-ID is used.'
            ]
          },
          { type: 'heading', text: 'Port-ID' },
          {
            type: 'bullets',
            items: [
              'When electing a Root Port or Designated Port, it is possible to have a tie in both path cost and Bridge ID.',
              'Port-ID is the final tie-breaker in the STP process.',
              'Consists of two components: Port-Priority and Port Number.'
            ]
          },
          { type: 'heading', text: '1. Port-Priority' },
          {
            type: 'bullets',
            items: [
              '8-bit value (0–255), default is 128, lowest priority is preferred.'
            ]
          },
          { type: 'heading', text: '2. Port Number' },
          {
            type: 'bullets',
            items: [
              'If there is a tie in priority, the lowest port number of the neighbour switch is used to break the tie.'
            ]
          }
        ],
        diagrams: [
          {
            src: '/diagrams/stp_election_topology_wide.png',
            alt: 'SW1 (Root Bridge, 32768/aaa) connected to SW2 (bbb), SW3 (ccc), SW4 (ddd), and SW5 (eee) with DP, RP, and BP roles marked.',
            caption: 'STP election topology diagram with Root Bridge, Root Ports, Designated Ports, and Blocking Ports.'
          },
          {
            src: '/diagrams/stp_port_id_tie_breaker_wide.png',
            alt: 'SW1 (32768/aaa) connected to SW2 (32768/bbb) via dual links showing Port Priority (100 vs 128) and Port Number (e0/0 vs e0/1) tie-breaking.',
            caption: 'Port-ID tie-breaker diagrams showing Port Priority and Port Number used to break ties.'
          }
        ],
        quickReference: [
          { label: 'Root Bridge Election', value: 'Lowest Bridge ID' },
          { label: 'Root Port Election', value: 'Lowest path cost to Root Bridge' },
          { label: 'Designated Port Election', value: 'Lowest cost to reach from Root Bridge' },
          { label: 'Blocking Port Tie-Breaker', value: 'Cost -> Bridge ID -> Port-ID' },
          { label: 'Port-ID', value: 'Port-Priority (8-bit, default 128) + Port Number' },
          { label: 'Ethernet Cost', value: '100' },
          { label: 'Fast Ethernet Cost', value: '19' },
          { label: 'Gigabit Ethernet Cost', value: '4' },
          { label: '10 Gigabit Ethernet Cost', value: '2' }
        ]
      }
      ,
      {
        slug: 'stp-types-cst-pvst-pvst-plus-rst-rpvst-rpvst-plus-mst',
        title: 'Types of Spanning Tree: CST, PVST, PVST+, RST, RPVST, RPVST+ & MST',
        group: 'STP',
        description: 'Understand the 7 types of Spanning Tree: open-source CST, RST, MST and Cisco proprietary PVST, PVST+, RPVST, RPVST+, including standards and compatibility.',
        blocks: [
          { type: 'heading', text: 'Types of Spanning Tree' },
          {
            type: 'bullets',
            items: [
              'There are 7 types of Spanning Tree:',
              'Open Source: CST, RST, MST',
              'Cisco Proprietary: PVST, PVST+, RPVST, RPVST+'
            ]
          },
          { type: 'heading', text: '1. CST (Common Spanning Tree)' },
          {
            type: 'bullets',
            items: [
              'Open-source, developed by IEEE (802.1D).',
              'Single STP instance for every VLAN (one Root Bridge, one RP, one DP, one BP for all VLANs).',
              'Default STP in non-Cisco vendor switches.'
            ]
          },
          { type: 'heading', text: '2. PVST (Per-VLAN Spanning Tree)' },
          {
            type: 'bullets',
            items: [
              'Cisco proprietary; each VLAN has its own STP instance (own Root Bridge, RP, DP, and BP).',
              'Only supports ISL trunking and the old VLAN range.',
              'Not compatible with open-source STPs.'
            ]
          },
          { type: 'heading', text: '3. PVST+' },
          {
            type: 'bullets',
            items: [
              'Cisco proprietary; each VLAN has its own STP instance.',
              'Supports both ISL & dot1q, and the new VLAN range.',
              'Compatible with open-source STPs (except MST).',
              'Default STP in Cisco switches.'
            ]
          },
          { type: 'heading', text: '4. RST (Rapid Spanning Tree)' },
          {
            type: 'bullets',
            items: [
              'Open-source, developed by IEEE (802.1w).',
              'Single STP for all VLANs; faster convergence as Listening & Learning states are bypassed.',
              'Supports new VLAN range & dot1q; widely used in real-time.'
            ]
          },
          { type: 'heading', text: '5. RPVST (Rapid PVST)' },
          {
            type: 'bullets',
            items: [
              'Cisco proprietary; same features as PVST with rapid convergence (bypasses Listening & Learning states).'
            ]
          },
          { type: 'heading', text: '6. RPVST+' },
          {
            type: 'bullets',
            items: [
              'Cisco proprietary; same features as PVST+ with rapid convergence capability.'
            ]
          },
          { type: 'heading', text: '7. MST (Multiple Spanning Tree)' },
          {
            type: 'bullets',
            items: [
              'Open-source, developed by IEEE (802.1s).',
              'Custom-built STP where we manually configure STP instances and map VLANs into instances as per requirement.'
            ]
          }
        ],
        diagrams: [
          {
            src: '/diagrams/stp_pvst_load_balancing.png',
            alt: 'SW1 (Root VLAN 10), SW2 (Root VLAN 20), SW3 (Root VLAN 30) with blocked ports distributed per VLAN.',
            caption: 'PVST load-balancing diagram with blocked ports distributed per VLAN.'
          }
        ],
        quickReference: [
          { label: 'CST Standard', value: '802.1D' },
          { label: 'RST Standard', value: '802.1w' },
          { label: 'MST Standard', value: '802.1s' },
          { label: 'Cisco Default STP', value: 'PVST+' },
          { label: 'Open Source Types', value: 'CST, RST, MST' },
          { label: 'Cisco Proprietary Types', value: 'PVST, PVST+, RPVST, RPVST+' }
        ]
      }
      ,
      {
        slug: 'stp-spine-leaf-architecture',
        title: 'Spine and Leaf Architecture',
        group: 'STP',
        description: 'Understand Spine and Leaf architecture, why STP can be disabled, and how device clustering and link bundling provide High Availability in data centres.',
        blocks: [
          { type: 'heading', text: 'Spine and Leaf Architecture' },
          {
            type: 'bullets',
            items: [
              'In Spine & Leaf architecture, we can disable STP as we use device clustering and link bundling technologies to provide High Availability (HA) for devices and links.',
              'Widely used in data centres.'
            ]
          }
        ],
        diagrams: [
          {
            src: '/diagrams/stp_spine_leaf_architecture.png',
            alt: 'Spine 1 & Spine 2 clustered and connected via bundled links to Leaf Switch 1–4.',
            caption: 'Spine and Leaf architecture diagram with clustered spines and bundled links to leaf switches.'
          }
        ],
        quickReference: [
          { label: 'STP in Spine-Leaf', value: 'Can be disabled' },
          { label: 'HA Mechanism', value: 'Device clustering and link bundling' },
          { label: 'Common Use', value: 'Data centres' }
        ]
      }
      ,
      {
        slug: 'stp-switchport-states-and-verification',
        title: 'STP Switchport States & Verification',
        group: 'STP',
        description: 'Learn the 5 STP switchport states (Disabled, Blocking, Listening, Learning, Forwarding) and the Cisco IOS verification commands.',
        blocks: [
          { type: 'heading', text: 'Spanning Tree Switchport States' },
          {
            type: 'bullets',
            items: [
              'As STP converges, switchports transition through 5 states:',
              '1. Disabled State',
              '2. Blocking State',
              '3. Listening State',
              '4. Learning State',
              '5. Forwarding State'
            ]
          },
          { type: 'heading', text: '1. Disabled State' },
          {
            type: 'bullets',
            items: [
              'Switchport is administratively disabled (shutdown) or err-disabled due to an error/violation. No traffic or BPDUs are transmitted.'
            ]
          },
          { type: 'heading', text: '2. Blocking State' },
          {
            type: 'bullets',
            items: [
              'Initial state when a switchport is enabled (no shutdown).',
              'Does not forward/receive data frames or learn MAC addresses, but sends/receives STP BPDUs to track topology changes.'
            ]
          },
          { type: 'heading', text: '3. Listening State (Orange/Amber — 15 sec)' },
          {
            type: 'bullets',
            items: [
              'Transitions from Blocking.',
              'Does not send/receive data frames or learn MACs.',
              'Exchanges BPDUs and runs Root Bridge, RP, DP, and BP elections.',
              'Takes 15 seconds (Forward Delay timer).',
              'Elected BPs return to Blocking; other ports move to Learning.'
            ]
          },
          { type: 'heading', text: '4. Learning State (Orange/Amber — 15 sec)' },
          {
            type: 'bullets',
            items: [
              'Transitions from Listening.',
              'Continues sending/receiving BPDUs and begins learning MAC addresses of connected devices.',
              'Consumes 15 seconds (Forward Delay timer).',
              'Not yet ready to forward data frames.'
            ]
          },
          { type: 'heading', text: '5. Forwarding State (Green)' },
          {
            type: 'bullets',
            items: [
              'Transitions from Learning.',
              'Fully functional state; forwards both data frames and BPDUs.',
              'All RPs and DPs eventually reach this state.'
            ]
          },
          { type: 'heading', text: 'Verification' },
          {
            type: 'code',
            language: 'text',
            code: `# show spanning-tree
# show spanning-tree interface
# show spanning-tree interface <name>   (e.g., f0/0)`
          }
        ],
        diagrams: [
          {
            src: '/diagrams/stp_port_state_transition_timeline.png',
            alt: 'Blocking -> Listening (15s, STP process) -> Learning (15s, MAC learning) [30s Orange] -> Forwarding (Data & BPDUs, Green).',
            caption: 'STP port state transition timeline from Blocking to Forwarding.'
          }
        ],
        quickReference: [
          { label: 'Disabled State', value: 'Shutdown or err-disabled' },
          { label: 'Blocking State', value: 'BPDUs only, no data' },
          { label: 'Listening State', value: '15 seconds (Forward Delay)' },
          { label: 'Learning State', value: '15 seconds (Forward Delay)' },
          { label: 'Forwarding State', value: 'Data & BPDUs' },
          { label: 'Total Convergence (STP)', value: '30 seconds (Listening + Learning)' },
          { label: 'Verify STP', value: 'show spanning-tree' }
        ]
      }
      ,
      {
        slug: 'stp-timers-hello-forward-delay-max-age',
        title: 'Spanning Tree Timers: Hello, Forward Delay & Max-Age',
        group: 'STP',
        description: 'Understand the three STP timers: Hello Timer (2s), Forward Delay Timer (15s per state / 30s total), and Max-Age Timer (20s).',
        blocks: [
          { type: 'heading', text: 'Spanning Tree Timers' },
          {
            type: 'bullets',
            items: [
              'Switches running STP exchange BPDUs periodically to build and converge the topology database using three timers.',
              'The three timers are: Hello Timer, Forward Delay Timer, and Max-Age Timer.'
            ]
          },
          { type: 'heading', text: 'Hello Timer' },
          {
            type: 'bullets',
            items: [
              'Indicates how often the switches share BPDUs periodically between each other.',
              'Default Hello Timer is 2 seconds.'
            ]
          },
          { type: 'heading', text: 'Forward Delay Timer' },
          {
            type: 'bullets',
            items: [
              'Indicates how long a switchport must spend in Listening & Learning states.',
              'Ensures Spanning Tree has enough time to converge the topology, identify, and eliminate loops.',
              'Default Forward Delay Timer is 15 seconds per state (30 seconds total):',
              '(i) Listening -> Learning = 15 seconds',
              '(ii) Learning -> Forwarding = 15 seconds'
            ]
          },
          { type: 'heading', text: 'Max-Age Timer' },
          {
            type: 'bullets',
            items: [
              'Indicates how long a switch will keep BPDU information from a neighbour switch before discarding it.',
              'BPDUs are sent every 2-second interval; if a switch fails to receive a BPDU from the neighbour before the Max-Age timer expires, it assumes there is a change in the topology.',
              'Default Max-Age Timer is 20 seconds.'
            ]
          }
        ],
        diagrams: [],
        quickReference: [
          { label: 'Hello Timer', value: '2 seconds (BPDU interval)' },
          { label: 'Forward Delay Timer', value: '15 seconds per state (30 seconds total)' },
          { label: 'Max-Age Timer', value: '20 seconds' }
        ]
      }
      ,
      {
        slug: 'stp-bpdu-types-tcn-and-disabling-stp',
        title: 'Types of BPDUs (Configuration & TCN) and Disabling STP',
        group: 'STP',
        description: 'Understand Configuration BPDU (Superior vs Inferior) and TCN BPDU, TCN flag mechanics (0 -> Root Bridge -> 1), and how to disable STP globally and per switchport.',
        blocks: [
          { type: 'heading', text: 'Types of BPDUs' },
          {
            type: 'bullets',
            items: [
              'There are two types of BPDUs: Configuration BPDU and TCN BPDU.'
            ]
          },
          { type: 'heading', text: '1. Configuration BPDU' },
          {
            type: 'bullets',
            items: [
              'Normal BPDU sent between switches periodically at every 2-second interval.',
              'Responsible for Spanning Tree calculations, convergence, and maintenance.'
            ]
          },
          { type: 'heading', text: '2. TCN BPDU (Topology Change Notification)' },
          {
            type: 'bullets',
            items: [
              'When a topology change happens, the switch generates a TCN BPDU and sends it out through its Root Port towards the Root Bridge.',
              'It does not contain details about the topology change—only that a change has occurred.',
              'When sent to the Root Bridge, the TCN flag is set to 0.',
              'Once it reaches the Root Bridge, the Root Bridge acknowledges the TCN by changing the flag to 1 and shares it with the rest of the switches through its Designated Ports.',
              'When other switches receive this acknowledged TCN, they restart the Spanning Tree process.'
            ]
          },
          { type: 'heading', text: 'Spanning Tree Manipulations' },
          { type: 'heading', text: '(i) Disabling STP (Globally per VLAN)' },
          {
            type: 'code',
            language: 'text',
            code: `(conf)# no spanning-tree vlan 1-4094          ! All VLANs
(conf)# no spanning-tree vlan 10,20,30-40     ! Range of VLANs
(conf)# no spanning-tree vlan 10              ! A single VLAN`
          },
          { type: 'heading', text: '(ii) Disabling Spanning Tree on a Switchport' },
          {
            type: 'code',
            language: 'text',
            code: `(conf)# interface <name>                      ! e.g., f0/0
(conf-if)# no spanning-tree vlan 1-4094       ! All VLANs
(conf-if)# no spanning-tree vlan 10,20,30-40  ! Range of VLANs
(conf-if)# no spanning-tree vlan 10           ! A specific VLAN
(conf-if)# no sh
(conf-if)# exit`
          }
        ],
        diagrams: [
          {
            src: '/diagrams/stp_bpdu_hierarchy_tree_wide.png',
            alt: 'BPDU branches into Configuration BPDU (which splits into Superior BPDU [Lowest Bridge-ID] and Inferior BPDU) and TCN BPDU.',
            caption: 'BPDU hierarchy tree: Configuration BPDU (Superior/Inferior) and TCN BPDU.'
          },
          {
            src: '/diagrams/stp_tcn_bpdu_flow_wide.png',
            alt: 'SW (change occurred) sends TCN with flag=0 via RP to Root Bridge; Root Bridge floods TCN with flag=1 out all DPs.',
            caption: 'TCN BPDU flow diagram: switch sends TCN (flag=0) to Root Bridge, which floods acknowledged TCN (flag=1) out all Designated Ports.'
          }
        ],
        quickReference: [
          { label: 'Configuration BPDU', value: 'Sent every 2 seconds for STP calculations' },
          { label: 'Superior BPDU', value: 'Lowest Bridge ID' },
          { label: 'Inferior BPDU', value: 'Higher Bridge ID' },
          { label: 'TCN BPDU', value: 'Topology Change Notification' },
          { label: 'TCN Flag (towards Root)', value: '0' },
          { label: 'TCN Flag (from Root)', value: '1' },
          { label: 'Disable STP Globally', value: 'no spanning-tree vlan <vlan-list>' },
          { label: 'Disable STP on Port', value: 'no spanning-tree vlan <vlan-list> (interface config)' }
        ]
      },


      {
        slug: 'stp-manipulation-root-bridge-cost-port-priority',
        title: 'STP Manipulation: Root Bridge, Cost & Port-Priority',
        group: 'STP',
        description: 'Disable STP per VLAN, manipulate Root Bridge election, Root Port election (cost), port-priority, and change the spanning tree mode.',
        blocks: [
          { type: 'heading', text: '1. Disabling STP (PVST)' },
          {
            type: 'code',
            language: 'text',
            code: `! Globally
# no spanning-tree vlan <1-4094>        ! All VLANs
# no spanning-tree vlan 10,20,30-40     ! Range of VLANs
# no spanning-tree vlan 10              ! A specific VLAN

! On a Switchport
# int <int name>
# no spanning-tree vlan <1-4094>
# no sh
# ex`
          },
          { type: 'heading', text: '2. Root Bridge Manipulation' },
          {
            type: 'bullets',
            items: [
              'Root Bridge is elected based on two criteria: lowest priority and lowest MAC address.',
              'Default priority is 32768, so the MAC address is used by default.',
              'On the primary Root Bridge, configure the lowest possible priority (0) to prevent Root Bridge takeover attacks.',
              'Priority values must be multiples of 4096 (e.g., 0, 4096, 8192).'
            ]
          },
          {
            type: 'code',
            language: 'text',
            code: `! Method 1: Manual Priority
# spanning-tree vlan <1-4094> priority <value>
# spanning-tree vlan 10,20,30 priority 0

! Method 2: Root Macro
# spanning-tree vlan <1-4094> root primary      ! Sets priority to 24576 (32768 - 4096 - 4096)
# spanning-tree vlan <1-4094> root secondary    ! Sets priority to 28672 (32768 - 4096)`
          },
          { type: 'heading', text: '3. Root Port Election (Cost Manipulation)' },
          {
            type: 'bullets',
            items: [
              'Root Port is elected based on the lowest interface cost.',
              'Manipulate the election by raising the cost value on the interface.',
              'Example: raising the SW1–SW3 cost to 250 makes the SW3–SW2–SW1 path the best path (RP cost 200).'
            ]
          },
          {
            type: 'code',
            language: 'text',
            code: `# int <name>
# spanning-tree vlan <1-4094 | 10,20,30 | 10> cost <value>   ! e.g., 250
# no sh
# ex`
          },
          { type: 'heading', text: '4. Port-Priority Manipulation' },
          {
            type: 'bullets',
            items: [
              'Default port priority is 128.',
              'Manipulate the election by lowering the port priority on the interface.',
              'Example: SW1 connects to SW2 via dual links (0/0 and 0/1). Lowering the priority to 100 on 0/1 makes it the Root Port and 0/0 (128) the Blocking Port.'
            ]
          },
          {
            type: 'code',
            language: 'text',
            code: `# interface <name>   ! e.g., 0/0
# spanning-tree vlan <1-4094 | 10,20,30 | 10> port-priority <value>   ! e.g., 100`
          },
          { type: 'heading', text: '5. Changing Spanning Tree Mode' },
          {
            type: 'bullets',
            items: [
              'Default STP on other vendors is CST, while Cisco default is PVST+.',
              'Most multivendor environments require faster convergence, so RST is widely used.'
            ]
          },
          {
            type: 'code',
            language: 'text',
            code: `# spanning-tree mode <cst / rst / mst>`
          }
        ],
        diagrams: [
          {
            src: '/diagrams/stp_cost_manipulation_wide.png',
            alt: 'SW1, SW2, SW3 triangle with SW1–SW3 cost raised to 250, making SW3–SW2–SW1 the best path (RP 200).',
            caption: 'Cost manipulation: raising the SW1–SW3 cost shifts the Root Port on SW3.'
          },
          {
            src: '/diagrams/stp_port_priority_wide.png',
            alt: 'SW1 connected to SW2 via dual links 0/0 and 0/1; priority 100 on 0/1 makes it the Root Port and 0/0 (128) the Blocking Port.',
            caption: 'Port-priority manipulation on dual links between SW1 and SW2.'
          }
        ],
        quickReference: [
          { label: 'Default Bridge Priority', value: '32768' },
          { label: 'Priority Increment', value: 'Multiples of 4096' },
          { label: 'Root Primary Macro', value: '24576' },
          { label: 'Root Secondary Macro', value: '28672' },
          { label: 'Default Port Priority', value: '128' },
          { label: 'Cisco Default Mode', value: 'PVST+' }
        ]
      },

      {
        slug: 'stp-convergence-portfast-uplinkfast-backbonefast',
        title: 'STP Convergence: PortFast, UplinkFast & BackboneFast',
        group: 'STP',
        description: 'Reduce STP convergence time using PortFast, UplinkFast and BackboneFast.',
        blocks: [
          { type: 'heading', text: 'Spanning Tree Convergence Technologies' },
          {
            type: 'bullets',
            items: [
              'A 50-second outage in STP (30s Forward Delay + 20s Max-Age) is unacceptable in most networks.',
              'RST avoids the 30s Forward Delay, but the 20s Max-Age still remains.',
              'Three convergence technologies were developed to solve this: PortFast, UplinkFast and BackboneFast.'
            ]
          },
          { type: 'heading', text: '(i) PortFast' },
          {
            type: 'bullets',
            items: [
              'Allows an access port to bypass the Listening and Learning states and move directly to Forwarding.',
              'Clients do not have to wait 30 seconds.'
            ]
          },
          {
            type: 'code',
            language: 'text',
            code: `! Method 1: Globally (all access ports)
(conf)# spanning-tree portfast default

! Method 2: Single Interface
(conf)# interface <name>   ! e.g., f0/0
# spanning-tree portfast
# no sh
# exit

! Verification
# show interface <name>
# show spanning-tree interface
# show run interface <name>`
          },
          { type: 'heading', text: '(ii) UplinkFast' },
          {
            type: 'bullets',
            items: [
              'Holds a blocking port in a standby state.',
              'If the Root Port fails (direct link failure), the blocking port (lowest cost if multiple exist) transitions immediately to Forwarding.',
              'Enabled on all switches except the Root Bridge (no blocking ports on the Root Bridge).',
              'Disabled by default.'
            ]
          },
          {
            type: 'code',
            language: 'text',
            code: `(conf)# spanning-tree uplinkfast   ! Applies to all VLANs`
          },
          { type: 'heading', text: '(iii) BackboneFast' },
          {
            type: 'bullets',
            items: [
              'Provides faster convergence for indirect link failures.',
              'Skips the Max-Age timer before transitioning a blocking port to Forwarding.',
              'Disabled by default; enable globally for all VLANs.'
            ]
          },
          {
            type: 'code',
            language: 'text',
            code: `(conf)# spanning-tree backbonefast   ! Applies to all VLANs`
          }
        ],
        diagrams: [
          {
            src: '/diagrams/stp_uplinkfast_wide.png',
            alt: 'SW1 (Root), SW2, SW3; the direct RP link SW1–SW3 fails and the Blocking Port on SW3 immediately moves to Forwarding.',
            caption: 'UplinkFast: direct link failure, blocking port moves to Forwarding immediately.'
          },
          {
            src: '/diagrams/stp_backbonefast_wide.png',
            alt: 'SW1, SW2, SW3; an indirect link fails and SW3 skips Max-Age and transitions its Blocking Port to Forwarding.',
            caption: 'BackboneFast: indirect link failure, Max-Age is skipped.'
          }
        ],
        quickReference: [
          { label: 'Classic STP Outage', value: '50s (30s Forward Delay + 20s Max-Age)' },
          { label: 'PortFast', value: 'Access ports skip Listening/Learning' },
          { label: 'UplinkFast', value: 'Direct failure; all switches except Root' },
          { label: 'BackboneFast', value: 'Indirect failure; skips Max-Age' },
          { label: 'UplinkFast / BackboneFast Default', value: 'Disabled' }
        ]
      },

      {
        slug: 'mst-multiple-spanning-tree-configuration',
        title: 'MST: Multiple Spanning Tree Configuration',
        group: 'STP',
        description: 'MST criteria, instance-to-VLAN mapping, configuration steps and verification commands.',
        blocks: [
          { type: 'heading', text: 'MST (Multiple Spanning Tree)' },
          {
            type: 'bullets',
            items: [
              'The following criteria must be identical on every switch:',
              '1. Same MST Name.',
              '2. Same MST Revision Number.',
              '3. Same Instance-to-VLAN mapping.'
            ]
          },
          { type: 'heading', text: 'Step 1: Configure MST Parameters (Identical on All Switches)' },
          {
            type: 'code',
            language: 'text',
            code: `(conf)# spanning-tree mst configuration
(conf-mst)# name <name>
# revision <no>
# instance 1 vlan 10,20,30
# instance 2 vlan 40,50,60
# instance 3 vlan 70,80,90
# exit`
          },
          { type: 'heading', text: 'Step 2: Change STP Mode to MST' },
          {
            type: 'code',
            language: 'text',
            code: `(conf)# spanning-tree mode mst`
          },
          { type: 'heading', text: 'Verification' },
          {
            type: 'code',
            language: 'text',
            code: `# show spanning-tree mst
# show spanning-tree mst configuration
# show spanning-tree
# show spanning-tree interface
# show run | section mst`
          }
        ],
        diagrams: [],
        quickReference: [
          { label: 'MST Match Criteria', value: 'Name + Revision + Instance-to-VLAN mapping' },
          { label: 'Enable MST', value: 'spanning-tree mode mst' },
          { label: 'MST Config Mode', value: 'spanning-tree mst configuration' },
          { label: 'Verify Config', value: 'show spanning-tree mst configuration' }
        ]
      },

    ],
  },
  // ─────────────────────────────────────────────────────────────
  // 11 · Security
  // ─────────────────────────────────────────────────────────────
  {
    slug: 'network-security-and-fhrp',
    number: '11',
    title: 'Network Security & FHRP',
    icon: 'shield',
    summary: 'l2/l3 security & fhrp',
    description: 'Layer 2 and Layer 3 security controls (STP guards, Port Security, DHCP Snooping, DAI, EIGRP/OSPF authentication) alongside First Hop Redundancy Protocols (HSRP, VRRP, GLBP).',
    subtopics: [
      {
        slug: 'l2-security-root-guard-bpdu-guard-bpdu-filter-troubleshooting',
        title: 'L2 Security: Root Guard, BPDU Guard, BPDU Filter & STP Troubleshooting',
        group: 'L2 Security',
        description: 'Protect spanning tree using Root Guard, BPDU Guard and BPDU Filter, plus STP troubleshooting commands and loop verification.',
        blocks: [
          { type: 'heading', text: 'L2 Security: Protecting Spanning Tree' },
          {
            type: 'bullets',
            items: [
              'STP is vulnerable because it builds its topology database via BPDUs and elects the Root Bridge based on the lowest Bridge ID.',
              'Three protection technologies (all disabled by default): Root Guard, BPDU Guard and BPDU Filter.'
            ]
          },
          { type: 'heading', text: '(1) Root Guard' },
          {
            type: 'bullets',
            items: [
              'Prevents an unauthorised switch from advertising itself as the Root Bridge.',
              'Configured on the uplink ports of the Root Bridge.',
              'If an unauthorised Superior BPDU is received, the port is placed in root-inconsistent state.'
            ]
          },
          {
            type: 'code',
            language: 'text',
            code: `(conf)# interface <name>
# spanning-tree guard root
# no shutdown
# exit`
          },
          { type: 'heading', text: '(2) BPDU Guard' },
          {
            type: 'bullets',
            items: [
              'Enabled on access ports (which connect to clients and should never receive BPDUs).',
              'If an unauthorised switch is connected and sends a BPDU, the switch immediately places the port into err-disabled state.',
              'The port can still send out BPDUs.',
              'Works with PortFast.'
            ]
          },
          {
            type: 'code',
            language: 'text',
            code: `! Globally (all access ports)
(conf)# spanning-tree portfast bpduguard default

! Interface basis
(conf)# interface <name>   ! e.g., f0/0
# spanning-tree portfast
# spanning-tree bpduguard enable
# no shut
# exit`
          },
          { type: 'heading', text: '(3) BPDU Filter' },
          {
            type: 'bullets',
            items: [
              'Blocks/filters incoming and outgoing BPDUs.',
              'Does not err-disable the port.'
            ]
          },
          {
            type: 'code',
            language: 'text',
            code: `! Globally
(conf)# spanning-tree portfast bpdufilter default

! Interface basis
(conf)# interface <name>   ! e.g., f0/0
# spanning-tree bpdufilter enable
# no shut
# exit`
          },
          { type: 'heading', text: 'Troubleshooting Spanning Tree' },
          {
            type: 'code',
            language: 'text',
            code: `# show spanning-tree
# show spanning-tree detail
# show spanning-tree interface
# show spanning-tree interface <name>   ! e.g., f0/0
# show spanning-tree root
# show spanning-tree inconsistentports`
          },
          { type: 'heading', text: 'Q. How to verify if there is a loop in the topology?' },
          {
            type: 'bullets',
            items: [
              'Check the MAC address table for duplicate MAC addresses.',
              'Check for TCN flags overflowing.'
            ]
          }
        ],
        diagrams: [
          {
            src: '/diagrams/stp_root_guard_wide.png',
            alt: 'SW1 with Root Guard on its uplinks; an attacker switch on SW2 sends a Superior BPDU and SW1 puts the port in root-inconsistent state.',
            caption: 'Root Guard: superior BPDU received, port goes root-inconsistent.'
          },
          {
            src: '/diagrams/stp_bpdu_guard_wide.png',
            alt: 'Attacker switch connected to a SW2 access port sends a BPDU and the port moves to err-disabled.',
            caption: 'BPDU Guard: BPDU received on an access port, port goes err-disabled.'
          }
        ],
        quickReference: [
          { label: 'Root Guard', value: 'Root Bridge uplinks; root-inconsistent' },
          { label: 'BPDU Guard', value: 'Access ports; err-disabled' },
          { label: 'BPDU Filter', value: 'Filters BPDUs in/out; no err-disable' },
          { label: 'Default State', value: 'All three disabled' },
          { label: 'Find Blocked Ports', value: 'show spanning-tree inconsistentports' },
          { label: 'Loop Indicators', value: 'Duplicate MACs; TCN overflow' }
        ]
      },
      {
        slug: 'cam-overflow-attack',
        title: 'CAM Overflow Attack',
        group: 'L2 Security',
        description: 'What the CAM (MAC address) table stores, how a MAC flooding attack overflows it, and the Port Security solution.',
        blocks: [
          { type: 'heading', text: 'CAM Overflow Attack' },
          {
            type: 'bullets',
            items: [
              'CAM (Content Addressable Memory table) is also called the MAC address table.',
              'In this table, the switch stores information about connected devices:',
              '1. MAC Address',
              '2. Switchport',
              '3. VLAN',
              '4. Type: Static / Dynamic (dynamic by default)'
            ]
          },
          {
            type: 'bullets',
            items: [
              'The MAC/CAM table has a fixed size limitation: in a normal Cisco switch, it can store up to ~6,500 entries at a time.',
              "An attacker can exploit this by generating a huge amount of traffic with random MAC addresses (a flooding attack), causing a CAM overflow that pushes out legitimate entries and fills the table with malicious ones.",
              'Common tools used to launch this attack include `macof` and `yersinia`.',
              'Solution: Implement Port Security on switchports.'
            ]
          }
        ],
        diagrams: [],
        quickReference: [
          { label: 'CAM Table', value: 'Also called the MAC address table' },
          { label: 'Stores', value: 'MAC, Switchport, VLAN, Type (Static/Dynamic)' },
          { label: 'Default Type', value: 'Dynamic' },
          { label: 'Table Size', value: '~6,500 entries on a normal Cisco switch' },
          { label: 'Attack Tools', value: 'macof, yersinia' },
          { label: 'Solution', value: 'Port Security' }
        ]
      },

      {
        slug: 'port-security-configuration',
        title: 'Port Security Configuration',
        group: 'L2 Security',
        description: 'Restrict which MAC addresses may use a switchport: maximum count, manual or sticky learning, and enabling the feature.',
        blocks: [
          { type: 'heading', text: 'Port Security' },
          {
            type: 'bullets',
            items: [
              "Normally, a device's MAC address does not change as it is an inbuilt address.",
              'If a client device stays connected to a specific switchport, we can configure that port to filter and limit other MAC addresses using Port Security.',
              'Port Security lets you set a maximum number of trusted MAC addresses and specify which MAC addresses are trusted, either manually or by dynamically learning them (`sticky`).'
            ]
          },
          { type: 'heading', text: 'Configuration Steps' },
          {
            type: 'bullets',
            items: [
              'Step 1: Configure Port Security parameters on the switchport.',
              'Step 2: Enable Port Security on the switchport.'
            ]
          },
          {
            type: 'code',
            language: 'text',
            code: `! Step 1
# int <name>
# switchport port-security maximum <2>
# switchport port-security mac-address <mac address>        ! Manual (e.g., bbbb.aaaa.0000)
# switchport port-security mac-address sticky               ! Dynamic learning
# switchport port-security violation <shutdown | protect | restrict>   ! Default: shutdown

! Step 2 (must be typed inside the interface)
# switchport port-security
# no sh
# ex`
          }
        ],
        diagrams: [],
        quickReference: [
          { label: 'Max MACs', value: 'switchport port-security maximum <n>' },
          { label: 'Manual MAC', value: 'switchport port-security mac-address <mac>' },
          { label: 'Dynamic Learning', value: 'switchport port-security mac-address sticky' },
          { label: 'Enable', value: 'switchport port-security (inside the interface)' },
          { label: 'Default Violation', value: 'shutdown' }
        ]
      },

      {
        slug: 'port-security-violation-modes-and-recovery',
        title: 'Port Security Violation Modes, Verification & Recovery',
        group: 'L2 Security',
        description: 'Shutdown, Restrict and Protect violation actions, troubleshooting commands, and recovering a port from err-disabled state.',
        blocks: [
          { type: 'heading', text: 'Port-Security Violation Actions' },
          {
            type: 'bullets',
            items: [
              '1. Shutdown (Default): When traffic from an untrusted MAC is received, the port is placed into `err-disabled` state and stops forwarding all traffic (including trusted MAC traffic) until recovered.',
              '2. Restrict: The port stays online, unauthorised traffic is dropped, authorised traffic is allowed, and a log/alert is generated.',
              '3. Protect: The port stays up, unauthorised traffic is dropped, authorised traffic is allowed, and no logs or alerts are generated.'
            ]
          },
          { type: 'heading', text: 'Troubleshoot Interface Issues' },
          {
            type: 'code',
            language: 'text',
            code: `# show ip int br
# show interface <name>
# show run interface <name>
# show interface status
# show log | include <f0/0>`
          },
          { type: 'heading', text: 'Port-Security Verification' },
          {
            type: 'code',
            language: 'text',
            code: `# show port-security
# show port-security <interface name>
# show log | include port-security`
          },
          { type: 'heading', text: 'Recovering a Port from err-disabled State' },
          {
            type: 'code',
            language: 'text',
            code: `# int <name>
# sh
# no sh
# ex`
          }
        ],
        diagrams: [],
        quickReference: [
          { label: 'Shutdown', value: 'Default; err-disabled; all traffic stops; log' },
          { label: 'Restrict', value: 'Port up; drops unauthorised; log/alert generated' },
          { label: 'Protect', value: 'Port up; drops unauthorised; no log/alert' },
          { label: 'Verify', value: 'show port-security [interface]' },
          { label: 'Recover', value: 'sh then no sh on the interface' }
        ]
      },

      {
        slug: 'dhcp-starvation-and-mitm-attack',
        title: 'DHCP Starvation & Man-in-the-Middle (MITM) Attack',
        group: 'L2 Security',
        description: 'How an attacker exhausts the DHCP pool with forged Discovers and then acts as a rogue DHCP server to intercept traffic.',
        blocks: [
          { type: 'heading', text: 'DHCP Starvation & MITM Attack' },
          {
            type: 'bullets',
            items: [
              'The attacker targets the DHCP server by forging DHCP Discover messages with random MAC addresses.',
              'The server treats them as genuine requests and hands out offers until the entire IP pool is exhausted (DHCP Starvation Attack), causing a Denial of Service (DoS) for real users.',
              'Once the pool is exhausted, the attacker starts acting as a rogue DHCP server, sending DHCP offers with its own IP address as the Gateway.',
              'Clients accept the rogue offer and send their traffic to the attacker, who monitors/analyses it and forwards it to the real gateway so users still have Internet access without noticing (Man-in-the-Middle Attack).',
              'Solution: DHCP Snooping.'
            ]
          }
        ],
        diagrams: [
          {
            src: '/diagrams/dhcp_starvation_mitm_wide.png',
            alt: 'Clients and an Attacker connected to a switch alongside an exhausted DHCP Server and the gateway to the Internet; client traffic detours through the Attacker before reaching the gateway.',
            caption: 'DHCP Starvation & MITM: client traffic detours through the attacker.'
          }
        ],
        quickReference: [
          { label: 'Starvation', value: 'Forged Discovers with random MACs exhaust the pool (DoS)' },
          { label: 'MITM', value: 'Rogue DHCP offers attacker IP as gateway' },
          { label: 'Solution', value: 'DHCP Snooping' }
        ]
      },

      {
        slug: 'dhcp-snooping',
        title: 'DHCP Snooping',
        group: 'L2 Security',
        description: 'Trusted vs untrusted ports, the DHCP Snooping binding table, configuration and verification.',
        blocks: [
          { type: 'heading', text: 'DHCP Snooping' },
          {
            type: 'bullets',
            items: [
              'Enabled on a switch for one VLAN or all VLANs.',
              'Once enabled, all switchports become untrusted by default; we configure the switchport connected to the authorised DHCP server as trusted.',
              'Untrusted ports drop DHCP offers; only trusted ports allow them.',
              'When enabled, the switch builds a DHCP Snooping Binding Table storing:',
              '1. Switchport information',
              '2. MAC address information',
              '3. IP address information',
              '4. VLAN information',
              'This table is also used by Dynamic ARP Inspection (DAI) to prevent spoofing attacks.'
            ]
          },
          { type: 'heading', text: 'Server Binding Table vs Switch Snooping Binding Table' },
          {
            type: 'code',
            language: 'text',
            code: `Server DHCP Binding Table        Switch DHCP Snooping Binding Table
1.1 => aaa                       f0/1 => aaa => 1.1 => VLAN 10
1.2 => bbb                       f0/2 => bbb => 1.2 => VLAN 10
1.3 => ccc                       f0/3 => ccc => 1.3 => VLAN 10
1.4 => ddd                       f1/0 => ddd => 1.4 => VLAN 10`
          },
          { type: 'heading', text: 'Configuration Steps' },
          {
            type: 'bullets',
            items: [
              'Step 1: Enable DHCP snooping on the switch.',
              'Step 2: Enable DHCP snooping on the VLAN.',
              'Step 3: Configure the DHCP server-facing switchport as trusted.'
            ]
          },
          {
            type: 'code',
            language: 'text',
            code: `(conf)# ip dhcp snooping
# ip dhcp snooping vlan <no>
# int <name>                   ! e.g., f0/0
# ip dhcp snooping trust
# no sh
# exit`
          },
          { type: 'heading', text: 'Verification' },
          {
            type: 'code',
            language: 'text',
            code: `# show ip dhcp snooping
# show ip dhcp snooping vlan <no>   ! e.g., 100
# show run interface <name>        ! e.g., f0/0
# show ip dhcp snooping ?`
          }
        ],
        diagrams: [
          {
            src: '/diagrams/dhcp_snooping_trusted_untrusted_wide.png',
            alt: 'Switch with f0/0 trusted toward the DHCP server (DHCP offer allowed), f0/1 to f0/3 untrusted toward clients (1.1/aaa, 1.2/bbb, 1.3/ccc), and f1/0 untrusted toward the attacker (1.4/ddd) where the DHCP offer is blocked.',
            caption: 'DHCP Snooping: only the trusted port may send DHCP offers.'
          }
        ],
        quickReference: [
          { label: 'Default Port State', value: 'Untrusted once enabled' },
          { label: 'Trusted Port', value: 'Port facing the authorised DHCP server' },
          { label: 'Binding Table', value: 'Port, MAC, IP, VLAN' },
          { label: 'Enable', value: 'ip dhcp snooping + ip dhcp snooping vlan <no>' },
          { label: 'Trust Port', value: 'ip dhcp snooping trust' },
          { label: 'Verify', value: 'show ip dhcp snooping' }
        ]
      },

      {
        slug: 'arp-spoofing-and-dynamic-arp-inspection',
        title: 'ARP Spoofing Attack & Dynamic ARP Inspection (DAI)',
        group: 'L2 Security',
        description: 'How ARP spoofing impersonates authorised devices and how DAI uses the DHCP Snooping binding table to block it.',
        blocks: [
          { type: 'heading', text: 'ARP Spoofing Attack' },
          {
            type: 'bullets',
            items: [
              "An attacker configures a victim device's MAC or IP address on their own machine to impersonate an authorised device and access internal resources.",
              'Solution, DAI: Works alongside DHCP Snooping, checking incoming ARP packets against the DHCP Snooping Binding Table to verify IP-to-MAC mappings and immediately block spoofing attempts.'
            ]
          },
          { type: 'heading', text: 'Configuration (DAI)' },
          {
            type: 'bullets',
            items: [
              'Step 1: Enable DHCP snooping and build the snooping database.',
              'Step 2: Enable DAI on the VLAN.',
              'Step 3: Configure DAI-trusted interfaces where authorised devices/uplinks are connected.'
            ]
          },
          {
            type: 'code',
            language: 'text',
            code: `(conf)# ip arp inspection vlan <no>   ! e.g., 10
# int <name>                          ! e.g., f0/0
# ip arp inspection trust
# no sh
# exit`
          }
        ],
        diagrams: [
          {
            src: '/diagrams/dai_dhcp_snooping_wide.png',
            alt: 'Switch with a DHCP Snooping trusted port to the DHCP server, DAI trusted ports to genuine hosts (1.1/aaa, 1.2/bbb, 1.3/ccc), and a DAI untrusted port blocking an attacker spoofing 1.1/aaa.',
            caption: 'DAI: spoofed ARP from the untrusted port is blocked.'
          }
        ],
        quickReference: [
          { label: 'Attack', value: 'Attacker impersonates a victim MAC/IP' },
          { label: 'Solution', value: 'Dynamic ARP Inspection (DAI)' },
          { label: 'Depends On', value: 'DHCP Snooping Binding Table' },
          { label: 'Enable', value: 'ip arp inspection vlan <no>' },
          { label: 'Trust Port', value: 'ip arp inspection trust' }
        ]
      },

      // ───────────────── L3 SECURITY ─────────────────
      {
        slug: 'eigrp-authentication',
        title: 'L3 Security: EIGRP Authentication',
        group: 'L3 Security',
        description: 'Secure EIGRP neighborships with keychains, MD5/SHA hashing and interface-level authentication.',
        blocks: [
          { type: 'heading', text: 'EIGRP Authentication' },
          {
            type: 'bullets',
            items: [
              'Secures EIGRP neighborship using keychains.',
              'Inside the keychain, `key no` and `key-string` must be identical on both routers; the keychain name can differ.',
              'The router hashes the keychain and attaches the hash to Hello packets; the neighbour compares it against its own keychain hash. If it matches, neighborship forms; otherwise authentication fails.',
              'Supported hashing algorithms:',
              '1. SHA (Secure Hashing Algorithm)',
              '2. MD5 (Message Digest)'
            ]
          },
          { type: 'heading', text: 'Configuration Steps' },
          {
            type: 'bullets',
            items: [
              'Step 1: Configure the keychain and its parameters (repeat on R2).',
              'Step 2: Configure the hashing algorithm on the interface.',
              'Step 3: Apply the keychain on the interface.',
              'Step 4: Enable EIGRP and advertise networks.'
            ]
          },
          {
            type: 'code',
            language: 'text',
            code: `! Step 1
(conf)# key chain <name>                                   ! e.g., R1_KEYCHAIN
(conf-keychain)# key <no>                                  ! e.g., 10
# key-string <password>                                    ! e.g., CCNA
# exit

! Step 2 & 3
(conf)# interface <name>                                   ! e.g., f0/0
# ip authentication mode eigrp <AS NO> <sha | md5>         ! e.g., 100
# ip authentication key-chain eigrp <AS NO> <keychain name>
# no sh
# exit

! Step 4
(conf)# router eigrp <AS NO>                               ! e.g., 100
# network <n/w address> <mask>                             ! e.g., 192.168.1.0 255.255.255.0
# exit`
          }
        ],
        diagrams: [
          {
            src: '/diagrams/eigrp_authentication_wide.png',
            alt: 'Two routers in EIGRP 100: 192.168.1.1 using R1_Keychain (Key no 10, Key string CCNA) and 192.168.1.2 using R2_Keychain (Key no 10, Key string CCNA), exchanging authenticated Hellos.',
            caption: 'EIGRP authentication: keychain name may differ, key no and key-string must match.'
          }
        ],
        quickReference: [
          { label: 'Must Match', value: 'key no + key-string (name can differ)' },
          { label: 'Algorithms', value: 'SHA, MD5' },
          { label: 'Set Mode', value: 'ip authentication mode eigrp <AS> <sha | md5>' },
          { label: 'Apply Keychain', value: 'ip authentication key-chain eigrp <AS> <name>' }
        ]
      },

      {
        slug: 'ospf-authentication',
        title: 'OSPF Authentication',
        group: 'L3 Security',
        description: 'Keychain-based OSPF authentication with the algorithm defined in the keychain, plus neighborship verification and troubleshooting.',
        blocks: [
          { type: 'heading', text: 'OSPF Authentication' },
          {
            type: 'bullets',
            items: [
              'OSPF supports MD5 authentication (in this keychain method) and can use keychain authentication, with the hashing algorithm specified inside the keychain.'
            ]
          },
          { type: 'heading', text: 'Configuration Steps' },
          {
            type: 'bullets',
            items: [
              'Step 1: Configure keychain (`key-no`, `key-string`, `cryptographic-algorithm`).',
              'Step 2: Apply the keychain on the OSPF interface.',
              'Step 3: Enable OSPF and advertise networks.'
            ]
          },
          {
            type: 'code',
            language: 'text',
            code: `! Step 1
(conf)# key chain <name>                      ! e.g., R1_KEYCHAIN
# key <number>                                ! e.g., 10
# key-string <password>                       ! e.g., CCNA
# cryptographic-algorithm <md5>
# exit

! Step 2
(conf)# interface <name>                      ! e.g., f0/0
# ip ospf authentication key-chain <name>     ! e.g., R1_KEYCHAIN
# no shutdown
# exit

! Step 3
(conf)# router ospf <process-ID>              ! e.g., 100
# network <n/w add> <wc mask> area <no>       ! e.g., 192.168.1.1 0.0.0.0 area 0`
          },
          { type: 'heading', text: 'Verification & Troubleshooting (Neighborship)' },
          {
            type: 'code',
            language: 'text',
            code: `# show ip eigrp neighbor
# show ip ospf neighbor
# show ip eigrp neighbor <neighbor ID>
# show ip ospf neighbor <neighbor-ID>
# debug ip eigrp neighbor
# debug ip ospf neighbor`
          }
        ],
        diagrams: [],
        quickReference: [
          { label: 'Algorithm', value: 'Set inside keychain (cryptographic-algorithm md5)' },
          { label: 'Apply', value: 'ip ospf authentication key-chain <name>' },
          { label: 'Verify', value: 'show ip ospf neighbor' },
          { label: 'Debug', value: 'debug ip ospf neighbor' }
        ]
      },

      // ───────────────── TROUBLESHOOTING ─────────────────
      {
        slug: 'troubleshooting-interface-and-keychain-traceroute',
        title: 'Troubleshooting: Interface, Keychain & Traceroute',
        group: 'L3 Security',
        description: 'Interface and keychain troubleshooting commands, plus the interview question on how traceroute works using TTL.',
        blocks: [
          { type: 'heading', text: 'Troubleshoot Interface' },
          {
            type: 'code',
            language: 'text',
            code: `# show ip interface brief
# show ip interface status
# show ip interface <name>               ! e.g., f0/0
# show run int <name>                    ! e.g., f0/0
# show log | include <interface name>    ! e.g., f0/0
# ping & traceroute`
          },
          { type: 'heading', text: 'Troubleshoot Keychain' },
          {
            type: 'code',
            language: 'text',
            code: `# show key-chain
# show key-chain <name>                  ! e.g., R1-KEYCHAIN
# show run | include <key chain name>    ! e.g., R1_KEYCHAIN
# show log | include <keychain name>`
          },
          { type: 'heading', text: 'Interview Question: How Traceroute Works' },
          {
            type: 'bullets',
            items: [
              'Host 1.1 sends probes with an increasing TTL to map each hop along the path:',
              'TTL=1 reaches 1.100',
              'TTL=2 reaches 2.1',
              'TTL=3 reaches 3.1',
              'TTL=4 reaches 4.1',
              'TTL=5 reaches 10.1'
            ]
          }
        ],
        diagrams: [
          {
            src: '/diagrams/traceroute_ttl_wide.png',
            alt: 'Host 1.1 sends probes with TTL=1 (1.100), TTL=2 (2.1), TTL=3 (3.1), TTL=4 (4.1) and TTL=5 (10.1) to map each hop along the path.',
            caption: 'Traceroute: increasing TTL reveals each hop.'
          }
        ],
        quickReference: [
          { label: 'Interface Check', value: 'show ip interface brief' },
          { label: 'Keychain Check', value: 'show key-chain' },
          { label: 'Traceroute', value: 'Increments TTL by 1 per probe to discover each hop' }
        ]
      },

      // ───────────────── FHRP ─────────────────
      {
        slug: 'fhrp-first-hop-redundancy-protocols',
        title: 'FHRP Protocols (First Hop Redundancy Protocols)',
        group: 'FHRP',
        description: 'Gateway redundancy overview and the three Cisco-supported FHRPs: HSRP, VRRP and GLBP.',
        blocks: [
          { type: 'heading', text: 'FHRP Overview' },
          {
            type: 'bullets',
            items: [
              'FHRP protocols enable redundancy / high availability for the gateway router by having a primary gateway and a secondary gateway.',
              'High availability is critical in every network environment; even a small downtime is not acceptable.',
              'All client traffic passes through the active / primary gateway; if the primary goes down, failover happens and the secondary becomes primary so traffic flows through it.',
              'Cisco supports three FHRP protocols:',
              '1. HSRP (Hot Standby Router Protocol): Cisco proprietary.',
              '2. VRRP (Virtual Router Redundancy Protocol): Open standard.',
              '3. GLBP (Gateway Load Balancing Protocol): Cisco proprietary; mostly used in data centre environments as we can have multiple active routers in a group.'
            ]
          }
        ],
        diagrams: [],
        quickReference: [
          { label: 'HSRP', value: 'Cisco proprietary' },
          { label: 'VRRP', value: 'Open standard' },
          { label: 'GLBP', value: 'Cisco proprietary; multiple active routers; data centres' },
          { label: 'Purpose', value: 'Gateway high availability / failover' }
        ]
      },

      {
        slug: 'hsrp-hot-standby-router-protocol',
        title: 'HSRP (Hot Standby Router Protocol)',
        group: 'FHRP',
        description: 'HSRP fundamentals, router roles, active/standby election criteria and load balancing across groups.',
        blocks: [
          { type: 'heading', text: 'HSRP Fundamentals' },
          {
            type: 'bullets',
            items: [
              'Cisco proprietary protocol.',
              'Allows two or more routers / firewalls / L3 switches to act as a single logical gateway by creating an HSRP group and assigning a virtual router with a Virtual IP for all participating routers.',
              'Every physical router must participate in the same group.',
              'HSRP Group is represented using an 8-bit number (`0-255`).',
              'Most Cisco routers support up to 16 groups (16 groups for 16 networks in a single router).',
              'HSRP routers exchange HSRP Hello messages every 3 seconds, with a Holddown timer of 10 seconds.',
              'Uses UDP port 1985 and multicast address `224.0.0.2`.',
              'Once the active router goes down and the holddown timer expires, the standby router takes over the active role.'
            ]
          },
          { type: 'heading', text: 'HSRP Router Roles' },
          {
            type: 'bullets',
            items: [
              '1. Active Router: The router currently acting as the live gateway.',
              '2. Standby Router: The backup router for the active router.',
              '3. Listening Router: In HSRP & VRRP, only one router is Active and one is Standby; if there are more than 2 routers in a group, the remaining routers become Listening routers.'
            ]
          },
          { type: 'heading', text: 'HSRP Active / Standby Election Criteria' },
          {
            type: 'bullets',
            items: [
              '1. Highest Priority: 8-bit value (`0-255`), default is `100`; highest wins.',
              '2. Highest IP Address: If priority ties, the router with the highest IP address becomes Active and the second highest becomes Standby.'
            ]
          },
          { type: 'heading', text: 'HSRP Load Balancing (Topology Examples)' },
          {
            type: 'bullets',
            items: [
              'Basic topology: R1 (1.100, HSRP 10, priority 110) is Active and R2 (1.200, HSRP 10, priority 100) is Standby, sharing Virtual IP 1.150. Clients (192.168.1.1 and 192.168.1.2) use GW 192.168.1.150 and DNS 8.8.8.8; Internet is reached via ISP1/ISP2.',
              'Load balancing: R1 (1.100, 2.100) is Active for HSRP 10 (VIP 1.150, priority 110) and Standby for HSRP 20 (VIP 2.150, priority 100).',
              'R2 (1.200, 2.200) is Standby for HSRP 10 (priority 100) and Active for HSRP 20 (priority 110).'
            ]
          }
        ],
        diagrams: [
          {
            src: '/diagrams/hsrp_topology_wide.png',
            alt: 'Internet (ISP1/ISP2) connected to R1 (1.100, HSRP 10, priority 110, Active) and R2 (1.200, HSRP 10, priority 100, Standby) sharing Virtual IP 1.150; a switch connects Client 1 (192.168.1.1) and Client 2 (192.168.1.2) with GW 192.168.1.150 and DNS 8.8.8.8.',
            caption: 'HSRP topology: two routers share one virtual gateway IP.'
          },
          {
            src: '/diagrams/hsrp_load_balancing_wide.png',
            alt: 'R1 is Active for HSRP 10 (VIP 1.150, priority 110) and Standby for HSRP 20 (VIP 2.150, priority 100); R2 is Standby for HSRP 10 (priority 100) and Active for HSRP 20 (priority 110).',
            caption: 'HSRP load balancing: each router is Active for a different group.'
          }
        ],
        quickReference: [
          { label: 'Group Range', value: '0-255 (8-bit)' },
          { label: 'Groups per Router', value: 'Up to 16 on most Cisco routers' },
          { label: 'Hello / Holddown', value: '3 sec / 10 sec' },
          { label: 'Transport', value: 'UDP 1985, multicast 224.0.0.2' },
          { label: 'Default Priority', value: '100' },
          { label: 'Election', value: 'Highest priority, then highest IP' },
          { label: 'Roles', value: 'Active, Standby, Listening' }
        ]
      },

      {
        slug: 'hsrp-states',
        title: 'HSRP States',
        group: 'FHRP',
        description: 'The seven states an HSRP interface passes through: Disabled, Initial, Learned, Listen, Speak, Standby and Active.',
        blocks: [
          { type: 'heading', text: 'HSRP States' },
          {
            type: 'bullets',
            items: [
              'A router interface participating in HSRP progresses through 7 states before settling into a role:',
              '1. Disabled: Interface is either not configured for HSRP or administratively down.',
              '2. Initial: Interface begins its HSRP process in this state.',
              '3. Learned: Interface does not know the HSRP Virtual IP yet (can be configured manually or learned from incoming HSRP Hello messages).',
              '4. Listen: Interface knows the Virtual IP but was not elected as Active or Standby.',
              '5. Speak: Interface is actively participating in HSRP election by sending Hellos every 3 seconds.',
              '6. Standby: Elected as backup router; exchanges periodic Hellos with the Active router and takes over if Active fails and the holddown timer expires.',
              '7. Active: Live gateway; responds with the virtual MAC address when clients send traffic to the Virtual IP and forwards the traffic.'
            ]
          }
        ],
        diagrams: [],
        quickReference: [
          { label: 'Order', value: 'Disabled, Initial, Learned, Listen, Speak, Standby, Active' },
          { label: 'Speak', value: 'Sends Hellos every 3s during election' },
          { label: 'Active', value: 'Answers with virtual MAC and forwards traffic' }
        ]
      },

      {
        slug: 'hsrp-preemption-configuration-and-verification',
        title: 'HSRP Preemption, Configuration & Verification',
        group: 'FHRP',
        description: 'HSRP preempt, basic Active/Standby configuration, authentication, timers, preempt delay and verification commands.',
        blocks: [
          { type: 'heading', text: 'HSRP Preemption (preempt)' },
          {
            type: 'bullets',
            items: [
              'Allows a router with the highest priority to forcefully reclaim the Active role when it comes back online after a failure.',
              'Disabled by default in HSRP, so it must be enabled manually.'
            ]
          },
          { type: 'heading', text: 'HSRP Configuration' },
          {
            type: 'code',
            language: 'text',
            code: `! R1 (Active)
# interface <name>                 ! e.g., f0/0
# ip add 192.168.1.100 255.255.255.0
# standby 10 priority 110
# standby 10 ip 192.168.1.150
# standby 10 preempt
# no sh
# exit

! R2 (Standby)
# interface <name>                 ! e.g., f0/0
# ip add 192.168.1.200 255.255.255.0
# standby 10 priority 100
# standby 10 ip 192.168.1.150
# standby 10 preempt
# no sh
# exit`
          },
          { type: 'heading', text: 'HSRP Advanced Configuration' },
          {
            type: 'code',
            language: 'text',
            code: `! (i) HSRP Authentication
# interface f0/0
# standby 10 authentication <password>     ! e.g., CCNA123

! (ii) Changing HSRP Timers (improves failover speed)
# int <name>
# standby 10 timers <hello> <holddown>     ! e.g., 1 3

! (iii) Configuring Preemption Delay (prevents role flapping)
# interface <name>                         ! e.g., f0/0
# standby 10 preempt delay minimum <sec>   ! e.g., 300 (5 min)`
          },
          { type: 'heading', text: 'Verification' },
          {
            type: 'code',
            language: 'text',
            code: `# show standby
# show standby brief
# show standby <group no>                  ! e.g., 10
# show log | include hsrp
# debug ip hsrp protocols
# show ip interface brief
# show interface <name>                    ! e.g., f0/0
# show run interface <name>                ! e.g., f0/0`
          }
        ],
        diagrams: [],
        quickReference: [
          { label: 'Preempt', value: 'standby <grp> preempt (disabled by default)' },
          { label: 'Priority', value: 'standby <grp> priority <n>' },
          { label: 'Virtual IP', value: 'standby <grp> ip <vip>' },
          { label: 'Authentication', value: 'standby <grp> authentication <password>' },
          { label: 'Timers', value: 'standby <grp> timers <hello> <holddown>' },
          { label: 'Preempt Delay', value: 'standby <grp> preempt delay minimum <sec>' },
          { label: 'Verify', value: 'show standby / show standby brief' }
        ]
      },
    ],
  },
  // ─────────────────────────────────────────────────────────────
  // ANIMATED NETWORKING FUNDAMENTALS — SINGLE TOPIC
  // ─────────────────────────────────────────────────────────────
  {
    slug: 'animated-networking-fundamentals',
    number: '12',
    title: 'Animated Networking Fundamentals',
    icon: 'orbit',
    summary: 'animated',
    description: 'An animated, ground-up introduction to networking: MAC addresses, physical and data-link communication, VLANs, STP, IP addressing, routing, DHCP, DNS, NAT, transport protocols, and network security.',
    subtopics: [
      {
        slug: 'mac-address-the-foundation-of-networking',
        group: 'MAC Addresses & Networking Layers',
        title: 'The MAC address: the foundation of networking',
        description: 'A MAC address is a unique identifier burned into every networked device, and no device can communicate without one.',
        blocks: [
          { type: 'heading', text: 'What a MAC address is' },
          { type: 'paragraph', text: 'A MAC address is a unique identifier burned into every networked device — phones, PCs, even an internet-connected fridge. None of these devices can communicate without one, which makes it the foundation of every networking concept that follows.' },
          { type: 'heading', text: 'How it is written' },
          {
            type: 'bullets', items: [
              'Six bytes written as hex pairs, for example A4:83:E7:2F:19:C0.',
              'The first half identifies the manufacturer; the second half identifies the device.',
              '1 byte = 8 bits.',
              'Technically it can be changed, but treat it as permanent and unique to the device.',
            ]
          },
        ],
        quickReference: [
          { label: 'MAC address', value: 'Unique, burned-in device identifier' },
          { label: 'Format', value: 'Six hex pairs, e.g. A4:83:E7:2F:19:C0' },
          { label: 'Halves', value: 'Manufacturer + device' },
        ],
      },
      {
        slug: 'the-four-layers-from-the-ground-up',
        group: 'MAC Addresses & Networking Layers',
        title: 'The four layers, from the ground up',
        description: 'The internet is easier to follow as four layers, from the physical cable up to the transport of data between applications.',
        blocks: [
          { type: 'heading', text: 'The journey' },
          { type: 'paragraph', text: 'Following the data from the physical cables plugged into the wall all the way to a server on the other side of the world is easiest when the internet is split into four layers.' },
          { type: 'heading', text: 'The layers' },
          {
            type: 'bullets', items: [
              'Layer 1 — Physical: cables, light, and radio waves.',
              'Layer 2 — Data link: MAC addresses, switches, frames, VLANs.',
              'Layer 3 — Network: IP addresses, routers, ARP, NAT.',
              'Layer 4 — Transport: ports, TCP, and UDP.',
            ]
          },
        ],
        quickReference: [
          { label: 'Layer 1', value: 'Physical' },
          { label: 'Layer 2', value: 'Data link' },
          { label: 'Layer 3', value: 'Network' },
          { label: 'Layer 4', value: 'Transport' },
        ],
      },
      {
        slug: 'bits-bytes-and-point-to-point-networks',
        group: 'Layer 1 — Physical Layer',
        title: 'Bits, bytes, and point-to-point networks',
        description: 'Computers only understand zeros and ones, and the physical layer turns them into signals that cross a cable.',
        blocks: [
          { type: 'heading', text: 'Point-to-point network' },
          { type: 'paragraph', text: 'Two computers connected by an Ethernet cable form the simplest possible network, called a point-to-point network. The problem is how they actually talk.' },
          { type: 'heading', text: 'Bits and bytes' },
          {
            type: 'bullets', items: [
              'Computers only know zeros and ones.',
              'Each zero or one is a bit.',
              'Eight bits make one byte.',
              'The physical layer has one job: turn those bits into physical signals that travel from one side to the other.',
            ]
          },
        ],
        quickReference: [
          { label: 'Bit', value: 'A single 0 or 1' },
          { label: 'Byte', value: '8 bits' },
          { label: 'Point-to-point', value: 'Two devices, one link' },
        ],
      },
      {
        slug: 'copper-fiber-and-wi-fi',
        group: 'Layer 1 — Physical Layer',
        title: 'Copper, fiber, and Wi-Fi',
        description: 'Ethernet uses electricity, fiber uses light, and Wi-Fi uses radio waves; each has different range and speed.',
        blocks: [
          { type: 'heading', text: 'Ethernet (copper)' },
          {
            type: 'bullets', items: [
              'Sends pulses of electricity down a copper wire to signify ones and zeros.',
              'Maximum range is about 100 meters because the signal fades over distance.',
            ]
          },
          { type: 'heading', text: 'Fiber optic' },
          {
            type: 'bullets', items: [
              'Sends pulses of light instead of electricity.',
              'Much faster and can go much farther than 100 meters.',
              'Used for the undersea cables that connect the world; an unshielded cable can be damaged, for example by sharks.',
            ]
          },
          { type: 'heading', text: 'Wi-Fi' },
          { type: 'paragraph', text: 'Phones and laptops have transmitters and receivers built in. They send the zeros and ones as radio waves instead of over a physical cable.' },
        ],
        quickReference: [
          { label: 'Copper Ethernet', value: 'Electricity, about 100 m max' },
          { label: 'Fiber', value: 'Light, faster and farther' },
          { label: 'Wi-Fi', value: 'Radio waves, no cable' },
        ],
      },
      {
        slug: 'why-you-cannot-cable-every-device',
        group: 'Layer 1 — Physical Layer',
        title: 'Why you cannot cable every device to every other',
        description: 'Cabling every pair of devices does not scale, which is the problem layer 2 solves.',
        blocks: [
          { type: 'paragraph', text: 'Sending bits between two computers is easy. Adding a third, a fourth, or a thousandth makes running a cable between every pair of devices impractical. That problem leads to layer 2 and back to the MAC address.' },
          { type: 'bullets', items: ['Cables needed for n devices cabled to each other: n × (n − 1) ÷ 2.', '4 devices need 6 cables; 16 devices need 120.'] },
        ],
        quickReference: [{ label: 'Full-mesh cables', value: 'n × (n − 1) ÷ 2' }],
      },
      {
        slug: 'switches-and-frames',
        group: 'Layer 2 — Switching & MAC Address Tables',
        title: 'Switches and frames',
        description: 'A switch connects many devices, and layer 2 wraps raw bits into frames carrying source and destination MAC addresses.',
        blocks: [
          { type: 'heading', text: 'The switch' },
          { type: 'paragraph', text: 'A switch connects a bunch of devices together and is what modern networks are built on. Layer 2 uses MAC addresses to deliver data between them.' },
          { type: 'heading', text: 'The frame' },
          {
            type: 'bullets', items: [
              'Layer 2 wraps the raw zeros and ones into a package called a frame.',
              'The most important parts of every frame are the source MAC address and the destination MAC address.',
            ]
          },
        ],
        quickReference: [
          { label: 'Frame', value: 'Layer 2 package with source and destination MAC' },
          { label: 'Switch', value: 'Connects devices within one network' },
        ],
      },
      {
        slug: 'unicast-broadcast-and-multicast',
        group: 'Layer 2 — Switching & MAC Address Tables',
        title: 'Unicast, broadcast, and multicast',
        description: 'Three types of destination traffic: one to one, one to everyone, and one to many.',
        blocks: [
          {
            type: 'bullets', items: [
              'Unicast — one to one, like a private text to a single MAC address.',
              'Broadcast — one to everyone, like shouting; the destination MAC is all Fs (FF:FF:FF:FF:FF:FF).',
              'Multicast — one to many, like a group chat; only a select handful of devices receive it.',
            ]
          },
        ],
        quickReference: [
          { label: 'Unicast', value: 'One to one' },
          { label: 'Broadcast', value: 'One to everyone (FF:FF:FF:FF:FF:FF)' },
          { label: 'Multicast', value: 'One to many' },
        ],
      },
      {
        slug: 'mac-address-table-learning-forwarding-and-flooding',
        group: 'Layer 2 — Switching & MAC Address Tables',
        title: 'The MAC address table: learning, forwarding, and flooding',
        description: 'A switch learns source MACs, forwards to known destinations, and floods unknown ones.',
        blocks: [
          { type: 'heading', text: 'The MAC address table' },
          { type: 'paragraph', text: 'Inside a switch is a table that maps each device MAC address to the port it is connected to. This is how the switch knows where to send traffic.' },
          { type: 'heading', text: 'What the switch does with each frame' },
          {
            type: 'bullets', items: [
              'Learn: read the source MAC and note which port the frame arrived on.',
              'Look up the destination MAC in the table.',
              'Known destination: forward the frame out of that one port only.',
              'Unknown destination (unknown unicast): flood the frame out of every port except the one it arrived on.',
              'When the destination replies, the switch learns its port, so next time no flooding is needed.',
            ]
          },
          { type: 'heading', text: 'Wi-Fi devices' },
          { type: 'paragraph', text: "An access point plugged into the switch acts as a wireless bridge — it is not a router. It translates radio waves onto the Ethernet cable, so to the switch a wireless phone just looks like another MAC address on that port." },
        ],
        quickReference: [
          { label: 'Learn', value: 'Source MAC → incoming port' },
          { label: 'Known destination', value: 'Forward out one port' },
          { label: 'Unknown destination', value: 'Flood all ports except the incoming one' },
        ],
      },
      {
        slug: 'why-vlans-exist',
        group: 'VLANs & Trunking',
        title: 'Why VLANs exist',
        description: 'Everyone on one switch means flooded noise and a security problem; VLANs fix it without buying a switch per department.',
        blocks: [
          { type: 'paragraph', text: 'As more devices join one switch, unknown unicast floods create a lot of background noise, and having everyone on the same network is a security problem. Buying a separate switch for every department would work, but it is very expensive.' },
          { type: 'bullets', items: ['VLANs logically split one switch into multiple isolated networks.', 'Broadcast messages stay inside the network (VLAN) they were created on.'] },
        ],
        quickReference: [{ label: 'VLAN', value: 'Logical, isolated network on a shared switch' }],
      },
      {
        slug: 'assigning-ports-to-vlans',
        group: 'VLANs & Trunking',
        title: 'Assigning ports to VLANs',
        description: 'You set different ports to different VLANs on the switch.',
        blocks: [
          { type: 'heading', text: 'Example' },
          {
            type: 'bullets', items: [
              'Ports 1–10: HR VLAN.',
              'Ports 11–20: IT VLAN.',
              'Ports 21–30: Guest VLAN.',
            ]
          },
          { type: 'paragraph', text: 'Splitting the overall network into smaller networks contains broadcasts and improves security.' },
        ],
        quickReference: [{ label: 'How', value: 'Set each switch port to a VLAN' }],
      },
      {
        slug: 'trunk-ports-and-vlan-tags',
        group: 'VLANs & Trunking',
        title: 'Trunk ports and VLAN tags',
        description: 'A trunk is a port that can carry multiple VLANs by adding a small VLAN ID tag to each frame.',
        blocks: [
          { type: 'paragraph', text: 'When a network grows and one switch runs out of ports, you add another switch and connect them with a trunk.' },
          { type: 'bullets', items: ['A trunk is a port able to carry multiple VLANs.', 'It adds a small VLAN ID tag to each frame so the other switch knows which VLAN the frame belongs to.'] },
        ],
        quickReference: [{ label: 'Trunk', value: 'Carries many VLANs; frames get a VLAN ID tag' }],
      },
      {
        slug: 'switch-loops-and-broadcast-storms',
        group: 'STP & Link Aggregation',
        title: 'Switch loops and broadcast storms',
        description: 'A redundant link plus unknown unicast flooding creates a loop that never ends.',
        blocks: [
          { type: 'heading', text: 'How the loop forms' },
          {
            type: 'bullets', items: [
              'Switches interconnected with a backup cable create a loop.',
              'Switch 1 floods an unknown unicast; switches 2 and 3 flood it onward, and the frames cycle forever.',
              'This is a broadcast storm.',
              'Layer 2 has no limit on how long a frame lives, so the frames cycle until the switch CPU is overloaded and it cannot forward normal traffic.',
            ]
          },
        ],
        quickReference: [
          { label: 'Cause', value: 'Redundant links + flooding' },
          { label: 'Result', value: 'Broadcast storm, CPU overload' },
        ],
      },
      {
        slug: 'spanning-tree-protocol',
        group: 'STP & Link Aggregation',
        title: 'Spanning Tree Protocol (STP)',
        description: 'STP blocks a redundant interface so the loop never happens.',
        blocks: [
          { type: 'paragraph', text: 'Spanning Tree Protocol blocks a redundant interface so that the loop never forms in the first place. How it chooses which interface to block is more involved and is covered separately.' },
          { type: 'bullets', items: ['If the active path fails, the blocked interface can come up as the backup.'] },
        ],
        quickReference: [{ label: 'STP', value: 'Blocks a redundant interface to prevent loops' }],
      },
      {
        slug: 'bottlenecks-and-lacp',
        group: 'STP & Link Aggregation',
        title: 'Bottlenecks, redundancy, and LACP',
        description: 'One cable between switches is a bottleneck and a single point of failure; LACP bundles several into one logical link.',
        blocks: [
          { type: 'heading', text: 'The problem' },
          {
            type: 'bullets', items: [
              'With 50 PCs on one switch talking to the other, a single Ethernet cable is a huge bottleneck.',
              'If that one cable breaks, the whole connection is gone.',
              'A second cable would be blocked by STP, so it only sits idle as a backup.',
            ]
          },
          { type: 'heading', text: 'The solution: LACP' },
          {
            type: 'bullets', items: [
              'LACP bundles multiple physical cables into one logical link.',
              'The switches see one link, so spanning tree does not block it.',
              'Bandwidth and redundancy both go up.',
            ]
          },
        ],
        quickReference: [
          { label: 'LACP', value: 'Many cables, one logical link' },
          { label: 'Benefit', value: 'More bandwidth and redundancy; not blocked by STP' },
        ],
      },
      {
        slug: 'why-ip-addresses',
        group: 'Layer 3 — IP Addressing, Subnets & ARP',
        title: 'Why we need IP addresses',
        description: 'MAC addresses alone would force switches to flood the whole world; IP addresses say where a network is.',
        blocks: [
          { type: 'paragraph', text: "If the whole internet ran on MAC addresses, switches would have to flood traffic to billions of devices just to find one computer. Layer 3 adds a second kind of address, the IP address, and a device that can read it: the router." },
          {
            type: 'bullets', items: [
              'A MAC address is unique to the device and does not change.',
              'An IP address changes whenever the device moves to a different network.',
              'Switches only read MAC addresses (layer 2); routers read IP addresses (layer 3).',
            ]
          },
        ],
        quickReference: [
          { label: 'MAC', value: 'Permanent, tied to the device' },
          { label: 'IP', value: 'Changes with the network' },
        ],
      },
      {
        slug: 'subnet-masks-network-and-host-portions',
        group: 'Layer 3 — IP Addressing, Subnets & ARP',
        title: 'Subnet masks: network and host portions',
        description: 'A subnet mask tells a computer which part of an IP address is the network and which is the host.',
        blocks: [
          { type: 'bullets', items: ['Network portion: like the street name.', 'Host portion: like the house number.', '255.255.255.0 is the same as /24: the first three octets are the network.'] },
          { type: 'paragraph', text: 'With the mask, a computer can tell whether traffic is for its own network or for another one — which decides everything that happens next.' },
        ],
        quickReference: [
          { label: '/24', value: '255.255.255.0' },
          { label: 'Same network?', value: 'Compare the network portions' },
        ],
      },
      {
        slug: 'arp-and-the-arp-table',
        group: 'Layer 3 — IP Addressing, Subnets & ARP',
        title: 'ARP and the ARP table',
        description: 'ARP asks the network for the MAC address that belongs to an IP address.',
        blocks: [
          { type: 'heading', text: 'The problem' },
          { type: 'paragraph', text: 'PC1 (192.168.1.100) wants to reach PC2 (192.168.1.101) on the same network, but the switch only reads MAC addresses, so an IP address alone is useless to it.' },
          { type: 'heading', text: 'The solution' },
          {
            type: 'bullets', items: [
              'PC1 broadcasts an ARP request: "Who is 192.168.1.101? Send me your MAC address."',
              'PC2 replies with its MAC address.',
              'PC1 stores the IP-to-MAC mapping in its ARP table, so it does not need to ask every time.',
            ]
          },
        ],
        quickReference: [
          { label: 'ARP', value: 'Address Resolution Protocol: IP → MAC' },
          { label: 'ARP table', value: 'Cached IP-to-MAC mappings' },
        ],
      },
      {
        slug: 'life-of-a-packet-on-one-network',
        group: 'Layer 3 — IP Addressing, Subnets & ARP',
        title: 'Life of a packet on one network',
        description: 'Packet, ARP lookup, frame, bits, switch — the full path for same-network traffic.',
        blocks: [
          {
            type: 'bullets', items: [
              'PC1 creates a packet: the data plus a source IP and a destination IP.',
              'It sees the destination is on the same network and checks its ARP table; if there is no entry it sends an ARP request.',
              'It wraps the packet in a layer 2 frame with source and destination MAC addresses.',
              'It turns the frame into zeros and ones and sends them as electrical signals to the switch.',
              'The switch reads the destination MAC and forwards on a match, or floods an unknown unicast if it has no match.',
            ]
          },
        ],
        quickReference: [{ label: 'Order', value: 'Packet → ARP → frame → bits → switch' }],
      },
      {
        slug: 'routers-and-the-default-gateway',
        group: 'Routers & Routing',
        title: 'Routers and the default gateway',
        description: 'Traffic for another network goes to the default gateway, which is usually the router.',
        blocks: [
          {
            type: 'bullets', items: [
              'A router is a layer 3 device that reads IP addresses.',
              'If the destination is on a different network, the PC cannot send it directly; it sends it to the default gateway, often the router.',
              'Switches connect devices within the same network; routers connect different networks together.',
              'Different VLANs are different networks, so they need a router to talk to each other (inter-VLAN routing).',
            ]
          },
        ],
        quickReference: [
          { label: 'Switch', value: 'Connects devices in the same network' },
          { label: 'Router', value: 'Connects different networks' },
        ],
      },
      {
        slug: 'routing-tables',
        group: 'Routers & Routing',
        title: 'Routing tables',
        description: 'The routing table is the layer 3 version of the MAC address table.',
        blocks: [
          { type: 'paragraph', text: 'A routing table tells the router which interface to send traffic out of, depending on the destination of the packet.' },
          {
            type: 'bullets', items: [
              'By default, a router lists the networks its own interfaces are in.',
              'On receiving a packet, it looks for a match; on a match it sends the packet out of the matching interface.',
              'Networks not directly connected are not in the table by default, so the router would not know where to send that traffic.',
            ]
          },
        ],
        quickReference: [{ label: 'Routing table', value: 'Network → outgoing interface' }],
      },
      {
        slug: 'static-dynamic-and-default-routes',
        group: 'Routers & Routing',
        title: 'Static, dynamic, and default routes',
        description: 'Routes teach the router about networks that are not directly connected.',
        blocks: [
          { type: 'heading', text: 'Static routes' },
          { type: 'paragraph', text: 'Configured manually on the router. If the path breaks, traffic stops until someone fixes it.' },
          { type: 'heading', text: 'Dynamic routes' },
          { type: 'paragraph', text: 'Routers running OSPF, EIGRP, or BGP communicate with each other, share routing information, and work out the best paths. If one path breaks, they tell each other and switch to the next best path.' },
          { type: 'heading', text: 'Default route' },
          { type: 'paragraph', text: 'If a router finds no match in its routing table, instead of dropping the traffic it forwards it to a destination that might know where it goes — often the ISP.' },
        ],
        quickReference: [
          { label: 'Static', value: 'Manual; no automatic failover' },
          { label: 'Dynamic', value: 'OSPF, EIGRP, BGP; routers share info' },
          { label: 'Default route', value: 'No match → forward to the ISP' },
        ],
      },
      {
        slug: 'dhcp-and-the-dora-process',
        group: 'DHCP & DNS',
        title: 'DHCP and the DORA process',
        description: 'A DHCP server leases IP addresses and other settings so you never configure them by hand.',
        blocks: [
          {
            type: 'bullets', items: [
              'DHCP leases IP addresses to clients.',
              'It can also provide the default gateway and the DNS server.',
              'A device that joins a network first yells out looking for a DHCP server — the first step of the four-step DORA process (Discover, Offer, Request, Acknowledge).',
            ]
          },
        ],
        quickReference: [
          { label: 'DHCP gives', value: 'IP address, default gateway, DNS server' },
          { label: 'DORA', value: 'Discover, Offer, Request, Acknowledge' },
        ],
      },
      {
        slug: 'dns-names-to-ip-addresses',
        group: 'DHCP & DNS',
        title: 'DNS: names to IP addresses',
        description: 'DNS maps domain names to IP addresses because people remember names better than numbers.',
        blocks: [
          { type: 'paragraph', text: 'Typing youtube.com does not tell your PC where to send traffic. DNS maps the name to an IP address.' },
          {
            type: 'bullets', items: [
              'Some DNS records are cached on your computer, but it cannot hold every domain in the world.',
              'On a miss, the PC asks the DNS server it received from DHCP.',
              'If that server does not know, it asks other DNS servers until it finds the answer and returns it.',
              'With the destination IP resolved, the device can wrap the packet with a source IP and destination IP and send it out.',
            ]
          },
        ],
        quickReference: [
          { label: 'DNS', value: 'Domain name → IP address' },
          { label: 'DNS cache', value: 'Locally stored answers' },
        ],
      },
      {
        slug: 'private-and-public-ip-addresses',
        group: 'Private/Public IPs, IPv6 & NAT',
        title: 'Private and public IP addresses',
        description: 'Private ranges are reused by millions of networks and are not globally routable; public addresses are unique.',
        blocks: [
          { type: 'heading', text: 'Private ranges' },
          { type: 'bullets', items: ['10.0.0.0/8 (10.0.0.0 – 10.255.255.255)', '172.16.0.0/12 (172.16.0.0 – 172.31.255.255)', '192.168.0.0/16 (192.168.0.0 – 192.168.255.255)'] },
          { type: 'paragraph', text: 'Millions of homes and offices use the exact same private addresses, with 192.168.1.x being the most common. Private addresses are not globally routable. Public addresses are, and they are the unique ones.' },
        ],
        quickReference: [
          { label: 'Private', value: '10/8, 172.16/12, 192.168/16' },
          { label: 'Public', value: 'Unique, globally routable' },
        ],
      },
      {
        slug: 'ipv4-exhaustion-and-ipv6',
        group: 'Private/Public IPs, IPv6 & NAT',
        title: 'IPv4 exhaustion and IPv6',
        description: 'About 4.3 billion IPv4 addresses cannot cover roughly 30 billion devices; IPv6 is the long-term fix.',
        blocks: [
          { type: 'bullets', items: ['Roughly 30 billion devices exist, but four-octet IPv4 allows only about 4.3 billion addresses.', 'The designers of IPv4 did not expect the internet to grow this large.', 'IPv6 addresses are very long, and there are more of them than grains of sand on the earth.'] },
        ],
        quickReference: [
          { label: 'IPv4', value: '~4.3 billion addresses' },
          { label: 'IPv6', value: 'Vastly larger address space' },
        ],
      },
      {
        slug: 'nat-and-pat',
        group: 'Private/Public IPs, IPv6 & NAT',
        title: 'NAT and PAT',
        description: 'NAT swaps a private source IP for the router public IP; PAT adds a port number so many PCs can share it.',
        blocks: [
          { type: 'heading', text: 'NAT (network address translation)' },
          { type: 'paragraph', text: 'When PC1 wants to reach the internet, it sends traffic to the router (the default gateway). NAT swaps the private source IP for the router public IP.' },
          { type: 'heading', text: 'PAT (port address translation)' },
          { type: 'paragraph', text: 'If five PCs share one public IP, the router needs a way to tell return traffic apart. PAT also assigns a different port number to each connection, so replies can be sent to the right PC.' },
        ],
        quickReference: [
          { label: 'NAT', value: 'Private source IP → router public IP' },
          { label: 'PAT', value: 'NAT + a unique port per connection' },
        ],
      },
      {
        slug: 'ports-and-common-services',
        group: 'Layer 4 — Ports, TCP & UDP',
        title: 'Ports and common services',
        description: 'The IP address is the house number; the port says which application inside the computer the data is for.',
        blocks: [
          { type: 'paragraph', text: 'Layer 3 delivers traffic to the front door of a computer, but that computer runs many applications. The port identifies which one the data is meant for.' },
          { type: 'bullets', items: ['Port 80 — HTTP', 'Port 443 — HTTPS', 'Port 53 — DNS', 'Port 23 — Telnet (used as an example in the ACL section)'] },
        ],
        quickReference: [
          { label: 'IP address', value: 'The house number' },
          { label: 'Port', value: 'Which application is it for' },
        ],
      },
      {
        slug: 'segments',
        group: 'Layer 4 — Ports, TCP & UDP',
        title: 'Segments',
        description: 'Layer 4 wraps a packet into a segment that adds a source port and a destination port.',
        blocks: [
          { type: 'paragraph', text: 'Layer 4 wraps the packet into a segment. Among other things, the segment adds a source port and a destination port.' },
        ],
        quickReference: [{ label: 'Segment', value: 'Packet + source port + destination port' }],
      },
      {
        slug: 'tcp-vs-udp',
        group: 'Layer 4 — Ports, TCP & UDP',
        title: 'TCP vs UDP',
        description: 'TCP is reliable and resends lost data; UDP is unreliable but faster.',
        blocks: [
          { type: 'heading', text: 'TCP' },
          { type: 'paragraph', text: 'Reliable: it resends traffic that gets lost. It is what you want for downloading a large game, where missing a single byte would corrupt it.' },
          { type: 'heading', text: 'UDP' },
          { type: 'paragraph', text: 'Not reliable, but much faster. It suits real-time traffic such as voice calls, where a brief drop in quality matters less than staying in real time.' },
        ],
        quickReference: [
          { label: 'TCP', value: 'Reliable, resends lost data' },
          { label: 'UDP', value: 'Unreliable, faster, real time' },
        ],
      },
      {
        slug: 'access-control-lists',
        group: 'Network Security',
        title: 'Access control lists (ACLs)',
        description: 'An ACL is a list of permit and deny statements checked against each packet from top to bottom.',
        blocks: [
          { type: 'paragraph', text: 'An access control list is a list of permit and deny statements that you place on a router interface. The router checks every incoming packet against the rules from top to bottom.' },
          { type: 'heading', text: 'Example rules' },
          { type: 'bullets', items: ['Deny guest VLAN traffic from entering the HR VLAN.', 'Block all port 23 traffic.', 'Permit everything else.'] },
        ],
        quickReference: [
          { label: 'ACL', value: 'Ordered permit/deny rules on an interface' },
          { label: 'Evaluation', value: 'Top to bottom' },
        ],
      },
      {
        slug: 'firewalls',
        group: 'Network Security',
        title: 'Firewalls',
        description: 'Modern firewalls control and inspect traffic, can prevent intrusions, and can do everything a router can.',
        blocks: [
          {
            type: 'bullets', items: [
              'Act as a firewall and control traffic.',
              'Can act as an intrusion prevention system: spot intrusions and prevent them.',
              'Can also be routers and do NAT, with added security.',
              'Placed on the exterior of the network; they track sessions and control traffic going into and out of the network.',
            ]
          },
          { type: 'paragraph', text: 'Firewalls are complicated enough to deserve a video of their own; for now, think of one as the device at the network edge that tracks sessions.' },
        ],
        quickReference: [
          { label: 'Placement', value: 'Exterior of the network' },
          { label: 'Tracks', value: 'Sessions in and out' },
        ],
      }
    ],
  },
  {
    slug: 'labs',
    number: '11',
    title: 'LABS',
    wide: true,
    icon: 'terminal', // or 'brackets', 'layers', etc. based on your iconMap
    description: 'Hands-on practice labs for switching, routing, and network configuration.',
    subtopics: [
      {
        slug: 'static-routing-lab-1',
        title: 'Static Routing Lab 1',
        group: 'Routing Labs',
        description:
          'Bring up a three-router chain from a factory-fresh state, then use static routes to make all six PCs reach each other.',
        blocks: [
          { type: 'heading', text: 'Scenario' },
          {
            type: 'paragraph',
            text:
              'Three branch offices are connected in a line: R1 ↔ R2 ↔ R3. Each office has a switch and two PCs on its own LAN. Every device starts in its factory state: router interfaces are shut down with no IP addresses, and the PCs have no IP configuration. There is no routing protocol, so each router only knows the networks attached to it until you tell it more.'
          },

          { type: 'heading', text: 'Addressing Plan' },
          {
            type: 'bullets',
            items: [
              'R1–R2 backbone: 192.168.4.0/24 (R1 e0/0 = .1, R2 e0/0 = .2)',
              'R2–R3 backbone: 192.168.5.0/24 (R2 e0/1 = .2, R3 e0/0 = .3)',
              'R1 LAN: 192.168.1.0/24 on e0/1, with the router at .100 (VPC7 = .1, VPC8 = .2)',
              'R2 LAN: 192.168.2.0/24 on e0/2, with the router at .100 (VPC9 = .1, VPC10 = .2)',
              'R3 LAN: 192.168.3.0/24 on e0/1, with the router at .100 (VPC11 = .1, VPC12 = .2)',
              'Every PC uses its LAN router (.100) as its default gateway.',
            ]
          },

          { type: 'heading', text: 'Objectives' },
          {
            type: 'bullets',
            items: [
              'Address every router interface and every PC according to the plan above.',
              'Enable the router interfaces and confirm they are up/up with show ip interface brief.',
              'Add static routes so every PC can ping every other PC. Watch the Ping matrix turn green.',
              'Break something on purpose: delete one return route, then compare a ping timeout with a "Destination unreachable" reply.',
              'Save with copy running-config startup-config, then test with reload.',
            ]
          },

          { type: 'heading', text: 'Think Before You Type' },
          {
            type: 'paragraph',
            text:
              'A router can only forward to networks in its routing table. Count the networks each router is not directly connected to: R1 and R3 are each missing three, and R2 is missing two. A ping needs a working path in both directions, so a missing return route on any router will make it fail even if the outbound path is perfect.'
          },

          { type: 'heading', text: 'Verification' },
          {
            type: 'bullets',
            items: [
              'show ip interface brief: every interface should be up/up.',
              'show ip route: look for C and L entries (connected) and S entries (static).',
              'ping from a PC to its own gateway first, then to the next LAN, then to the far end.',
              'trace from VPC7 to VPC12 to see each hop along the path.',
            ]
          },
        ],
        quickReference: [
          { label: 'R1 LAN', value: '192.168.1.0/24 (GW .100)' },
          { label: 'R2 LAN', value: '192.168.2.0/24 (GW .100)' },
          { label: 'R3 LAN', value: '192.168.3.0/24 (GW .100)' },
          { label: 'R1–R2 Link', value: '192.168.4.0/24 (.1 ↔ .2)' },
          { label: 'R2–R3 Link', value: '192.168.5.0/24 (.2 ↔ .3)' },
          { label: 'Static route', value: 'ip route <network> <mask> <next-hop>' },
          { label: 'PC address', value: 'ip <addr>/24 <gateway>' },
          { label: 'Save (router)', value: 'copy running-config startup-config' },
        ],
      },
      {
        slug: 'asymmetric-routing-lab-2',
        title: 'Asymmetric Routing Lab 2',
        group: 'Routing Labs',
        description:
          'Build a four-router ring from a factory-fresh state, then use static routes so a request travels one way around the ring and the reply returns the other way.',
        blocks: [
          { type: 'heading', text: 'Scenario' },
          {
            type: 'paragraph',
            text:
              'Four sites form a ring: R1 ↔ R2 ↔ R3 ↔ R4 ↔ R1. Each site has a switch and one PC on its own LAN. Every device starts in its factory state: router interfaces are shut down with no IP addresses, and the PCs have no IP configuration. There is no routing protocol, so every path through the ring is one you create with static routes.'
          },

          { type: 'heading', text: 'Addressing Plan' },
          {
            type: 'bullets',
            items: [
              'Router links use 10.10.10.XX/30: R1–R2 is .0 (R1 .1, R2 .2), R2–R3 is .4 (R2 .5, R3 .6), R3–R4 is .8 (R3 .9, R4 .10) and R4–R1 is .12 (R4 .13, R1 .14).',
              'R1 LAN: 192.168.10.0/26 on e0/2, with the router at .1 (VPC9 = .10)',
              'R2 LAN: 192.168.10.64/26 on e0/2, with the router at .65 (VPC10 = .74)',
              'R3 LAN: 192.168.10.128/26 on e0/2, with the router at .129 (VPC11 = .138)',
              'R4 LAN: 192.168.10.192/26 on e0/2, with the router at .193 (VPC12 = .202)',
              'Every PC uses its LAN router as its default gateway.',
            ]
          },

          { type: 'heading', text: 'Objectives' },
          {
            type: 'bullets',
            items: [
              'Address every router interface and every PC according to the plan above.',
              'Enable the router interfaces and confirm they are up/up with show ip interface brief.',
              'Add static routes so every PC can ping every other PC.',
              'Make VPC9 → VPC11 travel R1 → R2 → R3, and the reply VPC11 → VPC9 travel R3 → R4 → R1.',
              'Run trace in both directions and compare the hops.',
              'Break something on purpose: delete R4\'s route to 192.168.10.0/26 and see which direction fails.',
              'Save with copy running-config startup-config, then test with reload.',
            ]
          },

          { type: 'heading', text: 'Think Before You Type' },
          {
            type: 'paragraph',
            text:
              'Static routes are stateless. A router only decides where to send the next packet, and nothing makes a reply retrace the request. Each router needs a route to the three LANs it does not own, and for each one you choose the next hop. Pick the neighbour on the side of the ring you want the traffic to use. Choosing a different next hop for the same pair of LANs on each end is what makes the path asymmetric.'
          },

          { type: 'heading', text: 'Verification' },
          {
            type: 'bullets',
            items: [
              'show ip interface brief: every interface should be up/up.',
              'show ip route static: each router should list exactly three S routes.',
              'ping from each PC to its own gateway first, then to the other LANs.',
              'trace from VPC9 to VPC11 should pass through R2 (10.10.10.2).',
              'trace from VPC11 to VPC9 should pass through R4 (10.10.10.10) instead.',
            ]
          },
        ],
        quickReference: [
          { label: 'R1 LAN', value: '192.168.10.0/26 (GW .1)' },
          { label: 'R2 LAN', value: '192.168.10.64/26 (GW .65)' },
          { label: 'R3 LAN', value: '192.168.10.128/26 (GW .129)' },
          { label: 'R4 LAN', value: '192.168.10.192/26 (GW .193)' },
          { label: 'Router links', value: '10.10.10.0, .4, .8, .12 (/30)' },
          { label: 'LAN mask', value: '/26 = 255.255.255.192' },
          { label: 'Static route', value: 'ip route <network> <mask> <next-hop>' },
          { label: 'Trace (PC)', value: 'trace <ip>' },
        ],
      },
      {
        slug: 'asymmetric-routing-lab-3',
        title: 'Asymmetric Routing Lab 3',
        group: 'Routing Labs',
        description:
          'Extend the four-router ring with two stub routers that use default routes, then steer requests and replies along different paths.',
        blocks: [
          { type: 'heading', text: 'Scenario' },
          {
            type: 'paragraph',
            text:
              'Four core routers form a ring (R1 ↔ R2 ↔ R3 ↔ R4 ↔ R1). R5 hangs off R1 and R6 hangs off R3, each with its own LAN. Every device starts in its factory state: router interfaces are shut down with no IP addresses, and the PCs have no IP configuration. The core routers need specific static routes, while R5 and R6 only have one way out and can use a default route.'
          },

          { type: 'heading', text: 'Addressing Plan' },
          {
            type: 'bullets',
            items: [
              'Router links use 10.10.10.XX/30: R1–R2 .0, R2–R3 .4, R3–R4 .8, R4–R1 .12, R1–R5 .16 (R1 .17, R5 .18) and R3–R6 .20 (R3 .21, R6 .22).',
              'R1 LAN: 192.168.10.0/26 on e0/3, router .1, VPC13 .2',
              'R2 LAN: 192.168.10.64/26 on e0/2, router .65, VPC14 .66',
              'R3 LAN: 192.168.10.128/26 on e0/3, router .129, VPC15 .130',
              'R4 LAN: 192.168.10.192/26 on e0/2, router .193, VPC16 .194',
              'R5 LAN: 192.168.20.0/26 on e0/1, router .1, VPC17 .2',
              'R6 LAN: 192.168.20.64/26 on e0/1, router .65, VPC18 .66',
              'Every PC uses its LAN router as its default gateway.',
            ]
          },

          { type: 'heading', text: 'Objectives' },
          {
            type: 'bullets',
            items: [
              'Address every router interface and every PC according to the plan above.',
              'Enable the router interfaces and confirm they are up/up with show ip interface brief.',
              'Add specific static routes on R1–R4 so every LAN is reachable.',
              'Make VPC13 → VPC15 travel R1 → R2 → R3, and the reply travel R3 → R4 → R1.',
              'Give R5 and R6 a single default route each, and check the "Gateway of last resort" in show ip route.',
              'Run trace in both directions for VPC13 ↔ VPC15 and VPC17 ↔ VPC15, and compare them with VPC13 ↔ VPC18.',
              'Break something on purpose: delete R5\'s default route and see which destinations VPC17 can still reach.',
              'Save with copy running-config startup-config, then test with reload.',
            ]
          },

          { type: 'heading', text: 'Think Before You Type' },
          {
            type: 'paragraph',
            text:
              'A default route says "send anything I don\'t know about to this neighbour". That is only safe on a stub router, where there is just one neighbour to choose. R1 and R3 are different: each has two ways to reach the far side of the ring, so they need specific routes to say which one to use. Check each pair of LANs in both directions, because the request and the reply are chosen by different routers.'
          },

          { type: 'heading', text: 'Verification' },
          {
            type: 'bullets',
            items: [
              'show ip interface brief: every interface in use should be up/up.',
              'show ip route static: R1–R4 should list S routes, and R5 and R6 should show a single S* default.',
              'ping from each PC to its own gateway first, then to the other LANs.',
              'trace from VPC13 to VPC15 should pass through R2 (10.10.10.2).',
              'trace from VPC15 to VPC13 should pass through R4 (10.10.10.10) instead.',
            ]
          },
        ],
        quickReference: [
          { label: 'Ring LANs', value: '192.168.10.0, .64, .128, .192 (/26)' },
          { label: 'Stub LANs', value: '192.168.20.0 and .64 (/26)' },
          { label: 'Router links', value: '10.10.10.0, .4, .8, .12, .16, .20 (/30)' },
          { label: 'R5 default', value: 'ip route 0.0.0.0 0.0.0.0 10.10.10.17' },
          { label: 'R6 default', value: 'ip route 0.0.0.0 0.0.0.0 10.10.10.21' },
          { label: 'LAN mask', value: '/26 = 255.255.255.192' },
          { label: 'Static route', value: 'ip route <network> <mask> <next-hop>' },
          { label: 'Trace (PC)', value: 'trace <ip>' },
        ],
      },
      {
        slug: 'rip-v1-lab',
        title: 'RIP v1 Lab',
        group: 'Routing Labs',
        description:
          'Build a five-router ring from a factory-fresh state and let RIP version 1 learn every route, with no static routes.',
        blocks: [
          { type: 'heading', text: 'Scenario' },
          {
            type: 'paragraph',
            text:
              'Five sites form a ring: R1 ↔ R2 ↔ R3 ↔ R4 ↔ R5 ↔ R1. Each site has a switch and one PC on its own LAN. Every device starts in its factory state: router interfaces are shut down with no IP addresses, and the PCs have no IP configuration. Instead of writing static routes, you will turn on RIP so the routers tell each other which networks they can reach.'
          },

          { type: 'heading', text: 'Addressing Plan' },
          {
            type: 'bullets',
            items: [
              'Router links: R1–R2 192.168.10.0/24, R2–R3 192.168.20.0/24, R3–R4 192.168.30.0/24, R4–R5 192.168.40.0/24, R5–R1 192.168.50.0/24.',
              'On each link the addresses match the diagram: R1 uses .1, R2 .2, R3 .3, R4 .4 and R5 .5. R1 uses .1 on both of its links.',
              'LANs: R1 192.168.1.0/24, R2 192.168.2.0/24, R3 192.168.3.0/24, R4 192.168.4.0/24, R5 192.168.5.0/24, all on e0/2.',
              'Each router uses .1 on its LAN and each PC uses .10, with the router as its default gateway.',
            ]
          },

          { type: 'heading', text: 'Objectives' },
          {
            type: 'bullets',
            items: [
              'Address every router interface and every PC according to the plan above.',
              'Enable the router interfaces and confirm they are up/up with show ip interface brief.',
              'Enable RIP on every router and advertise each directly connected network. Use no static routes.',
              'Verify with show ip route rip and show ip protocols. Each router should learn 7 remote networks.',
              'Make every PC ping every other PC.',
              'Find the one network on each router that has two equal-cost paths.',
              'Break something on purpose: shut down the R2–R3 link and watch the routing tables on R1 and R4 change.',
              'Save with copy running-config startup-config, then test with reload.',
            ]
          },

          { type: 'heading', text: 'Think Before You Type' },
          {
            type: 'paragraph',
            text:
              'RIP version 1 is classful: it sends no subnet masks, so every network in this lab is a /24 on purpose. A router advertises only the networks you list under router rip, so a missing network statement hides that network from everyone else. The metric is the hop count, and the best route is the one with the fewest routers to cross. Count the hops both ways around the ring for each network and find the one that ties.'
          },

          { type: 'heading', text: 'Verification' },
          {
            type: 'bullets',
            items: [
              'show ip interface brief: every interface in use should be up/up.',
              'show ip route rip: routes start with R and show [120/hops], where 120 is the administrative distance.',
              'show ip protocols: lists the networks RIP is advertising and the neighbours it has heard from.',
              'ping from each PC to its own gateway first, then to the other LANs.',
              'trace from VPC11 to VPC13 to see the hops RIP chose.',
            ]
          },
        ],
        quickReference: [
          { label: 'Router links', value: '192.168.10.0, .20.0, .30.0, .40.0, .50.0 (/24)' },
          { label: 'LANs', value: '192.168.1.0 to 192.168.5.0 (/24)' },
          { label: 'Enable RIP', value: 'router rip' },
          { label: 'Advertise', value: 'network <classful network>' },
          { label: 'RIP routes', value: 'show ip route rip' },
          { label: 'RIP status', value: 'show ip protocols' },
          { label: 'Metric / AD', value: 'hop count (max 15) / 120' },
          { label: 'Trace (PC)', value: 'trace <ip>' },
        ],
      },
      {
        slug: 'rip-v2-lab',
        title: 'RIP v2 Lab',
        group: 'Routing Labs',
        description:
          'Build a five-router ring with mixed /30 and /27 subnets and let RIP version 2 learn every route, with no static routes.',
        blocks: [
          { type: 'heading', text: 'Scenario' },
          {
            type: 'paragraph',
            text:
              'Five sites form a ring: R1 ↔ R2 ↔ R3 ↔ R4 ↔ R5 ↔ R1. Each site has a switch and one PC on its own LAN. Every device starts in its factory state: router interfaces are shut down with no IP addresses, and the PCs have no IP configuration. The router links are small /30 subnets and the LANs are /27 subnets, so this time the routing protocol has to carry subnet masks.'
          },

          { type: 'heading', text: 'Addressing Plan' },
          {
            type: 'bullets',
            items: [
              'Router links (10.10.10.XX/30): R1–R2 .0, R2–R3 .4, R3–R4 .8, R4–R5 .12, R5–R1 .16. Each router takes the addresses shown in the diagram.',
              'LANs (192.168.10.XX/27): R1 .0, R2 .32, R3 .64, R4 .96, R5 .128, all on e0/2.',
              'Each router uses the first usable address of its LAN: .1, .33, .65, .97 and .129.',
              'PCs: VPC11 .10, VPC12 .40, VPC13 .70, VPC14 .100 and VPC15 .140, each with its LAN router as the default gateway.',
            ]
          },

          { type: 'heading', text: 'Objectives' },
          {
            type: 'bullets',
            items: [
              'Address every router interface and every PC according to the plan above.',
              'Enable the router interfaces and confirm they are up/up with show ip interface brief.',
              'Enable RIP version 2 on every router and advertise the two classful networks. Use no static routes.',
              'Turn off automatic summarisation, then verify with show ip route rip and show ip protocols. Each router should learn 7 remote networks.',
              'Make every PC ping every other PC.',
              'Find the one router link on each router that has two equal-cost paths.',
              'Break something on purpose: shut down the R2–R3 link and watch the routing tables on R1 and R4 change.',
              'Experiment: turn automatic summarisation back on at R3 only and compare what R2 and R4 learn from it.',
              'Save with copy running-config startup-config, then test with reload.',
            ]
          },

          { type: 'heading', text: 'Think Before You Type' },
          {
            type: 'paragraph',
            text:
              'RIP version 1 would not work here, because it sends no masks and could not tell a /30 from a /27. Version 2 includes the mask with every route. RIP also groups subnets by their classful network when it advertises them, which is called automatic summarisation. With two classful networks in play (10.0.0.0 and 192.168.10.0), decide whether you want that behaviour or not, and look for the command that controls it.'
          },

          { type: 'heading', text: 'Verification' },
          {
            type: 'bullets',
            items: [
              'show ip interface brief: every interface in use should be up/up.',
              'show ip route rip: routes start with R, show [120/hops] and keep their /30 or /27 mask.',
              'show ip protocols: shows RIP version 2, automatic summarisation, the networks advertised and the neighbours heard from.',
              'ping from each PC to its own gateway first, then to the other LANs.',
              'trace from VPC11 to VPC13 to see the hops RIP chose.',
            ]
          },
        ],
        quickReference: [
          { label: 'Router links', value: '10.10.10.0, .4, .8, .12, .16 (/30)' },
          { label: 'LANs', value: '192.168.10.0, .32, .64, .96, .128 (/27)' },
          { label: 'Enable RIPv2', value: 'router rip → version 2' },
          { label: 'Advertise', value: 'network <classful network>' },
          { label: 'No summary', value: 'no auto-summary' },
          { label: 'RIP routes', value: 'show ip route rip' },
          { label: 'Masks', value: '/30 = 255.255.255.252, /27 = 255.255.255.224' },
          { label: 'Trace (PC)', value: 'trace <ip>' },
        ],
      },
      {
        slug: 'eigrp-lab',
        title: 'EIGRP 100 Lab',
        group: 'Routing Labs',
        description:
          'Bring up an eight-router network with two shared segments and let EIGRP learn every route, including loopbacks and equal-cost paths.',
        blocks: [
          { type: 'heading', text: 'Scenario' },
          {
            type: 'paragraph',
            text:
              'Eight routers share a campus network. R3, R4, R5 and R6 sit on one shared segment (150.10.7.0/24) and are also joined by direct links. R1 and R2 hang off R3, and R6 shares a second segment (150.10.8.0/24) with R7 and R8. Every device starts in its factory state: interfaces are shut down with no IP addresses and there is no routing protocol. Each router also gets four loopback interfaces to act as test destinations.'
          },

          { type: 'heading', text: 'Addressing Plan' },
          {
            type: 'bullets',
            items: [
              'Router links (150.10.XX.0/24): R1–R3 is 1.0, R2–R3 is 2.0, R3–R4 is 3.0, R4–R6 is 4.0, R3–R5 is 5.0 and R5–R6 is 6.0.',
              'Shared segment 7.0 (through SW9): R3 .3, R4 .4, R5 .5 and R6 .6.',
              'Shared segment 8.0 (through SW10): R6 .6, R7 .7 and R8 .8.',
              'On every link the last octet is the router number, as shown in the diagram.',
              'Loopback0 to Loopback3 on router N use N.N.N.1 to N.N.N.4 with a 255.255.255.255 mask.',
            ]
          },

          { type: 'heading', text: 'Objectives' },
          {
            type: 'bullets',
            items: [
              'Address every Ethernet interface and create the four loopbacks on every router.',
              'Enable the router interfaces and confirm they are up/up with show ip interface brief.',
              'Enable EIGRP 100 on every router, set the router ID to the first loopback, and advertise each interface with a wildcard mask.',
              'Check the neighbour tables. R3 and R6 should each show 7 neighbours. Work out why.',
              'Read the topology table and the EIGRP routes, and explain the metrics.',
              'Ping and trace from R1 to a loopback on R8, then find the routes with more than one equal-cost next hop.',
              'Break something on purpose: shut down R3\'s link to the 7.0 segment and compare R1\'s metric to 150.10.8.0.',
              'Save with copy running-config startup-config, then test with reload.',
            ]
          },

          { type: 'heading', text: 'Think Before You Type' },
          {
            type: 'paragraph',
            text:
              'EIGRP uses a wildcard mask in its network statement, which is the inverse of a subnet mask. A loopback with a /32 mask needs an exact match, while a /24 link needs the host bits left open. A router also forms a separate neighbour for every other router it can reach on each interface, so a shared segment gives a router several neighbours on one port. The best path is the one with the lowest metric, and any other path with the same metric is installed alongside it.'
          },

          { type: 'heading', text: 'Verification' },
          {
            type: 'bullets',
            items: [
              'show ip interface brief: every interface in use should be up/up.',
              'show ip eigrp neighbors: lists every neighbour with its interface.',
              'show ip eigrp topology: shows the successors and the metric for each network.',
              'show ip route eigrp: routes start with D and show [90/metric].',
              'ping and trace from R1 to 8.8.8.1 through 8.8.8.4.',
            ]
          },
        ],
        quickReference: [
          { label: 'Links', value: '150.10.1.0 to 150.10.8.0 (/24)' },
          { label: 'Loopbacks', value: 'N.N.N.1–4/32 on router N' },
          { label: 'Enable EIGRP', value: 'router eigrp 100' },
          { label: 'Advertise', value: 'network <ip> <wildcard>' },
          { label: 'Router ID', value: 'eigrp router-id <ip>' },
          { label: 'Neighbours', value: 'show ip eigrp neighbors' },
          { label: 'Topology', value: 'show ip eigrp topology' },
          { label: 'Metric / AD', value: 'bandwidth + delay / 90' },
        ],
      },
      {
        slug: 'ospf-lab',
        title: 'OSPF 1024 Lab',
        group: 'Routing Labs',
        description:
          'Bring up an eight-router multi-area OSPF network with loopbacks, two area border routers, and a controlled election that leaves exactly one DR and one BDR on each of the two shared segments.',
        blocks: [
          { type: 'heading', text: 'Scenario' },
          {
            type: 'paragraph',
            text:
              'Eight routers share a campus network split into four OSPF areas. R3, R4, R5 and R6 form the backbone (area 0) and sit on one shared segment (200.10.7.0/24) as well as being joined by direct links. R1 hangs off R3 in area 10, R2 hangs off R3 in area 20, and R6 shares a second segment (200.10.8.0/24) with R7 and R8 in area 30. R3 and R6 are the area border routers. The six direct links hold only two routers each, so they run as point-to-point and elect nothing. Only the two shared segments elect a DR and a BDR, giving two of each in the whole network. Every device starts in its factory state: interfaces are shut down with no IP addresses and there is no routing protocol. Each router also gets four loopback interfaces to act as test destinations.'
          },

          { type: 'heading', text: 'Addressing Plan' },
          {
            type: 'bullets',
            items: [
              'Router links (200.10.XX.0/24): R1–R3 is 1.0, R2–R3 is 2.0, R3–R4 is 3.0, R4–R6 is 4.0, R3–R5 is 5.0 and R5–R6 is 6.0.',
              'Shared segment 7.0 (through SW9): R3 .3, R4 .4, R5 .5 and R6 .6.',
              'Shared segment 8.0 (through SW10): R6 .6, R7 .7 and R8 .8.',
              'On every link the last octet is the router number, as shown in the diagram.',
              'Loopback0 to Loopback3 on router N use N.N.N.1 to N.N.N.4 with a 255.255.255.255 mask.',
              'Areas: 1.0 is area 10, 2.0 is area 20, 3.0 to 7.0 are area 0, and 8.0 is area 30. Each router puts its loopbacks in its own area (R3 and R6 use area 0).',
              'DR and BDR plan: on 7.0 R4 is the DR and R6 the BDR (R3 and R5 never elected). On 8.0 R6 is the DR and R7 the BDR (R8 never elected).',
            ]
          },

          { type: 'heading', text: 'Objectives' },
          {
            type: 'bullets',
            items: [
              'Address every Ethernet interface and create the four loopbacks on every router.',
              'Enable the router interfaces and confirm they are up/up with show ip interface brief.',
              'Enable OSPF process 1 on every router, set the router ID to the first loopback, and advertise each network with a wildcard mask in the correct area.',
              'On the six two-router links (1.0 to 6.0) set ip ospf network point-to-point on both ends, so no DR or BDR is elected there.',
              'Check the neighbour tables. R3 and R6 should each show 7 neighbours. Work out why.',
              'On 7.0 find which neighbours are FULL and which stay in 2WAY, and explain the difference.',
              'Set ip ospf priority so that on 7.0 R4 is the DR and R6 the BDR, and on 8.0 R6 is the DR and R7 the BDR. R3, R5 and R8 must never be elected (priority 0).',
              'Read show ip ospf interface on R4, R6, R7 and R8, and match the State, DR and BDR fields to your plan. Confirm the whole network has exactly 2 DRs and 2 BDRs.',
              'Run show ip ospf on R3 and R6 and confirm they are area border routers. On R1, find the routes marked O IA.',
              'Ping and trace from R1 to a loopback on R8 (8.8.8.1), and read R1\'s OSPF routes.',
              'Break something on purpose: shut down R4\'s e0/0 and watch the 7.0 segment elect a new DR.',
              'Save with copy running-config startup-config, then test with reload.',
            ]
          },

          { type: 'heading', text: 'Think Before You Type' },
          {
            type: 'paragraph',
            text:
              'OSPF uses a wildcard mask in its network statement, which is the inverse of a subnet mask, and each statement must name the area the interface belongs to. A link such as 200.10.1.0/24 needs the host bits left open (0.0.0.255), and four loopbacks with /32 masks can be matched in one line with a wildcard like 0.0.0.7. A router with interfaces in more than one area is an area border router, and routes it passes between areas appear as O IA in the other area. On Ethernet every link is a broadcast network by default, so even a link with only two routers elects a DR and a BDR. Setting ip ospf network point-to-point removes the election, but it must be set on both ends and only suits links with exactly two routers. On a shared segment the highest priority wins, with the highest router ID as the tie-breaker, and a priority of 0 means the router can never be elected. The election does not preempt, so you may need clear ip ospf process after changing priorities. Routers that are neither DR nor BDR (DROTHER) form a full adjacency only with the DR and BDR, and stay in 2WAY with each other. A router shows one neighbour entry per interface, so a neighbour reachable over two links appears twice.'
          },

          { type: 'heading', text: 'Verification' },
          {
            type: 'bullets',
            items: [
              'show ip interface brief: every interface in use should be up/up.',
              'show ip ospf neighbor: lists every neighbour with its state and role. Point-to-point links show FULL/  -, and the shared segments show FULL/DR, FULL/BDR or 2WAY/DROTHER.',
              'show ip ospf interface e0/0: shows the area, network type, state, priority, DR and BDR of that interface.',
              'show ip ospf: on R3 and R6 it should list more than one area.',
              'show ip route ospf: routes start with O (same area) or O IA (other area) and show [110/cost].',
              'ping and trace from R1 to 8.8.8.1 through 8.8.8.4.',
            ]
          },
        ],
        quickReference: [
          { label: 'Links', value: '200.10.1.0 to 200.10.8.0 (/24)' },
          { label: 'Loopbacks', value: 'N.N.N.1–4/32 on router N' },
          { label: 'Areas', value: '10 (R1), 20 (R2), 0 (R3–R6), 30 (R7, R8)' },
          { label: 'Enable OSPF', value: 'router ospf 1' },
          { label: 'Advertise', value: 'network <ip> <wildcard> area <n>' },
          { label: 'Router ID', value: 'router-id <ip>' },
          { label: 'No election', value: 'ip ospf network point-to-point' },
          { label: 'Priority', value: 'ip ospf priority <0-255>' },
          { label: 'Neighbours', value: 'show ip ospf neighbor' },
          { label: 'Metric / AD', value: 'cost (bandwidth-based) / 110' },
        ],
      },
      {
        slug: 'access-port-lab',
        title: 'Access Port Lab (Intra-VLAN)',
        group: 'Switching Labs',
        description:
          'Build a three-switch network with four VLANs using only access ports. No trunks and no router are used, so each VLAN gets its own cable between the switches and only hosts in the same VLAN can communicate.',
        blocks: [
          { type: 'heading', text: 'Scenario' },
          {
            type: 'paragraph',
            text:
              'Three switches (SW1, SW2 and SW3) are stacked in a line, with four hosts on each switch, one in each of four departments: HR (VLAN 10), IT (VLAN 20), Marketing (VLAN 30) and Management (VLAN 40). SW1 connects to SW2 and SW2 connects to SW3 with four parallel cables each, and each cable is labelled with the VLAN it must carry (10, 20, 30, 40). The company policy is that trunking is not allowed, so every port on every switch, including the switch-to-switch ports, must be an access port. There is no router, so the departments are completely isolated from each other and only same-VLAN (intra-VLAN) communication is expected. Every device starts in its factory state: no VLANs have been created, all ports sit in VLAN 1, and the VPCs have no IP addresses.'
          },

          { type: 'heading', text: 'Addressing Plan' },
          {
            type: 'bullets',
            items: [
              'VLAN 10 (HR) uses 192.168.10.0/24: VPC4 .1, VPC8 .2 and VPC12 .3.',
              'VLAN 20 (IT) uses 192.168.20.0/24: VPC5 .1, VPC9 .2 and VPC14 .3.',
              'VLAN 30 (Marketing) uses 192.168.30.0/24: VPC6 .1, VPC10 .2 and VPC13 .3.',
              'VLAN 40 (Management) uses 192.168.40.0/24: VPC7 .1, VPC11 .2 and VPC15 .3.',
              'The last octet follows the switch the host is on: .1 on SW1, .2 on SW2 and .3 on SW3.',
              'The VPCs use a /24 mask and no default gateway, because there is no router.',
              'SW1 to SW2 links: VLAN 10 on e1/3–e2/0, VLAN 20 on e1/2–e1/3, VLAN 30 on e1/1–e1/2 and VLAN 40 on e0/1–e0/1.',
              'SW2 to SW3 links: VLAN 10 on e2/3–e1/3, VLAN 20 on e2/2–e1/2, VLAN 30 on e2/1–e1/1 and VLAN 40 on e0/0–e0/0.',
            ]
          },

          { type: 'heading', text: 'Objectives' },
          {
            type: 'bullets',
            items: [
              'Create VLANs 10, 20, 30 and 40 with names on all three switches.',
              'Put every VPC-facing port into its VLAN with switchport mode access and switchport access vlan.',
              'Configure the switch-to-switch ports as access ports too, one VLAN per link, matching the number written on each cable. Do not use trunk mode anywhere.',
              'Bring all used ports up with no shutdown.',
              'Give every VPC an IP address from its VLAN subnet and confirm it with show ip.',
              'Verify with show vlan brief and show interfaces status that each port belongs to exactly one VLAN.',
              'Ping between hosts of the same VLAN on different switches, for example VPC4 to VPC8 and VPC12. All should succeed.',
              'Ping between hosts of different VLANs, for example VPC4 to VPC5. All should fail. Explain why.',
              'Break something on purpose: shut down the VLAN 20 link between SW1 and SW2 and see which pings stop.',
              'Save with copy running-config startup-config, then test with reload.',
            ]
          },

          { type: 'heading', text: 'Think Before You Type' },
          {
            type: 'paragraph',
            text:
              'An access port belongs to exactly one VLAN and sends and receives frames without a VLAN tag, so it can carry only that VLAN. A trunk is what normally lets many VLANs share one cable, but this lab forbids trunks, so the switch-to-switch cables each have to be dedicated to one VLAN. That is why four VLANs need four cables between each pair of switches. VLANs are local to each switch, so VLAN 10 must be created on SW1, SW2 and SW3, and the two ends of every link must be put in the same VLAN or the traffic will not cross. Frames of VLAN 10 from VPC4 reach VPC12 by travelling VLAN 10 access port, VLAN 10 link, SW2, VLAN 10 link, and then the VLAN 10 access port on SW3. Because there is no router, nothing can move traffic from one VLAN to another, so hosts in different VLANs are isolated even though they sit on the same physical switches. With one cable per VLAN there is also no loop, so spanning tree has nothing to block.'
          },

          { type: 'heading', text: 'Verification' },
          {
            type: 'bullets',
            items: [
              'show vlan brief: VLANs 10, 20, 30 and 40 are listed with their ports, and each port appears under exactly one VLAN.',
              'show interfaces status: used ports show connected, the correct VLAN number and no trunk.',
              'show interfaces e0/3 switchport: Administrative Mode and Operational Mode should both be static access.',
              'show running-config: no port contains switchport mode trunk.',
              'show ip on each VPC: the address and mask match its VLAN subnet.',
              'ping: works inside a VLAN across switches and times out between different VLANs.',
            ]
          },
        ],
        quickReference: [
          { label: 'VLANs', value: '10 HR, 20 IT, 30 Marketing, 40 Management' },
          { label: 'Subnets', value: '192.168.10.0 to 192.168.40.0 (/24)' },
          { label: 'Create VLAN', value: 'vlan <id> then name <text>' },
          { label: 'Access port', value: 'switchport mode access' },
          { label: 'Assign VLAN', value: 'switchport access vlan <id>' },
          { label: 'Enable port', value: 'no shutdown' },
          { label: 'Show VLANs', value: 'show vlan brief' },
          { label: 'Port status', value: 'show interfaces status' },
          { label: 'VPC address', value: 'ip <address>/24' },
          { label: 'Trunks', value: 'none, one access link per VLAN' },
        ],
      },
      {
        slug: 'trunk-lab',
        title: 'Manual Trunking Lab',
        group: 'Switching Labs',
        description:
          'Build a three-switch network with four VLANs and configure the switch-to-switch links as manual 802.1Q trunks. One cable per link carries every VLAN, and with no router only hosts in the same VLAN can communicate.',
        blocks: [
          { type: 'heading', text: 'Scenario' },
          {
            type: 'paragraph',
            text:
              'Three switches (SW1, SW2 and SW3) are connected in a line with a single cable between each pair: SW1 e0/1 to SW2 e0/1, and SW2 e0/0 to SW3 e0/0. Each switch has four hosts, one in each of four departments: HR (VLAN 10), IT (VLAN 20), Marketing (VLAN 30) and Management (VLAN 40). The hosts must reach the other hosts of their own department on the other switches, so each cable has to carry all four VLANs at once. Both inter-switch ports are configured as trunks by hand, rather than leaving them to dynamic negotiation. There is no router, so the departments stay isolated from each other and only same-VLAN (intra-VLAN) communication is expected. Every device starts in its factory state: no VLANs have been created, all ports sit in VLAN 1, and the VPCs have no IP addresses.'
          },

          { type: 'heading', text: 'Addressing Plan' },
          {
            type: 'bullets',
            items: [
              'VLAN 10 (HR) uses 192.168.10.0/24: VPC4 .1, VPC8 .2 and VPC12 .3.',
              'VLAN 20 (IT) uses 192.168.20.0/24: VPC5 .1, VPC9 .2 and VPC14 .3.',
              'VLAN 30 (Marketing) uses 192.168.30.0/24: VPC6 .1, VPC10 .2 and VPC13 .3.',
              'VLAN 40 (Management) uses 192.168.40.0/24: VPC7 .1, VPC11 .2 and VPC15 .3.',
              'The last octet follows the switch the host is on: .1 on SW1, .2 on SW2 and .3 on SW3.',
              'The VPCs use a /24 mask and no default gateway, because there is no router.',
              'Host ports: SW1 e0/3 VLAN 10, e1/0 VLAN 20, e0/0 VLAN 30, e0/2 VLAN 40. SW2 e0/2 VLAN 10, e0/3 VLAN 20, e1/0 VLAN 30, e1/1 VLAN 40. SW3 e0/1 VLAN 10, e0/2 VLAN 20, e0/3 VLAN 30, e1/0 VLAN 40.',
              'Trunk ports: SW1 e0/1 to SW2 e0/1, and SW2 e0/0 to SW3 e0/0.',
            ]
          },

          { type: 'heading', text: 'Objectives' },
          {
            type: 'bullets',
            items: [
              'Create VLANs 10, 20, 30 and 40 with names on all three switches.',
              'Put every VPC-facing port into its VLAN with switchport mode access and switchport access vlan.',
              'Configure the two inter-switch links as trunks on both ends with switchport trunk encapsulation dot1q and switchport mode trunk.',
              'Limit each trunk to the four VLANs in use with switchport trunk allowed vlan 10,20,30,40.',
              'Bring all used ports up with no shutdown.',
              'Give every VPC an IP address from its VLAN subnet and confirm it with show ip.',
              'Verify the trunks with show interfaces trunk and the VLAN membership with show vlan brief.',
              'Ping between hosts of the same VLAN on different switches, for example VPC4 to VPC8 and VPC12. All should succeed.',
              'Ping between hosts of different VLANs, for example VPC4 to VPC5. All should fail. Explain why.',
              'Break something on purpose: remove VLAN 30 from the SW2 to SW3 trunk and see which pings stop.',
              'Save with copy running-config startup-config, then test with reload.',
            ]
          },

          { type: 'heading', text: 'Think Before You Type' },
          {
            type: 'paragraph',
            text:
              'An access port belongs to one VLAN and sends frames without a tag. A trunk port carries many VLANs over one cable by adding an 802.1Q tag with the VLAN number to every frame, and the switch at the other end reads the tag to put the frame back into the right VLAN. That is why one cable per link is enough here. A trunk is only useful if both ends agree, so both ports must be set to trunk mode and use the same encapsulation. On these switches the encapsulation has to be chosen first, with switchport trunk encapsulation dot1q, or the switchport mode trunk command is rejected. Setting the mode by hand also means the port no longer depends on DTP negotiation. VLANs are still local to each switch, so VLAN 10 must exist on SW1, SW2 and SW3, and a VLAN that is missing from a switch or from the allowed list of a trunk will not cross that link. The native VLAN (VLAN 1 by default) is the one whose frames are sent untagged on a trunk, and it must match at both ends. Because there is no router, nothing moves traffic from one VLAN to another, so hosts in different VLANs stay isolated even though they share the same trunks.'
          },

          { type: 'heading', text: 'Verification' },
          {
            type: 'bullets',
            items: [
              'show interfaces trunk: lists each trunk port with mode on, encapsulation 802.1q, status trunking and native VLAN 1, followed by the allowed and forwarding VLANs.',
              'show vlan brief: VLANs 10, 20, 30 and 40 are listed with their host ports. Trunk ports are not listed under any VLAN.',
              'show interfaces e0/1 switchport: Administrative Mode and Operational Mode are both trunk, and the trunking encapsulation is dot1q.',
              'show interfaces status: the trunk ports show trunk in the VLAN column.',
              'show ip on each VPC: the address and mask match its VLAN subnet.',
              'ping: works inside a VLAN across switches and times out between different VLANs.',
            ]
          },
        ],
        quickReference: [
          { label: 'VLANs', value: '10 HR, 20 IT, 30 Marketing, 40 Management' },
          { label: 'Subnets', value: '192.168.10.0 to 192.168.40.0 (/24)' },
          { label: 'Create VLAN', value: 'vlan <id> then name <text>' },
          { label: 'Access port', value: 'switchport mode access' },
          { label: 'Assign VLAN', value: 'switchport access vlan <id>' },
          { label: 'Encapsulation', value: 'switchport trunk encapsulation dot1q' },
          { label: 'Manual trunk', value: 'switchport mode trunk' },
          { label: 'Allowed VLANs', value: 'switchport trunk allowed vlan <list>' },
          { label: 'Show trunks', value: 'show interfaces trunk' },
          { label: 'Show VLANs', value: 'show vlan brief' },
        ],
      },
      {
        slug: 'dtp-trunk-lab',
        title: 'Manual & DTP Trunking Lab',
        group: 'Switching Labs',
        description:
          'Build a three-switch network with four VLANs where one inter-switch link is a manual 802.1Q trunk and the other is negotiated with DTP. Only hosts in the same VLAN can communicate because there is no router.',
        blocks: [
          { type: 'heading', text: 'Scenario' },
          {
            type: 'paragraph',
            text:
              'Three switches (SW1, SW2 and SW3) are connected in a line with a single cable between each pair: SW1 e0/1 to SW2 e0/1, and SW2 e0/0 to SW3 e0/0. Each switch has four hosts, one in each of four departments: HR (VLAN 10), IT (VLAN 20), Marketing (VLAN 30) and Management (VLAN 40). Hosts must reach the other hosts of their own department on the other switches, so each cable has to carry all four VLANs. The first link is configured as a trunk by hand on both ends. The second link is left to the Dynamic Trunking Protocol (DTP), where the two ends negotiate and decide to trunk on their own. There is no router, so the departments stay isolated from each other and only same-VLAN (intra-VLAN) communication is expected. Every device starts in its factory state: no VLANs have been created, all ports sit in VLAN 1, and the VPCs have no IP addresses.'
          },

          { type: 'heading', text: 'Addressing Plan' },
          {
            type: 'bullets',
            items: [
              'VLAN 10 (HR) uses 192.168.10.0/24: VPC4 .1, VPC8 .2 and VPC12 .3.',
              'VLAN 20 (IT) uses 192.168.20.0/24: VPC5 .1, VPC9 .2 and VPC14 .3.',
              'VLAN 30 (Marketing) uses 192.168.30.0/24: VPC6 .1, VPC10 .2 and VPC13 .3.',
              'VLAN 40 (Management) uses 192.168.40.0/24: VPC7 .1, VPC11 .2 and VPC15 .3.',
              'The last octet follows the switch the host is on: .1 on SW1, .2 on SW2 and .3 on SW3.',
              'The VPCs use a /24 mask and no default gateway, because there is no router.',
              'Host ports: SW1 e0/3 VLAN 10, e1/0 VLAN 20, e0/0 VLAN 30, e0/2 VLAN 40. SW2 e0/2 VLAN 10, e0/3 VLAN 20, e1/0 VLAN 30, e1/1 VLAN 40. SW3 e0/1 VLAN 10, e0/2 VLAN 20, e0/3 VLAN 30, e1/0 VLAN 40.',
              'Manual trunk: SW1 e0/1 to SW2 e0/1, with switchport mode trunk on both ends.',
              'DTP trunk: SW2 e0/0 (dynamic desirable) to SW3 e0/0 (dynamic auto).',
            ]
          },

          { type: 'heading', text: 'Objectives' },
          {
            type: 'bullets',
            items: [
              'Create VLANs 10, 20, 30 and 40 with names on all three switches.',
              'Put every VPC-facing port into its VLAN with switchport mode access and switchport access vlan.',
              'Build the SW1 to SW2 trunk manually with switchport trunk encapsulation dot1q and switchport mode trunk on both ends.',
              'Build the SW2 to SW3 trunk with DTP: set the encapsulation to dot1q on both ends, then use switchport mode dynamic desirable on SW2 and switchport mode dynamic auto on SW3.',
              'Limit each trunk to the four VLANs in use with switchport trunk allowed vlan 10,20,30,40.',
              'Bring all used ports up with no shutdown.',
              'Give every VPC an IP address from its VLAN subnet and confirm it with show ip.',
              'Verify with show interfaces trunk and show interfaces e0/0 switchport. Compare the administrative and operational mode on the DTP link.',
              'Ping between hosts of the same VLAN on different switches, for example VPC4 to VPC8 and VPC12. All should succeed.',
              'Ping between hosts of different VLANs, for example VPC4 to VPC5. All should fail. Explain why.',
              'Set both ends of the DTP link to dynamic auto and see that it falls back to an access link. Set SW2 back to dynamic desirable and watch the trunk return.',
              'Save with copy running-config startup-config, then test with reload.',
            ]
          },

          { type: 'heading', text: 'Think Before You Type' },
          {
            type: 'paragraph',
            text:
              'A trunk port carries many VLANs over one cable by adding an 802.1Q tag with the VLAN number to every frame, which is why one cable per link is enough. A manual trunk is configured with switchport mode trunk, and the port is a trunk no matter what the neighbour does. With DTP the two ends negotiate. A port in dynamic desirable actively asks its neighbour to become a trunk, and a port in dynamic auto only becomes a trunk if the neighbour asks. So desirable with auto, desirable with desirable, and desirable with a manual trunk all give a trunk, while auto with auto stays an access link because nobody starts the conversation. On these switches the encapsulation has to be chosen with switchport trunk encapsulation dot1q before any trunk mode is accepted, and if it is left at its default, DTP could negotiate ISL instead of 802.1Q, so set it on both ends. DTP also does not work towards a port set to access, so host ports are never turned into trunks by accident. VLANs are still local to each switch, so every VLAN must exist on SW1, SW2 and SW3, and a VLAN that is missing from a switch or from the allowed list of a trunk will not cross that link. Because there is no router, hosts in different VLANs stay isolated even though they share the same trunks.'
          },

          { type: 'heading', text: 'Verification' },
          {
            type: 'bullets',
            items: [
              'show interfaces trunk: lists every trunk port with its mode (on for manual, desirable or auto for DTP), encapsulation 802.1q, status trunking and native VLAN 1, followed by the allowed and forwarding VLANs.',
              'show interfaces e0/0 switchport: on SW3, Administrative Mode is dynamic auto while Operational Mode is trunk. This difference shows that DTP did the work.',
              'show interfaces e0/1 switchport: on SW1 and SW2, both Administrative Mode and Operational Mode are trunk.',
              'show vlan brief: VLANs 10, 20, 30 and 40 are listed with their host ports. Trunk ports are not listed under any VLAN.',
              'show ip on each VPC: the address and mask match its VLAN subnet.',
              'ping: works inside a VLAN across switches and times out between different VLANs.',
            ]
          },
        ],
        quickReference: [
          { label: 'VLANs', value: '10 HR, 20 IT, 30 Marketing, 40 Management' },
          { label: 'Subnets', value: '192.168.10.0 to 192.168.40.0 (/24)' },
          { label: 'Create VLAN', value: 'vlan <id> then name <text>' },
          { label: 'Access port', value: 'switchport mode access' },
          { label: 'Encapsulation', value: 'switchport trunk encapsulation dot1q' },
          { label: 'Manual trunk', value: 'switchport mode trunk' },
          { label: 'DTP active', value: 'switchport mode dynamic desirable' },
          { label: 'DTP passive', value: 'switchport mode dynamic auto' },
          { label: 'Show trunks', value: 'show interfaces trunk' },
          { label: 'Show VLANs', value: 'show vlan brief' },
        ],
      },
      {
        slug: 'etherchannel-lab',
        title: 'EtherChannel Lab',
        group: 'Switching Labs',
        description:
          'Bundle four parallel cables between each pair of switches into a single logical port-channel using LACP and PAgP, and carry four VLANs over each bundle with a trunk configured on the port-channel. Only hosts in the same VLAN can communicate.',
        blocks: [
          { type: 'heading', text: 'Scenario' },
          {
            type: 'paragraph',
            text:
              'Three switches (SW1, SW2 and SW3) are connected in a line, and each connection uses four parallel cables so that one failed cable does not break the link and the traffic is shared between the cables. Each switch has four hosts, one in each of four departments: HR (VLAN 10), IT (VLAN 20), Marketing (VLAN 30) and Management (VLAN 40). The four cables between SW1 and SW2 are bundled into Port-channel 1 using LACP, and the four cables between SW2 and SW3 are bundled into Port-channel 2 using PAgP. Each port-channel is a trunk carrying all four VLANs. There is no router, so the departments stay isolated from each other and only same-VLAN (intra-VLAN) communication is expected. Every device starts in its factory state: no VLANs have been created, all ports sit in VLAN 1, no bundles exist, and the VPCs have no IP addresses.'
          },

          { type: 'heading', text: 'Addressing Plan' },
          {
            type: 'bullets',
            items: [
              'VLAN 10 (HR) uses 192.168.10.0/24: VPC4 .1, VPC8 .2 and VPC12 .3.',
              'VLAN 20 (IT) uses 192.168.20.0/24: VPC5 .1, VPC9 .2 and VPC14 .3.',
              'VLAN 30 (Marketing) uses 192.168.30.0/24: VPC6 .1, VPC10 .2 and VPC13 .3.',
              'VLAN 40 (Management) uses 192.168.40.0/24: VPC7 .1, VPC11 .2 and VPC15 .3.',
              'The last octet follows the switch the host is on: .1 on SW1, .2 on SW2 and .3 on SW3.',
              'The VPCs use a /24 mask and no default gateway, because there is no router.',
              'Host ports: SW1 e0/3 VLAN 10, e1/0 VLAN 20, e0/0 VLAN 30, e0/2 VLAN 40. SW2 e0/2 VLAN 10, e0/3 VLAN 20, e1/0 VLAN 30, e1/1 VLAN 40. SW3 e0/1 VLAN 10, e0/2 VLAN 20, e0/3 VLAN 30, e1/0 VLAN 40.',
              'Port-channel 1 (LACP): SW1 e0/1, e1/1, e1/2, e1/3 to SW2 e0/1, e1/2, e1/3, e2/0. SW1 is active and SW2 is passive.',
              'Port-channel 2 (PAgP): SW2 e0/0, e2/1, e2/2, e2/3 to SW3 e0/0, e1/1, e1/2, e1/3. SW2 is desirable and SW3 is auto.',
            ]
          },

          { type: 'heading', text: 'Objectives' },
          {
            type: 'bullets',
            items: [
              'Create VLANs 10, 20, 30 and 40 with names on all three switches.',
              'Put every VPC-facing port into its VLAN with switchport mode access and switchport access vlan.',
              'Build Port-channel 1 between SW1 and SW2 with LACP, using channel-group 1 mode active on SW1 and channel-group 1 mode passive on SW2 on every member port.',
              'Build Port-channel 2 between SW2 and SW3 with PAgP, using channel-group 2 mode desirable on SW2 and channel-group 2 mode auto on SW3 on every member port.',
              'Configure the trunk only on the port-channel interface: switchport trunk encapsulation dot1q, switchport mode trunk and switchport trunk allowed vlan 10,20,30,40. Do not configure any trunk command on the member ports.',
              'Bring all used ports up with no shutdown.',
              'Give every VPC an IP address from its VLAN subnet and confirm it with show ip.',
              'Verify with show etherchannel summary, show interfaces trunk and show spanning-tree.',
              'Ping between hosts of the same VLAN on different switches, for example VPC4 to VPC8 and VPC12. All should succeed.',
              'Ping between hosts of different VLANs, for example VPC4 to VPC5. All should fail. Explain why.',
              'Shut down one member port of a bundle while a ping is running and confirm that the traffic keeps flowing over the remaining links.',
              'Save with copy running-config startup-config, then test with reload.',
            ]
          },

          { type: 'heading', text: 'Think Before You Type' },
          {
            type: 'paragraph',
            text:
              'Four parallel cables between two switches would normally form loops, and spanning tree would block three of them. An EtherChannel avoids this by joining the cables into one logical interface called a port-channel, so spanning tree sees a single link and no cable is blocked. The traffic is shared across the members by a hash of the addresses in each frame, so one conversation always uses the same cable but different conversations use different cables. A bundle forms only if the members match: the same speed, duplex and VLAN or trunk settings on every member, and compatible modes on the two ends. LACP, the open standard, uses active and passive, where at least one end must be active. PAgP, the Cisco protocol, uses desirable and auto, where at least one end must be desirable. Static EtherChannel uses on at both ends and no protocol. Two passive ends, two auto ends, or mixing LACP with PAgP will never form a bundle. The member ports only need the channel-group command. Everything else, including the trunk, is configured on the port-channel interface, and the switch copies those settings to each member automatically. If you configure trunk commands on the members instead, the settings can differ between members and the bundle will refuse to form. On these switches the encapsulation has to be set with switchport trunk encapsulation dot1q before the mode trunk command is accepted. VLANs are still local to each switch, so every VLAN must exist on SW1, SW2 and SW3, and because there is no router, hosts in different VLANs stay isolated.'
          },

          { type: 'heading', text: 'Verification' },
          {
            type: 'bullets',
            items: [
              'show etherchannel summary: Po1 and Po2 appear with the flags SU (Layer 2, in use), the protocol (LACP or PAgP), and each member port flagged P (bundled in port-channel).',
              'show interfaces trunk: the trunks are listed as Po1 and Po2, not as individual member ports, with encapsulation 802.1q and all four VLANs allowed.',
              'show interfaces port-channel 1: shows the state, the combined bandwidth of the bundle, and the members.',
              'show spanning-tree: each bundle appears as one port (Po1 or Po2) and no member is blocked.',
              'show vlan brief: VLANs 10, 20, 30 and 40 are listed with their host ports. Port-channels and members are not listed under any VLAN.',
              'show ip on each VPC: the address and mask match its VLAN subnet.',
              'ping: works inside a VLAN across switches and times out between different VLANs, even when one member link is shut down.',
            ]
          },
        ],
        quickReference: [
          { label: 'VLANs', value: '10 HR, 20 IT, 30 Marketing, 40 Management' },
          { label: 'Subnets', value: '192.168.10.0 to 192.168.40.0 (/24)' },
          { label: 'LACP', value: 'channel-group <n> mode active | passive' },
          { label: 'PAgP', value: 'channel-group <n> mode desirable | auto' },
          { label: 'Static', value: 'channel-group <n> mode on' },
          { label: 'Port-channel', value: 'interface port-channel <n>' },
          { label: 'Trunk', value: 'switchport mode trunk (on the port-channel only)' },
          { label: 'Summary', value: 'show etherchannel summary' },
          { label: 'Trunks', value: 'show interfaces trunk' },
          { label: 'Show VLANs', value: 'show vlan brief' },
        ],
      },
      {
        slug: 'intervlan-lab',
        title: 'Inter-VLAN Lab',
        group: 'Switching Labs',
        description:
          'Connect hosts in four VLANs across three switches using only access ports, and use a router with one interface per VLAN as the gateway so that hosts in different VLANs can communicate.',
        blocks: [
          { type: 'heading', text: 'Scenario' },
          {
            type: 'paragraph',
            text:
              'Three switches (SW1, SW2 and SW3) are stacked in a line, with four hosts on each switch, one in each of four departments: HR (VLAN 10), IT (VLAN 20), Marketing (VLAN 30) and Management (VLAN 40). SW1 connects to SW2 and SW2 connects to SW3 with four parallel cables each, one per VLAN. A router, R16, sits above SW1 and is connected to it with four more cables, again one per VLAN. No trunks are allowed, so every port on every switch is an access port. Each of the four router interfaces sits in one VLAN and acts as the default gateway for it. Unlike a purely intra-VLAN network, the departments must now be able to reach each other through the router. Every device starts in its factory state: no VLANs have been created, all ports sit in VLAN 1, the router interfaces are shut down with no addresses, and the VPCs have no IP addresses.'
          },

          { type: 'heading', text: 'Addressing Plan' },
          {
            type: 'bullets',
            items: [
              'VLAN 10 (HR) uses 192.168.10.0/24: VPC4 .1, VPC8 .2 and VPC12 .3. The gateway is 192.168.10.254 on R16 e0/0.',
              'VLAN 20 (IT) uses 192.168.20.0/24: VPC5 .1, VPC9 .2 and VPC14 .3. The gateway is 192.168.20.254 on R16 e0/1.',
              'VLAN 30 (Marketing) uses 192.168.30.0/24: VPC6 .1, VPC10 .2 and VPC13 .3. The gateway is 192.168.30.254 on R16 e0/2.',
              'VLAN 40 (Management) uses 192.168.40.0/24: VPC7 .1, VPC11 .2 and VPC15 .3. The gateway is 192.168.40.254 on R16 e0/3.',
              'The last octet of a host follows the switch it is on: .1 on SW1, .2 on SW2 and .3 on SW3.',
              'Every VPC uses a /24 mask and the .254 address of its own VLAN as default gateway.',
              'Host ports: SW1 e0/3 VLAN 10, e1/0 VLAN 20, e0/0 VLAN 30, e0/2 VLAN 40. SW2 e0/2 VLAN 10, e0/3 VLAN 20, e1/0 VLAN 30, e1/1 VLAN 40. SW3 e0/1 VLAN 10, e0/2 VLAN 20, e0/3 VLAN 30, e1/0 VLAN 40.',
              'SW1 to SW2 links: VLAN 10 on e1/3 to e2/0, VLAN 20 on e1/2 to e1/3, VLAN 30 on e1/1 to e1/2 and VLAN 40 on e0/1 to e0/1.',
              'SW2 to SW3 links: VLAN 10 on e2/3 to e1/3, VLAN 20 on e2/2 to e1/2, VLAN 30 on e2/1 to e1/1 and VLAN 40 on e0/0 to e0/0.',
              'SW1 to R16 links: VLAN 10 on e2/0 to e0/0, VLAN 20 on e2/1 to e0/1, VLAN 30 on e2/2 to e0/2 and VLAN 40 on e2/3 to e0/3.',
            ]
          },

          { type: 'heading', text: 'Objectives' },
          {
            type: 'bullets',
            items: [
              'Create VLANs 10, 20, 30 and 40 with names on all three switches.',
              'Put every VPC-facing port into its VLAN with switchport mode access and switchport access vlan.',
              'Configure the switch-to-switch links as access ports too, one VLAN per link. Do not use trunk mode anywhere.',
              'Configure the four SW1 ports that go to R16 as access ports in VLAN 10, 20, 30 and 40.',
              'Address the four R16 interfaces with the .254 gateway of their VLAN and bring them up with no shutdown.',
              'Give every VPC an IP address and the default gateway of its VLAN, and confirm it with show ip.',
              'Verify with show vlan brief on the switches and show ip interface brief and show ip route on R16.',
              'Ping between hosts of the same VLAN on different switches, for example VPC4 to VPC8. All should succeed.',
              'Ping between hosts of different VLANs, for example VPC4 to VPC5 and VPC4 to VPC15. All should now succeed. Run trace and read the first hop.',
              'Shut down R16 e0/1 and see that VLAN 20 still reaches its own hosts but loses all other VLANs. Then restore it.',
              'Save with copy running-config startup-config, then test with reload.',
            ]
          },

          { type: 'heading', text: 'Think Before You Type' },
          {
            type: 'paragraph',
            text:
              'Each VLAN is its own broadcast domain and its own IP subnet, so a host can only talk directly to hosts in its own VLAN. To reach another VLAN it sends the packet to its default gateway, which is why every VPC needs a gateway address in its own subnet. A router connects the subnets together: it receives the packet on the interface of the source VLAN, looks up the destination network in its routing table, and sends it out of the interface of the destination VLAN. A router has no routing protocol to configure here, because all four networks are directly connected and appear in the routing table automatically as soon as the interfaces have an address and are up. On this router, routing is already enabled. An access port belongs to one VLAN only, so the link between a switch and a router interface carries a single VLAN, and each VLAN therefore needs its own cable to the router and its own cable between the switches. That works for four VLANs but it does not scale, since a network with 20 VLANs would need 20 cables and 20 router interfaces. VLANs are local to each switch, so every VLAN must exist on SW1, SW2 and SW3, and both ends of every link must be in the same VLAN.'
          },

          { type: 'heading', text: 'Verification' },
          {
            type: 'bullets',
            items: [
              'show vlan brief: VLANs 10, 20, 30 and 40 are listed on every switch with the correct ports, and each port appears under exactly one VLAN.',
              'show interfaces status: all used ports show connected and the right VLAN number, and no port is a trunk.',
              'show ip interface brief on R16: the four interfaces have their .254 address and show up/up.',
              'show ip route on R16: four connected (C) networks, 192.168.10.0, 192.168.20.0, 192.168.30.0 and 192.168.40.0, and the matching local (L) host routes.',
              'show ip on each VPC: the address, mask and gateway match its VLAN.',
              'ping: works inside a VLAN and now also between different VLANs.',
              'trace: from VPC4 to a host in another VLAN, the first hop is 192.168.10.254 and the second hop is the destination.',
            ]
          },
        ],
        quickReference: [
          { label: 'VLANs', value: '10 HR, 20 IT, 30 Marketing, 40 Management' },
          { label: 'Subnets', value: '192.168.10.0 to 192.168.40.0 (/24)' },
          { label: 'Gateways', value: '192.168.X.254 on R16 e0/0 to e0/3' },
          { label: 'Create VLAN', value: 'vlan <id> then name <text>' },
          { label: 'Access port', value: 'switchport mode access' },
          { label: 'Assign VLAN', value: 'switchport access vlan <id>' },
          { label: 'Router address', value: 'ip address <ip> <mask>' },
          { label: 'VPC address', value: 'ip <address>/24 <gateway>' },
          { label: 'Routes', value: 'show ip route' },
          { label: 'Show VLANs', value: 'show vlan brief' },
        ],
      },
      {
        slug: 'router-on-a-stick-lab',
        title: 'Router-on-a-Stick Lab',
        group: 'Switching Labs',
        description:
          'Connect hosts in four VLANs across three switches using 802.1Q trunks, and use a single router interface split into four sub-interfaces as the gateway so that hosts in different VLANs can communicate.',
        blocks: [
          { type: 'heading', text: 'Scenario' },
          {
            type: 'paragraph',
            text:
              'Three switches (SW1, SW2 and SW3) are stacked in a line, with four hosts on each switch, one in each of four departments: HR (VLAN 10), IT (VLAN 20), Marketing (VLAN 30) and Management (VLAN 40). In the previous inter-VLAN lab every VLAN needed its own cable between the switches and its own cable to the router. Here that is replaced by trunks: SW1 connects to SW2 and SW2 connects to SW3 with a single trunk cable each, and the router R16 connects to SW1 with a single trunk cable as well. The router has only one physical interface in use, e0/0, which is divided into four sub-interfaces, one per VLAN. Each sub-interface is the default gateway of its VLAN. This design is called router on a stick. Host ports stay access ports. Every device starts in its factory state: no VLANs have been created, all ports sit in VLAN 1, the router interface is shut down with no addresses, and the VPCs have no IP addresses.'
          },

          { type: 'heading', text: 'Addressing Plan' },
          {
            type: 'bullets',
            items: [
              'VLAN 10 (HR) uses 192.168.10.0/24: VPC4 .1, VPC8 .2 and VPC12 .3. The gateway is 192.168.10.254 on R16 e0/0.10.',
              'VLAN 20 (IT) uses 192.168.20.0/24: VPC5 .1, VPC9 .2 and VPC14 .3. The gateway is 192.168.20.254 on R16 e0/0.20.',
              'VLAN 30 (Marketing) uses 192.168.30.0/24: VPC6 .1, VPC10 .2 and VPC13 .3. The gateway is 192.168.30.254 on R16 e0/0.30.',
              'VLAN 40 (Management) uses 192.168.40.0/24: VPC7 .1, VPC11 .2 and VPC15 .3. The gateway is 192.168.40.254 on R16 e0/0.40.',
              'The last octet of a host follows the switch it is on: .1 on SW1, .2 on SW2 and .3 on SW3.',
              'Every VPC uses a /24 mask and the .254 address of its own VLAN as default gateway.',
              'Host ports (access): SW1 e0/3 VLAN 10, e1/0 VLAN 20, e0/0 VLAN 30, e0/2 VLAN 40. SW2 e0/2 VLAN 10, e0/3 VLAN 20, e1/0 VLAN 30, e1/1 VLAN 40. SW3 e0/1 VLAN 10, e0/2 VLAN 20, e0/3 VLAN 30, e1/0 VLAN 40.',
              'Trunk SW1 to SW2: SW1 e1/3 to SW2 e2/0.',
              'Trunk SW2 to SW3: SW2 e2/3 to SW3 e1/3.',
              'Trunk SW1 to R16: SW1 e2/0 to R16 e0/0. All other switch ports stay unused.',
            ]
          },

          { type: 'heading', text: 'Objectives' },
          {
            type: 'bullets',
            items: [
              'Create VLANs 10, 20, 30 and 40 with names on all three switches.',
              'Put every VPC-facing port into its VLAN with switchport mode access and switchport access vlan.',
              'Configure the three inter-device links (SW1 to SW2, SW2 to SW3 and SW1 to R16) as trunks with switchport mode trunk. If the switch asks for it, set switchport trunk encapsulation dot1q first.',
              'Bring up the physical interface R16 e0/0 with no shutdown and do not give it an IP address.',
              'Create the sub-interfaces e0/0.10, e0/0.20, e0/0.30 and e0/0.40 on R16. Give each one encapsulation dot1Q with its VLAN ID and the .254 gateway address of its VLAN.',
              'Give every VPC an IP address and the default gateway of its VLAN, and confirm it with show ip.',
              'Verify with show vlan brief and show interfaces trunk on the switches, and show ip interface brief and show ip route on R16.',
              'Ping between hosts of the same VLAN on different switches, for example VPC4 to VPC8. All should succeed.',
              'Ping between hosts of different VLANs, for example VPC4 to VPC5 and VPC4 to VPC15. All should succeed. Run trace and read the first hop.',
              'Shut down the sub-interface R16 e0/0.20 and see that VLAN 20 still reaches its own hosts but loses all other VLANs. Restore it, then shut down the physical e0/0 and see that no VLAN can reach another VLAN any more. Restore it.',
              'Save with copy running-config startup-config, then test with reload.',
            ]
          },

          { type: 'heading', text: 'Think Before You Type' },
          {
            type: 'paragraph',
            text:
              'A trunk carries frames of many VLANs over one cable. To keep them apart the sending switch adds an 802.1Q tag with the VLAN ID to each frame, and the receiving side reads the tag and puts the frame in the right VLAN. Access ports (the host ports) never carry tags. On the router, one physical interface cannot have four IP addresses in four different subnets on separate VLANs, so it is split into logical sub-interfaces. Each sub-interface listens for one tag, which you define with encapsulation dot1Q followed by the VLAN ID, and has its own IP address. The physical interface itself carries no address, it only has to be up. When VPC4 pings VPC5, the packet goes to 192.168.10.254, arrives at R16 tagged with VLAN 10, is routed, and leaves through the same cable tagged with VLAN 20. Because the packet enters and leaves by the same port, this is called router on a stick. The advantage is that you only need one cable and one router port for any number of VLANs. The disadvantage is that all inter-VLAN traffic shares that one link, which is also a single point of failure. VLANs are still local to each switch, so every VLAN must exist on SW1, SW2 and SW3, and both ends of every trunk must be trunks with the VLANs allowed.'
          },

          { type: 'heading', text: 'Verification' },
          {
            type: 'bullets',
            items: [
              'show vlan brief: VLANs 10, 20, 30 and 40 are listed on every switch with only the host ports under them. Trunk ports do not appear in this list.',
              'show interfaces trunk: the three trunk links show mode on, 802.1q, status trunking, and VLANs 10,20,30,40 allowed and in the forwarding state.',
              'show ip interface brief on R16: e0/0 has no address but is up/up, and e0/0.10 to e0/0.40 have their .254 address and are up/up.',
              'show ip route on R16: four connected (C) networks, 192.168.10.0, 192.168.20.0, 192.168.30.0 and 192.168.40.0, each pointing at its own sub-interface, and the matching local (L) routes.',
              'show ip on each VPC: the address, mask and gateway match its VLAN.',
              'ping: works inside a VLAN and also between different VLANs.',
              'trace: from VPC4 to a host in another VLAN, the first hop is 192.168.10.254 and the second hop is the destination.',
            ]
          },
        ],
        quickReference: [
          { label: 'VLANs', value: '10 HR, 20 IT, 30 Marketing, 40 Management' },
          { label: 'Subnets', value: '192.168.10.0 to 192.168.40.0 (/24)' },
          { label: 'Gateways', value: '192.168.X.254 on R16 e0/0.X' },
          { label: 'Create VLAN', value: 'vlan <id> then name <text>' },
          { label: 'Access port', value: 'switchport mode access' },
          { label: 'Assign VLAN', value: 'switchport access vlan <id>' },
          { label: 'Trunk port', value: 'switchport trunk encapsulation dot1q, then switchport mode trunk' },
          { label: 'Sub-interface', value: 'interface e0/0.<id>' },
          { label: 'Tag match', value: 'encapsulation dot1Q <id>' },
          { label: 'Router address', value: 'ip address <ip> <mask>' },
          { label: 'VPC address', value: 'ip <address>/24 <gateway>' },
          { label: 'Show trunks', value: 'show interfaces trunk' },
          { label: 'Routes', value: 'show ip route' },
          { label: 'Show VLANs', value: 'show vlan brief' },
        ],
      },
      {
        slug: 'physical-logical-lab',
        title: 'Physical Works as Logical',
        group: 'Switching Labs',
        description:
          'Eight routers connected to a single switch with one cable each are made to behave like the OSPF 1024 multi-area network, using one VLAN per logical link, trunks on the switch and dot1Q sub-interfaces on the routers.',
        blocks: [
          { type: 'heading', text: 'Scenario' },
          {
            type: 'paragraph',
            text:
              'Physically, the lab is a star: one switch (SW) and eight routers, each connected to the switch with a single cable from its e0/0. The network design, however, is the OSPF 1024 network with four areas, six two-router links and two shared segments, in which R3 has five links and R6 has four. The routers do not have enough physical interfaces to build that design with real cables, so the switch has to create the missing links virtually. Every logical link (200.10.1.0/24 to 200.10.8.0/24) becomes its own VLAN, the switch ports facing the routers are trunks that carry only the VLANs each router needs, and every router gets one sub-interface per link. When it works, the star behaves exactly like the OSPF 1024 topology. Every device starts in its factory state: interfaces are shut down with no IP addresses, there are no VLANs and no routing protocol. The logical diagram in the lab is a picture of the target and cannot be clicked. Only the physical diagram is configured.'
          },

          { type: 'heading', text: 'Addressing Plan' },
          {
            type: 'bullets',
            items: [
              'Physical cables: SW e0/0 to R1, e0/1 to R2, e0/2 to R3, e0/3 to R4, e1/0 to R5, e1/1 to R6, e1/2 to R7 and e1/3 to R8. Every router uses its e0/0.',
              'Logical links (200.10.XX.0/24): R1–R3 is 1.0, R2–R3 is 2.0, R3–R4 is 3.0, R4–R6 is 4.0, R3–R5 is 5.0 and R5–R6 is 6.0.',
              'Shared segment 7.0 holds R3 .3, R4 .4, R5 .5 and R6 .6. Shared segment 8.0 holds R6 .6, R7 .7 and R8 .8. On every link the last octet is the router number.',
              'VLAN numbers: the link 200.10.N.0/24 uses VLAN 100+N, so 1.0 is VLAN 101 and 8.0 is VLAN 108.',
              'Trunk VLANs per router: R1 101, R2 102, R3 101,102,103,105,107, R4 103,104,107, R5 105,106,107, R6 104,106,107,108, R7 108 and R8 108.',
              'Sub-interface on router N for link K: e0/0.10K with encapsulation dot1Q 10K. The physical e0/0 itself has no IP address.',
              'Loopback0 to Loopback3 on router N use N.N.N.1 to N.N.N.4 with a 255.255.255.255 mask.',
              'Areas: 1.0 is area 10, 2.0 is area 20, 3.0 to 7.0 are area 0, and 8.0 is area 30. Each router puts its loopbacks in its own area (R3 and R6 use area 0).',
              'DR and BDR plan: on 7.0 R4 is the DR and R6 the BDR (R3 and R5 never elected). On 8.0 R6 is the DR and R7 the BDR (R8 never elected).',
            ]
          },

          { type: 'heading', text: 'Objectives' },
          {
            type: 'bullets',
            items: [
              'Compare the physical and logical diagrams and work out which routers share each logical link.',
              'Create VLANs 101 to 108 on SW, one for every logical link.',
              'Configure each switch port facing a router as a trunk with switchport trunk encapsulation dot1q, switchport mode trunk and switchport trunk allowed vlan limited to the VLANs of that router.',
              'On each router bring up e0/0 with no IP address, and create one sub-interface per logical link with encapsulation dot1Q and an IP address.',
              'Create the four loopbacks on every router.',
              'Ping the neighbour on every logical link to prove that the VLANs carry the traffic.',
              'Enable OSPF process 1 on every router, set the router ID to the first loopback, and advertise each network with a wildcard mask in the correct area.',
              'Set ip ospf network point-to-point on both ends of the six two-router links, and use ip ospf priority so that R4 is the DR and R6 the BDR on 7.0, and R6 is the DR and R7 the BDR on 8.0.',
              'Check show ip ospf neighbor, show ip route ospf on R1 (routes marked O IA) and traceroute from R1 to 8.8.8.1. The result must match the OSPF 1024 lab.',
              'Break something on purpose: remove VLAN 107 from the switch port of R4 and watch the 7.0 segment elect a new DR.',
              'Save with copy running-config startup-config, then test with reload.',
            ]
          },

          { type: 'heading', text: 'Think Before You Type' },
          {
            type: 'paragraph',
            text:
              'A VLAN behaves like a private cable that exists only inside the switch. A frame that enters in one VLAN can only leave through ports in the same VLAN, so two routers can talk only if they share a VLAN, and a link with two routers is simply a VLAN that only those two routers belong to. A router has only one physical port here, so it must carry several VLANs over it. The switch port facing the router is a trunk, which adds a tag with the VLAN number to every frame, and the router splits the single port into sub-interfaces, each one tied to a VLAN with encapsulation dot1Q followed by the number. The physical e0/0 only has to be up, and the IP addresses go on the sub-interfaces. The trunk should carry only the VLANs the router needs, because a router must not see links it is not part of. On this switch image the encapsulation has to be set with switchport trunk encapsulation dot1q before switchport mode trunk is accepted. After that, OSPF works as in the normal lab. The network statements match the sub-interface addresses, the two-router links need ip ospf network point-to-point on both ends, and the shared VLANs (107 and 108) have more than two routers, so they elect a DR and a BDR, which you control with ip ospf priority. A priority of 0 means the router can never be elected, and the election does not preempt, so clear ip ospf process may be needed after changing priorities.'
          },

          { type: 'heading', text: 'Verification' },
          {
            type: 'bullets',
            items: [
              'show vlan brief on SW: VLANs 101 to 108 exist. Trunk ports are not listed under a VLAN.',
              'show interfaces trunk on SW: the eight router ports are trunking with 802.1q, and each one allows only its own VLANs.',
              'show ip interface brief on a router: e0/0 is up/up with no address, and every sub-interface has its address and is up/up.',
              'ping: each router reaches its neighbour on every logical link, and does not reach routers that are on other VLANs only.',
              'show ip ospf neighbor: point-to-point links show FULL/  -, and the shared segments show FULL/DR, FULL/BDR or 2WAY/DROTHER. R3 and R6 show 7 neighbours each.',
              'show ip ospf interface e0/0.107: shows the area, network type, state, priority, DR and BDR of that sub-interface.',
              'show ip route ospf on R1: routes from other areas are marked O IA, and traceroute from R1 to 8.8.8.1 follows the logical path.',
            ]
          },
        ],
        quickReference: [
          { label: 'Link to VLAN', value: '200.10.N.0/24 uses VLAN 100+N' },
          { label: 'Create VLAN', value: 'vlan <id> then name <text>' },
          { label: 'Switch trunk', value: 'switchport mode trunk' },
          { label: 'Allowed VLANs', value: 'switchport trunk allowed vlan <list>' },
          { label: 'Sub-interface', value: 'interface e0/0.<vlan>' },
          { label: 'Tag', value: 'encapsulation dot1Q <vlan>' },
          { label: 'Enable OSPF', value: 'router ospf 1' },
          { label: 'Advertise', value: 'network <ip> <wildcard> area <n>' },
          { label: 'No election', value: 'ip ospf network point-to-point' },
          { label: 'Priority', value: 'ip ospf priority <0-255>' },
          { label: 'Show trunks', value: 'show interfaces trunk' },
          { label: 'Neighbours', value: 'show ip ospf neighbor' },
        ],
      },
      {
        slug: 'mls-ring-all-vlans',
        title: 'MLS Ring: STP with All VLANs',
        group: 'Switching Labs',
        description:
          'Four multilayer switches are physically connected in a square. Trunks are configured to allow all VLANs, relying on Spanning Tree Protocol (STP) to block redundant links and prevent Layer 2 loops while routing EIGRP and OSPF.',
        blocks: [
          { type: 'heading', text: 'Scenario' },
          {
            type: 'paragraph',
            text:
              'Physically, the four multilayer switches form a square. Between neighbors, there is exactly one cable acting as a trunk. Unlike a manually pruned setup, all trunks allow all VLANs. Logically, there are two "diagonal" links: SW1 to SW4 running EIGRP over VLAN 14, and SW3 to SW2 running OSPF over VLAN 23. Because the physical topology is a ring and all VLANs traverse all links, Layer 2 loops would occur. To prevent this, Spanning Tree Protocol (STP) will automatically elect a Root Bridge and block specific redundant ports for VLAN 14 and VLAN 23. The actual path the traffic takes will be dictated by STP rather than manual configuration.'
          },

          { type: 'heading', text: 'Addressing Plan' },
          {
            type: 'bullets',
            items: [
              'Physical trunks: Top (SW1 e0/0 ↔ SW2 e0/0), Left (SW1 e0/3 ↔ SW3 e0/2), Right (SW2 e0/3 ↔ SW4 e0/2), Bottom (SW3 e0/1 ↔ SW4 e0/1).',
              'Logical links: EIGRP-LINK on VLAN 14 (10.14.0.0/24) between SW1 (.1) and SW4 (.4). OSPF-LINK on VLAN 23 (10.23.0.0/24) between SW3 (.3) and SW2 (.2).',
              'Trunk allowed VLANs: All trunks allow all VLANs (1-4094) by default or by using the allowed vlan all command.',
              'Layer 3 SVIs: SW1 uses interface vlan 14, SW4 uses interface vlan 14. SW2 uses interface vlan 23, SW3 uses interface vlan 23.',
              'Loopbacks: Loopback0 on every switch uses N.N.N.N with a 255.255.255.255 mask.',
              'Routing: EIGRP AS 100 on SW1 and SW4. OSPF Process 1 Area 0 on SW2 and SW3.'
            ]
          },

          { type: 'heading', text: 'Objectives' },
          {
            type: 'bullets',
            items: [
              'Enable routing with ip routing and create VLAN 14 and VLAN 23 on all four switches.',
              'Configure each single physical cable as a trunk with switchport trunk encapsulation dot1q and switchport mode trunk. Do not restrict the allowed VLANs (leave default or set to all).',
              'Create the Layer 3 SVIs (interface vlan <id>) with IP addresses and no shutdown for the active routing endpoints.',
              'Create Loopback0 on every switch.',
              'Run EIGRP 100 on SW1 and SW4. Run OSPF 1 area 0 on SW3 and SW2.',
              'Check show spanning-tree vlan 14 and show spanning-tree vlan 23 to see which switch becomes the Root Bridge and which ports are put into the Blocking (BLK) state.',
              'Ping across each logical link: SW1 to 10.14.0.4 and SW3 to 10.23.0.2 to verify STP has unblocked a valid path.',
              'Break a forwarding link (shutdown) on purpose, and watch STP recalculate, transition ports through listening/learning, and eventually unblock a redundant path to restore routing.',
              'Save with copy running-config startup-config.'
            ]
          },

          { type: 'heading', text: 'Think Before You Type' },
          {
            type: 'paragraph',
            text:
              'When all VLANs are allowed on all trunks in a ring topology, Spanning Tree Protocol (STP) becomes the sole mechanism preventing broadcast storms. By default, Cisco switches run PVST+ (Per-VLAN Spanning Tree). It will elect a Root Bridge for VLAN 14 and a Root Bridge for VLAN 23 (often the switch with the lowest MAC address if priorities are tied) and block the ports furthest from the root. This means the path your routing protocol traffic takes across the square is entirely dependent on STP states. When you shut down an active trunk, routing will drop temporarily while STP waits for timers (Max Age, Forward Delay) to transition a blocked port back to forwarding.'
          },

          { type: 'heading', text: 'Verification' },
          {
            type: 'bullets',
            items: [
              'show interfaces trunk: confirms trunks are active and allowing VLANs 1-4094.',
              'show spanning-tree vlan 14: identifies the root bridge, root ports, designated ports, and blocked ports for the EIGRP VLAN.',
              'show ip eigrp neighbors on SW1: shows an adjacency with 10.14.0.4.',
              'show ip ospf neighbor on SW3: shows 2.2.2.2 in the FULL state.',
              'show ip route: confirms that SW1 reaches 4.4.4.4 and SW3 reaches 2.2.2.2.'
            ]
          }
        ],
        quickReference: [
          { label: 'Enable routing', value: 'ip routing' },
          { label: 'Create VLAN', value: 'vlan <id> then name <text>' },
          { label: 'Trunk encap', value: 'switchport trunk encapsulation dot1q' },
          { label: 'Switch trunk', value: 'switchport mode trunk' },
          { label: 'Allow all VLANs', value: 'switchport trunk allowed vlan all' },
          { label: 'Check STP', value: 'show spanning-tree vlan <id>' },
          { label: 'Create SVI', value: 'interface vlan <id>' },
          { label: 'EIGRP', value: 'router eigrp <as>' },
          { label: 'OSPF', value: 'router ospf <pid>' },
          { label: 'Show trunks', value: 'show interfaces trunk' }
        ]
      },
      {
        slug: 'dhcp-intervlan-labs',
        title: 'DHCP and Inter-VLAN Labs: Router-on-a-Stick and MLS',
        group: 'Switching Labs',
        description:
          'Two branch offices, each with four VLANs, three devices in a line and LACP EtherChannels between them. BR_BLR uses a router-on-a-stick as gateway and DHCP server, and BR_US uses a multilayer switch with SVIs as gateway and DHCP server. Hosts get their addresses from DHCP.',
        blocks: [
          { type: 'heading', text: 'Scenario' },
          {
            type: 'paragraph',
            text:
              'A company has two branch offices, BR_BLR and BR_US. Both have the same four departments: HR (VLAN 10), IT (VLAN 20), Marketing (VLAN 30) and Management (VLAN 40). In each branch, three devices are stacked in a line and every device has four hosts, one per VLAN. Every connection between two switches is four parallel cables bundled into one LACP port-channel, so there is no blocked link and no single cable is a point of failure. The two branches differ in how the VLANs reach each other and where the hosts get their address. In BR_BLR, the router R1 is connected to the top switch SW1 with one trunk cable and uses sub-interfaces, a design called router on a stick. R1 is the default gateway and also the DHCP server. In BR_US, the top device is a multilayer switch, MLS1, which routes between VLANs with SVIs (switch virtual interfaces). MLS1 is the default gateway and the DHCP server, and no separate router is needed. In both branches the hosts do not have static addresses: every VPC gets its address, mask, gateway and DNS server from DHCP with the command ip dhcp. Every device starts in its factory state: no VLANs, all ports in VLAN 1, no addresses and no DHCP pools.'
          },

          { type: 'heading', text: 'Addressing Plan' },
          {
            type: 'bullets',
            items: [
              'BR_BLR uses 192.168.XX.0/24 with the gateway .100 in every VLAN: 192.168.10.0/24, 192.168.20.0/24, 192.168.30.0/24 and 192.168.40.0/24. The gateways are the sub-interfaces R1 e0/0.10, e0/0.20, e0/0.30 and e0/0.40.',
              'BR_US uses 10.10.XX.0/24 with the gateway .254 in every VLAN: 10.10.10.0/24, 10.10.20.0/24, 10.10.30.0/24 and 10.10.40.0/24. The gateways are the SVIs Vlan10, Vlan20, Vlan30 and Vlan40 on MLS1.',
              'BR_BLR devices: R1 (router and DHCP server), SW1, SW2 and SW3, and VPC1 to VPC12. BR_US devices: MLS1 (gateway and DHCP server), SW4 and SW5, and VPC13 to VPC24.',
              'In each branch the hosts of a device are, in VLAN order 10, 20, 30, 40: SW1 VPC1 to VPC4, SW2 VPC5 to VPC8, SW3 VPC9 to VPC12, MLS1 VPC13 to VPC16, SW4 VPC17 to VPC20 and SW5 VPC21 to VPC24.',
              'BR_BLR host ports: SW1 e0/3 VLAN 10, e1/0 VLAN 20, e0/0 VLAN 30, e0/2 VLAN 40. SW2 e0/2 VLAN 10, e0/3 VLAN 20, e1/0 VLAN 30, e1/1 VLAN 40. SW3 e0/1 VLAN 10, e0/2 VLAN 20, e0/3 VLAN 30, e1/0 VLAN 40.',
              'BR_US host ports: MLS1 e0/3 VLAN 10, e1/0 VLAN 20, e0/0 VLAN 30, e0/2 VLAN 40. SW4 e0/2 VLAN 10, e0/3 VLAN 20, e1/0 VLAN 30, e1/1 VLAN 40. SW5 e0/1 VLAN 10, e0/2 VLAN 20, e0/3 VLAN 30, e1/0 VLAN 40.',
              'BR_BLR router link: R1 e0/0 to SW1 e2/0, a single trunk cable.',
              'BR_BLR Port-channel 1 (LACP): SW1 e1/3, e1/2, e1/1, e0/1 to SW2 e2/0, e1/3, e1/2, e0/1. SW1 is active and SW2 is passive.',
              'BR_BLR Port-channel 2 (LACP): SW2 e2/3, e2/2, e2/1, e0/0 to SW3 e1/3, e1/2, e1/1, e0/0. SW2 is active and SW3 is passive.',
              'BR_US Port-channel 1 (LACP): MLS1 e1/3, e1/2, e1/1, e0/1 to SW4 e2/0, e1/3, e1/2, e0/1. MLS1 is active and SW4 is passive.',
              'BR_US Port-channel 2 (LACP): SW4 e2/3, e2/2, e2/1, e0/0 to SW5 e1/3, e1/2, e1/1, e0/0. SW4 is active and SW5 is passive.',
              'DHCP settings in both branches: DNS server 8.8.8.8, domain name www.BSOFT.com, lease time 2 days 0 hours. The gateway address is excluded from every pool.',
            ]
          },

          { type: 'heading', text: 'Objectives' },
          {
            type: 'bullets',
            items: [
              'Create VLANs 10, 20, 30 and 40 with names on all three devices of the branch, including MLS1 in BR_US.',
              'Put every VPC-facing port into its VLAN with switchport mode access and switchport access vlan.',
              'Bundle each switch-to-switch connection into a port-channel with LACP. Use channel-group N mode active on the upper device and channel-group N mode passive on the lower one, on every member port.',
              'Configure the trunk only on the port-channel interfaces with switchport trunk encapsulation dot1q, switchport mode trunk and switchport trunk allowed vlan 10,20,30,40. Do not type trunk commands on the member ports.',
              'BR_BLR: make SW1 e2/0 a trunk. On R1 bring up the physical e0/0 without an IP address, then create the sub-interfaces e0/0.10 to e0/0.40 with encapsulation dot1Q and the .100 gateway address of each VLAN.',
              'BR_US: on MLS1 enable ip routing, then create the SVIs interface vlan 10 to interface vlan 40 with the .254 gateway address of each VLAN and no shutdown.',
              'Configure the DHCP server (R1 in BR_BLR, MLS1 in BR_US). First exclude the gateway address of each VLAN with ip dhcp excluded-address.',
              'For every VLAN create a pool: ip dhcp pool VLANx, then network, default-router, dns-server, domain-name and lease 2 0.',
              'On every VPC type ip dhcp and confirm with show ip that it received an address of its own VLAN and the correct gateway.',
              'Verify with show etherchannel summary and show interfaces trunk on the switches, and show ip dhcp binding, show ip dhcp pool and show ip route on the DHCP server.',
              'Ping between hosts of the same VLAN on different devices, then between hosts of different VLANs. All should succeed. Run trace and read the first hop.',
              'Shut down one member port of a bundle and keep a ping running: the bundle stays up on three links. Then shut down the gateway of one VLAN (R1 e0/0.20 or MLS1 interface vlan 20), see that the VLAN loses its gateway and its DHCP, and restore it.',
              'Save with copy running-config startup-config, then test with reload.',
            ]
          },

          { type: 'heading', text: 'Think Before You Type' },
          {
            type: 'paragraph',
            text:
              'DHCP lets a host ask for its network settings instead of having them typed in. The process has four steps: the host broadcasts a Discover, the server offers an address, the host requests it, and the server confirms. Because the first message is a broadcast, it only reaches devices in the same VLAN. In both branches the DHCP server is also the gateway of every VLAN, so it has an interface in each VLAN and receives the broadcast directly, and there is no need for ip helper-address. The server decides which pool to use by looking at the interface where the request arrived: the pool whose network matches that interface address answers. On R1 that interface is a sub-interface, which receives tagged frames over the single trunk. On MLS1 it is the SVI of the VLAN. An SVI is only up when its VLAN exists and at least one port of that VLAN is up, which the trunk port-channel guarantees. The gateway address is excluded from the pools, otherwise the server could hand it to a host. A DHCP pool needs five things: a network, a default router, a DNS server, a domain name and a lease time. The pool must be built for every VLAN, because every VLAN is a different subnet. Router on a stick needs only one cable and one router port for any number of VLANs, but all routed traffic shares that one link. An MLS routes between SVIs inside the switch, so it avoids that bottleneck. Between the switches, an EtherChannel merges four cables into one logical link, so spanning tree does not block any of them and the traffic is shared. Both sides must use the same protocol: LACP uses active and passive, and at least one side must be active. The trunk is configured on the port-channel interface and the member ports inherit it. On this switch image the command switchport trunk encapsulation dot1q must be typed before switchport mode trunk. Every VLAN must exist on every device of the branch, because VLANs are local to each switch.'
          },

          { type: 'heading', text: 'Verification' },
          {
            type: 'bullets',
            items: [
              'show vlan brief: VLANs 10, 20, 30 and 40 are listed on every device with only the host ports under them. Port-channel members do not appear because they are trunks.',
              'show etherchannel summary: Po1 and Po2 have the flags SU, the protocol is LACP, and all four member ports of each bundle are flagged P (bundled).',
              'show interfaces trunk: only Po1 and Po2 (and SW1 e2/0 in BR_BLR) are listed as trunks, with VLANs 10,20,30,40 allowed and forwarding.',
              'BR_BLR, show ip interface brief on R1: e0/0 has no address but is up/up, and e0/0.10 to e0/0.40 have their .100 address and are up/up.',
              'BR_US, show ip interface brief on MLS1: Vlan10 to Vlan40 have their .254 address and are up/up.',
              'show ip route on the gateway: four connected (C) networks and the matching local (L) routes.',
              'show ip dhcp pool: four pools, VLAN10 to VLAN40, with the correct network and a growing number of leased addresses.',
              'show ip dhcp binding: one lease per VPC, in the subnet of its VLAN, and never the gateway address.',
              'show ip on each VPC: address, mask, gateway and DNS server come from DHCP and match its VLAN.',
              'ping and trace: replies inside a VLAN and between VLANs. From a host in another VLAN, the first hop is the gateway (.100 in BR_BLR, .254 in BR_US) and the second hop is the destination.',
            ]
          },
        ],
        quickReference: [
          { label: 'BR_BLR', value: '192.168.XX.0/24, gateway .100, router-on-a-stick, R1 is DHCP server' },
          { label: 'BR_US', value: '10.10.XX.0/24, gateway .254, MLS1 with SVIs is DHCP server' },
          { label: 'VLANs', value: '10 HR, 20 IT, 30 Marketing, 40 Management' },
          { label: 'Create VLAN', value: 'vlan <id> then name <text>' },
          { label: 'Access port', value: 'switchport mode access, switchport access vlan <id>' },
          { label: 'LACP member', value: 'channel-group <n> mode active | passive' },
          { label: 'Trunk on port-channel', value: 'interface port-channel <n>, switchport trunk encapsulation dot1q, switchport mode trunk' },
          { label: 'Sub-interface', value: 'interface e0/0.<id>, encapsulation dot1Q <id>, ip address <ip> <mask>' },
          { label: 'SVI', value: 'ip routing, then interface vlan <id>, ip address <ip> <mask>, no shutdown' },
          { label: 'Exclude address', value: 'ip dhcp excluded-address <ip>' },
          { label: 'DHCP pool', value: 'ip dhcp pool <name>, network <net> <mask>, default-router <ip>' },
          { label: 'Pool options', value: 'dns-server <ip>, domain-name <name>, lease <days> <hours>' },
          { label: 'VPC DHCP', value: 'ip dhcp' },
          { label: 'Check DHCP', value: 'show ip dhcp binding, show ip dhcp pool' },
          { label: 'Check bundle', value: 'show etherchannel summary, show interfaces trunk' },
          { label: 'Routes', value: 'show ip route' },
        ],
      },
      {
        slug: 'dhcp-server-labs',
        title: 'DHCP Server Labs: Router-on-a-Stick and MLS with SVIs',
        group: 'Switching Labs',
        description:
          'Company BSOFT with three departments (Sales, HR, IT), each in its own VLAN with two hosts. In the first lab a router (R1) uses sub-interfaces as gateway and DHCP server. In the second lab a multilayer switch (MLS1) uses SVIs as gateway and DHCP server. Each department has its own pool and lease time, and every VPC gets its address with ip dhcp.',
        blocks: [
          { type: 'heading', text: 'Scenario' },
          {
            type: 'paragraph',
            text:
              'The company BSOFT has three departments: Sales (VLAN 10), HR (VLAN 20) and IT (VLAN 30). Each department has two VPCs. The hosts have no static addresses: every VPC must get its address, mask, gateway, DNS server and domain name from a DHCP server with the command ip dhcp. You build the same design twice, to see the two ways of giving a VLAN its gateway. In Lab 1 (router-on-a-stick), the router R1 is connected to the access switch SW1 with one trunk cable and uses one sub-interface per VLAN. R1 is the default gateway and the DHCP server. In Lab 2 (MLS with SVIs), the multilayer switch MLS1 replaces R1. It is connected to the access switch SW2 with one trunk cable and routes with one SVI (switch virtual interface) per VLAN. MLS1 is the default gateway and the DHCP server, and no separate router is needed. In both labs the DHCP pool commands are exactly the same. The departments have different lease times: Sales keeps an address for 2 days, HR for 1 day and IT for 8 hours. Every device starts in its factory state: no VLANs, all ports in VLAN 1, no addresses and no DHCP pools.'
          },

          { type: 'heading', text: 'Addressing Plan' },
          {
            type: 'bullets',
            items: [
              'Lab 1 (router-on-a-stick) uses 192.168.XX.0/24 with the gateway .1 in every VLAN: 192.168.10.0/24 Sales, 192.168.20.0/24 HR and 192.168.30.0/24 IT. The gateways are the sub-interfaces R1 e0/0.10, e0/0.20 and e0/0.30.',
              'Lab 2 (MLS with SVIs) uses 10.10.XX.0/24 with the gateway .1 in every VLAN: 10.10.10.0/24 Sales, 10.10.20.0/24 HR and 10.10.30.0/24 IT. The gateways are the SVIs Vlan10, Vlan20 and Vlan30 on MLS1.',
              'Lab 1 devices: R1 (router, gateway and DHCP server), SW1 (access switch) and VPC1 to VPC6. Lab 2 devices: MLS1 (gateway and DHCP server), SW2 (access switch) and VPC7 to VPC12.',
              'Lab 1 hosts: VPC1 and VPC2 in Sales, VPC3 and VPC4 in HR, VPC5 and VPC6 in IT. Lab 2 hosts: VPC7 and VPC8 in Sales, VPC9 and VPC10 in HR, VPC11 and VPC12 in IT.',
              'Host ports on the access switch (SW1 in Lab 1, SW2 in Lab 2): e0/1 and e0/2 VLAN 10, e0/3 and e1/0 VLAN 20, e1/1 and e1/2 VLAN 30. The VPCs of a lab are cabled in order to these ports.',
              'Trunk link: e0/0 on the gateway device (R1 or MLS1) to e0/0 on the access switch. A single cable carries VLANs 10, 20 and 30.',
              'Excluded from every pool: .1 to .10 of each network, kept for the gateway, servers and printers. The first leased address is therefore .11.',
              'DHCP settings in both labs: DNS server 8.8.8.8 and domain name bsoft.com. Lease times: Sales lease 2 0 (2 days), HR lease 1 (1 day), IT lease 0 8 (8 hours).',
              'Pool names: VLAN10, VLAN20 and VLAN30. The name is only a label. What matters is that the network command matches the sub-interface or SVI network.',
            ]
          },

          { type: 'heading', text: 'Objectives' },
          {
            type: 'bullets',
            items: [
              'Create VLANs 10 (Sales), 20 (HR) and 30 (IT) with names on the access switch. In Lab 2 create them on MLS1 as well.',
              'Put every VPC-facing port of the access switch into its VLAN with switchport mode access and switchport access vlan.',
              'Make e0/0 a trunk with switchport trunk encapsulation dot1q first, then switchport mode trunk, and allow VLANs 10,20,30. Lab 1: only on SW1 (R1 uses sub-interfaces). Lab 2: on both MLS1 and SW2.',
              'Lab 1: on R1 bring up the physical e0/0 without an IP address, then create the sub-interfaces e0/0.10, e0/0.20 and e0/0.30, each with encapsulation dot1Q and the .1 gateway address of its VLAN.',
              'Lab 2: on MLS1 enable ip routing, then create the SVIs interface vlan 10, interface vlan 20 and interface vlan 30 with the .1 gateway address of each VLAN and no shutdown.',
              'Configure the DHCP server (R1 in Lab 1, MLS1 in Lab 2). First exclude .1 to .10 of every network with ip dhcp excluded-address. Do this before the pools, or you may get address conflicts.',
              'For every VLAN create a pool: ip dhcp pool VLANx, then network, default-router, dns-server, domain-name and the lease of the department.',
              'On every VPC type ip dhcp and confirm with show ip that it received an address of its own VLAN (starting at .11) and the gateway .1.',
              'Verify on the DHCP server with show ip dhcp pool, show ip dhcp binding, show ip dhcp conflict, show ip dhcp server statistics, show ip interface brief and show ip route. On the switches use show vlan brief and show interfaces trunk.',
              'Ping the gateway from a host, then ping a host of the same VLAN, then a host of a different VLAN. All should succeed. Run trace and read the first hop.',
              'Break something: shut down the gateway of VLAN 20 (R1 e0/0.20 or MLS1 interface vlan 20), run ip dhcp again on an HR host and see that it gets no address. Restore it. Then move one host port into the wrong VLAN and see which pool it gets.',
              'Save with write memory (or copy running-config startup-config), then test with reload.',
            ]
          },

          { type: 'heading', text: 'Think Before You Type' },
          {
            type: 'paragraph',
            text:
              'DHCP lets a host ask for its network settings instead of having them typed in. It takes four messages, called D-O-R-A: the host broadcasts a Discover, the server sends an Offer, the host broadcasts a Request for that address, and the server sends an Acknowledgment and starts the lease. Because the first message is a broadcast, it only reaches devices in the same VLAN. Here the DHCP server is also the gateway of every VLAN, so it has an interface in each VLAN and receives the broadcast directly. No ip helper-address is needed. The server decides which pool to use by looking at the interface where the request arrived: the pool whose network matches that interface answers. That is why the network command of a pool must match the sub-interface or SVI network. In Lab 1 that interface is a sub-interface of R1, which receives tagged frames over the single trunk. This design is called router-on-a-stick: one cable and one router port for any number of VLANs, but all routed traffic shares that one link. In Lab 2 the interface is the SVI of the VLAN. An SVI is only up when its VLAN exists and at least one port of that VLAN is up, which the trunk guarantees. The MLS also needs ip routing, otherwise it only switches. The addresses .1 to .10 are excluded from the pools, otherwise the server could hand the gateway address to a host. A DHCP pool needs five things: a network, a default router, a DNS server, a domain name and a lease time. The default router is always the address of the gateway interface, never the address of a PC. The lease format is days, then hours, then minutes, so lease 2 0 is 2 days and lease 0 8 is 8 hours. The pool must be built for every VLAN, because every VLAN is a different subnet. The VPCS hosts never ask for DHCP by themselves, so you must type ip dhcp on each one. On this switch image the command switchport trunk encapsulation dot1q must be typed before switchport mode trunk. Every VLAN must exist on every switch of the lab, MLS1 included, because VLANs are local to each switch.'
          },

          { type: 'heading', text: 'Verification' },
          {
            type: 'bullets',
            items: [
              'show vlan brief: VLANs 10, 20 and 30 are listed on the access switch with the right host ports under them (e0/1 and e0/2, e0/3 and e1/0, e1/1 and e1/2). The trunk port e0/0 does not appear in the list.',
              'show interfaces trunk: e0/0 is trunking with VLANs 10,20,30 allowed and forwarding, on SW1 in Lab 1 and on both MLS1 and SW2 in Lab 2.',
              'Lab 1, show ip interface brief on R1: e0/0 has no address but is up/up, and e0/0.10, e0/0.20 and e0/0.30 have their .1 address and are up/up.',
              'Lab 2, show ip interface brief on MLS1: Vlan10, Vlan20 and Vlan30 have their .1 address and are up/up.',
              'show ip route on the gateway: three connected (C) networks and the matching local (L) routes.',
              'show ip dhcp pool: three pools, VLAN10, VLAN20 and VLAN30, with the correct network and a growing number of leased addresses.',
              'show ip dhcp binding: one lease per VPC, in the subnet of its VLAN, starting at .11. The gateway address and .1 to .10 are never leased.',
              'show ip dhcp server statistics: the Discover, Offer, Request and Acknowledgment counters grow after every ip dhcp on a VPC.',
              'show ip on each VPC: address, mask, gateway, DNS server and domain come from DHCP and match its VLAN.',
              'ping and trace: replies to the gateway, inside a VLAN and between VLANs. From a host in another VLAN, the first hop is the gateway (.1) and the second hop is the destination.',
            ]
          },
        ],
        quickReference: [
          { label: 'Lab 1', value: '192.168.XX.0/24, gateway .1, router-on-a-stick, R1 is DHCP server' },
          { label: 'Lab 2', value: '10.10.XX.0/24, gateway .1, MLS1 with SVIs is DHCP server' },
          { label: 'VLANs', value: '10 Sales, 20 HR, 30 IT' },
          { label: 'Create VLAN', value: 'vlan <id> then name <text>' },
          { label: 'Access port', value: 'switchport mode access, switchport access vlan <id>' },
          { label: 'Trunk', value: 'switchport trunk encapsulation dot1q, switchport mode trunk, switchport trunk allowed vlan 10,20,30' },
          { label: 'Sub-interface', value: 'interface e0/0.<id>, encapsulation dot1Q <id>, ip address <ip> <mask>' },
          { label: 'SVI', value: 'ip routing, then interface vlan <id>, ip address <ip> <mask>, no shutdown' },
          { label: 'Exclude addresses', value: 'ip dhcp excluded-address <first> <last>' },
          { label: 'DHCP pool', value: 'ip dhcp pool <name>, network <net> <mask>, default-router <ip>' },
          { label: 'Pool options', value: 'dns-server <ip>, domain-name <name>, lease <days> <hours>' },
          { label: 'VPC DHCP', value: 'ip dhcp (release with ip dhcp -r)' },
          { label: 'Check DHCP', value: 'show ip dhcp pool, show ip dhcp binding, show ip dhcp conflict, show ip dhcp server statistics' },
          { label: 'Check switch', value: 'show vlan brief, show interfaces trunk' },
          { label: 'Check gateway', value: 'show ip interface brief, show ip route' },
        ],
      },
      {
        slug: 'dhcp-relay-ospf-lab',
        title: 'DHCP Relay Lab: Two Branches, an OSPF Core and One DHCP Server',
        group: 'Switching Labs',
        description:
          'Connect two branches, BR_BLR (router-on-a-stick) and BR_US (multilayer switch with SVIs), through an OSPF core, and serve all hosts from one central DHCP server with ip helper-address on every gateway.',
        blocks: [
          { type: 'heading', text: 'Scenario' },
          {
            type: 'paragraph',
            text:
              'The two branches from the previous lab are now connected to each other. BR_BLR uses 192.168.XX.0/24 with the gateway .100, and its gateway is the router RBLR, which is connected to SW1 with one trunk and uses sub-interfaces (router on a stick). BR_US uses 10.10.XX.0/24 with the gateway .254, and its gateway is the multilayer switch MLS1 with SVIs. In each branch, three devices sit in a line (SW1, SW2 and SW3 in BR_BLR, MLS1, SW4 and SW5 in BR_US), every device has four hosts, one per VLAN (10 HR, 20 IT, 30 Marketing, 40 Management), and each connection between two switches is four cables bundled into an LACP port-channel. Between the branches there is a routed core with three routers, R1, R2 and R3, connected as a triangle. RBLR connects to R1, and MLS1 connects to R3. All core links use 200.10.XX.0/24 and run OSPF process 200 in area 0. DHCP is no longer configured on the gateways. Instead, R2 is the central DHCP server for both branches, reachable on its loopback address 2.2.2.1, and every gateway interface forwards DHCP requests to it with ip helper-address. Every device starts in its factory state.'
          },

          { type: 'heading', text: 'Addressing Plan' },
          {
            type: 'bullets',
            items: [
              'Loopback 0 (/32): R1 1.1.1.1, R2 2.2.2.1, R3 3.3.3.1, RBLR 4.4.4.1 and MLS1 5.5.5.1. The loopback of R2, 2.2.2.1, is the DHCP server address used in every ip helper-address.',
              'Link 1, 200.10.1.0/24: RBLR e0/1 is .1 and R1 e0/0 is .2.',
              'Link 2, 200.10.2.0/24: R1 e0/1 is .1 and R2 e0/0 is .2.',
              'Link 3, 200.10.3.0/24: R1 e0/2 is .1 and R3 e0/0 is .2.',
              'Link 4, 200.10.4.0/24: R2 e0/1 is .1 and R3 e0/1 is .2.',
              'Link 5, 200.10.5.0/24: R3 e0/2 is .1 and MLS1 e2/0 is .2. On MLS1 this is a routed port (no switchport).',
              'BR_BLR VLANs: 192.168.10.0/24, 192.168.20.0/24, 192.168.30.0/24 and 192.168.40.0/24, all with the gateway .100 on RBLR e0/0.10 to e0/0.40. Hosts: VPC1 to VPC4 on SW1, VPC5 to VPC8 on SW2 and VPC9 to VPC12 on SW3, in VLAN order 10, 20, 30, 40.',
              'BR_US VLANs: 10.10.10.0/24, 10.10.20.0/24, 10.10.30.0/24 and 10.10.40.0/24, all with the gateway .254 on MLS1 Vlan10 to Vlan40. Hosts: VPC13 to VPC16 on MLS1, VPC17 to VPC20 on SW4 and VPC21 to VPC24 on SW5, in VLAN order 10, 20, 30, 40.',
              'BR_BLR host ports: SW1 e0/3, e1/0, e0/0, e0/2 for VLAN 10, 20, 30, 40. SW2 e0/2, e0/3, e1/0, e1/1. SW3 e0/1, e0/2, e0/3, e1/0.',
              'BR_US host ports: MLS1 e0/3, e1/0, e0/0, e0/2 for VLAN 10, 20, 30, 40. SW4 e0/2, e0/3, e1/0, e1/1. SW5 e0/1, e0/2, e0/3, e1/0.',
              'BR_BLR bundles (LACP): Po1 SW1 (active) e1/3, e1/2, e1/1, e0/1 to SW2 (passive) e2/0, e1/3, e1/2, e0/1. Po2 SW2 (active) e2/3, e2/2, e2/1, e0/0 to SW3 (passive) e1/3, e1/2, e1/1, e0/0. SW1 e2/0 is the single trunk to RBLR e0/0.',
              'BR_US bundles (LACP): Po1 MLS1 (active) e1/3, e1/2, e1/1, e0/1 to SW4 (passive) e2/0, e1/3, e1/2, e0/1. Po2 SW4 (active) e2/3, e2/2, e2/1, e0/0 to SW5 (passive) e1/3, e1/2, e1/1, e0/0.',
              'DHCP on R2: DNS server 8.8.8.8, domain name www.BSOFT.com, lease 2 days 0 hours. Eight pools, named BR_BLR_VLAN10 to BR_BLR_VLAN40 and BR_US_VLAN10 to BR_US_VLAN40. The eight gateway addresses are excluded.',
            ]
          },

          { type: 'heading', text: 'Objectives' },
          {
            type: 'bullets',
            items: [
              'Create VLANs 10, 20, 30 and 40 with names on all six switches: SW1, SW2, SW3, MLS1, SW4 and SW5.',
              'Put every VPC-facing port into its VLAN with switchport mode access and switchport access vlan.',
              'Bundle each switch-to-switch connection with LACP (active on the upper device, passive on the lower one) and configure the trunk only on the port-channel interface. Make SW1 e2/0 a trunk to RBLR.',
              'Configure a loopback 0 on every Layer 3 device and address the five core links. On MLS1 make the port to R3 a routed port with no switchport.',
              'Configure OSPF process 200 in area 0 on RBLR, R1, R2, R3 and MLS1. Advertise 200.10.0.0 0.0.255.255, the loopback, and on the gateways the VLAN subnets (192.168.0.0 on RBLR and 10.10.0.0 on MLS1).',
              'Verify with show ip ospf neighbor and show ip route ospf, and ping 2.2.2.1 from RBLR and from MLS1 before configuring DHCP.',
              'On RBLR create the sub-interfaces e0/0.10 to e0/0.40 (encapsulation dot1Q, gateway .100). On MLS1 enable ip routing and create the SVIs (gateway .254). On every sub-interface and SVI add ip helper-address 2.2.2.1.',
              'Configure R2 as DHCP server for both branches: exclude the eight gateway addresses and create eight pools, each with network, default-router, dns-server, domain-name and lease 2 0.',
              'On all 24 VPCs type ip dhcp and confirm with show ip that the address, gateway and DNS server are correct.',
              'Verify on R2 with show ip dhcp binding and show ip dhcp pool, and on a gateway with show run interface e0/0.10 or show run interface vlan 10.',
              'Ping and trace across the core, for example VPC1 to VPC13 and VPC2 to VPC24, and read every hop.',
              'Shut down R1 e0/1 and see that OSPF reroutes through R3 and the DHCP server stays reachable. Restore it. Then remove ip helper-address from RBLR e0/0.20 and see that VLAN 20 hosts of BR_BLR can no longer get an address while the other VLANs still can. Restore it.',
              'Save with copy running-config startup-config on every device, then test with reload.',
            ]
          },

          { type: 'heading', text: 'Think Before You Type' },
          {
            type: 'paragraph',
            text:
              'A DHCP client does not know any address yet, so it sends its Discover as a broadcast to 255.255.255.255 from 0.0.0.0, using UDP port 68 to port 67. A broadcast stays inside its own VLAN and routers do not forward it. In the previous lab the DHCP server was the gateway, so it received the broadcast directly. Here the server R2 is in another network, possibly in another branch, so the broadcast would never reach it. The solution is the DHCP relay agent, which Cisco calls ip helper-address. You configure it on the gateway interface of every VLAN, which is the sub-interface on a router on a stick or the SVI on a multilayer switch, and the address you give is the real DHCP server. The gateway then takes the broadcast and sends it as a unicast to the server, using the gateway interface address as the source. The server compares that source address with its pools and uses the pool whose network contains it, which is why one server can serve many VLANs and many branches. Inside the pool, default-router is the gateway of that network, so the client learns where to send its traffic. The reply is a unicast back to the gateway, which delivers it to the client. For this to work, three things must be true: the gateway must reach 2.2.2.1, R2 must be able to route back to the gateway networks, and the helper address must be configured on every VLAN gateway. OSPF takes care of the first two: all core links, the loopbacks and the VLAN subnets are advertised in area 0. Using a loopback as the DHCP server address is better than a physical interface address, because it stays reachable as long as any path to R2 exists, and the triangle R1, R2, R3 gives two paths. Remember that the helper address is set on the gateways, not on the server, and that the gateways no longer need any pool. The gateway addresses must still be excluded on the server, otherwise it could lease them to a host.'
          },

          { type: 'heading', text: 'Verification' },
          {
            type: 'bullets',
            items: [
              'show vlan brief and show etherchannel summary on the switches: all VLANs exist, Po1 and Po2 have the flags SU, and the four members of each bundle are flagged P.',
              'show ip ospf neighbor: RBLR has 1 neighbor, R1 has 3, R2 has 2, R3 has 3 and MLS1 has 1, all in state FULL.',
              'show ip route ospf on R2: routes to 192.168.10.0 to 192.168.40.0 and to 10.10.10.0 to 10.10.40.0, as well as to the loopbacks 1.1.1.1, 3.3.3.1, 4.4.4.1 and 5.5.5.1.',
              'ping 2.2.2.1 from RBLR and MLS1: replies. This is the DHCP server address that the relay uses.',
              'show run interface e0/0.10 on RBLR and show run interface vlan 10 on MLS1: the gateway address and ip helper-address 2.2.2.1 are present.',
              'show ip dhcp pool on R2: eight pools with the correct networks and a growing number of leased addresses.',
              'show ip dhcp binding on R2: 24 leases, 12 in 192.168.X.0 and 12 in 10.10.X.0, and never a gateway address. RBLR and MLS1 show no leases because they only relay.',
              'show ip on each VPC: address, mask, gateway (.100 or .254) and DNS server match its VLAN and branch.',
              'ping and trace across the core: replies between branches. From VPC1 to VPC13 the first hop is 192.168.10.100 and the last router is 10.10.10.254.',
            ]
          },
        ],
        quickReference: [
          { label: 'BR_BLR', value: '192.168.XX.0/24, gateway .100, RBLR router on a stick' },
          { label: 'BR_US', value: '10.10.XX.0/24, gateway .254, MLS1 with SVIs' },
          { label: 'Core', value: 'OSPF 200, area 0, links 200.10.XX.0/24' },
          { label: 'DHCP server', value: 'R2, loopback 2.2.2.1, 8 pools' },
          { label: 'Loopback', value: 'interface loopback 0, ip address <ip> 255.255.255.255' },
          { label: 'Routed port', value: 'no switchport, then ip address <ip> <mask>' },
          { label: 'OSPF', value: 'router ospf 200, network <net> <wildcard> area 0' },
          { label: 'Relay agent', value: 'ip helper-address 2.2.2.1 (on the gateway interface)' },
          { label: 'Sub-interface', value: 'interface e0/0.<id>, encapsulation dot1Q <id>, ip address <ip> <mask>' },
          { label: 'SVI', value: 'ip routing, interface vlan <id>, ip address <ip> <mask>' },
          { label: 'Exclude address', value: 'ip dhcp excluded-address <ip>' },
          { label: 'DHCP pool', value: 'ip dhcp pool <name>, network, default-router, dns-server, domain-name, lease' },
          { label: 'LACP member', value: 'channel-group <n> mode active | passive' },
          { label: 'VPC DHCP', value: 'ip dhcp (release with ip dhcp -r)' },
          { label: 'Check OSPF', value: 'show ip ospf neighbor, show ip route ospf' },
          { label: 'Check DHCP', value: 'show ip dhcp binding, show ip dhcp pool' },
        ],
      },
      {
        slug: 'vtp-labs',
        title: 'VTP Labs (Server, Client & Transparent)',
        group: 'Switching Labs',
        description:
          'Explore VLAN Trunking Protocol (VTP) across three scenarios: multi-server synchronization, server-client updates, and transparent mode forwarding. Each scenario uses a router-on-a-stick for inter-VLAN routing.',
        blocks: [
          { type: 'heading', text: 'Scenario' },
          {
            type: 'paragraph',
            text:
              'This lab is divided into three parts to demonstrate how VTP manages the VLAN database across a network. In LAB-1, three switches act as VTP Servers (SW1, SW2, SW3), where any switch can create or modify VLANs and synchronize the domain. In LAB-2, a VTP Server (SW4) distributes VLANs to two VTP Clients (SW5, SW6), which can only listen and apply changes. In LAB-3, a Transparent switch (SW8) sits between a Server (SW7) and a Client (SW9); it forwards VTP advertisements to the client without applying them locally, while maintaining its own isolated VLAN database. In all three parts, a single router (R1, R2, R3) provides inter-VLAN routing using a router-on-a-stick configuration over a trunk link.'
          },

          { type: 'heading', text: 'Addressing Plan' },
          {
            type: 'bullets',
            items: [
              'VLANs map to subnets using the formula 192.168.N.0/24, where N is the VLAN ID divided by 100.',
              'LAB-1: R1 uses subnets 192.168.1.0 (VLAN 100), 192.168.2.0 (VLAN 200), and 192.168.3.0 (VLAN 300).',
              'LAB-2: R2 uses subnet 192.168.4.0 (VLAN 400).',
              'LAB-3: R3 uses subnet 192.168.6.0 (VLAN 600). VLAN 700 remains local to SW8 with no gateway.',
              'The gateway is always the .254 address on the respective router sub-interface.',
              'Trunk ports interconnect the switches (e1/3 to e2/0, and e2/3 to e1/3) and connect the first switch of each lab to the router (e2/0 to e0/0).',
            ]
          },

          { type: 'heading', text: 'Objectives' },
          {
            type: 'bullets',
            items: [
              'Configure VTP with domain BSOFT, version 2, and password cisco123 on all switches.',
              'Set VTP modes to match the specific lab requirements: Server, Client, or Transparent.',
              'Configure the inter-switch and switch-to-router links as 802.1Q trunks.',
              'Create the required sub-interfaces on the routers with dot1Q encapsulation and IP addresses.',
              'Verify VTP synchronization using show vtp status and confirm VLAN propagation with show vlan brief.',
              'Assign host ports to their VLANs only after the VLANs have arrived via VTP.',
              'In LAB-2, attempt to create a VLAN on a client switch to verify that the action is rejected.',
              'In LAB-3, observe that VLAN 600 passes through the Transparent switch to the Client, but is not added to the Transparent switch\'s database.',
              'In LAB-3, manually create VLAN 600 on the Transparent switch to allow user data traffic to cross it successfully.',
            ]
          },

          { type: 'heading', text: 'Think Before You Type' },
          {
            type: 'paragraph',
            text:
              'VTP copies the VLAN database from switch to switch over trunk links, preventing you from having to create VLANs manually on every device. A switch only accepts a VTP advertisement if it matches the domain name and password, and carries a higher configuration revision number. Server mode allows full control, while Client mode only listens and forwards. Transparent mode ignores VTP updates entirely—keeping its revision at 0 and storing VLANs in its local running configuration—but still forwards the advertisements downstream. Keep in mind that VTP only distributes the VLAN definitions; it does not assign host ports. Furthermore, while a transparent switch will forward a VTP update for a VLAN, user traffic for that VLAN cannot pass through the transparent switch unless the VLAN is also created locally on it.'
          },

          { type: 'heading', text: 'Verification' },
          {
            type: 'bullets',
            items: [
              'show vtp status: Confirms the VTP Operating Mode, Domain Name (BSOFT), and Configuration Revision. Servers and Clients in the same domain should share the same revision number.',
              'show vlan brief: Confirms that VLANs created on the server have successfully populated the database of other switches (excluding Transparent switches).',
              'show ip route: On the routers, confirms the connected (C) subnets on the respective sub-interfaces.',
              'ping: Verifies connectivity within the same VLAN across different switches, and between different VLANs via the router gateways.',
            ]
          }
        ],
        quickReference: [
          { label: 'VTP Domain', value: 'vtp domain <name>' },
          { label: 'VTP Password', value: 'vtp password <password>' },
          { label: 'VTP Version', value: 'vtp version 2' },
          { label: 'VTP Mode', value: 'vtp mode [server | client | transparent]' },
          { label: 'Show VTP', value: 'show vtp status' },
          { label: 'Trunk port', value: 'switchport trunk encapsulation dot1q, then switchport mode trunk' },
          { label: 'Sub-interface', value: 'interface e0/0.<id>' },
          { label: 'Tag match', value: 'encapsulation dot1Q <id>' },
          { label: 'Create VLAN', value: 'vlan <id> then name <text>' },
          { label: 'Assign VLAN', value: 'switchport access vlan <id>' },
          { label: 'Show VLANs', value: 'show vlan brief' },
        ],
      },
      {
        slug: 'dhcp-relay-ospf-lab-acl',
        title: 'DHCP Relay Lab: Two Branches, an OSPF Core , One DHCP Server and Vlan Restriciton ACL',
        group: 'Switching Labs',
        description:
          'Connect two branches, BR_BLR (router-on-a-stick) and BR_US (multilayer switch with SVIs), through an OSPF core, serve all hosts from one central DHCP server with ip helper-address on every gateway, and then restrict traffic between VLANs with extended ACLs.',
        blocks: [
          { type: 'heading', text: 'Scenario' },
          {
            type: 'paragraph',
            text:
              'The two branches from the previous lab are now connected to each other. BR_BLR uses 192.168.XX.0/24 with the gateway .100, and its gateway is the router RBLR, which is connected to SW1 with one trunk and uses sub-interfaces (router on a stick). BR_US uses 10.10.XX.0/24 with the gateway .254, and its gateway is the multilayer switch MLS1 with SVIs. In each branch, three devices sit in a line (SW1, SW2 and SW3 in BR_BLR, MLS1, SW4 and SW5 in BR_US), every device has four hosts, one per VLAN (10 HR, 20 IT, 30 Marketing, 40 Management), and each connection between two switches is four cables bundled into an LACP port-channel. Between the branches there is a routed core with three routers, R1, R2 and R3, connected as a triangle. RBLR connects to R1, and MLS1 connects to R3. All core links use 200.10.XX.0/24 and run OSPF process 200 in area 0. DHCP is no longer configured on the gateways. Instead, R2 is the central DHCP server for both branches, reachable on its loopback address 2.2.2.1, and every gateway interface forwards DHCP requests to it with ip helper-address. Once everything works, management adds an access policy that is the same in both branches: VLAN 10 and VLAN 20 must not access VLAN 40, but VLAN 30 can, and nobody from VLAN 10 may access VLAN 20 and VLAN 30 except the host with the address x.x.10.1. Every device starts in its factory state.'
          },

          { type: 'heading', text: 'Addressing Plan' },
          {
            type: 'bullets',
            items: [
              'Loopback 0 (/32): R1 1.1.1.1, R2 2.2.2.1, R3 3.3.3.1, RBLR 4.4.4.1 and MLS1 5.5.5.1. The loopback of R2, 2.2.2.1, is the DHCP server address used in every ip helper-address.',
              'Link 1, 200.10.1.0/24: RBLR e0/1 is .1 and R1 e0/0 is .2.',
              'Link 2, 200.10.2.0/24: R1 e0/1 is .1 and R2 e0/0 is .2.',
              'Link 3, 200.10.3.0/24: R1 e0/2 is .1 and R3 e0/0 is .2.',
              'Link 4, 200.10.4.0/24: R2 e0/1 is .1 and R3 e0/1 is .2.',
              'Link 5, 200.10.5.0/24: R3 e0/2 is .1 and MLS1 e2/0 is .2. On MLS1 this is a routed port (no switchport).',
              'BR_BLR VLANs: 192.168.10.0/24, 192.168.20.0/24, 192.168.30.0/24 and 192.168.40.0/24, all with the gateway .100 on RBLR e0/0.10 to e0/0.40. Hosts: VPC1 to VPC4 on SW1, VPC5 to VPC8 on SW2 and VPC9 to VPC12 on SW3, in VLAN order 10, 20, 30, 40.',
              'BR_US VLANs: 10.10.10.0/24, 10.10.20.0/24, 10.10.30.0/24 and 10.10.40.0/24, all with the gateway .254 on MLS1 Vlan10 to Vlan40. Hosts: VPC13 to VPC16 on MLS1, VPC17 to VPC20 on SW4 and VPC21 to VPC24 on SW5, in VLAN order 10, 20, 30, 40.',
              'BR_BLR host ports: SW1 e0/3, e1/0, e0/0, e0/2 for VLAN 10, 20, 30, 40. SW2 e0/2, e0/3, e1/0, e1/1. SW3 e0/1, e0/2, e0/3, e1/0.',
              'BR_US host ports: MLS1 e0/3, e1/0, e0/0, e0/2 for VLAN 10, 20, 30, 40. SW4 e0/2, e0/3, e1/0, e1/1. SW5 e0/1, e0/2, e0/3, e1/0.',
              'BR_BLR bundles (LACP): Po1 SW1 (active) e1/3, e1/2, e1/1, e0/1 to SW2 (passive) e2/0, e1/3, e1/2, e0/1. Po2 SW2 (active) e2/3, e2/2, e2/1, e0/0 to SW3 (passive) e1/3, e1/2, e1/1, e0/0. SW1 e2/0 is the single trunk to RBLR e0/0.',
              'BR_US bundles (LACP): Po1 MLS1 (active) e1/3, e1/2, e1/1, e0/1 to SW4 (passive) e2/0, e1/3, e1/2, e0/1. Po2 SW4 (active) e2/3, e2/2, e2/1, e0/0 to SW5 (passive) e1/3, e1/2, e1/1, e0/0.',
              'DHCP on R2: DNS server 8.8.8.8, domain name www.BSOFT.com, lease 2 days 0 hours. Eight pools, named BR_BLR_VLAN10 to BR_BLR_VLAN40 and BR_US_VLAN10 to BR_US_VLAN40. The eight gateway addresses are excluded.',
              'Access policy (extended ACLs, inbound): BR_BLR_VLAN10_IN and BR_BLR_VLAN20_IN on RBLR e0/0.10 and e0/0.20, BR_US_VLAN10_IN and BR_US_VLAN20_IN on MLS1 Vlan10 and Vlan20. VLAN 30 and VLAN 40 have no ACL. The exception host is 192.168.10.1 in BR_BLR and 10.10.10.1 in BR_US.',
            ]
          },

          { type: 'heading', text: 'Objectives' },
          {
            type: 'bullets',
            items: [
              'Create VLANs 10, 20, 30 and 40 with names on all six switches: SW1, SW2, SW3, MLS1, SW4 and SW5.',
              'Put every VPC-facing port into its VLAN with switchport mode access and switchport access vlan.',
              'Bundle each switch-to-switch connection with LACP (active on the upper device, passive on the lower one) and configure the trunk only on the port-channel interface. Make SW1 e2/0 a trunk to RBLR.',
              'Configure a loopback 0 on every Layer 3 device and address the five core links. On MLS1 make the port to R3 a routed port with no switchport.',
              'Configure OSPF process 200 in area 0 on RBLR, R1, R2, R3 and MLS1. Advertise 200.10.0.0 0.0.255.255, the loopback, and on the gateways the VLAN subnets (192.168.0.0 on RBLR and 10.10.0.0 on MLS1).',
              'Verify with show ip ospf neighbor and show ip route ospf, and ping 2.2.2.1 from RBLR and from MLS1 before configuring DHCP.',
              'On RBLR create the sub-interfaces e0/0.10 to e0/0.40 (encapsulation dot1Q, gateway .100). On MLS1 enable ip routing and create the SVIs (gateway .254). On every sub-interface and SVI add ip helper-address 2.2.2.1.',
              'Configure R2 as DHCP server for both branches: exclude the eight gateway addresses and create eight pools, each with network, default-router, dns-server, domain-name and lease 2 0.',
              'On all 24 VPCs type ip dhcp and confirm with show ip that the address, gateway and DNS server are correct.',
              'Verify on R2 with show ip dhcp binding and show ip dhcp pool, and on a gateway with show run interface e0/0.10 or show run interface vlan 10.',
              'Ping and trace across the core, for example VPC1 to VPC13 and VPC2 to VPC24, and read every hop. Do this before the ACLs, because VPC2 to VPC24 (VLAN 20 to VLAN 40) will be blocked afterwards.',
              'Requirement 1, protect VLAN 40: create the extended ACLs BR_BLR_VLAN10_IN and BR_BLR_VLAN20_IN on RBLR and BR_US_VLAN10_IN and BR_US_VLAN20_IN on MLS1. Each one denies its VLAN subnet towards 192.168.40.0 and 10.10.40.0 (both branches). Apply them with ip access-group <name> in on e0/0.10 and e0/0.20 (RBLR) and on interface vlan 10 and vlan 20 (MLS1). VLAN 30 gets no ACL, so it can still reach VLAN 40 in both branches. Test: VPC2 to VPC4 and VPC2 to VPC16 fail, VPC3 to VPC4 and VPC3 to VPC16 work.',
              'Requirement 2, restrict VLAN 10: in the two VLAN 10 ACLs, after the VLAN 40 denies, add permit ip host x.x.10.1 any (192.168.10.1 in BR_BLR, 10.10.10.1 in BR_US), then deny the VLAN 10 subnet towards 192.168.20.0, 10.10.20.0, 192.168.30.0 and 10.10.30.0, and finish with permit ip any any. The order matters because the first match wins. Let VPC1 and VPC13 type ip dhcp first so they receive the .1 address. Test: VPC1 to VPC2 works, VPC5 to VPC2 and VPC5 to VPC3 fail, and VPC1 to VPC4 still fails because requirement 1 applies to .1 as well. Check the hit counters with show access-lists.',
              'Shut down R1 e0/1 and see that OSPF reroutes through R3 and the DHCP server stays reachable. Restore it. Then remove ip helper-address from RBLR e0/0.20 and see that VLAN 20 hosts of BR_BLR can no longer get an address while the other VLANs still can. Restore it.',
              'Save with copy running-config startup-config on every device, then test with reload.',
            ]
          },

          { type: 'heading', text: 'Think Before You Type' },
          {
            type: 'paragraph',
            text:
              'A DHCP client does not know any address yet, so it sends its Discover as a broadcast to 255.255.255.255 from 0.0.0.0, using UDP port 68 to port 67. A broadcast stays inside its own VLAN and routers do not forward it. In the previous lab the DHCP server was the gateway, so it received the broadcast directly. Here the server R2 is in another network, possibly in another branch, so the broadcast would never reach it. The solution is the DHCP relay agent, which Cisco calls ip helper-address. You configure it on the gateway interface of every VLAN, which is the sub-interface on a router on a stick or the SVI on a multilayer switch, and the address you give is the real DHCP server. The gateway then takes the broadcast and sends it as a unicast to the server, using the gateway interface address as the source. The server compares that source address with its pools and uses the pool whose network contains it, which is why one server can serve many VLANs and many branches. Inside the pool, default-router is the gateway of that network, so the client learns where to send its traffic. The reply is a unicast back to the gateway, which delivers it to the client. For this to work, three things must be true: the gateway must reach 2.2.2.1, R2 must be able to route back to the gateway networks, and the helper address must be configured on every VLAN gateway. OSPF takes care of the first two: all core links, the loopbacks and the VLAN subnets are advertised in area 0. Using a loopback as the DHCP server address is better than a physical interface address, because it stays reachable as long as any path to R2 exists, and the triangle R1, R2, R3 gives two paths. Remember that the helper address is set on the gateways, not on the server, and that the gateways no longer need any pool. The gateway addresses must still be excluded on the server, otherwise it could lease them to a host.'
          },
          {
            type: 'paragraph',
            text:
              'The access policy is a different problem. All traffic between VLANs, and between the branches, has to pass through a gateway, so the gateway is where you filter. The best place for an extended ACL is as close to the source as possible, so you apply it inbound on the gateway interface of the source VLAN, which is the sub-interface on RBLR and the SVI on MLS1. The packet is then dropped before it enters the core. Only VLAN 10 and VLAN 20 need an ACL, because VLAN 30 and VLAN 40 are never blocked as a source. An ACL is read from top to bottom and the first match wins, so the order of the VLAN 10 list is the whole trick: first deny VLAN 40 for everybody in VLAN 10, then permit the single host x.x.10.1, and only after that deny VLAN 20 and VLAN 30. The host .1 is therefore allowed to reach VLAN 20 and VLAN 30 but never VLAN 40. Each list names the destination subnets of both branches, so the policy also works across the core. The last line, permit ip any any, is essential: every ACL ends with an invisible deny, and without that line the VLAN would lose everything else, including DHCP. DHCP itself is not affected, because the client broadcast comes from 0.0.0.0 and matches none of the deny lines. Note that .1 is only the first address of the pool, so the host that asks first receives it.'
          },

          { type: 'heading', text: 'Verification' },
          {
            type: 'bullets',
            items: [
              'show vlan brief and show etherchannel summary on the switches: all VLANs exist, Po1 and Po2 have the flags SU, and the four members of each bundle are flagged P.',
              'show ip ospf neighbor: RBLR has 1 neighbor, R1 has 3, R2 has 2, R3 has 3 and MLS1 has 1, all in state FULL.',
              'show ip route ospf on R2: routes to 192.168.10.0 to 192.168.40.0 and to 10.10.10.0 to 10.10.40.0, as well as to the loopbacks 1.1.1.1, 3.3.3.1, 4.4.4.1 and 5.5.5.1.',
              'ping 2.2.2.1 from RBLR and MLS1: replies. This is the DHCP server address that the relay uses.',
              'show run interface e0/0.10 on RBLR and show run interface vlan 10 on MLS1: the gateway address and ip helper-address 2.2.2.1 are present.',
              'show ip dhcp pool on R2: eight pools with the correct networks and a growing number of leased addresses.',
              'show ip dhcp binding on R2: 24 leases, 12 in 192.168.X.0 and 12 in 10.10.X.0, and never a gateway address. RBLR and MLS1 show no leases because they only relay.',
              'show ip on each VPC: address, mask, gateway (.100 or .254) and DNS server match its VLAN and branch.',
              'ping and trace across the core before the ACLs: replies between branches. From VPC1 to VPC13 the first hop is 192.168.10.100 and the last router is 10.10.10.254.',
              'show access-lists on RBLR and MLS1: four ACLs in total, each with match counters that grow when you test. show run interface e0/0.10 and show run interface vlan 20 show the ip access-group line in the correct direction.',
              'Requirement 1: VPC2 (VLAN 20) to VPC4 and VPC16 (VLAN 40) fails, VPC1 (.1) to VPC4 fails, VPC3 (VLAN 30) to VPC4 and VPC16 works.',
              'Requirement 2: VPC1 (192.168.10.1) to VPC2 and VPC3 works, VPC5 (another VLAN 10 host) to VPC2 and VPC3 fails, VPC13 (10.10.10.1) to VPC14 and VPC15 works, VPC17 to VPC14 fails. VLAN 10 hosts can still reach other VLAN 10 hosts and get their DHCP address.',
            ]
          },
        ],
        quickReference: [
          { label: 'BR_BLR', value: '192.168.XX.0/24, gateway .100, RBLR router on a stick' },
          { label: 'BR_US', value: '10.10.XX.0/24, gateway .254, MLS1 with SVIs' },
          { label: 'Core', value: 'OSPF 200, area 0, links 200.10.XX.0/24' },
          { label: 'DHCP server', value: 'R2, loopback 2.2.2.1, 8 pools' },
          { label: 'Loopback', value: 'interface loopback 0, ip address <ip> 255.255.255.255' },
          { label: 'Routed port', value: 'no switchport, then ip address <ip> <mask>' },
          { label: 'OSPF', value: 'router ospf 200, network <net> <wildcard> area 0' },
          { label: 'Relay agent', value: 'ip helper-address 2.2.2.1 (on the gateway interface)' },
          { label: 'Sub-interface', value: 'interface e0/0.<id>, encapsulation dot1Q <id>, ip address <ip> <mask>' },
          { label: 'SVI', value: 'ip routing, interface vlan <id>, ip address <ip> <mask>' },
          { label: 'Exclude address', value: 'ip dhcp excluded-address <ip>' },
          { label: 'DHCP pool', value: 'ip dhcp pool <name>, network, default-router, dns-server, domain-name, lease' },
          { label: 'LACP member', value: 'channel-group <n> mode active | passive' },
          { label: 'VPC DHCP', value: 'ip dhcp (release with ip dhcp -r)' },
          { label: 'Extended ACL', value: 'ip access-list extended <name>, then deny | permit ip <src> <wildcard> <dst> <wildcard>' },
          { label: 'Single host', value: 'permit ip host <ip> any' },
          { label: 'Apply ACL', value: 'ip access-group <name> in (on the sub-interface or SVI of the source VLAN)' },
          { label: 'Policy', value: 'VLAN 10 and 20 deny VLAN 40; VLAN 10 deny VLAN 20 and 30 except x.x.10.1; end with permit ip any any' },
          { label: 'Check OSPF', value: 'show ip ospf neighbor, show ip route ospf' },
          { label: 'Check DHCP', value: 'show ip dhcp binding, show ip dhcp pool' },
          { label: 'Check ACL', value: 'show access-lists, show ip interface <int> | include access list' },
        ],
      },
      {
        slug: 'nat-ospf-diamond-lab',
        title: 'NAT Lab: Two CE Branches, a Four-Router OSPF Diamond Core, Default Routes and Local DHCP',
        group: 'Switching Labs',
        description:
          'Connect two branches, BR_BLR (CE router with router-on-a-stick) and BR_US (CE multilayer switch with SVIs), through a four-router OSPF core in a diamond shape. Each CE uses a default route towards the core, translates its private subnets with NAT overload and is the DHCP server of its own branch.',
        blocks: [
          { type: 'heading', text: 'Scenario' },
          {
            type: 'paragraph',
            text:
              'Two branches are connected through a service provider core. BR_BLR uses 192.168.XX.0/24 with the gateway .100, and its gateway is the CE router RBLR, which is connected to SW1 with one trunk and uses sub-interfaces (router on a stick). BR_US uses 10.10.XX.0/24 with the gateway .100, and its gateway is the CE multilayer switch MLS1 with SVIs. In each branch, three devices sit in a line (SW1, SW2 and SW3 in BR_BLR, MLS1, SW4 and SW5 in BR_US), every device has four hosts, one per VLAN (10 HR, 20 IT, 30 Marketing, 40 Management), and each connection between two switches is four cables bundled into an LACP port-channel. The core has four routers, R1, R2, R3 and R4, connected in a diamond: R1 is the left corner and connects to RBLR, R2 is the top corner, R3 is the right corner and connects to MLS1, and R4 is the bottom corner. Their loopbacks are 1.1.1.1, 2.2.2.1, 3.3.3.1 and 4.4.4.1. All core links use 200.10.XX.0/24 and run OSPF process 100 in area 0. The two CE devices do not run OSPF. Each of them has a default route towards the core and uses NAT overload to hide its private subnets behind the address of its core-facing interface. Each CE is also the DHCP server of its own branch. Every device starts in its factory state.'
          },

          { type: 'heading', text: 'Addressing Plan' },
          {
            type: 'bullets',
            items: [
              'Loopback 0 (/32): R1 1.1.1.1, R2 2.2.2.1, R3 3.3.3.1 and R4 4.4.4.1. The CE devices have no loopback.',
              'Link 1, 200.10.1.0/24: R1 e0/1 is .1 and R2 e0/0 is .2.',
              'Link 2, 200.10.2.0/24: R2 e0/1 is .1 and R3 e0/0 is .2.',
              'Link 3, 200.10.3.0/24: R1 e0/2 is .1 and R4 e0/0 is .2.',
              'Link 4, 200.10.4.0/24: R4 e0/1 is .1 and R3 e0/1 is .2.',
              'Link 5, 200.10.5.0/24: R1 e0/0 is .1 and RBLR e0/1 is .2. This is the NAT outside interface of RBLR.',
              'Link 6, 200.10.6.0/24: R3 e0/2 is .1 and MLS1 e2/0 is .2. On MLS1 this is a routed port (no switchport) and the NAT outside interface.',
              'BR_BLR VLANs: 192.168.10.0/24, 192.168.20.0/24, 192.168.30.0/24 and 192.168.40.0/24, all with the gateway .100 on RBLR e0/0.10 to e0/0.40. Hosts: VPC1 to VPC4 on SW1, VPC5 to VPC8 on SW2 and VPC9 to VPC12 on SW3, in VLAN order 10, 20, 30, 40.',
              'BR_US VLANs: 10.10.10.0/24, 10.10.20.0/24, 10.10.30.0/24 and 10.10.40.0/24, all with the gateway .100 on MLS1 Vlan10 to Vlan40. Hosts: VPC13 to VPC16 on MLS1, VPC17 to VPC20 on SW4 and VPC21 to VPC24 on SW5, in VLAN order 10, 20, 30, 40.',
              'BR_BLR host ports: SW1 e0/3, e1/0, e0/0, e0/2 for VLAN 10, 20, 30, 40. SW2 e0/2, e0/3, e1/0, e1/1. SW3 e0/1, e0/2, e0/3, e1/0.',
              'BR_US host ports: MLS1 e0/3, e1/0, e0/0, e0/2 for VLAN 10, 20, 30, 40. SW4 e0/2, e0/3, e1/0, e1/1. SW5 e0/1, e0/2, e0/3, e1/0.',
              'BR_BLR bundles (LACP): Po1 SW1 (active) e1/3, e1/2, e1/1, e0/1 to SW2 (passive) e2/0, e1/3, e1/2, e0/1. Po2 SW2 (active) e2/3, e2/2, e2/1, e0/0 to SW3 (passive) e1/3, e1/2, e1/1, e0/0. SW1 e2/0 is the single trunk to RBLR e0/0.',
              'BR_US bundles (LACP): Po1 MLS1 (active) e1/3, e1/2, e1/1, e0/1 to SW4 (passive) e2/0, e1/3, e1/2, e0/1. Po2 SW4 (active) e2/3, e2/2, e2/1, e0/0 to SW5 (passive) e1/3, e1/2, e1/1, e0/0.',
              'DHCP on each CE: DNS server 8.8.8.8, domain name www.BSOFT.com, lease 2 days 0 hours. RBLR has the pools BR_BLR_VLAN10 to BR_BLR_VLAN40 and MLS1 has BR_US_VLAN10 to BR_US_VLAN40. The four gateway addresses (.100) of each branch are excluded.',
              'NAT on each CE: ip nat inside on every sub-interface (RBLR) or SVI (MLS1), ip nat outside on the core-facing port, access-list 1 permitting 192.168.0.0 0.0.255.255 on RBLR and 10.10.0.0 0.0.255.255 on MLS1, and ip nat inside source list 1 interface <outside port> overload.',
              'Default routes: RBLR ip route 0.0.0.0 0.0.0.0 200.10.5.1 and MLS1 ip route 0.0.0.0 0.0.0.0 200.10.6.1.',
            ]
          },

          { type: 'heading', text: 'Objectives' },
          {
            type: 'bullets',
            items: [
              'Create VLANs 10, 20, 30 and 40 with names on all six switches: SW1, SW2, SW3, MLS1, SW4 and SW5.',
              'Put every VPC-facing port into its VLAN with switchport mode access and switchport access vlan.',
              'Bundle each switch-to-switch connection with LACP (active on the upper device, passive on the lower one) and configure the trunk only on the port-channel interface. Make SW1 e2/0 a trunk to RBLR.',
              'Configure a loopback 0 on R1, R2, R3 and R4 and address the six links. On MLS1 make the port to R3 a routed port with no switchport.',
              'Configure OSPF process 100 in area 0 on R1, R2, R3 and R4 only. Advertise 200.10.0.0 0.0.255.255 and the loopback. RBLR and MLS1 do not run OSPF.',
              'Verify with show ip ospf neighbor and show ip route ospf. Every core router must have two FULL neighbours and must know all four loopbacks and all six links.',
              'On RBLR create the sub-interfaces e0/0.10 to e0/0.40 (encapsulation dot1Q, gateway .100). On MLS1 enable ip routing and create the SVIs (gateway .100).',
              'Configure the DHCP server on RBLR and on MLS1: exclude the four gateway addresses and create four pools on each, with network, default-router, dns-server, domain-name and lease 2 0.',
              'Configure the default route on RBLR (next hop 200.10.5.1) and on MLS1 (next hop 200.10.6.1). Verify with show ip route and ping 4.4.4.1 from the CE.',
              'Configure NAT overload on both CEs as described in the addressing plan.',
              'On all 24 VPCs type ip dhcp and confirm with show ip that the address, gateway (.100) and DNS server are correct.',
              'From VPC1 and VPC13 ping all four loopbacks and the far CE link address (200.10.6.2 from BR_BLR, 200.10.5.2 from BR_US). Check show ip nat translations and show ip nat statistics on the CE. Then ping VPC1 to VPC13 and explain why it fails.',
              'Shut down R1 e0/1 (link 1) and see that OSPF reroutes through R4 and R3 and the loopback pings still work. Restore it. Then remove the default route from RBLR, see that BR_BLR loses the core, and restore it.',
              'Save with copy running-config startup-config on every device, then test with reload.',
            ]
          },

          { type: 'heading', text: 'Think Before You Type' },
          {
            type: 'paragraph',
            text:
              'The core belongs to the provider, and the two CE devices belong to the customer. A customer device does not need to run the routing protocol of the core. It only needs one answer to the question "where do I send everything I do not know?", and that answer is a default route towards the core router it is connected to. This is why RBLR points to 200.10.5.1 (R1) and MLS1 points to 200.10.6.1 (R3), and why neither of them has a router ospf section. The core, on the other hand, must know how to come back. The network statement 200.10.0.0 0.0.255.255 on R1, R2, R3 and R4 also covers link 5 and link 6, so the link addresses of both CE devices are known in the whole diamond. The diamond gives every router two paths to every other router: R1 reaches R3 through R2 or through R4, so if one link fails OSPF simply takes the other.'
          },
          {
            type: 'paragraph',
            text:
              'The private subnets 192.168.X.0 and 10.10.X.0 must never enter the core, because the core has no routes for them and private addresses can overlap with other customers. NAT solves this. The CE marks its LAN-facing interfaces as inside and the core-facing interface as outside, and the line ip nat inside source list 1 interface <outside port> overload rewrites the source address of every packet that matches access-list 1 to the address of the outside interface, using a different source port for every host (PAT). The core only ever sees 200.10.5.2 or 200.10.6.2, and OSPF can already route to them, so the replies come back to the CE, which translates them to the right host. One consequence is that a host in BR_BLR cannot ping a private address in BR_US. The destination 10.10.10.x is not in any core routing table, so the packet is dropped. This is the expected result of NAT and not a fault. Each CE is also the DHCP server of its branch, so the client broadcast reaches its own gateway directly and no ip helper-address is needed. The gateway .100 of each VLAN must still be excluded from the pools, otherwise the server could lease it to a host.'
          },

          { type: 'heading', text: 'Verification' },
          {
            type: 'bullets',
            items: [
              'show vlan brief and show etherchannel summary on the switches: all VLANs exist, Po1 and Po2 have the flags SU, and the four members of each bundle are flagged P.',
              'show ip ospf neighbor: R1, R2, R3 and R4 each have 2 neighbors in state FULL. RBLR and MLS1 have none.',
              'show ip route ospf on R2: routes to 1.1.1.1, 3.3.3.1 and 4.4.4.1 and to the links 200.10.3.0, 200.10.4.0, 200.10.5.0 and 200.10.6.0. There are no 192.168.X.0 or 10.10.X.0 routes anywhere in the core.',
              'show ip route on RBLR and MLS1: a static default route S* 0.0.0.0/0 via 200.10.5.1 and 200.10.6.1.',
              'ping 1.1.1.1, 2.2.2.1, 3.3.3.1 and 4.4.4.1 from RBLR and MLS1: replies.',
              'show ip dhcp pool and show ip dhcp binding on RBLR and MLS1: four pools each and 12 leases each, and never a .100 address.',
              'show ip on each VPC: address, mask, gateway .100 and DNS server match its VLAN and branch.',
              'ping 4.4.4.1 from VPC1 and VPC13: replies. ping 200.10.6.2 from VPC1 and 200.10.5.2 from VPC13: replies.',
              'show ip nat translations on the CE: the VPC address (inside local) is shown translated to the link address (inside global), 200.10.5.2 on RBLR and 200.10.6.2 on MLS1. show ip nat statistics shows the inside and outside interfaces.',
              'ping VPC1 to VPC13: fails, because the private subnets are hidden behind NAT and the core has no route to them.',
              'After shutting R1 e0/1: show ip route 2.2.2.1 on R1 shows the path through R4 and R3, and the pings from the VPCs still work.',
            ]
          },
        ],
        quickReference: [
          { label: 'BR_BLR', value: '192.168.XX.0/24, gateway .100, RBLR CE router on a stick' },
          { label: 'BR_US', value: '10.10.XX.0/24, gateway .100, MLS1 CE with SVIs' },
          { label: 'Core', value: 'OSPF 100, area 0, R1 R2 R3 R4 in a diamond, links 200.10.XX.0/24' },
          { label: 'Loopbacks', value: 'R1 1.1.1.1, R2 2.2.2.1, R3 3.3.3.1, R4 4.4.4.1 (/32)' },
          { label: 'Loopback', value: 'interface loopback 0, ip address <ip> 255.255.255.255' },
          { label: 'Routed port', value: 'no switchport, then ip address <ip> <mask>' },
          { label: 'OSPF', value: 'router ospf 100, network <net> <wildcard> area 0' },
          { label: 'Default route', value: 'ip route 0.0.0.0 0.0.0.0 <next hop>' },
          { label: 'NAT inside', value: 'ip nat inside (on every sub-interface or SVI)' },
          { label: 'NAT outside', value: 'ip nat outside (on the core-facing port)' },
          { label: 'NAT overload', value: 'access-list 1 permit <net> <wildcard>, then ip nat inside source list 1 interface <port> overload' },
          { label: 'Sub-interface', value: 'interface e0/0.<id>, encapsulation dot1Q <id>, ip address <ip> <mask>' },
          { label: 'SVI', value: 'ip routing, interface vlan <id>, ip address <ip> <mask>' },
          { label: 'Exclude address', value: 'ip dhcp excluded-address <ip>' },
          { label: 'DHCP pool', value: 'ip dhcp pool <name>, network, default-router, dns-server, domain-name, lease' },
          { label: 'LACP member', value: 'channel-group <n> mode active | passive' },
          { label: 'VPC DHCP', value: 'ip dhcp (release with ip dhcp -r)' },
          { label: 'Check OSPF', value: 'show ip ospf neighbor, show ip route ospf' },
          { label: 'Check NAT', value: 'show ip nat translations, show ip nat statistics' },
          { label: 'Check DHCP', value: 'show ip dhcp binding, show ip dhcp pool' },
        ],
      },
      {
        slug: 'dhcp-relay-acl-office-lab',
        title: 'BSOFT Office Lab: Central DHCP Server and Department Access Control',
        group: 'Switching Labs',
        description:
          'A small company office with four departments. The gateway R1 relays DHCP requests to a central DHCP server, and extended ACLs on the gateway control which departments may talk to each other.',
        blocks: [
          { type: 'heading', text: 'Scenario' },
          {
            type: 'paragraph',
            text:
              'You are the network engineer at BSOFT, a software company with one office. The office has four departments, each in its own VLAN and subnet: HR (VLAN 10), IT (VLAN 20), Sales (VLAN 30) and Finance (VLAN 40). Every department uses 192.168.XX.0/24, where XX is the VLAN number, and the gateway is always .1. All switch ports are on one access switch, SW1. SW1 has a single trunk to the gateway router R1, which uses sub-interfaces (router on a stick). The company does not want DHCP running on the gateway. Instead, a separate DHCP server, SRV, is connected to R1 by a small link (10.0.0.0/30), and R1 relays every request to it. Once all PCs get their addresses, the security team asks for an access policy: HR and IT must never reach Finance, and HR staff must not reach IT or Sales, except the HR manager PC, which has a fixed address. Every device starts in its factory state.'
          },

          { type: 'heading', text: 'Addressing Plan' },
          {
            type: 'bullets',
            items: [
              'VLAN 10 HR: 192.168.10.0/24. VLAN 20 IT: 192.168.20.0/24. VLAN 30 Sales: 192.168.30.0/24. VLAN 40 Finance: 192.168.40.0/24. The gateway is .1 on R1 e0/0.10 to e0/0.40.',
              'Link R1 to SRV: 10.0.0.0/30. R1 e0/1 is 10.0.0.1 and SRV e0/0 is 10.0.0.2. SRV is the DHCP server address used in every ip helper-address.',
              'SW1 ports: e0/0 is the trunk to R1. e0/1 HR-Manager (VPC1), e0/2 HR-Staff (VPC2), e0/3 IT-Admin (VPC3), e1/0 Sales-Rep (VPC4), e1/1 Finance-PC (VPC5).',
              'HR-Manager (VPC1) has a static address: 192.168.10.10/24, gateway 192.168.10.1. All other PCs use DHCP.',
              'DHCP on SRV: four pools (VLAN10_HR, VLAN20_IT, VLAN30_SALES, VLAN40_FINANCE), DNS 8.8.8.8, domain bsoft.com, lease 2 days. Addresses .1 to .20 of every subnet are excluded (gateway and fixed devices).',
              'Access policy (extended ACLs, inbound on R1): HR_IN on e0/0.10 and IT_IN on e0/0.20. Sales and Finance have no ACL.',
            ]
          },

          { type: 'heading', text: 'Objectives' },
          {
            type: 'bullets',
            items: [
              'On SW1 create VLANs 10, 20, 30 and 40 with names, put the five PC ports into their VLANs, and make e0/0 a trunk to R1.',
              'On R1 create the sub-interfaces e0/0.10 to e0/0.40 (encapsulation dot1Q, gateway .1) and address e0/1 as 10.0.0.1/30. On SRV address e0/0 as 10.0.0.2/30 and add a default route to 10.0.0.1. Ping 10.0.0.2 from R1.',
              'On R1 add ip helper-address 10.0.0.2 on every sub-interface.',
              'On SRV configure DHCP: exclude .1 to .20 of each subnet, then create four pools, each with network, default-router, dns-server, domain-name and lease 2 0.',
              'Give VPC1 its static address (ip 192.168.10.10/24 192.168.10.1). On the other four PCs type ip dhcp and check with show ip.',
              'Verify on SRV with show ip dhcp binding and show ip dhcp pool.',
              'Test connectivity before any ACL: ping between every pair of departments and from a PC to 10.0.0.2. Everything must work.',
              'Requirement 1, protect Finance: create ACL IT_IN and HR_IN. Both deny their own subnet towards 192.168.40.0/24. Apply them inbound on e0/0.20 and e0/0.10. Test: IT-Admin to Finance fails, Sales to Finance works.',
              'Requirement 2, restrict HR: in HR_IN, after the Finance deny, permit host 192.168.10.10, then deny 192.168.10.0/24 towards 192.168.20.0/24 and 192.168.30.0/24, and finish with permit ip any any. The order matters because the first match wins. Test: HR-Manager to IT and Sales works, HR-Staff to IT and Sales fails, HR-Manager to Finance still fails. Check the counters with show access-lists.',
              'Break something on purpose: remove ip helper-address from e0/0.20, run ip dhcp -r and ip dhcp on IT-Admin and see it fail while the other departments still work. Restore it.',
              'Save with copy running-config startup-config on every device.',
            ]
          },

          { type: 'heading', text: 'Think Before You Type' },
          {
            type: 'paragraph',
            text:
              'A PC without an address sends its DHCP Discover as a broadcast. A broadcast never leaves its VLAN, so a DHCP server in another network will not see it. The fix is the relay agent, which Cisco calls ip helper-address. You configure it on the gateway interface of every VLAN, and the address you give is the real DHCP server. The gateway turns the broadcast into a unicast to the server and puts its own interface address (for example 192.168.10.1) in the packet. The server compares that address with its pools and answers from the pool whose network contains it. This is why one server can serve many VLANs. The gateway has no pool at all, and the helper command is never needed on the server. The addresses you exclude on the server protect the gateway and the fixed devices, such as the HR manager PC, from being leased to someone else.'
          },
          {
            type: 'paragraph',
            text:
              'The access policy is a different problem. All traffic between VLANs passes through R1, so R1 is where you filter. An extended ACL should sit as close to the source as possible, so you apply it inbound on the sub-interface of the source VLAN. An ACL is read from top to bottom and the first match wins, so in HR_IN the order is the whole trick: deny Finance first, then permit the manager PC, then deny IT and Sales. The last line, permit ip any any, is essential, because every ACL ends with an invisible deny. DHCP is not affected, because the client broadcast comes from 0.0.0.0 and matches none of the deny lines. One more thing to observe: ACLs are stateless. A ping from IT-Admin to HR-Staff leaves IT without trouble, but the reply comes from HR and is blocked by HR_IN. So the ping fails in both directions.'
          },

          { type: 'heading', text: 'Verification' },
          {
            type: 'bullets',
            items: [
              'show vlan brief on SW1: four VLANs, each PC port in the correct VLAN. show interfaces trunk: e0/0 carries VLANs 10,20,30,40.',
              'ping 10.0.0.2 from R1: replies.',
              'show run interface e0/0.10 on R1: gateway 192.168.10.1 and ip helper-address 10.0.0.2.',
              'show ip dhcp pool on SRV: four pools. show ip dhcp binding: four leases, none of them .1 to .20, and none for VPC1.',
              'show ip on each PC: address, mask, gateway .1 and DNS 8.8.8.8 match its VLAN.',
              'Before the ACLs: every ping between departments works.',
              'Requirement 1: VPC3 (IT) to VPC5 (Finance) fails, VPC4 (Sales) to VPC5 works.',
              'Requirement 2: VPC1 (HR manager) to VPC3 and VPC4 works, VPC2 (HR staff) to VPC3 and VPC4 fails, VPC1 to VPC5 fails.',
              'show access-lists on R1: two ACLs with counters that grow while you test.',
            ]
          },
        ],
        quickReference: [
          { label: 'Office', value: '192.168.XX.0/24 (XX = VLAN), gateway .1 on R1' },
          { label: 'DHCP server', value: 'SRV 10.0.0.2, four pools' },
          { label: 'Access port', value: 'switchport mode access, switchport access vlan <id>' },
          { label: 'Trunk', value: 'switchport trunk encapsulation dot1q, switchport mode trunk' },
          { label: 'Sub-interface', value: 'interface e0/0.<id>, encapsulation dot1Q <id>, ip address <ip> <mask>' },
          { label: 'Relay agent', value: 'ip helper-address 10.0.0.2 (on every gateway sub-interface)' },
          { label: 'Exclude addresses', value: 'ip dhcp excluded-address <first> <last>' },
          { label: 'DHCP pool', value: 'ip dhcp pool <name>, network, default-router, dns-server, domain-name, lease' },
          { label: 'Static VPC', value: 'ip <ip>/<prefix> <gateway>' },
          { label: 'VPC DHCP', value: 'ip dhcp (release with ip dhcp -r)' },
          { label: 'Extended ACL', value: 'ip access-list extended <name>, then deny | permit ip <src> <wildcard> <dst> <wildcard>' },
          { label: 'Single host', value: 'permit ip host <ip> any' },
          { label: 'Apply ACL', value: 'ip access-group <name> in (on the sub-interface of the source VLAN)' },
          { label: 'Policy', value: 'HR and IT deny Finance; HR denies IT and Sales except the manager PC; end with permit ip any any' },
          { label: 'Check DHCP', value: 'show ip dhcp binding, show ip dhcp pool' },
          { label: 'Check ACL', value: 'show access-lists, show ip interface <int> | include access list' },
        ],
      }
      //   {
      // slug: 'mls-eigrp-ospf-lab',
      // title: 'Four MLS: LACP, STP, EIGRP and OSPF',
      // group: 'Advanced Switching & Routing',
      // description: 'Practice configuring four multilayer switches in a square using LACP bundles, trunking, rapid-PVST, SVIs, and running EIGRP and OSPF across diagonals.',
      // blocks: [
      //   { type: 'heading', text: 'Topology Overview' },
      //   {
      //     type: 'paragraph',
      //     text: 'You have four multilayer switches (SW1, SW2, SW3, SW4) arranged in a square and connected by four EtherChannel bundles (Po12, Po13, Po24, Po34). Two routing domains run over SVIs: EIGRP between SW1 and SW4 over VLAN 14, and OSPF between SW2 and SW3 over VLAN 23.'
      //   },
      //   { type: 'heading', text: 'Objective' },
      //   {
      //     type: 'bullets',
      //     items: [
      //       'Form LACP bundles using active/passive mode configurations.',
      //       'Configure dot1q trunking on all port-channels.',
      //       'Create and propagate VLANs 14 and 23 across transit and destination switches.',
      //       'Tune Spanning Tree (Rapid-PVST) priorities to control the root bridge and blocked ports.',
      //       'Configure IP routing, SVI interfaces, loopbacks, and verify EIGRP/OSPF neighbor adjacencies.'
      //     ]
      //   }
      // ],
      // quickReference: [
      //   { label: 'SW1/SW4 EIGRP VLAN', value: 'VLAN 14 (10.1.4.0/24)' },
      //   { label: 'SW2/SW3 OSPF VLAN', value: 'VLAN 23 (10.2.3.0/24)' },
      //   { label: 'Loopbacks', value: 'SW1: 1.1.1.1, SW2: 2.2.2.2, SW3: 3.3.3.3, SW4: 4.4.4.4' },
      //   { label: 'STP Priorities', value: 'SW1: 4096, SW2: 8192, SW3: 16384, SW4: 32768' }
      // ],
      // diagrams: [
      //   {
      //     src: '/diagrams/mls-eigrp-ospf-lab.png', // Make sure to save the image here
      //     alt: 'Four MLS LACP STP EIGRP OSPF Topology',
      //     caption: 'Four Multilayer Switches - LACP, STP, EIGRP & OSPF Lab'
      //   }
      // ]
      //   }
    ]
  },

]

export function getSubtopic(topicSlug: string, subtopicSlug: string) {
  return topics.find((topic) => topic.slug === topicSlug)?.subtopics.find((subtopic) => subtopic.slug === subtopicSlug)
}

export function getFirstSubtopic() {
  return topics[0].subtopics[0]
}
