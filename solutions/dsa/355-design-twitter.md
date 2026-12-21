# 355. Design Twitter
note: Store each user's tweets newest-last with a global timestamp; build the feed by k-way merging the timelines of the user and everyone they follow with a max-heap, stopping at 10.
tags: Hash Table, Linked List, Design, Heap (Priority Queue)

## Problem
Design a tiny Twitter:
- `postTweet(userId, tweetId)`: the user posts a tweet (tweet ids are unique).
- `getNewsFeed(userId)`: return the ids of the **10 most recent** tweets posted by the user or by anyone they follow, newest first.
- `follow(followerId, followeeId)` / `unfollow(followerId, followeeId)`: start or stop following.

## Examples
**Example 1**
```text
Input:  postTweet(1, 5), getNewsFeed(1), follow(1, 2), postTweet(2, 6), getNewsFeed(1), unfollow(1, 2), getNewsFeed(1)
Output: null, [5], null, null, [6, 5], null, [5]
```

**Example 2**
```text
Input:  user 1 posts tweets 0..11, then getNewsFeed(1)
Output: [11, 10, 9, 8, 7, 6, 5, 4, 3, 2]
```
Only the 10 most recent are returned.

## Constraints
- 1 ≤ userId, followerId, followeeId ≤ 500; 0 ≤ tweetId ≤ 10^4
- At most 3 × 10^4 calls in total.
- A user never follows themselves through `follow`, but unfollowing yourself must not hide your own tweets.

## Hint 1
Tweet ids aren't in time order. Give every tweet a global, increasing timestamp.

## Hint 2
Each user's own tweets are already in time order. The feed is the top 10 across several sorted lists: the user's and each followee's.

## Hint 3
Merge them with a max-heap keyed by timestamp: push the newest tweet of each list, pop the newest overall, push the next one from the same list, and stop after 10.

## Starter
```csharp
public class Twitter {

    public Twitter() {
        
    }

    public void PostTweet(int userId, int tweetId) {
        
    }

    public IList<int> GetNewsFeed(int userId) {
        
    }

    public void Follow(int followerId, int followeeId) {
        
    }

    public void Unfollow(int followerId, int followeeId) {
        
    }
}
```

```java
class Twitter {

    public Twitter() {
        
    }

    public void postTweet(int userId, int tweetId) {
        
    }

    public List<Integer> getNewsFeed(int userId) {
        
    }

    public void follow(int followerId, int followeeId) {
        
    }

    public void unfollow(int followerId, int followeeId) {
        
    }
}
```

```python
class Twitter:
    def __init__(self):
        pass

    def postTweet(self, userId: int, tweetId: int) -> None:
        pass

    def getNewsFeed(self, userId: int) -> List[int]:
        pass

    def follow(self, followerId: int, followeeId: int) -> None:
        pass

    def unfollow(self, followerId: int, followeeId: int) -> None:
        pass
```

```cpp
class Twitter {
public:
    Twitter() {

    }
    void postTweet(int userId, int tweetId) {

    }
    vector<int> getNewsFeed(int userId) {

    }
    void follow(int followerId, int followeeId) {

    }
    void unfollow(int followerId, int followeeId) {

    }
};
```

## Tests
- `(lambda t: [t.postTweet(1, 5), t.getNewsFeed(1), t.follow(1, 2), t.postTweet(2, 6), t.getNewsFeed(1), t.unfollow(1, 2), t.getNewsFeed(1)])(Twitter())` => `[None, [5], None, None, [6, 5], None, [5]]`
- `(lambda t: ([t.postTweet(1, i) for i in range(12)], t.getNewsFeed(1))[1])(Twitter())` => `[11, 10, 9, 8, 7, 6, 5, 4, 3, 2]`
- `(lambda t: [t.postTweet(1, 1), t.unfollow(1, 1), t.getNewsFeed(1), t.getNewsFeed(2)])(Twitter())` => `[None, None, [1], []]`
- `(lambda t: [t.postTweet(2, 7), t.postTweet(1, 3), t.follow(1, 2), t.follow(1, 2), t.getNewsFeed(1)])(Twitter())` => `[None, None, None, None, [3, 7]]`

