"""Runs the Python program of every lesson. Called by tests/code.test.ts."""
import dis
import json
import re
import sys


class ListNode:
    def __init__(self, value=0, next=None):
        self.value = value
        self.next = next


class TreeNode:
    def __init__(self, value=0, left=None, right=None):
        self.value = value
        self.left = left
        self.right = right


def to_list(data):
    nodes = [ListNode(value) for value in data["values"]]
    for a, b in zip(nodes, nodes[1:]):
        a.next = b
    if data["loop"] >= 0:
        nodes[-1].next = nodes[data["loop"]]
    return nodes[0] if nodes else None


def to_tree(data):
    return data and TreeNode(data[0], to_tree(data[1]), to_tree(data[2]))


def to_data(value):
    if isinstance(value, TreeNode):
        return [value.value, to_data(value.left), to_data(value.right)]
    if isinstance(value, ListNode):
        values = []
        while value:
            values.append(value.value)
            value = value.next
        return values
    if isinstance(value, (list, tuple)):
        return [to_data(one) for one in value]
    return "inf" if value == float("inf") else value


def run_structure(add, remove):
    def run(it, actions):
        answers = []
        for action in actions:
            if action == "remove":
                answers.append(getattr(it, remove)())
            elif action == "peek":
                answers.append(it.peek())
            else:
                getattr(it, add)(int(action))
        return answers

    return run


def run_linked_list(it, actions):
    for is_insert, index, value in actions:
        if is_insert:
            it.insert(index, value)
        else:
            it.delete(index)
    return to_data(it.head) or []


def run_hash_table(table, keys, find):
    for key in keys:
        table.add(key)
    return table.has(find[0])


# Programs that are a class: how to create it and what to do with it.
classes = {
    "stack": ("Stack", run_structure("push", "pop")),
    "queue": ("Queue", run_structure("enqueue", "dequeue")),
    "linked-list": ("LinkedList", run_linked_list),
    "hash-table": ("HashTable", run_hash_table),
    "lru-cache": ("LruCache", lambda cache, requests: [cache.use(key) for key in requests]),
}


def snake(name):
    return re.sub("[A-Z]", lambda letter: "_" + letter[0].lower(), name)


def lines_inside(program, is_function=False):
    """The lines inside functions. The rest runs when the program is loaded."""
    lines = {line for _, line in dis.findlinestarts(program)} if is_function else set()
    for constant in program.co_consts:
        if hasattr(constant, "co_code"):
            is_class = not constant.co_flags & 2
            lines |= lines_inside(constant, not is_class)
    return lines


def run_lesson(folder, lesson):
    slug = lesson["slug"]
    path = f"{folder}/{slug}.py"
    with open(path) as file:
        source = file.read()
    marks = {}
    for at, line in enumerate(source.split("\n"), 1):
        for mark in re.findall(r"@(\d+)", line.split("#")[-1]) if "# @" in line else []:
            marks.setdefault(int(mark), set()).add(at)
    if slug == "linked-list":
        source = "class LinkedList:\n  head = None\n" + "\n".join("  " + line for line in source.split("\n"))
        marks = {mark: {at + 2 for at in lines} for mark, lines in marks.items()}
    space = {"ListNode": ListNode, "TreeNode": TreeNode}
    program = compile(source, path, "exec")
    exec(program, space)

    results = []
    unused = lines_inside(program)
    for case in lesson["cases"]:
        ran = set()

        def watch(frame, event, _):
            if frame.f_code.co_filename != path:
                return None
            ran.add(frame.f_lineno)
            return watch

        args = [
            arg if not isinstance(arg, dict) else to_tree(arg["tree"]) if "tree" in arg else to_list(arg)
            for arg in case["args"]
        ]
        sys.settrace(watch)
        try:
            if slug in classes:
                name, run = classes[slug]
                setup = args[:1] if slug == "lru-cache" else []
                answer = run(space[name](*setup), *args[len(setup):])
            else:
                answer = space[snake(lesson["name"])](*args)
        finally:
            sys.settrace(None)
        answer = to_data(answer)
        if slug == "topological-sort":
            answer = answer or []
        unused -= ran
        # A highlighted line that never ran points at the wrong place.
        missed = [line for line in case["lines"] if not marks.get(line, set()) & ran]
        results.append({"answer": answer, "missed": missed})
    return {"results": results, "unused": [source.split("\n")[line - 1] for line in sorted(unused)]}


if __name__ == "__main__":
    folder, cases = sys.argv[1:]
    with open(cases) as file:
        lessons = json.load(file)
    print(json.dumps({lesson["slug"]: run_lesson(folder, lesson) for lesson in lessons}))
