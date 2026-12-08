# 355. Design Twitter
note: Store each user's tweets with a global timestamp; the feed is a k-way merge (via a heap) of the followees' newest tweets.

## Problem
Design a tiny Twitter: users post tweets, follow and unfollow each other, and getNewsFeed(userId) returns the 10 most recent tweet ids from the user and the people they follow.

## Hint 1
Give every tweet an increasing timestamp so "most recent" is just "largest time".

## Hint 2
Keep, per user, a list of their (time, tweetId) and a set of followees.

## Hint 3
For the feed, gather the user's and followees' tweet lists and pick the 10 newest — a max-heap seeded with each list's newest tweet (a k-way merge) avoids sorting everything.

## Starter
```csharp
public class Twitter {
    public Twitter() { }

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
    public Twitter() { }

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

## Solution
```csharp
public class Twitter {
    private int time;
    private readonly Dictionary<int, List<(int time, int id)>> tweets = new();
    private readonly Dictionary<int, HashSet<int>> follows = new();

    public Twitter() { }

    public void PostTweet(int userId, int tweetId) {
        if (!tweets.TryGetValue(userId, out var list)) tweets[userId] = list = new();
        list.Add((time++, tweetId));
    }

    public IList<int> GetNewsFeed(int userId) {
        var users = new HashSet<int> { userId };
        if (follows.TryGetValue(userId, out var f)) users.UnionWith(f);
        var heap = new PriorityQueue<int, int>();   // tweet id by time, keep the 10 newest
        foreach (var u in users)
            if (tweets.TryGetValue(u, out var list))
                for (int i = list.Count - 1; i >= 0 && i >= list.Count - 10; i--) {
                    heap.Enqueue(list[i].id, list[i].time);
                    if (heap.Count > 10) heap.Dequeue();
                }
        var res = new List<int>();
        while (heap.Count > 0) res.Add(heap.Dequeue());
        res.Reverse();
        return res;
    }

    public void Follow(int followerId, int followeeId) {
        if (!follows.TryGetValue(followerId, out var set)) follows[followerId] = set = new();
        set.Add(followeeId);
    }

    public void Unfollow(int followerId, int followeeId) {
        if (follows.TryGetValue(followerId, out var set)) set.Remove(followeeId);
    }
}
```

```java
class Twitter {
    private int time;
    private final Map<Integer, List<int[]>> tweets = new HashMap<>();   // {time, id}
    private final Map<Integer, Set<Integer>> follows = new HashMap<>();

    public Twitter() { }

    public void postTweet(int userId, int tweetId) {
        tweets.computeIfAbsent(userId, k -> new ArrayList<>()).add(new int[] { time++, tweetId });
    }

    public List<Integer> getNewsFeed(int userId) {
        Set<Integer> users = new HashSet<>(follows.getOrDefault(userId, Set.of()));
        users.add(userId);
        PriorityQueue<int[]> heap = new PriorityQueue<>((a, b) -> a[0] - b[0]);   // oldest on top
        for (int u : users) {
            List<int[]> list = tweets.getOrDefault(u, List.of());
            for (int i = list.size() - 1; i >= 0 && i >= list.size() - 10; i--) {
                heap.add(list.get(i));
                if (heap.size() > 10) heap.poll();
            }
        }
        LinkedList<Integer> res = new LinkedList<>();
        while (!heap.isEmpty()) res.addFirst(heap.poll()[1]);
        return res;
    }

    public void follow(int followerId, int followeeId) {
        follows.computeIfAbsent(followerId, k -> new HashSet<>()).add(followeeId);
    }

    public void unfollow(int followerId, int followeeId) {
        Set<Integer> s = follows.get(followerId);
        if (s != null) s.remove(followeeId);
    }
}
```

```python
class Twitter:
    def __init__(self):
        self.time = 0
        self.tweets = defaultdict(list)  # user -> [(time, id)]
        self.follows = defaultdict(set)

    def postTweet(self, userId: int, tweetId: int) -> None:
        self.tweets[userId].append((self.time, tweetId))
        self.time += 1

    def getNewsFeed(self, userId: int) -> List[int]:
        users = self.follows[userId] | {userId}
        recent = [t for u in users for t in self.tweets[u][-10:]]
        return [tid for _, tid in heapq.nlargest(10, recent)]

    def follow(self, followerId: int, followeeId: int) -> None:
        self.follows[followerId].add(followeeId)

    def unfollow(self, followerId: int, followeeId: int) -> None:
        self.follows[followerId].discard(followeeId)
```

## Explain
**post/follow/unfollow** O(1). **getNewsFeed** O(F + 10 log F) with the heap merge for F followed users. The simpler code below scans only the last 10 tweets of each user, which is also fine.
