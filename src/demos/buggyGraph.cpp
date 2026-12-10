// BFS shortest path (unweighted). Looks fine, but it hangs on cyclic graphs.
#include <iostream>
#include <vector>
#include <queue>
using namespace std;

int main() {
    int n = 6;
    vector<vector<int>> adj(n);
    auto addEdge = [&](int a, int b) { adj[a].push_back(b); adj[b].push_back(a); };
    addEdge(0, 1); addEdge(0, 2); addEdge(1, 3);
    addEdge(2, 3); addEdge(3, 4); addEdge(4, 5);   // cycle: 0-1-3-2-0

    vector<bool> visited(n, false);
    vector<int> dist(n, -1);
    queue<int> q;

    q.push(0);
    dist[0] = 0;
    // BUG: start node is never marked visited, and neighbours below
    // are pushed without being marked -> nodes re-enter the queue forever.

    while (!q.empty()) {
        int u = q.front(); q.pop();
        for (int v : adj[u]) {
            if (!visited[v]) {
                dist[v] = dist[u] + 1;
                q.push(v);
            }
        }
    }

    for (int i = 0; i < n; i++) cout << "dist[" << i << "] = " << dist[i] << "\n";
    return 0;
}
