// Helpers to call the C++ program of every lesson. Used by tests/code.test.ts.
#include <algorithm>
#include <climits>
#include <cmath>
#include <deque>
#include <fstream>
#include <functional>
#include <iostream>
#include <list>
#include <map>
#include <numeric>
#include <queue>
#include <sstream>
#include <stack>
#include <string>
#include <unordered_map>
#include <unordered_set>
#include <vector>
using namespace std;

struct ListNode {
  int value;
  ListNode* next = nullptr;
  ListNode(int value) : value(value) {}
};

struct TreeNode {
  int value;
  TreeNode* left = nullptr;
  TreeNode* right = nullptr;
  TreeNode(int value) : value(value) {}
};

namespace test {

// Just enough to read the cases: no escapes in texts and no fractions.
struct Json {
  string text;
  bool isNull = false;
  vector<Json> items;
  map<string, Json> fields;
};

inline Json read(const string& s, size_t& at) {
  Json json;
  char c = s[at];
  if (c == '[' || c == '{') {
    at++;
    while (s[at] != ']' && s[at] != '}') {
      if (s[at] == ',') at++;
      Json item = read(s, at);
      if (c == '[') {
        json.items.push_back(item);
      } else {
        at++;  // the colon
        json.fields[item.text] = read(s, at);
      }
    }
    at++;
  } else if (c == '"') {
    size_t end = s.find('"', at + 1);
    json.text = s.substr(at + 1, end - at - 1);
    at = end + 1;
  } else {
    size_t end = s.find_first_of(",]}", at);
    json.text = s.substr(at, end - at);
    json.isNull = json.text == "null";
    at = end;
  }
  return json;
}

inline void convert(const Json& json, int& value) { value = stoi(json.text); }
inline void convert(const Json& json, long long& value) { value = stoll(json.text); }
inline void convert(const Json& json, unsigned int& value) { value = stoul(json.text); }
inline void convert(const Json& json, string& value) { value = json.text; }
inline void convert(const Json& json, char& value) { value = json.text[0]; }
inline void convert(const Json& json, TreeNode*& node) {
  node = nullptr;
  if (json.fields.count("tree")) return convert(json.fields.at("tree"), node);
  if (json.isNull) return;
  node = new TreeNode(stoi(json.items[0].text));
  convert(json.items[1], node->left);
  convert(json.items[2], node->right);
}
inline void convert(const Json& json, ListNode*& head) {
  head = nullptr;
  if (json.isNull) return;
  vector<ListNode*> nodes;
  for (const Json& value : json.fields.at("values").items) {
    nodes.push_back(new ListNode(stoi(value.text)));
    if (nodes.size() > 1) nodes[nodes.size() - 2]->next = nodes.back();
  }
  int loop = stoi(json.fields.at("loop").text);
  if (loop >= 0) nodes.back()->next = nodes[loop];
  head = nodes[0];
}
template <class A, class B>
void convert(const Json& json, pair<A, B>& value) {
  convert(json.items[0], value.first);
  convert(json.items[1], value.second);
}
template <class T>
void convert(const Json& json, vector<T>& values) {
  for (const Json& item : json.items) {
    T value;
    convert(item, value);
    values.push_back(value);
  }
}
template <class T>
T make(const Json& json) {
  T value{};
  convert(json, value);
  return value;
}

inline void write(ostream& out, int value) {
  if (value == INT_MAX) out << "\"inf\"";
  else out << value;
}
inline void write(ostream& out, long long value) { out << value; }
inline void write(ostream& out, bool value) { out << (value ? "true" : "false"); }
inline void write(ostream& out, const string& value) { out << '"' << value << '"'; }
inline void write(ostream& out, TreeNode* node) {
  if (!node) {
    out << "null";
    return;
  }
  out << '[' << node->value << ',';
  write(out, node->left);
  out << ',';
  write(out, node->right);
  out << ']';
}
inline void write(ostream& out, ListNode* node) {
  out << '[';
  for (; node; node = node->next) out << node->value << (node->next ? "," : "");
  out << ']';
}
template <class T>
void write(ostream& out, const vector<T>& values) {
  out << '[';
  for (size_t i = 0; i < values.size(); i++) {
    if (i) out << ',';
    write(out, static_cast<T>(values[i]));
  }
  out << ']';
}

template <class T, class Add, class Remove>
vector<int> runStructure(T& it, const Json& actions, Add add, Remove remove) {
  vector<int> answers;
  for (const Json& action : actions.items) {
    if (action.text == "remove") answers.push_back((it.*remove)());
    else if (action.text == "peek") answers.push_back(it.peek());
    else (it.*add)(stoi(action.text));
  }
  return answers;
}

}  // namespace test
