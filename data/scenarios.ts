
import { GameScenario } from "../types";

export const DEFENSE_SCENARIOS: GameScenario[] = [
  {
    id: "bank-defense",
    title: "Operation: Iron Vault",
    description: "Protect NeoBank's database from a coordinated DDoS and SQL Injection attack.",
    skills: ["DDoS Mitigation", "SQL Injection", "Incident Response", "WAF Configuration"],
    questions: [
      {
        id: 1,
        type: "MCQ",
        text: "Alert! Traffic spike detected on the login portal. 10,000 requests per second from random IPs. Users are reporting timeouts.",
        options: [
          "Shut down the login server immediately.",
          "Implement rate limiting and configure WAF to challenge suspicious IPs.",
          "Increase server capacity to handle the load.",
          "Change the DNS records to hide the site."
        ]
      },
      {
        id: 2,
        type: "TEXT",
        text: "The DDoS was a distraction. Logs show a SQL Injection attempt succeeded on the legacy support page. The attacker is trying to dump the 'users' table. What is the specific SQL command you run to terminate their active session ID (assume session ID is 552) or how do you patch the vulnerability in code?"
      },
      {
        id: 3,
        type: "ORDER",
        text: "You need to secure the breach. Prioritize your Incident Response steps:",
        options: [
          "Notify Legal/Compliance",
          "Containment (Isolate affected systems)",
          "Identification (Verify scope of breach)",
          "Eradication (Remove the vulnerability)"
        ]
      },
      {
        id: 4,
        type: "MCQ",
        text: "Post-incident analysis reveals the attacker initially gained access via a spear-phishing email containing 'invoice.pdf.exe'. What control would have best prevented this execution?",
        options: [
          "Stronger Password Policy",
          "Application Whitelisting / Endpoint Detection & Response (EDR)",
          "SSL Inspection",
          "Firewall Port Blocking"
        ]
      }
    ]
  },
  {
    id: "shop-defense",
    title: "Operation: Retail Fortress",
    description: "Secure 'ShopSafe', a major e-commerce platform, during the holiday rush.",
    skills: ["XSS Prevention", "SSL/TLS", "Key Management", "Server Hardening"],
    questions: [
      {
        id: 1,
        type: "MCQ",
        text: "A user reports that reviewing a product with the comment '<script>alert(1)</script>' causes a popup for everyone viewing the product. What vulnerability is this?",
        options: [
          "SQL Injection",
          "Stored Cross-Site Scripting (XSS)",
          "Cross-Site Request Forgery (CSRF)",
          "Insecure Direct Object Reference"
        ]
      },
      {
        id: 2,
        type: "TEXT",
        text: "You identify that the checkout page is serving payment forms over HTTP instead of HTTPS. Why is this critical and what specific protocol must be enforced on the web server?"
      },
      {
        id: 3,
        type: "MCQ",
        text: "An internal developer pushed AWS keys to a public GitHub repository. What is your immediate first step?",
        options: [
          "Delete the GitHub repository.",
          "Revoke the compromised keys in AWS IAM.",
          "Email the developer to remove the keys.",
          "Monitor the keys for usage."
        ]
      },
      {
        id: 4,
        type: "MULTI",
        text: "You are hardening the production servers. Select all effective measures to reduce the attack surface:",
        options: [
          "Disable unused services/ports",
          "Set permission 777 on web directories",
          "Implement Principle of Least Privilege (PoLP)",
          "Install a GUI on the server for easier management"
        ]
      }
    ]
  }
];

