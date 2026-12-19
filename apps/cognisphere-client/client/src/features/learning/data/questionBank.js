export const questionBank = {
  dbms: [
    {
      id: "dbms-nf-1",
      type: "MCQ",
      difficulty: "basic",
      subtopic: "Normalization",
      question: "What is the main goal of database normalization?",
      options: ["Reduce data redundancy", "Increase duplicate rows", "Remove all primary keys", "Store only images"],
      answer: 0,
      explanation: "Normalization organizes tables to reduce redundancy and improve consistency."
    },
    {
      id: "dbms-nf-2",
      type: "Scenario",
      difficulty: "medium",
      subtopic: "Normalization",
      question: "A student table stores CourseName repeatedly for every enrolled student. Which design issue is most likely present?",
      options: ["Redundancy", "Index corruption", "Deadlock", "Packet loss"],
      answer: 0,
      explanation: "Repeating course details across many rows suggests redundancy and possible update anomalies."
    },
    {
      id: "dbms-nf-3",
      type: "True/False",
      difficulty: "advanced",
      subtopic: "Normalization",
      question: "True or False: 3NF helps remove transitive dependencies from a relation.",
      options: ["True", "False"],
      answer: 0,
      explanation: "3NF reduces transitive dependencies so non-key attributes depend on keys."
    },
    {
      id: "dbms-tx-1",
      type: "Conceptual",
      difficulty: "medium",
      subtopic: "Transactions",
      question: "Which ACID property ensures a transaction is completed fully or not at all?",
      options: ["Atomicity", "Isolation", "Durability", "Consistency"],
      answer: 0,
      explanation: "Atomicity treats the transaction as one indivisible unit."
    },
    {
      id: "dbms-sql-1",
      type: "MCQ",
      difficulty: "basic",
      subtopic: "SQL",
      question: "Which SQL clause is used to filter rows before grouping?",
      options: ["WHERE", "HAVING", "ORDER BY", "JOIN"],
      answer: 0,
      explanation: "WHERE filters rows before aggregation; HAVING filters groups after aggregation."
    },
    {
      id: "dbms-design-interview-1",
      type: "Interview",
      difficulty: "advanced",
      subtopic: "Database Design",
      question: "Design a database schema for an e-commerce platform. Consider users, products, orders, and inventory. Explain how you would normalize the schema to avoid redundancy and ensure data integrity.",
      codeTemplate: "-- Schema Design Exercise\n-- Table: users\nCREATE TABLE users (\n  user_id INT PRIMARY KEY,\n  name VARCHAR(255),\n  email VARCHAR(255),\n  created_at TIMESTAMP\n);\n\n-- Complete the schema for products, orders, and inventory tables",
      referenceAnswer: "The schema should include separate tables for users, products, orders, and order_items. Products reference categories. Orders reference users. Order_items link orders to products with quantity. Inventory tracks stock per product. All foreign keys should be indexed.",
      expectedKeywords: ["normalization", "foreign key", "primary key", "relationships", "indexes", "ACID", "referential integrity"],
      evaluationMetric: "semantic_similarity"
    },
    {
      id: "dbms-tx-interview-1",
      type: "Interview",
      difficulty: "medium",
      subtopic: "Transactions",
      question: "Explain how you would implement a transaction-safe bank transfer between two accounts. What potential issues could occur without proper transaction handling?",
      codeTemplate: "-- Bank Transfer Transaction\n-- Transfer amount from account1 to account2\n-- Ensure atomicity and consistency\n\nBEGIN TRANSACTION;\n  UPDATE accounts SET balance = balance - amount WHERE account_id = ?;\n  UPDATE accounts SET balance = balance + amount WHERE account_id = ?;\nCOMMIT;",
      referenceAnswer: "A transaction-safe transfer uses BEGIN/COMMIT to ensure atomicity. Both operations (debit and credit) must complete or both rollback. Without transactions, money could be lost if failure occurs between operations. Use isolation levels to prevent dirty reads.",
      expectedKeywords: ["BEGIN", "COMMIT", "ROLLBACK", "atomicity", "isolation", "consistency", "deadlock", "locking"],
      evaluationMetric: "hybrid"
    }
  ],
  os: [
    {
      id: "os-proc-1",
      type: "MCQ",
      difficulty: "basic",
      subtopic: "Process Scheduling",
      question: "What does a CPU scheduler decide?",
      options: ["Which process runs next", "Which file is largest", "Which monitor is active", "Which SQL query executes"],
      answer: 0,
      explanation: "The scheduler selects the next process to receive CPU time."
    },
    {
      id: "os-dead-1",
      type: "Scenario",
      difficulty: "medium",
      subtopic: "Deadlock",
      question: "Two processes wait forever for resources held by each other. What is this condition called?",
      options: ["Deadlock", "Paging", "Thrashing", "Spooling"],
      answer: 0,
      explanation: "Deadlock occurs when processes wait cyclically for resources."
    },
    {
      id: "os-mem-1",
      type: "True/False",
      difficulty: "advanced",
      subtopic: "Memory Management",
      question: "True or False: Paging can reduce external fragmentation.",
      options: ["True", "False"],
      answer: 0,
      explanation: "Paging uses fixed-size frames and pages, reducing external fragmentation."
    },
    {
      id: "os-sync-1",
      type: "Conceptual",
      difficulty: "medium",
      subtopic: "Synchronization",
      question: "A semaphore is mainly used to manage what?",
      options: ["Concurrent access to shared resources", "Database joins", "Network routing", "Image rendering"],
      answer: 0,
      explanation: "Semaphores coordinate concurrent processes or threads."
    },
    {
      id: "os-schedule-interview-1",
      type: "Interview",
      difficulty: "advanced",
      subtopic: "Process Scheduling",
      question: "Design a CPU scheduling algorithm that minimizes average waiting time while preventing starvation. How would you balance responsiveness with throughput?",
      codeTemplate: "// Process Scheduling Algorithm\nclass Process {\n  constructor(id, arrivalTime, burstTime, priority = 0) {\n    this.id = id;\n    this.arrivalTime = arrivalTime;\n    this.burstTime = burstTime;\n    this.priority = priority;\n  }\n}\n\n// Implement a scheduling algorithm (Round Robin, Priority, or Multilevel Feedback)\nfunction schedule(processes) {\n  // Your implementation here\n}",
      referenceAnswer: "A good scheduler uses multilevel feedback queues or a hybrid approach. High-priority processes get quick response; lower-priority get longer timeslices. Round-robin within each queue prevents starvation. Aging mechanisms boost priority of waiting processes.",
      expectedKeywords: ["Round Robin", "Priority Queue", "context switching", "starvation", "aging", "multilevel feedback", "average waiting time"],
      evaluationMetric: "hybrid"
    },
    {
      id: "os-deadlock-interview-1",
      type: "Interview",
      difficulty: "advanced",
      subtopic: "Deadlock",
      question: "Explain the four necessary conditions for deadlock and propose strategies to prevent or recover from each condition.",
      codeTemplate: "// Deadlock Prevention Strategy\n// Identify which of the four conditions you will break:\n// 1. Mutual Exclusion\n// 2. Hold and Wait\n// 3. No Preemption\n// 4. Circular Wait\n\n// Example: Prevent Circular Wait by ordering resources\nconst resources = [R1, R2, R3, R4];\n// Assign order: R1 < R2 < R3 < R4\n// Request in increasing order of resource index",
      referenceAnswer: "The four conditions are mutual exclusion, hold-and-wait, no preemption, and circular wait. Break circular wait by ordering resources. Break hold-and-wait by requesting all resources upfront. Prevent mutual exclusion with spooling. Allow preemption for some resources.",
      expectedKeywords: ["mutual exclusion", "hold-and-wait", "preemption", "circular wait", "banker's algorithm", "resource allocation", "prevention", "recovery"],
      evaluationMetric: "semantic_similarity"
    }
  ],
  ds: [
    {
      id: "ds-arr-1",
      type: "MCQ",
      difficulty: "basic",
      subtopic: "Arrays",
      question: "Why is array indexing usually O(1)?",
      options: ["Address calculation is direct", "The array is sorted", "Each item is hashed", "All elements are strings"],
      answer: 0,
      explanation: "The element address can be computed directly from base address and index."
    },
    {
      id: "ds-stack-1",
      type: "Scenario",
      difficulty: "medium",
      subtopic: "Stacks",
      question: "Which data structure best models browser back navigation?",
      options: ["Stack", "Queue", "Graph", "Heap"],
      answer: 0,
      explanation: "Back navigation follows last-in, first-out behavior."
    },
    {
      id: "ds-tree-1",
      type: "Conceptual",
      difficulty: "advanced",
      subtopic: "Trees",
      question: "In a balanced binary search tree, average search time is closest to:",
      options: ["O(log n)", "O(n^2)", "O(1) always", "O(n!)"],
      answer: 0,
      explanation: "Balanced trees keep height near log n."
    },
    {
      id: "ds-graph-1",
      type: "True/False",
      difficulty: "medium",
      subtopic: "Graphs",
      question: "True or False: BFS is commonly used to find shortest paths in an unweighted graph.",
      options: ["True", "False"],
      answer: 0,
      explanation: "BFS explores level by level, giving shortest edge count in unweighted graphs."
    },
    {
      id: "ds-interview-1",
      type: "Interview",
      difficulty: "advanced",
      subtopic: "Data Structures",
      question: "Implement a least recently used (LRU) cache with O(1) get and put operations. How would you combine data structures to achieve this?",
      codeTemplate: "// LRU Cache Implementation\n// Constraints: O(1) get and put operations\n// Implement with HashMap and Doubly Linked List\n\nclass LRUCache {\n  constructor(capacity) {\n    this.capacity = capacity;\n    // Use HashMap for O(1) access\n    // Use Doubly Linked List for O(1) reordering\n  }\n\n  get(key) {\n    // Return value and mark as recently used\n  }\n\n  put(key, value) {\n    // Add or update, evict least recently used if needed\n  }\n}",
      referenceAnswer: "Combine a HashMap with a Doubly Linked List. HashMap maps key to node for O(1) lookup. Doubly linked list maintains order (most recent at head). On get/put, move node to head. When capacity exceeded, remove tail.",
      expectedKeywords: ["HashMap", "Doubly Linked List", "O(1) operation", "eviction", "LRU policy", "cache", "least recently used"],
      evaluationMetric: "semantic_similarity"
    }
  ],
  cn: [
    {
      id: "cn-osi-1",
      type: "MCQ",
      difficulty: "basic",
      subtopic: "OSI Model",
      question: "Which OSI layer is responsible for routing packets?",
      options: ["Network layer", "Application layer", "Physical layer", "Session layer"],
      answer: 0,
      explanation: "The network layer handles logical addressing and routing."
    },
    {
      id: "cn-tcp-1",
      type: "True/False",
      difficulty: "medium",
      subtopic: "TCP/IP",
      question: "True or False: TCP provides reliable, ordered delivery.",
      options: ["True", "False"],
      answer: 0,
      explanation: "TCP uses acknowledgements and sequencing for reliability."
    },
    {
      id: "cn-dns-1",
      type: "Scenario",
      difficulty: "medium",
      subtopic: "DNS",
      question: "A browser converts example.com into an IP address. Which system performs this lookup?",
      options: ["DNS", "SMTP", "ARP only", "FTP"],
      answer: 0,
      explanation: "DNS maps domain names to IP addresses."
    },
    {
      id: "cn-interview-1",
      type: "Interview",
      difficulty: "advanced",
      subtopic: "Network Design",
      question: "Design a robust CDN (Content Delivery Network) architecture that minimizes latency for global users. Discuss caching strategies, edge servers, and failover mechanisms.",
      codeTemplate: "// CDN Architecture Design\n// Consider:\n// 1. Geographic distribution of edge servers\n// 2. Cache invalidation strategy\n// 3. Load balancing across servers\n// 4. Failover and redundancy\n\nclass CDNNode {\n  constructor(location, capacity) {\n    this.location = location;\n    this.capacity = capacity;\n    this.cache = new Map();\n  }\n\n  // Design caching and failover logic\n}",
      referenceAnswer: "A CDN uses geographically distributed edge servers close to users. Each server caches popular content with TTL-based invalidation. Use consistent hashing for load balancing. Implement health checks and automatic failover to backup nodes. Origin servers push updates.",
      expectedKeywords: ["edge server", "cache", "TTL", "latency", "geographic distribution", "load balancing", "failover", "consistent hashing", "content delivery"],
      evaluationMetric: "hybrid"
    }
  ],
  aiml: [
    {
      id: "ml-basic-1",
      type: "MCQ",
      difficulty: "basic",
      subtopic: "Supervised Learning",
      question: "Supervised learning requires which kind of training data?",
      options: ["Labeled examples", "Only encrypted files", "No examples", "Only random noise"],
      answer: 0,
      explanation: "Supervised learning uses input-output pairs."
    },
    {
      id: "ml-fit-1",
      type: "Conceptual",
      difficulty: "medium",
      subtopic: "Overfitting",
      question: "A model performs very well on training data but poorly on new data. What is likely happening?",
      options: ["Overfitting", "Normalization", "Compilation", "Indexing"],
      answer: 0,
      explanation: "Overfitting means the model memorizes training patterns instead of generalizing."
    },
    {
      id: "ml-metric-1",
      type: "Scenario",
      difficulty: "advanced",
      subtopic: "Evaluation",
      question: "For an imbalanced fraud dataset, which metric is often more informative than accuracy alone?",
      options: ["Precision and recall", "Screen size", "File name length", "CPU temperature"],
      answer: 0,
      explanation: "Precision and recall reveal minority-class performance better than accuracy alone."
    },
    {
      id: "ml-interview-1",
      type: "Interview",
      difficulty: "advanced",
      subtopic: "Model Design",
      question: "You need to build a real-time recommendation system for an e-commerce platform. Discuss the trade-offs between collaborative filtering, content-based, and hybrid approaches. How would you handle cold-start problems?",
      codeTemplate: "// Recommendation System Design\n// Compare approaches:\n// 1. Collaborative Filtering (CF)\n// 2. Content-Based Filtering (CB)\n// 3. Hybrid Approach\n\nclass RecommendationEngine {\n  constructor(userItemMatrix, itemFeatures) {\n    this.userItemMatrix = userItemMatrix;\n    this.itemFeatures = itemFeatures;\n  }\n\n  // Implement hybrid recommendation logic\n  recommend(userId, numItems = 10) {\n    // Return top-N recommendations\n  }\n}",
      referenceAnswer: "Collaborative filtering uses user-item interactions (scalable, serendipitous) but suffers cold-start. Content-based uses item features (good for new items) but limited serendipity. Hybrid combines both: use content-based for new items/users, then switch to CF. For cold-start, use implicit feedback and item similarity.",
      expectedKeywords: ["collaborative filtering", "content-based", "hybrid", "cold-start", "matrix factorization", "user-item matrix", "implicit feedback", "serendipity"],
      evaluationMetric: "semantic_similarity"
    }
  ],
  general: [
    {
      id: "gen-cog-1",
      type: "Conceptual",
      difficulty: "basic",
      subtopic: "Learning Behavior",
      question: "What can repeated long pauses during explanation suggest?",
      options: ["Hesitation or retrieval difficulty", "Perfect mastery", "Network routing", "SQL injection"],
      answer: 0,
      explanation: "Long pauses can indicate uncertainty, recall difficulty, or cognitive load."
    }
  ]
};
