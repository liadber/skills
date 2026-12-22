#!/usr/bin/env bash
# Watches one thread and exits, with a one-line reason, when the thread is stuck
# and can't report it.
#
#   watchdog.sh <thread id or name> [seconds between checks]
#
# Stuck means waiting at a prompt, blocked before it ever started working,
# failed, stopped, or no longer listed. A thread that ended its turn has already
# reported, so the watchdog keeps watching through that.

thread="$1"
pause="${2:-30}"
[ -n "$thread" ] || { echo "usage: watchdog.sh <thread id or name> [seconds]" >&2; exit 2; }

# One line per session: id, sessionId, name, state, status, waitingFor.
rows() {
  awk '
    function emit(d,   f, n, i, line) {
      if (!((d, "state") in val)) return
      n = split("id sessionId name state status waitingFor", f, " ")
      line = ""
      for (i = 1; i <= n; i++) line = line (i > 1 ? "\t" : "") (((d, f[i]) in val) ? val[d, f[i]] : "-")
      print line
    }
    function forget(d,   k) { for (k in val) if (index(k, d SUBSEP) == 1) delete val[k] }
    { text = text $0 }
    END {
      depth = 0; inside = 0
      for (i = 1; i <= length(text); i++) {
        c = substr(text, i, 1)
        if (inside) {
          if (c == "\\") { i++; continue }
          if (c != "\"") { str = str c; continue }
          inside = 0
          if (want[depth] == "key") key[depth] = str
          else if (want[depth] == "value") val[depth, key[depth]] = str
          continue
        }
        if (c == "\"") { inside = 1; str = "" }
        else if (c == "{") { depth++; want[depth] = "key"; forget(depth) }
        else if (c == "[") { depth++; want[depth] = "" }
        else if (c == "}") { emit(depth); forget(depth); depth-- }
        else if (c == "]") depth--
        else if (c == ":" && want[depth] == "key") want[depth] = "value"
        else if (c == "," && want[depth] == "value") want[depth] = "key"
      }
    }'
}

worked=0
failures=0
tab=$(printf '\t')

while :; do
  if ! listing=$(claude agents --json --all 2>/dev/null); then
    failures=$((failures + 1))
    [ "$failures" -lt 5 ] || { echo "watchdog for $thread: 'claude agents --json --all' keeps failing"; exit 2; }
    sleep "$pause"; continue
  fi
  failures=0

  found=0
  while IFS="$tab" read -r id session name state status waiting; do
    case "$thread" in "$id"|"$session"|"$name") ;; *) continue ;; esac
    found=1; break
  done <<LISTING
$(printf '%s' "$listing" | rows)
LISTING

  if [ "$found" = 0 ]; then
    echo "thread $thread is no longer listed by 'claude agents --json --all'"; exit 0
  fi
  [ "$waiting" = "-" ] && waiting="" || waiting=" ($waiting)"

  if [ "$status" = "waiting" ]; then
    echo "thread $name is waiting for the user$waiting: claude attach $id"; exit 0
  fi
  # A thread that ended a turn has worked, even if this watchdog started after it did.
  [ "$status" = "idle" ] && worked=1
  case "$state" in
    failed|stopped) echo "thread $name $state: claude logs $id"; exit 0 ;;
    working) worked=1 ;;
    blocked) [ "$worked" = 1 ] || { echo "thread $name was blocked before it started working$waiting: claude attach $id"; exit 0; } ;;
  esac
  sleep "$pause"
done
