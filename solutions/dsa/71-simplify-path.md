# 71. Simplify Path
note: Split on "/", keep a stack of directory names: skip "" and ".", pop on "..", push anything else; join with "/".
tags: String, Stack

## Problem
Given an absolute Unix-style path (it starts with `/`), return its **canonical** form:
- `.` means the current directory, so it disappears.
- `..` means the parent directory. Going up from the root stays at the root.
- Several slashes in a row count as one.
- Any other name, including `...`, is an ordinary directory name.

The result starts with a single `/`, has single slashes between names, and has no trailing slash (unless it's just `/`).

## Examples
**Example 1**
```text
Input:  path = "/home//user/./docs/../"
Output: "/home/user"
```
`//` collapses, `.` disappears, and `..` cancels `docs`.

**Example 2**
```text
Input:  path = "/../"
Output: "/"
```
There's no parent above the root.

**Example 3**
```text
Input:  path = "/a/.../b"
Output: "/a/.../b"
```
`...` is just a directory name.

## Constraints
- 1 ≤ path.length ≤ 3000
- `path` contains letters, digits, `.`, `/` and `_`, and starts with `/`.

## Hint 1
Split the path into the pieces between slashes. What should happen for each kind of piece?

## Hint 2
Empty pieces and `.` are ignored, `..` undoes the most recent directory, and anything else is a directory you enter.

## Hint 3
"Undo the most recent" is a stack. Pop on `..` (only if non-empty), push names, then join them with `/` behind a leading `/`.

## Starter
```csharp
public class Solution {
    public string SimplifyPath(string path) {
        
    }
}
```

```java
class Solution {
    public String simplifyPath(String path) {
        
    }
}
```

```python
class Solution:
    def simplifyPath(self, path: str) -> str:
        pass
```

```cpp
class Solution {
public:
    string simplifyPath(string path) {

    }
};
```

## Tests
- `Solution().simplifyPath("/home//user/./docs/../")` => `"/home/user"`
- `Solution().simplifyPath("/../")` => `"/"`
- `Solution().simplifyPath("/a/.../b")` => `"/a/.../b"`
- `Solution().simplifyPath("/a/./b/../../c/")` => `"/c"`
- `Solution().simplifyPath("/x/y/../../..")` => `"/"`
- `Solution().simplifyPath("/.hidden/..a")` => `"/.hidden/..a"`

## Understanding
The stack holds "the directories I'm currently inside", from the root outwards. Only exact `.` and `..` are special; names such as `...`, `.hidden` or `..a` are ordinary. Splitting on `/` produces empty strings for repeated or trailing slashes, and those are simply skipped.

## Approach 1: Build the result string and cut back on ".."
### Intuition
Walk the pieces, appending `/name` to a result string. For `..`, cut the result back to its last `/`. This works, but string surgery is easier to get wrong than a stack.

```csharp
public class Solution {
    public string SimplifyPath(string path) {
        var sb = new StringBuilder();
        foreach (var part in path.Split('/')) {
            if (part == "" || part == ".") continue;
            if (part == "..") {
                int cut = sb.ToString().LastIndexOf('/');
                if (cut >= 0) sb.Length = cut;
            } else sb.Append('/').Append(part);
        }
        return sb.Length == 0 ? "/" : sb.ToString();
    }
}
```

```java
class Solution {
    public String simplifyPath(String path) {
        StringBuilder sb = new StringBuilder();
        for (String part : path.split("/")) {
            if (part.isEmpty() || part.equals(".")) continue;
            if (part.equals("..")) {
                int cut = sb.lastIndexOf("/");
                if (cut >= 0) sb.setLength(cut);
            } else sb.append('/').append(part);
        }
        return sb.length() == 0 ? "/" : sb.toString();
    }
}
```

```python
class Solution:
    def simplifyPath(self, path: str) -> str:
        res = ""
        for part in path.split("/"):
            if part in ("", "."):
                continue
            if part == "..":
                res = res[:res.rfind("/")] if res else res
            else:
                res += "/" + part
        return res or "/"
```

```cpp
class Solution {
public:
    string simplifyPath(string path) {
        string out;
        stringstream ss(path);
        string part;
        while (getline(ss, part, '/')) {
            if (part.empty() || part == ".") continue;
            if (part == "..") {
                size_t cut = out.rfind('/');
                if (cut != string::npos) out.resize(cut);
            } else out += "/" + part;
        }
        return out.empty() ? "/" : out;
    }
};
```

### Complexity
- **Time:** O(n²) in the worst case (each `..` scans the string built so far).
- **Space:** O(n)

## Approach 2: Stack of directory names
### Algorithm
1. Split `path` on `/`.
2. For each piece: skip `""` and `"."`; on `".."` pop if the stack is non-empty; otherwise push.
3. Return `"/" + join(stack, "/")`.

```csharp
public class Solution {
    public string SimplifyPath(string path) {
        var st = new List<string>();                 // used as a stack; keeps bottom→top order for Join
        foreach (var part in path.Split('/')) {
            if (part == "" || part == ".") continue;
            if (part == "..") { if (st.Count > 0) st.RemoveAt(st.Count - 1); }
            else st.Add(part);
        }
        return "/" + string.Join("/", st);
    }
}
```

```java
class Solution {
    public String simplifyPath(String path) {
        Deque<String> st = new ArrayDeque<>();
        for (String part : path.split("/")) {
            if (part.isEmpty() || part.equals(".")) continue;
            if (part.equals("..")) { if (!st.isEmpty()) st.pollLast(); }
            else st.addLast(part);
        }
        return "/" + String.join("/", st);
    }
}
```

```python
class Solution:
    def simplifyPath(self, path: str) -> str:
        st = []
        for part in path.split("/"):
            if part in ("", "."):
                continue
            if part == "..":
                if st:
                    st.pop()
            else:
                st.append(part)
        return "/" + "/".join(st)
```

```cpp
class Solution {
public:
    string simplifyPath(string path) {
        vector<string> st;                         // folder names, used as a stack
        stringstream ss(path);
        string part;
        while (getline(ss, part, '/')) {
            if (part.empty() || part == ".") continue;
            if (part == "..") { if (!st.empty()) st.pop_back(); }
            else st.push_back(part);
        }
        string res;
        for (const string& name : st) res += "/" + name;
        return res.empty() ? "/" : res;
    }
};
```

### Dry run — `"/home//user/./docs/../"`
| piece | action | stack |
|-------|--------|-------|
| "" | skip | |
| home | push | home |
| "" | skip | home |
| user | push | home user |
| . | skip | home user |
| docs | push | home user docs |
| .. | pop | home user |
| "" | skip | home user |

The result is `"/home/user"`.

### Complexity
- **Time:** O(n)
- **Space:** O(n)

## Explain
Give Approach 2. In Java, use the deque from the tail (`addLast`/`pollLast`) so `String.join` reads bottom to top. A `push`-based `ArrayDeque` would iterate top-first and reverse the path. In C#, `Stack<T>` has the same iteration-order gotcha, so a `List` used as a stack is simpler.
