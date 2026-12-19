import { InterviewQuestion } from '../types/session';

export const MOCK_QUESTIONS: InterviewQuestion[] = [
  {
    id: 'q-lru-cache',
    title: 'Design and Implement an LRU Cache',
    type: 'coding',
    difficulty: 'Medium',
    category: 'Data Structures & Algorithms',
    estimatedTimeMins: 45,
    description: `Design a data structure that follows the constraints of a **Least Recently Used (LRU) cache**.

Implement the \`LRUCache\` class:
- \`LRUCache(int capacity)\`: Initialize the LRU cache with positive size \`capacity\`.
- \`int get(int key)\`: Return the value of the \`key\` if the key exists, otherwise return \`-1\`.
- \`void put(int key, int value)\`: Update the value of the \`key\` if the \`key\` exists. Otherwise, add the \`key-value\` pair to the cache. If the number of keys exceeds the \`capacity\` from this operation, **evict the least recently used key**.

The functions \`get\` and \`put\` must each run in **O(1) average time complexity**.`,
    examples: [
      {
        input: `["LRUCache", "put", "put", "get", "put", "get", "put", "get", "get", "get"]
[[2], [1, 1], [2, 2], [1], [3, 3], [2], [4, 4], [1], [3], [4]]`,
        output: `[null, null, null, 1, null, -1, null, -1, 3, 4]`,
        explanation: `LRUCache lRUCache = new LRUCache(2);
lRUCache.put(1, 1); // cache is {1=1}
lRUCache.put(2, 2); // cache is {1=1, 2=2}
lRUCache.get(1);    // return 1, key 1 becomes most recently used
lRUCache.put(3, 3); // LRU key 2 is evicted, cache is {1=1, 3=3}
lRUCache.get(2);    // returns -1 (not found)
lRUCache.put(4, 4); // LRU key 1 is evicted, cache is {4=4, 3=3}
lRUCache.get(1);    // return -1 (not found)
lRUCache.get(3);    // return 3
lRUCache.get(4);    // return 4`
      }
    ],
    constraints: [
      '1 <= capacity <= 3000',
      '0 <= key <= 10^4',
      '0 <= value <= 10^5',
      'At most 2 * 10^5 calls will be made to get and put.'
    ],
    starterCode: {
      python: `class Node:
    def __init__(self, key=0, val=0):
        self.key = key
        self.val = val
        self.prev = None
        self.next = None

class LRUCache:
    def __init__(self, capacity: int):
        self.capacity = capacity
        # TODO: Initialize hash map and dummy head/tail nodes
        pass

    def get(self, key: int) -> int:
        # TODO: O(1) lookup and mark node as recently used
        return -1

    def put(self, key: int, value: int) -> None:
        # TODO: O(1) insert/update and evict LRU if capacity exceeded
        pass
`,
      typescript: `class DLinkedNode {
  key: number;
  val: number;
  prev: DLinkedNode | null = null;
  next: DLinkedNode | null = null;

  constructor(key = 0, val = 0) {
    this.key = key;
    this.val = val;
  }
}

export class LRUCache {
  private capacity: number;

  constructor(capacity: number) {
    this.capacity = capacity;
    // TODO: Initialize map and sentinel nodes
  }

  get(key: number): number {
    // TODO: Return value & promote to head
    return -1;
  }

  put(key: number, value: number): void {
    // TODO: Upsert node & evict tail if over capacity
  }
}
`,
      javascript: `class LRUCache {
  /**
   * @param {number} capacity
   */
  constructor(capacity) {
    this.capacity = capacity;
    // TODO: Initialize your data structures
  }

  /**
   * @param {number} key
   * @return {number}
   */
  get(key) {
    // TODO: Return value or -1
    return -1;
  }

  /**
   * @param {number} key
   * @param {number} value
   * @return {void}
   */
  put(key, value) {
    // TODO: Upsert & evict
  }
}
`,
      cpp: `#include <unordered_map>
using namespace std;

class LRUCache {
public:
    LRUCache(int capacity) {
        // TODO
    }
    
    int get(int key) {
        // TODO
        return -1;
    }
    
    void put(int key, int value) {
        // TODO
    }
};
`
    },
    interviewerGuide: {
      approachSummary: 'Candidate should quickly identify that a pure HashMap cannot maintain order in O(1), and an Array/List cannot remove in O(1). The ideal solution combines a HashMap (key -> Node) with a Doubly Linked List (pseudo head & tail sentinel nodes).',
      clarifyingQuestions: [
        {
          q: 'Should get() operations mark an element as recently used?',
          a: 'Yes! Both get() and put() update the element to the most recently used status.'
        },
        {
          q: 'What should happen if put() is called for a key that already exists?',
          a: 'Update the existing value and mark it as most recently used (no capacity eviction needed).'
        },
        {
          q: 'Can capacity be 0 or negative?',
          a: 'No, capacity is guaranteed to be >= 1.'
        }
      ],
      progressiveHints: [
        'Hint 1: If the candidate tries an array or queue: "What is the time complexity to remove an arbitrary element from the middle of an array?"',
        'Hint 2: "What data structure allows O(1) removal of an arbitrary node if you already hold a direct pointer or reference to that node?" (Doubly linked list).',
        'Hint 3: "Use dummy/sentinel head and tail nodes to avoid tricky edge cases when the list is empty or has 1 item."'
      ],
      optimalComplexity: {
        time: 'O(1) for both get() and put()',
        space: 'O(capacity) for Hash Map + Doubly Linked List nodes'
      },
      rubricFocus: [
        'Pointer hygiene: Does the candidate update both prev and next pointers correctly?',
        'Sentinel usage: Did they recognize how dummy head and tail simplify edge cases?',
        'Clean helper functions: Did they modularize with _add_node and _remove_node?'
      ]
    }
  },
  {
    id: 'q-system-design-url-shortener',
    title: 'Design a Scalable URL Shortener (TinyURL / Bitly)',
    type: 'system_design',
    difficulty: 'Medium',
    category: 'Distributed Systems & Architecture',
    estimatedTimeMins: 45,
    description: `Design a URL shortening service similar to **TinyURL** or **Bitly**. 

Given a long URL (e.g. \`https://example.com/articles/system-design/distributed-caching-at-scale\`), generate a shorter alias (e.g. \`https://vervu.link/7bK9x\`). When a user visits the short alias, the service redirects them to the original URL with minimum latency.`,
    systemRequirements: {
      functional: [
        'Shortening: Given a long URL, return a unique 7-character short URL.',
        'Redirection: Given a short URL, redirect users to the original long URL with 301 vs 302 status.',
        'Custom aliases (optional): Allow users to specify a custom short string if available.',
        'Expiration: URLs should expire after a default TTL (e.g. 2 years) unless specified otherwise.'
      ],
      nonFunctional: [
        'High availability: The redirection system must be 99.99% available.',
        'Low latency: Redirections should happen in < 20ms.',
        'Read-heavy ratio: 100:1 read to write ratio.',
        'Security / Non-predictability: Short URLs should not be trivially guessable.'
      ],
      scaleEstimations: [
        '100 Million new URLs created per month (~40 writes/sec)',
        '10 Billion URL redirections per month (~4,000 reads/sec, peak 8,000/sec)',
        'Storage: 500 bytes per URL entry * 100M * 12 * 5 years ≈ 3 TB of data total',
        'Cache: 20% of popular URLs generate 80% of read traffic (80-20 Pareto rule)'
      ]
    },
    interviewerGuide: {
      approachSummary: 'Candidate should walk through: Functional & Non-functional requirements -> High-Level Architecture (Client, CDN/Load Balancer, API Gateway, Shortening Service, Database, Redis Cache) -> Deep Dive on ID Generation (Base62 vs MD5 hash collision vs Distributed ID Generator like Snowflake or Range-based KGS) -> Cache eviction & 301 vs 302 redirect trade-offs.',
      clarifyingQuestions: [
        {
          q: 'Should we use 301 (Permanent) or 302 (Found/Temporary) redirection?',
          a: 'Ask the candidate: 301 allows browser caching (faster, but loses click analytics). 302 forces subsequent requests through our servers (better for analytics/tracking). Discuss trade-offs.'
        },
        {
          q: 'Can multiple users shorten the exact same long URL?',
          a: 'Yes, each user can get their own unique short code for tracking purposes.'
        }
      ],
      progressiveHints: [
        'Hint 1: "How many unique URLs can a 7-character Base62 string represent? (62^7 = 3.5 trillion URLs, which easily covers 5-10 years of scale)."',
        'Hint 2: "If you hash the URL with MD5 or SHA256 and truncate, what happens when two different URLs produce the same 7 characters? How would you handle collisions?"',
        'Hint 3: "Have you considered a Key Generation Service (KGS) or pre-allocating integer ID ranges to servers to avoid coordination bottlenecks?"'
      ],
      optimalComplexity: {
        time: 'P99 read latency < 15ms via Redis in-memory cache',
        space: 'Compact schema: short_key (PK), original_url, user_id, created_at, expires_at'
      },
      rubricFocus: [
        'Structured communication: Did they establish requirements before jumping into drawing?',
        'Data store choice: Did they justify NoSQL (DynamoDB / Cassandra) or SQL (PostgreSQL with sharding) based on read/write patterns?',
        'Resilience & bottlenecks: Single points of failure, cache stampedes, rate limiting.'
      ]
    }
  }
];
