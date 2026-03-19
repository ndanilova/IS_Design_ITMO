def decide_actions(level):
    actions = []

    if level == "critical":
        actions = ["alarm", "lock_doors", "notify"]
    elif level == "high":
        actions = ["notify"]
    else:
        actions = ["log"]

    return actions