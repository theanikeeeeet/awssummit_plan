export interface Session {
  id: string;
  title: string;
  start: string; // YYYYMMDDTHHMMSS
  end: string;   // YYYYMMDDTHHMMSS
  time: string;  // human readable
  location: string;
  tag: 'AI' | 'Cloud' | 'Startups' | 'Dev';
  popularity: 'high' | 'medium';
  description?: string;
  roomCapacity: number;
  expectedDemand: number;
}

export const SESSIONS: Session[] = [
  // AI Sessions
  {
    id: 'ai-1',
    title: 'Keynote: The Future of Generative AI on AWS',
    start: '20260421T090000',
    end: '20260421T103000',
    time: '09:00 AM - 10:30 AM',
    location: 'Grand Ballroom',
    tag: 'AI',
    popularity: 'high',
    description: 'Join AWS leadership as we unveil the latest breakthroughs in generative AI, from infrastructure to specialized building blocks for enterprises.',
    roomCapacity: 2000,
    expectedDemand: 2500
  },
  {
    id: 'ai-2',
    title: 'Building Agentic Workflows with Amazon Bedrock',
    start: '20260421T110000',
    end: '20260421T120000',
    time: '11:00 AM - 12:00 PM',
    location: 'Hall A',
    tag: 'AI',
    popularity: 'high',
    description: 'Learn how to orchestrate multi-step tasks using AI agents. We will explore Bedrock Agents and how to integrate them with your existing APIs.',
    roomCapacity: 800,
    expectedDemand: 1200
  },
  {
    id: 'ai-3',
    title: 'Fine-tuning LLMs for Industry Specific Use Cases',
    start: '20260421T140000',
    end: '20260421T150000',
    time: '02:00 PM - 03:00 PM',
    location: 'Room 204',
    tag: 'AI',
    popularity: 'medium',
    description: 'A technical deep-dive into fine-tuning strategies for specialized domains like healthcare, finance, and legal using SageMaker and Bedrock.',
    roomCapacity: 150,
    expectedDemand: 160
  },
  {
    id: 'ai-4',
    title: 'Responsible AI: Security and Governance in the Age of LLMs',
    start: '20260421T153000',
    end: '20260421T163000',
    time: '03:30 PM - 04:30 PM',
    location: 'Hall B',
    tag: 'AI',
    popularity: 'medium',
    description: 'Ensuring your AI models are safe, fair, and secure. We discuss guardrails, bias detection, and data privacy for model training and inference.',
    roomCapacity: 400,
    expectedDemand: 200
  },

  // Cloud Sessions
  {
    id: 'cloud-1',
    title: 'Architecting for Resilience in Multi-Region Environments',
    start: '20260421T110000',
    end: '20260421T120000',
    time: '11:00 AM - 12:00 PM',
    location: 'Hall C',
    tag: 'Cloud',
    popularity: 'high',
    description: 'Discover advanced architectural patterns for building high-availability systems that can survive region-level disruptions with minimal downtime.',
    roomCapacity: 500,
    expectedDemand: 480
  },
  {
    id: 'cloud-2',
    title: 'Cost Optimization: FinOps Best Practices for 2026',
    start: '20260421T130000',
    end: '20260421T140000',
    time: '01:00 PM - 02:00 PM',
    location: 'Room 101',
    tag: 'Cloud',
    popularity: 'medium',
    description: 'Master the art of cloud financial management. Learn how to use AWS Cost Explorer, Compute Optimizer, and Savings Plans to slash your cloud bill.',
    roomCapacity: 200,
    expectedDemand: 250
  },
  {
    id: 'cloud-3',
    title: 'Serverless Patterns for High-Scale Applications',
    start: '20260421T143000',
    end: '20260421T153000',
    time: '02:30 PM - 03:30 PM',
    location: 'Hall A',
    tag: 'Cloud',
    popularity: 'high',
    description: 'Beyond basic Lambda functions. We explore event-driven architectures using EventBridge, Step Functions, and SQS for massive scalability.',
    roomCapacity: 800,
    expectedDemand: 750
  },

  // Startups Sessions
  {
    id: 'start-1',
    title: 'Scaling from Zero to Millions: Startup Success Stories',
    start: '20260421T110000',
    end: '20260421T120000',
    time: '11:00 AM - 12:00 PM',
    location: 'Startup Loft',
    tag: 'Startups',
    popularity: 'high',
    description: 'Founders from YC-backed startups share their journey of scaling on AWS, from the first MVP to handling millions of concurrent users.',
    roomCapacity: 300,
    expectedDemand: 450
  },
  {
    id: 'start-2',
    title: 'Fundraising in the AI Era: Tips from AWS VC Team',
    start: '20260421T130000',
    end: '20260421T140000',
    time: '01:00 PM - 02:00 PM',
    location: 'Startup Loft',
    tag: 'Startups',
    popularity: 'medium',
    description: 'What are VCs looking for in 2026? A panel discussion and Q&A session with the AWS Startup team and guest investors.',
    roomCapacity: 300,
    expectedDemand: 100
  },
  {
    id: 'start-3',
    title: 'Product-Led Growth on AWS: Architecture and Strategy',
    start: '20260421T150000',
    end: '20260421T160000',
    time: '03:00 PM - 04:00 PM',
    location: 'Startup Loft',
    tag: 'Startups',
    popularity: 'medium',
    description: 'How to build products that sell themselves. We examine the tech stack and telemetry needed to drive PLG loops on AWS.',
    roomCapacity: 300,
    expectedDemand: 150
  },

  // Dev Sessions
  {
    id: 'dev-1',
    title: 'Mastering AWS CDK for Infrastructure as Code',
    start: '20260421T110000',
    end: '20260421T120000',
    time: '11:00 AM - 12:00 PM',
    location: 'Dev Lounge',
    tag: 'Dev',
    popularity: 'high',
    description: 'Ditch the YAML. Learn how to define your infrastructure using TypeScript, Python, or Go with the AWS Cloud Development Kit.',
    roomCapacity: 350,
    expectedDemand: 500
  },
  {
    id: 'dev-2',
    title: 'Advanced GitOps Workflows with Amazon EKS',
    start: '20260421T133000',
    end: '20260421T143000',
    time: '01:30 PM - 02:30 PM',
    location: 'Hall B',
    tag: 'Dev',
    popularity: 'medium',
    description: 'Synchronize your Kubernetes clusters with your Git repositories using Flux or ArgoCD on Amazon EKS. Best practices for CI/CD.',
    roomCapacity: 400,
    expectedDemand: 350
  },
  {
    id: 'dev-3',
    title: 'Modernizing Java Applications: Top Tips for Developers',
    start: '20260421T150000',
    end: '20260421T160000',
    time: '03:00 PM - 04:00 PM',
    location: 'Dev Lounge',
    tag: 'Dev',
    popularity: 'medium',
    description: 'Optimize your Java workloads for the cloud. We cover GraalVM, Spring Boot optimizations, and cost-effective containerization.',
    roomCapacity: 350,
    expectedDemand: 100
  },
  
  // Adding some sessions for Day 2 as well
  {
    id: 'ai-day2-1',
    title: 'Deep Dive: Amazon Bedrock Guardrails',
    start: '20260422T093000',
    end: '20260422T103000',
    time: '09:30 AM - 10:30 AM',
    location: 'Hall A',
    tag: 'AI',
    popularity: 'high',
    description: 'Advance your AI safety. Learn how to configure Bedrock Guardrails to prevent leakage of PII and block undesirable content.',
    roomCapacity: 800,
    expectedDemand: 900
  },
  {
    id: 'cloud-day2-1',
    title: 'Networking Deep Dive: VPC Lattice and Beyond',
    start: '20260422T110000',
    end: '20260422T120000',
    time: '11:00 AM - 12:00 PM',
    location: 'Room 201',
    tag: 'Cloud',
    popularity: 'medium',
    description: 'Simplify service-to-service connectivity and security with Amazon VPC Lattice. A technical session for networking enthusiasts.',
    roomCapacity: 150,
    expectedDemand: 140
  }
];

