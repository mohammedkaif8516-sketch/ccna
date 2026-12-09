// lib/quizzes.ts — TEMPORARY STUB for Step 2, will be replaced in Step 3+


// lib/quizzes.ts
export type QuizQuestion = {
  id: string
  prompt: string
  options: string[]
  answer: number
  explanation: string
}

export type Quiz = {
  id: string
  topicSlug: string
  group?: string
  final?: boolean
  title: string
  questions: QuizQuestion[]
}

export const quizzes: Quiz[] = [

  {
    id: "introduction-to-networking-final",
    topicSlug: "introduction-to-networking",
    final: true,
    title: "Introduction to Networking Quiz",
    questions: [
      {
        id: "q1",
        prompt: "Which of the following best describes the primary purpose of a computer network?",
        options: [
          "To isolate devices for security",
          "To exchange information and share services",
          "To increase the processing power of individual computers",
          "To replace physical hard drives"
        ],
        answer: 1,
        explanation: "A computer network is defined as a collection of devices connected to exchange information and services."
      },
      {
        id: "q2",
        prompt: "Which list correctly identifies common devices found on a computer network?",
        options: [
          "Computers, servers, printers, and authentication devices",
          "Only computers and servers",
          "Printers, monitors, and keyboards",
          "CCTV cameras and standalone power supplies"
        ],
        answer: 0,
        explanation: "Network devices include computers, mobile phones, printers, servers, authentication devices, and CCTV cameras."
      },
      {
        id: "q3",
        prompt: "If a company installs a group of computers in a room but does not connect them with any wired or wireless medium, do they form a network?",
        options: [
          "Yes, because they are in the same geographical area.",
          "Yes, because they are capable of processing data.",
          "No, because a network requires a medium to connect devices.",
          "No, because they do not have a server."
        ],
        answer: 2,
        explanation: "A network must include a wired or wireless medium connecting the devices to allow information exchange."
      },
      {
        id: "q4",
        prompt: "Which of the following is NOT typically listed as a service or information carried over a network?",
        options: [
          "Streaming audio and video",
          "Storing and accessing databases",
          "Instant messaging (IM)",
          "Local CPU clock cycle generation"
        ],
        answer: 3,
        explanation: "Clock cycle generation is a local hardware function, whereas documents, emails, IM, and databases are shared over a network."
      },
      {
        id: "q5",
        prompt: "How are protocols defined in the context of networking?",
        options: [
          "Hardware devices that connect networks together",
          "The physical cables used to transmit data",
          "Centralized storage devices for databases",
          "Sets of rules that enable communication between devices"
        ],
        answer: 3,
        explanation: "Protocols are the specific sets of rules that allow network devices to successfully communicate."
      },
      {
        id: "q6",
        prompt: "Which of the following is a correct example of a network protocol?",
        options: [
          "OSI",
          "TCP/IP",
          "HTTPS",
          "LAN"
        ],
        answer: 2,
        explanation: "HTTPS is a protocol, whereas OSI and TCP/IP are reference models, and LAN is a network type."
      },
      {
        id: "q7",
        prompt: "What is the primary function of a reference model like OSI or TCP/IP?",
        options: [
          "To act as a blueprint allowing products from different vendors to interoperate",
          "To physically connect different LANs over long distances",
          "To encrypt private traffic across the public internet",
          "To serve as a central powerhouse for data processing"
        ],
        answer: 0,
        explanation: "Reference models serve as detailed standards so devices from different manufacturers can work together in a network."
      },
      {
        id: "q8",
        prompt: "An organization buys switches from Cisco and routers from Juniper. What allows these different devices to successfully exchange data?",
        options: [
          "They both use the exact same hardware components.",
          "They require a Mainframe to translate the signals.",
          "They are connected to a Storage Area Network (SAN).",
          "They adhere to common reference models and standard protocols."
        ],
        answer: 3,
        explanation: "Reference models like OSI and TCP/IP provide the blueprint that ensures devices from different vendors can interoperate."
      },
      {
        id: "q9",
        prompt: "Which two reference models are most widely recognized in networking?",
        options: [
          "HTTP and FTP",
          "LAN and WAN",
          "OSI and TCP/IP",
          "Client and Server"
        ],
        answer: 2,
        explanation: "The OSI reference model and the TCP/IP model are the core blueprints for network communication."
      },
      {
        id: "q10",
        prompt: "Which of the following best describes a Local Area Network (LAN)?",
        options: [
          "A collection of LANs spanning a large geographical area",
          "A public network that spans across a city",
          "A single network or collection of networks in a small geographical area",
          "A virtual tunnel through the internet"
        ],
        answer: 2,
        explanation: "A LAN is typically a private, high-speed network confined to a small geographical area like a home, office, or campus."
      },
      {
        id: "q11",
        prompt: "Who typically manages a Local Area Network (LAN)?",
        options: [
          "An Internet Service Provider (ISP)",
          "A public telecommunications company",
          "A person, administrator, or group of engineers within an organization",
          "The global internet registry"
        ],
        answer: 2,
        explanation: "LANs are private networks managed internally by a person or a team of engineers belonging to that specific organization."
      },
      {
        id: "q12",
        prompt: "What is the simplest way to describe a Wide Area Network (WAN)?",
        options: [
          "A personal area network inside a single room",
          "A network dedicated exclusively to high-speed storage",
          "A centralized mainframe environment",
          "A collection of LANs spread over a large geographical area, such as the internet"
        ],
        answer: 3,
        explanation: "A WAN covers a large geographical area and connects multiple LANs together; the internet is the largest WAN."
      },
      {
        id: "q13",
        prompt: "Which type of network is specifically designed to cover a city and is often a public network?",
        options: [
          "SAN (Storage Area Network)",
          "PAN (Personal Area Network)",
          "MAN (Metropolitan Area Network)",
          "CAN (Campus Area Network)"
        ],
        answer: 2,
        explanation: "A MAN is a public network that spans across a city, with examples including ACT Fibernet or Hathway."
      },
      {
        id: "q14",
        prompt: "A Data Center Network that features high-capacity devices, high speed, and low-loss connectivity for storing and accessing information is known as a:",
        options: [
          "SAN",
          "VPN",
          "PAN",
          "MAN"
        ],
        answer: 0,
        explanation: "A SAN (Storage Area Network) is built for a single purpose: high-speed, low-loss storage and data access."
      },
      {
        id: "q15",
        prompt: "What is the key difference between a CAN and a PAN?",
        options: [
          "A CAN spans multiple buildings within a campus, while a PAN is a personal network typically used at home.",
          "A CAN is used for storage, while a PAN is used for wide area routing.",
          "A CAN is entirely wireless, while a PAN requires fiber optic cables.",
          "A CAN connects different cities, while a PAN connects different countries."
        ],
        answer: 0,
        explanation: "CAN stands for Campus Area Network (connecting multiple buildings), whereas PAN is a Personal Area Network for an individual user's devices."
      },
      {
        id: "q16",
        prompt: "A company wants to connect its branch office in London directly and securely to its headquarters in New York over the internet. Which technology should they use?",
        options: [
          "Remote access VPN",
          "Storage Area Network (SAN)",
          "Campus Area Network (CAN)",
          "Site-to-site VPN"
        ],
        answer: 3,
        explanation: "A site-to-site VPN is designed to securely connect an entire branch office network to the main headquarters over the internet."
      },
      {
        id: "q17",
        prompt: "An employee traveling for work needs to securely connect their laptop to the company's internal network from a coffee shop. What should they use?",
        options: [
          "Site-to-site VPN",
          "Remote access VPN / SSL VPN",
          "Mainframe architecture",
          "SAN"
        ],
        answer: 1,
        explanation: "A remote access (or SSL) VPN connects individual client machines securely to the office network."
      },
      {
        id: "q18",
        prompt: "Aside from corporate connectivity, what is another common use for a VPN?",
        options: [
          "Masking the original IP address to change apparent location and provide anonymity",
          "Converting a LAN into a SAN to increase storage speed",
          "Replacing physical routers with virtual mainframes",
          "Upgrading a peer-to-peer network into a client/server architecture"
        ],
        answer: 0,
        explanation: "VPNs can mask the user's original IP with another IP, granting anonymity and changing the apparent geographical location."
      },
      {
        id: "q19",
        prompt: "How is a \"host\" defined in a networking context?",
        options: [
          "Any device that supplies power to the network switches",
          "Only the central server in a client/server architecture",
          "The medium through which wireless signals travel",
          "Any client device with an assigned IP address that generates and receives traffic"
        ],
        answer: 3,
        explanation: "A host is any device on the network (like a PC, printer, or server) with an IP address that sends or receives traffic."
      },
      {
        id: "q20",
        prompt: "In a network, what is the primary role of a \"client\"?",
        options: [
          "To provide information and services to other devices",
          "To request information or services from a server",
          "To route traffic between different LANs",
          "To act as a dumb terminal with no IP address"
        ],
        answer: 1,
        explanation: "A client is a device that requests information or services from the network."
      },
      {
        id: "q21",
        prompt: "Which host device role involves both requesting and providing information and services simultaneously?",
        options: [
          "Mainframe",
          "Client",
          "Server",
          "Peer"
        ],
        answer: 3,
        explanation: "A peer can act as both a client (requesting services) and a server (providing services) at the same time."
      },
      {
        id: "q22",
        prompt: "Can a printer or an IoT device be considered a network host?",
        options: [
          "No, because they do not have display screens.",
          "No, only computers and servers can be hosts.",
          "Yes, as long as they have an assigned IP address and process network traffic.",
          "Yes, but only if they are part of a Mainframe architecture."
        ],
        answer: 2,
        explanation: "Any device with an assigned IP address that generates and receives network traffic is classified as a host."
      },
      {
        id: "q23",
        prompt: "Which architecture relies on a centralized device for storage and management, where other devices connect to request resources?",
        options: [
          "Peer-to-Peer architecture",
          "Mainframe / Terminal architecture",
          "Client/Server architecture",
          "CAN architecture"
        ],
        answer: 2,
        explanation: "Client/Server architecture centralizes data management and services onto a server, which clients access."
      },
      {
        id: "q24",
        prompt: "What is a significant disadvantage of the Client/Server architecture?",
        options: [
          "It requires every device to act as a server.",
          "It is very difficult to manage and secure compared to P2P.",
          "Terminals have no processing power at all.",
          "It is a single point of failure; if the server goes down, data may be inaccessible."
        ],
        answer: 3,
        explanation: "Because it is centralized, the primary disadvantage is that a server failure can make all centralized data inaccessible."
      },
      {
        id: "q25",
        prompt: "How is a Mainframe / Terminal architecture different from a typical Client/Server setup?",
        options: [
          "Mainframes use decentralized storage, while servers are centralized.",
          "The terminal is a \"dumb device\" purely for input and output, with no local processing power.",
          "Terminals handle all the computing, while the Mainframe only provides display output.",
          "There is no difference; the terms are completely interchangeable."
        ],
        answer: 1,
        explanation: "In a mainframe setup, all processing happens centrally. The terminal only provides a keyboard (input) and screen (output)."
      },
      {
        id: "q26",
        prompt: "A small startup has 5 employees. Instead of buying a dedicated server, they share files directly from their individual computer hard drives. What architecture are they using?",
        options: [
          "Mainframe / Terminal",
          "Client/Server",
          "Peer-to-Peer (P2P)",
          "Storage Area Network (SAN)"
        ],
        answer: 2,
        explanation: "In P2P architecture, every host device acts as both a client and a server, sharing its own local resources."
      },
      {
        id: "q27",
        prompt: "Which network architecture is known for being centralized, cost-effective, and offering easily managed security?",
        options: [
          "Client/Server",
          "Peer-to-Peer",
          "MAN",
          "Terminal-only"
        ],
        answer: 0,
        explanation: "Client/Server offers centralized security and data management, making it easier to administer than a distributed P2P setup."
      },
      {
        id: "q28",
        prompt: "If an enterprise wants to mitigate the single point of failure inherent in a Client/Server architecture, what is the recommended solution?",
        options: [
          "Convert all servers into dumb terminals.",
          "Have a backup server spread across different locations.",
          "Switch entirely to a Peer-to-Peer network model.",
          "Remove all IP addresses from the network hosts."
        ],
        answer: 1,
        explanation: "Having a backup server spread across locations ensures data remains accessible even if the primary server fails."
      },
      {
        id: "q29",
        prompt: "When designing a network, why might an engineer choose a Site-to-Site VPN over a dedicated physical WAN link between two offices?",
        options: [
          "VPNs utilize a virtual tunnel through the public internet, which is often more cost-effective than private leased lines.",
          "VPNs operate completely without reference models.",
          "Site-to-Site VPNs do not require routers.",
          "A VPN physically runs a new cable between the two offices."
        ],
        answer: 0,
        explanation: "VPNs forward private traffic securely through the public domain (internet), avoiding the high costs of installing dedicated physical WAN links."
      },
      {
        id: "q30",
        prompt: "In a corporate network, which protocol is typically used in conjunction with a Remote Access SSL VPN to securely encrypt the web-based traffic?",
        options: [
          "TFTP",
          "HTTPS",
          "SMTP",
          "FTP"
        ],
        answer: 1,
        explanation: "SSL VPNs rely on TLS/SSL encryption, which is the underlying security mechanism for HTTPS, to secure remote user traffic."
      },
      {
        id: "q31",
        prompt: "While a SAN is optimized for storage, what common specialized protocol is frequently used in Enterprise SANs to encapsulate storage commands over high-speed networks?",
        options: [
          "Fibre Channel (FC) or iSCSI",
          "Hypertext Transfer Protocol (HTTP)",
          "Simple Mail Transfer Protocol (SMTP)",
          "Trivial File Transfer Protocol (TFTP)"
        ],
        answer: 0,
        explanation: "Fibre Channel and iSCSI are specialized block-storage protocols used heavily in Storage Area Networks (SANs) for low-latency data access."
      },
      {
        id: "q32",
        prompt: "An administrator notices that a host is unable to reach the internet, but can reach other devices on the same local switch. In terms of network types, which of the following is functioning correctly?",
        options: [
          "The WAN connection",
          "The Site-to-Site VPN",
          "The Storage Area Network",
          "The LAN connection"
        ],
        answer: 3,
        explanation: "Because the host can reach other devices on the same switch, the local area network (LAN) is functioning, but the wide area network (WAN) routing is likely failing."
      }
    ]
  },

  {
    "id": "osi-reference-model-final",
    "topicSlug": "osi-reference-model",
    "final": true,
    "title": "The OSI Reference Model Quiz",
    "questions": [
      {
        "id": "q1",
        "prompt": "Which OSI layer acts as an interface between the user and the network?",
        "options": [
          "Application",
          "Presentation",
          "Session",
          "Transport"
        ],
        "answer": 0,
        "explanation": "The Application layer (Layer 7) is where the user interacts with network-based applications like web browsers and email clients."
      },
      {
        "id": "q2",
        "prompt": "What is the primary responsibility of the Presentation layer?",
        "options": [
          "Establishing connection sessions",
          "Translating, encrypting, and compressing data",
          "Physical addressing and framing",
          "Logical routing and IP addressing"
        ],
        "answer": 1,
        "explanation": "The Presentation layer translates machine data back into user data formats, and also manages encryption and compression."
      },
      {
        "id": "q3",
        "prompt": "At which layer of the OSI model do protocols like HTTP, HTTPS, FTP, and SMTP operate?",
        "options": [
          "Transport",
          "Network",
          "Application",
          "Presentation"
        ],
        "answer": 2,
        "explanation": "These protocols operate at the Application layer and control the user applications we interact with."
      },
      {
        "id": "q4",
        "prompt": "If a file has an extension like .mp4 or .jpg, which layer is responsible for removing these syntaxes on the sender side and reattaching them on the receiver side?",
        "options": [
          "Session",
          "Application",
          "Transport",
          "Presentation"
        ],
        "answer": 3,
        "explanation": "The Presentation layer deals with syntaxes and extensions, converting user data into machine data and vice versa."
      },
      {
        "id": "q5",
        "prompt": "Which OSI layer establishes, manages, and terminates connection sessions between devices?",
        "options": [
          "Session",
          "Transport",
          "Network",
          "Data-Link"
        ],
        "answer": 0,
        "explanation": "The Session layer (Layer 5) establishes, maintains, terminates, and recovers communication sessions between a client and a server."
      },
      {
        "id": "q6",
        "prompt": "A walkie-talkie is an example of which type of communication?",
        "options": [
          "Simplex",
          "Half-Duplex",
          "Full-Duplex",
          "Multi-Duplex"
        ],
        "answer": 1,
        "explanation": "Half-Duplex is two-way communication, but not simultaneous, just like a walkie-talkie."
      },
      {
        "id": "q7",
        "prompt": "Which type of communication allows for simultaneous two-way traffic, like a mobile phone conversation?",
        "options": [
          "Simplex",
          "Half-Duplex",
          "Complex",
          "Full-Duplex"
        ],
        "answer": 3,
        "explanation": "Full-Duplex communication allows data to flow in both directions at the exact same time."
      },
      {
        "id": "q8",
        "prompt": "What is the name of the Protocol Data Unit (PDU) at the Transport layer?",
        "options": [
          "Segment",
          "Packet",
          "Frame",
          "Bits"
        ],
        "answer": 0,
        "explanation": "The Transport layer's PDU is called a Segment."
      },
      {
        "id": "q9",
        "prompt": "What is the default Maximum Transmission Unit (MTU) configured on most standard network devices?",
        "options": [
          "1024 bytes",
          "1500 bytes",
          "9216 bytes",
          "4096 bytes"
        ],
        "answer": 1,
        "explanation": "By default, the MTU is configured to 1500 bytes."
      },
      {
        "id": "q10",
        "prompt": "Which Transport layer protocol uses Acknowledgements (ACK) to confirm data was received without issues?",
        "options": [
          "UDP",
          "IP",
          "ICMP",
          "TCP"
        ],
        "answer": 3,
        "explanation": "TCP sends a receipt (ACK) to confirm successful delivery, ensuring reliable communication. UDP does not do this."
      },
      {
        "id": "q11",
        "prompt": "How does the Transport layer ensure data integrity when using TCP?",
        "options": [
          "By encrypting the payload",
          "By generating a hash value and attaching it to the header",
          "By negotiating the MTU size",
          "By assigning sequence numbers to the frames"
        ],
        "answer": 1,
        "explanation": "The sender generates a hash value based on the data. If it matches the receiver's hash, the data is intact."
      },
      {
        "id": "q12",
        "prompt": "Flow control is used to ensure smoother communication. Which protocol implements flow control?",
        "options": [
          "TCP only",
          "UDP only",
          "Both TCP and UDP",
          "Neither TCP nor UDP"
        ],
        "answer": 0,
        "explanation": "Flow control is heavily utilized in TCP to manage traffic rates; there is no flow control mechanism in UDP."
      },
      {
        "id": "q13",
        "prompt": "In a sliding windowing mechanism, what happens if a packet goes missing during transmission?",
        "options": [
          "The sender increases the window size immediately.",
          "The connection is fully terminated and re-established.",
          "The sender reverts to the previous window size and retransmits the missing packet.",
          "The receiver ignores the missing packet and waits for the next one."
        ],
        "answer": 2,
        "explanation": "The sender continuously negotiates a larger window until a packet drops, at which point it reverts to the last successful size and retransmits."
      },
      {
        "id": "q14",
        "prompt": "What is the payload size of a jumbo frame?",
        "options": [
          "1500 bytes",
          "2048 bytes",
          "4096 bytes",
          "9216 bytes"
        ],
        "answer": 3,
        "explanation": "A jumbo frame extends the MSS payload capacity up to 9216 bytes."
      },
      {
        "id": "q15",
        "prompt": "According to standard network memory units, how many bytes are in 1 Kilobyte?",
        "options": [
          "1000 Bytes",
          "1024 Bytes",
          "1048 Bytes",
          "2048 Bytes"
        ],
        "answer": 1,
        "explanation": "1 Kilobyte is equivalent to 1024 Bytes in standard computing calculation."
      },
      {
        "id": "q16",
        "prompt": "Which process at the Transport layer assigns an ordered number to every piece of segmented data?",
        "options": [
          "Sequencing",
          "Segmentation",
          "Windowing",
          "Hashing"
        ],
        "answer": 0,
        "explanation": "Sequencing assigns an ordered number to segments so the receiving device can correctly reassemble the fragmented data."
      },
      {
        "id": "q17",
        "prompt": "During the TCP integrity check, what happens if a single bit changes in transit?",
        "options": [
          "The receiver fixes the broken bit.",
          "The packet is delivered anyway.",
          "The hash values will fail to match.",
          "The sender increases the MTU size."
        ],
        "answer": 2,
        "explanation": "Even a 1-bit change produces a completely different hash value, causing the integrity check to fail."
      },
      {
        "id": "q18",
        "prompt": "What is the Protocol Data Unit (PDU) called at the Network layer?",
        "options": [
          "Segment",
          "Packet",
          "Frame",
          "Datagram"
        ],
        "answer": 1,
        "explanation": "At Layer 3 (Network layer), the data unit is referred to as a Packet."
      },
      {
        "id": "q19",
        "prompt": "Which hardware device natively operates at Layer 3 of the OSI model?",
        "options": [
          "Router",
          "Hub",
          "Switch",
          "Transceiver"
        ],
        "answer": 0,
        "explanation": "A router operates at the Network layer to forward packets based on logical IP addressing."
      },
      {
        "id": "q20",
        "prompt": "Once a router calculates the best path between networks, where does it store this information?",
        "options": [
          "In the CAM table",
          "In the routing table",
          "In the MAC address table",
          "In the TCP header"
        ],
        "answer": 1,
        "explanation": "The best paths are stored in the routing table, which the router checks to forward traffic."
      },
      {
        "id": "q21",
        "prompt": "Before the widespread use of IP, which of the following were used as Network layer protocols?",
        "options": [
          "HTTP and FTP",
          "IPX and AppleTalk",
          "TCP and UDP",
          "MAC and OUI"
        ],
        "answer": 1,
        "explanation": "IPX (Internetwork Packet Exchange) and AppleTalk are older legacy protocols that previously served the Network layer's function."
      },
      {
        "id": "q22",
        "prompt": "How long is a standard MAC address?",
        "options": [
          "24 bits",
          "32 bits",
          "64 bits",
          "48 bits"
        ],
        "answer": 3,
        "explanation": "A MAC address is a 48-bit address, typically written in hexadecimal format."
      },
      {
        "id": "q23",
        "prompt": "What does the first 24 bits of a MAC address represent?",
        "options": [
          "The Organisationally Unique Identifier (OUI)",
          "The Host ID",
          "The network portion of the address",
          "The IP address mapping"
        ],
        "answer": 0,
        "explanation": "The first 24 bits make up the OUI, which represents the device's manufacturer."
      },
      {
        "id": "q24",
        "prompt": "What is the default aging time for a MAC address stored in a switch's CAM table?",
        "options": [
          "300 seconds",
          "600 seconds",
          "120 seconds",
          "60 seconds"
        ],
        "answer": 0,
        "explanation": "The default MAC address aging time in switches is 300 seconds (5 minutes)."
      },
      {
        "id": "q25",
        "prompt": "Which device relies on a CAM table to make forwarding decisions based on Layer 2 headers?",
        "options": [
          "Router",
          "Hub",
          "Switch",
          "CCTV Camera"
        ],
        "answer": 2,
        "explanation": "A switch is a Layer 2 device that maintains a CAM (MAC address) table to forward frames directly to the correct switchport."
      },
      {
        "id": "q26",
        "prompt": "At which layer is data transferred through the physical medium in raw binary format?",
        "options": [
          "Data-Link",
          "Physical",
          "Network",
          "Transport"
        ],
        "answer": 1,
        "explanation": "The Physical layer (Layer 1) sends and receives data as raw binary bits over physical mediums like cables."
      },
      {
        "id": "q27",
        "prompt": "Which of the following devices is considered 'dumb' hardware operating at the Physical layer?",
        "options": [
          "Router",
          "Layer 3 Switch",
          "Firewall",
          "Hub"
        ],
        "answer": 3,
        "explanation": "Hubs, cables, transceivers, and consoles have no intelligence capability and operate purely at Layer 1."
      },
      {
        "id": "q28",
        "prompt": "When data is sent from a source to a destination, how does it move through the OSI layers on the sender's side?",
        "options": [
          "It travels from Layer 1 up to Layer 7.",
          "It travels from Layer 7 down to Layer 1.",
          "It bypasses the middle layers and goes straight to Layer 1.",
          "It stays at Layer 4 and is segmented."
        ],
        "answer": 1,
        "explanation": "Data travels down the layers (Application to Physical) on the sender's side as headers are encapsulated onto the payload."
      },
      {
        "id": "q29",
        "prompt": "If a malicious user performs a MAC flooding attack and fills the switch's CAM table completely, how will the switch behave?",
        "options": [
          "It shuts down all switchports to protect the network.",
          "It behaves like a hub and floods incoming frames out of all ports.",
          "It begins dropping all new incoming frames.",
          "It asks the router to block the malicious MAC address."
        ],
        "answer": 1,
        "explanation": "When a CAM table is full, the switch cannot map new MAC addresses to specific ports, so it fails open and floods unknown unicast frames out of all ports."
      },
      {
        "id": "q30",
        "prompt": "Why is UDP widely used for real-time applications like live voice and video streaming instead of TCP?",
        "options": [
          "UDP provides superior error correction for video frames.",
          "UDP includes built-in flow control to prevent stuttering.",
          "UDP avoids the overhead of ACKs and retransmissions, favoring lower latency.",
          "UDP automatically compresses video data at the Transport layer."
        ],
        "answer": 2,
        "explanation": "For live streaming, occasional packet loss is preferable to the network delay (latency) that would be caused by TCP's constant retransmissions and acknowledgments."
      },
      {
        "id": "q31",
        "prompt": "What happens if a sender transmits an IP packet larger than the MTU of a router along the transmission path?",
        "options": [
          "The router automatically increases its MTU to accommodate the packet.",
          "The router drops the packet and ends the session immediately.",
          "The packet must be fragmented by the router unless the 'Don't Fragment' (DF) flag is set.",
          "The router converts the packet into a jumbo frame."
        ],
        "answer": 2,
        "explanation": "If a packet exceeds a link's MTU, it is fragmented into smaller packets. If the DF flag is set, the router drops it and replies with an error."
      }
    ]
  },
  {
    "id": "ethernet-network-cabling-final",
    "topicSlug": "ethernet-network-cabling",
    "final": true,
    "title": "Ethernet & Network Cabling Quiz",
    "questions": [
      {
        "id": "q1",
        "prompt": "Which company originally invented Ethernet for the LAN environment?",
        "options": [
          "Microsoft",
          "IBM",
          "Cisco",
          "Xerox"
        ],
        "answer": 3,
        "explanation": "Ethernet was originally invented by Xerox and operated at 2.94 Mbps before being developed further by a consortium."
      },
      {
        "id": "q2",
        "prompt": "At what speed does the Fast Ethernet standard operate?",
        "options": [
          "10 Mbps",
          "100 Mbps",
          "1000 Mbps",
          "10 Gbps"
        ],
        "answer": 1,
        "explanation": "Fast Ethernet operates at 100 Mbps, which was a significant upgrade from the original 10 Mbps Ethernet standard."
      },
      {
        "id": "q3",
        "prompt": "Which of the following describes a primary advantage of Ethernet technologies?",
        "options": [
          "It relies on proprietary hardware from a single vendor.",
          "It uses complex token-passing mechanisms for security.",
          "It is open-source, scalable, and inexpensive.",
          "It operates exclusively over fiber optic cables."
        ],
        "answer": 2,
        "explanation": "Ethernet is open-source, simple to install, inexpensive, scalable, and allows for easy interoperability between multiple vendors."
      },
      {
        "id": "q4",
        "prompt": "How many total individual wires are contained within a standard twisted pair network cable?",
        "options": [
          "4 wires",
          "6 wires",
          "8 wires",
          "12 wires"
        ],
        "answer": 2,
        "explanation": "A standard twisted pair cable contains 8 wires grouped into 4 pairs, each with a specific color code."
      },
      {
        "id": "q5",
        "prompt": "What structural difference distinguishes Category 5e cabling from Category 5?",
        "options": [
          "Cat 5e uses a thicker glass core instead of copper.",
          "Cat 5e pairs are also twisted around each other.",
          "Cat 5e features three additional layers of metallic mesh.",
          "Cat 5e reduces the twists per inch to zero."
        ],
        "answer": 1,
        "explanation": "While both use twisting to reduce interference, Cat 5e pairs are additionally twisted around each other to further improve signal integrity."
      },
      {
        "id": "q6",
        "prompt": "You are designing a network layout for a new office floor. What is the maximum distance you can run a single twisted pair cable before signal degradation becomes an issue?",
        "options": [
          "50 metres",
          "100 metres",
          "300 metres",
          "500 metres"
        ],
        "answer": 1,
        "explanation": "Standard twisted pair cabling has a strict maximum distance limitation of 100 metres."
      },
      {
        "id": "q7",
        "prompt": "In a shielded twisted pair (STP) cable, where are the three layers of insulation located?",
        "options": [
          "Above the copper wire, above each pair, and above all pairs.",
          "Above the copper wire, inside the RJ-45 jack, and outside the sheath.",
          "Between the plastic separator, outside the sheath, and inside the jack.",
          "Only surrounding the specific transmit (Tx) and receive (Rx) wires."
        ],
        "answer": 0,
        "explanation": "STP features three protective layers: one immediately over the thin copper wire, one around each individual pair, and one outer layer wrapping all the pairs."
      },
      {
        "id": "q8",
        "prompt": "Which type of cable consists of a thick copper wire protected by synthetic rubber, a metallic mesh, and plastic insulation?",
        "options": [
          "Category 6 Twisted Pair",
          "Single-mode Fibre",
          "Multi-mode Fibre",
          "Coaxial Cable"
        ],
        "answer": 3,
        "explanation": "Coaxial cable uses a single thick copper conductor protected by three dense layers of insulation. It is rarely used in networking today but remains common for television services."
      },
      {
        "id": "q9",
        "prompt": "Why is multi-mode fibre typically chosen over single-mode fibre for connecting devices within a LAN environment?",
        "options": [
          "It can transmit signals over vast distances measured in kilometers.",
          "It transmits a single, highly focused ray of light.",
          "It transmits multiple rays of light over shorter distances.",
          "It is completely immune to physical breaks and bending."
        ],
        "answer": 2,
        "explanation": "Multi-mode fibre has a larger glass core that accommodates multiple rays of light, making it ideal for the shorter distances typical of LAN and WAN environments."
      },
      {
        "id": "q10",
        "prompt": "What is the maximum speed rating of a standard QSFP transceiver module?",
        "options": [
          "1 Gbps",
          "10 Gbps",
          "40 Gbps",
          "100 Gbps"
        ],
        "answer": 3,
        "explanation": "A QSFP (Quad Small Form-factor Pluggable) transceiver is designed to handle speeds up to 100 Gbps."
      },
      {
        "id": "q11",
        "prompt": "A network engineer needs to securely connect two office buildings that are 40 kilometers apart. Which type of cabling is the only viable option?",
        "options": [
          "Category 6 Twisted Pair",
          "Coaxial Cable",
          "Single-mode Fibre",
          "Multi-mode Fibre"
        ],
        "answer": 2,
        "explanation": "Single-mode fibre uses a small glass core to transmit a single ray of light over very long distances, measured in kilometers (e.g., 40 KM, 100 KM)."
      },
      {
        "id": "q12",
        "prompt": "What term describes the process of permanently attaching an RJ-45 connector to the end of a twisted pair cable?",
        "options": [
          "Splicing",
          "Crimping",
          "Terminating",
          "Punching"
        ],
        "answer": 1,
        "explanation": "Crimping is the physical process of attaching an RJ-45 (Registered Jack) connector onto the 8 wires of a twisted pair cable."
      },
      {
        "id": "q13",
        "prompt": "Although a standard Ethernet twisted pair cable contains 8 wires, how many of those wires are actually utilized for data transmission (Tx and Rx)?",
        "options": [
          "2 wires",
          "4 wires",
          "6 wires",
          "8 wires"
        ],
        "answer": 1,
        "explanation": "The Ethernet standard only uses 4 of the 8 wires for actual data transmission—specifically the transmit (Tx) and receive (Rx) pins."
      },
      {
        "id": "q14",
        "prompt": "According to the EIA/TIA-568B standard, what color is assigned to Pin 1?",
        "options": [
          "Orange",
          "Orange White",
          "Green White",
          "Blue"
        ],
        "answer": 1,
        "explanation": "In the 568B standard, the sequence begins with Orange White on Pin 1."
      },
      {
        "id": "q15",
        "prompt": "You are inspecting a freshly crimped RJ-45 connector and notice Pin 6 is a solid Green wire. Based on standard pinouts, which color code standard was used?",
        "options": [
          "EIA/TIA-568B",
          "Auto MDI-X Standard",
          "Single-mode Standard",
          "Crossover Standard Side 2"
        ],
        "answer": 0,
        "explanation": "In the EIA/TIA-568B standard, Pin 6 is solid Green. (In a crossover cable's second side, Pin 6 is Orange)."
      },
      {
        "id": "q16",
        "prompt": "You are tasked with connecting a core Router directly to a hardware Firewall. According to traditional cabling rules, what type of cable should be used?",
        "options": [
          "Crossover Cable",
          "Console Cable",
          "Rollover Cable",
          "Straight-Through Cable"
        ],
        "answer": 3,
        "explanation": "A straight-through cable is used to connect different types of devices, such as Router to Firewall, Switch to Router, or Switch to PC."
      },
      {
        "id": "q17",
        "prompt": "Historically, why was a crossover cable explicitly required when connecting a Switch directly to another Switch?",
        "options": [
          "Because they operate at completely different OSI layers.",
          "Because they are the same type of device.",
          "Because switches can only support half-duplex communication.",
          "Because a switch cannot negotiate Power over Ethernet on straight-through cables."
        ],
        "answer": 1,
        "explanation": "Crossover cables cross the Tx and Rx pins to allow communication between devices of the same type (like Switch to Switch or Router to Router)."
      },
      {
        "id": "q18",
        "prompt": "How does the Auto MDI-X feature simplify modern network cabling?",
        "options": [
          "It automatically boosts the PoE wattage if the cable length exceeds 100 metres.",
          "It negotiates the link speed dynamically between 10Mbps and 1000Mbps.",
          "It automatically encrypts unsecure data crossing the physical link.",
          "It allows devices to identify neighbors and adjust Tx/Rx pins automatically."
        ],
        "answer": 3,
        "explanation": "Auto MDI-X allows newer devices to automatically adapt their transmit and receive pins, meaning a straight-through cable can be used even between the same type of devices."
      },
      {
        "id": "q19",
        "prompt": "In the context of Power over Ethernet, what does the acronym 'PSE' stand for?",
        "options": [
          "Power Sourcing Equipment",
          "Powered Switch Ethernet",
          "Primary Source Engine",
          "Phantom Supply Energy"
        ],
        "answer": 0,
        "explanation": "PSE stands for Power Sourcing Equipment, which refers to the device that provides the electrical power, such as a PoE switch."
      },
      {
        "id": "q20",
        "prompt": "What happens if you accidentally plug a standard, non-PoE laptop into a fully active PoE switch port?",
        "options": [
          "The laptop's network interface card will be damaged by the power surge.",
          "The switch will send power blindly, but the laptop will ignore it.",
          "The switch detects the device does not support PoE and sends no power.",
          "The switch port will immediately enter an error-disabled state."
        ],
        "answer": 2,
        "explanation": "A PoE switch safely sends a small test signal first. If the end device does not ask for power, the switch only sends data, keeping ordinary devices safe."
      },
      {
        "id": "q21",
        "prompt": "Which IEEE standard governs 'PoE+' and delivers up to 30 Watts of power per port?",
        "options": [
          "802.3af",
          "802.3at",
          "802.3bt (Type 3)",
          "802.3bt (Type 4)"
        ],
        "answer": 1,
        "explanation": "802.3at is the standard for PoE+, providing a maximum of 30 W per port."
      },
      {
        "id": "q22",
        "prompt": "You are deploying an advanced outdoor PTZ IP camera equipped with internal heaters that requires 85 Watts of power. Which PoE standard must your switch support?",
        "options": [
          "802.3af",
          "802.3at",
          "802.3bt (Type 3)",
          "802.3bt (Type 4)"
        ],
        "answer": 3,
        "explanation": "To deliver 85 Watts, the switch must support 802.3bt (Type 4), also known as PoE++, which provides up to 90 W per port."
      },
      {
        "id": "q23",
        "prompt": "What is the primary operational function of a fibre optic transceiver?",
        "options": [
          "To convert AC power into DC power for fiber links.",
          "To convert digital signals into light signals and vice versa.",
          "To split a single incoming light ray into multiple rays.",
          "To detect PoE capability over a fiber optic connection."
        ],
        "answer": 1,
        "explanation": "A transceiver (Transmitter + Receiver) converts a networking device's digital electrical signals into light pulses for the fibre cable, and translates incoming light back into digital signals."
      },
      {
        "id": "q24",
        "prompt": "Which of the following devices is LEAST likely to be powered by Power over Ethernet (PoE) as a Powered Device (PD)?",
        "options": [
          "Wireless access points (Wi-Fi APs)",
          "Core routing switches",
          "IP cameras (CCTV)",
          "IP phones (VoIP phones)"
        ],
        "answer": 1,
        "explanation": "Core routing switches require far too much electricity to be powered via PoE. PoE is designed for edge devices like access points, phones, and cameras."
      },
      {
        "id": "q25",
        "prompt": "According to the provided notes, what are the two main physical limitations of standard twisted pair cables?",
        "options": [
          "A maximum distance of 100 metres and a maximum speed of 1 Gbps.",
          "A maximum distance of 50 metres and a maximum speed of 10 Gbps.",
          "High installation costs and complex maintenance requirements.",
          "Susceptibility to water damage and low wattage capacity."
        ],
        "answer": 0,
        "explanation": "The primary limitations of standard twisted pair cabling are a 100-metre maximum distance and a 1 Gbps maximum speed limit."
      },
      {
        "id": "q26",
        "prompt": "What does the acronym 'SFP' stand for in the context of fibre optic modules?",
        "options": [
          "Single Fibre Protocol",
          "Small Form-factor Pluggable",
          "Standard Frame Processor",
          "Synchronous Fast Port"
        ],
        "answer": 1,
        "explanation": "SFP stands for Small Form-factor Pluggable, which is a modular transceiver operating typically at 1 Gbps."
      },
      {
        "id": "q27",
        "prompt": "Which organization standardized Ethernet as 'Ethernet Version 2' for public use?",
        "options": [
          "Xerox",
          "IETF",
          "IEEE",
          "ISO"
        ],
        "answer": 2,
        "explanation": "The IEEE (Institute of Electrical and Electronic Engineers) officially standardized Ethernet for the public."
      },
      {
        "id": "q28",
        "prompt": "How are the different categories of twisted pair cables (such as Cat 3, Cat 5, Cat 6) primarily defined?",
        "options": [
          "By the thickness of their outer plastic insulation.",
          "By the number of twists on a wire pair, per inch.",
          "By the type of conductive metal used in the core.",
          "By the specific color code standard they follow."
        ],
        "answer": 1,
        "explanation": "Twisted pair categories are defined technically by the frequency of twists per inch, which dictates their resistance to interference."
      },
      {
        "id": "q29",
        "prompt": "A network technician is crimping a crossover cable. Side 1 is wired with Orange White on Pin 1. According to the crossover pinout, what color should Pin 1 be on Side 2?",
        "options": [
          "Orange White",
          "Green White",
          "Blue",
          "Brown"
        ],
        "answer": 1,
        "explanation": "In a crossover cable, Pin 1 on the second side must be Green White, crossing over from the orange pair on Side 1."
      },
      {
        "id": "q30",
        "prompt": "Before a PoE switch provides full operational power to a connected device, how does it ensure the device actually supports PoE?",
        "options": [
          "It sends a massive 60W burst and monitors the cable temperature.",
          "It verifies the connected device's MAC address OUI against a database.",
          "It sends a small test signal to detect a specific electrical signature.",
          "It relies entirely on the administrator to manually enable power on the port."
        ],
        "answer": 2,
        "explanation": "A PoE switch acts safely by sending a low-voltage test signal first to confirm the device is a valid PD (Powered Device) before sending full power."
      },
      {
        "id": "q31",
        "prompt": "If a fibre optic cable is bent too sharply around a corner in a server rack, causing the light to leak out of the core and dropping the link, what is the technical term for this loss?",
        "options": [
          "Macrobending",
          "Impedance mismatch",
          "Electromagnetic interference",
          "Near-end crosstalk"
        ],
        "answer": 0,
        "explanation": "Macrobending occurs when a fibre optic cable is bent past its minimum bend radius, allowing the light to refract out of the core and causing signal loss."
      },
      {
        "id": "q32",
        "prompt": "You are deploying a copper network in a factory floor heavily populated with industrial machinery that generates strong magnetic fields. Which type of copper cable should be installed to prevent data corruption?",
        "options": [
          "UTP Category 5e",
          "UTP Category 6",
          "STP (Shielded Twisted Pair)",
          "Unshielded Coaxial"
        ],
        "answer": 2,
        "explanation": "STP (Shielded Twisted Pair) uses metallic foil shielding to protect the internal data wires from outside Electromagnetic Interference (EMI) common in industrial environments."
      },
      {
        "id": "q33",
        "prompt": "When a PoE switch successfully detects a valid powered device (PD), it initiates a phase called 'classification'. What is the primary purpose of this classification phase?",
        "options": [
          "To assign a temporary IP address to the PD for management.",
          "To negotiate the data speed (10/100/1000 Mbps) of the physical link.",
          "To determine the exact wattage/power class the PD requires before delivering full voltage.",
          "To verify the manufacturer's security certificate of the PD."
        ],
        "answer": 2,
        "explanation": "The classification phase allows the switch to figure out exactly how much power (Class 0 through Class 8) the device requires so the switch can budget its total power appropriately."
      }
    ]
  },
  {
    "id": "network-devices-traffic-flow-final",
    "topicSlug": "network-devices-traffic-flow",
    "final": true,
    "title": "Network Devices & Traffic Flow Quiz",
    "questions": [
      {
        "id": "q1",
        "prompt": "Which OSI layer does a network hub belong to?",
        "options": [
          "Layer 1 (Physical)",
          "Layer 2 (Data-Link)",
          "Layer 3 (Network)",
          "Layer 4 (Transport)"
        ],
        "answer": 0,
        "explanation": "A hub is a 'dumb' device that operates at the Physical layer (Layer 1) and simply repeats electrical signals."
      },
      {
        "id": "q2",
        "prompt": "Why does a hub broadcast all incoming traffic to every other port?",
        "options": [
          "Because it is designed to securely encrypt the traffic.",
          "Because it uses Spanning Tree Protocol by default.",
          "Because it lacks a MAC address table to make intelligent forwarding decisions.",
          "Because it operates in full-duplex mode."
        ],
        "answer": 2,
        "explanation": "Hubs have no memory or table to track connected devices, so they blindly flood (broadcast) incoming traffic out of all other ports."
      },
      {
        "id": "q3",
        "prompt": "In a network connected entirely by a single hub, what happens when two devices transmit data simultaneously?",
        "options": [
          "The hub buffers one transmission until the other is finished.",
          "The frames collide because a hub operates in a single collision domain.",
          "The hub routes the frames based on their IP addresses.",
          "The frames are encrypted and delivered safely."
        ],
        "answer": 1,
        "explanation": "All ports on a hub belong to a single collision domain, meaning simultaneous transmissions will collide and corrupt the data."
      },
      {
        "id": "q4",
        "prompt": "What does CSMA/CD stand for in Ethernet networking?",
        "options": [
          "Carrier Sense Multiple Access / Collision Detection",
          "Carrier Signal Management Access / Collision Domain",
          "Central Switch Memory Allocation / Collision Detection",
          "Carrier Sense Multiple Access / Collision Avoidance"
        ],
        "answer": 0,
        "explanation": "CSMA/CD stands for Carrier Sense Multiple Access / Collision Detection, an algorithm used to handle collisions on shared mediums."
      },
      {
        "id": "q5",
        "prompt": "In a topology consisting of multiple hubs connected in a closed loop, what is the expected outcome?",
        "options": [
          "The hubs will dynamically route traffic over the shortest path.",
          "The hubs will negotiate a master-slave relationship.",
          "An infinite traffic loop will form, consuming all available bandwidth.",
          "The hubs will use STP to block one of the redundant links."
        ],
        "answer": 2,
        "explanation": "Because hubs do not run Spanning Tree Protocol (STP) to prevent loops, any closed physical connection will create an infinite broadcast loop."
      },
      {
        "id": "q6",
        "prompt": "At which OSI layer does a standard network switch operate?",
        "options": [
          "Layer 1 (Physical)",
          "Layer 2 (Data-Link)",
          "Layer 3 (Network)",
          "Layer 4 (Transport)"
        ],
        "answer": 1,
        "explanation": "A standard switch operates at the Data-Link layer (Layer 2) to forward frames based on MAC addresses."
      },
      {
        "id": "q7",
        "prompt": "Which of the following is stored in a switch's CAM table?",
        "options": [
          "IP address and Routing Protocol",
          "MAC address and Switch port",
          "TCP sequence numbers",
          "BGP Autonomous System Numbers"
        ],
        "answer": 1,
        "explanation": "The CAM (Content Addressable Memory) table, or MAC table, maps learned MAC addresses to their corresponding switch ports."
      },
      {
        "id": "q8",
        "prompt": "When a switch receives a frame with an unknown destination MAC address, what action does it take?",
        "options": [
          "It drops the frame entirely.",
          "It sends an ARP request back to the sender.",
          "It broadcasts the frame out of all ports except the incoming port.",
          "It forwards the frame to the default gateway."
        ],
        "answer": 2,
        "explanation": "If the destination MAC is not in the CAM table, the switch performs 'unknown unicast flooding' by broadcasting it out of all other ports."
      },
      {
        "id": "q9",
        "prompt": "How does a switch dynamically learn a device's MAC address?",
        "options": [
          "By observing the source MAC address of an incoming frame.",
          "By querying a DNS server.",
          "By observing the destination MAC address of an incoming frame.",
          "By requiring the user to manually configure it."
        ],
        "answer": 0,
        "explanation": "A switch learns by looking at the *source* MAC address of every frame entering a port and adding that MAC to its CAM table."
      },
      {
        "id": "q10",
        "prompt": "What is the primary difference between a non-manageable switch and a manageable switch?",
        "options": [
          "Non-manageable switches operate at Layer 3.",
          "Manageable switches lack a CAM table.",
          "Non-manageable switches cannot be configured and have no console port.",
          "Manageable switches only support half-duplex communication."
        ],
        "answer": 2,
        "explanation": "Non-manageable switches provide basic plug-and-play forwarding, while manageable switches have a console port and can be configured for advanced features."
      },
      {
        "id": "q11",
        "prompt": "What capability defines a Multi-Layer Switch (MLS) compared to a standard Layer 2 switch?",
        "options": [
          "An MLS uses CSMA/CA instead of CSMA/CD.",
          "An MLS cannot process VLANs.",
          "An MLS provides both switching (L2) and routing (L3) functionality.",
          "An MLS lacks an ASIC chip."
        ],
        "answer": 2,
        "explanation": "An L3 switch, or Multi-Layer Switch, can forward frames using a MAC table and also route packets using a routing table."
      },
      {
        "id": "q12",
        "prompt": "By default, what is the status of the routing capability on a new Cisco Layer 3 switch?",
        "options": [
          "Enabled and running OSPF.",
          "Enabled only for IPv6 traffic.",
          "Disabled by default.",
          "Enabled but restricted to static routes."
        ],
        "answer": 2,
        "explanation": "Routing is disabled by default on an L3 switch and must be manually enabled (typically using the `ip routing` command)."
      },
      {
        "id": "q13",
        "prompt": "In modern switches, what hardware component is responsible for high-speed data traffic forwarding?",
        "options": [
          "The CPU",
          "The ASIC (Application Specific Integrated Circuit)",
          "The ROMMON chip",
          "The Flash memory"
        ],
        "answer": 1,
        "explanation": "An ASIC is a specialized hardware circuit designed specifically to process and forward network traffic at wire speeds."
      },
      {
        "id": "q14",
        "prompt": "How are collision domains defined on a standard Layer 2 switch?",
        "options": [
          "All ports share a single collision domain.",
          "Every switch port has its own separate collision domain.",
          "Collision domains do not exist on switches.",
          "Collision domains are defined by the VLAN configuration."
        ],
        "answer": 1,
        "explanation": "Unlike a hub, every port on a switch creates its own isolated collision domain, enabling full-duplex communication."
      },
      {
        "id": "q15",
        "prompt": "How are broadcast domains defined on a standard Layer 2 switch (assuming no VLANs are configured)?",
        "options": [
          "Every port has its own broadcast domain.",
          "Broadcast domains are only created by routers.",
          "All ports belong to a single, shared broadcast domain.",
          "Broadcast domains are determined by the ASIC."
        ],
        "answer": 2,
        "explanation": "By default, all ports on a switch share the same broadcast domain; a broadcast sent in one port will flood out all other ports."
      },
      {
        "id": "q16",
        "prompt": "What is the purpose of the Spanning Tree Protocol (STP) on a switch?",
        "options": [
          "To route packets to the internet.",
          "To dynamically assign IP addresses to hosts.",
          "To prevent Layer 2 traffic looping by disabling redundant paths.",
          "To compress data frames to save bandwidth."
        ],
        "answer": 2,
        "explanation": "STP prevents infinite broadcast storms by calculating a loop-free topology and temporarily blocking redundant links."
      },
      {
        "id": "q17",
        "prompt": "Which OSI layer does a router belong to?",
        "options": [
          "Layer 2 (Data-Link)",
          "Layer 3 (Network)",
          "Layer 4 (Transport)",
          "Layer 7 (Application)"
        ],
        "answer": 1,
        "explanation": "A router is a Layer 3 device responsible for forwarding packets between different networks."
      },
      {
        "id": "q18",
        "prompt": "When a router receives a packet, what information does it primarily use to make a forwarding decision?",
        "options": [
          "The destination MAC address and the CAM table.",
          "The destination IP address and the routing table.",
          "The source MAC address and the ARP cache.",
          "The TCP sequence number and the session table."
        ],
        "answer": 1,
        "explanation": "A router inspects the Layer 3 header (destination IP address) and compares it against its routing table to find the best path."
      },
      {
        "id": "q19",
        "prompt": "Which statement correctly describes collision and broadcast domains on a router?",
        "options": [
          "All router ports share one broadcast domain.",
          "All router ports share one collision domain.",
          "Every router port has its own broadcast domain and its own collision domain.",
          "Routers do not have broadcast or collision domains."
        ],
        "answer": 2,
        "explanation": "Each interface on a router connects to a separate network, meaning each port establishes its own collision domain and its own broadcast domain."
      },
      {
        "id": "q20",
        "prompt": "Which type of communication involves sending traffic from one device directly to a specific group of devices?",
        "options": [
          "Unicast",
          "Multicast",
          "Broadcast",
          "Anycast"
        ],
        "answer": 1,
        "explanation": "Multicast is a one-to-group communication method where only devices subscribed to the group receive the traffic."
      },
      {
        "id": "q21",
        "prompt": "Which type of communication involves sending traffic from one device to all devices on the local network segment?",
        "options": [
          "Unicast",
          "Multicast",
          "Broadcast",
          "Anycast"
        ],
        "answer": 2,
        "explanation": "Broadcast is one-to-all communication; the message is sent to the broadcast address and processed by every device in the domain."
      },
      {
        "id": "q22",
        "prompt": "What major change regarding communication types was introduced in IPv6?",
        "options": [
          "Unicast was replaced by Anycast.",
          "Broadcasting was completely removed and replaced heavily by multicasting.",
          "Multicasting was deprecated.",
          "Anycast was removed for security reasons."
        ],
        "answer": 1,
        "explanation": "IPv6 does not use broadcasts; it relies on multicast to perform functions that broadcasting used to handle in IPv4."
      },
      {
        "id": "q23",
        "prompt": "Which communication type routes traffic to the single 'nearest' or 'best' destination among a group of servers sharing the same IP address?",
        "options": [
          "Unicast",
          "Multicast",
          "Broadcast",
          "Anycast"
        ],
        "answer": 3,
        "explanation": "Anycast is a one-to-nearest communication method, often used by DNS networks, where routing protocols determine which node is geographically or topologically closest."
      },
      {
        "id": "q24",
        "prompt": "A switch's interface buffer memory is primarily used for what function?",
        "options": [
          "Storing the entire iOS operating system.",
          "Running the Spanning Tree algorithm.",
          "Holding frames temporarily to perform error checking on headers before forwarding.",
          "Storing the router's routing table."
        ],
        "answer": 2,
        "explanation": "Switch ports use buffer memory to briefly hold frames, calculate their checksums, and drop corrupted frames rather than forwarding them."
      },
      {
        "id": "q25",
        "prompt": "What type of device utilizes CSMA/CA to prevent data collisions?",
        "options": [
          "Layer 2 Ethernet Switches",
          "Ethernet Hubs",
          "Wireless Access Points and Wi-Fi Clients",
          "Core Network Routers"
        ],
        "answer": 2,
        "explanation": "CSMA/CA (Collision Avoidance) is the wireless equivalent of CSMA/CD, used extensively in Wi-Fi networks where devices cannot simultaneously transmit and listen to detect collisions."
      },
      {
        "id": "q26",
        "prompt": "If a network has 1 Router with 3 interfaces in use, and each router interface connects to a Switch, how many broadcast domains exist?",
        "options": [
          "1",
          "2",
          "3",
          "4"
        ],
        "answer": 2,
        "explanation": "Every active router interface establishes its own broadcast domain. Therefore, 3 router interfaces equal 3 broadcast domains."
      },
      {
        "id": "q27",
        "prompt": "You issue a command on a switch to view the CAM table and see 'DYNAMIC' listed next to a MAC address. What does this mean?",
        "options": [
          "The switch learned the MAC address by observing incoming traffic on a port.",
          "The network administrator typed the MAC address into the configuration.",
          "The MAC address is actively changing due to a spoofing attack.",
          "The MAC address belongs to the switch's own internal CPU."
        ],
        "answer": 0,
        "explanation": "'DYNAMIC' indicates the switch automatically learned the MAC address by reading the source MAC of a frame entering that port."
      },
      {
        "id": "q28",
        "prompt": "A PC sends an ARP Request. An ARP Request is a broadcast frame. If this frame hits a switch, how will the switch process it?",
        "options": [
          "It forwards the frame only to the router.",
          "It floods the frame out of all active ports except the port it received it on.",
          "It drops the frame to prevent a broadcast storm.",
          "It sends an ARP Reply back on behalf of the destination."
        ],
        "answer": 1,
        "explanation": "A switch must flood broadcast frames (destination MAC FF:FF:FF:FF:FF:FF) out of all ports within the same broadcast domain/VLAN, except the incoming port."
      },
      {
        "id": "q29",
        "prompt": "In an older network, you replace an 8-port hub with an 8-port unmanaged switch. Assuming 8 PCs are connected, how does the number of collision domains change?",
        "options": [
          "It changes from 8 collision domains to 1 collision domain.",
          "It remains at 1 collision domain.",
          "It remains at 8 collision domains.",
          "It changes from 1 collision domain to 8 collision domains."
        ],
        "answer": 3,
        "explanation": "A hub operates as a single collision domain regardless of port count. A switch provides a dedicated collision domain per port, so an 8-port switch provides 8 collision domains."
      },
      {
        "id": "q30",
        "prompt": "If an attacker continuously sends frames with fake source MAC addresses to a switch faster than they age out, what type of attack is occurring?",
        "options": [
          "ARP Spoofing",
          "MAC Flooding (CAM Table Overflow)",
          "Spanning Tree Hijacking",
          "Anycast Routing Loop"
        ],
        "answer": 1,
        "explanation": "This is a MAC flooding attack. By filling the CAM table with fake addresses, legitimate entries are pushed out, forcing the switch to flood all incoming unicast traffic like a hub."
      }
    ]
  },
  {
    "id": "ip-addressing-subnetting-final",
    "topicSlug": "ip-addressing-subnetting",
    "final": true,
    "title": "IP Addressing & Subnetting Quiz",
    "questions": [
      {
        "id": "q1",
        "prompt": "How many total bits make up an IPv4 address?",
        "options": [
          "16 bits",
          "32 bits",
          "64 bits",
          "128 bits"
        ],
        "answer": 1,
        "explanation": "An IPv4 address is a 32-bit address, which allows for approximately 4 billion total addresses globally."
      },
      {
        "id": "q2",
        "prompt": "Which of the following best describes the structural format of an IPv6 address?",
        "options": [
          "32-bit address written in decimal octets.",
          "64-bit address written in binary strings.",
          "128-bit address written in hexadecimal format.",
          "128-bit address written in dotted-decimal format."
        ],
        "answer": 2,
        "explanation": "IPv6 addresses are 128 bits long and are written in hexadecimal, separated by colons into 8 fields."
      },
      {
        "id": "q3",
        "prompt": "Every IP address is divided into two logical sections. What are they?",
        "options": [
          "The MAC side and the IP side",
          "The Public side and the Private side",
          "The Routing side and the Switching side",
          "The Network side and the Host side"
        ],
        "answer": 3,
        "explanation": "An IP address consists of a network portion (identifying the specific LAN/WAN) and a host portion (identifying the specific device)."
      },
      {
        "id": "q4",
        "prompt": "An IPv6 address is divided into 8 fields. How many bits are in each of these fields (often called a 'nibble' in hexadecimal context)?",
        "options": [
          "4 bits",
          "8 bits",
          "16 bits",
          "32 bits"
        ],
        "answer": 2,
        "explanation": "Each of the 8 fields in an IPv6 address contains 16 bits (represented by 4 hexadecimal digits)."
      },
      {
        "id": "q5",
        "prompt": "When converting between number systems, one hexadecimal digit maps exactly to how many binary bits?",
        "options": [
          "2 bits",
          "4 bits",
          "8 bits",
          "16 bits"
        ],
        "answer": 1,
        "explanation": "A single hexadecimal digit directly corresponds to exactly 4 binary bits, also known as a nibble."
      },
      {
        "id": "q6",
        "prompt": "How many hexadecimal digits are required to represent a single byte (8 bits) of data?",
        "options": [
          "One",
          "Two",
          "Four",
          "Eight"
        ],
        "answer": 1,
        "explanation": "Because one hex digit equals 4 bits, two hex digits combine to represent 8 bits (one byte)."
      },
      {
        "id": "q7",
        "prompt": "What are the specific place values used to convert a 4-bit binary nibble into a single hexadecimal digit?",
        "options": [
          "1-2-3-4",
          "2-4-6-8",
          "8-4-2-1",
          "16-8-4-2"
        ],
        "answer": 2,
        "explanation": "The place values for a 4-bit nibble from left to right are 8, 4, 2, and 1."
      },
      {
        "id": "q8",
        "prompt": "What is the default subnet mask for a Class A IP address?",
        "options": [
          "255.0.0.0 (/8)",
          "255.255.0.0 (/16)",
          "255.255.255.0 (/24)",
          "255.255.255.255 (/32)"
        ],
        "answer": 0,
        "explanation": "Class A addresses have a default structure of N|H|H|H, which corresponds to the subnet mask 255.0.0.0 or /8."
      },
      {
        "id": "q9",
        "prompt": "Which numerical range in the first octet indicates a Class B IP address?",
        "options": [
          "1 – 126",
          "128 – 191",
          "192 – 223",
          "224 – 239"
        ],
        "answer": 1,
        "explanation": "The Class B range spans from 128 to 191 in the first octet."
      },
      {
        "id": "q10",
        "prompt": "What is the primary operational purpose of Class D IP addresses (224.0.0.0 – 239.255.255.255)?",
        "options": [
          "They are reserved for local loopback testing.",
          "They are used exclusively for private LANs.",
          "They are reserved for multicasting purposes.",
          "They are reserved for scientific research."
        ],
        "answer": 2,
        "explanation": "Class D is not used for standard host addressing; it is reserved entirely for multicast groups."
      },
      {
        "id": "q11",
        "prompt": "How many usable host IP addresses are available in a standard Class C network (/24)?",
        "options": [
          "126",
          "254",
          "256",
          "65534"
        ],
        "answer": 1,
        "explanation": "A /24 network has 8 host bits. 2^8 = 256 total addresses. Subtracting the network and broadcast addresses leaves 254 usable host IPs."
      },
      {
        "id": "q12",
        "prompt": "Which IP class features a default network/host boundary structure of N | N | H | H?",
        "options": [
          "Class A",
          "Class B",
          "Class C",
          "Class D"
        ],
        "answer": 1,
        "explanation": "Class B uses the first two octets for the network and the last two octets for hosts, giving it a default /16 mask."
      },
      {
        "id": "q13",
        "prompt": "Why do Class E IP addresses lack a network address, broadcast address, and standard subnet mask?",
        "options": [
          "Because they are entirely reserved for scientific and research purposes.",
          "Because they are used exclusively for APIPA (Automatic Private IP Addressing).",
          "Because they are legacy addresses replaced by IPv6.",
          "Because they are strictly used for physical MAC address mappings."
        ],
        "answer": 0,
        "explanation": "Class E (240-255) is an experimental block reserved for research, so standard subnetting rules do not apply to it."
      },
      {
        "id": "q14",
        "prompt": "Which of the following is the reserved private network block under Class A addressing?",
        "options": [
          "10.0.0.0/8",
          "127.0.0.0/8",
          "172.16.0.0/12",
          "192.168.0.0/16"
        ],
        "answer": 0,
        "explanation": "10.0.0.0/8 is the globally recognized private IP address range for Class A networks."
      },
      {
        "id": "q15",
        "prompt": "What is the primary reason private IP networks (like 192.168.x.x) were created?",
        "options": [
          "To provide high-speed military communication links.",
          "To allow private users to communicate securely over the public internet without routers.",
          "To be used for private communication in a local environment (LAN) without consuming public IP space.",
          "To replace standard MAC addressing on internal switches."
        ],
        "answer": 2,
        "explanation": "Private IPs allow organizations to build large internal networks without exhausting the limited pool of globally routable public IPv4 addresses."
      },
      {
        "id": "q16",
        "prompt": "What is the specific purpose of the 127.0.0.0/8 address block?",
        "options": [
          "It is used for multicast video streaming.",
          "It is the loopback address used by a device to test its own network stack.",
          "It is the default gateway address assigned by ISPs.",
          "It is reserved for automatic IP assignment when DHCP fails."
        ],
        "answer": 1,
        "explanation": "The 127.0.0.0/8 range (commonly 127.0.0.1) is the loopback address, which allows a device to ping itself to ensure TCP/IP is functioning."
      },
      {
        "id": "q17",
        "prompt": "Which organization sits at the very top of the global IP address hierarchy and coordinates initial block allocations?",
        "options": [
          "IEEE",
          "IANA",
          "RIR",
          "ISP"
        ],
        "answer": 1,
        "explanation": "IANA (Internet Assigned Numbers Authority) coordinates global IP address allocation and delegates large blocks down to Regional Internet Registries (RIRs)."
      },
      {
        "id": "q18",
        "prompt": "In the IP address distribution flow, what entity directly receives large address blocks from IANA to distribute to local ISPs?",
        "options": [
          "The end customer",
          "The United Nations",
          "Regional Internet Registries (RIRs)",
          "Cisco Systems"
        ],
        "answer": 2,
        "explanation": "RIRs (like ARIN, RIPE, APNIC) receive large allocations from IANA and distribute them to ISPs and large organizations in their specific geographical regions."
      },
      {
        "id": "q19",
        "prompt": "What is the defining characteristic of FLSM (Fixed Length Subnet Mask)?",
        "options": [
          "It assigns a different subnet mask to every router interface.",
          "It subnets a network into variable block sizes based on host requirements.",
          "It subnets a network into equal-sized blocks.",
          "It dynamically changes the subnet mask based on network traffic."
        ],
        "answer": 2,
        "explanation": "FLSM divides a larger network into multiple smaller subnets that are all exactly the same size."
      },
      {
        "id": "q20",
        "prompt": "Why is VLSM (Variable Length Subnet Mask) preferred over FLSM in network design?",
        "options": [
          "It is the only subnetting method supported by IPv6.",
          "It avoids IP address waste by tailoring subnet block sizes to actual host requirements.",
          "It automatically negotiates the subnet mask with connected switches.",
          "It prevents network loops without requiring Spanning Tree Protocol."
        ],
        "answer": 1,
        "explanation": "VLSM allows engineers to create small subnets (like /30 for point-to-point) and large subnets (like /24 for user floors) out of the same major network, saving IP space."
      },
      {
        "id": "q21",
        "prompt": "How many total IP addresses are contained within a /28 subnet block?",
        "options": [
          "8",
          "16",
          "32",
          "64"
        ],
        "answer": 1,
        "explanation": "A /28 mask leaves 4 bits for hosts (32 - 28 = 4). 2^4 equals 16 total addresses (14 usable)."
      },
      {
        "id": "q22",
        "prompt": "If you need a subnet block that provides exactly 64 total addresses, which CIDR prefix should you use?",
        "options": [
          "/25",
          "/26",
          "/27",
          "/28"
        ],
        "answer": 1,
        "explanation": "A /26 prefix leaves 6 bits for the host portion (32 - 26 = 6). 2^6 equals 64 total addresses per block."
      },
      {
        "id": "q23",
        "prompt": "What is the dotted-decimal representation of a /25 subnet mask?",
        "options": [
          "255.255.255.128",
          "255.255.255.192",
          "255.255.255.224",
          "255.255.255.240"
        ],
        "answer": 0,
        "explanation": "A /25 mask is 25 bits of ones. The last octet has one bit turned on (value 128), making the mask 255.255.255.128."
      },
      {
        "id": "q24",
        "prompt": "In subnetting calculations, how is the 'Network Address' of a subnet determined mathematically?",
        "options": [
          "By setting all host bits to 1.",
          "By setting all host bits to 0.",
          "By adding the mask value to the broadcast address.",
          "By dividing the block size by 2."
        ],
        "answer": 1,
        "explanation": "The network address is always the very first address in a block, which occurs when all the binary bits in the host portion are 0."
      },
      {
        "id": "q25",
        "prompt": "If you subnet 192.168.10.0/24 into two equal /25 networks, what is the block size of each subnet?",
        "options": [
          "64",
          "128",
          "192",
          "256"
        ],
        "answer": 1,
        "explanation": "A /25 leaves 7 bits for the host (2^7 = 128). Therefore, the network is split into two blocks of 128."
      },
      {
        "id": "q26",
        "prompt": "A network requires distinct subnets for four departments of the following sizes: 35 PCs, 40 PCs, 50 PCs, and 45 PCs. If you are using FLSM on a /24 network, which prefix will perfectly accommodate all four departments in equal blocks?",
        "options": [
          "/25",
          "/26",
          "/27",
          "/28"
        ],
        "answer": 1,
        "explanation": "A /26 provides 4 blocks of 64 total addresses (62 usable). This comfortably fits the requirement of 35, 40, 45, and 50 PCs in four equal blocks."
      },
      {
        "id": "q27",
        "prompt": "You are given the subnet 192.168.10.64/26. What is the broadcast address for this specific subnet?",
        "options": [
          "192.168.10.126",
          "192.168.10.127",
          "192.168.10.128",
          "192.168.10.255"
        ],
        "answer": 1,
        "explanation": "A /26 has a block size of 64. The network starts at .64, making the next network .128. The broadcast address is one less than the next network: .127."
      },
      {
        "id": "q28",
        "prompt": "If an IP address has a subnet mask of 255.255.255.192 (/26), what is the block size in the interesting octet?",
        "options": [
          "16",
          "32",
          "64",
          "128"
        ],
        "answer": 2,
        "explanation": "The block size is calculated by subtracting the mask value in the interesting octet from 256. 256 - 192 = 64."
      },
      {
        "id": "q29",
        "prompt": "Which formula correctly calculates the number of *usable* host IPs in an IPv4 subnet?",
        "options": [
          "2^(network bits) - 2",
          "2^(host bits) - 2",
          "2^(host bits) / 2",
          "2^(32 - network bits)"
        ],
        "answer": 1,
        "explanation": "You calculate 2 to the power of the host bits to find the total block size, then subtract 2 to exclude the network and broadcast addresses."
      },
      {
        "id": "q30",
        "prompt": "How many separate /28 subnets can you create from a single /24 Class C network?",
        "options": [
          "4 blocks",
          "8 blocks",
          "16 blocks",
          "32 blocks"
        ],
        "answer": 2,
        "explanation": "A /24 block contains 256 addresses. A /28 block contains 16 addresses. 256 divided by 16 equals exactly 16 blocks."
      },
      {
        "id": "q31",
        "prompt": "Normally, the usable host formula requires subtracting 2. However, RFC 3021 defines an exception for point-to-point links where you do NOT subtract 2, allowing all available IPs in the block to be assigned. Which prefix length does this apply to?",
        "options": [
          "/29",
          "/31",
          "/30",
          "/32"
        ],
        "answer": 1,
        "explanation": "A /31 provides exactly 2 IP addresses. RFC 3021 allows these to be used as host addresses on point-to-point links to prevent wasting addresses with a /30."
      },
      {
        "id": "q32",
        "prompt": "A technician attempts to assign the IP address `192.168.10.127` with a subnet mask of `255.255.255.128` (/25) to a server. What happens?",
        "options": [
          "The server successfully connects to the network as the last host.",
          "The OS rejects the IP because it overlaps with the loopback range.",
          "The OS rejects the IP because it is the broadcast address of the subnet.",
          "The OS accepts it, but the switch port disables itself due to STP."
        ],
        "answer": 2,
        "explanation": "A /25 network block starting at .0 ranges from .0 to .127. Because .127 is the exact broadcast address for that block, an OS will not allow it to be assigned to a host interface."
      },
      {
        "id": "q33",
        "prompt": "IPv4 uses the `127.0.0.0/8` range for testing a device's own TCP/IP stack (loopback). What is the exact equivalent standardized loopback address in IPv6?",
        "options": [
          "::1",
          "FE80::1",
          "FF02::1",
          "2001::1"
        ],
        "answer": 0,
        "explanation": "In IPv6, the address `::1` (all zeros with a final 1) is strictly reserved as the local loopback address, serving the identical function to 127.0.0.1 in IPv4."
      }
    ]
  },
  {
    "id": "transport-layer-protocols-ports-final",
    "topicSlug": "transport-layer-protocols-ports",
    "final": true,
    "title": "Transport Layer Protocols & Ports Quiz",
    "questions": [
      {
        "id": "q1",
        "prompt": "What does the acronym MSS stand for in the context of transport layer protocols?",
        "options": [
          "Maximum Segment Size",
          "Minimum Session Security",
          "Maximum Synchronization Sequence",
          "Multiple Streaming Sessions"
        ],
        "answer": 0,
        "explanation": "MSS stands for Maximum Segment Size, which represents the usable payload size once headers are subtracted from the total MTU."
      },
      {
        "id": "q2",
        "prompt": "At what stage in network communication is the Maximum Segment Size (MSS) negotiated?",
        "options": [
          "During the physical link establishment",
          "During the DNS resolution process",
          "During the TCP 3-way handshake",
          "During the 4-way termination handshake"
        ],
        "answer": 2,
        "explanation": "During the TCP 3-way handshake, both devices negotiate network parameters and settle on an MSS supported by both."
      },
      {
        "id": "q3",
        "prompt": "A client with a 1500 MTU connects over the internet. During the handshake, the devices settle on a supported MSS of 1360 bytes. Based on typical headers, what is the effective MTU actually used for this communication?",
        "options": [
          "1500 bytes",
          "1360 bytes",
          "1400 bytes",
          "1380 bytes"
        ],
        "answer": 2,
        "explanation": "With an MSS of 1360, adding the standard 40 bytes of TCP and IP headers results in an effective MTU of 1400 bytes."
      },
      {
        "id": "q4",
        "prompt": "What is the size of the header in a standard UDP datagram?",
        "options": [
          "16 bytes",
          "20 bytes",
          "32 bytes",
          "8 bytes"
        ],
        "answer": 3,
        "explanation": "UDP is a lightweight protocol with a very small 8-byte header, omitting features like flow control and sequence numbers."
      },
      {
        "id": "q5",
        "prompt": "What is the minimum header size for a TCP segment?",
        "options": [
          "8 bytes",
          "20 bytes",
          "16 bytes",
          "32 bytes"
        ],
        "answer": 1,
        "explanation": "A TCP header has a minimum size of 20 bytes because it includes complex fields for sequence numbers, acknowledgements, and flags."
      },
      {
        "id": "q6",
        "prompt": "Which of the following is a key characteristic of the User Datagram Protocol (UDP)?",
        "options": [
          "It provides guaranteed delivery of packets.",
          "It includes a complex flow control mechanism.",
          "It is connectionless and does not require a handshake.",
          "It reorders packets that arrive out of sequence."
        ],
        "answer": 2,
        "explanation": "UDP is a fast, connectionless protocol that does not establish a handshake or guarantee delivery."
      },
      {
        "id": "q7",
        "prompt": "You need to transfer a critical configuration file to a router where data corruption or loss is unacceptable. Which protocol is utilized for such operations?",
        "options": [
          "TFTP",
          "RTP",
          "UDP",
          "TCP"
        ],
        "answer": 3,
        "explanation": "TCP is connection-oriented and provides guaranteed delivery and advanced error checking, making it ideal for critical file transfers."
      },
      {
        "id": "q8",
        "prompt": "Which of the following sets of protocols relies exclusively on UDP?",
        "options": [
          "HTTP, HTTPS, FTP",
          "SMTP, FTP, RTCP",
          "TFTP, RTP, DHCP",
          "HTTPS, SMTP, TFTP"
        ],
        "answer": 2,
        "explanation": "TFTP, RTP, and DHCP are fast, connectionless protocols that rely on UDP for transport."
      },
      {
        "id": "q9",
        "prompt": "In terms of managing network congestion, how do TCP and UDP differ?",
        "options": [
          "UDP uses sliding window flow control, while TCP relies on hardware buffers.",
          "Both protocols use identical flow control, but TCP adds encryption.",
          "TCP utilizes a flow control mechanism, while UDP has no flow control.",
          "UDP manages congestion via the URG flag, while TCP uses the PSH flag."
        ],
        "answer": 2,
        "explanation": "TCP constantly monitors and adjusts traffic speeds using a flow control mechanism, whereas UDP sends traffic as fast as possible with no flow control."
      },
      {
        "id": "q10",
        "prompt": "What is the primary purpose of the TCP three-way handshake?",
        "options": [
          "To ensure a connection is in place before sending any traffic.",
          "To securely encrypt the payload data before transmission.",
          "To exchange MAC addresses between a client and a server.",
          "To permanently assign an ephemeral port to an application."
        ],
        "answer": 0,
        "explanation": "Because TCP is connection-oriented, the 3-way handshake guarantees that both sides are ready to communicate before any payload data is transmitted."
      },
      {
        "id": "q11",
        "prompt": "In a graceful TCP connection termination (four-way handshake), what immediately follows the first FIN packet sent by the client?",
        "options": [
          "The server sends a SYN-ACK.",
          "The server sends the 1st ACK.",
          "The server immediately sends a RST packet.",
          "The client sends a 2nd FIN."
        ],
        "answer": 1,
        "explanation": "The 4-way termination sequence is: 1st FIN (Client) -> 1st ACK (Server) -> 2nd FIN (Server) -> 2nd ACK (Client)."
      },
      {
        "id": "q12",
        "prompt": "Which TCP flag is utilized to request the establishment of a new connection between two devices?",
        "options": [
          "ACK",
          "PSH",
          "SYN",
          "URG"
        ],
        "answer": 2,
        "explanation": "The SYN (Synchronization) flag indicates that a device wants to initiate a new TCP connection."
      },
      {
        "id": "q13",
        "prompt": "When a device successfully receives a TCP segment, which flag does it use in its response to ensure reliable communication?",
        "options": [
          "PSH",
          "FIN",
          "SYN",
          "ACK"
        ],
        "answer": 3,
        "explanation": "The ACK (Acknowledgement) flag is used to confirm that a packet was successfully received."
      },
      {
        "id": "q14",
        "prompt": "A network administrator wants to forcefully terminate a TCP connection due to too many packet retransmissions, skipping the normal handshake process. Which flag is used?",
        "options": [
          "FIN",
          "RST",
          "URG",
          "PSH"
        ],
        "answer": 1,
        "explanation": "The RST (Reset) flag immediately drops a TCP connection without completing the standard 4-way termination handshake."
      },
      {
        "id": "q15",
        "prompt": "What is the primary functional difference between the PSH (Push) and URG (Urgent) flags?",
        "options": [
          "PSH is used for audio streaming, while URG is used for video streaming.",
          "PSH bypasses the sequence number order entirely, while URG respects sequence numbers.",
          "PSH terminates a connection softly, while URG terminates it forcefully.",
          "PSH forwards data immediately based on sequence number, while URG bypasses sequence number waiting."
        ],
        "answer": 3,
        "explanation": "Both push data to the application, but URG bypasses the TCP queue entirely regardless of sequence numbering, whereas PSH respects the sequence order."
      },
      {
        "id": "q16",
        "prompt": "If a user presses Ctrl+C in a terminal window to immediately halt a network process, which TCP flag is most likely triggered to send this signal?",
        "options": [
          "SYN",
          "PSH",
          "FIN",
          "URG"
        ],
        "answer": 3,
        "explanation": "The URG flag is used for out-of-band signaling, such as aborting a process via Ctrl+C, allowing the signal to jump ahead of normal traffic."
      },
      {
        "id": "q17",
        "prompt": "What does a Protocol Number specifically identify in an IP header?",
        "options": [
          "The physical medium over which the frame is transmitted.",
          "The application layer service, such as HTTP or HTTPS.",
          "The routing protocol, such as OSPF or EIGRP.",
          "The Transport layer protocol being used, such as TCP or UDP."
        ],
        "answer": 3,
        "explanation": "The protocol number (e.g., 6 for TCP or 17 for UDP) tells the receiving Network layer which Transport protocol should process the payload."
      },
      {
        "id": "q18",
        "prompt": "Which of the following correctly maps the transport protocols to their standardized protocol numbers?",
        "options": [
          "TCP = 1, UDP = 2",
          "TCP = 6, UDP = 17",
          "TCP = 17, UDP = 6",
          "TCP = 80, UDP = 443"
        ],
        "answer": 1,
        "explanation": "TCP is assigned protocol number 6, and UDP is assigned protocol number 17."
      },
      {
        "id": "q19",
        "prompt": "What is the standardized protocol number for ICMP?",
        "options": [
          "1",
          "2",
          "6",
          "17"
        ],
        "answer": 0,
        "explanation": "ICMP (Internet Control Message Protocol) uses protocol number 1."
      },
      {
        "id": "q20",
        "prompt": "How large is the field allocated for source and destination Port Numbers in TCP and UDP headers?",
        "options": [
          "8 bits",
          "24 bits",
          "32 bits",
          "16 bits"
        ],
        "answer": 3,
        "explanation": "Port numbers are 16-bit values, allowing for a total range of 0 to 65535."
      },
      {
        "id": "q21",
        "prompt": "Which port range is categorized as 'Well-known port numbers'?",
        "options": [
          "0 \u2013 1023",
          "1024 \u2013 49151",
          "49152 \u2013 65535",
          "0 \u2013 65535"
        ],
        "answer": 0,
        "explanation": "Well-known ports range from 0 to 1023 and are reserved for common, standardized services like HTTP (80) and HTTPS (443)."
      },
      {
        "id": "q22",
        "prompt": "A database server is configured to run MySQL on port 3306 and Remote Desktop Protocol (RDP) on port 3389. Which port category do these belong to?",
        "options": [
          "Well-known port numbers",
          "Registered port numbers",
          "Ephemeral port numbers",
          "Dynamic protocol numbers"
        ],
        "answer": 1,
        "explanation": "Ports 1024 through 49151 are Registered ports, frequently used by specific applications like databases and remote management tools."
      },
      {
        "id": "q23",
        "prompt": "When a client PC opens a web browser to access a server on port 80, it dynamically selects a local source port for the return traffic. Which port range does it typically use for this?",
        "options": [
          "0 \u2013 1023",
          "1024 \u2013 10000",
          "1024 \u2013 49151",
          "49152 \u2013 65535"
        ],
        "answer": 3,
        "explanation": "Client operating systems dynamically assign a high, temporary port from the Ephemeral range (49152 \u2013 65535) for outbound connections."
      },
      {
        "id": "q24",
        "prompt": "Which transport layer feature allows a protocol to reassemble incoming segments that arrive out of order?",
        "options": [
          "Flow control mechanism",
          "Packet reordering mechanism",
          "Three-way handshake",
          "Acknowledgement mechanism"
        ],
        "answer": 1,
        "explanation": "TCP features a packet reorder mechanism (using sequence numbers) to correctly reconstruct the data payload if packets arrive out of order. UDP lacks this."
      },
      {
        "id": "q25",
        "prompt": "Why might a device intentionally generate a TCP RST (Reset) packet instead of a FIN packet?",
        "options": [
          "To establish a secondary backup connection.",
          "To quickly clear a session experiencing too much delay or corruption.",
          "To negotiate a larger Maximum Segment Size (MSS).",
          "To pause data flow while a buffer empties."
        ],
        "answer": 1,
        "explanation": "An RST is a hard abort used when a connection becomes unreliable, corrupted, drops too many packets, or needs to be instantly killed."
      },
      {
        "id": "q26",
        "prompt": "What happens to packets handled by UDP if they are lost in transit?",
        "options": [
          "UDP automatically retransmits the lost packets using sequence numbers.",
          "The router buffers the packets and tries a different path.",
          "The application layer is entirely responsible for detecting and handling the loss.",
          "UDP converts the session to a TCP connection to ensure delivery."
        ],
        "answer": 2,
        "explanation": "Because UDP has no acknowledgement or retransmission mechanisms, any lost data must be managed entirely by the software application above it."
      },
      {
        "id": "q27",
        "prompt": "What distinguishes the FIN flag from the RST flag during connection teardown?",
        "options": [
          "FIN is sent by the server, while RST is sent by the client.",
          "FIN indicates a graceful teardown with no more data to send, while RST forcefully drops the connection immediately.",
          "FIN bypasses the connection queue, while RST waits for sequence numbers.",
          "FIN requires a 3-way handshake, while RST requires a 4-way handshake."
        ],
        "answer": 1,
        "explanation": "FIN is a polite request to close the connection after all data is sent (graceful), whereas RST is an immediate, unceremonious termination."
      },
      {
        "id": "q28",
        "prompt": "Which protocol provides only basic error checking rather than advanced error checking and recovery?",
        "options": [
          "FTP",
          "HTTPS",
          "UDP",
          "TCP"
        ],
        "answer": 2,
        "explanation": "UDP provides very basic error checking (a simple checksum) but lacks TCP's advanced mechanisms for tracking and recovering lost data."
      },
      {
        "id": "q29",
        "prompt": "A network engineer is analyzing traffic and sees a packet with both the SYN and ACK flags set simultaneously. In the context of a normal TCP session, which device sent this packet?",
        "options": [
          "The client, as the final step of the handshake.",
          "The router, to confirm routing table placement.",
          "The client, to terminate the connection.",
          "The server, as the second step of the 3-way handshake."
        ],
        "answer": 3,
        "explanation": "During the 3-way handshake, the client sends a SYN, and the server responds with a SYN-ACK packet to acknowledge the request and synchronize its own sequence numbers."
      },
      {
        "id": "q30",
        "prompt": "What is the total numeric range available for port numbers in a standard TCP/IP network?",
        "options": [
          "0 \u2013 1023",
          "0 \u2013 49151",
          "0 \u2013 65535",
          "0 \u2013 4,294,967,295"
        ],
        "answer": 2,
        "explanation": "Because a port number is a 16-bit binary value, its decimal equivalents range from 0 up to 65535."
      },
      {
        "id": "q31",
        "prompt": "If an attacker floods a target server with thousands of TCP packets that have the SYN flag set, but never completes the 3-way handshake with an ACK, what resource exhaustion attack is occurring?",
        "options": [
          "UDP Amplification Attack",
          "SYN Flood Attack",
          "Ephemeral Port Exhaustion",
          "Mac Flooding"
        ],
        "answer": 1,
        "explanation": "A SYN Flood attack exploits the 3-way handshake by leaving half-open connections on the server, eventually exhausting its memory resources to track them."
      },
      {
        "id": "q32",
        "prompt": "A firewall receives a stray TCP packet belonging to a session that does not exist in its state table. According to TCP protocol standards, what is the most appropriate flag to send back to explicitly reject this stray traffic?",
        "options": [
          "FIN",
          "PSH",
          "SYN",
          "RST"
        ],
        "answer": 3,
        "explanation": "When a device or firewall receives TCP traffic for a non-existent or blocked connection, it typically responds with a RST (Reset) packet to forcefully close it."
      },
      {
        "id": "q33",
        "prompt": "While UDP does not guarantee delivery, it does provide basic error checking to ensure the data was not corrupted in transit. Which specific field in the 8-byte UDP header handles this?",
        "options": [
          "Sequence Number",
          "Acknowledgement Number",
          "UDP Checksum",
          "Length Field"
        ],
        "answer": 2,
        "explanation": "The UDP Checksum field is used to verify that the payload and header have not been altered or corrupted as they traveled across the network."
      }
    ]
  },
  {
    "id": "router-fundamentals-cli-final",
    "topicSlug": "router-fundamentals-cli",
    "final": true,
    "title": "Router Fundamentals & CLI Quiz",
    "questions": [
      {
        "id": "q1",
        "prompt": "Which type of memory on a Cisco router stores the currently running configuration?",
        "options": [
          "ROM",
          "Flash",
          "NVRAM",
          "RAM"
        ],
        "answer": 3,
        "explanation": "RAM (Random Access Memory) holds the active Running-Config. If the router loses power, anything in RAM that hasn't been saved is lost."
      },
      {
        "id": "q2",
        "prompt": "Where is the saved configuration (Startup-Config) stored so that it survives a device reboot?",
        "options": [
          "NVRAM",
          "ROM",
          "Flash",
          "RAM"
        ],
        "answer": 0,
        "explanation": "NVRAM (Non-Volatile RAM) retains the saved startup configuration even when the device is powered off."
      },
      {
        "id": "q3",
        "prompt": "What is the primary content stored in the Flash memory of a Cisco router?",
        "options": [
          "The ROM Monitor (ROMMON) bootstrap program",
          "The currently running configuration",
          "The Cisco IOS (Internetwork Operating System)",
          "The diagnostic POST results"
        ],
        "answer": 2,
        "explanation": "Flash memory is used to store the Cisco IOS image, which is the router's operating system."
      },
      {
        "id": "q4",
        "prompt": "During the Cisco boot sequence, what is the very first software program loaded when the device is powered on?",
        "options": [
          "The Running-Config",
          "The Bootstrap program (ROMMON)",
          "The Cisco IOS",
          "The TFTP client module"
        ],
        "answer": 1,
        "explanation": "Upon power-up, the device first loads the bootstrap program from ROM, which then initiates hardware tests and looks for the IOS."
      },
      {
        "id": "q5",
        "prompt": "What happens if a Cisco router fails its Power On Self Test (POST) or cannot locate a valid IOS image in Flash?",
        "options": [
          "It boots into a default unconfigured state.",
          "It continuously restarts in an infinite boot loop.",
          "It attempts to load an IOS from NVRAM.",
          "It gets stuck in ROMmon mode."
        ],
        "answer": 3,
        "explanation": "If the POST fails or no valid IOS is found, the bootstrap process halts and drops the user into ROM Monitor (ROMmon) mode for troubleshooting."
      },
      {
        "id": "q6",
        "prompt": "If a router successfully loads the IOS but cannot find a startup configuration in NVRAM, what does it attempt to do next?",
        "options": [
          "It generates a new random configuration based on MAC addresses.",
          "It broadcasts a TFTP request to 255.255.255.255 to find a configuration server.",
          "It shuts down all physical interfaces for security.",
          "It re-runs the POST diagnostics."
        ],
        "answer": 1,
        "explanation": "Before defaulting to a completely blank configuration, the router broadcasts a request over the network to see if a TFTP server has a configuration file for it."
      },
      {
        "id": "q7",
        "prompt": "What is the primary difference between a router's 'interfaces' and its 'lines'?",
        "options": [
          "Interfaces are exclusively virtual, while lines are physical connections.",
          "Interfaces operate at Layer 3, while lines operate at Layer 2.",
          "Interfaces forward data traffic, while lines are used purely for managing the device.",
          "Interfaces use Telnet, while lines use SSH."
        ],
        "answer": 2,
        "explanation": "Interfaces connect to other networks to route data traffic, whereas line ports (like console and VTY) handle management traffic to configure the device."
      },
      {
        "id": "q8",
        "prompt": "On a modular Cisco switch, what does the interface designation `f0/1/2` signify?",
        "options": [
          "FastEthernet interface 0, switch 1, VLAN 2",
          "FastEthernet interface 0, module 1, slot 2",
          "Fiber interface 0, module 1, speed 2 Gbps",
          "FastEthernet stack 0, priority 1, port 2"
        ],
        "answer": 1,
        "explanation": "On modular devices, the naming convention extends to identify the interface type, the module, and the specific slot."
      },
      {
        "id": "q9",
        "prompt": "What is a VTY (Virtual Tele Type) line used for on a Cisco device?",
        "options": [
          "Routing traffic between virtual LANs (VLANs).",
          "Connecting directly to the device via a physical console cable.",
          "Creating a virtual private network (VPN) tunnel.",
          "Configuring and managing the device remotely using protocols like Telnet or SSH."
        ],
        "answer": 3,
        "explanation": "VTY lines are virtual ports used for remote management sessions over the network via Telnet or SSH."
      },
      {
        "id": "q10",
        "prompt": "Which TCP port number is utilized by the Telnet protocol?",
        "options": [
          "Port 21",
          "Port 22",
          "Port 23",
          "Port 80"
        ],
        "answer": 2,
        "explanation": "Telnet operates on TCP port 23."
      },
      {
        "id": "q11",
        "prompt": "Why is SSH strictly recommended over Telnet for managing network devices?",
        "options": [
          "SSH provides significantly faster remote connections.",
          "SSH traffic is encrypted using asymmetric encryption (RSA), while Telnet sends traffic in plain text.",
          "SSH does not require a password, whereas Telnet does.",
          "SSH operates at the physical layer, avoiding IP routing issues."
        ],
        "answer": 1,
        "explanation": "Telnet transmits all data, including administrative passwords, in unencrypted plain text. SSH encrypts the session, keeping credentials and configurations secure."
      },
      {
        "id": "q12",
        "prompt": "Which CLI prompt indicates that a user is currently in Privilege mode (Enable mode)?",
        "options": [
          "Router>",
          "Router#",
          "(Router-config)#",
          "Router(config-if)#"
        ],
        "answer": 1,
        "explanation": "The `#` symbol at the end of the prompt indicates Privilege EXEC mode, which allows show commands but not configuration commands."
      },
      {
        "id": "q13",
        "prompt": "If you are in User EXEC mode (`Router>`), which command transitions the session into Privilege mode?",
        "options": [
          "configure terminal",
          "enable",
          "privileged",
          "admin"
        ],
        "answer": 1,
        "explanation": "Typing `enable` moves the user from User EXEC mode (Idle mode) to Privilege mode."
      },
      {
        "id": "q14",
        "prompt": "Which of the following actions is permitted while in Privilege mode (`Router#`)?",
        "options": [
          "Changing the device hostname",
          "Assigning an IP address to an interface",
          "Executing show commands, ping, and traceroute",
          "Generating SSH RSA crypto keys"
        ],
        "answer": 2,
        "explanation": "Privilege mode allows for verification and troubleshooting commands (like show, ping, traceroute) but does not allow structural configuration changes."
      },
      {
        "id": "q15",
        "prompt": "You are currently configuring an interface at the `(Router-config-if)#` prompt. Which command will instantly drop you all the way back to Privilege mode (`Router#`)?",
        "options": [
          "exit",
          "disable",
          "end",
          "logout"
        ],
        "answer": 2,
        "explanation": "The `end` command (or pressing Ctrl+Z) exits out of all configuration sub-modes directly back to Privilege mode. `exit` only moves you back one level."
      },
      {
        "id": "q16",
        "prompt": "Why is it important to assign a unique hostname to a router using the `hostname` command?",
        "options": [
          "It dictates the DNS suffix for the router's interfaces.",
          "It is required before the router can route packets to the internet.",
          "It prevents IP address conflicts on the management VLAN.",
          "It prevents multiple devices from sharing the default name, making them easier to identify remotely."
        ],
        "answer": 3,
        "explanation": "If all devices are left as 'Router', administrators cannot easily identify which device they are remotely connected to during troubleshooting."
      },
      {
        "id": "q17",
        "prompt": "Which sequence of commands correctly configures an IP address on an interface?",
        "options": [
          "interface f0/0 -> ip address 192.168.1.1 255.255.255.0 -> no shutdown",
          "interface f0/0 -> assign ip 192.168.1.1/24 -> up",
          "ip address 192.168.1.1 255.255.255.0 -> interface f0/0 -> enable",
          "interface f0/0 -> ip 192.168.1.1 mask 255.255.255.0 -> no shut"
        ],
        "answer": 0,
        "explanation": "You must first enter the interface configuration mode, type `ip address <ip> <mask>`, and then bring the interface up with `no shutdown`."
      },
      {
        "id": "q18",
        "prompt": "What does the `no shutdown` command do when applied to a router interface?",
        "options": [
          "It prevents the router from rebooting accidentally.",
          "It disables the interface administratively.",
          "It brings the interface up from a disabled state to an active state.",
          "It disables the automatic shutdown timer on the VTY lines."
        ],
        "answer": 2,
        "explanation": "Cisco router interfaces are administratively disabled (shutdown) by default. The `no shutdown` command enables them to forward traffic."
      },
      {
        "id": "q19",
        "prompt": "Which command is a valid way to save the active running configuration to NVRAM?",
        "options": [
          "save running-config",
          "copy start run",
          "copy running-config startup-config",
          "commit configuration"
        ],
        "answer": 2,
        "explanation": "`copy running-config startup-config` (often shortened to `copy run start`) saves the active RAM config into NVRAM. `write` is also an accepted alternative."
      },
      {
        "id": "q20",
        "prompt": "If you make a mistake in configuration and want to revert to the saved NVRAM configuration without rebooting, which command retrieves it?",
        "options": [
          "copy startup-config running-config",
          "restore nvram",
          "copy running-config startup-config",
          "reload saved-config"
        ],
        "answer": 0,
        "explanation": "`copy startup-config running-config` pulls the saved NVRAM configuration and merges it into the active RAM."
      },
      {
        "id": "q21",
        "prompt": "While typing a long command in the Cisco CLI, which keyboard shortcut allows you to instantly autocomplete a partially typed keyword?",
        "options": [
          "Ctrl + A",
          "Enter",
          "Tab",
          "Spacebar"
        ],
        "answer": 2,
        "explanation": "Pressing the Tab key auto-completes unique keywords, saving time and preventing spelling errors."
      },
      {
        "id": "q22",
        "prompt": "You are trying to configure an interface but forgot the exact syntax for the IP address command. What should you type to browse the available keywords?",
        "options": [
          "help",
          "?",
          "man ip",
          "show commands"
        ],
        "answer": 1,
        "explanation": "Typing `?` at any point in the CLI lists all available commands or keywords for the current mode or command sequence."
      },
      {
        "id": "q23",
        "prompt": "How do you completely remove a previously configured IP address from a router interface?",
        "options": [
          "delete ip address",
          "remove ip address 192.168.1.1",
          "no ip address",
          "clear interface f0/0"
        ],
        "answer": 2,
        "explanation": "Preceding almost any configuration command with the `no` keyword deletes or disables that specific setting."
      },
      {
        "id": "q24",
        "prompt": "Which keyboard shortcut allows you to quickly move your cursor to the very front of the command line?",
        "options": [
          "Ctrl + E",
          "Ctrl + U",
          "Ctrl + A",
          "Ctrl + W"
        ],
        "answer": 2,
        "explanation": "Ctrl + A jumps the cursor to the beginning of the line, while Ctrl + E jumps it to the end."
      },
      {
        "id": "q25",
        "prompt": "You type a long string of configuration but realize you are in the wrong interface. Which keyboard shortcut immediately deletes the entire current command line?",
        "options": [
          "Ctrl + Z",
          "Ctrl + C",
          "Ctrl + U",
          "Ctrl + W"
        ],
        "answer": 2,
        "explanation": "Ctrl + U deletes the entire line of text you are currently typing."
      },
      {
        "id": "q26",
        "prompt": "In the 4-router diamond lab topology, the point-to-point links between routers use `/30` subnets from the `10.10.10.0/24` network. How many total `/30` subnets can be created from a `/24` block?",
        "options": [
          "16",
          "32",
          "64",
          "128"
        ],
        "answer": 2,
        "explanation": "A `/30` has a block size of 4 addresses. Dividing a `/24` block (256 addresses) by 4 yields exactly 64 subnets."
      },
      {
        "id": "q27",
        "prompt": "A router-to-router link is configured with the subnet `10.10.10.4/30`. What are the two usable IP addresses available for the router interfaces on this link?",
        "options": [
          ".4 and .5",
          ".5 and .6",
          ".6 and .7",
          ".4 and .7"
        ],
        "answer": 1,
        "explanation": "The network address is .4. The usable host addresses are .5 and .6. The broadcast address is .7."
      },
      {
        "id": "q28",
        "prompt": "In the diamond lab, the local LANs are assigned `/26` subnets from `192.168.10.0/24`. What is the block size (total addresses) for each `/26` LAN?",
        "options": [
          "16",
          "32",
          "64",
          "128"
        ],
        "answer": 2,
        "explanation": "A `/26` subnet borrows 2 bits for the network, leaving 6 bits for the host. 2 to the power of 6 equals a block size of 64."
      },
      {
        "id": "q29",
        "prompt": "According to the notes, the gateway IP for each LAN is always configured as the first usable IP of its block. If LAN3 uses the third `/26` subnet block of `192.168.10.0/24`, what IP address is assigned to LAN3's gateway?",
        "options": [
          "192.168.10.128",
          "192.168.10.129",
          "192.168.10.130",
          "192.168.10.191"
        ],
        "answer": 1,
        "explanation": "The third block ranges from 128 to 191. The network ID is .128, so the first usable IP (the gateway) is .129."
      },
      {
        "id": "q30",
        "prompt": "What happens if an administrator mistakenly types `copy startup-config running-config` on a router that is already actively running and configured?",
        "options": [
          "It permanently deletes the active RAM configuration.",
          "The router reboots immediately to apply the startup config.",
          "It overwrites the NVRAM with the active RAM configuration.",
          "It merges the saved configuration from NVRAM with the active configuration in RAM."
        ],
        "answer": 3,
        "explanation": "Copying into the running-config does not strictly overwrite it; Cisco IOS dynamically merges the loaded commands into the active configuration, which can sometimes cause conflicting overlapping settings."
      },
      {
        "id": "q31",
        "prompt": "During a password recovery procedure, an administrator interrupts the boot sequence to enter ROMMON mode. What must they modify to force the router to bypass the startup-config in NVRAM on its next boot?",
        "options": [
          "The Configuration Register (e.g., to 0x2142)",
          "The POST diagnostic threshold",
          "The Flash memory file system format",
          "The active TCP port for Telnet"
        ],
        "answer": 0,
        "explanation": "Changing the configuration register to `0x2142` tells the bootstrap program to ignore the NVRAM contents and boot into an empty running-config, allowing the administrator to bypass lost passwords."
      },
      {
        "id": "q32",
        "prompt": "In the diamond topology lab, asymmetric routing occurs when traffic from LAN1 to LAN3 goes via R2, but return traffic from LAN3 to LAN1 comes back via R4. While routers handle this natively, what common network security device will actively drop this traffic if placed in the middle?",
        "options": [
          "A Layer 2 unmanaged switch",
          "A Stateful Firewall",
          "A Wireless LAN Controller",
          "An Ethernet Hub"
        ],
        "answer": 1,
        "explanation": "A stateful firewall monitors the full state of connections (like the TCP 3-way handshake). If it only sees the return half of the traffic (asymmetric routing), it will drop it as an invalid or malicious session."
      },
      {
        "id": "q33",
        "prompt": "When you execute a command in Global Configuration mode (e.g., changing a hostname or setting an IP address), when does the change actually take effect on the router?",
        "options": [
          "Immediately, modifying the running-config in RAM.",
          "After the user types the `commit` command.",
          "After the `write` command saves it to NVRAM.",
          "After the next device reboot."
        ],
        "answer": 0,
        "explanation": "Unlike some other vendor platforms, standard Cisco IOS applies configuration commands immediately to the active running-config in RAM."
      }
    ]
  },
  {
    "id": "routing-basics",
    "topicSlug": "routing",
    "group": "Routing Basics",
    "title": "Routing Basics Quiz",
    "questions": [
      {
        "id": "q1",
        "prompt": "What is the primary function of routing in a network?",
        "options": [
          "To encrypt data payloads for secure transmission over the internet.",
          "To forward traffic from one network to another network.",
          "To translate private IP addresses into public IP addresses.",
          "To assign IP addresses dynamically to client machines."
        ],
        "answer": 1,
        "explanation": "Routing is the foundational process of determining the best path and forwarding traffic between different networks."
      },
      {
        "id": "q2",
        "prompt": "At which OSI layer does a router operate to perform its routing functions?",
        "options": [
          "Data-Link layer",
          "Transport layer",
          "Application layer",
          "Network layer"
        ],
        "answer": 3,
        "explanation": "A router is a Layer 3 device that operates at the Network layer, using logical IP addressing to make forwarding decisions."
      },
      {
        "id": "q3",
        "prompt": "When a router has an interface configured with an IP address and connected to a live switch, how does that network appear in its routing table?",
        "options": [
          "As a Static (S) route",
          "As an Unknown (U) route",
          "As a Connected (C) route",
          "As a Default (D) route"
        ],
        "answer": 2,
        "explanation": "Networks that are directly attached to the router are automatically known and appear in the routing table as Connected (C)."
      },
      {
        "id": "q4",
        "prompt": "In a routing table, what does the letter 'S' next to a route entry denote?",
        "options": [
          "A route learned via Spanning Tree Protocol",
          "A statically configured route",
          "A dynamically learned summary route",
          "A securely encrypted path"
        ],
        "answer": 1,
        "explanation": "The 'S' stands for Static, indicating that a network engineer manually configured this path to an unknown network."
      },
      {
        "id": "q5",
        "prompt": "Which of the following is the correct configuration syntax for creating a standard IPv4 static route?",
        "options": [
          "ip route <next-hop IP> <subnet mask> <destination network>",
          "ip route <destination network> <next-hop IP> <subnet mask>",
          "ip static <destination network> <subnet mask> <next-hop IP>",
          "ip route <destination network> <subnet mask> <next-hop IP>"
        ],
        "answer": 3,
        "explanation": "The correct command order is `ip route` followed by the destination network, the destination subnet mask, and finally the next-hop IP."
      },
      {
        "id": "q6",
        "prompt": "You need to manually route traffic to the `10.5.0.0/24` network via a neighboring router at `192.168.1.5`. Which command correctly achieves this?",
        "options": [
          "ip route 10.5.0.0 255.255.0.0 192.168.1.5",
          "ip route 10.5.0.0 255.255.255.0 192.168.1.5",
          "ip route 192.168.1.5 255.255.255.0 10.5.0.0",
          "route add 10.5.0.0 255.255.255.0 via 192.168.1.5"
        ],
        "answer": 1,
        "explanation": "The destination is `10.5.0.0`, the `/24` mask is `255.255.255.0`, and the next-hop is `192.168.1.5`."
      },
      {
        "id": "q7",
        "prompt": "Which of the following is considered a primary advantage of static routing?",
        "options": [
          "It automatically reroutes traffic if a network link goes down.",
          "It generates minimal CPU and processor overhead.",
          "It scales easily in very large enterprise environments.",
          "It dynamically detects changes in the network topology."
        ],
        "answer": 1,
        "explanation": "Static routing does not require the router to run complex algorithms or exchange updates, so it generates minimal CPU overhead."
      },
      {
        "id": "q8",
        "prompt": "What is a major disadvantage of using static routing in a growing network?",
        "options": [
          "It consumes excessive bandwidth to share routing updates.",
          "It places a heavy processing load on the router's ASIC.",
          "It provides no fault tolerance if a configured link goes down.",
          "It allows routing protocols to override administrative control."
        ],
        "answer": 2,
        "explanation": "If a link goes down, a static route does not dynamically find an alternate path. The traffic will fail until an administrator manually changes the route."
      },
      {
        "id": "q9",
        "prompt": "Why might a network administrator choose dynamic routing over static routing?",
        "options": [
          "Dynamic routing automatically finds an alternate path if the best path fails.",
          "Dynamic routing requires less RAM and CPU power than static routing.",
          "Dynamic routing prevents asymmetric routing from occurring.",
          "Dynamic routing gives the engineer total manual control over every path."
        ],
        "answer": 0,
        "explanation": "Dynamic routing protocols offer fault tolerance by automatically calculating and switching to an alternate path if the primary link goes down."
      },
      {
        "id": "q10",
        "prompt": "Which of the following describes a known disadvantage of dynamic routing protocols?",
        "options": [
          "They are extremely difficult to configure in large environments.",
          "They consume network bandwidth to share updates and network information.",
          "They require manual reconfiguration every time a new subnet is added.",
          "They limit the network size to a maximum of 15 routers."
        ],
        "answer": 1,
        "explanation": "Dynamic routing protocols must send periodic or triggered updates across the network, which consumes available bandwidth."
      },
      {
        "id": "q11",
        "prompt": "If multiple potential routes exist to a destination network, what rule does the routing table use to define the 'best' path?",
        "options": [
          "The path with the highest bandwidth is always selected.",
          "The path with the lowest metric value is selected.",
          "The path with the highest metric value is selected.",
          "The path with the most hop counts is selected."
        ],
        "answer": 1,
        "explanation": "In a routing table, the route with the lowest metric value is considered the best path to a destination."
      },
      {
        "id": "q12",
        "prompt": "You are examining R2's routing table and see the entry: `S - 192.168.6.0/24 -> 192.168.4.1`. What does `192.168.4.1` represent?",
        "options": [
          "The subnet mask of the destination network.",
          "The IP address of the source machine sending the traffic.",
          "The loopback address of R2.",
          "The IP address of the next-hop router."
        ],
        "answer": 3,
        "explanation": "In the static route output, the IP address following the arrow (`->`) indicates the next-hop router that R2 will forward the traffic to."
      },
      {
        "id": "q13",
        "prompt": "What does the term 'asymmetric routing' refer to in a network topology?",
        "options": [
          "When a router uses different subnet masks for different interfaces.",
          "When traffic from A to B takes one path, but the return traffic from B to A takes a completely different path.",
          "When a dynamic protocol load-balances across paths of unequal cost.",
          "When static routes are used on one router and dynamic routes on another."
        ],
        "answer": 1,
        "explanation": "Asymmetric routing occurs when traffic leaves via one path (e.g., through R2) but returns via another (e.g., through R4), often configured deliberately or resulting from differing routing decisions."
      },
      {
        "id": "q14",
        "prompt": "If a router receives a packet destined for a network that is completely 'unknown' to it, what must happen for the packet to be delivered?",
        "options": [
          "The router will automatically flood it out of all interfaces.",
          "The router will send an ARP request to the destination IP.",
          "A route must be configured (statically or dynamically) in the routing table, otherwise the packet is dropped.",
          "The router will temporarily store the packet in NVRAM."
        ],
        "answer": 2,
        "explanation": "Routers only forward traffic to known networks listed in their routing table. If no specific or default route exists for an unknown network, the router drops the packet."
      },
      {
        "id": "q15",
        "prompt": "An administrator wants to route traffic across the internet but doesn't want the network to calculate best paths automatically. What routing approach provides total manual control with zero bandwidth overhead?",
        "options": [
          "Distance-Vector Routing",
          "Link-State Routing",
          "Static Routing",
          "Hybrid Routing"
        ],
        "answer": 2,
        "explanation": "Static routing uses no bandwidth for updates and gives the administrator 100% control over exactly where traffic goes."
      },
      {
        "id": "q16",
        "prompt": "You execute `ip route 172.16.20.0 255.255.255.128 10.1.1.2`. What does `255.255.255.128` define in this command?",
        "options": [
          "The administrative distance of the route.",
          "The subnet mask of the target destination network.",
          "The wildcard mask of the local router's exit interface.",
          "The subnet mask of the next-hop router's interface."
        ],
        "answer": 1,
        "explanation": "The second argument in the `ip route` command dictates the subnet mask of the remote destination network you are trying to reach."
      },
      {
        "id": "q17",
        "prompt": "Which of the following statements accurately contrasts static and dynamic routing?",
        "options": [
          "Static routing adapts to topology changes, while dynamic routing relies on manual intervention.",
          "Static routing consumes heavy CPU cycles, while dynamic routing has zero CPU overhead.",
          "Dynamic routing requires manual path updates, while static routing is plug-and-play.",
          "Dynamic routing handles fault tolerance automatically, while static routing fails if the specific link breaks."
        ],
        "answer": 3,
        "explanation": "Dynamic routing protocols dynamically adapt to link failures to maintain connectivity, whereas a static route is a hardcoded path that cannot adapt on its own."
      },
      {
        "id": "q18",
        "prompt": "When configuring a static route, what happens if the next-hop IP address belongs to a network that the router is not directly connected to and cannot reach?",
        "options": [
          "The router automatically changes the next-hop to its default gateway.",
          "The router installs the route but marks it with an 'X'.",
          "The route is not installed in the active routing table because the next-hop is unresolved.",
          "The router uses an ARP broadcast to find the unreachable IP."
        ],
        "answer": 2,
        "explanation": "For a static route to be active and placed in the routing table, the router must be able to recursively resolve the next-hop IP address to a valid exit interface."
      },
      {
        "id": "q19",
        "prompt": "What happens to a static route in the routing table if the physical interface leading to its next-hop goes down?",
        "options": [
          "The static route remains in the table but traffic is dropped.",
          "The static route is automatically removed from the routing table.",
          "The router converts the static route into an active dynamic route.",
          "The router freezes the routing table to prevent loops."
        ],
        "answer": 1,
        "explanation": "If the exit interface goes down, the router can no longer reach the next-hop IP. Consequently, the static route is immediately removed from the routing table to prevent black-holing traffic."
      },
      {
        "id": "q20",
        "prompt": "Instead of specifying a next-hop IP address, which of the following is a valid, widely-used alternative when configuring a static route?",
        "options": [
          "The local exit interface (e.g., `GigabitEthernet0/1`)",
          "The MAC address of the destination PC",
          "The loopback address of the target machine",
          "The AS number of the destination network"
        ],
        "answer": 0,
        "explanation": "A static route can be configured to point to a local exit interface (e.g., `ip route 192.168.2.0 255.255.255.0 GigabitEthernet0/1`), which is especially useful on point-to-point links."
      },
      {
        "id": "q21",
        "prompt": "Why is static routing generally considered impractical for large enterprise environments?",
        "options": [
          "It cannot route IPv4 packets.",
          "It limits the network speed to 100 Mbps.",
          "It requires manually updating the routing table on every router whenever the topology changes.",
          "It creates massive broadcast storms across the core network."
        ],
        "answer": 2,
        "explanation": "In large environments, networks are frequently added, removed, or changed. Manually updating static routes on dozens or hundreds of routers creates an unsustainable administrative burden."
      },
      {
        "id": "q22",
        "prompt": "In a scenario where a router learns about the exact same destination network from a static route and a dynamic routing protocol, which factor ultimately decides which path is trusted?",
        "options": [
          "The interface bandwidth",
          "The routing protocol's metric",
          "The Administrative Distance (AD)",
          "The subnet mask length"
        ],
        "answer": 2,
        "explanation": "When the prefix length is identical, the router uses Administrative Distance (AD) to decide which route source is more trustworthy. (Static routes have an AD of 1, which beats dynamic protocols)."
      }
    ]
  },
  {
    "id": "static-default-routing",
    "topicSlug": "routing",
    "group": "Static & Default Routing",
    "title": "Static & Default Routing Quiz",
    "questions": [
      {
        "id": "q1",
        "prompt": "According to standard route decision criteria, what is the very first attribute a router checks when selecting a path from the routing table?",
        "options": [
          "The lowest Administrative Distance (AD)",
          "The highest bandwidth metric",
          "The longest subnet prefix match",
          "The lowest metric value"
        ],
        "answer": 2,
        "explanation": "The highest prefix (longest subnet match) always wins first. A router will always choose a /25 route over a /24 route for a destination, regardless of AD or metric."
      },
      {
        "id": "q2",
        "prompt": "A router has a static route to 192.168.30.0/24 (AD 1) and an OSPF route to 192.168.30.0/25 (AD 110). If a packet is destined for 192.168.30.1, which route will the router use?",
        "options": [
          "The static route, because AD 1 is lower than AD 110.",
          "The OSPF route, because it has a longer prefix match (/25).",
          "It will load-balance across both routes.",
          "It will drop the packet due to a routing conflict."
        ],
        "answer": 1,
        "explanation": "The longest prefix match rule is evaluated before Administrative Distance. Since /25 is a longer match than /24, the OSPF route wins despite having a higher AD."
      },
      {
        "id": "q3",
        "prompt": "A router needs to send a packet to 192.168.30.254. The routing table contains a route for 192.168.30.0/25 via R1 and a route for 192.168.30.0/24 via R2. Where does the router send the packet?",
        "options": [
          "To R1, because /25 is the longest prefix match.",
          "To R2, because the IP .254 does not fall inside the /25 range.",
          "It broadcasts the packet to both R1 and R2.",
          "It drops the packet because .254 is a broadcast address."
        ],
        "answer": 1,
        "explanation": "While /25 is a longer prefix, the address 192.168.30.254 falls outside the 192.168.30.0/25 block (which ends at .127). Therefore, the /24 route is the only valid match."
      },
      {
        "id": "q4",
        "prompt": "What is the primary purpose of Administrative Distance (AD) in a Cisco router?",
        "options": [
          "To determine the physical distance to the destination network.",
          "To break ties between routes learned from the exact same routing protocol.",
          "To decide which route source is more trustworthy when prefixes tie.",
          "To calculate the total bandwidth cost of a path."
        ],
        "answer": 2,
        "explanation": "AD determines the trustworthiness of the source. If a router learns about the exact same network from OSPF and EIGRP, it uses AD to decide which protocol to trust."
      },
      {
        "id": "q5",
        "prompt": "Which of the following routing sources has the lowest (most trusted) default Administrative Distance?",
        "options": [
          "Static Route",
          "Connected Route",
          "EIGRP Internal",
          "OSPF"
        ],
        "answer": 1,
        "explanation": "A Directly Connected route has an AD of 0, which is the most trusted source possible, beating a Static route's AD of 1."
      },
      {
        "id": "q6",
        "prompt": "What is the default Administrative Distance for a standard EIGRP Internal route?",
        "options": [
          "90",
          "110",
          "120",
          "170"
        ],
        "answer": 0,
        "explanation": "EIGRP Internal routes have a default AD of 90, making them preferred over OSPF (110) and RIP (120)."
      },
      {
        "id": "q7",
        "prompt": "If an autonomous system is running both OSPF and RIP, and both protocols learn a route to the exact same /24 network, which route will be placed in the routing table?",
        "options": [
          "The RIP route, because its metric is lower.",
          "The OSPF route, because its AD (110) is lower than RIP (120).",
          "The RIP route, because its AD (120) is higher than OSPF.",
          "Both routes will be installed for load balancing."
        ],
        "answer": 1,
        "explanation": "OSPF has a default AD of 110, while RIP is 120. The router trusts OSPF more, so the OSPF route is installed."
      },
      {
        "id": "q8",
        "prompt": "A router has two static routes to the same /24 network pointing to two different next-hop IPs. Both routes have the default AD of 1. How does the router handle traffic to this destination?",
        "options": [
          "It treats one as primary and the other as a floating backup.",
          "It load-balances traffic across both routes as primary paths.",
          "It disables both routes to prevent a network loop.",
          "It uses the route with the highest next-hop IP address."
        ],
        "answer": 1,
        "explanation": "If two static routes have the exact same prefix and the exact same AD, the router treats them both as equal-cost primary paths and load-balances traffic across them."
      },
      {
        "id": "q9",
        "prompt": "Which AD values correctly represent EBGP and IBGP, respectively?",
        "options": [
          "90 and 170",
          "110 and 120",
          "20 and 200",
          "1 and 5"
        ],
        "answer": 2,
        "explanation": "EBGP (External BGP) has an AD of 20, making it highly trusted, while IBGP (Internal BGP) has a very high AD of 200."
      },
      {
        "id": "q10",
        "prompt": "What is the primary function of a 'floating' static route?",
        "options": [
          "To load-balance traffic across multiple equal-cost links.",
          "To discard unwanted traffic directed to a specific network.",
          "To create a backup path that only activates when the primary path fails.",
          "To automatically summarize routing tables between ABRs."
        ],
        "answer": 2,
        "explanation": "A floating static route is configured with a higher-than-default AD so it remains hidden in the background, only floating into the routing table if the primary route goes down."
      },
      {
        "id": "q11",
        "prompt": "You want to configure a floating static route to 192.168.30.0/24 via 192.168.3.4 that will serve as a backup to an OSPF route. Which command achieves this?",
        "options": [
          "ip route 192.168.30.0 255.255.255.0 192.168.3.4",
          "ip route 192.168.30.0 255.255.255.0 192.168.3.4 90",
          "ip route 192.168.30.0 255.255.255.0 192.168.3.4 120",
          "ip route 192.168.30.0 255.255.255.0 192.168.3.4 backup"
        ],
        "answer": 2,
        "explanation": "OSPF has an AD of 110. To make the static route act as a backup to OSPF, it must have an AD higher than 110 (such as 120)."
      },
      {
        "id": "q12",
        "prompt": "What is the purpose of a Null0 static route?",
        "options": [
          "To dynamically learn unknown networks without a routing protocol.",
          "To deliberately discard or 'black-hole' traffic destined for a specific network.",
          "To reset the router's active configuration to default.",
          "To act as a gateway of last resort for the internet."
        ],
        "answer": 1,
        "explanation": "A Null0 route directs traffic to a virtual 'trash can' interface. Any traffic matching a Null0 route is silently discarded."
      },
      {
        "id": "q13",
        "prompt": "Which configuration command successfully drops all traffic headed to the `10.0.0.0/8` network?",
        "options": [
          "ip route 10.0.0.0 255.0.0.0 drop",
          "ip route 10.0.0.0 255.0.0.0 0.0.0.0",
          "ip route 10.0.0.0 255.0.0.0 null0",
          "ip route 10.0.0.0 255.0.0.0 discard"
        ],
        "answer": 2,
        "explanation": "The correct syntax to discard traffic using static routing is to point the next-hop to the virtual `null0` interface."
      },
      {
        "id": "q14",
        "prompt": "What terminology does Cisco use to describe the default route of a device?",
        "options": [
          "The Primary Floating Route",
          "The Gateway of Last Resort",
          "The Null0 Boundary",
          "The Exterior Gateway Route"
        ],
        "answer": 1,
        "explanation": "In Cisco IOS, the default route (0.0.0.0/0) is commonly referred to as the 'gateway of last resort' because it is used only when no other specific routes match."
      },
      {
        "id": "q15",
        "prompt": "What is the Administrative Distance (AD) of a standard default route?",
        "options": [
          "0",
          "1",
          "5",
          "255"
        ],
        "answer": 1,
        "explanation": "A manually configured default route acts as a static route, meaning it carries the standard static AD of 1."
      },
      {
        "id": "q16",
        "prompt": "A router receives a packet for 192.168.1.50. The routing table has a static route for 192.168.1.0/24 (AD 1) and a default route 0.0.0.0/0 (AD 1). How does the router forward the packet?",
        "options": [
          "It uses the default route because 0.0.0.0 encompasses all traffic.",
          "It uses the static route because /24 is a longer prefix match than /0.",
          "It load-balances between the two routes since both have an AD of 1.",
          "It drops the packet due to a prefix conflict."
        ],
        "answer": 1,
        "explanation": "A default route (0.0.0.0/0) has a prefix length of 0. The router will always prefer the more specific /24 match over the default route."
      },
      {
        "id": "q17",
        "prompt": "In enterprise ISP deployments, why is a default route typically used between a CE (Customer Edge) and a PE (Provider Edge) router?",
        "options": [
          "To force the PE router to use OSPF instead of BGP.",
          "To establish a secure, encrypted tunnel to the provider.",
          "So the customer device doesn't need to process and store the massive full BGP internet routing table.",
          "To assign dynamic IP addresses to the customer's internal endpoints."
        ],
        "answer": 2,
        "explanation": "Instead of overwhelming the CE router's memory with millions of internet routes, a single default route is used to point all unknown traffic to the ISP's PE router."
      },
      {
        "id": "q18",
        "prompt": "What is the correct configuration command to establish a default route pointing toward the next-hop IP 203.0.113.1?",
        "options": [
          "ip route default 203.0.113.1",
          "ip route 0.0.0.0 255.255.255.255 203.0.113.1",
          "ip route 0.0.0.0 0.0.0.0 203.0.113.1",
          "ip route any any 203.0.113.1"
        ],
        "answer": 2,
        "explanation": "A default route is configured using the network address `0.0.0.0` and the subnet mask `0.0.0.0`, followed by the next-hop IP."
      },
      {
        "id": "q19",
        "prompt": "Which Administrative Distance represents an EIGRP Summary route?",
        "options": [
          "1",
          "5",
          "90",
          "170"
        ],
        "answer": 1,
        "explanation": "An EIGRP Summary route has an AD of 5, which is highly preferred to prevent routing loops during summarization."
      },
      {
        "id": "q20",
        "prompt": "When discussing EIGRP, what is the difference in Administrative Distance between Internal and External routes?",
        "options": [
          "Internal is 90, External is 170.",
          "Internal is 100, External is 200.",
          "Internal is 110, External is 120.",
          "Internal is 5, External is 90."
        ],
        "answer": 0,
        "explanation": "EIGRP assigns an AD of 90 to internal routes (learned within the AS) and an AD of 170 to external routes (redistributed from other protocols)."
      },
      {
        "id": "q21",
        "prompt": "If a static route is configured with a next-hop IP address (e.g., `ip route 10.1.1.0 255.255.255.0 192.168.2.2`), what hidden step must the router perform before it can actually forward the frame out of an interface?",
        "options": [
          "It must ping the next-hop to ensure it is alive.",
          "It must perform a recursive route lookup to find the physical exit interface for the next-hop IP.",
          "It must convert the static route into an active OSPF LSA.",
          "It must check the Null0 interface for matching prefix lists."
        ],
        "answer": 1,
        "explanation": "The router must perform a recursive lookup. It checks the routing table a second time to find out which physical exit interface is connected to the network of the next-hop IP."
      },
      {
        "id": "q22",
        "prompt": "When you configure a static route using a multi-access exit interface instead of a next-hop IP (e.g., `ip route 10.1.1.0 255.255.255.0 GigabitEthernet0/0`), what Layer 2 mechanism must the downstream router support for communication to work smoothly?",
        "options": [
          "VLAN Tagging (802.1Q)",
          "Spanning Tree Protocol (STP)",
          "Proxy ARP",
          "MACsec Encryption"
        ],
        "answer": 2,
        "explanation": "If pointed directly to an Ethernet interface, the router assumes the destination is directly connected and sends an ARP request for the final destination IP. The downstream router must use Proxy ARP to reply on behalf of that remote network."
      },
      {
        "id": "q23",
        "prompt": "Can a network engineer configure a 'floating' default route to provide redundant internet access?",
        "options": [
          "No, default routes are permanently locked to an AD of 1.",
          "No, floating routes can only be applied to specific /24 or smaller prefixes.",
          "Yes, by configuring a secondary `0.0.0.0 0.0.0.0` route with a higher AD than the primary internet route.",
          "Yes, but it requires enabling BGP on the Customer Edge router."
        ],
        "answer": 2,
        "explanation": "Yes. A floating default route (e.g., `ip route 0.0.0.0 0.0.0.0 10.2.2.2 200`) acts as a backup internet gateway, activating only if the primary default route goes down."
      }
    ]
  },
  {
    "id": "dynamic-rip",
    "topicSlug": "routing",
    "group": "Dynamic & RIP",
    "title": "Dynamic & RIP Quiz",
    "questions": [
      {
        "id": "q1",
        "prompt": "In the context of dynamic routing, what defines an Autonomous System (AS)?",
        "options": [
          "A single router that dynamically load-balances across the internet.",
          "A collection of devices, routers, and networks managed under a single organization.",
          "A group of network protocols that share the same Administrative Distance.",
          "A proprietary Cisco algorithm used to calculate link-state updates."
        ],
        "answer": 1,
        "explanation": "An Autonomous System (AS) is a network or collection of networks operating under a single administrative domain or organization, such as an ISP or a corporate environment."
      },
      {
        "id": "q2",
        "prompt": "Which of the following routing protocols is classified as an Exterior Gateway Protocol (EGP)?",
        "options": [
          "EIGRP",
          "OSPF",
          "BGP",
          "RIP"
        ],
        "answer": 2,
        "explanation": "BGP (Border Gateway Protocol) is an EGP designed to route traffic between different organizations across the internet, unlike IGPs which route inside a single organization."
      },
      {
        "id": "q3",
        "prompt": "Which specific algorithm does the RIP routing protocol use to calculate its best path?",
        "options": [
          "Dijkstra's Shortest Path First",
          "Diffusing Update Algorithm (DUAL)",
          "Spanning Tree Algorithm",
          "Bellman-Ford Algorithm"
        ],
        "answer": 3,
        "explanation": "RIP uses the Bellman-Ford algorithm to evaluate update packets and select the path with the lowest hop count."
      },
      {
        "id": "q4",
        "prompt": "What is the maximum number of hops allowed for a valid route inside a RIP autonomous system?",
        "options": [
          "15 hops",
          "16 hops",
          "100 hops",
          "255 hops"
        ],
        "answer": 0,
        "explanation": "RIP has a strict hop count limitation. It supports a maximum of 15 routers; a metric of 16 is considered infinite and unreachable."
      },
      {
        "id": "q5",
        "prompt": "How does RIP transport its routing updates across the network?",
        "options": [
          "Using TCP port 179",
          "Using its own proprietary Protocol 88",
          "Using UDP port 520",
          "Using ICMP broadcast messages"
        ],
        "answer": 2,
        "explanation": "RIP is a distance-vector protocol that shares its periodic updates over the network using UDP port 520."
      },
      {
        "id": "q6",
        "prompt": "What is the default Administrative Distance (AD) of a route learned via RIP?",
        "options": [
          "90",
          "110",
          "120",
          "170"
        ],
        "answer": 2,
        "explanation": "The AD for RIP is 120, making it less preferred than OSPF (110) or EIGRP Internal (90) if they advertise the same network."
      },
      {
        "id": "q7",
        "prompt": "A router running RIP learns two separate paths to the 192.168.4.0/24 network, both exactly 3 hops away. What is RIP's default behavior in this scenario?",
        "options": [
          "It disables the slower physical interface to prevent loops.",
          "It load-balances the traffic across both paths.",
          "It uses the path with the highest next-hop IP address and places the other in hold-down.",
          "It sends a Query packet to neighbor routers to break the tie."
        ],
        "answer": 1,
        "explanation": "When two or more paths have the exact same hop count, RIP performs equal-cost load balancing by default."
      },
      {
        "id": "q8",
        "prompt": "Which of the following is a key difference between RIPv1 and RIPv2?",
        "options": [
          "RIPv1 supports VLSM, while RIPv2 is strictly classful.",
          "RIPv1 uses multicast updates, while RIPv2 uses unicast updates.",
          "RIPv1 is classful and uses broadcast, while RIPv2 is classless and uses multicast.",
          "RIPv1 supports IPv6, while RIPv2 only supports IPv4."
        ],
        "answer": 2,
        "explanation": "RIPv2 improved upon RIPv1 by adding support for classless addressing (VLSM) and changing the update method from broadcast (255.255.255.255) to multicast (224.0.0.9)."
      },
      {
        "id": "q9",
        "prompt": "What is the default Update Timer for the RIP routing protocol?",
        "options": [
          "10 seconds",
          "30 seconds",
          "60 seconds",
          "180 seconds"
        ],
        "answer": 1,
        "explanation": "RIP is a periodic-updating protocol that broadcasts or multicasts its entire routing table every 30 seconds."
      },
      {
        "id": "q10",
        "prompt": "In RIP, what happens to a route immediately after the Invalid Timer (180 seconds) expires?",
        "options": [
          "The route is permanently deleted from the router's memory.",
          "The route's metric is changed to 16 (unreachable) and it enters the hold-down state.",
          "The router sends a targeted unicast request to the neighbor to refresh the route.",
          "The route is promoted to an Administrative Distance of 1."
        ],
        "answer": 1,
        "explanation": "If no update is received for 180 seconds, the route is marked invalid, its hop count is forced to 16, and it enters the hold-down period where new updates are suppressed."
      },
      {
        "id": "q11",
        "prompt": "How long is the default Flush Timer in RIP?",
        "options": [
          "180 seconds",
          "200 seconds",
          "240 seconds",
          "300 seconds"
        ],
        "answer": 2,
        "explanation": "The Flush Timer is 240 seconds. Once a route leaves the hold-down state, it is completely flushed from the routing table 60 seconds later (180 + 60 = 240)."
      },
      {
        "id": "q12",
        "prompt": "An administrator configures `passive-interface default` under the `router rip` configuration mode. What is the result?",
        "options": [
          "The router stops participating in RIP entirely and deletes its routing table.",
          "The router stops sending and receiving all RIP updates on all interfaces.",
          "The router prevents RIP updates from being sent out any interface, but still receives them.",
          "The router sends RIP updates via unicast instead of multicast."
        ],
        "answer": 2,
        "explanation": "The passive-interface command suppresses outbound routing updates to prevent sending unnecessary traffic to end hosts, but the interface continues to listen for incoming updates."
      },
      {
        "id": "q13",
        "prompt": "When configuring RIPv2, why is the `no auto-summary` command almost always required?",
        "options": [
          "Because RIPv2 automatically condenses classless subnets back to their classful boundaries by default.",
          "Because RIPv2 cannot load-balance without it.",
          "Because it prevents RIP from authenticating neighbor routers.",
          "Because it allows RIP to summarize IPv6 routes natively."
        ],
        "answer": 0,
        "explanation": "By default, RIPv2 acts like RIPv1 at network boundaries and summarizes classless networks (like /26s) back to their default classful mask. `no auto-summary` disables this behavior."
      },
      {
        "id": "q14",
        "prompt": "A router running RIP needs to reach the 10.0.0.0/8 network. Path A is a fast 1 Gbps fiber link that goes through 4 routers. Path B is a slow 10 Mbps copper link that goes through 2 routers. Which path will RIP choose and why?",
        "options": [
          "Path A, because 1 Gbps provides a significantly better cost metric.",
          "Path A, because fiber optics have a lower delay value.",
          "Path B, because RIP's only metric is hop count, making the 2-hop path preferred.",
          "It will load balance between both paths because RIP ignores bandwidth."
        ],
        "answer": 2,
        "explanation": "RIP is purely a distance-vector protocol using hop count. It completely ignores bandwidth and link speed, meaning it will pick the slower 2-hop path over the much faster 4-hop path."
      },
      {
        "id": "q15",
        "prompt": "Which IOS command displays the current active routing protocol, including its timers (Update, Invalid, Hold-down, Flush)?",
        "options": [
          "show ip route rip",
          "show ip protocols",
          "show run | section timers",
          "show interface fastethernet 0/0"
        ],
        "answer": 1,
        "explanation": "The `show ip protocols` command is a vital verification tool that displays the active dynamic routing protocol, its timers, and the networks it is advertising."
      },
      {
        "id": "q16",
        "prompt": "What is the consequence of manually changing the basic RIP timers (e.g., `timers basic 5 15 20 30`) on only one router in a multi-router RIP topology?",
        "options": [
          "That router will dynamically force all other routers to adopt its timers.",
          "A massive network instability issue can occur due to mismatched update and expiration expectations.",
          "RIP will automatically revert the timers back to default after 240 seconds.",
          "The router will convert from RIPv2 back to RIPv1."
        ],
        "answer": 1,
        "explanation": "Timers should match on every router in the RIP topology. If one router updates every 30 seconds while another expects updates every 5 seconds, routes will constantly drop and flap."
      },
      {
        "id": "q17",
        "prompt": "Which classification correctly describes the EIGRP routing protocol?",
        "options": [
          "An Exterior Gateway Protocol (EGP) using distance-vector logic.",
          "A pure Link-State protocol using the Dijkstra algorithm.",
          "An Advanced Distance Vector (or Hybrid) protocol used as an IGP.",
          "A Classful Path Vector protocol."
        ],
        "answer": 2,
        "explanation": "EIGRP is classified as an Advanced Distance Vector (or hybrid) protocol because it combines the simplicity of distance-vector protocols with link-state features like triggered updates and bandwidth metrics."
      },
      {
        "id": "q18",
        "prompt": "In distance vector protocols like RIP, what is the term for deliberately advertising a newly failed route to neighbors with an infinite metric (16) to ensure they immediately remove it?",
        "options": [
          "LSA Flushing",
          "Route Poisoning",
          "Split Horizon",
          "Passive Interface"
        ],
        "answer": 1,
        "explanation": "Route poisoning is a loop-prevention mechanism where a failed route is immediately broadcasted with an unreachable metric (16 in RIP) to poison the route in neighbors' tables."
      },
      {
        "id": "q19",
        "prompt": "A router running RIP receives a routing update for network 192.168.100.0/24 with a hop count of 15. The router must forward this update to the next downstream neighbor. What hop count will the downstream neighbor receive?",
        "options": [
          "14",
          "15",
          "16 (Unreachable)",
          "0"
        ],
        "answer": 2,
        "explanation": "Every router increments the hop count by 1 before advertising it. Since 15 + 1 = 16, and 16 is the infinite/unreachable metric in RIP, the downstream neighbor will drop the route."
      },
      {
        "id": "q20",
        "prompt": "You configure `router rip`, `version 2`, and `network 10.0.0.0` on a router. You notice that routing updates are reaching some neighbors, but you want to stop the router from blindly broadcasting to legacy RIPv1 devices. How does RIPv2 naturally prevent this?",
        "options": [
          "By enforcing mandatory AES encryption on all packets.",
          "By encapsulating updates inside TCP segment headers.",
          "By using the multicast address 224.0.0.9 instead of the 255.255.255.255 broadcast address.",
          "By checking the Administrative Distance before transmitting."
        ],
        "answer": 2,
        "explanation": "RIPv2 inherently reduces unnecessary network noise by sending updates to the specific multicast address 224.0.0.9, ensuring only routers actively listening for RIPv2 process the packets."
      },
      {
        "id": "q21",
        "prompt": "If load balancing is generally enabled by default in dynamic routing protocols like RIP and OSPF, which major dynamic protocol is the explicit exception where load balancing is disabled by default?",
        "options": [
          "IS-IS",
          "EIGRP",
          "BGP",
          "IGRP"
        ],
        "answer": 2,
        "explanation": "As noted in the dynamic routing comparisons, BGP is the exception where equal-cost load balancing is disabled by default and must be explicitly configured."
      },
      {
        "id": "q22",
        "prompt": "A network engineer needs to summarize five consecutive /24 networks (10.10.10.0/24 through 10.10.14.0/24) into a single route to optimize the RIP routing table. What is this process called?",
        "options": [
          "Route Summarization",
          "Passive Interface Filtering",
          "Route Poisoning",
          "Equal-Cost Load Balancing"
        ],
        "answer": 0,
        "explanation": "Summarization is the process of condensing multiple specific routes (like several /24s) into a single larger route (like a /16 or /20) to optimize routing table size and memory."
      }
    ]
  },
  {
    "id": "eigrp-theory",
    "topicSlug": "routing",
    "group": "EIGRP Theory",
    "title": "EIGRP Theory Quiz",
    "questions": [
      {
        "id": "q1",
        "prompt": "How is the EIGRP routing protocol classified in terms of its underlying algorithmic behavior?",
        "options": [
          "As a pure Distance-Vector protocol based entirely on hop count.",
          "As a pure Link-State protocol using the Shortest Path First algorithm.",
          "As an Advanced Distance-Vector (or Hybrid) routing protocol.",
          "As an Exterior Gateway Protocol used for internet routing."
        ],
        "answer": 2,
        "explanation": "EIGRP is considered an advanced distance-vector or hybrid protocol because it blends distance-vector concepts with link-state characteristics like bandwidth consideration and triggered updates."
      },
      {
        "id": "q2",
        "prompt": "Which algorithm does EIGRP use to calculate the best path to a destination network?",
        "options": [
          "Diffusing Update Algorithm (DUAL)",
          "Dijkstra's Algorithm",
          "Bellman-Ford Algorithm",
          "Spanning Tree Algorithm"
        ],
        "answer": 0,
        "explanation": "EIGRP uses the Diffusing Update Algorithm (DUAL) to determine best paths, identify backup paths, and guarantee a loop-free topology."
      },
      {
        "id": "q3",
        "prompt": "Unlike RIP, which uses UDP, how does EIGRP transport its routing updates across the network?",
        "options": [
          "It uses TCP port 179.",
          "It uses its own dedicated protocol, Protocol number 88.",
          "It uses ICMP echo requests and replies.",
          "It encapsulates its updates inside standard OSPF packets."
        ],
        "answer": 1,
        "explanation": "EIGRP does not rely on TCP or UDP; it operates using its own transport protocol, IP Protocol 88, alongside the Reliable Transport Protocol (RTP)."
      },
      {
        "id": "q4",
        "prompt": "What is the absolute maximum hop count limitation supported by EIGRP inside an autonomous system before a route is considered unreachable?",
        "options": [
          "15",
          "100",
          "128",
          "255"
        ],
        "answer": 3,
        "explanation": "While EIGRP defaults to a hop limit of 100, the protocol can support a maximum of 255 routers (hops) inside an autonomous system."
      },
      {
        "id": "q5",
        "prompt": "Which specific multicast IP address does EIGRP use to share hello packets and partial updates?",
        "options": [
          "224.0.0.10",
          "224.0.0.9",
          "224.0.0.5",
          "255.255.255.255"
        ],
        "answer": 0,
        "explanation": "EIGRP uses the reserved multicast address 224.0.0.10 to dynamically discover neighbors and share certain routing updates."
      },
      {
        "id": "q6",
        "prompt": "What is the default Administrative Distance (AD) assigned to an EIGRP Internal route?",
        "options": [
          "90",
          "110",
          "120",
          "170"
        ],
        "answer": 0,
        "explanation": "EIGRP Internal routes (routes originating inside the autonomous system) are highly trusted and are assigned an AD of 90."
      },
      {
        "id": "q7",
        "prompt": "When a route is redistributed into EIGRP from another routing protocol, how does it appear in the routing table and what is its default AD?",
        "options": [
          "As an Internal route (D) with an AD of 90.",
          "As an External route (EX) with an AD of 170.",
          "As a Summarized route (Summ) with an AD of 5.",
          "As an External route (E2) with an AD of 110."
        ],
        "answer": 1,
        "explanation": "Routes learned from outside the EIGRP autonomous system are marked as External (EX) and given a much higher AD of 170 to signify they are less trusted than internal routes."
      },
      {
        "id": "q8",
        "prompt": "Which type of EIGRP route is assigned a highly trusted Administrative Distance of 5?",
        "options": [
          "Directly connected routes",
          "Static floating routes",
          "External redistributed routes",
          "Summarized routes"
        ],
        "answer": 3,
        "explanation": "EIGRP supports 'any-point summarization' and assigns summarized routes an AD of 5 to ensure the router strongly prefers its own summary over routes learned from peers."
      },
      {
        "id": "q9",
        "prompt": "EIGRP uses an Autonomous System (AS) number to separate routing domains. What is the valid range for this AS number?",
        "options": [
          "1 to 15",
          "1 to 255",
          "1 to 65536",
          "0 to 4.2 billion"
        ],
        "answer": 2,
        "explanation": "The EIGRP AS number is a 16-bit identifier, meaning it can range from 1 to 65536. Neighboring routers must be configured with the exact same AS number to form an adjacency."
      },
      {
        "id": "q10",
        "prompt": "EIGRP maintains three separate tables. Which table contains both the best paths and all available backup paths for every network in the autonomous system?",
        "options": [
          "The Routing table",
          "The Topology table",
          "The Neighbourhood table",
          "The DUAL table"
        ],
        "answer": 1,
        "explanation": "The Topology table stores every learned route, including both the actively used best paths (Successors) and any pre-calculated backup paths (Feasible Successors)."
      },
      {
        "id": "q11",
        "prompt": "Which command should a network engineer use to verify the packet transmission rates and interface information between locally connected EIGRP peers?",
        "options": [
          "show ip eigrp neighbors",
          "show ip route eigrp",
          "show ip eigrp topology",
          "show ip protocols"
        ],
        "answer": 0,
        "explanation": "The `show ip eigrp neighbors` command displays the Neighbourhood table, detailing all established peer relationships and their connection statuses."
      },
      {
        "id": "q12",
        "prompt": "Although EIGRP can calculate metrics using five different 'K-values', which two are enabled and used by default?",
        "options": [
          "K2 (Load) and K4 (Reliability)",
          "K1 (Bandwidth) and K5 (MTU)",
          "K4 (Reliability) and K5 (MTU)",
          "K1 (Bandwidth) and K3 (Delay)"
        ],
        "answer": 3,
        "explanation": "By default, EIGRP simplifies its metric calculation by only utilizing K1 (Bandwidth) and K3 (Delay), leaving Load, Reliability, and MTU disabled (set to 0)."
      },
      {
        "id": "q13",
        "prompt": "If a network engineer wanted EIGRP to dynamically route traffic away from heavily congested links, which K-value (currently disabled by default) would represent the cumulative traffic load on an interface?",
        "options": [
          "K1",
          "K2",
          "K4",
          "K5"
        ],
        "answer": 1,
        "explanation": "K2 represents the Load parameter, an 8-bit value (0-255) indicating how much traffic an interface is currently handling."
      },
      {
        "id": "q14",
        "prompt": "In the standard default EIGRP metric equation, how is the Delay component mathematically factored?",
        "options": [
          "delay(ms) * 10",
          "delay(µs) * 256",
          "delay(µs) / 10",
          "delay(kbps) / 1000"
        ],
        "answer": 2,
        "explanation": "The formula divides the cumulative delay (in microseconds, µs) by 10 before incorporating it into the final metric calculation."
      },
      {
        "id": "q15",
        "prompt": "What terminology does EIGRP use to describe the absolute best, loop-free path to a destination network that gets installed into the routing table?",
        "options": [
          "Successor",
          "Feasible Successor",
          "Primary ASBR",
          "Designated Route"
        ],
        "answer": 0,
        "explanation": "The Successor is EIGRP's term for the path with the lowest calculated metric, which is actively used to forward traffic."
      },
      {
        "id": "q16",
        "prompt": "For an alternate route to be stored as a guaranteed loop-free backup (Feasible Successor), it must pass the Feasibility Condition. What is the mathematical rule for this condition?",
        "options": [
          "AD > FD",
          "FD = AD",
          "FD > AD",
          "FD < AD"
        ],
        "answer": 2,
        "explanation": "The Feasibility Condition dictates that the router's own Feasible Distance (FD) must be strictly greater than the neighbor's Advertised Distance (AD)."
      },
      {
        "id": "q17",
        "prompt": "When analyzing an EIGRP topology table, what exactly does the 'Advertised Distance' (AD) represent?",
        "options": [
          "The administrative preference of the EIGRP protocol (always 90).",
          "The metric value of a network as calculated and advertised by the neighbor.",
          "The router's own total calculated cost to reach the destination.",
          "The physical distance in kilometers of a single-mode fiber link."
        ],
        "answer": 1,
        "explanation": "The Advertised Distance (AD), also called the Reported Distance, is the metric strictly from the neighbor router's perspective to the destination network."
      },
      {
        "id": "q18",
        "prompt": "Which EIGRP packet type is transmitted periodically (by default every 5 seconds) to discover new peers and verify that existing peers are still alive?",
        "options": [
          "Update packet",
          "Query packet",
          "SIA Query packet",
          "Hello packet"
        ],
        "answer": 3,
        "explanation": "Hello packets are small keepalive messages exchanged constantly between routers to maintain their EIGRP neighborship."
      },
      {
        "id": "q19",
        "prompt": "If a router's primary Successor route fails and the Topology table contains no Feasible Successor, how does the router react?",
        "options": [
          "It silently drops the network and flushes it from the routing table.",
          "It sends an SIA Reply to terminate the process.",
          "It broadcasts a full routing table Update.",
          "It sends a Query packet to its neighbors asking for an alternate route."
        ],
        "answer": 3,
        "explanation": "When a route is lost with no backup available, the router places the route in an 'Active' state and multicasts a Query packet asking if any neighbor knows a path to the lost network."
      },
      {
        "id": "q20",
        "prompt": "If a router sends a Query packet but does not receive a Reply after 60 seconds, it does not instantly tear down the neighborship. What does it do instead?",
        "options": [
          "It drops its own Router-ID and forces an election.",
          "It sends an SIA (Stuck In Active) Query to check if the neighbor is still working on the request.",
          "It assumes the route is dead and transitions it directly to Passive state.",
          "It changes the K-values to artificially inflate the path metric."
        ],
        "answer": 1,
        "explanation": "Rather than killing the adjacency prematurely, EIGRP sends an SIA Query to ask the unresponsive neighbor, 'Are you still calculating my original query?'"
      },
      {
        "id": "q21",
        "prompt": "How many Stuck In Active (SIA) Query/Reply cycles will EIGRP tolerate before finally giving up and removing the queried route from the topology table?",
        "options": [
          "1 cycle (60 seconds)",
          "3 cycles (180 seconds)",
          "5 cycles (300 seconds)",
          "Unlimited cycles"
        ],
        "answer": 1,
        "explanation": "EIGRP will attempt this SIA follow-up 3 times (every 60 seconds). If 180 seconds pass without a resolution, the route is permanently removed."
      },
      {
        "id": "q22",
        "prompt": "In a healthy, fully converged EIGRP network where all best paths have been successfully calculated, what state should every route in the topology table be in?",
        "options": [
          "Passive state",
          "Active state",
          "SIA state",
          "Query state"
        ],
        "answer": 0,
        "explanation": "Passive state means the router has finished learning and calculating the path, and the route is stable and ready to forward traffic."
      },
      {
        "id": "q23",
        "prompt": "What does it indicate if an administrator notices a route is stuck in the 'Active' state within the EIGRP topology table?",
        "options": [
          "The route is functioning perfectly and actively forwarding heavy traffic.",
          "The router is currently processing an initial full routing update.",
          "The interface MTU has mismatched with a neighbor.",
          "The router has lost its best path and is actively searching the network for a replacement."
        ],
        "answer": 3,
        "explanation": "Active state is a learning phase. If a route stays in Active state, it means the router sent a Query for a lost route and is still waiting for Replies from its neighbors."
      },
      {
        "id": "q24",
        "prompt": "EIGRP relies on the Reliable Transport Protocol (RTP) to guarantee the delivery of critical routing information. Which of the following EIGRP packet types explicitly require an acknowledgment (ACK) to ensure reliable delivery?",
        "options": [
          "Hello packets and ACK packets",
          "Update, Query, and Reply packets",
          "Only SIA Query packets",
          "Only the initial full routing table Updates"
        ],
        "answer": 1,
        "explanation": "RTP ensures reliability by requiring acknowledgments for Updates, Queries, Replies, SIA-Queries, and SIA-Replies. Routine Hello packets and ACK packets themselves do not require acknowledgment."
      },
      {
        "id": "q25",
        "prompt": "A router has a Successor route with a Feasible Distance (FD) of 2000. A neighboring router advertises an alternate path with an Advertised Distance (AD) of exactly 2000. According to the DUAL algorithm, does this alternate path qualify as a Feasible Successor?",
        "options": [
          "Yes, because the AD is less than or equal to the FD.",
          "Yes, because EIGRP automatically load-balances equal-cost paths.",
          "No, because the Feasibility Condition requires the AD to be strictly less than the FD.",
          "No, because the AD must be strictly greater than the FD."
        ],
        "answer": 2,
        "explanation": "The Feasibility Condition uses strict inequality (FD > AD). If the neighbor's Advertised Distance is equal to the current FD, it fails the condition and is not mathematically guaranteed to be loop-free."
      }
    ]
  },
  {
    "id": "eigrp-setup",
    "topicSlug": "routing",
    "group": "EIGRP Setup",
    "title": "EIGRP Setup Quiz",
    "questions": [
      {
        "id": "q1",
        "prompt": "What is the primary characteristic of a loopback interface on a Cisco router?",
        "options": [
          "A dedicated physical port used for out-of-band management.",
          "A virtual/logical interface that has no physical connection constraints.",
          "A specialized interface designed solely to forward EIGRP multicast packets.",
          "A hardware port used exclusively to connect to an ISP."
        ],
        "answer": 1,
        "explanation": "A loopback is a virtual interface created in software. Because it is virtual, no physical cables connect to it, making it immune to physical link failures."
      },
      {
        "id": "q2",
        "prompt": "Why is a `/32` subnet mask (255.255.255.255) most commonly used when assigning an IP address to a loopback interface?",
        "options": [
          "Because loopback interfaces natively require broadcast capabilities to function.",
          "Because EIGRP mandates a /32 mask for its Router-ID selection.",
          "Because a /32 mask allows the loopback to override standard routing tables.",
          "Because no user machines connect to a loopback, preventing the waste of usable host IP addresses."
        ],
        "answer": 3,
        "explanation": "A /32 mask specifies a network of exactly one host. Since a loopback doesn't physically connect to a LAN of users, there is no need to assign a larger subnet block."
      },
      {
        "id": "q3",
        "prompt": "Which sequence of commands correctly creates and configures a new loopback interface?",
        "options": [
          "interface virtual 0 -> ip address 1.1.1.1 255.255.255.255 -> no shutdown",
          "loopback 0 -> ip 1.1.1.1/32 -> no shutdown",
          "interface loopback 0 -> ip address 1.1.1.1 255.255.255.255 -> no shutdown",
          "interface lo0 -> ip address 1.1.1.1 mask 255.255.255.255 -> no shut"
        ],
        "answer": 2,
        "explanation": "You enter the interface using `interface loopback <number>`, then assign the IP address using standard `ip address <ip> <mask>` syntax."
      },
      {
        "id": "q4",
        "prompt": "In EIGRP, what is the format of the Router-ID used to uniquely identify a router inside the autonomous system?",
        "options": [
          "A 16-bit integer matching the AS number.",
          "A 48-bit hexadecimal MAC address.",
          "A dynamic string based on the router's hostname.",
          "A 32-bit value written in IPv4 address format."
        ],
        "answer": 3,
        "explanation": "The EIGRP Router-ID is a 32-bit value, meaning it is formatted identically to a standard IPv4 address (e.g., 1.1.1.1)."
      },
      {
        "id": "q5",
        "prompt": "If a network engineer does NOT manually configure an EIGRP Router-ID, what is the router's very first fallback method to select one?",
        "options": [
          "It uses the highest IP address configured on any active loopback interface.",
          "It uses the lowest IP address of any active physical interface.",
          "It randomly generates a unique 32-bit ID.",
          "It uses the MAC address of the FastEthernet 0/0 interface."
        ],
        "answer": 0,
        "explanation": "If no manual Router-ID is set, the router automatically selects the highest IP address assigned to a loopback interface."
      },
      {
        "id": "q6",
        "prompt": "A router is configured with physical interface IPs `192.168.1.1` and `10.0.0.1`. It also has loopback interfaces configured with IPs `2.2.2.2` and `3.3.3.3`. No manual EIGRP Router-ID is set. Which IP becomes the Router-ID?",
        "options": [
          "192.168.1.1",
          "10.0.0.1",
          "2.2.2.2",
          "3.3.3.3"
        ],
        "answer": 3,
        "explanation": "Loopbacks take priority over physical interfaces. Between the two loopbacks, the router selects the highest IP address, which is 3.3.3.3."
      },
      {
        "id": "q7",
        "prompt": "A router has no loopback interfaces configured. Its active physical interfaces are `172.16.1.1` and `192.168.100.1`. If EIGRP is enabled without a manual Router-ID, what will the Router-ID become?",
        "options": [
          "172.16.1.1",
          "192.168.100.1",
          "0.0.0.0",
          "255.255.255.255"
        ],
        "answer": 1,
        "explanation": "In the absence of a manual configuration or a loopback interface, the router falls back to the highest active physical interface IP, which is 192.168.100.1."
      },
      {
        "id": "q8",
        "prompt": "Which command configuration correctly sets the EIGRP Router-ID manually?",
        "options": [
          "router eigrp 100 -> router-id 1.1.1.1",
          "eigrp process 100 -> set router-id 1.1.1.1",
          "interface eigrp 100 -> id 1.1.1.1",
          "router eigrp 100 -> eigrp router-id 1.1.1.1"
        ],
        "answer": 3,
        "explanation": "Inside the EIGRP routing process configuration mode, the specific command to set the ID is `eigrp router-id <address>`."
      },
      {
        "id": "q9",
        "prompt": "For two EIGRP routers to successfully form a neighborship, which of the following statements about their configuration is strictly TRUE?",
        "options": [
          "They must belong to different Autonomous Systems.",
          "They must both be configured with the exact same Autonomous System (AS) number.",
          "They must use different K-values to prevent routing loops.",
          "They must have identical IP addresses on their connecting interfaces."
        ],
        "answer": 1,
        "explanation": "EIGRP routers will only form an adjacency if they are in the exact same Autonomous System (e.g., both configured with `router eigrp 100`)."
      },
      {
        "id": "q10",
        "prompt": "What happens if two directly connected routers running EIGRP are configured with different metric K-values?",
        "options": [
          "They will successfully form a neighborship and average their K-values.",
          "They will form a neighborship but disable dynamic metric calculation.",
          "They will refuse to form an EIGRP neighborship.",
          "They will form a neighborship but route traffic asymmetrically."
        ],
        "answer": 2,
        "explanation": "Matching K-values is a strict prerequisite for EIGRP neighborship. If they differ, the routers will continuously log errors and drop the adjacency."
      },
      {
        "id": "q11",
        "prompt": "Which command is most efficient to quickly verify if two neighboring EIGRP routers are using matching K-values?",
        "options": [
          "show ip eigrp neighbors",
          "show ip route",
          "show ip protocols",
          "test cable-diagnostics tdr"
        ],
        "answer": 2,
        "explanation": "`show ip protocols` displays detailed information about the active routing protocol, including the specific K-values currently in use by the router."
      },
      {
        "id": "q12",
        "prompt": "In EIGRP configuration, what is the practical effect of using the network statement `network 0.0.0.0`?",
        "options": [
          "It advertises a default route (gateway of last resort) to all EIGRP neighbors.",
          "It uses a wildcard match to automatically enable EIGRP on any interface using its own configured IP and mask.",
          "It resets the EIGRP Router-ID to 0.0.0.0.",
          "It disables EIGRP routing on all interfaces simultaneously."
        ],
        "answer": 1,
        "explanation": "Using `network 0.0.0.0` acts as a catch-all wildcard shortcut, instructing the router to enable EIGRP on all active interfaces based on their existing IP addresses."
      },
      {
        "id": "q13",
        "prompt": "When verifying EIGRP neighborship prerequisites, which command helps verify that a shared authentication password is configured correctly on the device?",
        "options": [
          "show ip eigrp traffic",
          "show ip protocols",
          "show run | section key chain",
          "show ip eigrp topology"
        ],
        "answer": 2,
        "explanation": "EIGRP passwords rely on key chains. Viewing the running configuration specifically for the `key chain` section will display the configured authentication strings."
      },
      {
        "id": "q14",
        "prompt": "Two routers are physically connected and configured for EIGRP, but the neighborship will not form. You suspect a Layer 1 cable issue. Which specific command from the notes can run a hardware diagnostic on the cable?",
        "options": [
          "test cable-diagnostics tdr interface f0/0",
          "show cable-status interface f0/0",
          "debug ip eigrp layer1",
          "ping 255.255.255.255 interface f0/0"
        ],
        "answer": 0,
        "explanation": "The Time Domain Reflectometer (TDR) test (`test cable-diagnostics tdr interface f0/0`) can diagnose physical layer issues like broken pairs or cable length problems."
      },
      {
        "id": "q15",
        "prompt": "Why are loopback interfaces often used to provide reachability to critical services, such as an NTP server in a multi-router topology?",
        "options": [
          "Because loopbacks automatically encrypt traffic using RSA.",
          "Because loopbacks have a default Administrative Distance of 0.",
          "Because a loopback never goes down due to a physical link failure, providing continuous redundancy.",
          "Because loopbacks bypass the EIGRP 255 hop-count limit."
        ],
        "answer": 2,
        "explanation": "Because a loopback is virtual, its status remains 'up' as long as the router is powered on. If one physical path to the router fails, dynamic routing can find an alternate path to the stable loopback IP."
      },
      {
        "id": "q16",
        "prompt": "If an administrator applies the command `network 192.168.1.0 255.255.255.0` under the EIGRP process, what is occurring?",
        "options": [
          "The router is setting the EIGRP Router-ID to 192.168.1.0.",
          "The router is configuring a static route into the EIGRP topology.",
          "The router is advertising a specific network using an explicit subnet mask.",
          "The router is filtering the 192.168.1.0 network using a wildcard mask."
        ],
        "answer": 2,
        "explanation": "This specific syntax explicitly tells EIGRP to enable the routing process for the exact network and subnet mask provided."
      },
      {
        "id": "q17",
        "prompt": "Which of the following is NOT an explicit requirement for two routers to form an EIGRP neighborship?",
        "options": [
          "They must use the exact same Router-ID.",
          "They must have proper Layer 1 connectivity (MTU, speed, duplex in order).",
          "They must be in the same subnet.",
          "They must have the same password (if authentication is configured)."
        ],
        "answer": 0,
        "explanation": "EIGRP routers must actually have *unique* Router-IDs. If the IDs are identical, it can cause routing anomalies or prevent the adjacency from forming correctly."
      },
      {
        "id": "q18",
        "prompt": "You want to verify that your router has been assigned the correct EIGRP AS number. Which verification command will clearly display the AS number the local router is using?",
        "options": [
          "show ip int brief",
          "show run interface f0/0",
          "test eigrp process",
          "show ip protocol"
        ],
        "answer": 3,
        "explanation": "The `show ip protocol` (or `protocols`) command gives a summary of the active routing protocol, specifically highlighting the configured AS number."
      },
      {
        "id": "q19",
        "prompt": "While OSPF strictly requires Hello and Dead timers to match between neighbors to form an adjacency, how does EIGRP handle mismatched Hello/Hold timers between peers?",
        "options": [
          "EIGRP will immediately shut down the affected interface.",
          "EIGRP will successfully form the neighborship, as EIGRP does not require timers to match.",
          "EIGRP will log a 'Timer Mismatch' error and refuse to form the neighborship.",
          "EIGRP will automatically negotiate the timers to the lowest common denominator."
        ],
        "answer": 1,
        "explanation": "Unlike OSPF, EIGRP does not require Hello and Hold-down timers to match between neighbors. The routers simply respect the hold-time instructed by their peer's Hello packet."
      },
      {
        "id": "q20",
        "prompt": "You configure two EIGRP routers but accidentally manipulate the metric weights so the K-values no longer match. Which specific log message will the Cisco IOS console generate continuously until it is fixed?",
        "options": [
          "%DUAL-5-NBRCHANGE: IP-EIGRP: Neighbor ... is down: K-value mismatch",
          "%EIGRP-3-MTU_MISMATCH",
          "%EIGRP-4-ROUTER_ID_DUP",
          "%OSPF-5-ADJCHG: Process 100, Nbr ... FULL to DOWN"
        ],
        "answer": 0,
        "explanation": "When K-values do not match, EIGRP immediately drops the adjacency and logs a clear `K-value mismatch` message to the console."
      },
      {
        "id": "q21",
        "prompt": "While configuring a large EIGRP network, an engineer accidentally configures the exact same manual EIGRP Router-ID on two different routers. What is a known negative consequence of duplicate EIGRP Router-IDs?",
        "options": [
          "The routers will automatically generate a new ID from their loopbacks to resolve the conflict.",
          "External (redistributed) routes advertised by one router will be dropped by the other as a loop prevention measure.",
          "The routers will immediately crash and reboot into ROMMON mode.",
          "The entire AS number will increment by 1."
        ],
        "answer": 1,
        "explanation": "EIGRP uses the Router-ID as a loop prevention mechanism for external routes. If a router receives an external route tagged with its own Router-ID, it assumes a loop and drops the route."
      },
      {
        "id": "q22",
        "prompt": "A router has a single physical interface (10.1.1.1) and a loopback interface (10.1.1.2). If you manually enter the command `eigrp router-id 1.1.1.1` under the EIGRP process, what will the router's active EIGRP Router-ID be?",
        "options": [
          "10.1.1.1",
          "10.1.1.2",
          "0.0.0.0",
          "1.1.1.1"
        ],
        "answer": 3,
        "explanation": "Manual configuration of the Router-ID overrides all automatic selection processes, regardless of what physical or loopback IP addresses exist on the device."
      }
    ]
  },
  {
    "id": "eigrp-tuning",
    "topicSlug": "routing",
    "group": "EIGRP Tuning",
    "title": "EIGRP Tuning Quiz",
    "questions": [
      {
        "id": "q1",
        "prompt": "What is the default ratio between the EIGRP Hello Timer and the Hold-down Timer?",
        "options": [
          "1:2",
          "1:3",
          "1:4",
          "1:5"
        ],
        "answer": 1,
        "explanation": "EIGRP maintains a strict 1:3 ratio for its keepalive mechanisms. For every hello interval, the router waits three times that long before declaring a silent neighbor dead."
      },
      {
        "id": "q2",
        "prompt": "On standard network interfaces, what are the default values for the EIGRP Hello and Hold-down timers?",
        "options": [
          "Hello 10 seconds, Hold-down 40 seconds",
          "Hello 30 seconds, Hold-down 180 seconds",
          "Hello 5 seconds, Hold-down 15 seconds",
          "Hello 60 seconds, Hold-down 180 seconds"
        ],
        "answer": 2,
        "explanation": "By default, EIGRP sends Hello packets every 5 seconds and holds the neighbor active for 15 seconds without a response."
      },
      {
        "id": "q3",
        "prompt": "When a network engineer wants to change the EIGRP timers to speed up network convergence, where must these commands be applied?",
        "options": [
          "Under the global routing process (e.g., `router eigrp 100`).",
          "On the specific interface connecting to the neighbor (e.g., `interface f0/0`).",
          "Within the global configuration mode directly.",
          "Under the line vty configuration."
        ],
        "answer": 1,
        "explanation": "EIGRP timers are configured per-interface, allowing different links (like a fast LAN vs a slow WAN) to utilize different timer settings."
      },
      {
        "id": "q4",
        "prompt": "Which command correctly modifies the EIGRP hold-down timer to 6 seconds on an interface?",
        "options": [
          "eigrp hold-time 6",
          "ip hold-down eigrp 6",
          "ip eigrp hold-time 6",
          "timers basic 2 6"
        ],
        "answer": 2,
        "explanation": "The correct interface-level syntax is `ip eigrp hold-time <seconds>`."
      },
      {
        "id": "q5",
        "prompt": "Which configuration command restricts EIGRP from using more than 40% of an interface's configured bandwidth for its routing updates?",
        "options": [
          "bandwidth-limit eigrp 100 40",
          "ip bandwidth-percent eigrp 100 40",
          "eigrp traffic-share 40",
          "ip eigrp bandwidth 40"
        ],
        "answer": 1,
        "explanation": "The `ip bandwidth-percent eigrp <AS> <percent>` command allows administrators to cap how much interface bandwidth EIGRP control traffic can consume."
      },
      {
        "id": "q6",
        "prompt": "EIGRP can calculate metrics using up to five K-values, but which two are enabled by default?",
        "options": [
          "K1 (Bandwidth) and K3 (Delay)",
          "K2 (Load) and K4 (Reliability)",
          "K3 (Delay) and K5 (MTU)",
          "K1 (Bandwidth) and K2 (Load)"
        ],
        "answer": 0,
        "explanation": "By default, EIGRP simplifies path calculation by heavily weighing K1 (Bandwidth) and K3 (Delay), leaving Load, Reliability, and MTU disabled."
      },
      {
        "id": "q7",
        "prompt": "Which command syntax is used to manually alter the active K-values for an EIGRP autonomous system?",
        "options": [
          "k-values 0 1 0 1 0 1",
          "metric weights 0 1 0 1 0 1",
          "eigrp metric 0 1 0 1 0 1",
          "timers metric 0 1 0 1 0 1"
        ],
        "answer": 1,
        "explanation": "The `metric weights` command, followed by the Type of Service (usually 0) and the five K-values, is used to enable or disable specific metric parameters."
      },
      {
        "id": "q8",
        "prompt": "What is a strict rule when modifying EIGRP K-values in a live network?",
        "options": [
          "They must only be modified on the Designated Router (DR).",
          "They require an immediate device reboot to take effect.",
          "They must be configured identically on every router in the autonomous system.",
          "They cannot be modified once the router has established an adjacency."
        ],
        "answer": 2,
        "explanation": "Matching K-values is a strict EIGRP neighborship condition. If K-values differ between two routers, they will instantly drop their adjacency."
      },
      {
        "id": "q9",
        "prompt": "What is the recommended, safest method for an administrator to manually manipulate EIGRP path selection?",
        "options": [
          "Changing the MTU on the interface.",
          "Changing the administrative distance of the protocol.",
          "Changing the MAC address of the interface.",
          "Changing the delay value on an interface."
        ],
        "answer": 3,
        "explanation": "Manipulating the interface delay directly affects the EIGRP metric calculation without disrupting other network functions, allowing admins to steer traffic away from or toward specific links."
      },
      {
        "id": "q10",
        "prompt": "If a network engineer artificially increases the `delay` on a specific router interface, how does this affect EIGRP's path calculation?",
        "options": [
          "It lowers the metric, making the path more preferred.",
          "It increases the metric, making the path less preferred (acting as a backup).",
          "It forces EIGRP to immediately enter the Stuck-in-Active (SIA) state.",
          "It disables equal-cost load balancing for that link."
        ],
        "answer": 1,
        "explanation": "In EIGRP, a higher metric is worse. Increasing the delay mathematically inflates the route's total metric, pushing EIGRP to prefer alternate routes."
      },
      {
        "id": "q11",
        "prompt": "By default, how many equal-cost paths will EIGRP load-balance traffic across if multiple identical metrics exist to the same destination?",
        "options": [
          "1",
          "2",
          "4",
          "16"
        ],
        "answer": 2,
        "explanation": "EIGRP load-balances across a maximum of 4 equal-cost paths by default."
      },
      {
        "id": "q12",
        "prompt": "What is the absolute maximum number of paths EIGRP can be configured to load-balance across?",
        "options": [
          "4",
          "8",
          "16",
          "32"
        ],
        "answer": 2,
        "explanation": "Using the `maximum-paths` command, an administrator can configure EIGRP to load-balance across up to 16 equal or unequal paths."
      },
      {
        "id": "q13",
        "prompt": "Which command completely disables EIGRP load balancing, forcing the router to use only a single best path?",
        "options": [
          "no load-balance",
          "variance 0",
          "maximum-paths 1",
          "disable equal-cost"
        ],
        "answer": 2,
        "explanation": "Setting `maximum-paths 1` restricts the routing table to installing only a single path per destination network, effectively disabling load balancing."
      },
      {
        "id": "q14",
        "prompt": "What does 'Unequal-cost load balancing' accomplish in an EIGRP network?",
        "options": [
          "It balances traffic between EIGRP and OSPF routes simultaneously.",
          "It allows EIGRP to spread traffic across both the best paths and slightly worse backup paths.",
          "It routes traffic based on packet size rather than path metric.",
          "It balances bandwidth dynamically based on active TCP connections."
        ],
        "answer": 1,
        "explanation": "Unequal-cost load balancing allows EIGRP to actively utilize backup paths (Feasible Successors) alongside the primary best path, spreading traffic proportionally based on their metrics."
      },
      {
        "id": "q15",
        "prompt": "How is unequal-cost load balancing activated in EIGRP?",
        "options": [
          "By enabling K2 (Load) in the metric weights.",
          "By configuring a secondary IP address on the interface.",
          "By changing the variance multiplier from its default of 1.",
          "By issuing the `load-balance unequal` command under the routing process."
        ],
        "answer": 2,
        "explanation": "Unequal-cost load balancing is disabled by default because the `variance` is 1. Changing the variance to 2 or higher instructs the router to include backup paths that fall within that multiplier."
      },
      {
        "id": "q16",
        "prompt": "An EIGRP router has a best path to a network with a Feasible Distance (FD) of 2000. If the administrator configures `variance 3`, what is the maximum metric a backup path can have to qualify for load balancing?",
        "options": [
          "2003",
          "3000",
          "6000",
          "8000"
        ],
        "answer": 2,
        "explanation": "The formula dictates that a backup path qualifies if its metric is ≤ (Variance × FD). 3 × 2000 = 6000."
      },
      {
        "id": "q17",
        "prompt": "When a backup path successfully qualifies for unequal-cost load balancing via the variance command, what notable change occurs within the router's tables?",
        "options": [
          "The backup path is removed from the Topology table to save memory.",
          "The backup path is installed into the active Routing table alongside the best path.",
          "The backup path is promoted to a primary Successor.",
          "The backup path's metric is mathematically reduced to match the primary path."
        ],
        "answer": 1,
        "explanation": "Normally, backup paths only live in the Topology table. When variance enables unequal-cost load balancing, those qualifying backup paths are elevated into the active Routing table."
      },
      {
        "id": "q18",
        "prompt": "Which troubleshooting command displays a live stream of EIGRP neighbor events, such as adjacencies forming or dropping?",
        "options": [
          "debug ip eigrp neighbors",
          "show ip eigrp traffic",
          "trace ip eigrp adjacency",
          "monitor eigrp peers"
        ],
        "answer": 0,
        "explanation": "`debug ip eigrp neighbors` provides real-time console logs whenever a neighbor adjacency state changes, which is vital for troubleshooting unstable links."
      },
      {
        "id": "q19",
        "prompt": "After finishing a troubleshooting session with active debugs running, which command ensures all live logging to the console stops immediately?",
        "options": [
          "stop debug",
          "no logging console",
          "undebug all",
          "clear ip eigrp events"
        ],
        "answer": 2,
        "explanation": "`undebug all` (or `u all`) is the universal command to instantly stop all active debug processes, preventing the router's CPU from being overwhelmed by log generation."
      },
      {
        "id": "q20",
        "prompt": "According to the EIGRP interface bandwidth formula (`10^7 / bandwidth in kbps`), what is the resulting base bandwidth calculation for a Fast Ethernet (100 Mbps) interface?",
        "options": [
          "1",
          "10",
          "100",
          "1000"
        ],
        "answer": 2,
        "explanation": "100 Mbps equals 100,000 kbps. Therefore, 10,000,000 divided by 100,000 yields a base bandwidth result of 100."
      },
      {
        "id": "q21",
        "prompt": "Why is it highly recommended to use the `delay` command rather than the `bandwidth` command to manipulate EIGRP routing paths?",
        "options": [
          "Because the bandwidth command requires a router reboot to take effect.",
          "Because EIGRP ignores manual bandwidth statements entirely.",
          "Because altering bandwidth can inadvertently negatively impact QoS policies and other routing protocols like OSPF.",
          "Because delay calculations happen at Layer 2, which is faster for the ASIC to process."
        ],
        "answer": 2,
        "explanation": "Many other router features, such as Quality of Service (QoS) queues and OSPF metric calculations, rely on the configured interface bandwidth. Changing delay safely affects only EIGRP metric calculations."
      },
      {
        "id": "q22",
        "prompt": "You configure `ip bandwidth-percent eigrp 100 25` on a very slow 64 kbps serial WAN link. What exactly does this configuration achieve?",
        "options": [
          "It caps all physical user traffic on the link to 25% to reserve bandwidth for routing updates.",
          "It restricts EIGRP's own routing protocol control traffic (updates, queries) to a maximum of 25% of the link capacity.",
          "It reserves a guaranteed 25 kbps specifically for EIGRP Hello packets.",
          "It drops EIGRP packets if the CPU utilization exceeds 25%."
        ],
        "answer": 1,
        "explanation": "By default, EIGRP can use up to 50% of a link's bandwidth for its own protocol traffic. This command strictly limits EIGRP control traffic so it does not choke a slow WAN connection."
      },
      {
        "id": "q23",
        "prompt": "An EIGRP router has a best path with an FD of 1000. A secondary backup path exists with an Advertised Distance (AD) of 1500 and an FD of 2500. If `variance 3` is applied, will this secondary path be installed for load balancing?",
        "options": [
          "Yes, because its metric (2500) is less than the variance maximum (3000).",
          "Yes, because variance automatically overrides the feasibility condition.",
          "No, because its Advertised Distance (1500) is greater than the best path's FD (1000), failing the Feasibility Condition.",
          "No, because unequal-cost load balancing only supports a maximum variance of 2."
        ],
        "answer": 2,
        "explanation": "Variance only applies to paths that are already loop-free Feasible Successors. Since the secondary path's AD (1500) is greater than the current best path's FD (1000), it fails the Feasibility Condition and cannot be used for load balancing, regardless of the variance multiplier."
      }
    ]
  },
  {
    "id": "ospf-theory",
    "topicSlug": "routing",
    "group": "OSPF Theory",
    "title": "OSPF Theory Quiz",
    "questions": [
      {
        "id": "q1",
        "prompt": "Which of the following best describes the Open Shortest Path First (OSPF) routing protocol?",
        "options": [
          "A proprietary distance-vector protocol using hop count.",
          "An open-standard link-state protocol using bandwidth to calculate cost.",
          "An Exterior Gateway Protocol (EGP) used for routing between autonomous systems.",
          "A hybrid protocol utilizing the DUAL algorithm."
        ],
        "answer": 1,
        "explanation": "OSPF is an open-standard link-state Interior Gateway Protocol (IGP) developed by the IETF that uses interface bandwidth to calculate its routing metric, known as 'cost'."
      },
      {
        "id": "q2",
        "prompt": "What is the primary reason network engineers must often change the default OSPF reference bandwidth in modern networks?",
        "options": [
          "To prevent OSPF from sending updates over slow serial links.",
          "To allow OSPFv2 to support IPv6 addressing.",
          "Because FastEthernet (100 Mbps) and GigabitEthernet (1 Gbps) both result in a default cost of 1, distorting path calculation.",
          "Because the default reference bandwidth restricts the network to a maximum of 50 routers per area."
        ],
        "answer": 2,
        "explanation": "OSPF cost cannot be a fraction. With the default reference bandwidth of 100 Mbps, a 1 Gbps link calculates to 0.1, which rounds up to 1—making it mathematically identical to a 100 Mbps link. Raising the reference bandwidth fixes this."
      },
      {
        "id": "q3",
        "prompt": "If a network engineer configures `auto-cost reference-bandwidth 1000` on an OSPF router, what will be the calculated OSPF cost for a FastEthernet (100 Mbps) interface?",
        "options": [
          "1",
          "10",
          "100",
          "1000"
        ],
        "answer": 1,
        "explanation": "The formula is Reference Bandwidth / Interface Bandwidth. 1000 Mbps / 100 Mbps = an OSPF cost of 10."
      },
      {
        "id": "q4",
        "prompt": "How does an OSPF Process ID fundamentally differ from an EIGRP Autonomous System (AS) number?",
        "options": [
          "The OSPF Process ID is a 32-bit value, while EIGRP uses 16-bit values.",
          "The OSPF Process ID must match exactly between neighbors, whereas EIGRP AS numbers do not.",
          "The OSPF Process ID is only locally significant to the router and does not need to match between neighbors.",
          "The OSPF Process ID is used as the tiebreaker in DR/BDR elections."
        ],
        "answer": 2,
        "explanation": "Unlike EIGRP AS numbers, which are strictly verified in hello packets, the OSPF Process ID is locally significant. Two routers with different Process IDs can successfully form an adjacency."
      },
      {
        "id": "q5",
        "prompt": "In a multi-area OSPF design, what is the strict architectural requirement regarding Area 0?",
        "options": [
          "It must only contain ASBRs performing redistribution.",
          "Every other standard area must connect directly to Area 0 for inter-area communication to function.",
          "It must be configured as a Totally Stubby Area to save memory.",
          "It must only use GigabitEthernet or faster physical interfaces."
        ],
        "answer": 1,
        "explanation": "Area 0 is the mandatory backbone area. All non-backbone areas must physically or logically (via virtual links) attach to Area 0 to exchange routing information."
      },
      {
        "id": "q6",
        "prompt": "What is the primary function of OSPF Database Descriptor (DBD) packets?",
        "options": [
          "To periodically broadcast the entire routing table every 30 seconds.",
          "To request specific missing LSAs from a neighbor.",
          "To acknowledge the successful receipt of a Link-State Update.",
          "To provide a summarized view of the router's Link-State Database (LSDB) so neighbors can compare topologies."
        ],
        "answer": 3,
        "explanation": "During the Exchange state, routers swap DBD packets, which act as a 'table of contents' for their LSDBs, allowing them to determine if they need to request newer information."
      },
      {
        "id": "q7",
        "prompt": "If two connected OSPF routers are configured with mismatched interface MTU sizes, at which adjacency state will they typically become stuck?",
        "options": [
          "Init",
          "Two-Way",
          "ExStart",
          "Loading"
        ],
        "answer": 2,
        "explanation": "During the ExStart state, routers negotiate the master/slave relationship and verify MTU sizes. An MTU mismatch prevents the DBD exchange, leaving the routers stuck in ExStart."
      },
      {
        "id": "q8",
        "prompt": "During which OSPF adjacency state is the Designated Router (DR) and Backup Designated Router (BDR) election performed on a broadcast network?",
        "options": [
          "Init",
          "Two-Way",
          "Exchange",
          "Full"
        ],
        "answer": 1,
        "explanation": "The Two-Way state indicates bidirectional communication has been established. This is the minimum state required, and the exact phase, where the DR/BDR election occurs."
      },
      {
        "id": "q9",
        "prompt": "Which OSPF LSA Type is generated exclusively by an Area Border Router (ABR) to advertise networks from one area into another?",
        "options": [
          "Type 1 (Router LSA)",
          "Type 2 (Network LSA)",
          "Type 3 (Summary LSA)",
          "Type 5 (External LSA)"
        ],
        "answer": 2,
        "explanation": "A Type 3 Summary LSA is generated by an ABR to represent inter-area routes, allowing routers in one area to know about subnets in another area without knowing their exact topology."
      },
      {
        "id": "q10",
        "prompt": "An external route is redistributed into OSPF. By default, it appears in the routing table as an 'E2' route. What is the defining characteristic of an OSPF E2 route?",
        "options": [
          "It includes both the external cost and the internal OSPF cost to reach the ASBR.",
          "It carries only the external metric, ignoring the internal cost to reach the ASBR.",
          "It is only propagated inside NSSA stub areas.",
          "It automatically overrides any directly connected routes."
        ],
        "answer": 1,
        "explanation": "By default, external routes are Type 2 (E2), meaning their metric stays constant throughout the OSPF domain and does not increment to reflect internal link costs. (E1 routes do add internal cost)."
      },
      {
        "id": "q11",
        "prompt": "If you want to configure OSPF using the network statement `network 10.1.1.0 <wildcard> area 0` for a `/30` point-to-point link, which wildcard mask should you use?",
        "options": [
          "0.0.0.3",
          "0.0.0.15",
          "0.0.0.63",
          "0.0.0.252"
        ],
        "answer": 0,
        "explanation": "A `/30` subnet mask is 255.255.255.252. Subtracting this from 255.255.255.255 yields a wildcard mask of 0.0.0.3."
      },
      {
        "id": "q12",
        "prompt": "Which of the following is NOT a required parameter that must match exactly for two routers to form an OSPF neighborship?",
        "options": [
          "OSPF Area ID",
          "Hello and Dead Timers",
          "OSPF Process ID",
          "Subnet Mask (Same Network)"
        ],
        "answer": 2,
        "explanation": "The OSPF Process ID is locally significant to the router itself. Neighbors must agree on Area, Subnet, Timers, MTU, Authentication, and Stub flags, but their Process IDs can differ."
      },
      {
        "id": "q13",
        "prompt": "What is the exact behavior of an interface when it is configured as an OSPF `passive-interface`?",
        "options": [
          "It stops advertising its connected network into the OSPF domain entirely.",
          "It listens for incoming Hello packets but stops sending its own.",
          "It stops sending and receiving Hello packets, preventing adjacencies, but still advertises its subnet into OSPF.",
          "It only forms adjacencies if the connecting device is an end-user PC."
        ],
        "answer": 2,
        "explanation": "A passive interface suppresses OSPF Hello packets, meaning no neighborships can form on that link. However, the router still advertises that interface's network into the OSPF topology."
      },
      {
        "id": "q14",
        "prompt": "You are configuring a Virtual Link to connect Area 51 through Area 11 back to Area 0. On which routers must the Virtual Link be configured?",
        "options": [
          "Only on the ABR attached to Area 51.",
          "Only on the DR of the transit area.",
          "On both ABRs at opposite ends of the transit Area 11.",
          "On every router inside Area 11."
        ],
        "answer": 2,
        "explanation": "Virtual links must be configured bidirectionally. Both ABRs spanning the transit area must be configured to point to the other's Router-ID."
      },
      {
        "id": "q15",
        "prompt": "In a standard OSPF Stub Area, which Link-State Advertisements (LSAs) are explicitly blocked from entering by the ABR?",
        "options": [
          "LSA 1 and LSA 2",
          "LSA 3 and LSA 4",
          "LSA 4 and LSA 5",
          "LSA 5 and LSA 7"
        ],
        "answer": 2,
        "explanation": "A standard Stub Area blocks external routes, specifically LSA Type 4 (ASBR Summary) and LSA Type 5 (External). It allows LSA 3 (Inter-area) routes and injects a default route."
      },
      {
        "id": "q16",
        "prompt": "How does a 'Total Stub' area differ from a standard 'Stub' area in OSPF?",
        "options": [
          "A Total Stub area allows LSA 5 external routes to be redistributed into it.",
          "A Total Stub area requires a Virtual Link to function.",
          "A Total Stub area blocks LSA 3 (Inter-area routes) in addition to LSA 4 and LSA 5.",
          "A Total Stub area uses LSA 7 instead of a default route."
        ],
        "answer": 2,
        "explanation": "Configured with the `no-summary` keyword on the ABR, a Total Stub area blocks LSA 3, 4, and 5, leaving only intra-area routes and a single default route, saving maximum memory."
      },
      {
        "id": "q17",
        "prompt": "Why was the Not-So-Stubby Area (NSSA) concept introduced into OSPF?",
        "options": [
          "To allow stub areas to be used as transit areas for virtual links.",
          "To allow an ASBR to exist inside a stub-like area by converting external routes (LSA 5) into a special LSA 7.",
          "To disable the DR/BDR election process on slow WAN links.",
          "To automatically summarize all intra-area routes into a single /16 prefix."
        ],
        "answer": 1,
        "explanation": "Standard stub areas block LSA 5, meaning you cannot place an ASBR inside one. NSSA allows an ASBR to inject external routes as LSA 7, which the ABR later translates back into LSA 5 for the rest of the network."
      },
      {
        "id": "q18",
        "prompt": "What is the correct default ratio between the OSPF Hello Timer and Dead Timer?",
        "options": [
          "1:2",
          "1:3",
          "1:4",
          "1:5"
        ],
        "answer": 2,
        "explanation": "OSPF maintains a 1:4 ratio. By default on broadcast networks, Hellos are sent every 10 seconds, and the Dead timer is 40 seconds."
      },
      {
        "id": "q19",
        "prompt": "When two OSPF routers connect over a point-to-point interface, what unique behavior occurs during the adjacency progression?",
        "options": [
          "They skip the ExStart and Exchange states entirely.",
          "They skip the DR/BDR election and proceed directly to ExStart from Two-Way.",
          "They require a manual Router-ID to progress past the Init state.",
          "They automatically adjust their Hello timers to 30 seconds."
        ],
        "answer": 1,
        "explanation": "Because there are only two routers on a point-to-point link, there is no need to elect a Designated Router. They bypass the election and transition straight to master/slave negotiation in ExStart."
      },
      {
        "id": "q20",
        "prompt": "Which OSPF state signifies that two routers have successfully exchanged all missing Link-State Advertisements and now possess completely identical LSDBs?",
        "options": [
          "Two-Way",
          "Exchange",
          "Loading",
          "Full"
        ],
        "answer": 3,
        "explanation": "The Full state indicates that OSPF has completely converged on that link, and the routers have perfectly synchronized Link-State Databases."
      },
      {
        "id": "q21",
        "prompt": "A network engineer issues the command `network 192.168.1.50 0.0.0.0 area 0` inside the OSPF process. What is the specific effect of using an all-zero wildcard mask?",
        "options": [
          "It advertises a default route to the entire OSPF domain.",
          "It disables OSPF on all interfaces matching the 192.168.1.0/24 subnet.",
          "It acts as a host match, explicitly enabling OSPF only on the single interface configured with the IP address 192.168.1.50.",
          "It forces the router to perform auto-summarization at the ABR."
        ],
        "answer": 2,
        "explanation": "A wildcard mask of 0.0.0.0 means 'match every bit exactly'. This tells OSPF to enable the routing process exclusively on the interface holding that exact IP address, regardless of its actual subnet mask."
      },
      {
        "id": "q22",
        "prompt": "An administrator attempts to configure an OSPF Virtual Link, but the configuration is rejected. The transit area specified in the command is Area 20, which was previously configured with the `area 20 stub` command. Why did this fail?",
        "options": [
          "Virtual Links require an IPsec tunnel when crossing a stub area.",
          "OSPF design rules strictly dictate that a transit area cannot be configured as a stub area.",
          "The ABR must have a loopback interface configured before crossing a stub area.",
          "Virtual Links can only transit Area 0."
        ],
        "answer": 1,
        "explanation": "A fundamental rule of OSPF is that transit areas used for Virtual Links cannot be stub, total stub, or NSSA areas. They must be standard areas capable of carrying Type 5 LSAs."
      },
      {
        "id": "q23",
        "prompt": "A router sends an OSPF Hello packet to a neighbor. The neighbor receives it and transitions the connection to the 'Init' state. What specific condition must be met for the neighbor to transition the adjacency to the 'Two-Way' state?",
        "options": [
          "The neighbor must receive an LSAck packet verifying the Hello.",
          "The neighbor must verify that the MTU matches.",
          "The neighbor must see its own Router-ID listed in the incoming Hello packet.",
          "The neighbor must win the DR election."
        ],
        "answer": 2,
        "explanation": "The 'Init' state means a Hello was received, but bidirectional communication is not confirmed. Once a router sees its own Router-ID in a neighbor's Hello packet, it knows the neighbor can hear it, and transitions to 'Two-Way'."
      }
    ]
  },
  {
    "id": "ospf-operation",
    "topicSlug": "routing",
    "group": "OSPF Operation",
    "title": "OSPF Operation Quiz",
    "questions": [
      {
        "id": "q1",
        "prompt": "If an OSPF Router-ID is not manually configured, what is the router's first fallback mechanism for selecting one?",
        "options": [
          "It uses the lowest IP address of any active physical interface.",
          "It uses the highest IP address configured on any loopback interface.",
          "It randomly generates a 32-bit ID.",
          "It uses the highest MAC address of its active physical interfaces."
        ],
        "answer": 1,
        "explanation": "If no manual Router-ID is specified, OSPF automatically selects the highest IP address assigned to a loopback interface. If no loopbacks exist, it falls back to the highest active physical interface IP."
      },
      {
        "id": "q2",
        "prompt": "A router has active physical interfaces at `192.168.100.1` and `10.1.1.1`, and a loopback interface at `2.2.2.2`. If OSPF is enabled without a manual Router-ID, what will the Router-ID become?",
        "options": [
          "2.2.2.2",
          "10.1.1.1",
          "192.168.100.1",
          "0.0.0.0"
        ],
        "answer": 0,
        "explanation": "Loopback interfaces always take priority over physical interfaces in OSPF automatic Router-ID selection, regardless of whether the physical IP address is numerically higher."
      },
      {
        "id": "q3",
        "prompt": "You manually configure the Router-ID using `router-id 1.1.1.1` on an active OSPF router that already established a Router-ID automatically. What additional step must you take for the new Router-ID to take effect?",
        "options": [
          "Execute the `clear ip ospf process` command in Privilege mode.",
          "Save the configuration using `write`.",
          "Shut down and bring back up all physical interfaces.",
          "Issue the `restart ospf routing` command."
        ],
        "answer": 0,
        "explanation": "The Router-ID election happens once and is non-preemptive. A new manual Router-ID will not take effect until the OSPF process is explicitly restarted using the `clear ip ospf process` command."
      },
      {
        "id": "q4",
        "prompt": "In OSPF terminology, what is the specific role of an Area Border Router (ABR)?",
        "options": [
          "It connects two completely different autonomous systems together.",
          "It connects a standard OSPF area to the Area 0 backbone.",
          "It performs the DR/BDR election on a broadcast segment.",
          "It acts as a gateway of last resort for stub areas."
        ],
        "answer": 1,
        "explanation": "An ABR (Area Border Router) is a router that has interfaces in multiple areas, functioning specifically to connect standard OSPF areas back to the Area 0 backbone."
      },
      {
        "id": "q5",
        "prompt": "Which type of OSPF router is responsible for connecting the OSPF domain to an external routing domain (such as EIGRP or the internet) and handling route redistribution?",
        "options": [
          "ABR (Area Border Router)",
          "DR (Designated Router)",
          "ASBR (Autonomous System Border Router)",
          "BDR (Backup Designated Router)"
        ],
        "answer": 2,
        "explanation": "An ASBR sits at the boundary of the OSPF autonomous system and a different routing domain, making it the router where redistribution configuration takes place."
      },
      {
        "id": "q6",
        "prompt": "Why does OSPF elect a Designated Router (DR) and Backup Designated Router (BDR) on Broadcast Multi-Access (BMA) networks like Ethernet?",
        "options": [
          "To provide a backup default gateway for PC clients.",
          "To encrypt OSPF updates across the local network.",
          "To enforce the split-horizon rule on the LAN.",
          "To prevent massive LSA flooding caused by every router forming a full mesh adjacency."
        ],
        "answer": 3,
        "explanation": "On a broadcast segment, a full mesh of adjacencies creates excessive LSA flooding. OSPF solves this by electing a DR and BDR; all other routers (DROthers) only form full adjacencies with those two."
      },
      {
        "id": "q7",
        "prompt": "When a DROther router needs to send a routing update, which multicast address does it use to ensure only the DR and BDR process the packet?",
        "options": [
          "224.0.0.5",
          "224.0.0.6",
          "224.0.0.9",
          "224.0.0.10"
        ],
        "answer": 1,
        "explanation": "DROther routers send their updates to the multicast address 224.0.0.6, which is explicitly listened to only by the Designated Router (DR) and Backup Designated Router (BDR)."
      },
      {
        "id": "q8",
        "prompt": "After receiving an update from a DROther, which multicast address does the Designated Router (DR) use to flood that update to the rest of the routers on the segment?",
        "options": [
          "224.0.0.5",
          "224.0.0.6",
          "224.0.0.9",
          "224.0.0.10"
        ],
        "answer": 0,
        "explanation": "The DR forwards updates back out to all other OSPF routers on the segment using the 'All OSPF Routers' multicast address, 224.0.0.5."
      },
      {
        "id": "q9",
        "prompt": "What is the primary criteria OSPF uses to elect the DR and BDR on a broadcast segment?",
        "options": [
          "The highest active loopback IP address.",
          "The lowest configured Router-ID.",
          "The highest OSPF interface priority.",
          "The highest interface bandwidth."
        ],
        "answer": 2,
        "explanation": "The very first criteria evaluated in a DR/BDR election is the OSPF interface priority (0-255). The router with the highest priority wins."
      },
      {
        "id": "q10",
        "prompt": "If multiple routers on an Ethernet segment are left with the default OSPF priority of 1, how does OSPF break the tie to elect the DR?",
        "options": [
          "The router with the highest Router-ID wins.",
          "The router with the lowest Router-ID wins.",
          "The router that booted up first automatically wins.",
          "The router with the highest MAC address wins."
        ],
        "answer": 0,
        "explanation": "If priorities tie (which is common, since the default is 1), OSPF uses the highest Router-ID as the tiebreaker to elect the DR."
      },
      {
        "id": "q11",
        "prompt": "You want to ensure that a low-end branch router never becomes the Designated Router on a shared LAN segment. Which interface configuration command accomplishes this?",
        "options": [
          "ip ospf priority 0",
          "ip ospf dr-disable",
          "ip ospf priority 255",
          "ospf election participate false"
        ],
        "answer": 0,
        "explanation": "Setting the OSPF priority to 0 completely removes a router from participating in the DR/BDR election, ensuring it will permanently remain a DROther."
      },
      {
        "id": "q12",
        "prompt": "What happens if a new router boots up on an OSPF broadcast segment with a priority of 255, but a DR and BDR have already been elected?",
        "options": [
          "The new router immediately preempts the current DR and takes over.",
          "The new router becomes the BDR, and the old BDR is demoted.",
          "The new router forces the segment to restart the OSPF process.",
          "The election is non-preemptive; the new router becomes a DROther until the DR or BDR fails."
        ],
        "answer": 3,
        "explanation": "OSPF DR/BDR elections are non-preemptive. Once a DR and BDR are established, a new router will not overthrow them, even if it has a vastly superior priority or Router-ID."
      },
      {
        "id": "q13",
        "prompt": "According to OSPF operation rules, which role is actually elected first on a broadcast multi-access network?",
        "options": [
          "The Designated Router (DR)",
          "The Backup Designated Router (BDR)",
          "The Area Border Router (ABR)",
          "The DROther"
        ],
        "answer": 1,
        "explanation": "During the election process, OSPF actually elects the Backup Designated Router (BDR) first, and then promotes a router to the Designated Router (DR) role."
      },
      {
        "id": "q14",
        "prompt": "If you execute `show ip ospf neighbor` and see a neighbor state of `FULL/DROTHER`, what does this indicate about the relationship?",
        "options": [
          "The local router is a DROther, but the neighbor is the DR.",
          "The neighbor is a DROther, and it has successfully formed a complete adjacency with the local router (which is likely a DR or BDR).",
          "The adjacency has failed and dropped to the Two-Way state.",
          "The network is a point-to-point link with no DR election."
        ],
        "answer": 1,
        "explanation": "The output describes the neighbor's role (DROTHER) and the state of the adjacency (FULL). A DROther only reaches FULL state with a DR or BDR."
      },
      {
        "id": "q15",
        "prompt": "What is the expected maximum OSPF adjacency state between two DROther routers on the same broadcast segment?",
        "options": [
          "Init",
          "ExStart",
          "Two-Way",
          "Full"
        ],
        "answer": 2,
        "explanation": "Two DROthers do not exchange full routing databases directly with each other. They stop progressing at the 'Two-Way' state, which is perfectly normal and expected."
      },
      {
        "id": "q16",
        "prompt": "You are troubleshooting an OSPF link connecting two routers via a direct serial cable. When you check the neighbor table, you see the state listed as `FULL/ -`. What does the hyphen (`-`) signify?",
        "options": [
          "The neighbor's Router-ID is currently missing.",
          "The OSPF process is currently stuck in the Loading phase.",
          "The link is a point-to-point network, so no DR/BDR election occurred.",
          "The neighbor has been configured with an OSPF priority of 0."
        ],
        "answer": 2,
        "explanation": "On point-to-point networks, there is no LSA flooding problem because there are only two routers. Therefore, OSPF skips the DR/BDR election entirely, leaving the role blank (`-`)."
      },
      {
        "id": "q17",
        "prompt": "Which of the following routing protocols explicitly utilizes the 'split-horizon' rule to prevent routing loops on a Broadcast Multi-Access (BMA) network, whereas OSPF does not?",
        "options": [
          "BGP and IS-IS",
          "EIGRP and RIP",
          "Static Routing and OSPFv3",
          "Only Link-State protocols"
        ],
        "answer": 1,
        "explanation": "Distance-vector protocols like RIP and EIGRP rely on split-horizon (never advertising a route back out the interface it was learned on). OSPF solves the LAN flooding issue using the DR/BDR mechanism instead."
      },
      {
        "id": "q18",
        "prompt": "If a network uses OSPF over an Ethernet switch, what determines which routers will participate in the initial DR/BDR election?",
        "options": [
          "Only routers that reach the 'Full' state.",
          "Any router that reaches at least the 'Two-Way' state during the initial wait period.",
          "Only routers manually configured with a priority greater than 100.",
          "Any router that successfully authenticates via MD5."
        ],
        "answer": 1,
        "explanation": "The election occurs during the Two-Way state. Any router that reaches bidirectional communication (Two-Way) before the Wait Timer expires is considered a candidate for the election."
      },
      {
        "id": "q19",
        "prompt": "Which command must be executed on a router interface to manually force its OSPF priority to 50?",
        "options": [
          "ospf priority 50",
          "ip ospf priority 50",
          "router ospf priority 50",
          "set priority 50 ospf"
        ],
        "answer": 1,
        "explanation": "The OSPF priority is an interface-level command, applied using `ip ospf priority <0-255>`."
      },
      {
        "id": "q20",
        "prompt": "In an OSPF network, router R1 is elected as the DR. Some time later, a network administrator changes R1's interface priority to 0. What immediately happens?",
        "options": [
          "Nothing happens until the OSPF process is manually cleared.",
          "R1 immediately loses its DR status because priority 0 makes it ineligible, forcing a new election.",
          "The BDR ignores the change because the election is strictly non-preemptive.",
          "R1 becomes the BDR, and the previous BDR is promoted to DR."
        ],
        "answer": 1,
        "explanation": "While standard OSPF elections are non-preemptive, changing an active DR or BDR's priority to 0 is an exception. Priority 0 means 'cannot participate', so the router instantly steps down, triggering a new election."
      },
      {
        "id": "q21",
        "prompt": "Two routers are connected back-to-back via an Ethernet cable. R1's interface is configured with the OSPF network type 'Point-to-Point', while R2's interface remains at the default 'Broadcast'. What is the resulting OSPF behavior?",
        "options": [
          "The routers will fail to reach the Two-Way state.",
          "The routers will constantly flap between the ExStart and Exchange states.",
          "The routers will form a FULL adjacency, but routes will not be installed in the routing table because the network types mismatch.",
          "The routers will negotiate and automatically fall back to the Broadcast network type."
        ],
        "answer": 2,
        "explanation": "This is a classic OSPF trap. A mismatch between Broadcast and P2P network types still allows timers (if adjusted to match) to establish a FULL adjacency. However, because they generate different LSA types (Network LSA vs Router LSA links), the SPF algorithm cannot resolve the topology, and routes are not installed."
      },
      {
        "id": "q22",
        "prompt": "When an engineer configures `router-id 4.4.4.4` on a router that has already established OSPF adjacencies using the automatic ID `192.168.1.1`, what message or action occurs immediately?",
        "options": [
          "All adjacencies drop instantly and reform with the new ID.",
          "The router logs a warning that the OSPF process must be cleared for the change to take effect.",
          "The router sends a specialized LSA to inform neighbors of the ID change.",
          "The router immediately changes the ID but keeps current adjacencies alive."
        ],
        "answer": 1,
        "explanation": "The Cisco IOS immediately prompts the user with a console message stating that `clear ip ospf process` must be executed before the new Router-ID will be actively used."
      },
      {
        "id": "q23",
        "prompt": "Why is it considered a best practice to use a `/32` subnet mask when creating a loopback interface intended to serve as an OSPF Router-ID?",
        "options": [
          "Because OSPF will refuse to use a loopback interface if it has a subnet mask larger than /32.",
          "Because loopback interfaces do not support standard classful or classless subnet masks.",
          "To prevent OSPF from attempting to perform a DR/BDR election on the loopback itself.",
          "To preserve IP address space, since a loopback connects to no physical devices, and OSPF advertises loopbacks as /32 host routes by default anyway."
        ],
        "answer": 3,
        "explanation": "Since a loopback has no physical link, assigning it a /24 wastes 253 IP addresses. Furthermore, regardless of the configured mask, OSPF defaults to advertising loopback interfaces as /32 host routes."
      }
    ]
  },
  {
    "id": "ospf-advanced",
    "topicSlug": "routing",
    "group": "OSPF Advanced",
    "title": "OSPF Advanced Quiz",
    "questions": [
      {
        "id": "q1",
        "prompt": "On a standard broadcast network segment, what are the default values for the OSPF Hello and Dead intervals?",
        "options": [
          "Hello 5 seconds, Dead 15 seconds",
          "Hello 10 seconds, Dead 40 seconds",
          "Hello 30 seconds, Dead 120 seconds",
          "Hello 60 seconds, Dead 180 seconds"
        ],
        "answer": 1,
        "explanation": "By default on broadcast and point-to-point links, OSPF sends a Hello packet every 10 seconds and waits 40 seconds before declaring a silent neighbor dead."
      },
      {
        "id": "q2",
        "prompt": "OSPF maintains a strict mathematical ratio between its Hello timer and its Dead timer. What is this default ratio?",
        "options": [
          "1:2",
          "1:3",
          "1:4",
          "1:5"
        ],
        "answer": 2,
        "explanation": "OSPF uses a 1:4 ratio. The Dead timer is always four times the length of the Hello interval by default (e.g., 10s and 40s)."
      },
      {
        "id": "q3",
        "prompt": "Two OSPF routers are connected to the same switch. R1 is configured with a Hello interval of 10s, while R2 is manually configured with a Hello interval of 5s. What is the result?",
        "options": [
          "The routers will dynamically negotiate to use the lowest timer (5s).",
          "The routers will form an adjacency but log continuous warning messages.",
          "The routers will completely fail to form an OSPF adjacency.",
          "The Designated Router (DR) will force R2 to adopt the 10s timer."
        ],
        "answer": 2,
        "explanation": "Matching OSPF timers is a strict neighborship condition. If the Hello or Dead intervals do not match exactly, the routers will ignore each other's Hello packets and no adjacency will form."
      },
      {
        "id": "q4",
        "prompt": "Which configuration command correctly changes the OSPF Hello timer to 5 seconds on a specific interface?",
        "options": [
          "ip ospf hello-interval 5",
          "ospf timer hello 5",
          "timers basic 5 20",
          "router ospf hello 5"
        ],
        "answer": 0,
        "explanation": "OSPF timers are modified at the interface level using the `ip ospf hello-interval <seconds>` command."
      },
      {
        "id": "q5",
        "prompt": "When OSPF performs a DR/BDR election on a Broadcast Multi-Access network, which two criteria are used to determine the winner, in correct order of evaluation?",
        "options": [
          "Highest Router-ID, then highest Priority",
          "Lowest Priority, then lowest Router-ID",
          "Highest Priority, then highest Router-ID",
          "Lowest Router-ID, then highest Priority"
        ],
        "answer": 2,
        "explanation": "OSPF first compares interface Priority (0-255). If there is a tie (e.g., both have the default priority of 1), it uses the highest Router-ID as the tiebreaker."
      },
      {
        "id": "q6",
        "prompt": "What is the specific effect of configuring `ip ospf priority 0` on a router's interface?",
        "options": [
          "It makes the router the absolute highest candidate for Designated Router.",
          "It resets the OSPF process on that specific interface.",
          "It forces the router to permanently remain a DROther and never participate in the election.",
          "It disables OSPF routing completely on that interface."
        ],
        "answer": 2,
        "explanation": "A priority of 0 explicitly removes the router from the DR/BDR election process, ensuring it will never assume the DR or BDR role."
      },
      {
        "id": "q7",
        "prompt": "If an administrator does not manually configure OSPF interface priorities, what default priority value is used by all routers during the DR/BDR election?",
        "options": [
          "0",
          "1",
          "100",
          "255"
        ],
        "answer": 1,
        "explanation": "The default OSPF priority on all broadcast interfaces is 1, which is why DR/BDR elections almost always fall back to the Router-ID tiebreaker."
      },
      {
        "id": "q8",
        "prompt": "R1 is currently the active Designated Router (DR) for a LAN segment. R2, a newly installed router, boots up with an OSPF priority of 255. What happens immediately to the DR role?",
        "options": [
          "R2 immediately preempts R1 and becomes the new DR.",
          "R1 remains the DR, because the OSPF DR/BDR election is strictly non-preemptive.",
          "R1 and R2 both act as DRs and load-balance the LSA updates.",
          "The OSPF process crashes and re-initiates the Two-Way state across the segment."
        ],
        "answer": 1,
        "explanation": "OSPF DR/BDR elections are non-preemptive. Once a DR is elected, it retains the role until it fails or its OSPF process is restarted, regardless of a new router joining with a superior priority."
      },
      {
        "id": "q9",
        "prompt": "According to the internal mechanics of the OSPF DR/BDR election process, which role is actually elected first?",
        "options": [
          "The Designated Router (DR)",
          "The Backup Designated Router (BDR)",
          "The DROther",
          "The Area Border Router (ABR)"
        ],
        "answer": 1,
        "explanation": "During the election sequence, routers technically elect the Backup Designated Router (BDR) first. If there is no existing DR, the newly elected BDR is immediately promoted to DR, and a new BDR election takes place."
      },
      {
        "id": "q10",
        "prompt": "An administrator manually configures a new Router-ID using the `router-id 1.1.1.1` command on an active OSPF router. What additional action must be taken for this new ID to become actively used?",
        "options": [
          "Execute `write memory` to save the configuration.",
          "Wait for the Hello timer to expire.",
          "Execute `clear ip ospf process`.",
          "Shut down and re-enable the physical interface."
        ],
        "answer": 2,
        "explanation": "Because the Router-ID election only happens once at startup, any manual changes require restarting the OSPF routing process using the `clear ip ospf process` command."
      },
      {
        "id": "q11",
        "prompt": "Which interface-level command allows an administrator to explicitly define the OSPF cost of a link, completely bypassing the standard mathematical calculation?",
        "options": [
          "ip ospf cost <value>",
          "ospf metric <value>",
          "bandwidth <value>",
          "auto-cost <value>"
        ],
        "answer": 0,
        "explanation": "The `ip ospf cost <value>` command hardcodes the cost metric for that specific interface, which is useful for manual path manipulation without affecting QoS bandwidth parameters."
      },
      {
        "id": "q12",
        "prompt": "When analyzing the OSPF topology table, how does the protocol ultimately decide which path becomes the 'best path' installed in the routing table?",
        "options": [
          "The path with the highest cumulative bandwidth.",
          "The path with the lowest cumulative cost.",
          "The path with the highest Router-ID.",
          "The path traversing the fewest number of hops."
        ],
        "answer": 1,
        "explanation": "In OSPF, lower is better. The router calculates the cost of every link along a route and selects the path with the lowest total cumulative cost."
      },
      {
        "id": "q13",
        "prompt": "Using OSPF's default reference bandwidth of 100 Mbps, what calculated cost value is assigned to a GigabitEthernet (1 Gbps) interface?",
        "options": [
          "0.1",
          "1",
          "10",
          "100"
        ],
        "answer": 1,
        "explanation": "The formula is 100 / 1000 = 0.1. However, OSPF cannot use fractional costs and rounds any value less than 1 up to 1. This causes both FastEthernet and GigabitEthernet to appear equal."
      },
      {
        "id": "q14",
        "prompt": "An administrator wants to ensure that OSPF correctly differentiates between FastEthernet and GigabitEthernet links. Which command correctly adjusts the reference bandwidth to 1000 Mbps?",
        "options": [
          "ip ospf reference-bandwidth 1000",
          "ospf cost-reference 1000",
          "auto-cost reference-bandwidth 1000",
          "bandwidth-reference 1000"
        ],
        "answer": 2,
        "explanation": "The `auto-cost reference-bandwidth <Mbps>` command is issued in router configuration mode to change the numerator of the OSPF cost calculation."
      },
      {
        "id": "q15",
        "prompt": "What is a critical network-wide rule when altering the OSPF `auto-cost reference-bandwidth`?",
        "options": [
          "It must be configured identically on every single router within the OSPF domain.",
          "It must be applied strictly to Area Border Routers (ABRs).",
          "It must only be used if IPv6 (OSPFv3) is actively routing.",
          "It must be an exact multiple of the interface's MTU size."
        ],
        "answer": 0,
        "explanation": "If routers in the same network use different reference bandwidths, they will calculate path costs differently, leading to sub-optimal routing, asymmetric traffic flows, or routing loops."
      },
      {
        "id": "q16",
        "prompt": "What is the exact mathematical formula OSPF uses to dynamically calculate the cost of an interface?",
        "options": [
          "Interface Bandwidth / Reference Bandwidth",
          "Reference Bandwidth / Interface Bandwidth",
          "Reference Bandwidth * 10 / Delay",
          "10^7 / Interface Bandwidth"
        ],
        "answer": 1,
        "explanation": "OSPF divides the Reference Bandwidth (default 100 Mbps) by the configured Interface Bandwidth."
      },
      {
        "id": "q17",
        "prompt": "Router A and Router B connect via Ethernet with default OSPF priorities. Router A has a physical IP of `192.168.1.1` and a loopback IP of `10.1.1.1`. Router B has a physical IP of `192.168.2.2` and no loopback. Who wins the DR election?",
        "options": [
          "Router A, because loopback IPs always automatically win DR elections.",
          "Router A, because 192.168.1.1 is numerically lower than 192.168.2.2.",
          "Router B, because its active physical IP (192.168.2.2) is numerically higher than Router A's active loopback (10.1.1.1).",
          "Router B, because routers without loopbacks are preferred in elections."
        ],
        "answer": 2,
        "explanation": "The tiebreaker is the highest Router-ID. Router A's Router-ID is 10.1.1.1 (the loopback). Router B's Router-ID is 192.168.2.2 (its highest physical IP). Because 192.168.2.2 is mathematically higher than 10.1.1.1, Router B wins."
      },
      {
        "id": "q18",
        "prompt": "In which Cisco CLI configuration modes are the `ip ospf cost <value>` and `auto-cost reference-bandwidth <value>` commands entered, respectively?",
        "options": [
          "Both are entered in Global Configuration mode.",
          "Both are entered in Router Configuration mode.",
          "Interface Configuration mode and Router Configuration mode.",
          "Router Configuration mode and Interface Configuration mode."
        ],
        "answer": 2,
        "explanation": "The `ip ospf cost` command modifies a specific link, so it goes under the interface. The `auto-cost reference-bandwidth` command affects the entire OSPF process, so it goes under the `router ospf` configuration mode."
      },
      {
        "id": "q19",
        "prompt": "An engineer configures `ip ospf cost 50` on an interface. Later, they modify the interface's actual bandwidth using the `bandwidth 10000` command. What is the resulting OSPF cost of the interface?",
        "options": [
          "10",
          "50",
          "1",
          "100"
        ],
        "answer": 1,
        "explanation": "The `ip ospf cost` command statically overrides the dynamic calculation. Changing the underlying interface bandwidth afterward will not alter the hardcoded OSPF cost of 50."
      },
      {
        "id": "q20",
        "prompt": "On standard Cisco IOS, if an administrator changes the OSPF Hello interval on an interface from 10 to 5 seconds using `ip ospf hello-interval 5`, what happens to the Dead interval if it is not manually changed?",
        "options": [
          "It remains at the default 40 seconds, causing a ratio mismatch.",
          "It automatically adjusts to 20 seconds to maintain the 1:4 ratio.",
          "It automatically drops to 15 seconds to emulate EIGRP behavior.",
          "The router rejects the command until the dead-interval is configured simultaneously."
        ],
        "answer": 1,
        "explanation": "Cisco IOS is designed to automatically adjust the Dead interval to exactly four times the configured Hello interval, ensuring the 1:4 ratio is maintained to prevent accidental neighborship drops."
      },
      {
        "id": "q21",
        "prompt": "R1 is the active DR and R2 is the active BDR on a LAN segment. R1 suffers a power failure and goes offline, so R2 is promoted to DR. Five minutes later, R1 boots back up. What OSPF role does R1 assume upon rejoining the segment?",
        "options": [
          "Designated Router (DR)",
          "Backup Designated Router (BDR)",
          "DROther",
          "Area Border Router (ABR)"
        ],
        "answer": 1,
        "explanation": "Because DR/BDR elections are non-preemptive, R2 remains the DR even when R1 returns. R1 boots up, accepts R2 as the DR, and takes the vacant BDR role."
      }
    ]
  },
  {
    "id": "redistribution",
    "topicSlug": "routing",
    "group": "Redistribution",
    "title": "Route Redistribution Quiz",
    "questions": [
      {
        "id": "q1",
        "prompt": "Which specific router role is required to perform route redistribution between two different routing domains, such as OSPF and EIGRP?",
        "options": [
          "Area Border Router (ABR)",
          "Designated Router (DR)",
          "Autonomous System Border Router (ASBR)",
          "Provider Edge Router (PE)"
        ],
        "answer": 2,
        "explanation": "An ASBR (Autonomous System Border Router) sits at the boundary between two different autonomous systems or routing domains, making it the exact location where redistribution is configured."
      },
      {
        "id": "q2",
        "prompt": "When redistributing routes from one OSPF process into another OSPF process, which keyword is critical to include so that classless (VLSM) networks are successfully redistributed?",
        "options": [
          "classless",
          "subnets",
          "metric-type 1",
          "auto-summary"
        ],
        "answer": 1,
        "explanation": "The `subnets` keyword forces OSPF to redistribute subnetted (classless) networks. Without it, OSPF will only redistribute major classful networks."
      },
      {
        "id": "q3",
        "prompt": "Why is it NOT necessary to manually define a seed metric when redistributing routes from EIGRP AS 100 into EIGRP AS 200?",
        "options": [
          "Because EIGRP automatically summarizes all routes between autonomous systems.",
          "Because both processes are EIGRP, meaning their metrics are fully compatible and carried across automatically.",
          "Because EIGRP strictly uses hop count, which resets to 0 at the AS boundary.",
          "Because EIGRP AS 200 uses the bandwidth of its own interfaces to override the incoming metric."
        ],
        "answer": 1,
        "explanation": "When redistributing between two processes of the exact same protocol (like EIGRP to EIGRP), the metric formulas match, so the detailed metric parameters transfer seamlessly."
      },
      {
        "id": "q4",
        "prompt": "Why MUST an administrator supply manual metric parameters when redistributing OSPF routes into an EIGRP domain?",
        "options": [
          "Because OSPF uses cost based on bandwidth, while EIGRP uses a composite metric requiring bandwidth, delay, reliability, load, and MTU.",
          "Because OSPF routes lack a subnet mask, which EIGRP requires.",
          "Because EIGRP only accepts routes with an Administrative Distance of 90.",
          "Because OSPF limits hop counts to 15, while EIGRP supports up to 255."
        ],
        "answer": 0,
        "explanation": "OSPF and EIGRP calculate metrics completely differently. EIGRP cannot translate OSPF's single 'cost' value into its complex 5-vector composite metric without manual input."
      },
      {
        "id": "q5",
        "prompt": "Which command successfully redistributes EIGRP AS 200 routes into OSPF Process 100 while ensuring all subnetted networks are included?",
        "options": [
          "redistribute eigrp 200",
          "redistribute eigrp 200 subnets",
          "redistribute ospf 100 subnets",
          "ip route eigrp 200 ospf 100"
        ],
        "answer": 1,
        "explanation": "This command must be entered under the `router ospf 100` process. It points to the source protocol (`eigrp 200`) and includes the `subnets` keyword to ensure VLSM networks are injected."
      },
      {
        "id": "q6",
        "prompt": "An administrator is configuring `redistribute ospf 100 metric 10000 100 255 1 1500` under the EIGRP routing process. What specific metric component does the `255` represent?",
        "options": [
          "Bandwidth",
          "Delay",
          "Reliability",
          "MTU"
        ],
        "answer": 2,
        "explanation": "The order of EIGRP metric parameters is Bandwidth, Delay, Reliability, Load, MTU. The `255` indicates maximum reliability."
      },
      {
        "id": "q7",
        "prompt": "In the command `redistribute ospf 100 metric 10000 100 255 1 1500`, what does the `1` represent?",
        "options": [
          "Load",
          "Delay",
          "Administrative Distance",
          "Hop Count"
        ],
        "answer": 0,
        "explanation": "The fourth value in the command syntax is Load. A value of 1 represents the lowest (best) possible load on the link."
      },
      {
        "id": "q8",
        "prompt": "In the command `redistribute ospf 100 metric 10000 100 255 1 1500`, what happens to the MTU value (1500) within the EIGRP domain?",
        "options": [
          "It is the primary tiebreaker if Bandwidth and Delay are identical.",
          "It is actively used to calculate the Feasible Distance.",
          "It is ignored completely and not carried in the update packet.",
          "It is carried in the routing update but is NOT used in the default metric calculation."
        ],
        "answer": 3,
        "explanation": "EIGRP carries the MTU value in its update packets for path tracking, but the default K-values (K5=0) dictate that MTU is completely ignored during the actual metric calculation."
      },
      {
        "id": "q9",
        "prompt": "If you are configuring a router to take routes learned from OSPF and inject them into EIGRP, which configuration mode must you be in when you type the `redistribute` command?",
        "options": [
          "Global configuration mode",
          "Router OSPF configuration mode (`router ospf <pid>`)",
          "Router EIGRP configuration mode (`router eigrp <as>`)",
          "Interface configuration mode on the boundary link"
        ],
        "answer": 2,
        "explanation": "Redistribution is configured in the destination routing protocol. To inject routes INTO EIGRP, you must execute the command under the `router eigrp <as>` process."
      },
      {
        "id": "q10",
        "prompt": "An administrator redistributes EIGRP into OSPF. However, users complain that several specific department VLANs are unreachable, while main summarized networks work fine. What is the most likely configuration mistake?",
        "options": [
          "The administrator forgot the `subnets` keyword.",
          "The administrator used the wrong EIGRP AS number.",
          "The OSPF reference bandwidth is mismatched.",
          "The EIGRP internal AD of 90 is overriding OSPF."
        ],
        "answer": 0,
        "explanation": "If the `subnets` keyword is omitted when redistributing into OSPF, only major classful networks are redistributed. All classless, subnetted department VLANs are filtered out."
      },
      {
        "id": "q11",
        "prompt": "Which verification command allows an engineer to see a high-level summary of active routing processes and confirm which protocols are actively being redistributed?",
        "options": [
          "show ip route",
          "show ip protocols",
          "show ip ospf neighbor",
          "show ip eigrp topology"
        ],
        "answer": 1,
        "explanation": "`show ip protocols` provides an excellent overview of the routing protocols running on the device, including K-values, AS numbers, and explicitly listed redistribution settings."
      },
      {
        "id": "q12",
        "prompt": "When OSPF routes are successfully redistributed into EIGRP, how will they appear in the routing tables of other EIGRP routers, and what will their Administrative Distance (AD) be?",
        "options": [
          "Internal routes (D) with an AD of 90",
          "External routes (EX) with an AD of 170",
          "External routes (E2) with an AD of 110",
          "Summarized routes (Summ) with an AD of 5"
        ],
        "answer": 1,
        "explanation": "Routes brought into EIGRP from an outside source via redistribution are marked as External (EX) and are assigned a highly untrusted AD of 170."
      },
      {
        "id": "q13",
        "prompt": "What happens if a network engineer attempts to redistribute OSPF into EIGRP but totally forgets to include the `metric` parameters?",
        "options": [
          "EIGRP defaults to a metric of 0, making them the most preferred routes.",
          "EIGRP automatically borrows the interface bandwidth and delay of the ASBR's egress port.",
          "EIGRP assigns them an infinite metric, meaning the routes will be considered unreachable and will not be installed.",
          "EIGRP prompts the engineer with a CLI wizard to input the values."
        ],
        "answer": 2,
        "explanation": "EIGRP uses an 'infinite' seed metric for routes redistributed from other IGPs. Without manually defining a seed metric, the routes are considered infinitely far away and will fail to propagate."
      },
      {
        "id": "q14",
        "prompt": "When an ASBR redistributes EIGRP routes into OSPF, which specific Link-State Advertisement (LSA) type does the ASBR generate to flood these external routes across the OSPF domain?",
        "options": [
          "Type 1 Router LSA",
          "Type 3 Summary LSA",
          "Type 4 ASBR Summary LSA",
          "Type 5 External LSA"
        ],
        "answer": 3,
        "explanation": "An ASBR generates Type 5 External LSAs to represent routes learned from an external routing domain (like EIGRP) and floods them throughout the OSPF autonomous system."
      },
      {
        "id": "q15",
        "prompt": "If EIGRP routes are redistributed into OSPF, how do they normally appear in the OSPF routing table by default?",
        "options": [
          "As [O] Intra-area routes",
          "As [O IA] Inter-area routes",
          "As [E2] External Type 2 routes",
          "As [D EX] EIGRP External routes"
        ],
        "answer": 2,
        "explanation": "By default, routes redistributed into OSPF are imported as Type 2 External (E2) routes, which do not increment internal link costs as they propagate."
      },
      {
        "id": "q16",
        "prompt": "What is a major risk when configuring 'mutual redistribution' (redistributing OSPF into EIGRP, and simultaneously EIGRP into OSPF) at multiple boundary routers without applying route tags or filtering?",
        "options": [
          "The MTU on the connecting interfaces will dynamically decrease.",
          "Routing loops and suboptimal routing can occur due to Administrative Distance confusion.",
          "The routers will automatically shut down the boundary interfaces to protect the CPU.",
          "EIGRP will convert the OSPF backbone Area 0 into a Stub area."
        ],
        "answer": 1,
        "explanation": "Mutual redistribution at multiple points is notoriously dangerous. Because OSPF (AD 110) beats EIGRP External (AD 170), an EIGRP router might prefer an external path back into its own domain over its own native routes, causing severe routing loops."
      },
      {
        "id": "q17",
        "prompt": "Which of the following EIGRP metric components is technically configured in 'tens of microseconds' when applying the redistribution command?",
        "options": [
          "Bandwidth",
          "Reliability",
          "Delay",
          "Load"
        ],
        "answer": 2,
        "explanation": "In the `redistribute` and `default-metric` commands, the delay parameter is input in tens of microseconds. For example, entering `100` equates to 1000 microseconds of delay."
      },
      {
        "id": "q18",
        "prompt": "When redistributing from another IGP (like EIGRP or RIP) into OSPF, what default 'seed cost' does OSPF assign to the external routes if the administrator does not manually specify a metric?",
        "options": [
          "1",
          "10",
          "20",
          "Infinite"
        ],
        "answer": 2,
        "explanation": "Unlike EIGRP (which defaults to infinite), OSPF automatically assigns a default seed metric of 20 to all redistributed external routes (except BGP, which gets a default of 1)."
      },
      {
        "id": "q19",
        "prompt": "An ASBR has `redistribute ospf 100 metric 10000 100 255 1 1500` applied under its EIGRP configuration. Why is the bandwidth (10000) and delay (100) critical for EIGRP's DUAL algorithm?",
        "options": [
          "They are the only two values actually utilized by default (K1 and K3) to calculate the Feasible Distance.",
          "They define the maximum number of hops the redistributed route can take.",
          "They force EIGRP to override OSPF's internal DR/BDR election.",
          "They determine the Administrative Distance assigned to the external route."
        ],
        "answer": 0,
        "explanation": "Because EIGRP uses K1 (Bandwidth) and K3 (Delay) by default to calculate path metrics, supplying these two values allows DUAL to properly map the incoming OSPF route to an EIGRP metric."
      },
      {
        "id": "q20",
        "prompt": "To check if an OSPF router successfully imported an EIGRP route into its link-state database as an external LSA, which command is most precise?",
        "options": [
          "show ip eigrp topology",
          "show ip ospf database",
          "show run | section redistribute",
          "show ip ospf neighbor"
        ],
        "answer": 1,
        "explanation": "The `show ip ospf database` command allows you to view all LSAs currently held by the router, including the Type 5 External LSAs generated by redistribution."
      },
      {
        "id": "q21",
        "prompt": "If you view the routing table of an internal EIGRP router and see a route marked `D EX`, what does this explicitly confirm?",
        "options": [
          "The route is experiencing high Delay and is Exhausted.",
          "The route is actively experiencing an equal-cost load-balancing Exception.",
          "The route originated in a different routing protocol and was redistributed into EIGRP.",
          "The route is an internal EIGRP route currently in the Active execution state."
        ],
        "answer": 2,
        "explanation": "`D EX` stands for EIGRP External. It confirms that an ASBR brought this route into the EIGRP domain from another source, like OSPF or a static route."
      },
      {
        "id": "q22",
        "prompt": "When configuring redistribution on an ASBR to pass routes between OSPF 10 and OSPF 20, why might an administrator do this instead of just merging them into a single process?",
        "options": [
          "To allow OSPF to utilize unequal-cost load balancing via variance.",
          "To segment large routing domains, isolate topology changes, and keep LSDB sizes manageable.",
          "To automatically convert OSPF into a distance-vector protocol.",
          "To bypass the requirement of connecting every area to Area 0."
        ],
        "answer": 1,
        "explanation": "Running multiple OSPF processes and redistributing between them is a common design to isolate distinct routing domains (like after a company merger), preventing LSA floods in one domain from impacting the other."
      }
    ]
  },
  {
    "id": "packet-flow-final",
    "topicSlug": "packet-flow",
    "final": true,
    "title": "Packet Flow Quiz",
    "questions": [
      {
        "id": "q1",
        "prompt": "When PC1 prepares to send data to PC2, what is the specific purpose of the initial 'AND' operation?",
        "options": [
          "To calculate the shortest path to the default gateway.",
          "To determine if the destination IP is in the same local network or a remote network.",
          "To discover the MAC address of PC2.",
          "To verify the integrity of the data payload."
        ],
        "answer": 1,
        "explanation": "The AND operation allows the source device to mathematically check if the target IP resides on its own local subnet or if the packet must be sent to a router."
      },
      {
        "id": "q2",
        "prompt": "How does a host mathematically perform the AND operation to determine the destination network?",
        "options": [
          "By combining its own IP address with the destination MAC address.",
          "By multiplying the destination IP address by the default gateway IP.",
          "By subtracting its own subnet mask from 255.255.255.255.",
          "By combining the destination IP address with its own subnet mask in binary."
        ],
        "answer": 3,
        "explanation": "The host aligns the destination IP address and its own subnet mask in binary, resulting in the network address of the destination. If this matches the host's own network address, the destination is local."
      },
      {
        "id": "q3",
        "prompt": "Which of the following represents the Layer 2 (MAC) broadcast address used during an ARP request?",
        "options": [
          "255.255.255.255",
          "0.0.0.0",
          "ffff.ffff.ffff",
          "01:00:5e:00:00:00"
        ],
        "answer": 2,
        "explanation": "The MAC address `ffff.ffff.ffff` is the Layer 2 broadcast address, which forces the switch to flood the frame out to all connected devices."
      },
      {
        "id": "q4",
        "prompt": "What is the standard Layer 3 broadcast address used in IPv4 networks?",
        "options": [
          "255.255.255.255",
          "ffff.ffff.ffff",
          "127.0.0.1",
          "0.0.0.0"
        ],
        "answer": 0,
        "explanation": "The IP address `255.255.255.255` acts as the universal Layer 3 broadcast address for a local network."
      },
      {
        "id": "q5",
        "prompt": "When a switch receives an initial ARP request frame from PC1 on port 0/0, what does it learn and store in its MAC address table?",
        "options": [
          "The destination IP address.",
          "The source MAC address of PC1.",
          "The destination MAC address (`ffff.ffff.ffff`).",
          "The source IP address of PC1."
        ],
        "answer": 1,
        "explanation": "Switches build their MAC address tables by looking at the source MAC address of incoming frames and mapping it to the port the frame arrived on."
      },
      {
        "id": "q6",
        "prompt": "How does a standard network switch handle an incoming frame destined for the MAC address `ffff.ffff.ffff`?",
        "options": [
          "It floods the frame out of all other active ports except the incoming port.",
          "It drops the frame immediately for security.",
          "It routes the frame to the default gateway.",
          "It sends an ARP reply back to the sender."
        ],
        "answer": 0,
        "explanation": "Because `ffff.ffff.ffff` is the broadcast address, the switch must flood it everywhere (except the port it arrived on) to ensure the intended target receives it."
      },
      {
        "id": "q7",
        "prompt": "How does PC2 properly respond to an ARP request from PC1?",
        "options": [
          "With an ICMP Echo Reply.",
          "With a broadcast ARP reply to all hosts.",
          "With an ARP request of its own to verify PC1's identity.",
          "With a unicast ARP reply directed specifically to PC1's MAC address."
        ],
        "answer": 3,
        "explanation": "Because the ARP request included PC1's source MAC address, PC2 learns it and can send the ARP reply directly back to PC1 via a unicast frame."
      },
      {
        "id": "q8",
        "prompt": "When a packet flows between different networks across multiple routers, which 'golden rule' of addressing applies?",
        "options": [
          "Both IP and MAC addresses change at every router hop.",
          "IP addresses change at every hop, but MAC addresses stay the same end-to-end.",
          "IP addresses stay the same end-to-end, but MAC addresses change at every hop.",
          "Both IP and MAC addresses stay the same end-to-end."
        ],
        "answer": 2,
        "explanation": "Logical IP addresses track the original source and final destination, while physical MAC addresses are stripped and rebuilt by each router to move the frame across the local data link."
      },
      {
        "id": "q9",
        "prompt": "PC1 (192.168.1.1) wants to ping remote PC3 (192.168.2.1). Whose MAC address does PC1 target in its initial ARP request?",
        "options": [
          "The MAC address of PC3 directly.",
          "The MAC address of the destination switch.",
          "The MAC address of its own default gateway.",
          "It does not use ARP for remote networks."
        ],
        "answer": 2,
        "explanation": "Because PC1 knows PC3 is on a different network, Layer 2 Ethernet cannot reach it directly. PC1 must send the frame to its default gateway, so it ARPs for the gateway's MAC address."
      },
      {
        "id": "q10",
        "prompt": "What is the first action a router takes when it receives an incoming frame destined for its own MAC address?",
        "options": [
          "It removes the MAC header and reads the destination IP address to perform a route lookup.",
          "It modifies the destination IP address to match the next hop.",
          "It forwards the frame exactly as it was received.",
          "It sends an ICMP echo reply back to the sender."
        ],
        "answer": 0,
        "explanation": "The router accepts the frame, strips away the Layer 2 Ethernet header, and inspects the Layer 3 IP packet inside to determine where to route the traffic."
      },
      {
        "id": "q11",
        "prompt": "After R1 determines that a packet must be forwarded to R2 (next-hop 192.168.3.2) to reach PC3, what does R1 use as the target in its ARP request?",
        "options": [
          "The IP address of PC3.",
          "The MAC address of PC1.",
          "The IP address of the destination switch.",
          "The IP address of R2."
        ],
        "answer": 3,
        "explanation": "R1 must build a new Ethernet frame to reach R2. Since R2 is the next hop on the directly connected 3.0 network, R1 sends an ARP request for R2's IP address (192.168.3.2)."
      },
      {
        "id": "q12",
        "prompt": "In a topology where PC1 pings PC3 across two intermediate routers (R1 and R2), how many total ARP requests are generated on the forward path, assuming all ARP caches are initially empty?",
        "options": [
          "1",
          "2",
          "3",
          "4"
        ],
        "answer": 2,
        "explanation": "Three ARPs occur: PC1 ARPs for the gateway (R1), R1 ARPs for the next hop (R2), and R2 ARPs for the final destination (PC3)."
      },
      {
        "id": "q13",
        "prompt": "What happens to the Time To Live (TTL) value of a packet as it travels from PC1 to PC3 through intermediate routers?",
        "options": [
          "It is reduced by 1 at every router hop.",
          "It remains unchanged end-to-end.",
          "It increases by 1 at every switch hop.",
          "It is reduced by 1 only at the final destination."
        ],
        "answer": 0,
        "explanation": "Every time a router processes and forwards an IP packet, it decrements the TTL value by 1. This prevents packets from circulating forever in a routing loop."
      },
      {
        "id": "q14",
        "prompt": "When PC3 sends an echo reply back to PC1 along the exact same path, why are zero ARP requests generated?",
        "options": [
          "Because echo replies bypass the Data Link layer.",
          "Because the forward path already populated the ARP caches of all devices.",
          "Because ARP is only used for ICMP echo requests, not replies.",
          "Because the routers use Proxy ARP for all return traffic."
        ],
        "answer": 1,
        "explanation": "During the forward path, every device learned the MAC addresses of its neighbors from the incoming frames and ARP replies, so their caches are fully populated for the return trip."
      },
      {
        "id": "q15",
        "prompt": "On the reply path, PC3 (192.168.2.1) sends a packet back to PC1 (192.168.1.1). What are the destination IP and destination MAC on the frame leaving PC3?",
        "options": [
          "Dest IP: 192.168.1.1, Dest MAC: PC1's MAC",
          "Dest IP: Gateway's IP, Dest MAC: Gateway's MAC",
          "Dest IP: 192.168.1.1, Dest MAC: Gateway's MAC",
          "Dest IP: Gateway's IP, Dest MAC: PC1's MAC"
        ],
        "answer": 2,
        "explanation": "The destination IP stays the same end-to-end (PC1: 192.168.1.1). Because PC1 is remote, the destination MAC address must be the local default gateway's MAC."
      },
      {
        "id": "q16",
        "prompt": "During the reply path, SW2 receives a unicast frame from PC3 destined for the gateway's MAC address. How does SW2 handle this frame?",
        "options": [
          "It floods the frame because it is return traffic.",
          "It drops the frame if it didn't initiate the session.",
          "It sends the frame out of all ports connecting to routers.",
          "It checks its MAC table, finds the gateway's MAC, and forwards it only out of that specific port."
        ],
        "answer": 3,
        "explanation": "Because SW2 already learned the gateway's MAC address on port 0/0 during the forward path, it can efficiently unicast the frame directly out of port 0/0."
      },
      {
        "id": "q17",
        "prompt": "What does the acronym PDU stand for in networking?",
        "options": [
          "Protocol Data Unit",
          "Packet Data Unit",
          "Physical Device Unit",
          "Primary Data Unit"
        ],
        "answer": 0,
        "explanation": "A Protocol Data Unit (PDU) is the generic term for the specific chunk of data processed at any single layer of the OSI model."
      },
      {
        "id": "q18",
        "prompt": "What is the correct Protocol Data Unit (PDU) name for data processed at Layer 4 (Transport layer)?",
        "options": [
          "Bits",
          "Frame",
          "Segment or Datagram",
          "Packet"
        ],
        "answer": 2,
        "explanation": "At Layer 4, data is broken down into Segments (when using TCP) or Datagrams (when using UDP)."
      },
      {
        "id": "q19",
        "prompt": "Which Protocol Data Unit (PDU) is associated with Layer 3 (Network layer), where IP addresses are the primary focus?",
        "options": [
          "Frame",
          "Segment",
          "Bits",
          "Packet"
        ],
        "answer": 3,
        "explanation": "A Packet is the Layer 3 PDU. A router reads the destination IP address on the packet to make forwarding decisions."
      },
      {
        "id": "q20",
        "prompt": "When a switch processes data using MAC addresses, which Protocol Data Unit (PDU) name is technically correct to use?",
        "options": [
          "Frame",
          "Datagram",
          "Packet",
          "Bits"
        ],
        "answer": 0,
        "explanation": "A Frame is the Layer 2 PDU. Switches inspect the Ethernet header of the frame to read MAC addresses."
      },
      {
        "id": "q21",
        "prompt": "According to the notes, how does an ARP message travel across the local network?",
        "options": [
          "It travels inside an IP packet.",
          "It travels directly inside an Ethernet frame.",
          "It travels inside a TCP segment.",
          "It is sent as raw bits bypassing Layer 2 entirely."
        ],
        "answer": 1,
        "explanation": "ARP operates between Layer 2 and Layer 3 and is encapsulated directly into an Ethernet frame. It does not possess an IP header."
      },
      {
        "id": "q22",
        "prompt": "When R1 receives an ICMP echo from PC1 and forwards it to R2, what does R1 do to the Layer 2 addressing?",
        "options": [
          "It keeps the source MAC as PC1 and changes the destination MAC to R2.",
          "It changes the source MAC to its own exit interface and the destination MAC to R2.",
          "It encrypts the MAC header for security.",
          "It removes the MAC header entirely and relies only on the IP header for the next hop."
        ],
        "answer": 1,
        "explanation": "Routers rebuild the frame at every hop. R1 strips the incoming frame and creates a new one with its own outgoing interface MAC as the source and R2's MAC as the destination."
      },
      {
        "id": "q23",
        "prompt": "If PC1 has the IP address `10.1.1.5` with a subnet mask of `255.255.255.0`, and it attempts to ping `10.1.2.5`, what will the AND operation dictate?",
        "options": [
          "The destination is remote; send ARP for `10.1.2.5`.",
          "The destination is local; send ARP for `10.1.2.5`.",
          "The destination is invalid; drop the packet.",
          "The destination is remote; send ARP for the default gateway."
        ],
        "answer": 3,
        "explanation": "The AND operation shows `10.1.2.5` is on a different subnet (`10.1.2.0` vs `10.1.1.0`). Therefore, the destination is remote and PC1 must ARP for its default gateway."
      },
      {
        "id": "q24",
        "prompt": "What is the primary purpose of a device's ARP cache?",
        "options": [
          "To store routing tables dynamically.",
          "To keep track of active TCP sessions.",
          "To temporarily store recent IP-to-MAC address mappings to avoid redundant broadcasts.",
          "To buffer incoming ICMP echo requests."
        ],
        "answer": 2,
        "explanation": "The ARP cache saves known IP-to-MAC resolutions so the device doesn't have to flood the network with broadcast requests every time it sends a packet."
      },
      {
        "id": "q25",
        "prompt": "What does a switch do when it receives a unicast frame destined for a MAC address that is already stored in its MAC table?",
        "options": [
          "It floods it to refresh the table.",
          "It sends an ARP request to confirm the device is still there.",
          "It passes the frame to the local router.",
          "It forwards the frame exclusively out of the port mapped to that MAC address."
        ],
        "answer": 3,
        "explanation": "Once a switch has learned a MAC address, it stops flooding traffic for that destination and efficiently forwards the frame only out of the specific learned port."
      },
      {
        "id": "q26",
        "prompt": "Why must a host (like PC1) send an ARP request for the default gateway's MAC address when communicating with a remote network?",
        "options": [
          "Because Layer 2 communication (Ethernet) can only deliver frames to devices on the same local physical segment.",
          "Because routers do not process IP addresses.",
          "Because the gateway's IP address must replace the destination IP address in the packet.",
          "Because the switch requires the gateway's MAC to perform IP routing."
        ],
        "answer": 0,
        "explanation": "Layer 2 frames cannot cross router boundaries. To get the packet off the local subnet, the host must wrap it in a frame addressed to the local router's MAC address."
      },
      {
        "id": "q27",
        "prompt": "In the full ICMP ping process between PC1 and PC2 on the same network, which protocol directly handles the generation of the 'echo' and 'echo reply' messages?",
        "options": [
          "ARP",
          "ICMP",
          "AND",
          "TCP"
        ],
        "answer": 1,
        "explanation": "ICMP (Internet Control Message Protocol) is the protocol specifically responsible for diagnostic messages like echo requests (pings) and echo replies."
      },
      {
        "id": "q28",
        "prompt": "In a scenario where PC1 (`192.168.1.1/24`) tries to ping remote PC3 (`192.168.2.1`), but PC1 has NO default gateway configured in its OS, at what step will the communication fail?",
        "options": [
          "PC1 will successfully send the packet, but the switch will drop it.",
          "PC1's AND operation determines the target is remote, but lacking a gateway, it will immediately fail to build the packet.",
          "R1 will drop the packet because PC1 is unauthorized.",
          "PC1 will continuously broadcast ARP requests for PC3's MAC address."
        ],
        "answer": 1,
        "explanation": "When the AND operation yields a remote network, the OS looks for a default gateway. If none is configured, the OS realizes it has no way off the subnet and fails instantly (e.g., 'Destination host unreachable')."
      },
      {
        "id": "q29",
        "prompt": "If a routing loop accidentally forms between R1 and R2 during the forward path of a packet, what prevents the packet from circling infinitely and crashing the network?",
        "options": [
          "The switch's MAC address table will automatically age out the frame.",
          "The ARP cache timeout will stop the transmission.",
          "The routers will automatically negotiate an STP block.",
          "The Time To Live (TTL) value in the IP header will reach 0 and the packet will be discarded."
        ],
        "answer": 3,
        "explanation": "Because the TTL decrements by 1 at every hop, a looping packet will eventually hit a TTL of 0. At that point, the router drops the packet and typically sends an 'ICMP Time Exceeded' message."
      },
      {
        "id": "q30",
        "prompt": "If a switch's MAC address table is cleared (flushed) while active traffic is currently flowing from PC1 to PC2 on the same subnet, what happens to the very next unicast frame PC1 sends to PC2?",
        "options": [
          "PC1 must send a new ARP request.",
          "The switch will treat it as an unknown unicast frame and flood it out of all other ports.",
          "The switch will temporarily drop the frame.",
          "The switch will send the frame to the default gateway."
        ],
        "answer": 1,
        "explanation": "Because PC1 already has PC2's MAC in its ARP cache, it sends a unicast frame. However, because the switch's MAC table is empty, the switch must flood the 'unknown unicast' frame out all ports to ensure delivery."
      }
    ]
  },

  {
    id: "network-design-and-switching-architecture",
    topicSlug: "switching-vlans-and-trunking",
    group: "Network Design & Switching Architecture",
    title: "Network Design & Switching Architecture Quiz",
    questions: [
      {
        id: "q1",
        prompt: "Which switching traffic forwarding method copies the entire frame into buffer memory before forwarding?",
        options: [
          "Store & forward",
          "Cut-through",
          "Fragment-free",
          "Fast-forward"
        ],
        answer: 0,
        explanation: "Store & forward copies the entire frame into memory to perform a Cyclic Redundancy Check (CRC) to ensure frame integrity."
      },
      {
        id: "q2",
        prompt: "In cut-through switching, how many bytes of the frame header are typically copied to determine the destination MAC address?",
        options: [
          "12 bytes",
          "64 bytes",
          "6 bytes",
          "1500 bytes"
        ],
        answer: 2,
        explanation: "Cut-through switching copies only the first 6 bytes, which contain the destination MAC address, allowing for the fastest forwarding speed."
      },
      {
        id: "q3",
        prompt: "Why does the store & forward method produce the highest latency among switching methods?",
        options: [
          "It must route the packet at Layer 3.",
          "It waits to buffer the entire frame and performs a CRC.",
          "It negotiates trunking protocols before forwarding.",
          "It queries a VMPS server for every frame."
        ],
        answer: 1,
        explanation: "Because it copies the full frame into memory and calculates the CRC for error checking, it takes more time to process each frame, introducing latency."
      },
      {
        id: "q4",
        prompt: "A network engineer is designing a real-time communication environment for voice and video. Which switching method is best suited to provide the lowest latency?",
        options: [
          "Store & forward",
          "Modified cut-through",
          "Fragment-free",
          "Cut-through"
        ],
        answer: 3,
        explanation: "Cut-through switching has the lowest latency because it forwards the frame as soon as the destination MAC is read, making it ideal for delay-sensitive voice and video."
      },
      {
        id: "q5",
        prompt: "How many bytes does the modified cut-through (fragment-free) method copy into buffer memory before forwarding?",
        options: [
          "6 bytes",
          "64 bytes",
          "128 bytes",
          "1500 bytes"
        ],
        answer: 1,
        explanation: "Modified cut-through copies the first 64 bytes into buffer memory for a partial error check and to learn the destination MAC address."
      },
      {
        id: "q6",
        prompt: "What is the specific reason modified cut-through switching checks exactly the first 64 bytes of a frame?",
        options: [
          "It matches the exact size of an IPv4 header.",
          "It minimizes CPU overhead on the switch.",
          "Most network collisions and frame corruption happen within the first 64 bytes.",
          "It allows the switch to inspect the payload data first."
        ],
        answer: 2,
        explanation: "The first 64 bytes form the minimum frame size in Ethernet, and historically, most collisions and errors occur within this portion of the frame."
      },
      {
        id: "q7",
        prompt: "By using the modified cut-through (fragment-free) method, what two factors is the switch trying to balance?",
        options: [
          "Routing efficiency and switching speed",
          "Bandwidth capacity and duplex matching",
          "Forwarding speed and error checking",
          "VLAN security and port latency"
        ],
        answer: 2,
        explanation: "It is faster than store & forward while providing more error checking than pure cut-through, balancing speed and reliability."
      },
      {
        id: "q8",
        prompt: "Which of the following traffic forwarding methods provides absolutely no error checking?",
        options: [
          "Fragment-free",
          "Store & forward",
          "Modified cut-through",
          "Cut-through"
        ],
        answer: 3,
        explanation: "Cut-through switching reads only the destination MAC and immediately forwards the frame, performing zero error checking."
      },
      {
        id: "q9",
        prompt: "In the Cisco 3-tier network architecture, what is the primary role of the Core layer?",
        options: [
          "Providing L2 access ports directly to end users.",
          "Enforcing security policies and performing inter-VLAN routing.",
          "Acting as a high-speed backbone connecting distribution layers and edge routers to ISPs.",
          "Providing Power over Ethernet (PoE) to VoIP phones."
        ],
        answer: 2,
        explanation: "The Core layer is designed to be a high-speed, highly reliable backbone that rapidly moves traffic between distribution blocks and towards the edge/ISP."
      },
      {
        id: "q10",
        prompt: "Which layer in the Cisco 3-tier model is responsible for policy enforcement, inter-VLAN routing, and aggregation of access switches?",
        options: [
          "Distribution layer",
          "Access layer",
          "Core layer",
          "Edge layer"
        ],
        answer: 0,
        explanation: "The Distribution layer serves as the boundary between Layer 2 access switches and the routed Core, handling SVIs, routing, and access control policies."
      },
      {
        id: "q11",
        prompt: "Where do end-device connections (such as PCs and servers) typically occur in the Cisco 3-tier architecture?",
        options: [
          "Core layer",
          "Distribution layer",
          "Access layer",
          "Transport layer"
        ],
        answer: 2,
        explanation: "The Access layer provides connectivity to end-user devices, typically utilizing Layer 2 switching and VLAN access ports."
      },
      {
        id: "q12",
        prompt: "Why is Etherchannel commonly used between the Access and Distribution layers?",
        options: [
          "To reduce the number of broadcast domains.",
          "To bypass the Spanning Tree Protocol entirely.",
          "To negotiate native VLANs dynamically.",
          "To provide high bandwidth and link redundancy."
        ],
        answer: 3,
        explanation: "Etherchannel bundles physical uplinks to prevent STP blocking, offering increased bandwidth and seamless redundancy if a link fails."
      },
      {
        id: "q13",
        prompt: "An administrator needs to configure Switched Virtual Interfaces (SVIs) for inter-VLAN routing. According to the 3-tier model, which layer's devices should host these SVIs?",
        options: [
          "Core layer",
          "Edge layer",
          "Access layer",
          "Distribution layer"
        ],
        answer: 3,
        explanation: "SVIs and inter-VLAN routing are standard functions of the Distribution layer, which aggregates the L2 domains from the Access layer."
      },
      {
        id: "q14",
        prompt: "A company wants to connect its enterprise network to a service provider. Which architectural layer typically connects directly to the edge routers?",
        options: [
          "Core layer",
          "Distribution layer",
          "Access layer",
          "Aggregation layer"
        ],
        answer: 0,
        explanation: "The Core layer connects the internal Distribution layers together and provides the high-speed pathway to the edge routers and ISPs."
      },
      {
        id: "q15",
        prompt: "What is the primary architectural purpose of providing redundant links and redundant devices at each layer of the 3-tier model?",
        options: [
          "To artificially increase switch CPU utilization.",
          "To create intentional routing loops for load balancing.",
          "To avoid a single point of failure in the network.",
          "To isolate broadcast domains from the core."
        ],
        answer: 2,
        explanation: "Redundancy ensures high availability; if one link or switch fails, traffic can immediately reroute without dropping the entire network."
      },
      {
        id: "q16",
        prompt: "Which layer of the 3-tier model is best characterized by L2 switching and host access ports?",
        options: [
          "Access layer",
          "Distribution layer",
          "Core layer",
          "Backbone layer"
        ],
        answer: 0,
        explanation: "The Access layer represents the network edge where hosts connect, utilizing L2 access ports assigned to specific user VLANs."
      },
      {
        id: "q17",
        prompt: "How does the store & forward switching method verify that a frame has not been corrupted in transit?",
        options: [
          "L2 Forwarding Check",
          "Cyclic Redundancy Check (CRC)",
          "Spanning Tree Protocol (STP)",
          "Frame Tagging validation"
        ],
        answer: 1,
        explanation: "The switch runs a CRC mathematical algorithm against the entire frame to check for corruption. If the check fails, the frame is dropped."
      },
      {
        id: "q18",
        prompt: "If a switch receives a corrupted frame, which forwarding method would blindly forward the frame anyway, completely unaware of the corruption?",
        options: [
          "Store & forward",
          "Cut-through",
          "Fragment-free",
          "Routing"
        ],
        answer: 1,
        explanation: "Because cut-through switching does not check the Frame Check Sequence (FCS) at the end of the frame, it will forward corrupted frames."
      },
      {
        id: "q19",
        prompt: "What is the alternative name commonly used for the modified cut-through switching method?",
        options: [
          "Fragment-free",
          "Store-and-cut",
          "Fast-forward",
          "L2-forward"
        ],
        answer: 0,
        explanation: "Modified cut-through is also called fragment-free switching because it checks the first 64 bytes to ensure it isn't forwarding a collision fragment."
      },
      {
        id: "q20",
        prompt: "In a standard 3-tier architecture, what path does traffic take when flowing from a user's PC out to the internet?",
        options: [
          "Access -> Core -> Distribution -> Edge",
          "Distribution -> Access -> Core -> Edge",
          "Core -> Distribution -> Access -> Edge",
          "Access -> Distribution -> Core -> Edge"
        ],
        answer: 3,
        explanation: "Traffic originates at the Access layer, moves up to the Distribution layer for routing, crosses the Core layer backbone, and exits via the Edge router."
      },
      {
        id: "q21",
        prompt: "In smaller enterprise networks, the Core and Distribution layers are sometimes physically combined into a single set of multilayer switches. What is this architectural design called?",
        options: [
          "Collapsed Core architecture",
          "Spine-Leaf architecture",
          "Flat network architecture",
          "Single-tier architecture"
        ],
        answer: 0,
        explanation: "A Collapsed Core design merges the Core and Distribution layers to save cost and complexity in networks that aren't large enough to require a dedicated core."
      },
      {
        id: "q22",
        prompt: "Which specialized hardware component allows modern enterprise switches to perform store-and-forward switching at wire speed without overwhelming the main CPU?",
        options: [
          "General-purpose CPUs",
          "RAM buffers",
          "ASICs (Application-Specific Integrated Circuits)",
          "Flash memory chips"
        ],
        answer: 2,
        explanation: "ASICs are specialized silicon chips built into switches that process frame forwarding and CRC checks incredibly fast in hardware."
      },
      {
        id: "q23",
        prompt: "If a switch port operating in cut-through mode receives a frame on a 1 Gbps interface but needs to forward it out of a 100 Mbps interface, what must the switch do?",
        options: [
          "Drop the frames entirely.",
          "Revert to store-and-forward switching for those frames.",
          "Fragment the frames into smaller segments.",
          "Use spanning-tree to block the slower port."
        ],
        answer: 1,
        explanation: "When egressing to a slower-speed interface, the switch cannot forward bits as fast as it receives them, forcing it to buffer the entire frame first (store & forward)."
      }
    ]
  },
  {
    id: "layer-3-services-and-inter-vlan-routing",
    topicSlug: "switching-vlans-and-trunking",
    group: "Layer 3 Services & Inter-VLAN Routing",
    title: "Layer 3 Services & Inter-VLAN Routing Quiz",
    questions: [
      {
        id: "q1",
        prompt: "By default, what is the status of the routing capability on a Cisco multilayer switch (MLS)?",
        options: [
          "Enabled for VLAN 1 only",
          "Disabled globally",
          "Enabled globally",
          "Enabled for access ports only"
        ],
        answer: 1,
        explanation: "By default, the routing capability is disabled on a multilayer switch. It must be manually enabled globally."
      },
      {
        id: "q2",
        prompt: "Which global configuration command enables Layer 3 routing on a multilayer switch?",
        options: [
          "ip routing",
          "router enable",
          "switchport routing",
          "ip forward"
        ],
        answer: 0,
        explanation: "The global command 'ip routing' turns on the routing capabilities of a multilayer switch."
      },
      {
        id: "q3",
        prompt: "To convert a Layer 2 switchport into a Layer 3 routed port on a multilayer switch, which command must be issued in interface configuration mode?",
        options: [
          "no switchport",
          "switchport mode routed",
          "ip address allow",
          "routing enable"
        ],
        answer: 0,
        explanation: "Issuing 'no switchport' on an interface converts it from a Layer 2 port to a Layer 3 routed port, allowing you to assign an IP address directly to it."
      },
      {
        id: "q4",
        prompt: "After a port has been configured as a routed port, what command converts it back to a Layer 2 switchport?",
        options: [
          "default interface",
          "switchport",
          "no ip routing",
          "switchport mode access"
        ],
        answer: 1,
        explanation: "Issuing the 'switchport' command on a routed port restores its Layer 2 switching capabilities."
      },
      {
        id: "q5",
        prompt: "Which command resets the configuration of interface f0/0 back to its factory default settings?",
        options: [
          "clear interface f0/0",
          "reset interface f0/0",
          "default interface f0/0",
          "no interface f0/0 config"
        ],
        answer: 2,
        explanation: "The 'default interface <id>' command completely removes custom configurations on the interface and resets it to default."
      },
      {
        id: "q6",
        prompt: "In a 'Router on a Stick' configuration, how does the router identify traffic belonging to different VLANs arriving on a single physical interface?",
        options: [
          "By examining the source IP subnet",
          "By utilizing dot1q tags on subinterfaces",
          "By using different physical MAC addresses",
          "By dynamically negotiating with the switch using DTP"
        ],
        answer: 1,
        explanation: "The router uses dot1q VLAN tags. The physical interface is split into subinterfaces, and each subinterface is configured to recognize a specific dot1q tag."
      },
      {
        id: "q7",
        prompt: "When setting up Router on a Stick, what must be done to the physical router interface before configuring the subinterfaces?",
        options: [
          "It must be configured as an access port.",
          "It must be assigned an IP address in VLAN 1.",
          "It must be brought up using the 'no shutdown' command.",
          "It must be configured with 'encapsulation dot1q'."
        ],
        answer: 2,
        explanation: "The physical interface must be brought up with 'no shutdown'. If the physical interface is shut down, all virtual subinterfaces remain down."
      },
      {
        id: "q8",
        prompt: "Which command is required on a router subinterface (e.g., f0/0.10) to map it to VLAN 10?",
        options: [
          "switchport access vlan 10",
          "encapsulation dot1q 10",
          "vlan 10 enable",
          "tag dot1q 10"
        ],
        answer: 1,
        explanation: "The 'encapsulation dot1q <vlan_id>' command tells the subinterface to process and tag frames for that specific VLAN."
      },
      {
        id: "q9",
        prompt: "In a Router on a Stick setup, what configuration is required on the switchport that connects to the router?",
        options: [
          "It must be configured as a trunk port.",
          "It must be converted to a routed port.",
          "It must be placed in VLAN 1.",
          "It must be configured as an access port for all VLANs."
        ],
        answer: 0,
        explanation: "The switchport facing the router must be a trunk port so it can carry multi-VLAN traffic with dot1q tags up to the router."
      },
      {
        id: "q10",
        prompt: "What serves as the default gateway for host devices in a Router on a Stick architecture?",
        options: [
          "The IP address of the switch's native VLAN.",
          "The IP address of the router's subinterface for that VLAN.",
          "The IP address of the switch's management interface.",
          "The IP address of the main physical router interface."
        ],
        answer: 1,
        explanation: "Each router subinterface acts as the default gateway for the VLAN it is assigned to via dot1q encapsulation."
      },
      {
        id: "q11",
        prompt: "What is a Switched Virtual Interface (SVI)?",
        options: [
          "A physical port used exclusively for management.",
          "A subinterface on a traditional router used for tagging.",
          "A logical interface on a Layer 3 switch created for a specific VLAN.",
          "A temporary tunnel interface used for Etherchannel."
        ],
        answer: 2,
        explanation: "An SVI is a virtual/logical interface on a multilayer switch. There is one SVI per VLAN, which provides Layer 3 processing for that VLAN."
      },
      {
        id: "q12",
        prompt: "What is a major advantage of using SVIs over Router on a Stick for inter-VLAN routing?",
        options: [
          "SVIs operate at Layer 2, avoiding routing overhead.",
          "SVIs route inside the switch, eliminating the single trunk link bottleneck of an external router.",
          "SVIs do not require an IP address to route traffic.",
          "SVIs automatically assign IP addresses to hosts using DHCP."
        ],
        answer: 1,
        explanation: "Router on a stick relies on an external router and a single trunk link, which can become a bottleneck. SVIs handle routing internally on the switch's backplane."
      },
      {
        id: "q13",
        prompt: "An administrator configures `interface vlan 20` and assigns an IP address. However, the interface stays in a \"down\" state. What is the most likely cause based on SVI requirements?",
        options: [
          "The 'ip routing' command was not entered.",
          "VLAN 20 does not exist in the switch's VLAN database.",
          "The physical ports are not set to access mode.",
          "The subinterface encapsulation was not configured."
        ],
        answer: 1,
        explanation: "For an SVI to come up, the corresponding VLAN must exist in the VLAN database (vlan.dat)."
      },
      {
        id: "q14",
        prompt: "When using SVIs for inter-VLAN routing on a multilayer switch, what acts as the default gateway for devices in VLAN 30?",
        options: [
          "The IP address assigned to interface vlan 30.",
          "The IP address of the connected edge router.",
          "The IP address of the switch's management VLAN.",
          "The lowest IP address assigned to any switchport in VLAN 30."
        ],
        answer: 0,
        explanation: "The IP address assigned to the SVI (`interface vlan 30`) serves as the default gateway for all hosts in that VLAN."
      },
      {
        id: "q15",
        prompt: "Which sequence of commands correctly creates an SVI and prepares it to act as a gateway for VLAN 10?",
        options: [
          "(conf)# interface f0/1.10\n(conf-if)# encapsulation dot1q 10\n(conf-if)# ip address 10.1.1.1 255.255.255.0",
          "(conf)# interface vlan 10\n(conf-if)# switchport mode access",
          "(conf)# vlan 10\n(conf-vlan)# ip address 10.1.1.1 255.255.255.0",
          "(conf)# interface vlan 10\n(conf-if)# ip address 10.1.1.1 255.255.255.0\n(conf-if)# no sh"
        ],
        answer: 3,
        explanation: "To create an SVI, you enter global config mode, type `interface vlan <id>`, assign an IP address, and bring the interface up with `no sh`."
      },
      {
        id: "q16",
        prompt: "In a pure Layer 2 switched network without a router or a multilayer switch, what happens to traffic destined for a different VLAN?",
        options: [
          "It is broadcasted to all VLANs.",
          "It is forwarded using the native VLAN.",
          "It is sent to the VMPS server for routing.",
          "It is not forwarded; it is dropped."
        ],
        answer: 3,
        explanation: "Because each VLAN is a separate network, traffic between different VLANs cannot be forwarded without a Layer 3 routing device."
      },
      {
        id: "q17",
        prompt: "While configuring a Multilayer Switch (MLS) for routing, you assign an IP address to a physical interface without typing 'no switchport'. What will happen?",
        options: [
          "The switch will accept the IP and automatically convert the port.",
          "The switch will assign the IP address to the native VLAN.",
          "The switch will reject the IP address command.",
          "The switch will crash and reload."
        ],
        answer: 2,
        explanation: "The switch operating system will reject the `ip address` command on a Layer 2 interface. You must convert it to a Layer 3 routed port first using `no switchport`."
      },
      {
        id: "q18",
        prompt: "What is an alternative, port-heavy physical variant to Router on a Stick for connecting an external router to a switch?",
        options: [
          "Using one access port on the switch per VLAN, connected to separate physical router interfaces.",
          "Using ISL encapsulation instead of 802.1Q on the trunk.",
          "Creating an Etherchannel of routed ports.",
          "Connecting the router exclusively to a VMPS server."
        ],
        answer: 0,
        explanation: "Instead of a single trunk link, you can use one dedicated access port (and one physical cable to a dedicated router interface) for each VLAN. This uses more physical ports but avoids trunking overhead."
      },
      {
        id: "q19",
        prompt: "An SVI (interface vlan 10) is configured and VLAN 10 exists in the database. However, 'show ip interface brief' reveals the SVI's line protocol is \"down\". What is the most likely real-world reason for this?",
        options: [
          "The 'ip routing' command was removed.",
          "The subnet mask applied is a /30.",
          "There are no active physical switchports carrying VLAN 10 traffic.",
          "The switch does not have a static route configured."
        ],
        answer: 2,
        explanation: "For an SVI's line protocol to be \"up\", the VLAN must exist AND at least one physical port (access or trunk) carrying that VLAN must be in the STP forwarding state."
      },
      {
        id: "q20",
        prompt: "When configuring a router for Router on a Stick, how is native VLAN traffic typically handled if it arrives at the router without a VLAN tag?",
        options: [
          "It is processed by the main physical interface instead of a subinterface.",
          "It is automatically assigned to subinterface .1.",
          "It is dropped immediately by the router.",
          "It is broadcast back to the switch to request a tag."
        ],
        answer: 0,
        explanation: "Unless explicitly mapped to a subinterface using 'encapsulation dot1q <vlan> native', untagged frames are processed by the main physical router interface."
      },
      {
        id: "q21",
        prompt: "A network engineer tries to assign the IP address 192.168.10.1/24 to f0/0.10 and 192.168.10.50/24 to f0/0.20 on a router. What will occur?",
        options: [
          "The router will load balance traffic between the two VLANs.",
          "The router will reject the second IP address because it overlaps subnets.",
          "The router will change the subnet mask to /25 automatically.",
          "The router will accept the configuration and route successfully."
        ],
        answer: 1,
        explanation: "A router cannot have multiple interfaces (or subinterfaces) residing in the same IP subnet. The IOS will return an \"overlaps with\" error and reject the command."
      },
      {
        id: "q22",
        prompt: "Which interface processes the data when an SVI routes traffic at gigabit speeds?",
        options: [
          "The physical access port handles all routing.",
          "The external edge router handles the routing.",
          "The Layer 3 switch's internal CPU and hardware forwarding engine.",
          "The Spanning Tree Protocol designated port."
        ],
        answer: 2,
        explanation: "SVIs have the bandwidth of a physical switchport but are logically handled internally by the Multilayer Switch's CPU and specialized forwarding ASICs."
      }
    ]
  },
  {
    id: "vlan-fundamentals-and-port-membership",
    topicSlug: "switching-vlans-and-trunking",
    group: "VLAN Fundamentals & Port Membership",
    title: "VLAN Fundamentals & Port Membership Quiz",
    questions: [
      {
        id: "q1",
        prompt: "In a switched network, what does a VLAN primarily represent?",
        options: [
          "A single collision domain",
          "A physical spanning-tree segment",
          "A separate broadcast domain",
          "A dedicated point-to-point trunk"
        ],
        answer: 2,
        explanation: "A VLAN (Virtual Local Area Network) logically segregates a switch into multiple, isolated broadcast domains."
      },
      {
        id: "q2",
        prompt: "By default, every port on a new Cisco switch belongs to which VLAN?",
        options: [
          "VLAN 0",
          "VLAN 1",
          "VLAN 100",
          "VLAN 999"
        ],
        answer: 1,
        explanation: "By default, all switchports are members of the default VLAN, which is VLAN 1. This VLAN cannot be deleted or renamed."
      },
      {
        id: "q3",
        prompt: "Why is a Layer 3 device required for communication between two different VLANs?",
        options: [
          "Because Layer 2 switches cannot forward broadcast traffic.",
          "Because trunk links natively block ICMP packets.",
          "Because each VLAN is a separate logical network requiring inter-VLAN routing.",
          "Because VLANs encrypt traffic at the Data Link layer."
        ],
        answer: 2,
        explanation: "Since each VLAN represents a distinct subnet/broadcast domain, Layer 2 switches will not forward traffic between them. A router or multilayer switch is required."
      },
      {
        id: "q4",
        prompt: "What is the identifier range for the 'normal' (old) VLAN range on Cisco switches?",
        options: [
          "1 to 1001",
          "1 to 1005",
          "1 to 1024",
          "1 to 4094"
        ],
        answer: 1,
        explanation: "The normal VLAN range is 1 to 1005, which stems from the legacy support for Token Ring and FDDI VLANs."
      },
      {
        id: "q5",
        prompt: "According to best practices, what should an administrator do with unused switchports?",
        options: [
          "Leave them in VLAN 1 but enable port security.",
          "Configure them as trunk ports with DTP turned off.",
          "Assign them to a dedicated 'black hole' or unused VLAN, such as VLAN 999.",
          "Delete the ports from the running configuration."
        ],
        answer: 2,
        explanation: "Parking unused ports in a dedicated, unused VLAN (like VLAN 999) prevents unauthorized users from plugging in and accessing active production VLANs."
      },
      {
        id: "q6",
        prompt: "Which of the following is NOT a primary advantage of utilizing VLANs?",
        options: [
          "Security, by separating users and applying ACLs.",
          "Performance, by eliminating unnecessary broadcast traffic.",
          "Flexibility, by removing physical boundary restrictions for users.",
          "Bandwidth, by compressing frames as they cross the switch backplane."
        ],
        answer: 3,
        explanation: "VLANs do not compress frames or natively increase physical link bandwidth. They improve network performance by shrinking broadcast domains."
      },
      {
        id: "q7",
        prompt: "How does static VLAN membership differ from dynamic VLAN membership?",
        options: [
          "Static membership relies on the host's MAC address; dynamic relies on IP.",
          "Static membership is manually configured on the switchport and takes effect immediately.",
          "Static membership requires a VMPS server to authenticate the port.",
          "Static membership only works over trunk links."
        ],
        answer: 1,
        explanation: "Static membership is manually configured by the administrator (`switchport access vlan X`) and places the port into the VLAN immediately without negotiation."
      },
      {
        id: "q8",
        prompt: "What is the purpose of a VMPS (VLAN Membership Policy Server)?",
        options: [
          "To assign VLANs dynamically based on the connecting host's MAC address.",
          "To automatically generate and distribute VLAN databases to all switches.",
          "To perform inter-VLAN routing between dynamic access ports.",
          "To authenticate users via 802.1X before applying an ACL."
        ],
        answer: 0,
        explanation: "VMPS stores a database mapping MAC addresses to VLANs. When a device plugs in, the switch queries the VMPS server to learn which VLAN the port should join."
      },
      {
        id: "q9",
        prompt: "Why is VMPS (Dynamic VLAN membership) rarely used in modern enterprise networks?",
        options: [
          "It limits switches to the 1-1005 VLAN range.",
          "It is insecure because it relies on plain-text HTTP.",
          "It is Cisco proprietary, complex to manage, and prone to negotiation delays.",
          "It requires every switch to act as a VMPS server simultaneously."
        ],
        answer: 2,
        explanation: "VMPS is an older, Cisco-proprietary technology. Maintaining a central MAC-to-VLAN database is inefficient, complex, and introduces port-startup delays."
      },
      {
        id: "q10",
        prompt: "Which command sequence correctly creates a VLAN and assigns it a name?",
        options: [
          "(conf)# vlan add 10 \n (conf-vlan)# name HR",
          "(conf)# vlan 10 \n (conf-vlan)# name HR",
          "(conf)# interface vlan 10 \n (conf-if)# description HR",
          "(conf)# switchport vlan 10 name HR"
        ],
        answer: 1,
        explanation: "You enter VLAN configuration mode with `vlan <id>`, and then assign a name using the `name <name>` command."
      },
      {
        id: "q11",
        prompt: "What happens to the CAM (MAC address) table when a new VLAN is created?",
        options: [
          "The switch flushes its entire CAM table to accommodate the new VLAN.",
          "A separate, dedicated CAM table is created specifically for that VLAN.",
          "The VLAN is assigned a single, shared MAC address for all routing.",
          "The switch disables MAC learning until the VLAN is assigned to a port."
        ],
        answer: 1,
        explanation: "Each VLAN operates as an independent L2 network, so the switch creates a distinct CAM (MAC address) table for every VLAN it hosts."
      },
      {
        id: "q12",
        prompt: "Where is the VLAN database strictly stored on a Cisco switch?",
        options: [
          "In the running-config file in RAM.",
          "In the startup-config file in NVRAM.",
          "In a file called vlan.dat located in flash memory.",
          "In the VMPS server cache."
        ],
        answer: 2,
        explanation: "VLAN configurations (for the normal range 1-1005) are not stored in the standard startup-config. They are saved in a separate file named `vlan.dat` located in flash."
      },
      {
        id: "q13",
        prompt: "During an interview, you are presented with this scenario: SW1 sends VLAN 30 traffic to SW2, destined for SW3. SW2 does not have VLAN 30 in its database. What does SW2 do?",
        options: [
          "It forwards the traffic using the default VLAN 1.",
          "It drops the traffic because it has no record of VLAN 30.",
          "It automatically adds VLAN 30 to its database upon receiving the tagged frame.",
          "It forwards the traffic out all trunk ports as a broadcast."
        ],
        answer: 1,
        explanation: "If a transit switch receives tagged traffic for a VLAN that does not exist in its local VLAN database, it will silently drop the frames."
      },
      {
        id: "q14",
        prompt: "Which of the following best describes an access port?",
        options: [
          "It carries traffic for multiple VLANs simultaneously.",
          "It tags frames with an 802.1Q header before sending them to a host.",
          "It is a member of a single VLAN and sends traffic untagged.",
          "It is used exclusively to build uplinks between switches."
        ],
        answer: 2,
        explanation: "An access port connects to end hosts (like PCs). It belongs to only one VLAN and strips off any VLAN tags before transmitting frames to the host."
      },
      {
        id: "q15",
        prompt: "Which command assigns an interface to VLAN 40 as an access port?",
        options: [
          "switchport mode access \n switchport access vlan 40",
          "switchport trunk allowed vlan 40",
          "switchport vlan 40 enable",
          "vlan 40 \n assign interface f0/0"
        ],
        answer: 0,
        explanation: "You must first force the port into access mode using `switchport mode access`, then assign the specific VLAN using `switchport access vlan 40`."
      },
      {
        id: "q16",
        prompt: "To assign interfaces FastEthernet 0/1 through 0/5 to a VLAN simultaneously, which command should you use?",
        options: [
          "interface group f0/1-5",
          "interface fastethernet 0/1 to 0/5",
          "interface range f0/1-5",
          "interface multiple f0/1,f0/5"
        ],
        answer: 2,
        explanation: "The `interface range` command allows you to execute configuration changes across multiple interfaces at the same time."
      },
      {
        id: "q17",
        prompt: "Which command provides a summary of all VLANs, their names, and the access ports currently assigned to them?",
        options: [
          "show ip interface brief",
          "show interface status",
          "show vlan",
          "show mac address-table"
        ],
        answer: 2,
        explanation: "The `show vlan` (or `show vlan brief`) command displays the VLAN database, including VLAN IDs, names, and the specific ports assigned to each."
      },
      {
        id: "q18",
        prompt: "You issue the command 'no vlan 20' in global configuration mode. What happens to the access ports that were assigned to VLAN 20?",
        options: [
          "They automatically revert to VLAN 1.",
          "They transition into a 'suspended' state and cannot pass traffic until reassigned.",
          "They remain in VLAN 20, keeping the VLAN active locally.",
          "They dynamically negotiate trunking to find a new VLAN."
        ],
        answer: 1,
        explanation: "If you delete a VLAN, any ports assigned to it become inactive (suspended) and will not pass traffic until they are reassigned to an active VLAN."
      },
      {
        id: "q19",
        prompt: "A junior engineer wants to factory reset a switch. They issue 'erase startup-config' and reload the switch, but the old VLANs are still present. Why?",
        options: [
          "They forgot to issue the 'write memory' command before reloading.",
          "VLAN configurations are hardcoded into the switch ASIC.",
          "The vlan.dat file in flash memory was not deleted.",
          "The switch learned the VLANs via CDP from a neighboring device."
        ],
        answer: 2,
        explanation: "Because standard VLANs are stored in `flash:vlan.dat`, erasing the NVRAM startup-config does not remove them. You must also issue `delete flash:vlan.dat`."
      },
      {
        id: "q20",
        prompt: "While configuring a switch, you assign an access port to VLAN 88 (`switchport access vlan 88`). However, VLAN 88 does not currently exist in the switch's VLAN database. How does modern Cisco IOS handle this?",
        options: [
          "It rejects the command and throws a syntax error.",
          "It automatically creates VLAN 88 and prints a console message stating it was created.",
          "It accepts the command but places the port in an err-disabled state.",
          "It temporarily assigns the port to the native VLAN instead."
        ],
        answer: 1,
        explanation: "Modern Cisco IOS is designed to be helpful; if you assign an access port to a non-existent VLAN, it will auto-create the VLAN and display: `%Access VLAN does not exist. Creating vlan 88`."
      },
      {
        id: "q21",
        prompt: "An administrator tries to create VLAN 2000 (an extended VLAN) on an older switch, but the switch returns an error. What is the most likely reason?",
        options: [
          "The switch is running VTP version 1 or 2 in Server mode.",
          "The vlan.dat file has exceeded its 1MB size limit.",
          "Extended VLANs require ISL encapsulation to function.",
          "The switchport must first be configured as a trunk."
        ],
        answer: 0,
        explanation: "VTP versions 1 and 2 do not support the extended VLAN range (1006-4094). To create extended VLANs on these switches, VTP must be set to Transparent mode (or upgraded to VTPv3)."
      },


    ]
  },
  {
    id: "trunking-protocols-and-operations",
    topicSlug: "switching-vlans-and-trunking",
    group: "Trunking Protocols & Operations",
    title: "Trunking Protocols & Operations Quiz",
    questions: [
      {
        id: "q1",
        prompt: "What is the primary function of a trunk port in a switched network?",
        options: [
          "To connect end-user devices such as PCs directly to a single VLAN.",
          "To logically combine multiple physical links into one Etherchannel.",
          "To carry the traffic of multiple VLANs between switches.",
          "To prevent Spanning Tree loops by blocking redundant links."
        ],
        answer: 2,
        explanation: "Unlike an access port that belongs to a single VLAN, a trunk port carries traffic for multiple VLANs simultaneously, typically functioning as an uplink between switches."
      },
      {
        id: "q2",
        prompt: "How does a trunk port differentiate between frames belonging to different VLANs?",
        options: [
          "By examining the destination IP subnet in the network header.",
          "By utilizing frame tagging protocols (trunk encapsulation).",
          "By checking the CAM table for the source MAC address.",
          "By transmitting each VLAN on a different physical wire."
        ],
        answer: 1,
        explanation: "The switch uses frame tagging (trunk encapsulation) to attach a VLAN identifier tag to the frame before sending it across the trunk, allowing the receiving switch to identify the VLAN."
      },
      {
        id: "q3",
        prompt: "Which statement accurately describes the ISL (Inter-Switch Link) trunking protocol?",
        options: [
          "It is an open IEEE standard supported by all vendors.",
          "It attaches a small 4-byte tag to the frame.",
          "It is a Cisco proprietary protocol that attaches a 26-byte tag to frames.",
          "It is the default trunking protocol on all modern switches."
        ],
        answer: 2,
        explanation: "ISL is a legacy, Cisco-proprietary encapsulation method that encapsulates the entire original frame with a new 26-byte header and a new FCS."
      },
      {
        id: "q4",
        prompt: "What is a major limitation of using ISL compared to 802.1Q regarding VLAN support?",
        options: [
          "ISL only supports the old (normal) VLAN range of 1 to 1005.",
          "ISL cannot forward traffic for the default VLAN 1.",
          "ISL requires a dedicated VMPS server to operate.",
          "ISL does not support Etherchannel bundling."
        ],
        answer: 0,
        explanation: "ISL lacks support for the extended VLAN range, meaning it can only transport VLANs 1 through 1005."
      },
      {
        id: "q5",
        prompt: "How large is the VLAN tag inserted by the IEEE 802.1Q (dot1q) protocol?",
        options: [
          "2 bytes",
          "4 bytes",
          "26 bytes",
          "64 bytes"
        ],
        answer: 1,
        explanation: "The 802.1Q standard inserts a compact 4-byte (32-bit) VLAN tag into the original Ethernet frame."
      },
      {
        id: "q6",
        prompt: "In an IEEE 802.1Q trunk, how are frames belonging to the native VLAN handled?",
        options: [
          "They are encrypted before transmission.",
          "They are tagged with VLAN ID 1 regardless of the native VLAN setting.",
          "They are encapsulated with an ISL header.",
          "They are sent untagged."
        ],
        answer: 3,
        explanation: "To maintain backward compatibility with devices that do not understand VLANs, 802.1Q sends native VLAN traffic without attaching a VLAN tag."
      },
      {
        id: "q7",
        prompt: "By default, when a switchport is configured as a manual trunk, which VLANs are allowed to cross the link?",
        options: [
          "Only the native VLAN.",
          "Only VLANs 1 through 1005.",
          "All VLANs.",
          "No VLANs are allowed until explicitly added."
        ],
        answer: 2,
        explanation: "By default, a Cisco switch allows all active VLANs (1-4094) to traverse a newly configured trunk port."
      },
      {
        id: "q8",
        prompt: "An administrator previously configured `switchport trunk allowed vlan 10,20`. They now want to allow VLAN 50 to cross the trunk without disrupting VLANs 10 and 20. Which command should they use?",
        options: [
          "switchport trunk allowed vlan 10,20,50",
          "switchport trunk allowed vlan add 50",
          "switchport trunk allow vlan 50",
          "switchport trunk allowed vlan all"
        ],
        answer: 1,
        explanation: "Using the `add` keyword appends VLAN 50 to the existing allowed list. Issuing just `switchport trunk allowed vlan 50` would overwrite the list, removing VLANs 10 and 20."
      },
      {
        id: "q9",
        prompt: "You need to prevent VLAN 40 from crossing an active trunk link, but all other currently allowed VLANs must remain untouched. Which command accomplishes this?",
        options: [
          "no switchport trunk allowed vlan 40",
          "switchport trunk filter vlan 40",
          "switchport trunk allowed vlan remove 40",
          "switchport trunk allowed vlan except 40"
        ],
        answer: 2,
        explanation: "The `remove` keyword specifically deletes a VLAN from the allowed list without modifying the rest of the list."
      },
      {
        id: "q10",
        prompt: "When troubleshooting a trunk link that fails to form between two switches, which of the following conditions does NOT need to match on both ends?",
        options: [
          "Speed and duplex settings.",
          "Native VLAN configuration.",
          "Access VLAN membership.",
          "Trunk encapsulation protocol."
        ],
        answer: 2,
        explanation: "Because trunk ports carry multiple VLANs and are not access ports, access VLAN membership is irrelevant. Native VLAN, allowed VLANs, speed, duplex, and encapsulation must match."
      },
      {
        id: "q11",
        prompt: "What is the primary function of the Dynamic Trunking Protocol (DTP)?",
        options: [
          "To negotiate the election of the STP root bridge over a trunk.",
          "To automatically assign access ports to the correct VLAN.",
          "To negotiate and establish a trunk link between two switches.",
          "To dynamically prune unused VLANs across the network."
        ],
        answer: 2,
        explanation: "DTP is a Cisco proprietary protocol used to negotiate trunking between two switches, establishing parameters like trunk status, encapsulation, and native VLAN."
      },
      {
        id: "q12",
        prompt: "Which DTP mode actively attempts to form a trunk by periodically sending DTP frames to the neighboring switch?",
        options: [
          "Dynamic Auto",
          "Dynamic Desirable",
          "Trunk Active",
          "Mode On"
        ],
        answer: 1,
        explanation: "Dynamic Desirable (DD) actively initiates trunk negotiation. In contrast, Dynamic Auto (DA) passively waits for the other side to initiate."
      },
      {
        id: "q13",
        prompt: "Switch A is configured with `switchport mode dynamic auto` and Switch B is configured with `switchport mode dynamic auto`. What is the resulting link state?",
        options: [
          "Trunk link",
          "Etherchannel bundle",
          "No trunk (Access link)",
          "Err-disabled state"
        ],
        answer: 2,
        explanation: "When both sides are configured as Dynamic Auto, neither side actively initiates DTP negotiation, so they fall back to being access ports (no trunk is formed)."
      },
      {
        id: "q14",
        prompt: "Switch 1 is configured with `switchport mode dynamic desirable` and Switch 2 is configured with `switchport mode trunk`. What will be the resulting state of the link?",
        options: [
          "Trunk",
          "Access",
          "Suspended",
          "Half-duplex trunk"
        ],
        answer: 0,
        explanation: "Because Switch 2 is permanently set to Trunk mode, and Switch 1 is actively trying to negotiate (Dynamic Desirable), the negotiation succeeds and a trunk forms."
      },
      {
        id: "q15",
        prompt: "What are the default Hello and Hold timers for DTP frames?",
        options: [
          "Hello 10s, Hold 30s",
          "Hello 30s, Hold 300s",
          "Hello 60s, Hold 180s",
          "Hello 2s, Hold 20s"
        ],
        answer: 1,
        explanation: "DTP sends Hello frames every 30 seconds by default, and a switch will keep DTP frames for 300 seconds (Hold timer) before discarding them."
      },
      {
        id: "q16",
        prompt: "According to Cisco best practices for production networks, how should trunks and DTP be configured?",
        options: [
          "Use Dynamic Auto on both sides to prevent unwanted negotiations.",
          "Use Dynamic Desirable to ensure trunks form quickly upon reboot.",
          "Avoid DTP entirely by configuring manual trunks and disabling negotiation.",
          "Configure trunks manually but leave DTP running for redundancy."
        ],
        answer: 2,
        explanation: "Relying on DTP can cause negotiation delays or security risks (like rogue switches forming trunks). Best practice is to manually configure the trunk and disable DTP."
      },
      {
        id: "q17",
        prompt: "Which command permanently disables DTP negotiation frames from being sent out a switchport?",
        options: [
          "switchport mode access",
          "no dtp enable",
          "switchport nonegotiate",
          "no switchport trunk dtp"
        ],
        answer: 2,
        explanation: "The `switchport nonegotiate` command stops the interface from generating DTP frames, locking it into its manually configured mode."
      },
      {
        id: "q18",
        prompt: "Which verification command provides a consolidated view of the trunking status, native VLAN, and allowed VLANs on a specific interface?",
        options: [
          "show interface trunk",
          "show ip interface brief",
          "show dtp summary",
          "show vlan"
        ],
        answer: 0,
        explanation: "The `show interface trunk` command is the standard way to verify which ports are actively trunking, their negotiated encapsulation, native VLAN, and the VLANs allowed to forward."
      },
      {
        id: "q19",
        prompt: "When viewing the frame layout of an 802.1Q tagged frame, where exactly is the VLAN tag inserted?",
        options: [
          "Before the Destination MAC address.",
          "Between the Source MAC address and the EtherType/Length field.",
          "Immediately after the IP Header.",
          "At the very end of the frame, replacing the FCS."
        ],
        answer: 1,
        explanation: "The 4-byte 802.1Q tag is inserted directly after the Source MAC address and right before the EtherType field (or IP header), pushing the original payload back by 4 bytes."
      },
      {
        id: "q20",
        prompt: "A network engineer configures 'Router on a Stick' to route between VLANs. They configure the router's subinterfaces correctly and set the connected switchport to 'switchport mode dynamic desirable'. Why does inter-VLAN routing fail?",
        options: [
          "The router cannot process untagged native VLAN traffic.",
          "Routers do not support or respond to DTP frames to negotiate a trunk.",
          "DTP requires an Etherchannel to connect to a Layer 3 device.",
          "The switchport must be configured as 'dynamic auto' when connecting to routers."
        ],
        answer: 1,
        explanation: "DTP is a switch-to-switch protocol. Routers do not speak DTP, so the switchport will fail to negotiate a trunk and fall back to access mode. The switchport must be statically set to 'switchport mode trunk'."
      },
      {
        id: "q21",
        prompt: "Two switches are connected via an 802.1Q trunk, but one switch is configured with Native VLAN 10 and the other with Native VLAN 20. Which protocol will actively detect this mismatch and issue a warning log message on the console?",
        options: [
          "DTP (Dynamic Trunking Protocol)",
          "VTP (VLAN Trunking Protocol)",
          "CDP (Cisco Discovery Protocol)",
          "STP (Spanning Tree Protocol)"
        ],
        answer: 2,
        explanation: "CDP messages exchange native VLAN information between neighbors. If it detects a mismatch, CDP generates a console warning (e.g., %CDP-4-NATIVE_VLAN_MISMATCH)."
      },
      {
        id: "q22",
        prompt: "Beyond security risks and data leakage, what is a severe operational consequence of leaving a native VLAN mismatch unresolved on an active trunk link?",
        options: [
          "The switch will crash due to infinite CPU interrupts.",
          "Spanning Tree (STP) may block the port to prevent loops due to BPDU inconsistencies.",
          "The trunk will automatically revert to ISL encapsulation.",
          "All VLANs on the trunk will be automatically placed into an err-disabled state."
        ],
        answer: 1,
        explanation: "Spanning Tree BPDUs traverse the native VLAN. If the native VLAN is mismatched, BPDUs are misinterpreted or leaked across broadcast domains, often prompting STP to block the port to prevent Layer 2 loops."
      }
    ]
  },
  {
    id: "vlan-security-and-operations",
    topicSlug: "switching-vlans-and-trunking",
    group: "VLAN Security & Operations",
    title: "VLAN Security & Operations Quiz",
    questions: [
      {
        id: "q1",
        prompt: "Which of the following statements correctly contrasts the Default VLAN with the Native VLAN?",
        options: [
          "The Default VLAN can be deleted, while the Native VLAN cannot.",
          "The Default VLAN is always VLAN 1 and cannot be deleted, while the Native VLAN can be changed.",
          "The Default VLAN is used for ISL trunks, while the Native VLAN is used for 802.1Q trunks.",
          "The Default VLAN carries tagged traffic, while the Native VLAN carries all control traffic."
        ],
        answer: 1,
        explanation: "VLAN 1 is the permanent Default VLAN and cannot be deleted. The Native VLAN defaults to VLAN 1 on an 802.1Q trunk but can be changed to any other VLAN."
      },
      {
        id: "q2",
        prompt: "On a standard Cisco 802.1Q trunk port, how is traffic for the native VLAN processed?",
        options: [
          "It is dropped by default.",
          "It is tagged with a 26-byte ISL header.",
          "It is sent untagged.",
          "It is tagged with VLAN ID 1."
        ],
        answer: 2,
        explanation: "To maintain backward compatibility and process frames faster, 802.1Q sends native VLAN traffic across the trunk without attaching a VLAN tag."
      },
      {
        id: "q3",
        prompt: "Which type of traffic is typically forwarded over the native VLAN?",
        options: [
          "Encrypted SSH management traffic.",
          "Inter-VLAN routing traffic from SVIs.",
          "User data from the IT department.",
          "Switching control frames such as STP messages and negotiation frames."
        ],
        answer: 3,
        explanation: "Critical switching control frames, including Spanning Tree Protocol (STP) messages and negotiation protocols, are carried over the untagged native VLAN."
      },
      {
        id: "q4",
        prompt: "An administrator mistakenly connects a standard PC directly to a switchport configured as an 802.1Q trunk. By default, which VLAN's traffic will the PC be able to send and receive?",
        options: [
          "VLAN 1, because it is sent untagged by default.",
          "None, a PC cannot understand trunk encapsulation.",
          "All VLANs, because the PC's NIC will operate in promiscuous mode.",
          "The highest numbered active VLAN on the trunk."
        ],
        answer: 0,
        explanation: "Because standard PCs do not understand 802.1Q tags, they will only be able to read and interact with the untagged frames, which belong to VLAN 1 (the default native VLAN) on a trunk port."
      },
      {
        id: "q5",
        prompt: "Switch 1 has a port in VLAN 10 and Switch 2 has a port in VLAN 20. These two ports are connected together using a standard untagged access cable. Assuming compatible IP subnets, can a PC in VLAN 10 communicate with a PC in VLAN 20?",
        options: [
          "No, the switches will detect a VLAN mismatch and block the port.",
          "Yes, because the uplink is untagged, the traffic passes between the ports as if they were on a single physical segment.",
          "No, because different VLAN numbers always require inter-VLAN routing.",
          "Yes, but only if both switches are configured to run ISL encapsulation."
        ],
        answer: 1,
        explanation: "Because the connection between the switches is untagged (an access link), neither switch is aware of the other's VLAN assignment. The frames flow between them seamlessly as a single broadcast domain."
      },
      {
        id: "q6",
        prompt: "Two PCs are placed in VLAN 10 on separate switches connected by a trunk. PC A is assigned 192.168.10.1/24 and PC B is assigned 192.168.10.2/25. Can these PCs communicate?",
        options: [
          "No, the mismatched subnet masks will cause the switch to drop the frames.",
          "Yes, because when the AND operation is performed with the subnet mask, both IPs fall into the same local network.",
          "No, the /25 PC will send traffic to its default gateway instead of directly to the /24 PC.",
          "Yes, because VLAN 10 automatically bridges all 192.168.10.x addresses regardless of mask."
        ],
        answer: 1,
        explanation: "Devices use the AND operation (IP address compared against their own subnet mask) to determine if a destination is local. Since 10.1 and 10.2 fall within the same local range for both the /24 and /25 masks, they will communicate directly at Layer 2."
      },
      {
        id: "q7",
        prompt: "What prerequisite allows a VLAN double-tagging attack to successfully cross a trunk link to a target switch?",
        options: [
          "The attacker must be connected to a trunk port on the first switch.",
          "The attacker's access VLAN must match the native VLAN of the trunk link.",
          "The attacker must have administrative access to the VMPS server.",
          "Both switches must be utilizing ISL encapsulation."
        ],
        answer: 1,
        explanation: "A double-tagging attack relies on the switch stripping off the outer tag. This only happens if the attacker's generated outer tag matches the untagged native VLAN of the trunk link."
      },
      {
        id: "q8",
        prompt: "In a VLAN double-tagging attack, what does the first switch do when it receives the attacker's maliciously crafted frame?",
        options: [
          "It reads the inner tag, routes it, and leaves the outer tag intact.",
          "It drops the frame due to a Maximum Transmission Unit (MTU) violation.",
          "It strips off the outer tag because it matches the native VLAN, and forwards the frame out the trunk with the inner tag still attached.",
          "It encapsulates both tags inside a new 802.1Q header and broadcasts it to all ports."
        ],
        answer: 2,
        explanation: "The first switch sees the outer tag, recognizes it as the native VLAN, and strips it off (as native VLANs are sent untagged over the trunk). It is unaware of the hidden inner tag, which is then sent across the trunk."
      },
      {
        id: "q9",
        prompt: "Why is a VLAN double-tagging attack generally classified as a one-way communication attack?",
        options: [
          "The attacker's PC can only transmit at half-duplex.",
          "The return traffic is dropped by the router's Access Control List (ACL).",
          "The return traffic from the victim is not double-tagged, so it cannot navigate back across the native VLAN to the attacker.",
          "The victim switch shuts down the port immediately after receiving the first malicious frame."
        ],
        answer: 2,
        explanation: "Because the victim device will reply with standard, single-tagged (or untagged) traffic, the return frames will not have the necessary forged tags to traverse back to the attacker's isolated VLAN."
      },
      {
        id: "q10",
        prompt: "Even though a double-tagging attack is typically one-way, why is it still considered a serious security threat?",
        options: [
          "It allows the attacker to silently capture and read all cross-VLAN traffic.",
          "It is sufficient to launch a Denial of Service (DoS) attack against devices in the victim VLAN.",
          "It enables the attacker to dynamically reconfigure the switch's running configuration.",
          "It bypasses port security by spoofing multiple MAC addresses simultaneously."
        ],
        answer: 1,
        explanation: "While the attacker cannot receive a reply, sending a continuous stream of malicious, one-way traffic is often enough to overwhelm a target host or service, causing a Denial of Service."
      },
      {
        id: "q11",
        prompt: "What is a basic, common method for mitigating VLAN double-tagging attacks on an 802.1Q trunk?",
        options: [
          "Disable DTP negotiation on the trunk port.",
          "Change the native VLAN from the default (VLAN 1) to an unused, dummy VLAN.",
          "Configure the trunk to use the ISL encapsulation protocol.",
          "Apply a BPDU guard to the trunk interface."
        ],
        answer: 1,
        explanation: "By changing the native VLAN to an unused \"black hole\" VLAN, you ensure that no access ports share the native VLAN with the trunk, stopping the first step of a double-tagging attack."
      },
      {
        id: "q12",
        prompt: "While changing the native VLAN to an unused VLAN helps, what is considered the most effective solution to prevent native VLAN abuse?",
        options: [
          "Configure the switch to attach a VLAN tag to native VLAN traffic as well.",
          "Disable the native VLAN feature globally across the switch.",
          "Manually assign every access port to the native VLAN.",
          "Enable port security on all trunk interfaces."
        ],
        answer: 0,
        explanation: "Tagging the native VLAN forces the switch to explicitly identify all traffic on the trunk. If an attacker tries to double-tag, the outer tag will not be stripped, nullifying the attack."
      },
      {
        id: "q13",
        prompt: "Which interface-level command is used to force a Cisco switch to tag native VLAN traffic on an 802.1Q trunk?",
        options: [
          "switchport trunk native vlan 1",
          "switchport trunk encapsulate native",
          "switchport trunk native vlan tagged",
          "vlan dot1q tag native"
        ],
        answer: 2,
        explanation: "The interface command `switchport trunk native vlan tagged` overrides the default 802.1Q behavior and attaches a 4-byte tag to native VLAN frames."
      },
      {
        id: "q14",
        prompt: "Why is the legacy ISL trunking protocol NOT susceptible to VLAN double-tagging attacks?",
        options: [
          "ISL encrypts the payload, making tag injection impossible.",
          "ISL does not utilize a native (untagged) VLAN; all VLAN traffic is tagged.",
          "ISL automatically authenticates the source MAC address of every frame.",
          "ISL limits trunks to the 1-1005 VLAN range, which drops extended tags."
        ],
        answer: 1,
        explanation: "Because ISL encapsulates the entire frame and tags all VLAN traffic without exception, there is no untagged native VLAN for an attacker to exploit."
      },
      {
        id: "q15",
        prompt: "Why was the concept of an untagged native VLAN originally implemented in the 802.1Q standard?",
        options: [
          "To provide a dedicated channel for encrypted SSH management.",
          "To process frames faster and maintain backward compatibility with non-VLAN aware devices (like hubs).",
          "To ensure routing protocols like OSPF can form neighbor adjacencies at Layer 2.",
          "To allow administrators to bypass access control lists during an emergency."
        ],
        answer: 1,
        explanation: "The native VLAN was designed to allow a trunk port to connect to legacy switches or hubs that do not understand 802.1Q headers, as well as to speed up the processing of untagged frames."
      },
      {
        id: "q16",
        prompt: "Which command correctly changes the native VLAN on a trunk port to VLAN 99?",
        options: [
          "switchport native vlan 99",
          "switchport mode trunk vlan 99",
          "switchport trunk allowed vlan 99",
          "switchport trunk native vlan 99"
        ],
        answer: 3,
        explanation: "The `switchport trunk native vlan <id>` command is used in interface configuration mode to assign a specific VLAN as the untagged native VLAN."
      },
      {
        id: "q17",
        prompt: "You configure 'switchport trunk native vlan 50' on a switchport, but you forgot to create VLAN 50 in the VLAN database. What happens to untagged traffic received on this trunk?",
        options: [
          "It is dropped because the native VLAN does not exist in the database.",
          "It is automatically forwarded to VLAN 1 instead.",
          "The switch automatically creates VLAN 50 in the database and forwards the traffic.",
          "It is broadcasted out all access ports on the switch."
        ],
        answer: 0,
        explanation: "Untagged frames arriving on a trunk are mapped to the configured native VLAN. If that VLAN has not been created in the local VLAN database, the switch has nowhere to forward it and drops the traffic."
      },
      {
        id: "q18",
        prompt: "VLAN double-tagging is one method of \"VLAN hopping.\" What is the other primary method used by attackers to perform a VLAN hopping attack?",
        options: [
          "MAC flooding to overflow the CAM table.",
          "Switch spoofing, where the attacker's device negotiates a trunk link with the switch.",
          "ARP poisoning the default gateway.",
          "BPDU spoofing to become the STP root bridge."
        ],
        answer: 1,
        explanation: "Switch spoofing relies on exploiting protocols like DTP to trick a switchport into becoming a trunk, granting the attacker's machine direct access to all VLANs traversing that link."
      },
      {
        id: "q19",
        prompt: "Two Cisco switches are connected via an 802.1Q trunk. Switch 1 has its native VLAN set to 1, and Switch 2 has its native VLAN set to 99. Which protocol will actively detect this misconfiguration and log warnings to the console?",
        options: [
          "VTP (VLAN Trunking Protocol)",
          "STP (Spanning Tree Protocol)",
          "DTP (Dynamic Trunking Protocol)",
          "CDP (Cisco Discovery Protocol)"
        ],
        answer: 3,
        explanation: "CDP periodically exchanges device information with neighbors, including native VLAN settings. A mismatch triggers a %CDP-4-NATIVE_VLAN_MISMATCH console error to alert administrators."
      },
      {
        id: "q20",
        prompt: "In addition to the interface-level command 'switchport trunk native vlan tagged', which global configuration command instructs a Cisco switch to tag native VLAN traffic across all 802.1Q trunks?",
        options: [
          "vtp native tag",
          "vlan dot1q tag native",
          "spanning-tree vlan native tag",
          "switchport global native tagged"
        ],
        answer: 1,
        explanation: "The global command `vlan dot1q tag native` forces the switch to tag the native VLAN on all 802.1Q trunks simultaneously, providing a network-wide mitigation against double-tagging attacks."
      },
      {
        id: "q21",
        prompt: "In a double-tagging attack, where does the attacker insert the VLAN tag of their intended victim?",
        options: [
          "Inside the payload data portion of the frame.",
          "As the outer 802.1Q tag, replacing the native VLAN tag.",
          "As the inner 802.1Q tag, immediately following the outer native VLAN tag.",
          "Inside the Source MAC address field."
        ],
        answer: 2,
        explanation: "The attacker crafts a frame with two 802.1Q tags. The outer tag matches the native VLAN (to cross the trunk), and the inner tag holds the ID of the target victim VLAN."
      },
      {
        id: "q22",
        prompt: "Which characteristic is exclusively true for the Default VLAN (VLAN 1) but NOT necessarily true for the Native VLAN?",
        options: [
          "It carries untagged traffic over a trunk link.",
          "It is used to transport spanning tree BPDUs.",
          "It cannot be deleted or renamed from the VLAN database.",
          "It can be reassigned using a switchport configuration command."
        ],
        answer: 2,
        explanation: "The Default VLAN (VLAN 1) is a permanent fixture in the switch operating system and cannot be deleted or renamed. The Native VLAN, however, is a port-level setting that can be changed to any existing standard VLAN."
      }
    ]
  },
  {
    id: "dhcp-dynamic-host-configuration-protocol",
    topicSlug: "switching-vlans-and-trunking",
    group: "DHCP (Dynamic Host Configuration Protocol)",
    title: "DHCP (Dynamic Host Configuration Protocol) Quiz",
    questions: [
      {
        id: "q1",
        prompt: "What is the primary purpose of a DHCP server in a network environment?",
        options: [
          "To dynamically assign IP address information to clients",
          "To translate private IP addresses to public IPs",
          "To resolve domain hostnames to IP addresses",
          "To encrypt traffic between a client and a web server"
        ],
        answer: 0,
        explanation: "DHCP helps network administrators dynamically configure IP information on client machines, avoiding the difficulty of manually assigning static IPs to large numbers of devices."
      },
      {
        id: "q2",
        prompt: "Which UDP ports are used by the DHCP server and the DHCP client?",
        options: [
          "Server listens on 68, client listens on 67",
          "Server listens on 67, client listens on 68",
          "Server listens on 53, client listens on 68",
          "Server listens on 67, client listens on 53"
        ],
        answer: 1,
        explanation: "All DHCP messages use UDP, with the server listening on port 67 and the client listening on port 68."
      },
      {
        id: "q3",
        prompt: "What does the DORA acronym stand for in the DHCP server-client handshake?",
        options: [
          "Discover, Observe, Request, Acknowledge",
          "Discover, Offer, Request, Ack",
          "Detect, Offer, Route, Ack",
          "Discover, Offer, Reply, Accept"
        ],
        answer: 1,
        explanation: "The DORA process consists of four steps: Discover (Client), Offer (Server), Request (Client), and Ack (Server)."
      },
      {
        id: "q4",
        prompt: "In a Windows environment, what happens if no DHCP server is available to provide an IP address?",
        options: [
          "The machine uses 0.0.0.0 as its permanent IP address.",
          "The machine prompts the user to enter a static IP address manually.",
          "The machine autoconfigures an IP address from the APIPA range 169.254.0.0/16.",
          "The machine broadcasts an ARP request asking another host to surrender its IP."
        ],
        answer: 2,
        explanation: "Windows machines use Automatic Private IP Address Allocation (APIPA) and assign themselves an IP in the 169.254.0.0/16 range when a DHCP server cannot be reached."
      },
      {
        id: "q5",
        prompt: "What are the source and destination IP addresses in a DHCP Discover message?",
        options: [
          "Src: 0.0.0.0, Dst: 255.255.255.255",
          "Src: 127.0.0.1, Dst: 255.255.255.255",
          "Src: 0.0.0.0, Dst: 192.168.1.1",
          "Src: 169.254.0.1, Dst: 255.255.255.255"
        ],
        answer: 0,
        explanation: "Because the client doesn't have an IP address yet, it uses 0.0.0.0 as the source and broadcasts to 255.255.255.255 to find a server."
      },
      {
        id: "q6",
        prompt: "In the DHCP Offer message, what information is typically provided to the client?",
        options: [
          "Only the available IP address and subnet mask.",
          "IP address, subnet mask, gateway IP, domain name, DNS server, and lease time.",
          "IP address, default gateway, and a static MAC address binding.",
          "Only the DNS server IP address and the company domain name."
        ],
        answer: 1,
        explanation: "The server responds with an offer containing a full suite of network configuration details, including IP, mask, gateway, DNS, domain name, and the lease time."
      },
      {
        id: "q7",
        prompt: "Which UDP ports are used in the DHCP Request message sent from the client?",
        options: [
          "Source UDP 67, Destination UDP 68",
          "Source UDP 68, Destination UDP 67",
          "Source UDP 67, Destination UDP 67",
          "Source UDP 68, Destination UDP 68"
        ],
        answer: 1,
        explanation: "Because it is sent by the client to the server, the source port is 68 (client) and the destination port is 67 (server)."
      },
      {
        id: "q8",
        prompt: "What is the specific purpose of the DHCP Ack message in the DORA process?",
        options: [
          "The client acknowledges it received the DHCP Offer.",
          "The server acknowledges that the client accepted the offered information.",
          "The switch acknowledges the new MAC address binding on its port.",
          "The router acknowledges the new IP route for the client."
        ],
        answer: 1,
        explanation: "The Ack (Acknowledgment) is the final step where the server confirms to the client that it has successfully recorded the lease and the client can begin using the IP."
      },
      {
        id: "q9",
        prompt: "What is the default DHCP lease period for most vendors?",
        options: [
          "24 hours",
          "7 days",
          "8 days",
          "30 days"
        ],
        answer: 2,
        explanation: "In most network vendors, the default lease period given to a client machine is 8 days."
      },
      {
        id: "q10",
        prompt: "At what point does a DHCP client first attempt to renew its IP lease?",
        options: [
          "At 25% of the lease period",
          "At 50% of the lease period",
          "At 87.5% of the lease period",
          "At 100% of the lease period"
        ],
        answer: 1,
        explanation: "The client tries to renew its lease by sending a DHCP Request message to the server when it reaches 50% of the lease period."
      },
      {
        id: "q11",
        prompt: "If the server does not acknowledge a client's first lease renewal request, when does the client try again?",
        options: [
          "At 75% of the lease period",
          "At 80% of the lease period",
          "At 87.5% of the lease period",
          "At 99% of the lease period"
        ],
        answer: 2,
        explanation: "If the 50% renewal attempt is ignored or fails, the client waits and tries again at 87.5% of the lease period."
      },
      {
        id: "q12",
        prompt: "What happens if a client's lease reaches 100% expiration without being successfully renewed?",
        options: [
          "The client keeps the IP address but cannot reach the default gateway.",
          "The client falls back to its last known good configuration permanently.",
          "The IP returns to the pool and the client must initiate the DORA process again.",
          "The client sends a DHCP Offer message to locate a new server."
        ],
        answer: 2,
        explanation: "Once the lease fully expires (100%), the client loses the right to use the IP, which returns to the server's pool. The client must restart the DORA process from the Discover step."
      },
      {
        id: "q13",
        prompt: "Which Cisco IOS command correctly creates a DHCP pool named VLAN10?",
        options: [
          "dhcp pool create VLAN10",
          "ip dhcp pool VLAN10",
          "pool dhcp VLAN10",
          "ip pool dhcp VLAN10"
        ],
        answer: 1,
        explanation: "The command to create a DHCP pool and enter DHCP configuration mode on a Cisco router is `ip dhcp pool <name>`."
      },
      {
        id: "q14",
        prompt: "Inside a Cisco DHCP pool configuration, how do you specify the default gateway that will be given to clients?",
        options: [
          "gateway 192.168.10.100",
          "default-gateway 192.168.10.100",
          "ip gateway 192.168.10.100",
          "default-router 192.168.10.100"
        ],
        answer: 3,
        explanation: "The command `default-router <ip>` is used inside the DHCP pool configuration to tell clients their gateway IP."
      },
      {
        id: "q15",
        prompt: "How do you configure a lease period of 2 days and 0 hours inside a Cisco DHCP pool?",
        options: [
          "lease 2 0",
          "lease 48 hours",
          "dhcp lease 2",
          "ip lease 2 0"
        ],
        answer: 0,
        explanation: "The command is `lease <days> <hours>`, so `lease 2 0` sets the lease period to exactly 2 days."
      },
      {
        id: "q16",
        prompt: "Which command displays a list of all IP addresses and their corresponding MAC addresses currently assigned by the Cisco DHCP server?",
        options: [
          "show ip dhcp pool",
          "show ip dhcp binding",
          "show dhcp clients",
          "show ip dhcp leases"
        ],
        answer: 1,
        explanation: "The `show ip dhcp binding` command verifies the active leases by displaying the IPs mapped to client MAC addresses."
      },
      {
        id: "q17",
        prompt: "Why would an administrator use the command `clear ip dhcp binding *` on a router?",
        options: [
          "To completely delete the DHCP pool configuration from the running-config.",
          "To reset a single specific IP assignment during a lab exercise.",
          "To refresh and clear all currently active DHCP bindings.",
          "To restart the router's DHCP service daemon."
        ],
        answer: 2,
        explanation: "The `clear ip dhcp binding *` command releases all active IP bindings in the router's database, forcing all clients to renew or request new leases."
      },
      {
        id: "q18",
        prompt: "During the DORA process, which two messages are typically sent as broadcasts by the client?",
        options: [
          "Discover and Request",
          "Offer and Ack",
          "Discover and Offer",
          "Request and Ack"
        ],
        answer: 0,
        explanation: "The client broadcasts the initial Discover to find any server, and broadcasts the Request to tell all listening servers which Offer it is accepting."
      },
      {
        id: "q19",
        prompt: "A PC completes the DORA process and can ping devices on its own subnet, but cannot ping external internet addresses. Which DHCP pool configuration is most likely missing?",
        options: [
          "network 192.168.10.0 255.255.255.0",
          "dns-server 8.8.8.8",
          "default-router 192.168.10.100",
          "domain-name mycompany.com"
        ],
        answer: 2,
        explanation: "Without a configured `default-router`, the client won't know how to leave its local subnet to reach external networks."
      },
      {
        id: "q20",
        prompt: "If a DHCP client and the DHCP server are on completely different subnets, how does the client's broadcast Discover message reach the server?",
        options: [
          "The switch converts the broadcast into a multicast frame.",
          "A router is configured with an 'ip helper-address' to forward the request as a unicast.",
          "The client sends a unicast Discover directly to the server's IP address.",
          "The DHCP server listens on all subnets simultaneously by default."
        ],
        answer: 1,
        explanation: "Routers drop broadcasts by default. An 'ip helper-address' (DHCP Relay) must be configured on the router's interface to forward the broadcast as a unicast packet to the remote DHCP server."
      },
      {
        id: "q21",
        prompt: "In a scenario where a DHCP server cannot satisfy a client's Request (for example, the requested IP is already taken), what message does the server reply with?",
        options: [
          "DHCP Decline",
          "DHCP Release",
          "DHCP NAK (Negative Acknowledgment)",
          "DHCP Drop"
        ],
        answer: 2,
        explanation: "A DHCP NAK is sent by the server to tell the client that its request for a specific IP address is denied, forcing the client to restart the Discover process."
      },
      {
        id: "q22",
        prompt: "To prevent malicious actors from connecting a rogue DHCP server to the network and handing out incorrect gateway addresses, which Layer 2 security feature is commonly implemented on switches?",
        options: [
          "Port Security",
          "DHCP Snooping",
          "Dynamic ARP Inspection",
          "IP Source Guard"
        ],
        answer: 1,
        explanation: "DHCP Snooping is a security feature that drops DHCP Offer and Ack messages from untrusted ports, ensuring clients only get IP configurations from authorized servers."
      },

      {
        id: "q23",
        prompt: "What is the primary reason an IP Helper Address (DHCP Relay) is required when a DHCP server is placed in a different network than the clients?",
        options: [
          "Clients do not know the subnet mask of their own network.",
          "Routers block broadcast traffic by default, preventing the Discover message from reaching the server.",
          "DHCP servers only respond to unicast messages by default.",
          "The DHCP protocol requires a relay agent to encrypt the payload."
        ],
        answer: 1,
        explanation: "DHCP clients broadcast their Discover messages. Because routers do not forward broadcasts, the request will never reach a remote DHCP server without a relay agent."
      },
      {
        id: "q24",
        prompt: "What is the Cisco-specific term for a DHCP Relay Agent?",
        options: [
          "IP Helper Address",
          "DHCP Forwarder",
          "Broadcast Unicast Translator (BUT)",
          "IP DHCP Relay"
        ],
        answer: 0,
        explanation: "In Cisco IOS, the feature used to configure a DHCP Relay Agent is called the IP Helper Address."
      },
      {
        id: "q25",
        prompt: "Where must the `ip helper-address` command be configured on a Cisco multilayer switch or router?",
        options: [
          "On the physical interface connected to the DHCP server.",
          "On the global configuration mode of the DHCP server.",
          "On the Gateway (GW) interface of the client's network, such as an SVI or subinterface.",
          "On the client's access port interface."
        ],
        answer: 2,
        explanation: "The helper address must be applied to the interface that acts as the default gateway for the broadcasting clients (e.g., the SVI or subinterface)."
      },
      {
        id: "q26",
        prompt: "How does the IP Helper Address modify the DHCP Discover packet before sending it to the remote server?",
        options: [
          "It changes the destination MAC address to the client's MAC address.",
          "It encapsulates the broadcast inside a TCP segment.",
          "It converts the broadcast message into a unicast communication directed at the server.",
          "It changes the UDP destination port from 67 to 80."
        ],
        answer: 2,
        explanation: "The IP Helper converts the local L2/L3 broadcast packet into a unicast packet routed directly to the original DHCP server's IP address."
      },
      {
        id: "q27",
        prompt: "When the router forwards the relayed DHCP Discover to the remote server, what does it use as the source IP address in the packet?",
        options: [
          "0.0.0.0",
          "255.255.255.255",
          "The DHCP server's IP address",
          "The Gateway interface's IP address"
        ],
        answer: 3,
        explanation: "The router places the IP address of the interface that received the broadcast (the client's gateway) into the source IP field of the unicast packet. (e.g., changing 0.0.0.0 to the GW IP)."
      },
      {
        id: "q28",
        prompt: "You are configuring a Router on a Stick (RoaS) environment. The client VLAN is 10 and the remote DHCP server is 4.4.4.1. Which set of commands correctly applies the helper address?",
        options: [
          "interface f0/0.10 \\n ip helper-address 4.4.4.1",
          "interface f0/0 \\n ip dhcp relay 4.4.4.1",
          "ip dhcp pool VLAN10 \\n helper-address 4.4.4.1",
          "interface vlan 10 \\n ip forward-protocol 4.4.4.1"
        ],
        answer: 0,
        explanation: "In a RoaS setup, the gateway for VLAN 10 is the subinterface (f0/0.10). The command `ip helper-address 4.4.4.1` must be applied directly to this subinterface."
      },
      {
        id: "q29",
        prompt: "How does the remote DHCP server know which specific IP pool to select a lease from when it receives a relayed DHCP Discover?",
        options: [
          "It assigns an IP based on the client's MAC address.",
          "It looks at the source IP address (the gateway IP) of the relayed unicast packet.",
          "The router adds a VLAN tag to the DHCP payload.",
          "The server sends a ping broadcast to see which subnets are empty."
        ],
        answer: 1,
        explanation: "The DHCP server checks the source IP address of the incoming unicast packet (which is the client's default gateway) and matches it to a DHCP pool containing that network."
      },
      {
        id: "q30",
        prompt: "Which command is the most direct way to verify if an IP helper address has been applied to an SVI for VLAN 10?",
        options: [
          "show ip dhcp binding",
          "show ip dhcp pool",
          "show run interface vlan 10",
          "show ip route"
        ],
        answer: 2,
        explanation: "The `show run interface vlan 10` command displays the running configuration for that specific SVI, allowing you to see if the `ip helper-address` command is present."
      },
      {
        id: "q31",
        prompt: "In addition to DHCP (UDP ports 67 and 68), which of the following broadcast types does the Cisco `ip helper-address` command forward by default?",
        options: [
          "TFTP and DNS broadcasts",
          "ARP requests and replies",
          "OSPF and EIGRP multicast hellos",
          "ICMP echo requests"
        ],
        answer: 0,
        explanation: "By default, the `ip helper-address` command forwards 8 specific UDP broadcast ports, including DHCP/BOOTP (67/68), TFTP (69), DNS (53), Time (37), TACACS (49), and NetBIOS (137/138)."
      },
      {
        id: "q32",
        prompt: "You configured an `ip helper-address` on the gateway, and you can ping the remote DHCP server from the router. However, clients are still not receiving IP addresses. What is a common real-world routing issue that causes this failure?",
        options: [
          "The DHCP server is running out of MAC addresses.",
          "The clients are sending unicast Discover messages.",
          "The DHCP server lacks a return route back to the client's subnet (the gateway's IP).",
          "The router requires an ACL to permit UDP port 80."
        ],
        answer: 2,
        explanation: "Even if the router can reach the server, the remote DHCP server must have a routing table entry (or default route) pointing back to the client's subnet so it can successfully return the DHCP Offer."
      }
    ]
  },
  {
    id: "vtp-vlan-trunking-protocol",
    topicSlug: "switching-vlans-and-trunking",
    group: "VTP (VLAN Trunking Protocol)",
    title: "VTP (VLAN Trunking Protocol) Quiz",
    questions: [
      {
        id: "q1",
        prompt: "What is the primary purpose of the VLAN Trunking Protocol (VTP)?",
        options: [
          "To encrypt VLAN traffic over trunk links.",
          "To automatically negotiate trunking encapsulation.",
          "To simplify VLAN database management across a network.",
          "To prevent Layer 2 switching loops in redundant topologies."
        ],
        answer: 2,
        explanation: "VTP allows network administrators to manage and maintain a consistent VLAN database centrally, avoiding the difficult task of configuring VLANs manually on every single switch."
      },
      {
        id: "q2",
        prompt: "Who developed the VLAN Trunking Protocol (VTP)?",
        options: [
          "IEEE",
          "IETF",
          "Cisco",
          "Juniper"
        ],
        answer: 2,
        explanation: "VTP is a Cisco-proprietary technology and is only supported on Cisco networking equipment."
      },
      {
        id: "q3",
        prompt: "What type of architecture does VTP use to distribute VLAN information?",
        options: [
          "Peer-to-Peer",
          "Server-Client",
          "Hub-and-Spoke",
          "Ring-and-Token"
        ],
        answer: 1,
        explanation: "VTP uses a Server-Client architecture, where one or more switches are configured as VTP servers and the remaining switches act as VTP clients."
      },
      {
        id: "q4",
        prompt: "In a VTP Server-Client architecture, where must an administrator make changes to the VLAN database?",
        options: [
          "On any switch in the network.",
          "Only on the VTP Client switches.",
          "Only on the VTP Server switches.",
          "Only on the designated Root Bridge."
        ],
        answer: 2,
        explanation: "VLAN database changes (creating, modifying, or deleting VLANs) are made exclusively on the VTP server switches, which then push those changes out to the clients."
      },
      {
        id: "q5",
        prompt: "How does a VTP server share the updated VLAN database with other switches in the network?",
        options: [
          "By periodically sending a VTP advertisement.",
          "By sending an ARP broadcast to all access ports.",
          "By querying a centralized DNS server.",
          "By uploading a text file to a TFTP server."
        ],
        answer: 0,
        explanation: "The server periodically shares the new, updated VLAN database via a VTP advertisement to the other switches in the topology."
      },
      {
        id: "q6",
        prompt: "What action does a VTP client take when it receives a new VTP advertisement?",
        options: [
          "It stores it in a temporary buffer and asks the administrator to approve it.",
          "It accepts and stores it as its current VLAN database, then shares it with other clients.",
          "It ignores the advertisement unless its own database is completely empty.",
          "It forwards it to other clients but keeps its own local database unchanged."
        ],
        answer: 1,
        explanation: "When a client switch receives the new VLAN database, it automatically accepts and stores it as its own, and then forwards the advertisement to other clients."
      },
      {
        id: "q7",
        prompt: "Which type of physical connection is required between switches for VTP advertisements to be exchanged successfully?",
        options: [
          "Active access interfaces",
          "Active trunk interfaces",
          "Active routed interfaces",
          "Active management interfaces"
        ],
        answer: 1,
        explanation: "For VTP to function, trunk interfaces must be up and running between the switches."
      },
      {
        id: "q8",
        prompt: "Which VLAN is responsible for carrying VTP advertisements across a trunk link?",
        options: [
          "VLAN 1 only",
          "The highest numbered VLAN",
          "The lowest numbered VLAN",
          "The native VLAN"
        ],
        answer: 3,
        explanation: "VTP advertisements pass through the trunk port via the native VLAN."
      },
      {
        id: "q9",
        prompt: "What happens if the native VLAN is removed or not allowed on a trunk interface connecting two VTP switches?",
        options: [
          "Switches will not receive VTP advertisements.",
          "VTP will automatically fall back to using VLAN 1.",
          "VTP advertisements will be sent as standard untagged broadcast traffic.",
          "The trunk will automatically shut down due to a VTP violation."
        ],
        answer: 0,
        explanation: "Because VTP advertisements ride on the native VLAN, if the native VLAN is not allowed or configured on the trunk, VTP updates will be blocked."
      },
      {
        id: "q10",
        prompt: "Can VTP advertisements be transmitted out of standard switch access ports?",
        options: [
          "Yes, if the access port belongs to VLAN 1.",
          "Yes, to any device listening on the network.",
          "No, VTP advertisements only pass through trunk ports.",
          "No, they only pass through loopback interfaces."
        ],
        answer: 2,
        explanation: "VTP advertisements do not pass through access ports; they exclusively pass through trunk interfaces."
      },
      {
        id: "q11",
        prompt: "Which of the following statements about VTP domains is true?",
        options: [
          "A switch can be part of multiple VTP domains simultaneously.",
          "The domain name is case-insensitive.",
          "A switch can only be part of a single VTP domain.",
          "The domain name must match the switch's hostname."
        ],
        answer: 2,
        explanation: "Every switch must be part of the same VTP domain to sync, and a switch can only belong to one single VTP domain at a time."
      },
      {
        id: "q12",
        prompt: "A network administrator configures one switch with the VTP domain 'CCNA' and another with 'ccna'. Will VTP synchronize the VLAN database between them?",
        options: [
          "Yes, because domain names are not case-sensitive.",
          "Yes, because the letters are identical regardless of case.",
          "No, because a switch can only belong to domains with numbers.",
          "No, because the VTP domain name is case-sensitive."
        ],
        answer: 3,
        explanation: "The VTP domain name is strictly case-sensitive, meaning 'CCNA' and 'ccna' are treated as two entirely different domains."
      },
      {
        id: "q13",
        prompt: "Which hashing algorithm does VTP use to authenticate its advertisements when a password is configured?",
        options: [
          "SHA-256",
          "MD5",
          "AES-128",
          "RSA"
        ],
        answer: 1,
        explanation: "VTP passwords use the MD5 (Message-Digest 5) hashing algorithm to authenticate VTP advertisements."
      },
      {
        id: "q14",
        prompt: "When configuring a VTP password across multiple switches, which rule must be followed?",
        options: [
          "The password must be exactly 8 characters long.",
          "The password must match exactly on all switches and is case-sensitive.",
          "The password must be updated every 30 days.",
          "The password is only required on the VTP server."
        ],
        answer: 1,
        explanation: "For authentication to succeed, the password must be identical on all switches and, like the domain name, is case-sensitive."
      },
      {
        id: "q15",
        prompt: "How many versions of the VLAN Trunking Protocol (VTP) currently exist?",
        options: [
          "1",
          "2",
          "3",
          "4"
        ],
        answer: 2,
        explanation: "There are 3 versions of VTP: V1, V2, and V3."
      },
      {
        id: "q16",
        prompt: "Which VTP version is considered the default version on Cisco switches?",
        options: [
          "VTP V1",
          "VTP V2",
          "VTP V3",
          "VTP V4"
        ],
        answer: 1,
        explanation: "VTP V2 is the default version running on Cisco switches."
      },
      {
        id: "q17",
        prompt: "An engineer is attempting to mix switches running VTP Version 1, Version 2, and Version 3 in the same topology. What is the expected behavior?",
        options: [
          "The switches will automatically negotiate down to VTP V1.",
          "The switches will synchronize seamlessly because all versions are backwards compatible.",
          "The switches will not synchronize because VTP versions are not compatible.",
          "Only VTP V2 and V3 will synchronize; V1 will be ignored."
        ],
        answer: 2,
        explanation: "The switches in the topology must run the exact same VTP version because the different versions are not compatible with one another."
      },
      {
        id: "q18",
        prompt: "A network administrator types the command to create VLAN 50 on a switch, but receives an error stating the device is in VTP Client mode. Why does this happen?",
        options: [
          "Client switches require an MD5 password to create VLANs locally.",
          "Client switches cannot modify the VLAN database; changes must be made on the VTP Server.",
          "Client switches can only delete VLANs, not create new ones.",
          "Client switches must first be upgraded to VTP Version 3."
        ],
        answer: 1,
        explanation: "In a Server-Client VTP architecture, clients receive and accept the database but cannot natively create, modify, or delete VLANs themselves."
      },
      {
        id: "q19",
        prompt: "Which of the following combinations must perfectly match between two switches for VTP to successfully synchronize the VLAN database?",
        options: [
          "VTP domain, VTP password, and VTP version.",
          "VTP domain, VTP revision number, and Native VLAN.",
          "VTP password, VTP version, and switch hostname.",
          "VTP domain, spanning-tree mode, and trunk encapsulation."
        ],
        answer: 0,
        explanation: "To participate in the same VTP synchronization process, switches require the exact same VTP domain name, VTP password, and VTP version."
      },
      {
        id: "q20",
        prompt: "Which of the following best describes 'VTP Transparent Mode'?",
        options: [
          "A mode where the switch acts as a backup VTP Server if the primary fails.",
          "A mode where the switch maintains its own independent VLAN database and forwards VTP advertisements without syncing its own.",
          "A mode where the switch completely ignores and drops all VTP advertisements.",
          "A mode where the switch forces all other switches to erase their VLAN databases."
        ],
        answer: 1,
        explanation: "Transparent mode switches do not synchronize their database with VTP Servers, but they do forward VTP advertisements to other switches to keep the VTP domain functioning."
      },
      {
        id: "q21",
        prompt: "What specific metric does a VTP switch check inside a VTP advertisement to determine if it should overwrite its current VLAN database?",
        options: [
          "The MD5 Hash Length",
          "The VTP Priority Value",
          "The Configuration Revision Number",
          "The MAC Address of the VTP Server"
        ],
        answer: 2,
        explanation: "The Configuration Revision Number increments with every change. Switches always adopt the VLAN database with the highest revision number, assuming it is the most recent update."
      },

      {
        "id": "q22",
        "prompt": "Which VTP version is the default on Cisco switches?",
        "options": [
          "VTP Version 1",
          "VTP Version 2",
          "VTP Version 3",
          "VTP Version 4"
        ],
        "answer": 1,
        "explanation": "VTP Version 2 is the default version enabled on Cisco switches."
      },
      {
        "id": "q23",
        "prompt": "What is a major limitation of VTP Version 1 compared to later versions?",
        "options": [
          "It supports only the old VLAN range (1-1005) and ISL trunking.",
          "It requires a primary and secondary server.",
          "It enforces MD5 authentication by default.",
          "It automatically forces all switches into Client mode."
        ],
        "answer": 0,
        "explanation": "VTP Version 1 only supports the standard VLAN range (1-1005), supports only ISL trunking, and has no authentication."
      },
      {
        "id": "q24",
        "prompt": "Which trunking encapsulation protocols are supported by VTP Version 2?",
        "options": [
          "Only ISL",
          "Only 802.1Q (dot1q)",
          "Both ISL and dot1q",
          "Neither; VTP operates independently of trunking encapsulation"
        ],
        "answer": 2,
        "explanation": "Unlike VTP Version 1 which only supports ISL, Version 2 supports both ISL and dot1q trunking."
      },
      {
        "id": "q25",
        "prompt": "Which VTP version supports the extended VLAN range (1-4094) and introduces a primary/secondary server mechanism to prevent accidental overwrites?",
        "options": [
          "VTP Version 1",
          "VTP Version 2",
          "VTP Version 2.5",
          "VTP Version 3"
        ],
        "answer": 3,
        "explanation": "VTP Version 3 supports the full 1-4094 VLAN range, improves authentication, and uses a primary/secondary server model for better database protection."
      },
      {
        "id": "q26",
        "prompt": "Are VTP Version 1 and VTP Version 2 compatible with each other in the same domain?",
        "options": [
          "Yes, V2 is perfectly backwards compatible with V1.",
          "Yes, but only if MD5 authentication is disabled.",
          "No, VTP Version 1 is not compatible with Version 2.",
          "No, unless the switches are connected via an access port."
        ],
        "answer": 2,
        "explanation": "VTP versions are not compatible. A switch running VTP Version 1 cannot synchronize with a switch running VTP Version 2."
      },
      {
        "id": "q27",
        "prompt": "What is the default VTP mode for Cisco switches out of the box?",
        "options": [
          "Server Mode",
          "Client Mode",
          "Transparent Mode",
          "Off Mode"
        ],
        "answer": 0,
        "explanation": "By default, every Cisco switch operates in VTP Server mode."
      },
      {
        "id": "q28",
        "prompt": "Which operation is restricted when a switch is operating in VTP Client mode?",
        "options": [
          "Forwarding VTP advertisements out of its trunk ports.",
          "Creating, modifying, or deleting VLANs in the local database.",
          "Passing traffic for VLANs that do not exist on the VTP server.",
          "Resetting the VTP revision number to zero."
        ],
        "answer": 1,
        "explanation": "In Client mode, an administrator cannot manually create, modify, or delete VLANs. The switch completely depends on the database received from the VTP Server."
      },
      {
        "id": "q29",
        "prompt": "How does a switch in VTP Transparent mode handle VTP advertisements sent by the Server?",
        "options": [
          "It accepts the advertisement and updates its own VLAN database.",
          "It blocks the advertisement and prevents it from crossing the switch.",
          "It forwards the advertisement to other clients but does not update its own database.",
          "It modifies the advertisement to set the revision number to zero before forwarding."
        ],
        "answer": 2,
        "explanation": "A Transparent switch maintains its own independent VLAN database and ignores the server's database, but it still politely forwards the VTP frames out its trunk ports to other clients."
      },
      {
        "id": "q30",
        "prompt": "Across which VLAN does a VTP server send its VLAN database advertisements over a trunk port?",
        "options": [
          "VLAN 1 only",
          "The highest active VLAN",
          "The management VLAN",
          "The native VLAN"
        ],
        "answer": 3,
        "explanation": "VTP advertisements, containing the vlan.dat database, are always sent across trunk ports using the native VLAN."
      },
      {
        "id": "q31",
        "prompt": "Why is VTP Transparent mode often used in production networks?",
        "options": [
          "To isolate a switch's VLAN database from the VTP domain for security.",
          "To allow a switch to act as a backup VTP Server.",
          "To automatically encrypt all VLAN traffic passing through the switch.",
          "To permit the creation of extended range VLANs in VTP Version 1."
        ],
        "answer": 0,
        "explanation": "Transparent mode allows a switch to be isolated from the rest of the topology. Because it ignores incoming VTP advertisements, its database cannot be accidentally overwritten."
      },
      {
        "id": "q32",
        "prompt": "How do VTP Versions 1 and 2 handle the configuration of Private VLANs?",
        "options": [
          "They allow Private VLANs to be created on the VTP Server and synced to all clients.",
          "They only support Private VLAN configuration if the switch is in Transparent mode.",
          "They completely lack support for Private VLANs under all circumstances.",
          "They require MD5 authentication to be enabled before creating a Private VLAN."
        ],
        "answer": 1,
        "explanation": "In VTP versions 1 and 2, Private VLANs can only be configured if the switch is placed in Transparent mode."
      },
      {
        "id": "q33",
        "prompt": "Which statement correctly describes Private VLAN support in VTP Version 3?",
        "options": [
          "Private VLANs are deprecated in VTP Version 3.",
          "Private VLANs are only supported on the secondary server.",
          "Private VLANs still require the switch to be in Transparent mode.",
          "Private VLANs can be created on the server and shared to clients via VTP advertisements."
        ],
        "answer": 3,
        "explanation": "VTP Version 3 upgraded its feature set to allow Private VLANs to be created centrally on the server and distributed to all client switches."
      },
      {
        "id": "q34",
        "prompt": "What is the core conceptual purpose of a Private VLAN?",
        "options": [
          "To encrypt traffic crossing a trunk link.",
          "To control a VLAN with another VLAN for isolating specific groups of devices.",
          "To hide the switch's management IP address from end users.",
          "To automatically assign IP addresses dynamically without DHCP."
        ],
        "answer": 1,
        "explanation": "Private VLANs are used to control a VLAN with another VLAN, subdividing a broadcast domain so different groups or categories of devices have controlled reachability."
      },
      {
        "id": "q35",
        "prompt": "Within a Private VLAN, what type of port allows connected devices to communicate with each other freely?",
        "options": [
          "Community port",
          "Isolated port",
          "Promiscuous port",
          "Trunk port"
        ],
        "answer": 0,
        "explanation": "Devices connected to Community ports can reach each other as long as they belong to the same community."
      },
      {
        "id": "q36",
        "prompt": "In a Private VLAN setup, what is the behavior of an Isolated port?",
        "options": [
          "It can reach all devices within its own community.",
          "It drops all traffic except spanning-tree BPDUs.",
          "It has no reachability to other devices, except through the gateway.",
          "It can only communicate with other Isolated ports on the same switch."
        ],
        "answer": 2,
        "explanation": "An Isolated port is completely blocked from talking to any other port in the Private VLAN except for the gateway (the Promiscuous port)."
      },
      {
        "id": "q37",
        "prompt": "Which type of Private VLAN port acts as the gateway and can be accessed by anyone?",
        "options": [
          "Isolated port",
          "Community port",
          "Access port",
          "Promiscuous port"
        ],
        "answer": 3,
        "explanation": "The Promiscuous port has full reachability to all other ports (both community and isolated) and is typically connected to the router or gateway."
      },
      {
        "id": "q38",
        "prompt": "What does the VTP configuration revision number represent?",
        "options": [
          "The number of VTP servers currently active in the domain.",
          "A 32-bit number indicating the freshness of the VLAN database; higher means newer.",
          "The VTP version currently running on the switch.",
          "The total number of VLANs configured on the local switch."
        ],
        "answer": 1,
        "explanation": "The revision number is a 32-bit integer that tracks updates. A higher revision number dictates which VLAN database is the most recent."
      },
      {
        "id": "q39",
        "prompt": "Which action causes a VTP Server to increment its configuration revision number?",
        "options": [
          "Creating, modifying, or deleting a VLAN.",
          "Rebooting the switch.",
          "Changing the VTP mode to transparent.",
          "Plugging in a new device to an access port."
        ],
        "answer": 0,
        "explanation": "Whenever the VLAN database is changed by creating, modifying, or deleting a VLAN, the switch automatically increments the revision number."
      },
      {
        "id": "q40",
        "prompt": "What is the recommended method to reset a switch's VTP configuration revision number to zero?",
        "options": [
          "Reboot the switch while holding the Mode button.",
          "Enter the command `clear vtp revision`.",
          "Temporarily change the VTP mode to Transparent, then back.",
          "Delete the `startup-config` file."
        ],
        "answer": 2,
        "explanation": "Changing the VTP mode to Transparent instantly resets the switch's revision number to zero. It can then be safely changed back to Client or Server mode."
      },
      {
        "id": "q41",
        "prompt": "What happens if a new VTP Client switch with a blank VLAN database and a higher revision number is connected to a production network?",
        "options": [
          "The Server will reject the Client's database due to a mode mismatch.",
          "The Client will automatically downgrade its revision number to match the Server.",
          "The Client will crash because a blank database is invalid.",
          "Every switch will accept the blank database, deleting their own VLANs and causing a network outage."
        ],
        "answer": 3,
        "explanation": "Because the Client has a higher revision number, all other switches (even Servers) assume the Client's empty database is the newest version. They will sync to it, erasing their own VLANs and bringing the network down."
      },
      {
        "id": "q42",
        "prompt": "Which global configuration command assigns a switch to the VTP domain named \"CORP\"?",
        "options": [
          "vtp domain CORP",
          "domain vtp CORP",
          "set vtp domain CORP",
          "vlan domain CORP"
        ],
        "answer": 0,
        "explanation": "The correct command to set the VTP domain is `vtp domain <domain-name>`."
      },
      {
        "id": "q43",
        "prompt": "Which command configures a switch so it maintains its own independent VLAN database while forwarding VTP updates to others?",
        "options": [
          "vtp mode client",
          "vtp mode server",
          "vtp mode transparent",
          "vtp mode independent"
        ],
        "answer": 2,
        "explanation": "The command `vtp mode transparent` places the switch in Transparent mode, allowing it to act independently while keeping the VTP chain unbroken for other switches."
      },
      {
        "id": "q44",
        "prompt": "Which privileged EXEC command shows the VTP version, domain name, mode, and configuration revision number?",
        "options": [
          "show vlan brief",
          "show vtp status",
          "show vtp counters",
          "show running-config vtp"
        ],
        "answer": 1,
        "explanation": "The `show vtp status` command is the primary verification tool for viewing the domain, mode, version, and revision number."
      },
      {
        "id": "q45",
        "prompt": "Which command is used specifically to verify the configured MD5 hash password for VTP?",
        "options": [
          "show vtp status",
          "show running-config password",
          "show vlan password",
          "show vtp password"
        ],
        "answer": 3,
        "explanation": "The `show vtp password` command displays the password configured for the VTP domain."
      },
      {
        "id": "q46",
        "prompt": "In VTP Version 2, what happens if a switch in Transparent mode receives a VTP advertisement for a domain name different from its own?",
        "options": [
          "It drops the advertisement and logs a VTP domain mismatch error.",
          "It forwards the advertisement anyway (Domain-independent transparent passthrough).",
          "It temporarily changes its domain name to match, forwards the packet, and changes back.",
          "It overwrites its own database because domain names are ignored in V2."
        ],
        "answer": 1,
        "explanation": "VTP Version 2 features domain-independent transparent passthrough, meaning a transparent switch will forward a VTP advertisement out its trunk ports even if the domain name doesn't match its own."
      },
      {
        "id": "q47",
        "prompt": "By default, where is the VTP VLAN database (vlan.dat) physically stored on a Cisco switch?",
        "options": [
          "In the running-config file.",
          "On an external TFTP server.",
          "In the switch's flash memory.",
          "In the NVRAM alongside the startup-config."
        ],
        "answer": 2,
        "explanation": "The VLAN database is stored in a file named `vlan.dat` located in the switch's flash memory, which is why erasing the startup-config doesn't delete the VLANs."
      },
      {
        "id": "q48",
        "prompt": "Besides changing the switch to Transparent mode, what is another documented way to safely reset the VTP configuration revision number to zero before deploying a switch?",
        "options": [
          "Erasing the NVRAM.",
          "Changing the VTP domain name to a bogus name, then changing it back to the correct name.",
          "Disabling the switch's trunk ports for 60 seconds.",
          "Upgrading the switch from VTP Version 2 to Version 3."
        ],
        "answer": 1,
        "explanation": "Changing the VTP domain name automatically resets the revision number to zero. You can change it to a fake name and then back to the correct domain to safely clear the revision counter."
      },
      {
        id: "q49",
        prompt: "A technician accidentally connects an old lab switch configured as a VTP Client to the production network. Why might this accidentally wipe the production VLAN database?",
        options: [
          "Because VTP Clients always overwrite VTP Servers by default.",
          "Because the lab switch might have a higher VTP Configuration Revision Number than the production server.",
          "Because the lab switch will flood the network with BPDU frames.",
          "Because VTP V1 always overrides VTP V2 and V3 databases."
        ],
        answer: 1,
        explanation: "If a new switch (even in Client mode) has the same domain and password but a higher Configuration Revision Number, the other switches (including Servers) will believe its database is newer and overwrite their own."
      },
    ]
  },
  {
    id: "etherchannel-link-aggregation",
    topicSlug: "switching-vlans-and-trunking",
    group: "EtherChannel (Link Aggregation)",
    title: "EtherChannel (Link Aggregation) Quiz",
    questions: [
      {
        id: "q1",
        prompt: "What is the primary architectural purpose of configuring an Etherchannel between two switches?",
        options: [
          "To bypass the Spanning Tree Protocol entirely across the network.",
          "To logically bundle multiple physical links into one, providing higher bandwidth and redundancy.",
          "To allow Layer 2 frames to be routed over Layer 3 network boundaries.",
          "To split a single high-speed link into multiple virtual VLAN connections."
        ],
        answer: 1,
        explanation: "Etherchannel (or Link Aggregation) groups multiple physical links into a single logical port-channel, aggregating their bandwidth and providing seamless redundancy if one link fails."
      },
      {
        id: "q2",
        prompt: "How does the Spanning Tree Protocol (STP) handle an active, fully formed Etherchannel bundle?",
        options: [
          "It treats the entire bundle as a single logical link, so member ports are not blocked.",
          "It disables STP automatically on all bundled ports.",
          "It places half of the bundled ports into a blocking state for redundancy.",
          "It treats each link individually and blocks redundant connections."
        ],
        answer: 0,
        explanation: "To STP, the logical port-channel interface appears as a single connection, allowing all physical member links to forward traffic simultaneously without causing Layer 2 loops."
      },
      {
        id: "q3",
        prompt: "Two switches are connected with four parallel cables. Without Etherchannel configured, what will Spanning Tree Protocol (STP) do to these links?",
        options: [
          "It will load balance traffic across all four links equally.",
          "It will disable the switchports automatically.",
          "It will place three of the links into a blocking state to prevent Layer 2 loops.",
          "It will merge them into a temporary LAG automatically."
        ],
        answer: 2,
        explanation: "Without Etherchannel to bundle them logically, STP sees four parallel paths and will block three of them to prevent broadcast storms, wasting potential bandwidth."
      },
      {
        id: "q4",
        prompt: "Which Etherchannel negotiation protocol is an open standard (IEEE 802.3ad) supported across multiple vendor platforms?",
        options: [
          "PAgP (Port Aggregation Protocol)",
          "CDP (Cisco Discovery Protocol)",
          "DTP (Dynamic Trunking Protocol)",
          "LACP (Link Aggregation Control Protocol)"
        ],
        answer: 3,
        explanation: "LACP is the open IEEE standard supported by almost every network vendor, whereas PAgP is Cisco proprietary."
      },
      {
        id: "q5",
        prompt: "When using LACP, what is the maximum number of links that can be assigned to a single bundle, and how do they operate?",
        options: [
          "8 links total, all 8 actively forwarding.",
          "16 links total, with 8 actively forwarding and 8 in standby mode.",
          "4 links total, with 2 actively forwarding and 2 in standby mode.",
          "16 links total, all 16 actively forwarding."
        ],
        answer: 1,
        explanation: "LACP allows up to 16 links to be grouped together; however, only a maximum of 8 links will actively forward traffic while the remaining 8 act as hot-standby backups."
      },
      {
        id: "q6",
        prompt: "Which two configuration modes belong exclusively to the Cisco-proprietary Port Aggregation Protocol (PAgP)?",
        options: [
          "Active and Passive",
          "On and Off",
          "Desirable and Auto",
          "Dynamic and Static"
        ],
        answer: 2,
        explanation: "PAgP uses the modes 'desirable' (actively initiates negotiation) and 'auto' (passively waits for negotiation). LACP uses 'active' and 'passive'."
      },
      {
        id: "q7",
        prompt: "Switch A is configured for LACP Passive mode, and Switch B is also configured for LACP Passive mode. What will be the outcome?",
        options: [
          "An active Etherchannel will form.",
          "The switches will fall back to using PAgP.",
          "The ports will be placed in an err-disabled state.",
          "No Etherchannel will form because neither side initiates negotiation."
        ],
        answer: 3,
        explanation: "Passive mode only listens for LACP packets but does not start the negotiation. If both sides are passive, they wait indefinitely and a bundle never forms."
      },
      {
        id: "q8",
        prompt: "In PAgP, if Switch 1 is set to 'Desirable' and Switch 2 is set to 'Auto', what is the result?",
        options: [
          "No bundle is formed.",
          "The Etherchannel bundle forms successfully.",
          "The link enters a suspended state.",
          "The protocol defaults back to LACP."
        ],
        answer: 1,
        explanation: "Because the 'Desirable' side actively sends PAgP messages and the 'Auto' side is willing to respond, the negotiation succeeds and the bundle is formed."
      },
      {
        id: "q9",
        prompt: "If an administrator configures physical interfaces with the command `channel-group 5 mode on`, what behavior should be expected?",
        options: [
          "The switch will actively negotiate using both LACP and PAgP simultaneously.",
          "The interfaces will only form a bundle if the remote switch is set to 'active' or 'desirable'.",
          "A manual Etherchannel forms immediately without sending any negotiation protocol frames.",
          "The switch will perform a loopback test before bundling the links."
        ],
        answer: 2,
        explanation: "The 'mode on' command creates a static, manual Etherchannel. No negotiation packets (LACP or PAgP) are sent or processed. The other side must also be configured with 'mode on'."
      },
      {
        id: "q10",
        prompt: "You are troubleshooting an Etherchannel that refuses to form. Which of the following mismatches between member ports would cause the bundling to fail?",
        options: [
          "A mismatch in Spanning Tree cost across the VLANs.",
          "A mismatch in speed and duplex settings across the member interfaces.",
          "A mismatch in port description strings.",
          "A mismatch in the dynamic MAC addresses learned on the ports."
        ],
        answer: 1,
        explanation: "All member interfaces in an Etherchannel must have matching characteristics, heavily including interface type, speed, and duplex. If these mismatch, the port cannot join the bundle."
      },
      {
        id: "q11",
        prompt: "If a single physical interface in an active 4-port Etherchannel bundle experiences a hardware failure and goes down, what happens to the traffic crossing the bundle?",
        options: [
          "The entire bundle goes down and triggers an STP recalculation.",
          "Traffic is halted for 30-50 seconds while STP transitions the remaining ports.",
          "The bundle falls back to half-duplex operation.",
          "Traffic continues seamlessly over the remaining active links without requiring an STP recalculation."
        ],
        answer: 3,
        explanation: "Because STP views the bundle as one logical link, the loss of a single physical member does not break the logical link. Traffic is simply redistributed among the surviving links."
      },
      {
        id: "q12",
        prompt: "What happens if you attempt to bundle a FastEthernet interface and a GigabitEthernet interface into the same Etherchannel?",
        options: [
          "The bundle will form, but will operate at FastEthernet speeds.",
          "The bundle will fail to form because member interfaces must be of the exact same type and speed.",
          "The switch will use the Gigabit port for data and the FastEthernet port for management.",
          "The Gigabit interface will be placed in standby mode until the FastEthernet interface fails."
        ],
        answer: 1,
        explanation: "Etherchannel strict formation conditions dictate that you cannot mix interface types (e.g., Fast Ethernet and Gigabit Ethernet) or differing speeds within the same bundle."
      },
      {
        id: "q13",
        prompt: "An administrator applies a different allowed VLAN list to one physical port than the rest of the ports already in the Etherchannel bundle. What is the immediate consequence for that port?",
        options: [
          "It is suspended from the bundle and stops forwarding traffic, but the rest of the bundle keeps working.",
          "It forces the entire bundle to adopt the new allowed VLAN list.",
          "It causes the entire Etherchannel to crash and enter an err-disabled state.",
          "It converts the physical port back into an access port."
        ],
        answer: 0,
        explanation: "If a member port's configuration (like allowed VLANs, native VLAN, or trunk encapsulation) diverges from the bundle's parameters, that specific port is suspended (flagged with an 's' or 'I') while the rest of the links remain operational."
      },
      {
        id: "q14",
        prompt: "Which command sequence correctly configures a physical interface to actively negotiate an LACP Etherchannel?",
        options: [
          "channel-protocol lacp \n channel-group 10 mode desirable",
          "channel-protocol lacp \n channel-group 10 mode active",
          "channel-protocol pagp \n channel-group 10 mode active",
          "lacp enable \n channel-group 10 mode on"
        ],
        answer: 1,
        explanation: "To configure LACP, specify `channel-protocol lacp`, and to make it actively negotiate, assign it to a group using `channel-group <num> mode active`."
      },
      {
        id: "q15",
        prompt: "After successfully bundling physical ports into an Etherchannel, where should you apply the `switchport trunk allowed vlan` and `switchport mode trunk` configurations?",
        options: [
          "To the newly created logical `interface port-channel <number>`.",
          "To a loopback interface.",
          "Individually to every physical interface in the bundle.",
          "To the global configuration menu."
        ],
        answer: 0,
        explanation: "Once the physical links are bundled into a port-channel, all further Layer 2 trunking or access configurations should be applied directly to the logical port-channel interface. The physical members will automatically inherit these settings."
      },
      {
        id: "q16",
        prompt: "Which verification command provides a concise, summarized table showing the state of the logical port-channels, the protocols in use, and the status flags of each bundled physical interface?",
        options: [
          "show ip interface brief",
          "show etherchannel summary",
          "show interface trunk",
          "show spanning-tree"
        ],
        answer: 1,
        explanation: "The `show etherchannel summary` command is the standard troubleshooting tool for quickly viewing bundle status, protocol (LACP/PAgP), and whether member ports are bundled (P), suspended (s), or standalone (I)."
      },
      {
        id: "q17",
        prompt: "An Etherchannel summary output shows a physical member port with the status flag '(s)'. According to Etherchannel operations, what does this indicate?",
        options: [
          "The port is successfully bundled and forwarding traffic.",
          "The port is operating in standby mode for LACP.",
          "The port is suspended from the bundle due to a configuration mismatch or physical issue.",
          "The port has been secured by Port Security."
        ],
        answer: 2,
        explanation: "The lowercase '(s)' flag in the `show etherchannel summary` output indicates that the port is suspended and not actively participating in the bundle, usually due to a parameter mismatch."
      },
      {
        id: "q18",
        prompt: "Can an Etherchannel bundle be configured to operate as a Layer 3 routed interface rather than a Layer 2 switchport?",
        options: [
          "No, Etherchannels operate exclusively at Layer 2.",
          "Yes, but only when using the PAgP protocol.",
          "No, routers do not support link aggregation.",
          "Yes, an Etherchannel can be configured on a Multilayer Switch or Router to act as an L3 interface with an IP address."
        ],
        answer: 3,
        explanation: "Etherchannels can act as Layer 3 routed ports on Multilayer Switches and Routers, allowing you to assign an IP address directly to the port-channel for high-bandwidth routing."
      },
      {
        id: "q19",
        prompt: "An administrator accidentally configures SW1 to use LACP (`mode active`) and SW2 to use PAgP (`mode desirable`) on the same physical link. What happens?",
        options: [
          "The Etherchannel fails to negotiate and no bundle is formed because the protocols must match.",
          "The switches automatically elect to use LACP because it is an open standard.",
          "The bundle forms successfully because both sides are actively negotiating.",
          "The switches will form the bundle but traffic will be limited to half-duplex."
        ],
        answer: 0,
        explanation: "Both ends of a point-to-point link must use the identical Etherchannel protocol. LACP and PAgP cannot negotiate with each other, so the bundle will fail to form."
      },
      {
        id: "q20",
        prompt: "When configuring a Layer 3 Etherchannel on a multilayer switch, what crucial step must be taken on the physical interfaces before assigning them to a channel group?",
        options: [
          "Configure them with 'switchport mode trunk'.",
          "Issue the 'no switchport' command on all physical member interfaces.",
          "Assign them an IP address individually.",
          "Configure them for 'mode desirable'."
        ],
        answer: 1,
        explanation: "To create a Layer 3 Etherchannel, the physical ports must first be converted from Layer 2 switchports into routed ports by issuing the `no switchport` command before they are bundled."
      },
      {
        id: "q21",
        prompt: "How does a Cisco switch determine which specific physical link within an Etherchannel bundle to use when forwarding a given frame?",
        options: [
          "It sends traffic in a strict round-robin sequence across all links.",
          "It utilizes a hashing algorithm based on characteristics like MAC addresses or IP addresses.",
          "It broadcasts the frame out of all active links simultaneously.",
          "It uses Spanning Tree to calculate the lowest cost physical link per frame."
        ],
        answer: 1,
        explanation: "Etherchannel does not load-balance via round-robin. Instead, it uses a hashing algorithm (which can be configured to use source MAC, destination MAC, source IP, etc.) to ensure packets belonging to the same flow always use the same physical link, preventing out-of-order delivery."
      },
      {
        id: "q22",
        prompt: "A junior admin connects four cables between SW1 and SW2, but accidentally plugs one of the cables into SW3 instead. If Etherchannel Misconfiguration Guard is enabled, what will happen?",
        options: [
          "The switch detects the STP inconsistency and places the misconfigured port(s) into an err-disabled state.",
          "The switch will automatically route the traffic through SW3 using an SVI.",
          "The switch will convert the three correct links into an Etherchannel and leave the fourth as a trunk.",
          "The switch will drop all traffic on all connected devices to prevent a loop."
        ],
        answer: 0,
        explanation: "Etherchannel Misconfiguration Guard uses STP BPDUs to detect if bundled ports are connected to different remote devices. If a cross-connection is detected, it places the affected ports into an err-disabled state to prevent severe bridging loops."
      }
    ]
  },
  {
  id: "acl",
  topicSlug: "switching-vlans-and-trunking",
  group: "ACL",
  title: "ACL Quiz",
  questions: [
    {
      id: "q1",
      prompt: "What are the two primary purposes of an Access Control List (ACL)?",
      options: [
        "Traffic filtering and traffic identification",
        "Packet encryption and address translation",
        "Dynamic routing and VLAN trunking",
        "Loop prevention and port security"
      ],
      answer: 0,
      explanation: "ACLs are used either to filter traffic (allow or block packets on an interface) or to identify traffic for features like QoS and condition-based routing."
    },
    {
      id: "q2",
      prompt: "When an ACL is used for traffic identification rather than interface filtering, what do the `permit` and `deny` conditions mean?",
      options: [
        "Permit encrypts the traffic; deny drops the traffic.",
        "Permit includes the traffic; deny excludes the traffic.",
        "Permit routes the traffic; deny switches the traffic.",
        "Permit logs the traffic; deny ignores the traffic."
      ],
      answer: 1,
      explanation: "In traffic identification (such as for QoS or policy-based routing), `permit` selects/includes the traffic for the feature while `deny` excludes it."
    },
    {
      id: "q3",
      prompt: "How are sequence numbers automatically assigned to rules in an ACL?",
      options: [
        "In increments of 1 (1, 2, 3...)",
        "In increments of 5 (5, 10, 15...)",
        "In increments of 10 (10, 20, 30...)",
        "In increments of 100 (100, 200, 300...)"
      ],
      answer: 2,
      explanation: "ACL rules are assigned sequence numbers in increments of 10 (10, 20, 30...), leaving room to insert additional rules between them."
    },
    {
      id: "q4",
      prompt: "How does a router process traffic against an ACL rule table?",
      options: [
        "From highest sequence number to lowest, applying the most specific rule.",
        "From lowest sequence number to highest, applying the first matching rule.",
        "It evaluates all rules first and applies the most restrictive action.",
        "It checks all permit rules first and then evaluates all deny rules."
      ],
      answer: 1,
      explanation: "ACLs use top-down, first-match processing from the lowest sequence number to the highest; once a rule matches, the remaining rules are not checked."
    },
    {
      id: "q5",
      prompt: "What happens to a packet that does not match any explicit rule in a standard or extended ACL?",
      options: [
        "It is permitted by default and forwarded out the interface.",
        "It is sent back to the source with a warning header.",
        "It is blocked by the hidden implicit deny at the bottom.",
        "It is placed in a queue until an administrator reviews it."
      ],
      answer: 2,
      explanation: "Every standard and extended ACL ends with a hidden implicit deny that blocks all traffic not explicitly matched above."
    },
    {
      id: "q6",
      prompt: "Which headers and fields does an IP-based ACL inspect?",
      options: [
        "Only the Layer 2 source and destination MAC addresses",
        "The IP header and TCP/UDP header (IPs, ports, and protocol)",
        "Only the Layer 3 destination IP address and TTL field",
        "The VLAN tag and Layer 2 frame check sequence"
      ],
      answer: 1,
      explanation: "IP-based ACLs run on routers, firewalls, and Layer 3 switches, checking the IP and TCP/UDP headers for source/destination IP, source/destination port, and protocol."
    },
    {
      id: "q7",
      prompt: "On which type of network device is a MAC-based ACL typically used?",
      options: [
        "Layer 2 switches",
        "Core routing engines",
        "Edge NAT gateways",
        "WAN serial routers"
      ],
      answer: 0,
      explanation: "MAC-based ACLs inspect the Layer 2 header (source and destination MAC addresses) and are used on Layer 2 switches."
    },
    {
      id: "q8",
      prompt: "Which number ranges are reserved for IP Standard ACLs?",
      options: [
        "1-99 and 1300-1999",
        "100-199 and 2000-2699",
        "700-799 and 1100-1199",
        "200-299 and 800-899"
      ],
      answer: 0,
      explanation: "IP Standard ACLs use the old range 1-99 and the expanded range 1300-1999, whereas 100-199 and 2000-2699 are for IP Extended ACLs."
    },
    {
      id: "q9",
      prompt: "An administrator creates `access-list 150`. Based on the ACL number range, what type of ACL is this?",
      options: [
        "IP Standard ACL",
        "IP Extended ACL",
        "MAC Standard ACL",
        "Protocol type-code ACL"
      ],
      answer: 1,
      explanation: "Numbers 100-199 (and 2000-2699) identify IP Extended ACLs, so 150 is an IP Extended ACL."
    },
    {
      id: "q10",
      prompt: "Which command correctly applies ACL 10 to filter traffic entering router interface f0/0?",
      options: [
        "ip access-list 10 in",
        "access-group 10 inbound",
        "ip access-group 10 in",
        "ip filter-group 10 in"
      ],
      answer: 2,
      explanation: "In interface configuration mode, `ip access-group <acl-number | acl-name> <in | out>` binds the ACL to the interface in the chosen direction."
    },
    {
      id: "q11",
      prompt: "What is the key limitation of a Standard IP ACL compared to an Extended IP ACL?",
      options: [
        "It can only be applied in the outbound direction.",
        "It cannot use wildcard masks to match subnets.",
        "It only checks the source IP address of the traffic.",
        "It does not include an implicit deny at the end."
      ],
      answer: 2,
      explanation: "A Standard ACL is strictly source-based and can only inspect the source IP address, whereas an Extended ACL checks protocol, source/destination IP, and ports."
    },
    {
      id: "q12",
      prompt: "Which numbered Standard ACL statement permits all hosts in the 192.168.10.0/24 network?",
      options: [
        "access-list 1 permit 192.168.10.0 255.255.255.0",
        "access-list 1 permit 192.168.10.0 0.0.0.255",
        "access-list 101 permit 192.168.10.0 0.0.0.255",
        "access-list 1 permit host 192.168.10.0"
      ],
      answer: 1,
      explanation: "Standard ACLs use numbers 1-99 and require a wildcard mask (`0.0.0.255` for a /24 network) rather than a subnet mask."
    },
    {
      id: "q13",
      prompt: "You need to block host 192.168.100.1 and allow all other traffic using Standard ACL 9. Which rule order is correct?",
      options: [
        "`access-list 9 permit any` followed by `access-list 9 deny host 192.168.100.1`",
        "`access-list 9 deny host 192.168.100.1` followed by `access-list 9 permit any`",
        "`access-list 9 deny host 192.168.100.1` alone without a permit statement",
        "`access-list 9 permit host 192.168.100.1` followed by `access-list 9 deny any`"
      ],
      answer: 1,
      explanation: "Specific deny rules must come before broad permit rules. If `permit any` is placed first, it matches 192.168.100.1 immediately and the deny rule is never reached."
    },
    {
      id: "q14",
      prompt: "Why are Named ACLs generally preferred over Numbered ACLs when modifications are needed?",
      options: [
        "Named ACLs automatically reorder rules from most specific to least specific.",
        "Named ACLs allow inserting a rule at any position using a sequence number.",
        "Named ACLs do not have an implicit deny at the bottom of the list.",
        "Named ACLs can be applied to multiple directions with a single command."
      ],
      answer: 1,
      explanation: "In a Numbered ACL, newly added rules always go to the bottom. Named ACLs let you specify a sequence number to insert a rule at any exact position."
    },
    {
      id: "q15",
      prompt: "Which Extended ACL statement allows HTTPS (port 443) traffic from host 192.168.1.1 to host 192.168.2.1?",
      options: [
        "access-list 150 permit udp host 192.168.1.1 host 192.168.2.1 eq 443",
        "access-list 50 permit tcp host 192.168.1.1 host 192.168.2.1 eq 443",
        "access-list 150 permit tcp host 192.168.1.1 host 192.168.2.1 eq 443",
        "access-list 150 permit ip host 192.168.1.1 host 192.168.2.1 eq 443"
      ],
      answer: 2,
      explanation: "Extended ACLs use numbers 100-199, and matching port 443 requires specifying the transport protocol `tcp` rather than `ip` or `udp`."
    },
    {
      id: "q16",
      prompt: "Which protocol and port combination is correct for permitting TFTP traffic in an Extended ACL?",
      options: [
        "tcp eq 21",
        "udp eq 69",
        "tcp eq 23",
        "udp eq 53"
      ],
      answer: 1,
      explanation: "TFTP operates over UDP port 69, whereas FTP control uses TCP port 21, Telnet uses TCP port 23, and DNS uses UDP port 53."
    },
    {
      id: "q17",
      prompt: "Consider this ACL:\n`10 permit ip host 192.168.10.10 192.168.30.0 0.0.0.255`\n`20 deny tcp host 192.168.10.10 host 192.168.30.30 eq 22`\nWhat happens when 192.168.10.10 initiates SSH to 192.168.30.30?",
      options: [
        "SSH is denied because sequence 20 is more specific than sequence 10.",
        "SSH is permitted because sequence 10 matches first and stops processing.",
        "SSH is denied by the implicit deny at the end of the ACL.",
        "The router rejects the configuration due to overlapping rules."
      ],
      answer: 1,
      explanation: "Because ACLs evaluate top-down and stop at the first match, `permit ip` at sequence 10 matches all IP traffic to 192.168.30.0/24, so the SSH deny at sequence 20 is never reached."
    },
    {
      id: "q18",
      prompt: "Which command enters configuration mode to create a Named Extended ACL called `WEB-FILTER`?",
      options: [
        "access-list extended WEB-FILTER",
        "ip access-list extended WEB-FILTER",
        "ip access-group extended WEB-FILTER",
        "ip extended access-list WEB-FILTER"
      ],
      answer: 1,
      explanation: "Named ACLs are created in global configuration mode using `ip access-list <standard | extended> <name | number>`."
    },
    {
      id: "q19",
      prompt: "Inside Named Standard ACL configuration mode `(config-std-nacl)#`, how do you insert a rule specifically at sequence number 15 to deny host 10.1.1.5?",
      options: [
        "sequence 15 deny host 10.1.1.5",
        "insert 15 deny host 10.1.1.5",
        "15 deny host 10.1.1.5",
        "deny host 10.1.1.5 seq 15"
      ],
      answer: 2,
      explanation: "In named ACL configuration mode, simply prefix the rule with the desired sequence number: `<seq-no> <permit | deny> ...`."
    },
    {
      id: "q20",
      prompt: "Which privileged EXEC command displays all configured IP ACLs along with their rules and sequence numbers?",
      options: [
        "show ip access-list",
        "show ip interface brief",
        "show access-group all",
        "show ip filter table"
      ],
      answer: 0,
      explanation: "`show ip access-list` (or `show ip access-lists`) displays every configured IP ACL, including each rule and its sequence number."
    },
    {
      id: "q21",
      prompt: "How many IPv4 ACLs can be applied to a single router interface at the same time?",
      options: [
        "Only one ACL total per interface, regardless of direction",
        "One ACL per direction (one inbound and one outbound)",
        "Up to ten ACLs inbound and ten ACLs outbound",
        "Unlimited ACLs as long as they have different sequence numbers"
      ],
      answer: 1,
      explanation: "Cisco IOS allows at most one ACL per protocol, per direction, per interface (so one inbound IPv4 ACL and one outbound IPv4 ACL on a given interface)."
    },
    {
      id: "q22",
      prompt: "Which command is most useful to check whether an ACL is actually applied to interface `g0/1` and in which direction?",
      options: [
        "show ip access-list",
        "show ip interface brief",
        "show running-config interface g0/1",
        "show interfaces status"
      ],
      answer: 2,
      explanation: "`show running-config interface <interface-name>` shows the `ip access-group` line applied to that specific interface and its direction (`in` or `out`)."
    },
    {
      id: "q23",
      prompt: "An engineer applies an outbound Extended ACL on router interface g0/0 that denies all ICMP traffic (`deny icmp any any`). When the engineer runs `ping 8.8.8.8` directly from that router's CLI, the ping still succeeds. Why?",
      options: [
        "ICMP traffic cannot be blocked by Extended ACLs.",
        "Outbound interface ACLs do not filter traffic locally generated by the router itself.",
        "The router automatically bypasses ACLs when pinging public DNS servers.",
        "The ACL must be applied inbound on g0/0 to block pings from the router."
      ],
      answer: 1,
      explanation: "Standard and extended interface ACLs only filter transit traffic passing through the router; outbound ACLs do not filter packets originated locally by the router itself."
    },
    {
      id: "q24",
      prompt: "According to Cisco best practices, where should Standard ACLs and Extended ACLs be placed in a network?",
      options: [
        "Standard ACLs close to the source; Extended ACLs close to the destination.",
        "Standard ACLs close to the destination; Extended ACLs close to the source.",
        "Both Standard and Extended ACLs should always be placed on the core router.",
        "Both Standard and Extended ACLs should always be applied outbound."
      ],
      answer: 1,
      explanation: "Because Standard ACLs only filter by source IP, placing them near the source would block that host from reaching all destinations; placing them near the destination limits the impact. Extended ACLs are placed near the source to drop unwanted traffic early."
    },
    {
      id: "q25",
      prompt: "You want to restrict which admin subnet can SSH into a router's VTY lines using Standard ACL 10. Which command applies the ACL under `line vty 0 4`?",
      options: [
        "ip access-group 10 in",
        "access-class 10 in",
        "ip access-list 10 in",
        "transport input access-list 10"
      ],
      answer: 1,
      explanation: "While `ip access-group` applies ACLs to router interfaces, VTY lines use the `access-class <acl> in` command to restrict remote management access."
    }
  ]
},
{
  id: "nat",
  topicSlug: "switching-vlans-and-trunking",
  group: "NAT",
  title: "NAT Quiz",
  questions: [
    {
      id: "q1",
      prompt: "Why is NAT required for internal hosts using private IPv4 addresses to communicate with the public internet?",
      options: [
        "Private IP addresses cannot be routed across the public internet and are commonly filtered by ISPs.",
        "Private IP addresses do not support TCP or UDP transport-layer port numbers.",
        "Public internet servers reject any packet that originates from a Layer 3 switch.",
        "Private IP addresses lack a valid subnet mask for external routing tables."
      ],
      answer: 0,
      explanation: "Private IPv4 addresses are not globally routable and ISPs commonly filter them, so NAT translates them into globally routable public IP addresses."
    },
    {
      id: "q2",
      prompt: "Which of the following correctly lists the three RFC 1918 private IPv4 address ranges?",
      options: [
        "10.0.0.0/8, 172.16.0.0/16, and 192.168.0.0/24",
        "10.0.0.0/8, 172.16.0.0/12, and 192.168.0.0/16",
        "10.0.0.0/16, 172.16.0.0/12, and 192.168.1.0/24",
        "11.0.0.0/8, 172.32.0.0/12, and 192.168.0.0/16"
      ],
      answer: 1,
      explanation: "The three private IPv4 ranges are Class A 10.0.0.0/8 (1 /8 block), Class B 172.16.0.0/12 (16 /16 blocks), and Class C 192.168.0.0/16 (256 /24 blocks)."
    },
    {
      id: "q3",
      prompt: "How does NAT differ from routing and firewalling on a network edge device?",
      options: [
        "NAT replaces the need for a routing table and automatically blocks all unsolicited inbound traffic.",
        "NAT determines the best path to a destination while routing translates private addresses.",
        "NAT translates IP addresses, whereas routing forwards packets and NAT does not automatically provide firewall protection.",
        "NAT operates exclusively at Layer 2, while routing and firewalling operate at Layer 3."
      ],
      answer: 2,
      explanation: "NAT only handles address translation; routing still determines where packets are forwarded, and NAT alone should not be treated as automatic firewall protection."
    },
    {
      id: "q4",
      prompt: "What is a key difference between public IPv4 addresses and private IPv4 addresses?",
      options: [
        "Public IPs can be reused across unrelated LANs, while private IPs must be globally unique.",
        "Public IPs are allocated through registries and ISPs and are globally routable, while private IPs can be freely reused internally.",
        "Private IPs are only used on WAN links, while public IPs are used on internal host interfaces.",
        "Private IPs require ISP registration before being assigned to internal devices."
      ],
      answer: 1,
      explanation: "Public IPs are globally unique and routable through ISP/registry allocation, whereas private IPs are not globally routable and can be reused in separate private networks."
    },
    {
      id: "q5",
      prompt: "What is the difference between Source NAT and Destination NAT?",
      options: [
        "Source NAT changes the source IP (typically LAN to WAN); Destination NAT changes the destination IP (typically WAN to LAN).",
        "Source NAT changes the destination IP (typically WAN to LAN); Destination NAT changes the source IP (typically LAN to WAN).",
        "Source NAT translates MAC addresses; Destination NAT translates IP addresses.",
        "Source NAT is only used with Static NAT; Destination NAT is only used with PAT."
      ],
      answer: 0,
      explanation: "Source NAT modifies the source IP address on outbound LAN-to-WAN traffic, while Destination NAT modifies the destination IP address on inbound WAN-to-LAN traffic."
    },
    {
      id: "q6",
      prompt: "Which statement accurately describes Static NAT?",
      options: [
        "It dynamically assigns public IPs from a pool only when internal hosts initiate traffic.",
        "It allows hundreds of internal devices to share a single public IP using port numbers.",
        "It creates a fixed one-to-one mapping between a private IP and a public IP that remains configured even without active traffic.",
        "It automatically rotates the public IP assigned to an internal server every 24 hours."
      ],
      answer: 2,
      explanation: "Static NAT binds one private IP to one public IP permanently, making it useful for internal servers that need to be reachable through a consistent public address."
    },
    {
      id: "q7",
      prompt: "A company configures Dynamic NAT (without overload) using a pool of 10 public IP addresses. If 15 internal users attempt to access the internet at the exact same time, what happens?",
      options: [
        "All 15 users succeed because Dynamic NAT automatically translates ports when the pool fills up.",
        "Only 10 users can be translated simultaneously because mappings are limited by the available pool addresses.",
        "The router drops all 15 sessions until the pool is expanded to match the subnet size.",
        "The remaining 5 users are automatically assigned APIPA addresses to reach the internet."
      ],
      answer: 1,
      explanation: "In ordinary Dynamic NAT, each active internal host requires its own public IP from the pool, so simultaneous translations cannot exceed the number of available pool addresses."
    },
    {
      id: "q8",
      prompt: "How does PAT (Port Address Translation) allow multiple internal sessions to share a single public IP address?",
      options: [
        "By assigning each internal host a unique VLAN ID in the IP header.",
        "By using transport-layer port numbers to distinguish sessions in the translation table.",
        "By encapsulating multiple private packets into a single GRE tunnel.",
        "By alternating the public IP address between devices every millisecond."
      ],
      answer: 1,
      explanation: "PAT (also called NAT Overload) tracks unique source port numbers in its translation table so returning traffic can be mapped back to the exact internal host and session."
    },
    {
      id: "q9",
      prompt: "Examine the PAT translation below:\n`Before NAT: 192.168.1.1:45000 -> 160.10.10.10:443`\n`After NAT: 150.10.1.100:30100 -> 160.10.10.10:443`\nWhat did the NAT router modify on this outbound packet?",
      options: [
        "The destination IP address and destination port number",
        "The source IP address only, leaving all port numbers unchanged",
        "The source IP address and the source port number",
        "Both the source and destination IP addresses"
      ],
      answer: 2,
      explanation: "PAT translated the private source IP (192.168.1.1) to the public IP (150.10.1.100) and translated the source port (45000 to 30100) while keeping the destination 160.10.10.10:443 intact."
    },
    {
      id: "q10",
      prompt: "In Cisco NAT terminology, what does the term \"Inside Local\" refer to?",
      options: [
        "The translated public IP address representing an internal host to external networks",
        "The original IP address assigned to an internal host on the inside network",
        "The actual public IP address of an external web server",
        "The IP address assigned to the router's WAN interface"
      ],
      answer: 1,
      explanation: "Inside Local is the actual address configured on the internal host (typically a private IP like 192.168.1.1) before NAT translates it."
    },
    {
      id: "q11",
      prompt: "An internal PC (`192.168.1.1`) is translated to `150.10.10.100` when accessing an external server at `160.10.10.10`. What is `150.10.10.100` called in Cisco NAT terminology?",
      options: [
        "Inside Local",
        "Outside Local",
        "Outside Global",
        "Inside Global"
      ],
      answer: 3,
      explanation: "Inside Global is the translated address that represents the inside host to the outside network."
    },
    {
      id: "q12",
      prompt: "When are the \"Outside Local\" and \"Outside Global\" addresses identical?",
      options: [
        "Whenever Static NAT is configured on the inside interface",
        "Whenever the outside destination address is not being translated",
        "Whenever PAT overload is enabled on the WAN interface",
        "They can never be identical because Outside Local is always a private IP"
      ],
      answer: 1,
      explanation: "Outside Local does not have to be a private IP; when the external host's address is not translated, Outside Local and Outside Global are the same address."
    },
    {
      id: "q13",
      prompt: "Which global configuration command creates a Static NAT mapping for internal host `192.168.1.1` to public IP `150.10.10.100`?",
      options: [
        "ip nat outside source static 192.168.1.1 150.10.10.100",
        "ip nat inside source static 192.168.1.1 150.10.10.100",
        "ip nat static 192.168.1.1 150.10.10.100",
        "ip nat inside source static 150.10.10.100 192.168.1.1"
      ],
      answer: 1,
      explanation: "The correct Cisco IOS syntax for Static NAT is `ip nat inside source static <private-IP> <public-IP>`."
    },
    {
      id: "q14",
      prompt: "What is the role of the standard ACL referenced in a Dynamic NAT or PAT configuration (e.g. `ip nat inside source list NAT_ACL ...`)?",
      options: [
        "It blocks all external traffic from entering the WAN interface.",
        "It identifies which inside addresses are eligible for NAT translation.",
        "It defines the range of public IP addresses available in the NAT pool.",
        "It assigns the `ip nat inside` and `ip nat outside` roles to interfaces."
      ],
      answer: 1,
      explanation: "In NAT configuration, the ACL is used solely for traffic identification to specify which internal addresses should be translated; it does not filter or block traffic by itself."
    },
    {
      id: "q15",
      prompt: "Which command correctly configures interface-based PAT using ACL `NAT_ACL` and WAN interface `g0/1`?",
      options: [
        "ip nat inside source list NAT_ACL interface g0/1",
        "ip nat inside source list NAT_ACL pool g0/1 overload",
        "ip nat inside source list NAT_ACL interface g0/1 overload",
        "ip nat outside source list NAT_ACL interface g0/1 overload"
      ],
      answer: 2,
      explanation: "Interface-based PAT uses `ip nat inside source list <ACL> interface <WAN-interface> overload`, where the `overload` keyword enables PAT."
    },
    {
      id: "q16",
      prompt: "How do you enable PAT (NAT Overload) while using a configured public IP pool named `NAT_POOL`?",
      options: [
        "ip nat inside source list NAT_ACL pool NAT_POOL overload",
        "ip nat pool NAT_POOL overload",
        "ip nat inside source pool NAT_POOL list NAT_ACL",
        "ip nat overload pool NAT_POOL list NAT_ACL"
      ],
      answer: 0,
      explanation: "Appending the `overload` keyword to the Dynamic NAT command (`ip nat inside source list NAT_ACL pool NAT_POOL overload`) enables PAT across the pool."
    },
    {
      id: "q17",
      prompt: "A router has `g0/0` connected to the internal LAN and `g0/1` connected to the ISP. Which interface commands are required for NAT to function?",
      options: [
        "`ip nat outside` on g0/0 and `ip nat inside` on g0/1",
        "`ip nat inside` on g0/0 and `ip nat outside` on g0/1",
        "`ip nat enable` on both g0/0 and g0/1",
        "`ip nat inside` on g0/0 only; the WAN interface is detected automatically"
      ],
      answer: 1,
      explanation: "The LAN-facing interface must be marked with `ip nat inside` and the WAN-facing interface must be marked with `ip nat outside`."
    },
    {
      id: "q18",
      prompt: "Which privileged EXEC command displays the active NAT translation table, including Inside Local, Inside Global, Outside Local, and Outside Global entries?",
      options: [
        "show ip nat statistics",
        "show ip nat translations",
        "show ip nat pool",
        "show ip interface nat"
      ],
      answer: 1,
      explanation: "`show ip nat translations` displays all active static and dynamic NAT/PAT mappings currently in the router's translation table."
    },
    {
      id: "q19",
      prompt: "Which command helps you verify which interfaces are configured as `ip nat inside` and `ip nat outside` along with pool usage and translation counts?",
      options: [
        "show ip nat statistics",
        "show ip access-lists",
        "show ip route nat",
        "show ip nat translations"
      ],
      answer: 0,
      explanation: "`show ip nat statistics` shows active translation counts, which interfaces are designated inside and outside, and NAT pool allocation details."
    },
    {
      id: "q20",
      prompt: "Why should `debug ip nat` be used with caution on a production router?",
      options: [
        "It clears all active NAT translations when enabled.",
        "It temporarily disables the `overload` keyword until turned off.",
        "It can consume significant CPU and generate large amounts of output.",
        "It automatically shuts down the WAN interface if an error is detected."
      ],
      answer: 2,
      explanation: "Debugging NAT logs every translation in real time, which can overload CPU resources and flood the console; always stop it with `undebug all`."
    },
    {
      id: "q21",
      prompt: "Users on `192.168.1.0/24` cannot reach the internet through a PAT router. `show ip nat translations` is completely empty while users generate traffic. Which is the most likely configuration error?",
      options: [
        "The router is missing `debug ip nat` in global configuration mode.",
        "The `ip nat inside` / `ip nat outside` interface commands are missing or reversed, or the NAT ACL does not match `192.168.1.0/24`.",
        "The internal hosts are using private IP addresses instead of public IP addresses.",
        "The router needs a Static NAT entry for every external website."
      ],
      answer: 1,
      explanation: "If no translations are being created at all during active traffic, the most common causes are missing/swapped `ip nat inside`/`outside` interface roles or a misconfigured NAT ACL."
    },
    {
      id: "q22",
      prompt: "In Cisco IOS NAT order of operations, how are routing and NAT sequenced for outbound (inside-to-outside) versus return (outside-to-inside) traffic?",
      options: [
        "Both inside-to-outside and outside-to-inside packets are routed first, then translated.",
        "Both inside-to-outside and outside-to-inside packets are translated first, then routed.",
        "Inside-to-outside packets are routed first then translated; outside-to-inside packets are translated first then routed.",
        "Inside-to-outside packets are translated first then routed; outside-to-inside packets are routed first then translated."
      ],
      answer: 2,
      explanation: "For inside-to-outside traffic, the router performs a route lookup first to confirm the packet exits an outside interface before applying NAT; for outside-to-inside return traffic, NAT translates the destination back to the Inside Local IP first so the router can route it internally."
    },
    {
      id: "q23",
      prompt: "An administrator runs `clear ip nat translation *` on a router configured with both Static NAT and Dynamic PAT, then immediately runs `show ip nat translations`. What will still appear in the output?",
      options: [
        "All Dynamic PAT entries, because `*` only clears Static NAT entries",
        "The Static NAT entries, because `clear ip nat translation *` only clears dynamic translations",
        "Nothing, because `*` removes both static and dynamic entries from the table and running-config",
        "Only ICMP translations, while TCP and UDP entries are cleared"
      ],
      answer: 1,
      explanation: "`clear ip nat translation *` clears all dynamic NAT/PAT entries, but Static NAT mappings remain in the translation table until their configuration lines are removed from the running-config."
    },
    {
      id: "q24",
      prompt: "You want to apply an inbound ACL on a router's `ip nat inside` interface to block host `192.168.1.10` (which translates to `150.10.10.100`) from reaching the internet. Which source IP must the ACL match?",
      options: [
        "The Inside Local IP (`192.168.1.10`), because inbound ACLs are evaluated before NAT",
        "The Inside Global IP (`150.10.10.100`), because NAT always runs before inbound ACLs",
        "Either IP address, because the router checks both automatically",
        "The Outside Global IP of the destination server"
      ],
      answer: 0,
      explanation: "An inbound ACL on an inside interface is processed before routing and NAT occur, so the packet still carries its original Inside Local source address (`192.168.1.10`)."
    }
  ]
},

{
  id: "stp",
  topicSlug: "switching-vlans-and-trunking",
  group: "STP",
  title: "STP Quiz",
  questions: [
    {
      id: "q1",
      prompt: "Which IEEE standard defines classic Spanning Tree Protocol (STP), and what Layer 2 multicast MAC address do switches use to exchange BPDUs?",
      options: [
        "IEEE 802.1Q and 0100.0ccc.cccc",
        "IEEE 802.1D and 0180.c200.0000",
        "IEEE 802.1w and 0180.c200.0000",
        "IEEE 802.1s and ffff.ffff.ffff",
      ],
      answer: 1,
      explanation: "Classic STP is defined by IEEE 802.1D, and switches exchange BPDUs every 2 seconds using the Layer 2 multicast MAC address 0180.c200.0000. IEEE 802.1w is RST and 802.1s is MST.",
    },
    {
      id: "q2",
      prompt: "Why can connecting switches in a closed-circuit triangle without STP quickly bring down a production network?",
      options: [
        "Switches broadcast traffic out every port except the incoming port, creating an infinite loop that exhausts bandwidth and CPU.",
        "Switches drop all unicast frames whenever two paths exist, causing immediate packet loss across every VLAN.",
        "Switches automatically shut down all trunk ports to protect their MAC address tables from overflow.",
        "Switches flood BPDUs across Layer 3 boundaries until routers run out of routing table memory.",
      ],
      answer: 0,
      explanation: "A switch floods broadcast traffic out every port except the incoming port, so a closed-circuit topology creates an infinite broadcast storm that consumes bandwidth and CPU within seconds or minutes.",
    },
    {
      id: "q3",
      prompt: "What are the two components of an STP Bridge ID, and what is the default Switch Priority value across vendors?",
      options: [
        "An 8-bit Port Priority (default 128) and a 48-bit MAC address",
        "A 16-bit VLAN ID (default 1) and a 32-bit IP address",
        "A 16-bit Switch Priority (default 32768) and a 48-bit Switch MAC address",
        "A 32-bit Switch Priority (default 32768) and a 48-bit Interface MAC address",
      ],
      answer: 2,
      explanation: "The Bridge ID consists of a 16-bit Switch Priority (range 0-65535, default 32768 across every vendor) combined with the switch's 48-bit MAC address. Port Priority (8-bit, default 128) belongs to the Port-ID, not the Bridge ID.",
    },
    {
      id: "q4",
      prompt: "Once STP places a switchport in the Blocking state, what traffic behavior occurs on that port?",
      options: [
        "It forwards data frames in one direction only while dropping all incoming BPDUs.",
        "It stops forwarding and receiving real-time data traffic, and also stops processing BPDUs.",
        "It learns MAC addresses from incoming data frames but refuses to transmit frames out.",
        "It does not forward or receive real-time data traffic, but it still sends and receives BPDUs.",
      ],
      answer: 3,
      explanation: "A Blocking port neither forwards/receives real-time data frames nor learns MAC addresses, but it continues exchanging BPDUs so the switch can track topology changes.",
    },
    {
      id: "q5",
      prompt: "All switches in a topology are left at the default STP priority of 32768. Why does relying on the default Root Bridge election create a vulnerability?",
      options: [
        "The switch with the highest MAC address wins, which is usually an edge access switch.",
        "The switch with the lowest MAC address wins, which is typically the oldest switch in the network.",
        "Every switch elects itself as Root Bridge, causing permanent broadcast storms on all VLANs.",
        "Switches alternate the Root Bridge role every 2 seconds, causing constant topology reconvergence.",
      ],
      answer: 1,
      explanation: "When priorities tie at 32768, the lowest MAC address wins the Root Bridge election, which usually selects the oldest switch in the topology. Administrators manipulate the priority value to control the election.",
    },
    {
      id: "q6",
      prompt: "In STP terminology, how are BPDUs distinguished during the Root Bridge election?",
      options: [
        "The BPDU with the lowest Bridge ID is a Superior BPDU, and higher Bridge ID BPDUs are Inferior BPDUs.",
        "The BPDU with the highest Switch Priority is a Superior BPDU, and lower priority BPDUs are Inferior BPDUs.",
        "The BPDU sent on a Gigabit link is a Superior BPDU, and Fast Ethernet BPDUs are Inferior BPDUs.",
        "The BPDU carrying a topology change flag is a Superior BPDU, and regular BPDUs are Inferior BPDUs.",
      ],
      answer: 0,
      explanation: "Because STP prefers the lowest Bridge ID, the BPDU advertising the lowest Bridge ID is called a Superior BPDU, while all others with higher Bridge IDs are Inferior BPDUs.",
    },
    {
      id: "q7",
      prompt: "According to standard IEEE 802.1D default interface costs, which set of values correctly maps Ethernet, Fast Ethernet, Gigabit Ethernet, and 10 Gigabit Ethernet?",
      options: [
        "100, 19, 4, 2",
        "100, 10, 4, 1",
        "200, 19, 4, 2",
        "100, 19, 10, 2",
      ],
      answer: 0,
      explanation: "Default STP interface costs are 100 for Ethernet, 19 for Fast Ethernet, 4 for Gigabit Ethernet, and 2 for 10 Gigabit Ethernet, with lower costs preferred.",
    },
    {
      id: "q8",
      prompt: "SW3 has two paths to the Root Bridge (SW1): Path A uses a single Fast Ethernet link directly to SW1, while Path B goes through SW2 using two Gigabit Ethernet links. Which path will SW3 elect as its Root Port, and why?",
      options: [
        "Path A, because a direct one-hop connection to the Root Bridge always wins over a two-hop path.",
        "Path B, because its total path cost is 8 (4 + 4), which is lower than Path A's cost of 19.",
        "Path A, because Fast Ethernet has a default cost of 4 while Gigabit Ethernet has a cost of 19.",
        "Path B, because STP always prefers the path that traverses a higher number of intermediate switches.",
      ],
      answer: 1,
      explanation: "Root Port election is based on the lowest cumulative path cost to the Root Bridge, not hop count. Two Gigabit links total 8 (4 + 4), which beats a single Fast Ethernet link's cost of 19.",
    },
    {
      id: "q9",
      prompt: "Which statement accurately describes Root Ports and Designated Ports in a converged STP topology?",
      options: [
        "The Root Bridge has one Root Port on its fastest interface and Designated Ports on all other links.",
        "A single switchport can act as both a Root Port and a Designated Port on high-speed trunk links.",
        "Every port on the Root Bridge is a Designated Port, and the Root Bridge never has a Root Port.",
        "Each non-root switch elects one Designated Port and places all remaining ports as Root Ports.",
      ],
      answer: 2,
      explanation: "All ports on the Root Bridge become Designated Ports, and the Root Bridge does not have a Root Port. Additionally, a single port can never be both a Root Port and a Designated Port at the same time.",
    },
    {
      id: "q10",
      prompt: "On the segment between SW4 (Bridge ID 32768.dddd) and SW5 (Bridge ID 32768.eeee), both switches have an identical path cost to the Root Bridge. How does STP resolve the loop on this segment?",
      options: [
        "Both ports remain Designated Ports and load-balance traffic using EtherChannel.",
        "SW4's port becomes the Blocking Port because its MAC address is lower than SW5's.",
        "SW5's port becomes the Root Port because it has the higher Bridge ID on the segment.",
        "SW4's port stays the Designated Port because it has the lower Bridge ID, and SW5's port becomes Blocking.",
      ],
      answer: 3,
      explanation: "When two Designated Ports compete on a segment with equal cost, STP compares their Bridge IDs. The lower Bridge ID (SW4) wins and stays Designated, while the higher Bridge ID (SW5) becomes the Blocking Port.",
    },
    {
      id: "q11",
      prompt: "SW1 (Root Bridge, 32768.aaaa) connects to SW2 (32768.bbbb) over two identical Ethernet links: SW1's e0/0 (Port-Priority 128) connects to SW2's e0/1, and SW1's e0/1 (Port-Priority 100) connects to SW2's e0/0. Which port on SW2 becomes the Root Port?",
      options: [
        "SW2's e0/0, because it receives BPDUs from SW1's e0/1 which has the lower Port-Priority (100 vs 128).",
        "SW2's e0/1, because it connects to SW1's lower port number (e0/0), which overrides Port-Priority.",
        "SW2's e0/0, because SW2 always evaluates its own local lowest port number before checking the neighbour.",
        "Both ports become Root Ports because path cost and Bridge ID are tied on both links.",
      ],
      answer: 0,
      explanation: "When path cost and Bridge ID tie, STP breaks the tie using the neighbour's Port-ID, checking Port-Priority first and then Port Number. SW1's e0/1 has a lower Port-Priority (100 vs 128), so SW2's connected port (e0/0) becomes the Root Port.",
    },
    {
      id: "q12",
      prompt: "Which list contains ONLY open-source IEEE Spanning Tree variants?",
      options: [
        "CST, PVST+, and MST",
        "CST, RST, and RPVST+",
        "CST, RST, and MST",
        "PVST, RST, and MST",
      ],
      answer: 2,
      explanation: "CST (802.1D), RST (802.1w), and MST (802.1s) are open-source IEEE standards. PVST, PVST+, RPVST, and RPVST+ are all Cisco proprietary.",
    },
    {
      id: "q13",
      prompt: "Which STP variant is the default on Cisco switches, and what trunking encapsulation does it support?",
      options: [
        "PVST, supporting only ISL trunking",
        "PVST+, supporting both ISL and dot1q trunking",
        "RPVST+, supporting only dot1q trunking",
        "CST, supporting only dot1q trunking",
      ],
      answer: 1,
      explanation: "PVST+ is the default STP in Cisco switches; unlike original PVST (ISL only), PVST+ supports both ISL and dot1q trunking as well as the new VLAN range.",
    },
    {
      id: "q14",
      prompt: "Why do RST (802.1w), RPVST, and RPVST+ achieve faster convergence than classic CST and PVST+?",
      options: [
        "They reduce the Hello Timer from 2 seconds to 200 milliseconds.",
        "They disable the Root Bridge election and elect Designated Ports directly.",
        "They eliminate the need for BPDUs after the initial switch boot.",
        "They bypass the Listening and Learning states during convergence.",
      ],
      answer: 3,
      explanation: "Rapid Spanning Tree variants achieve faster convergence by bypassing the 15-second Listening and 15-second Learning delays used in classic STP.",
    },
    {
      id: "q15",
      prompt: "Which Spanning Tree standard allows an administrator to manually configure custom STP instances and map specific VLANs to each instance?",
      options: [
        "CST (IEEE 802.1D)",
        "RST (IEEE 802.1w)",
        "MST (IEEE 802.1s)",
        "PVST (Cisco proprietary)",
      ],
      answer: 2,
      explanation: "MST (Multiple Spanning Tree, IEEE 802.1s) lets you manually create custom STP instances and map groups of VLANs into them, unlike CST (one instance for all) or PVST (one instance per VLAN).",
    },
    {
      id: "q16",
      prompt: "In modern data centres using Spine and Leaf architecture, why can STP be disabled?",
      options: [
        "Spine and Leaf topologies never have redundant paths between switches.",
        "Device clustering and link bundling technologies provide High Availability without STP.",
        "Leaf switches operate strictly at Layer 1 and do not forward broadcast frames.",
        "Data centre switches automatically replace STP with static MAC entries.",
      ],
      answer: 1,
      explanation: "Spine and Leaf architectures rely on device clustering and link bundling to deliver High Availability for devices and links, eliminating the need to run STP.",
    },
    {
      id: "q17",
      prompt: "In what exact order does a newly enabled switchport transition through the active STP states before forwarding user data?",
      options: [
        "Blocking -> Learning -> Listening -> Forwarding",
        "Disabled -> Listening -> Blocking -> Learning -> Forwarding",
        "Blocking -> Listening -> Learning -> Forwarding",
        "Listening -> Blocking -> Learning -> Forwarding",
      ],
      answer: 2,
      explanation: "Once enabled with `no shutdown`, a port starts in Blocking, moves to Listening (15s) to run STP elections, transitions to Learning (15s) to learn MAC addresses, and finally enters Forwarding.",
    },
    {
      id: "q18",
      prompt: "During which STP port state does a switchport begin populating its MAC address table while still NOT forwarding user data frames?",
      options: [
        "Blocking state",
        "Listening state",
        "Forwarding state",
        "Learning state",
      ],
      answer: 3,
      explanation: "In the Learning state (15 seconds), the port exchanges BPDUs and learns MAC addresses of connected devices, but it does not forward data frames until it enters the Forwarding state.",
    },
    {
      id: "q19",
      prompt: "Which Cisco IOS command verifies the STP state and role of a single specific switchport such as `f0/0`?",
      options: [
        "`show spanning-tree interface f0/0`",
        "`show interface f0/0 spanning-tree`",
        "`show stp port f0/0`",
        "`show spanning-tree vlan f0/0`",
      ],
      answer: 0,
      explanation: "Cisco IOS uses `show spanning-tree interface <name>` (for example, `show spanning-tree interface f0/0`) to inspect STP details for a specific switchport.",
    },
    {
      id: "q20",
      prompt: "What are the default values of the STP Hello Timer, Forward Delay Timer (per state), and Max-Age Timer?",
      options: [
        "Hello: 2s, Forward Delay: 15s, Max-Age: 20s",
        "Hello: 2s, Forward Delay: 30s, Max-Age: 20s",
        "Hello: 5s, Forward Delay: 15s, Max-Age: 30s",
        "Hello: 2s, Forward Delay: 20s, Max-Age: 15s",
      ],
      answer: 0,
      explanation: "The default STP timers are 2 seconds for Hello, 15 seconds per state for Forward Delay (30 seconds total across Listening and Learning), and 20 seconds for Max-Age.",
    },
    {
      id: "q21",
      prompt: "What is the role of the Max-Age Timer (20 seconds) in STP?",
      options: [
        "It sets the interval between periodic Configuration BPDUs sent by the Root Bridge.",
        "It controls how long a port remains in the Listening state before entering Learning.",
        "It defines how long a switch retains a neighbour's BPDU information before assuming a topology change.",
        "It limits the maximum lifetime of a TCN BPDU as it travels across the network.",
      ],
      answer: 2,
      explanation: "Max-Age determines how long a switch keeps stored BPDU information from a neighbour; if no new BPDU arrives before 20 seconds expire, the switch assumes a topology change has occurred.",
    },
    {
      id: "q22",
      prompt: "When a topology change occurs on a non-root switch, how does the TCN BPDU flag change as it travels through the network?",
      options: [
        "Sent out all Designated Ports with flag 1, then acknowledged by the Root Bridge with flag 0.",
        "Sent out the Root Port to the Root Bridge with flag 0, then flooded out the Root Bridge's Designated Ports with flag 1.",
        "Sent out the Blocking Port with flag 0, then dropped once it reaches the nearest Designated Port.",
        "Sent directly to all neighbours with flag 1 so every switch immediately restarts STP without involving the Root Bridge.",
      ],
      answer: 1,
      explanation: "The detecting switch sends a TCN BPDU with flag 0 out its Root Port toward the Root Bridge. The Root Bridge acknowledges it by setting the flag to 1 and flooding it out all Designated Ports so other switches restart STP.",
    },
    {
      id: "q23",
      prompt: "An administrator wants to disable STP globally for VLANs 10, 20, and 30 through 40 on a Cisco switch. Which command achieves this?",
      options: [
        "`(conf)# disable spanning-tree vlan 10,20,30-40`",
        "`(conf-if)# no spanning-tree vlan 10,20,30-40`",
        "`(conf)# no spanning-tree vlan 10,20,30-40`",
        "`(conf)# spanning-tree vlan 10,20,30-40 off`",
      ],
      answer: 2,
      explanation: "Globally disabling STP for specific VLANs uses `no spanning-tree vlan 10,20,30-40` in global configuration mode `(conf)#`. Running the same command under `(conf-if)#` disables it only on that single interface.",
    },
    {
      id: "q24",
      prompt: "In a triangle topology (SW1 is Root Bridge, SW2 and SW3 connect to SW1 and to each other, and SW3's port toward SW2 is Blocking), the link between SW1 and SW2 fails. Using default 802.1D timers, roughly how long does SW3 take before its Blocking port reaches the Forwarding state?",
      options: [
        "20 seconds (Max-Age Timer only)",
        "30 seconds (15s Listening + 15s Learning)",
        "15 seconds (one Forward Delay Timer)",
        "50 seconds (20s Max-Age + 15s Listening + 15s Learning)",
      ],
      answer: 3,
      explanation: "Because the failure is indirect from SW3's perspective, SW3 must wait 20 seconds for its stored Superior BPDU to expire (Max-Age), then spend 15 seconds in Listening and 15 seconds in Learning, totaling 50 seconds.",
    },
    {
      id: "q25",
      prompt: "A redundant fiber link connected to a switch's Blocking port develops a unidirectional fault, causing the Blocking port to stop receiving BPDUs while the link stays physically up. What happens once the Max-Age Timer expires?",
      options: [
        "The port transitions to Forwarding after Listening and Learning, creating a Layer 2 switching loop.",
        "The port immediately enters the Disabled (err-disabled) state to protect the broadcast domain.",
        "The switch permanently locks the port in Blocking until an administrator runs `no shutdown`.",
        "The switch elects itself as the new Root Bridge and shuts down its original Root Port.",
      ],
      answer: 0,
      explanation: "When a Blocking port stops hearing BPDUs for 20 seconds, STP assumes the neighbour or upstream path is gone and transitions the port through Listening and Learning into Forwarding, which creates a dangerous bridging loop on a one-way link.",
    },
    {
      id: "q26",
      prompt: "Users report that desktop PCs and IP phones plugged into an access switch running classic STP take about 30 seconds to get network connectivity every time they power on. What is the most likely cause?",
      options: [
        "The switch waits for the 20-second Max-Age Timer and five Hello intervals before enabling the port.",
        "Each access port runs through the 15-second Listening and 15-second Learning states before Forwarding.",
        "The switch sends a TCN BPDU and waits 30 seconds for the Root Bridge to reply with a Superior BPDU.",
        "The access ports are running in Blocking state until the PC sends its first Configuration BPDU.",
      ],
      answer: 1,
      explanation: "On a switch running classic 802.1D STP without edge-port optimization, every newly active port transitions through Listening (15s) and Learning (15s)—a 30-second delay—before forwarding user traffic.",
    },
    {
      id: "q27",
      prompt: "Which command disables PVST globally for VLANs 10, 20, and 30 through 40?",
      options: [
        "spanning-tree vlan 10,20,30-40 disable",
        "no spanning-tree mode pvst 10,20,30-40",
        "no spanning-tree vlan 10,20,30-40",
        "spanning-tree vlan 10,20,30-40 shutdown",
      ],
      answer: 2,
      explanation: "Global PVST is disabled per VLAN or range using `no spanning-tree vlan 10,20,30-40`. Cisco IOS does not use `disable` or `shutdown` keywords for this command.",
    },
    {
      id: "q28",
      prompt: "Why should the primary Root Bridge be configured with a priority of 0?",
      options: [
        "It is the lowest possible priority and prevents Root Bridge takeover attacks",
        "It disables BPDU transmission on the Root Bridge to save CPU",
        "It automatically enables PortFast and UplinkFast on all VLANs",
        "It forces all other switches to use a default priority of 4096",
      ],
      answer: 0,
      explanation: "Root Bridge election favours the lowest priority, so setting 0 prevents another switch from claiming the Root Bridge role via a lower priority value.",
    },
    {
      id: "q29",
      prompt: "Which bridge priority value is valid when configuring STP priority manually?",
      options: [
        "1024",
        "10000",
        "20000",
        "8192",
      ],
      answer: 3,
      explanation: "Bridge priority values must be multiples of 4096, such as 0, 4096, and 8192. Values like 1024, 10000, and 20000 are rejected by IOS.",
    },
    {
      id: "q30",
      prompt: "What bridge priority does the macro `spanning-tree vlan 10 root secondary` assign by default?",
      options: [
        "24576",
        "28672",
        "32768",
        "4096",
      ],
      answer: 1,
      explanation: "The `root secondary` macro subtracts 4096 once from the default 32768, setting the priority to 28672. `root primary` sets 24576 (32768 - 4096 - 4096).",
    },
    {
      id: "q31",
      prompt: "In a triangle of SW1 (Root), SW2, and SW3, raising the SW1-SW3 interface cost to 250 causes SW3 to prefer the SW3-SW2-SW1 path (cost 200). Which command applies this cost change on an interface for VLAN 10?",
      options: [
        "spanning-tree vlan 10 priority 250",
        "spanning-tree vlan 10 port-priority 250",
        "spanning-tree vlan 10 cost 250",
        "spanning-tree cost vlan 10 250",
      ],
      answer: 2,
      explanation: "Root Port election is manipulated per VLAN on an interface using `spanning-tree vlan <vlan> cost <value>`. Raising the cost makes the alternate lower-cost path preferred.",
    },
    {
      id: "q32",
      prompt: "SW1 connects to SW2 via dual links 0/0 and 0/1. Both ports start at the default port-priority of 128. How do you make 0/1 the Root Port and 0/0 the Blocking Port?",
      options: [
        "Lower the port-priority on interface 0/1 to a value such as 100",
        "Raise the port-priority on interface 0/1 to a value such as 200",
        "Lower the bridge priority on SW2 to 100",
        "Configure `spanning-tree vlan 10 root primary` on interface 0/1",
      ],
      answer: 0,
      explanation: "Port-priority election prefers the lowest value. Lowering 0/1 from the default 128 to 100 makes it win as the Root Port while 0/0 remains blocking.",
    },
    {
      id: "q33",
      prompt: "Which spanning-tree mode is the Cisco default, and which mode is widely used in multivendor environments for faster convergence?",
      options: [
        "CST is Cisco default; PVST+ is used in multivendor environments",
        "PVST+ is Cisco default; RST is widely used in multivendor environments",
        "MST is Cisco default; CST is widely used in multivendor environments",
        "RST is Cisco default; PVST+ is widely used in multivendor environments",
      ],
      answer: 1,
      explanation: "Cisco switches default to PVST+ while other vendors default to CST. In multivendor networks requiring fast convergence, RST is widely deployed.",
    },
    {
      id: "q34",
      prompt: "What makes up the 50-second outage in classic STP convergence?",
      options: [
        "15s Blocking + 35s Forwarding",
        "20s Forward Delay + 30s Max-Age",
        "10s Hello + 40s Learning",
        "30s Forward Delay + 20s Max-Age",
      ],
      answer: 3,
      explanation: "Classic STP convergence takes 50 seconds total: 20 seconds for the Max-Age timer plus 30 seconds for Forward Delay (15s Listening + 15s Learning).",
    },
    {
      id: "q35",
      prompt: "How does PortFast reduce convergence time for end-user devices?",
      options: [
        "It lets access ports bypass Listening and Learning and move straight to Forwarding",
        "It skips the 20-second Max-Age timer during indirect link failures",
        "It keeps a backup uplink in standby for immediate Root Port failover",
        "It disables STP globally across all trunk and access ports",
      ],
      answer: 0,
      explanation: "PortFast allows access ports to skip the 30-second Listening and Learning states so clients do not have to wait to send traffic.",
    },
    {
      id: "q36",
      prompt: "Where should `spanning-tree uplinkfast` be enabled in a switched topology?",
      options: [
        "Only on the Root Bridge",
        "Only on access ports connected to PCs",
        "On all switches except the Root Bridge",
        "Only on trunk ports facing the Root Bridge",
      ],
      answer: 2,
      explanation: "UplinkFast transitions a blocking port immediately to Forwarding on a direct Root Port failure. The Root Bridge has no blocking ports, so UplinkFast is enabled on all non-root switches.",
    },
    {
      id: "q37",
      prompt: "What is the key difference between UplinkFast and BackboneFast?",
      options: [
        "UplinkFast is enabled per interface; BackboneFast is enabled per VLAN",
        "UplinkFast handles direct link failures; BackboneFast handles indirect link failures by skipping Max-Age",
        "UplinkFast is enabled by default; BackboneFast is disabled by default",
        "UplinkFast bypasses Listening and Learning; BackboneFast places ports in err-disabled",
      ],
      answer: 1,
      explanation: "UplinkFast speeds up recovery from direct Root Port failures, whereas BackboneFast speeds up recovery from indirect link failures by skipping the Max-Age timer. Both are disabled by default.",
    },
    {
      id: "q38",
      prompt: "Which three parameters must be identical on every switch in an MST region?",
      options: [
        "MST Name, Bridge Priority, and Native VLAN",
        "MST Revision Number, Root Bridge MAC, and Hello Timer",
        "MST Name, VTP Domain, and Instance-to-VLAN mapping",
        "MST Name, MST Revision Number, and Instance-to-VLAN mapping",
      ],
      answer: 3,
      explanation: "For switches to participate in the same MST region, they must share the exact same MST Name, MST Revision Number, and Instance-to-VLAN mapping.",
    },
    {
      id: "q39",
      prompt: "Which command enters MST configuration mode to define the region name, revision, and VLAN-to-instance mappings?",
      options: [
        "spanning-tree mst configuration",
        "spanning-tree mode mst",
        "mst configuration mode",
        "spanning-tree mst region",
      ],
      answer: 0,
      explanation: "`spanning-tree mst configuration` enters `(conf-mst)#` mode where you set `name`, `revision`, and `instance <id> vlan <list>`. `spanning-tree mode mst` activates MST afterwards.",
    },
    {
      id: "q40",
      prompt: "Which verification command specifically displays the configured MST name, revision number, and instance-to-VLAN mappings?",
      options: [
        "show spanning-tree root",
        "show spanning-tree inconsistentports",
        "show spanning-tree mst configuration",
        "show interface trunk",
      ],
      answer: 2,
      explanation: "`show spanning-tree mst configuration` outputs the MST region name, revision number, and VLAN-to-instance table for verification.",
    },
    {
      id: "q41",
      prompt: "Where is Root Guard configured, and what happens when an unauthorised Superior BPDU is received on that port?",
      options: [
        "On access ports; the port moves to err-disabled",
        "On uplink ports of the Root Bridge; the port moves to root-inconsistent state",
        "Globally on all switches; incoming BPDUs are silently dropped",
        "On non-root switches; the port transitions immediately to Forwarding",
      ],
      answer: 1,
      explanation: "Root Guard (`spanning-tree guard root`) is configured on the Root Bridge's uplink ports. Receiving a Superior BPDU places the port in `root-inconsistent` state to prevent a Root Bridge takeover.",
    },
    {
      id: "q42",
      prompt: "An unauthorised switch is plugged into an access port protected by BPDU Guard and sends a BPDU. What state does the port enter?",
      options: [
        "root-inconsistent",
        "Blocking",
        "Listening",
        "err-disabled",
      ],
      answer: 3,
      explanation: "BPDU Guard immediately puts an access port into `err-disabled` state if any BPDU is received, protecting the STP topology from rogue switches.",
    },
    {
      id: "q43",
      prompt: "Which command enables BPDU Guard globally on all PortFast-enabled access ports?",
      options: [
        "spanning-tree portfast bpduguard default",
        "spanning-tree bpduguard enable",
        "spanning-tree guard bpdu default",
        "spanning-tree portfast default bpduguard",
      ],
      answer: 0,
      explanation: "`spanning-tree portfast bpduguard default` enables BPDU Guard globally for PortFast access ports. `spanning-tree bpduguard enable` is the per-interface command.",
    },
    {
      id: "q44",
      prompt: "How does BPDU Filter behave differently from BPDU Guard?",
      options: [
        "BPDU Filter places the port into root-inconsistent state instead of err-disabled",
        "BPDU Filter only blocks outgoing BPDUs while allowing incoming BPDUs",
        "BPDU Filter blocks incoming and outgoing BPDUs without err-disabling the port",
        "BPDU Filter is enabled by default on all Cisco switch access ports",
      ],
      answer: 2,
      explanation: "BPDU Filter blocks/filters both incoming and outgoing BPDUs and does not err-disable the port. Like Root Guard and BPDU Guard, it is disabled by default.",
    },
    {
      id: "q45",
      prompt: "Which troubleshooting command lists ports that have been blocked by STP protection features such as Root Guard?",
      options: [
        "show spanning-tree root",
        "show spanning-tree inconsistentports",
        "show spanning-tree detail",
        "show run | section mst",
      ],
      answer: 1,
      explanation: "`show spanning-tree inconsistentports` specifically displays interfaces placed in an inconsistent state (such as `root-inconsistent`).",
    },
    {
      id: "q46",
      prompt: "Which two indicators help you verify that a Layer 2 switching loop is occurring in the topology?",
      options: [
        "High PortFast counters and missing MST revision numbers",
        "Empty MAC address tables and zero BPDU transmissions",
        "Ports stuck in root-inconsistent state and low CPU usage",
        "Duplicate MAC addresses in the MAC table and overflowing TCN flags",
      ],
      answer: 3,
      explanation: "A switching loop causes frames to circulate repeatedly, producing duplicate/flapping MAC addresses in the MAC address table and a flood of Topology Change Notification (TCN) flags.",
    },
    {
      id: "q47",
      prompt: "You configure `spanning-tree portfast bpduguard default` globally, then plug a rogue switch into an access port that does NOT have PortFast enabled. Why does the port stay up instead of going err-disabled?",
      options: [
        "Global BPDU Guard only activates on interfaces that are operationally running PortFast",
        "Global BPDU Guard only applies to trunk ports, not access ports",
        "BPDU Guard requires Root Guard to be enabled on the same interface first",
        "BPDU Guard ignores BPDUs unless the rogue switch has a lower MAC address",
      ],
      answer: 0,
      explanation: "The global `spanning-tree portfast bpduguard default` command only protects ports where PortFast is operationally active. Without PortFast on that interface, BPDU Guard never triggers unless enabled directly on the interface.",
    },
    {
      id: "q48",
      prompt: "An access port was placed into `err-disabled` state by BPDU Guard after someone plugged in a desktop switch. After unplugging the desktop switch, how do you manually restore the port?",
      options: [
        "Run `clear spanning-tree counters` in privileged EXEC mode",
        "Remove `spanning-tree portfast` from the interface",
        "Enter interface configuration mode and run `shutdown` followed by `no shutdown`",
        "Wait 50 seconds for Max-Age and Forward Delay to expire automatically",
      ],
      answer: 2,
      explanation: "Unlike `root-inconsistent` (which recovers automatically once superior BPDUs stop), an `err-disabled` port stays down until manually bounced with `shutdown` and `no shutdown` (or until errdisable recovery is configured).",
    },
    {
      id: "q49",
      prompt: "Why is configuring `spanning-tree bpdufilter enable` on an interface connected to another switch more dangerous than misconfiguring PortFast alone?",
      options: [
        "BPDU Filter immediately shuts down all VLANs on the switch",
        "BPDU Filter ignores all BPDUs on the port, which can create a permanent Layer 2 loop",
        "BPDU Filter lowers the switch bridge priority to 0 automatically",
        "BPDU Filter disables MST and reverts the switch to classic CST",
      ],
      answer: 1,
      explanation: "If a PortFast port receives a BPDU, PortFast disables itself and normal STP prevents a loop. Interface-level BPDU Filter ignores all BPDUs unconditionally, effectively disabling STP on that link and risking a permanent loop.",
    }
  ]
},
{
  id: "l2-security",
  topicSlug: "network-security-and-fhrp",
  group: "L2 Security",
  title: "L2 Security Quiz",
  questions: [
    {
      id: "q1",
      prompt: "What is the default operational state of Root Guard, BPDU Guard, and BPDU Filter on a Cisco switch?",
      options: [
        "Only BPDU Guard is enabled by default",
        "Root Guard and BPDU Guard are enabled by default",
        "All three protection features are disabled by default",
        "All three are enabled automatically with PortFast",
      ],
      answer: 2,
      explanation: "Root Guard, BPDU Guard, and BPDU Filter are all disabled by default on Cisco switches and must be explicitly configured by an administrator.",
    },
    {
      id: "q2",
      prompt: "A switchport configured with `spanning-tree guard root` receives an unauthorised Superior BPDU. Into which state does the switch place the port?",
      options: [
        "root-inconsistent",
        "err-disabled",
        "blocking-loop",
        "administratively down",
      ],
      answer: 0,
      explanation: "Root Guard places a port into the `root-inconsistent` state when a Superior BPDU arrives, preventing the unauthorised switch from becoming the Root Bridge. In contrast, `err-disabled` is triggered by BPDU Guard.",
    },
    {
      id: "q3",
      prompt: "Which global configuration command enables BPDU Guard across all PortFast-enabled access ports on a switch?",
      options: [
        "`spanning-tree bpduguard enable`",
        "`spanning-tree guard root default`",
        "`spanning-tree bpdufilter default`",
        "`spanning-tree portfast bpduguard default`",
      ],
      answer: 3,
      explanation: "`spanning-tree portfast bpduguard default` enables BPDU Guard globally on all PortFast access ports, whereas `spanning-tree bpduguard enable` is applied on an individual interface.",
    },
    {
      id: "q4",
      prompt: "How does BPDU Filter differ from BPDU Guard when enabled on a switchport?",
      options: [
        "BPDU Filter places the port into root-inconsistent state",
        "BPDU Filter blocks incoming and outgoing BPDUs without err-disabling the port",
        "BPDU Filter only blocks outgoing BPDUs while allowing incoming BPDUs",
        "BPDU Filter immediately shuts down the port and logs a violation",
      ],
      answer: 1,
      explanation: "BPDU Filter suppresses both incoming and outgoing BPDUs without putting the port into `err-disabled`, whereas BPDU Guard err-disables the port upon receiving a BPDU and still allows outgoing BPDUs.",
    },
    {
      id: "q5",
      prompt: "Which command directly displays switchports that Spanning Tree has blocked due to a Root Guard violation?",
      options: [
        "`show spanning-tree root`",
        "`show spanning-tree detail`",
        "`show spanning-tree inconsistentports`",
        "`show interface status`",
      ],
      answer: 2,
      explanation: "`show spanning-tree inconsistentports` specifically lists ports placed into an inconsistent state such as `root-inconsistent`, making it the fastest way to locate Root Guard blocks.",
    },
    {
      id: "q6",
      prompt: "Which two indicators help verify that a Layer 2 switching loop is actively occurring in an STP topology?",
      options: [
        "Duplicate MAC addresses in the MAC table and TCN flags overflowing",
        "Missing default gateway entries and expired DHCP leases",
        "Static MAC entries disappearing and PortFast disabling automatically",
        "Increased ARP cache timers and empty CAM tables",
      ],
      answer: 0,
      explanation: "During a switching loop, frames circulate continuously, causing duplicate MAC addresses to appear in the MAC address table and Topology Change Notification (TCN) flags to overflow.",
    },
    {
      id: "q7",
      prompt: "Which four fields does a switch store for each connected device inside its CAM (MAC address) table?",
      options: [
        "IP Address, MAC Address, VLAN, and Lease Time",
        "MAC Address, Switchport, Subnet Mask, and Port Speed",
        "MAC Address, Interface State, VLAN, and Priority",
        "MAC Address, Switchport, VLAN, and Type (Static/Dynamic)",
      ],
      answer: 3,
      explanation: "The CAM table stores the MAC address, switchport, VLAN, and entry type (Static or Dynamic, with Dynamic as the default). IP addresses are not stored in the CAM table.",
    },
    {
      id: "q8",
      prompt: "Approximately how many entries can the CAM table on a normal Cisco switch hold before overflowing?",
      options: [
        "~1,500 entries",
        "~6,500 entries",
        "~25,000 entries",
        "~65,535 entries",
      ],
      answer: 1,
      explanation: "A normal Cisco switch has a fixed CAM table capacity of roughly 6,500 entries, which is why flooding it with random MAC addresses pushes out legitimate entries.",
    },
    {
      id: "q9",
      prompt: "Which two attack tools are commonly used to flood a switch with random MAC addresses and trigger a CAM overflow?",
      options: [
        "`nmap` and `wireshark`",
        "`ettercap` and `hping3`",
        "`macof` and `yersinia`",
        "`tcpdump` and `netcat`",
      ],
      answer: 2,
      explanation: "`macof` and `yersinia` are commonly used to generate massive traffic with randomised source MAC addresses to exhaust a switch's CAM table.",
    },
    {
      id: "q10",
      prompt: "An engineer runs `switchport port-security maximum 2` and `switchport port-security violation restrict` on `f0/1`, yet unauthorised MAC addresses are still allowed. What mandatory step was missed?",
      options: [
        "Enabling the feature with `switchport port-security` inside the interface",
        "Configuring `ip arp inspection trust` on the interface",
        "Setting `spanning-tree portfast` globally on the switch",
        "Saving the configuration and reloading the switch",
      ],
      answer: 0,
      explanation: "Port Security requires two steps: configuring the parameters and then explicitly enabling the feature with `switchport port-security` inside the interface configuration.",
    },
    {
      id: "q11",
      prompt: "Which command instructs Port Security to dynamically learn connected client MAC addresses as trusted entries?",
      options: [
        "`switchport port-security mac-address dynamic`",
        "`switchport port-security mac-address auto`",
        "`switchport port-security learn-mac`",
        "`switchport port-security mac-address sticky`",
      ],
      answer: 3,
      explanation: "`switchport port-security mac-address sticky` dynamically learns the MAC addresses of connected devices and treats them as trusted addresses on that switchport.",
    },
    {
      id: "q12",
      prompt: "If no violation mode is explicitly configured when enabling Port Security on a switchport, which mode is used by default?",
      options: [
        "restrict",
        "shutdown",
        "protect",
        "root-inconsistent",
      ],
      answer: 1,
      explanation: "`shutdown` is the default Port Security violation action, placing the interface into `err-disabled` state upon detecting an untrusted MAC address.",
    },
    {
      id: "q13",
      prompt: "What is the key operational difference between the Port Security `restrict` and `protect` violation modes?",
      options: [
        "`restrict` puts the port into err-disabled, while `protect` keeps the port up",
        "`protect` blocks all traffic on the port, while `restrict` only blocks untrusted MACs",
        "Both keep the port up and drop unauthorised traffic, but `restrict` generates a log/alert while `protect` does not",
        "`protect` generates syslog alerts for violations, while `restrict` silently drops frames",
      ],
      answer: 2,
      explanation: "Both `restrict` and `protect` leave the interface online, drop unauthorised frames, and forward authorised traffic, but only `restrict` generates a log/alert.",
    },
    {
      id: "q14",
      prompt: "A switchport using the default Port Security violation mode receives a frame from an untrusted MAC address. What happens to traffic from the legitimate, trusted MAC address on that same port?",
      options: [
        "All traffic, including trusted MAC traffic, stops until the port is recovered",
        "Trusted MAC traffic continues normally while only the untrusted MAC is dropped",
        "Trusted MAC traffic is throttled until the untrusted device disconnects",
        "Trusted MAC traffic is redirected to the default VLAN",
      ],
      answer: 0,
      explanation: "In `shutdown` (default) mode, the port enters `err-disabled` state and halts all traffic—including frames from trusted MAC addresses—until an administrator recovers it.",
    },
    {
      id: "q15",
      prompt: "After disconnecting an unauthorised device from an `err-disabled` port, which interface command sequence recovers the port?",
      options: [
        "`clear port-security` followed by `no shutdown`",
        "`no switchport port-security` followed by `exit`",
        "`reload interface` followed by `no shutdown`",
        "`shutdown` followed by `no shutdown`",
      ],
      answer: 3,
      explanation: "To manually recover a Cisco switchport from `err-disabled` state, enter the interface configuration and issue `shutdown` (`sh`) followed by `no shutdown` (`no sh`).",
    },
    {
      id: "q16",
      prompt: "How does an attacker execute a DHCP Starvation attack to cause a Denial of Service (DoS) for legitimate clients?",
      options: [
        "By sending forged DHCP Release packets for every static IP on the subnet",
        "By forging DHCP Discover messages with random MAC addresses until the IP pool is exhausted",
        "By flooding the switch with Superior BPDUs to block the DHCP server uplink",
        "By sending gratuitous ARP replies that overwrite the DHCP server's MAC address",
      ],
      answer: 1,
      explanation: "In a DHCP Starvation attack, the attacker floods the DHCP server with forged DHCP Discover messages using random MAC addresses until the entire address pool is depleted.",
    },
    {
      id: "q17",
      prompt: "Once the legitimate DHCP server's pool is exhausted, how does the attacker complete a Man-in-the-Middle (MITM) attack without users noticing?",
      options: [
        "By disabling STP on the switch so all broadcast frames reach the attacker",
        "By assigning clients an invalid subnet mask that isolates them from the server",
        "By acting as a rogue DHCP server offering its own IP as the Gateway and forwarding traffic to the real gateway",
        "By modifying the switch's CAM table to map the gateway MAC to every port",
      ],
      answer: 2,
      explanation: "The rogue DHCP server hands out offers listing the attacker's IP as the default gateway, allowing the attacker to inspect client traffic and forward it to the real gateway so Internet access still works.",
    },
    {
      id: "q18",
      prompt: "When DHCP Snooping is enabled on a switch, what is the default trust state of all switchports?",
      options: [
        "All switchports become untrusted by default",
        "All switchports remain trusted until marked untrusted",
        "Trunk ports become trusted and access ports become untrusted",
        "Ports with PortFast disabled become trusted automatically",
      ],
      answer: 0,
      explanation: "Once DHCP Snooping is enabled, every switchport defaults to untrusted (dropping DHCP offers), so you must manually configure the port facing the authorised DHCP server with `ip dhcp snooping trust`.",
    },
    {
      id: "q19",
      prompt: "Which four pieces of information are stored in a switch's DHCP Snooping Binding Table?",
      options: [
        "Switchport, Gateway IP, Subnet Mask, and DNS Server",
        "MAC Address, Lease Duration, Bridge ID, and VLAN",
        "IP Address, Hostname, Switchport, and Violation Mode",
        "Switchport, MAC Address, IP Address, and VLAN",
      ],
      answer: 3,
      explanation: "The switch builds a DHCP Snooping Binding Table recording the switchport, MAC address, IP address, and VLAN for each leased client (for example, `f0/1 => aaa => 1.1 => VLAN 10`).",
    },
    {
      id: "q20",
      prompt: "What database does Dynamic ARP Inspection (DAI) rely on to validate incoming ARP packets and block ARP spoofing?",
      options: [
        "The switch's static CAM table",
        "The DHCP Snooping Binding Table",
        "The Spanning Tree topology database",
        "The Port Security sticky MAC table",
      ],
      answer: 1,
      explanation: "DAI works alongside DHCP Snooping by comparing incoming ARP packets on untrusted ports against the IP-to-MAC mappings recorded in the DHCP Snooping Binding Table.",
    },
    {
      id: "q21",
      prompt: "Which configuration enables Dynamic ARP Inspection for VLAN 10 and trusts uplink interface `f0/0`?",
      options: [
        "`ip dhcp snooping vlan 10` globally and `ip dhcp snooping trust` on `f0/0`",
        "`arp inspection enable 10` globally and `arp trust` on `f0/0`",
        "`ip arp inspection vlan 10` globally and `ip arp inspection trust` on `f0/0`",
        "`ip arp inspection trust vlan 10` globally and `switchport arp trust` on `f0/0`",
      ],
      answer: 2,
      explanation: "DAI is enabled per VLAN in global configuration with `ip arp inspection vlan <no>`, and authorised uplinks or devices are trusted on the interface with `ip arp inspection trust`.",
    },
    {
      id: "q22",
      prompt: "An attacker unplugs their rogue switch from a switchport protected by Root Guard after it had already sent Superior BPDUs. How does the port recover compared to a port tripped by BPDU Guard?",
      options: [
        "The Root Guard port recovers automatically once Superior BPDUs stop, whereas a BPDU Guard port stays err-disabled until recovered",
        "Both ports remain permanently err-disabled until an administrator runs `shutdown` and `no shutdown`",
        "The BPDU Guard port recovers automatically after 10 seconds, whereas the Root Guard port requires a manual bounce",
        "Both ports automatically transition back to forwarding as soon as the link flashes",
      ],
      answer: 0,
      explanation: "Root Guard automatically transitions a `root-inconsistent` port back to normal operation once Superior BPDUs are no longer received. A BPDU Guard violation leaves the port in `err-disabled` until manually bounced or auto-recovered via `errdisable recovery`.",
    },
    {
      id: "q23",
      prompt: "A user plugs an unmanaged Ethernet hub into a PortFast access port with BPDU Guard enabled and accidentally loops two ports on the hub together. Why does BPDU Guard fail to shut down the switchport?",
      options: [
        "BPDU Guard only inspects outgoing BPDUs on PortFast interfaces",
        "BPDU Guard ignores frames arriving from multi-port devices on VLAN 1",
        "Ethernet hubs convert BPDUs into ARP requests before forwarding them",
        "Ethernet hubs do not generate BPDUs, so BPDU Guard never sees a trigger",
      ],
      answer: 3,
      explanation: "BPDU Guard only triggers when a BPDU arrives on the access port. Because dumb hubs simply repeat electrical frames and never generate BPDUs, a loop created by a hub can bypass BPDU Guard.",
    },
    {
      id: "q24",
      prompt: "An engineer enables Dynamic ARP Inspection on VLAN 20 before enabling DHCP Snooping on that VLAN. What is the immediate impact on legitimate DHCP clients connected to untrusted ports?",
      options: [
        "DAI automatically enables DHCP Snooping in the background with no disruption",
        "Legitimate clients' ARP packets are dropped because the DHCP Snooping binding table is empty",
        "Clients lose DHCP leases but continue communicating normally via cached ARP",
        "All untrusted ports immediately move into the `root-inconsistent` state",
      ],
      answer: 1,
      explanation: "Because DAI validates ARP packets on untrusted ports against the DHCP Snooping binding table, enabling DAI without an active DHCP Snooping database causes legitimate clients' ARP traffic to be dropped.",
    },
  ],
},
{
  id: "l3-security",
  topicSlug: "network-security-and-fhrp",
  group: "L3 Security",
  title: "L3 Security Quiz",
  questions: [
    {
      id: "q1",
      prompt: "When configuring EIGRP keychain authentication between two routers, which parameters must match identically for neighborship to form?",
      options: [
        "Only the keychain name and interface name",
        "The `key no` and `key-string`, while the keychain name can differ",
        "The keychain name, `key no`, and `key-string` must all be identical",
        "Only the hashing algorithm and AS number, while `key no` can differ",
      ],
      answer: 1,
      explanation: "In EIGRP keychain authentication, the `key no` and `key-string` must match on both neighbours so both routers generate the same hash, whereas the keychain name is locally significant and may differ.",
    },
    {
      id: "q2",
      prompt: "How does a router use a keychain to authenticate an EIGRP neighbour?",
      options: [
        "It sends the plain-text keychain name inside every Update packet",
        "It encrypts the entire routing table using the neighbour's IP address",
        "It hashes the keychain and attaches the hash to Hello packets for the neighbour to compare",
        "It exchanges raw `key-string` passwords during a TCP three-way handshake",
      ],
      answer: 2,
      explanation: "The router hashes the keychain and attaches that hash to its Hello packets. The receiving neighbour compares it against its own keychain hash and forms a neighborship only if they match.",
    },
    {
      id: "q3",
      prompt: "Which two hashing algorithms are listed as supported for EIGRP authentication?",
      options: [
        "SHA and MD5",
        "AES and DES",
        "RSA and 3DES",
        "CRC and HMAC-CLEAR",
      ],
      answer: 0,
      explanation: "EIGRP authentication supports SHA (Secure Hashing Algorithm) and MD5 (Message Digest) for hashing keychain credentials.",
    },
    {
      id: "q4",
      prompt: "In EIGRP authentication, which interface command sets the hashing algorithm for AS 100?",
      options: [
        "`ip eigrp authentication md5 100`",
        "`ip authentication key-chain eigrp 100 md5`",
        "`cryptographic-algorithm md5`",
        "`ip authentication mode eigrp 100 md5`",
      ],
      answer: 3,
      explanation: "`ip authentication mode eigrp <AS NO> <sha | md5>` configures the hashing algorithm on the interface for EIGRP. `cryptographic-algorithm md5` is used inside the keychain for OSPF.",
    },
    {
      id: "q5",
      prompt: "Which command applies the keychain `R1_KEYCHAIN` to interface `f0/0` for EIGRP AS 100?",
      options: [
        "`ip eigrp 100 key-chain R1_KEYCHAIN`",
        "`ip authentication key-chain eigrp 100 R1_KEYCHAIN`",
        "`key chain R1_KEYCHAIN eigrp 100`",
        "`ip ospf authentication key-chain R1_KEYCHAIN`",
      ],
      answer: 1,
      explanation: "Under the interface, `ip authentication key-chain eigrp <AS NO> <keychain name>` binds the configured keychain to the EIGRP process on that interface.",
    },
    {
      id: "q6",
      prompt: "R1 uses `R1_KEYCHAIN` (key 10, key-string `CCNA`) and R2 uses `R2_KEYCHAIN` (key 10, key-string `CCNA`), both in EIGRP AS 100 with MD5 mode on their shared link. What is the result?",
      options: [
        "Authentication fails because the keychain names do not match",
        "Authentication fails because key 10 is reserved for OSPF",
        "EIGRP neighborship forms normally because key number and key-string match",
        "Neighborship forms only after `ip ospf authentication` is also enabled",
      ],
      answer: 2,
      explanation: "Because the keychain name is only locally significant, differing names (`R1_KEYCHAIN` vs `R2_KEYCHAIN`) do not stop authentication as long as the key number (`10`) and key-string (`CCNA`) match.",
    },
    {
      id: "q7",
      prompt: "What is the correct order of steps when configuring EIGRP authentication on a router?",
      options: [
        "Configure the keychain, set the hashing algorithm on the interface, apply the keychain on the interface, then enable EIGRP and advertise networks",
        "Enable EIGRP first, configure `cryptographic-algorithm md5` in router mode, then create the keychain",
        "Apply the keychain on the interface, run `debug ip eigrp neighbor`, then create the `key-string`",
        "Configure `key-string` directly under `router eigrp`, then enable `no shutdown` on the keychain",
      ],
      answer: 0,
      explanation: "EIGRP authentication follows four steps: create the keychain and its key parameters, configure the hashing mode on the interface, apply the keychain on the interface, and enable EIGRP with network statements.",
    },
    {
      id: "q8",
      prompt: "When configuring keychain-based OSPF authentication, where is the hashing algorithm (`cryptographic-algorithm md5`) specified?",
      options: [
        "Under `router ospf <process-ID>`",
        "Under the OSPF interface with `ip authentication mode`",
        "In global configuration mode",
        "Inside the keychain under the key configuration",
      ],
      answer: 3,
      explanation: "Unlike EIGRP (where the hashing mode is set on the interface), this OSPF keychain method specifies `cryptographic-algorithm md5` directly inside the keychain key configuration.",
    },
    {
      id: "q9",
      prompt: "Which interface command applies keychain `R1_KEYCHAIN` to an OSPF-enabled interface?",
      options: [
        "`ip authentication key-chain ospf R1_KEYCHAIN`",
        "`ip ospf authentication key-chain R1_KEYCHAIN`",
        "`ip ospf message-digest-key R1_KEYCHAIN`",
        "`ospf key-chain R1_KEYCHAIN`",
      ],
      answer: 1,
      explanation: "In OSPF keychain authentication, `ip ospf authentication key-chain <name>` is entered under the interface to apply the keychain.",
    },
    {
      id: "q10",
      prompt: "Which network statement advertises host IP `192.168.1.1` into OSPF process 100 in area 0?",
      options: [
        "`network 192.168.1.1 255.255.255.0 area 0`",
        "`network 192.168.1.0 0.0.0.0 area 100`",
        "`network 192.168.1.1 0.0.0.0 area 0`",
        "`network 192.168.1.1 255.255.255.255 area 0`",
      ],
      answer: 2,
      explanation: "OSPF uses wildcard masks, so `network 192.168.1.1 0.0.0.0 area 0` matches that exact interface IP and places it into area 0.",
    },
    {
      id: "q11",
      prompt: "Which command verifies active OSPF neighborships on a router?",
      options: [
        "`show ip ospf neighbor`",
        "`show ospf key-chain`",
        "`show ip route neighbor`",
        "`show ip protocols ospf`",
      ],
      answer: 0,
      explanation: "`show ip ospf neighbor` displays formed OSPF adjacencies, and you can also append a specific `<neighbor-ID>` to inspect one neighbour.",
    },
    {
      id: "q12",
      prompt: "An engineer wants to watch real-time EIGRP neighborship events while troubleshooting an authentication failure. Which command should they run?",
      options: [
        "`show ip eigrp neighbor`",
        "`show log | include eigrp`",
        "`show key-chain`",
        "`debug ip eigrp neighbor`",
      ],
      answer: 3,
      explanation: "`debug ip eigrp neighbor` provides real-time output of EIGRP neighbour events, whereas `show ip eigrp neighbor` only shows a static snapshot of current neighbours.",
    },
    {
      id: "q13",
      prompt: "Which command filters the router's system logs to display only entries related to interface `f0/0`?",
      options: [
        "`show ip interface f0/0`",
        "`show log | include f0/0`",
        "`show run int f0/0`",
        "`show ip interface status f0/0`",
      ],
      answer: 1,
      explanation: "`show log | include <interface name>` filters the logging buffer for messages mentioning that specific interface, such as `f0/0`.",
    },
    {
      id: "q14",
      prompt: "Which command lets you inspect the details of a specific keychain named `R1-KEYCHAIN`?",
      options: [
        "`show ip key-chain R1-KEYCHAIN`",
        "`show authentication R1-KEYCHAIN`",
        "`show key-chain R1-KEYCHAIN`",
        "`debug key-chain R1-KEYCHAIN`",
      ],
      answer: 2,
      explanation: "`show key-chain <name>` displays the keys, key-strings, and status for that specific keychain (and `show key-chain` displays all keychains).",
    },
    {
      id: "q15",
      prompt: "Which command searches the running configuration for lines referencing `R1_KEYCHAIN`?",
      options: [
        "`show run | include R1_KEYCHAIN`",
        "`show key-chain | include R1_KEYCHAIN`",
        "`show ip interface brief | include R1_KEYCHAIN`",
        "`show log | include R1_KEYCHAIN`",
      ],
      answer: 0,
      explanation: "`show run | include <key chain name>` filters the running configuration so you can quickly confirm where the keychain is defined and applied.",
    },
    {
      id: "q16",
      prompt: "How does `traceroute` discover each router hop along the path to a destination?",
      options: [
        "It queries every router's OSPF database using multicast Hellos",
        "It sends a single broadcast frame and records every MAC address that replies",
        "It decrements the destination IP address by 1 for each probe",
        "It sends probes with an incrementing TTL value starting at 1 to map each hop",
      ],
      answer: 3,
      explanation: "Traceroute starts with `TTL=1` so the first hop responds, then increments TTL by 1 (`TTL=2`, `TTL=3`, and so on) to reveal each successive hop along the path.",
    },
    {
      id: "q17",
      prompt: "In a 5-hop path where Host `1.1` traces to `10.1` through hops `1.100`, `2.1`, `3.1`, and `4.1`, which hop is reached by the probe with `TTL=3`?",
      options: [
        "`2.1`",
        "`3.1`",
        "`4.1`",
        "`1.100`",
      ],
      answer: 1,
      explanation: "With `TTL=1` reaching `1.100` and `TTL=2` reaching `2.1`, the third probe (`TTL=3`) reaches the third hop, `3.1`.",
    },
    {
      id: "q18",
      prompt: "You want to verify both the configured commands on `f0/0` and whether its IP status is up/up. Which pair of commands gives you both?",
      options: [
        "`show key-chain` and `debug ip ospf neighbor`",
        "`show ip ospf neighbor` and `ping`",
        "`show run int f0/0` and `show ip interface brief`",
        "`show log | include f0/0` and `traceroute`",
      ],
      answer: 2,
      explanation: "`show run int f0/0` shows the exact configuration applied to the interface, while `show ip interface brief` quickly confirms its IP address and up/up status.",
    },
    {
      id: "q19",
      prompt: "Two EIGRP routers have identical `key no` and apparently identical `key-string` values in `show running-config`, yet authentication still fails. Why is `show key-chain` especially useful here?",
      options: [
        "`show key-chain` displays the `key-string` inside quotation marks, making accidental trailing spaces visible",
        "`show key-chain` automatically strips trailing spaces from the configuration",
        "`show running-config` hides the `key no` value for security reasons",
        "`show key-chain` resets the MD5 hash counter between neighbours",
      ],
      answer: 0,
      explanation: "A classic authentication trap is an accidental trailing space at the end of a `key-string`, which is invisible in `show running-config` but stands out inside quotation marks in `show key-chain`.",
    },
    {
      id: "q20",
      prompt: "During a `traceroute` to a remote server, hop 3 prints `* * *` (timeouts), yet hops 4 and 5 respond normally and the destination is reached. What is the most likely explanation?",
      options: [
        "The link between hop 2 and hop 3 is physically down",
        "There is a Layer 3 routing loop between hop 3 and hop 4",
        "The source host forgot to increment the TTL past 3",
        "Hop 3 forwards traffic normally but drops or rate-limits ICMP Time Exceeded replies",
      ],
      answer: 3,
      explanation: "Asterisks at a single intermediate hop do not mean the path is broken when later hops succeed; that router is simply forwarding packets while filtering or rate-limiting ICMP Time Exceeded responses.",
    },
    {
      id: "q21",
      prompt: "What security benefit does enabling MD5 or SHA keychain authentication on EIGRP actually provide?",
      options: [
        "It encrypts all user data traffic crossing the EIGRP interface",
        "It authenticates the neighbour and protects routing packets from tampering, without encrypting the routing payload",
        "It hides the router's IP address from `traceroute` probes",
        "It automatically blocks ARP spoofing on the connected subnet",
      ],
      answer: 1,
      explanation: "Keychain authentication hashes the packet with a shared secret to verify neighbour identity and packet integrity, preventing rogue routing updates, but it does not encrypt the routing payload itself.",
    },
  ],
},
{
  id: "fhrp",
  topicSlug: "network-security-and-fhrp",
  group: "FHRP",
  title: "FHRP Quiz",
  questions: [
    {
      id: "q1",
      prompt: "What is the primary purpose of First Hop Redundancy Protocols (FHRPs) in a network?",
      options: [
        "To encrypt traffic between Layer 2 switches and end hosts",
        "To provide gateway high availability and automatic failover using primary and secondary routers",
        "To dynamically assign IP addresses and DNS servers to client devices",
        "To prevent Layer 2 switching loops by blocking redundant switchports",
      ],
      answer: 1,
      explanation: "FHRPs provide redundancy and high availability for the default gateway so that if the primary gateway fails, a secondary gateway takes over seamlessly.",
    },
    {
      id: "q2",
      prompt: "Which of the three Cisco-supported FHRP protocols is an open standard?",
      options: [
        "HSRP (Hot Standby Router Protocol)",
        "GLBP (Gateway Load Balancing Protocol)",
        "VRRP (Virtual Router Redundancy Protocol)",
        "STP (Spanning Tree Protocol)",
      ],
      answer: 2,
      explanation: "VRRP is an open-standard FHRP, whereas both HSRP and GLBP are Cisco proprietary protocols.",
    },
    {
      id: "q3",
      prompt: "Why is GLBP (Gateway Load Balancing Protocol) mostly used in data centre environments?",
      options: [
        "It allows multiple active routers within a single group",
        "It is the only open-standard FHRP supported on Cisco switches",
        "It eliminates the need for a Virtual IP address on clients",
        "It replaces OSPF and EIGRP for Layer 3 routing",
      ],
      answer: 0,
      explanation: "GLBP is Cisco proprietary and supports multiple active routers in a single group, making it well suited for high-throughput data centre environments.",
    },
    {
      id: "q4",
      prompt: "What is the valid range for an HSRP group number, and how many groups do most Cisco routers support?",
      options: [
        "1-100, with up to 8 groups per router",
        "0-4095, with up to 32 groups per router",
        "1-254, with up to 64 groups per router",
        "0-255 (8-bit), with up to 16 groups per router",
      ],
      answer: 3,
      explanation: "An HSRP group is represented by an 8-bit number (`0-255`), and most Cisco routers support up to 16 groups (for 16 networks on a single router).",
    },
    {
      id: "q5",
      prompt: "What are the default HSRP Hello and Holddown timers?",
      options: [
        "Hello: 1 second, Holddown: 3 seconds",
        "Hello: 3 seconds, Holddown: 10 seconds",
        "Hello: 5 seconds, Holddown: 15 seconds",
        "Hello: 10 seconds, Holddown: 30 seconds",
      ],
      answer: 1,
      explanation: "By default, HSRP routers exchange Hello messages every 3 seconds and use a Holddown timer of 10 seconds before the Standby router takes over.",
    },
    {
      id: "q6",
      prompt: "Which transport protocol, port number, and multicast address does HSRP use to exchange messages?",
      options: [
        "TCP port 1985 and multicast `224.0.0.10`",
        "UDP port 1985 and multicast `224.0.0.2`",
        "UDP port 1985 and multicast `224.0.0.5`",
        "TCP port 179 and multicast `224.0.0.2`",
      ],
      answer: 1,
      explanation: "HSRP uses UDP port 1985 and sends its Hello messages to the all-routers multicast address `224.0.0.2`.",
    },
    {
      id: "q7",
      prompt: "If four routers participate in the same HSRP group, what role do the two routers that are neither Active nor Standby take?",
      options: [
        "Backup routers",
        "Passive routers",
        "Listening routers",
        "Forwarding routers",
      ],
      answer: 2,
      explanation: "Only one router can be Active and one Standby in an HSRP group; any additional routers in the group become Listening routers.",
    },
    {
      id: "q8",
      prompt: "What is the default HSRP priority value, and how is a tie broken if two routers have the exact same priority?",
      options: [
        "Default priority is `100`; the router with the highest IP address wins",
        "Default priority is `100`; the router with the lowest IP address wins",
        "Default priority is `110`; the router with the highest MAC address wins",
        "Default priority is `255`; the router with the lowest group number wins",
      ],
      answer: 0,
      explanation: "HSRP priority is an 8-bit value (`0-255`) with a default of `100`. Highest priority wins, and if priorities tie, the router with the highest IP address becomes Active.",
    },
    {
      id: "q9",
      prompt: "In an HSRP load-balancing design, R1 is Active for HSRP 10 (priority 110) and Standby for HSRP 20 (priority 100). How should R2 be configured?",
      options: [
        "Active for HSRP 10 (priority 110) and Active for HSRP 20 (priority 110)",
        "Standby for HSRP 10 (priority 100) and Standby for HSRP 20 (priority 100)",
        "Standby for HSRP 10 (priority 110) and Active for HSRP 20 (priority 100)",
        "Standby for HSRP 10 (priority 100) and Active for HSRP 20 (priority 110)",
      ],
      answer: 3,
      explanation: "To load balance across two HSRP groups, each router is configured with the higher priority (`110`) for one group and the lower priority (`100`) for the other, so R1 is Active for group 10 and R2 is Active for group 20.",
    },
    {
      id: "q10",
      prompt: "What is the correct progression of the seven HSRP interface states?",
      options: [
        "Disabled, Initial, Learned, Listen, Speak, Standby, Active",
        "Initial, Disabled, Listen, Learned, Speak, Standby, Active",
        "Disabled, Initial, Listen, Speak, Learned, Standby, Active",
        "Disabled, Learned, Initial, Speak, Listen, Standby, Active",
      ],
      answer: 0,
      explanation: "An HSRP interface progresses through Disabled, Initial, Learned, Listen, Speak, Standby, and finally Active.",
    },
    {
      id: "q11",
      prompt: "In which HSRP state does an interface actively participate in the Active/Standby election by sending Hellos every 3 seconds?",
      options: [
        "Initial",
        "Learned",
        "Speak",
        "Listen",
      ],
      answer: 2,
      explanation: "In the `Speak` state, the router actively participates in the HSRP election by sending periodic Hello messages every 3 seconds.",
    },
    {
      id: "q12",
      prompt: "What distinguishes the HSRP `Learned` state from the `Listen` state?",
      options: [
        "In `Learned`, the interface forwards client traffic; in `Listen`, it drops all traffic",
        "In `Learned`, the interface does not yet know the Virtual IP; in `Listen`, it knows the Virtual IP but was not elected Active or Standby",
        "In `Learned`, the interface is administratively down; in `Listen`, it is sending Hellos every 3 seconds",
        "In `Learned`, preemption is enabled; in `Listen`, preemption is disabled",
      ],
      answer: 1,
      explanation: "In `Learned`, the interface has not yet learned or been configured with the Virtual IP. In `Listen`, it knows the Virtual IP and listens for Hellos but is neither Active nor Standby.",
    },
    {
      id: "q13",
      prompt: "How does the HSRP `Active` router handle client traffic sent to the Virtual IP address?",
      options: [
        "It forwards the traffic to the Standby router for inspection",
        "It responds with its physical burned-in MAC address only",
        "It responds with the virtual MAC address and forwards the client traffic",
        "It redirects clients to use its physical interface IP as their new gateway",
      ],
      answer: 2,
      explanation: "As the live gateway, the Active router responds to ARP requests for the Virtual IP with the virtual MAC address and forwards client traffic.",
    },
    {
      id: "q14",
      prompt: "What does HSRP preemption (`preempt`) allow a router to do, and what is its default state?",
      options: [
        "It allows a higher-priority router to forcefully reclaim the Active role when it comes back online; disabled by default",
        "It allows the Standby router to load-balance traffic alongside the Active router; enabled by default",
        "It prevents a recovering router from taking back the Active role; disabled by default",
        "It reduces the HSRP Holddown timer to 3 seconds automatically; enabled by default",
      ],
      answer: 0,
      explanation: "HSRP preemption lets a router with a higher priority reclaim the Active role upon recovery. It is disabled by default in HSRP and must be manually configured with `standby <group> preempt`.",
    },
    {
      id: "q15",
      prompt: "Which set of interface commands correctly configures R1 for HSRP group 10 with Virtual IP `192.168.1.150`, priority `110`, and preemption enabled?",
      options: [
        "`hsrp 10 priority 110`, `hsrp 10 ip 192.168.1.150`, `hsrp 10 preempt`",
        "`standby 10 priority 110`, `standby 10 ip 192.168.1.150`, `standby 10 preempt`",
        "`vrrp 10 priority 110`, `vrrp 10 ip 192.168.1.150`, `vrrp 10 preempt`",
        "`standby group 10 110`, `standby vip 192.168.1.150`, `standby takeover`",
      ],
      answer: 1,
      explanation: "Cisco IOS uses the `standby <group>` interface syntax: `standby 10 priority 110`, `standby 10 ip 192.168.1.150`, and `standby 10 preempt`.",
    },
    {
      id: "q16",
      prompt: "Which interface command configures HSRP group 10 to use a Hello timer of 1 second and a Holddown timer of 3 seconds for faster failover?",
      options: [
        "`standby 10 hello 1 hold 3`",
        "`standby 10 timers 3 1`",
        "`standby 10 interval 1 3`",
        "`standby 10 timers 1 3`",
      ],
      answer: 3,
      explanation: "`standby <group> timers <hello> <holddown>` modifies the HSRP timers, so `standby 10 timers 1 3` sets a 1-second Hello and 3-second Holddown timer.",
    },
    {
      id: "q17",
      prompt: "Why would an administrator configure `standby 10 preempt delay minimum 300` on an HSRP interface?",
      options: [
        "To delay preemption by 5 minutes (300 seconds) and prevent role flapping",
        "To set the HSRP Holddown timer to 300 seconds",
        "To require a 300-character authentication password for group 10",
        "To force the router to stay in the `Listen` state permanently",
      ],
      answer: 0,
      explanation: "Configuring a preemption delay (`standby 10 preempt delay minimum 300`) waits 300 seconds before reclaiming the Active role, which prevents role flapping when a router or its upstream links are still stabilizing.",
    },
    {
      id: "q18",
      prompt: "Which command configures plain-text authentication with the password `CCNA123` for HSRP group 10 on interface `f0/0`?",
      options: [
        "`standby 10 key-string CCNA123`",
        "`ip hsrp authentication CCNA123`",
        "`standby 10 authentication CCNA123`",
        "`standby 10 password CCNA123`",
      ],
      answer: 2,
      explanation: "Under the interface, `standby <group> authentication <password>` configures HSRP authentication for that group.",
    },
    {
      id: "q19",
      prompt: "Which command gives a concise, single-line-per-group summary of HSRP group numbers, priorities, states, Active/Standby routers, and Virtual IPs?",
      options: [
        "`show ip interface brief`",
        "`show standby brief`",
        "`debug ip hsrp protocols`",
        "`show log | include hsrp`",
      ],
      answer: 1,
      explanation: "`show standby brief` displays a compact summary table of all HSRP groups on the router, including priority, preemption flag, state, Active/Standby peers, and Virtual IP.",
    },
    {
      id: "q20",
      prompt: "R1 (priority 100) is currently Active and R2 (priority 100) is Standby in HSRP group 10, with default preemption settings. An engineer changes R2's priority to `150`. What happens immediately?",
      options: [
        "R2 immediately takes over as Active because its priority is now higher",
        "Both routers enter the `Speak` state and hold a new election",
        "R1 remains Active until it fails or preemption is enabled on R2",
        "R2 drops to the `Disabled` state due to a priority mismatch",
      ],
      answer: 2,
      explanation: "Because HSRP preemption is disabled by default, raising the Standby router's priority does not force a failover; R1 remains Active until it goes down or `standby 10 preempt` is configured on R2.",
    },
    {
      id: "q21",
      prompt: "While troubleshooting HSRP group 10, you run `show standby` on both R1 and R2 and see that both routers report `State is Active` and `Standby router is unknown`. What is the most likely cause?",
      options: [
        "Both routers have `standby 10 preempt` enabled",
        "The routers cannot see each other's HSRP Hello packets due to an L2/VLAN issue or ACL blocking UDP 1985 / `224.0.0.2`",
        "R1 and R2 have different physical IP addresses on the same subnet",
        "The HSRP Holddown timer is set to 10 seconds instead of 3 seconds",
      ],
      answer: 1,
      explanation: "When both routers claim to be Active with `Standby router is unknown`, they are not receiving each other's HSRP Hellos—typically due to a Layer 2/VLAN connectivity break or an ACL blocking multicast `224.0.0.2` / UDP port 1985.",
    },
    {
      id: "q22",
      prompt: "In HSRPv1, what is the well-known virtual MAC address generated for HSRP group `10`?",
      options: [
        "`0000.0c07.ac0a`",
        "`0000.0c07.ac10`",
        "`0000.5e00.010a`",
        "`0007.b400.0a01`",
      ],
      answer: 0,
      explanation: "HSRPv1 uses the format `0000.0c07.acXX`, where `XX` is the group number in hexadecimal. Decimal `10` is `0a` in hex, producing `0000.0c07.ac0a`.",
    },
  ],
},
]


export function quizById(id: string): Quiz | undefined {
  return quizzes.find((q) => q.id === id)
}
export function quizFor(
  topicSlug: string,
  group?: string | null,
): Quiz | undefined {
  return quizzes.find(
    (q) => q.topicSlug === topicSlug && (q.group ?? null) === (group ?? null),
  );
}
