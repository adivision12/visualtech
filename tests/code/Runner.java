// Runs the Java program of every lesson. Called by tests/code.test.ts.
import java.lang.reflect.*;
import java.nio.file.*;
import java.util.*;
import nodes.*;

public class Runner {
  public static void main(String[] args) throws Exception {
    StringBuilder out = new StringBuilder("{");
    for (Object one : (List<?>) new Json(Files.readString(Path.of(args[0]))).read()) {
      Map<?, ?> lesson = (Map<?, ?>) one;
      String slug = (String) lesson.get("slug");
      List<Object> answers = new ArrayList<>();
      for (Object item : (List<?>) lesson.get("cases")) {
        List<?> input = (List<?>) ((Map<?, ?>) item).get("args");
        answers.add(run(slug, (String) lesson.get("name"), input));
      }
      if (out.length() > 1) out.append(",");
      out.append('"').append(slug).append("\":");
      write(answers, out);
    }
    System.out.println(out.append("}"));
  }

  static Object run(String slug, String name, List<?> input) throws Exception {
    String in = slug.replace("-", "_") + ".";
    switch (slug) {
      case "stack": return structure(create(in + "Stack"), "push", "pop", (List<?>) input.get(0));
      case "queue": return structure(create(in + "Queue"), "enqueue", "dequeue", (List<?>) input.get(0));
      case "hash-table": {
        Object table = create(in + "HashTable");
        for (Object key : (List<?>) input.get(0)) call(table, "add", List.of(key));
        return call(table, "has", List.of(((List<?>) input.get(1)).get(0)));
      }
      case "lru-cache": {
        Object cache = create(in + "LruCache", input.get(0));
        List<Object> answers = new ArrayList<>();
        for (Object key : (List<?>) input.get(1)) answers.add(call(cache, "use", List.of(key)));
        return answers;
      }
      case "linked-list": {
        Object list = create(in + "Solution");
        for (Object one : (List<?>) input.get(0)) {
          List<?> action = (List<?>) one;
          boolean isInsert = (Long) action.get(0) == 1;
          call(list, isInsert ? "insert" : "delete", action.subList(1, isInsert ? 3 : 2));
        }
        Field head = list.getClass().getDeclaredField("head");
        head.setAccessible(true);
        return head.get(list) == null ? List.of() : head.get(list);
      }
      default: return call(create(in + "Solution"), name, input);
    }
  }

  static Object structure(Object it, String add, String remove, List<?> actions) throws Exception {
    List<Object> answers = new ArrayList<>();
    for (Object action : actions) {
      if (action.equals("remove")) answers.add(call(it, remove, List.of()));
      else if (action.equals("peek")) answers.add(call(it, "peek", List.of()));
      else call(it, add, List.of(Long.valueOf((String) action)));
    }
    return answers;
  }

  static Object create(String name, Object... input) throws Exception {
    Constructor<?> constructor = Class.forName(name).getDeclaredConstructors()[0];
    constructor.setAccessible(true);
    Object[] values = new Object[input.length];
    for (int i = 0; i < input.length; i++) values[i] = convert(input[i], constructor.getParameterTypes()[i]);
    return constructor.newInstance(values);
  }

  static Object call(Object target, String name, List<?> input) throws Exception {
    for (Method method : target.getClass().getDeclaredMethods()) {
      if (!method.getName().equals(name) || method.getParameterCount() != input.size()) continue;
      method.setAccessible(true);
      Object[] values = new Object[input.size()];
      for (int i = 0; i < values.length; i++) values[i] = convert(input.get(i), method.getParameterTypes()[i]);
      return method.invoke(target, values);
    }
    throw new IllegalStateException("No method " + name + " with " + input.size() + " values in " + target.getClass());
  }

  static Object convert(Object data, Class<?> type) {
    if (type == int.class) return Math.toIntExact((Long) data);
    if (type == long.class) return data;
    if (type == char.class) return ((String) data).charAt(0);
    if (type == String.class) return data;
    if (type == TreeNode.class) {
      if (data == null) return null;
      if (data instanceof Map<?, ?> wrapped) return convert(wrapped.get("tree"), type);
      List<?> parts = (List<?>) data;
      TreeNode node = new TreeNode(Math.toIntExact((Long) parts.get(0)));
      node.left = (TreeNode) convert(parts.get(1), type);
      node.right = (TreeNode) convert(parts.get(2), type);
      return node;
    }
    if (type == ListNode.class) {
      if (data == null) return null;
      List<ListNode> nodes = new ArrayList<>();
      for (Object value : (List<?>) ((Map<?, ?>) data).get("values")) {
        nodes.add(new ListNode(Math.toIntExact((Long) value)));
        if (nodes.size() > 1) nodes.get(nodes.size() - 2).next = nodes.get(nodes.size() - 1);
      }
      int loop = Math.toIntExact((Long) ((Map<?, ?>) data).get("loop"));
      if (loop >= 0) nodes.get(nodes.size() - 1).next = nodes.get(loop);
      return nodes.get(0);
    }
    if (type.isArray()) {
      List<?> items = (List<?>) data;
      Object array = Array.newInstance(type.getComponentType(), items.size());
      for (int i = 0; i < items.size(); i++) Array.set(array, i, convert(items.get(i), type.getComponentType()));
      return array;
    }
    throw new IllegalStateException("Cannot create a " + type);
  }

  static void write(Object value, StringBuilder out) {
    if (value instanceof TreeNode node) value = Arrays.asList(node.value, node.left, node.right);
    if (value instanceof ListNode list) {
      List<Object> values = new ArrayList<>();
      for (ListNode node = list; node != null; node = node.next) values.add(node.value);
      value = values;
    }
    if (value instanceof String || value instanceof Character) out.append('"').append(value).append('"');
    else if (value instanceof Integer number && number == Integer.MAX_VALUE) out.append("\"inf\"");
    else if (value instanceof Iterable<?> items) {
      out.append('[');
      String between = "";
      for (Object item : items) {
        out.append(between);
        write(item, out);
        between = ",";
      }
      out.append(']');
    } else if (value != null && value.getClass().isArray()) {
      List<Object> items = new ArrayList<>();
      for (int i = 0; i < Array.getLength(value); i++) items.add(Array.get(value, i));
      write(items, out);
    } else out.append(value);
  }
}

// Just enough to read the cases: no escapes in texts and no fractions.
class Json {
  private final String text;
  private int at = 0;

  Json(String text) {
    this.text = text;
  }

  Object read() {
    char c = text.charAt(at);
    if (c == '[' || c == '{') {
      List<Object> items = new ArrayList<>();
      Map<String, Object> map = new HashMap<>();
      at++;
      while (text.charAt(at) != ']' && text.charAt(at) != '}') {
        if (text.charAt(at) == ',') at++;
        Object item = read();
        if (c == '[') items.add(item);
        else {
          at++; // the colon
          map.put((String) item, read());
        }
      }
      at++;
      return c == '[' ? items : map;
    }
    if (c == '"') {
      int end = text.indexOf('"', at + 1);
      String found = text.substring(at + 1, end);
      at = end + 1;
      return found;
    }
    int start = at;
    while (",]}".indexOf(text.charAt(at)) < 0) at++;
    String word = text.substring(start, at);
    return switch (word) {
      case "null" -> null;
      case "true" -> true;
      case "false" -> false;
      default -> Long.valueOf(word);
    };
  }
}