## Understanding
The design is "store cheaply, merge on read" (a **pull** model): posting is O(1), and the feed merges a few sorted lists. The alternative **push** model (fan-out on write, appending every tweet to every follower's feed) makes reads O(1) but posts expensive for users with many followers. Real systems mix the two.

## Approach 1: Collect everything and sort
### Algorithm
On `getNewsFeed`, gather all tweets from the user and everyone they follow, sort by timestamp descending, and take 10.

```csharp
public class Twitter {
    private int time;
    private readonly Dictionary<int, List<(int t, int id)>> tweets = new();
    private readonly Dictionary<int, HashSet<int>> follows = new();
    public Twitter() { }
    public void PostTweet(int userId, int tweetId) {
        if (!tweets.ContainsKey(userId)) tweets[userId] = new();
        tweets[userId].Add((time++, tweetId));
    }
    public IList<int> GetNewsFeed(int userId) {
        var users = new HashSet<int> { userId };
        if (follows.TryGetValue(userId, out var f)) users.UnionWith(f);
        return users.Where(tweets.ContainsKey).SelectMany(u => tweets[u])
                    .OrderByDescending(x => x.t).Take(10).Select(x => x.id).ToList();
    }
    public void Follow(int followerId, int followeeId) {
        if (!follows.ContainsKey(followerId)) follows[followerId] = new();
        follows[followerId].Add(followeeId);
    }
    public void Unfollow(int followerId, int followeeId) {
        if (follows.TryGetValue(followerId, out var f)) f.Remove(followeeId);
    }
}
```

```java
class Twitter {
    private int time;
    private final Map<Integer, List<int[]>> tweets = new HashMap<>();
    private final Map<Integer, Set<Integer>> follows = new HashMap<>();
    public Twitter() { }
    public void postTweet(int userId, int tweetId) {
        tweets.computeIfAbsent(userId, k -> new ArrayList<>()).add(new int[]{time++, tweetId});
    }
    public List<Integer> getNewsFeed(int userId) {
        Set<Integer> users = new HashSet<>(follows.getOrDefault(userId, Set.of()));
        users.add(userId);
        List<int[]> all = new ArrayList<>();
        for (int u : users) all.addAll(tweets.getOrDefault(u, List.of()));
        all.sort((a, b) -> Integer.compare(b[0], a[0]));
        List<Integer> res = new ArrayList<>();
        for (int i = 0; i < Math.min(10, all.size()); i++) res.add(all.get(i)[1]);
        return res;
    }
    public void follow(int followerId, int followeeId) {
        follows.computeIfAbsent(followerId, k -> new HashSet<>()).add(followeeId);
    }
    public void unfollow(int followerId, int followeeId) {
        follows.getOrDefault(followerId, new HashSet<>()).remove(followeeId);
    }
}
```

```python
class Twitter:
    def __init__(self):
        self.time = 0
        self.tweets = defaultdict(list)          # user -> [(time, id)]
        self.follows = defaultdict(set)

    def postTweet(self, userId: int, tweetId: int) -> None:
        self.tweets[userId].append((self.time, tweetId))
        self.time += 1

    def getNewsFeed(self, userId: int) -> List[int]:
        users = self.follows[userId] | {userId}
        allt = [t for u in users for t in self.tweets[u]]
        return [tid for _, tid in sorted(allt, reverse=True)[:10]]

    def follow(self, followerId: int, followeeId: int) -> None:
        self.follows[followerId].add(followeeId)

    def unfollow(self, followerId: int, followeeId: int) -> None:
        self.follows[followerId].discard(followeeId)
```

```cpp
class Twitter {
    int time = 0;
    unordered_map<int, vector<pair<int, int>>> tweets;   // user -> {time, tweetId}
    unordered_map<int, unordered_set<int>> follows;
public:
    Twitter() {}
    void postTweet(int userId, int tweetId) { tweets[userId].push_back({time++, tweetId}); }
    vector<int> getNewsFeed(int userId) {
        unordered_set<int> users = follows[userId];
        users.insert(userId);
        vector<pair<int, int>> all;
        for (int u : users) all.insert(all.end(), tweets[u].begin(), tweets[u].end());
        sort(all.rbegin(), all.rend());            // newest first
        vector<int> res;
        for (size_t i = 0; i < min<size_t>(10, all.size()); i++) res.push_back(all[i].second);
        return res;
    }
    void follow(int followerId, int followeeId) { follows[followerId].insert(followeeId); }
    void unfollow(int followerId, int followeeId) { follows[followerId].erase(followeeId); }
};
```

### Complexity
- **Time:** O(T log T) per feed, where T = all tweets of those users.
- **Space:** O(total tweets + follows)

## Approach 2: k-way merge with a heap
### Algorithm
1. `getNewsFeed`: for the user and each followee with tweets, push their **newest** tweet `(time, user, index)` into a max-heap by time.
2. Pop up to 10 times: record the tweet id, and push that user's previous tweet (`index − 1`) if there is one.

```csharp
public class Twitter {
    private int time;
    private readonly Dictionary<int, List<(int t, int id)>> tweets = new();
    private readonly Dictionary<int, HashSet<int>> follows = new();
    public Twitter() { }
    public void PostTweet(int userId, int tweetId) {
        if (!tweets.ContainsKey(userId)) tweets[userId] = new();
        tweets[userId].Add((time++, tweetId));
    }
    public IList<int> GetNewsFeed(int userId) {
        var users = new HashSet<int> { userId };
        if (follows.TryGetValue(userId, out var f)) users.UnionWith(f);
        var heap = new PriorityQueue<(int u, int i), int>(Comparer<int>.Create((a, b) => b.CompareTo(a)));
        foreach (int u in users)
            if (tweets.TryGetValue(u, out var list) && list.Count > 0)
                heap.Enqueue((u, list.Count - 1), list[^1].t);
        var res = new List<int>();
        while (heap.Count > 0 && res.Count < 10) {
            var (u, i) = heap.Dequeue();
            res.Add(tweets[u][i].id);
            if (i > 0) heap.Enqueue((u, i - 1), tweets[u][i - 1].t);
        }
        return res;
    }
    public void Follow(int followerId, int followeeId) {
        if (!follows.ContainsKey(followerId)) follows[followerId] = new();
        follows[followerId].Add(followeeId);
    }
    public void Unfollow(int followerId, int followeeId) {
        if (follows.TryGetValue(followerId, out var f)) f.Remove(followeeId);
    }
}
```

```java
class Twitter {
    private int time;
    private final Map<Integer, List<int[]>> tweets = new HashMap<>();
    private final Map<Integer, Set<Integer>> follows = new HashMap<>();
    public Twitter() { }
    public void postTweet(int userId, int tweetId) {
        tweets.computeIfAbsent(userId, k -> new ArrayList<>()).add(new int[]{time++, tweetId});
    }
    public List<Integer> getNewsFeed(int userId) {
        Set<Integer> users = new HashSet<>(follows.getOrDefault(userId, Set.of()));
        users.add(userId);
        PriorityQueue<int[]> heap = new PriorityQueue<>((a, b) -> Integer.compare(b[0], a[0]));  // {time, user, index}
        for (int u : users) {
            List<int[]> list = tweets.get(u);
            if (list != null && !list.isEmpty()) heap.offer(new int[]{list.get(list.size() - 1)[0], u, list.size() - 1});
        }
        List<Integer> res = new ArrayList<>();
        while (!heap.isEmpty() && res.size() < 10) {
            int[] top = heap.poll();
            List<int[]> list = tweets.get(top[1]);
            res.add(list.get(top[2])[1]);
            if (top[2] > 0) heap.offer(new int[]{list.get(top[2] - 1)[0], top[1], top[2] - 1});
        }
        return res;
    }
    public void follow(int followerId, int followeeId) {
        follows.computeIfAbsent(followerId, k -> new HashSet<>()).add(followeeId);
    }
    public void unfollow(int followerId, int followeeId) {
        Set<Integer> f = follows.get(followerId);
        if (f != null) f.remove(followeeId);
    }
}
```

```python
class Twitter:
    def __init__(self):
        self.time = 0
        self.tweets = defaultdict(list)          # user -> [(time, id)], oldest first
        self.follows = defaultdict(set)

    def postTweet(self, userId: int, tweetId: int) -> None:
        self.tweets[userId].append((self.time, tweetId))
        self.time += 1

    def getNewsFeed(self, userId: int) -> List[int]:
        heap = []
        for u in self.follows[userId] | {userId}:
            if self.tweets[u]:
                i = len(self.tweets[u]) - 1
                heap.append((-self.tweets[u][i][0], u, i))
        heapq.heapify(heap)
        res = []
        while heap and len(res) < 10:
            _, u, i = heapq.heappop(heap)
            res.append(self.tweets[u][i][1])
            if i > 0:
                heapq.heappush(heap, (-self.tweets[u][i - 1][0], u, i - 1))
        return res

    def follow(self, followerId: int, followeeId: int) -> None:
        self.follows[followerId].add(followeeId)

    def unfollow(self, followerId: int, followeeId: int) -> None:
        self.follows[followerId].discard(followeeId)
```

```cpp
class Twitter {
    int time = 0;
    unordered_map<int, vector<pair<int, int>>> tweets;   // user -> {time, tweetId}, oldest first
    unordered_map<int, unordered_set<int>> follows;
public:
    Twitter() {}
    void postTweet(int userId, int tweetId) { tweets[userId].push_back({time++, tweetId}); }
    vector<int> getNewsFeed(int userId) {
        unordered_set<int> users = follows[userId];
        users.insert(userId);
        priority_queue<tuple<int, int, int>> heap;       // {time, user, index}: newest on top
        for (int u : users) {
            auto& list = tweets[u];
            if (!list.empty()) heap.push({list.back().first, u, (int)list.size() - 1});
        }
        vector<int> res;
        while (!heap.empty() && res.size() < 10) {       // k-way merge, stop at 10
            auto [t, u, i] = heap.top(); heap.pop();
            res.push_back(tweets[u][i].second);
            if (i > 0) heap.push({tweets[u][i - 1].first, u, i - 1});
        }
        return res;
    }
    void follow(int followerId, int followeeId) { follows[followerId].insert(followeeId); }
    void unfollow(int followerId, int followeeId) {
        auto it = follows.find(followerId);
        if (it != follows.end()) it->second.erase(followeeId);
    }
};
```

### Dry run — user 1 follows 2; user 1 posted 3 (time 1), user 2 posted 7 (time 0)
| heap (time, user) | pop | feed |
|-------------------|-----|------|
| (1, u1), (0, u2) | tweet 3 | [3] |
| (0, u2) | tweet 7 | [3, 7] |

### Complexity
- **Time:** O(F + 10 log F) per feed, where F = number of followees; O(1) per post/follow.
- **Space:** O(total tweets + follows)

## Explain
Give Approach 2 and name it: a k-way merge where you only need the first 10 items, so you never touch old tweets. Then discuss the system-design trade-off: pull (merge on read, as here) vs push (fan-out on write), and the hybrid real services use for celebrities with millions of followers.