export const ATTACK_SCENARIOS: GameScenario[] = [
  {
    id: "corp-audit",
    title: "Operation: Ghost Protocol",
    description: "Infiltrate MegaCorp's internal network to demonstrate lateral movement risks.",
    skills: ["Reconnaissance", "XSS Exploitation", "Privilege Escalation", "Password Cracking"],
    questions: [
      {
        id: 1,
        type: "MULTI",
        text: "Reconnaissance Phase: Which of the following tools are passive recon methods (Low detection risk)? Select all that apply.",
        options: [
          "Nmap -A (Aggressive Scan)",
          "Whois Lookup",
          "Shodan Search",
          "Metasploit exploit launch"
        ]
      },
      {
        id: 2,
        type: "TEXT",
        text: "You found an exposed employee portal. You want to test for XSS (Cross-Site Scripting). Write a simple payload string you would input into the search bar to pop up an alert box with the document cookie."
      },
      {
        id: 3,
        type: "MCQ",
        text: "You're in. You have a low-privilege shell. You see a cron job running as root that executes a writable script `/tmp/cleanup.sh`. What do you do?",
        options: [
          "Delete the script to stop the job.",
          "Modify the script to add your user to sudoers.",
          "Email the admin about the flaw.",
          "Run a loud brute force attack."
        ]
      },
      {
        id: 4,
        type: "ORDER",
        text: "You successfully dumped the hash database. Order the offline password cracking workflow:",
        options: [
          "Identify the hash type (e.g., MD5, SHA-256)",
          "Prepare a wordlist (e.g., rockyou.txt)",
          "Run Hashcat/John the Ripper",
          "Analyze the cracked plaintext results"
        ]
      }
    ]
  },
  {
    id: "api-shadow",
    title: "Operation: Shadow API",
    description: "Audit a fintech startup's mobile API for broken access controls.",
    skills: ["IDOR / BOLA", "API Security", "JWT Manipulation", "Credential Stuffing"],
    questions: [
      {
        id: 1,
        type: "MCQ",
        text: "Intercepting traffic shows a request to `/api/v1/users/1001/balance`. You change `1001` to `1002` and see another user's balance. What is this vulnerability?",
        options: [
          "Broken Object Level Authorization (BOLA/IDOR)",
          "Mass Assignment",
          "Security Misconfiguration",
          "Injection"
        ]
      },
      {
        id: 2,
        type: "TEXT",
        text: "The API documentation is publicly available at `/api/docs`. You find an endpoint `/api/admin/reset_db` that requires no authentication. What is the curl command to trigger this?"
      },
      {
        id: 3,
        type: "MCQ",
        text: "You capture a JWT (JSON Web Token) used for authentication. The header says `\"alg\": \"HS256\"`. You modify the token to set `\"alg\": \"None\"` and remove the signature. The server accepts it. What is this attack called?",
        options: [
          "JWT Null Signature Attack / 'None' Algorithm Attack",
          "Token Replay Attack",
          "Brute Force Attack",
          "Session Fixation"
        ]
      },
      {
        id: 4,
        type: "MCQ",
        text: "The login endpoint allows unlimited attempts. You want to test a list of 500 common passwords against the 'admin' account. What type of attack is this?",
        options: [
          "Credential Stuffing / Brute Force",
          "Phishing",
          "Man-in-the-Middle",
          "Parameter Tampering"
        ]
      }
    ]
  },
  {
    id: "wifi-phantom",
    title: "Operation: Wireless Phantom",
    description: "Test the physical security of a branch office by auditing their WiFi.",
    skills: ["WiFi Security", "Man-in-the-Middle", "Evil Twin", "Traffic Analysis"],
    questions: [
      {
        id: 1,
        type: "ORDER",
        text: "Order the steps to crack a WPA2 Handshake:",
        options: [
          "Put interface in Monitor Mode",
          "Capture the 4-way handshake (Deauth attack)",
          "Run a dictionary attack (e.g., aircrack-ng)",
          "Connect to the network"
        ]
      },
      {
        id: 2,
        type: "MCQ",
        text: "You are connected to the open Guest WiFi. You want to intercept unencrypted traffic from other users. What technique do you use?",
        options: [
          "ARP Spoofing / Poisoning",
          "DNS Amplification",
          "Ping Flood",
          "SQL Injection"
        ]
      },
      {
        id: 3,
        type: "MCQ",
        text: "You want to trick employees into connecting to your device instead of the corporate WiFi. You broadcast a signal with the same SSID ('Corp_WiFi') but a stronger signal. What is this?",
        options: [
          "Evil Twin Attack",
          "WPS Pin Attack",
          "Bluejacking",
          "Packet Sniffing"
        ]
      },
      {
        id: 4,
        type: "TEXT",
        text: "You've successfully performed a Man-in-the-Middle attack. You see traffic going to 'http://internal-portal.local'. What tool (e.g., Wireshark, Burp Suite) would you use to analyze the packet contents and look for plain-text credentials?"
      }
    ]
  }
];