// Logistics Engine Data: Walking times between locations in minutes
// This maps location pairs to estimated minutes to travel
export const TRAVEL_TIMES: Record<string, Record<string, number>> = {
  'Grand Ballroom': {
    'Hall A': 5,
    'Hall B': 8,
    'Hall C': 10,
    'Room 204': 12,
    'Room 101': 15,
    'Startup Loft': 10,
    'Dev Lounge': 12,
    'Room 201': 14
  },
  'Hall A': {
    'Hall B': 3,
    'Hall C': 5,
    'Room 204': 7,
    'Room 101': 10,
    'Startup Loft': 5,
    'Dev Lounge': 7,
    'Grand Ballroom': 5
  },
  'Hall B': {
    'Hall A': 3,
    'Hall C': 4,
    'Room 204': 5,
    'Room 101': 8,
    'Startup Loft': 6,
    'Dev Lounge': 4
  },
  'Hall C': {
    'Hall A': 5,
    'Hall B': 4,
    'Room 204': 8,
    'Room 101': 3,
    'Startup Loft': 12,
    'Dev Lounge': 10
  },
  'Room 204': {
    'Hall A': 7,
    'Hall B': 5,
    'Hall C': 8,
    'Room 101': 12,
    'Startup Loft': 15,
    'Dev Lounge': 14
  },
  'Room 101': {
    'Hall C': 3,
    'Hall A': 10,
    'Hall B': 8,
    'Grand Ballroom': 15
  },
  'Startup Loft': {
    'Hall A': 5,
    'Dev Lounge': 3,
    'Grand Ballroom': 10
  },
  'Dev Lounge': {
    'Startup Loft': 3,
    'Hall B': 4,
    'Grand Ballroom': 12
  }
};

export function getWalkingTime(from: string, to: string): number {
  if (from === to) return 2; // Extra buffer for finding seats
  const direct = TRAVEL_TIMES[from]?.[to];
  const reverse = TRAVEL_TIMES[to]?.[from];
  return direct || reverse || 10; // Default to 10 mins if unknown
}
