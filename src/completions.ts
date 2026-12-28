// Annotated `string` rather than left to inference: without it, TypeScript
// gives the constant a literal type and emits this whole script into
// `dist/completions.d.ts` as one line, so every completion edit lands as a
// thousand-column diff nobody can read.
export const ZSH_COMPLETION: string = `#compdef tack

# A route file lives under the year its route was opened in
# ([STORE-02]): <root>/<year>/routes/<slug>.yaml. Every lookup below globs across
# years, because the year a given slug sits under is not knowable from the name.
_tack_route_file() {
  local -a found
  found=( "\${TACK_HOME:-$HOME/.tack}"/*/routes/"$1".yaml(N) )
  (( \${#found} )) && print -r -- "\${found[1]}"
}

# Any arguments are passed through to compadd, so a caller can attach a suffix
# (\`-S /\` when a route slug is the first half of a <slug>/<tack-id> argument).
_tack_routes() {
  local -a routes
  routes=( "\${TACK_HOME:-$HOME/.tack}"/*/routes/*.yaml(N:t:r) )
  (( \${#routes} )) && compadd "$@" -a routes
}

_tack_repo_names() {
  local repos_file="\${TACK_HOME:-$HOME/.tack}/repos.yaml"
  [[ -f "$repos_file" ]] || return
  local -a names
  names=( \${(f)"$(awk '
    /^[^[:space:]]/ { in_names=0 }
    /^  names:/ { in_names=1; next }
    /^  [^[:space:]]/ { in_names=0 }
    in_names && /^    - / { v=substr($0, 7); gsub(/"/, "", v); print v }
  ' "$repos_file")"} )
  (( \${#names} )) && compadd -a names
}

_tack_tack_ids() {
  local slug="$1"
  local route_file="$(_tack_route_file "$slug")"
  [[ -n "$route_file" ]] || return
  local -a ids descs
  local id summary
  while IFS= read -r line; do
    if [[ "$line" =~ '^  - id: (.+)' ]]; then
      id="\${match[1]}"
    elif [[ -n "$id" && "$line" =~ '^    summary: (.+)' ]]; then
      summary="\${match[1]}"
      ids+=("$id")
      descs+=("$id:$summary")
      id=""
    fi
  done < "$route_file"
  if (( \${#descs} )); then
    _describe 'tack' descs
  elif (( \${#ids} )); then
    compadd -a ids
  fi
}

_tack_link_urls() {
  local slug="$1" tack_id="$2"
  local route_file="$(_tack_route_file "$slug")"
  [[ -n "$route_file" ]] || return
  local -a urls
  urls=( \${(f)"$(awk -v tid="$tack_id" '
    /^  - id: / { in_tack = ($3 == tid) ? 1 : 0; in_links = 0; next }
    in_tack && /^    links:/ { in_links = 1; next }
    in_tack && /^    [a-z_]+:/ { in_links = 0 }
    in_tack && in_links && /^        url: / { v=$2; gsub(/^"|"$/, "", v); print v }
  ' "$route_file")"} )
  (( \${#urls} )) && compadd -a urls
}

_tack_move_src() {
  local cur="\${words[CURRENT]}"

  # slug/ → complete tack IDs only, no trailing slash, no aspect drill-down
  if [[ "$cur" == */* ]]; then
    local slug="\${cur%%/*}"
    local route_file="$(_tack_route_file "$slug")"
    [[ -n "$route_file" ]] || return
    local -a tack_ids tack_descs
    local id summary
    while IFS= read -r line; do
      if [[ "$line" =~ '^  - id: (.+)' ]]; then
        id="\${match[1]}"
      elif [[ -n "$id" && "$line" =~ '^    summary: (.+)' ]]; then
        summary="\${match[1]}"
        tack_ids+=("$slug/$id")
        tack_descs+=("$slug/$id ($summary)")
        id=""
      fi
    done < "$route_file"
    (( \${#tack_ids} )) && compadd -l -d tack_descs -a tack_ids
    return
  fi

  # no slash → route slugs with / suffix to continue typing the tack-id
  local -a slugs
  slugs=( "\${TACK_HOME:-$HOME/.tack}"/*/routes/*.yaml(N:t:r) )
  (( \${#slugs} )) && compadd -S / -q -a slugs
}

_tack_tree_path() {
  local cur="\${words[CURRENT]}"
  local -a parts
  parts=("\${(@s:/:)cur}")
  local nparts=\${#parts}

  # slug/tack-id/ → complete aspects
  if (( nparts >= 3 )) || { (( nparts == 2 )) && [[ "$cur" == */*/  ]]; }; then
    local slug="\${parts[1]}"
    local tack_id="\${parts[2]}"
    local route_file="$(_tack_route_file "$slug")"
    [[ -n "$route_file" ]] || return
    local prefix="$slug/$tack_id/"
    local -a aspects
    # parse which aspects this tack actually has
    local in_tack=0 has_deliverable=0 has_links=0 has_depends=0
    while IFS= read -r line; do
      if [[ "$line" =~ '^  - id: (.+)' ]]; then
        [[ "\${match[1]}" == "$tack_id" ]] && in_tack=1 || { (( in_tack )) && break; }
      elif (( in_tack )); then
        [[ "$line" =~ '^    deliverable:' ]] && has_deliverable=1
        [[ "$line" =~ '^    links:' ]] && has_links=1
        [[ "$line" =~ '^    depends_on:' ]] && has_depends=1
      fi
    done < "$route_file"
    (( has_deliverable )) && aspects+=("\${prefix}deliverable")
    (( has_links )) && aspects+=("\${prefix}links")
    (( has_depends )) && aspects+=("\${prefix}depends_on")
    (( \${#aspects} )) && compadd -Q -a aspects
    return
  fi

  # slug/ → complete tack IDs
  if [[ "$cur" == */* ]]; then
    local slug="\${cur%%/*}"
    local route_file="$(_tack_route_file "$slug")"
    [[ -n "$route_file" ]] || return
    local -a tack_ids tack_descs
    local id summary
    while IFS= read -r line; do
      if [[ "$line" =~ '^  - id: (.+)' ]]; then
        id="\${match[1]}"
      elif [[ -n "$id" && "$line" =~ '^    summary: (.+)' ]]; then
        summary="\${match[1]}"
        tack_ids+=("$slug/$id")
        tack_descs+=("$slug/$id ($summary)")
        id=""
      fi
    done < "$route_file"
    (( \${#tack_ids} )) && compadd -S / -q -l -d tack_descs -a tack_ids
    return
  fi

  # no slash → complete route slugs
  local -a routes slugs descs
  local slug route_file open total
  routes=( "\${TACK_HOME:-$HOME/.tack}"/*/routes/*.yaml(N:t:r) )
  for slug in "\${routes[@]}"; do
    route_file="$(_tack_route_file "$slug")"
    total=\$(grep -c '^  - id: ' "$route_file" 2>/dev/null || echo 0)
    open=\$(awk '/^  - id:/{t=1} t && /^    status:/{if(\$2!="done" && \$2!="dropped")c++; t=0} END{print c+0}' "$route_file")
    slugs+=("$slug")
    descs+=("$slug ($open open / $total total)")
  done
  (( \${#slugs} )) && compadd -S / -q -l -d descs -a slugs
}

_tack() {
  local -a commands
  commands=(
    'init:Create a new route'
    'status:Show route status'
    'list:List all routes'
    'recent:List recently updated routes'
    'tree:Browse routes and tacks'
    'add:Add a tack to a route'
    'start:Start working on a tack'
    'done:Mark a tack as done'
    'drop:Drop a tack (mark as dropped, keep in file)'
    'reconcile:Close tacks whose change request has merged'
    'serve:Serve route documents on 127.0.0.1'
    'remove:Delete a tack from a route'
    'edit:Edit a tack summary'
    'merge:Merge a tack into another'
    'move:Move a tack to another route'
    'merge-routes:Consolidate whole routes into one'
    'deliverable:Set a deliverable on a tack'
    'depends:Add or remove a tack dependency'
    'link:Add a link to a tack'
    'session:Record a session'
    'sessions:List sessions, live or ended'
    'find:Find the tack that owns a URL'
    'doctor:Report route files that will not load'
    'repo:Look up a repo remote by name'
    'rm:Delete a route'
    'rename:Rename a route'
    'group:Set, change, or clear a route group'
    'title:Set, show, or clear a route title'
    'describe:Set, show, or clear a route description'
    'export:Dump a backup to stdout (routes + repos)'
    'import:Merge or restore a backup'
    'install-cli:Drop a tack wrapper on PATH'
    'completions:Install or print the shell completion script'
    'prompt:Print the zsh prompt integration'
    'help:Show usage'
  )

  if (( CURRENT == 2 )); then
    _describe 'command' commands
    return
  fi

  local command="\${words[2]}"

  case "$command" in
    init)
      # tack init <slug> [--group <slug>] [--no-session]
      case "$CURRENT" in
        3) _message 'slug' ;;
        *) _arguments '--group[Group slug]:group:_tack_routes' '(-s --no-session)'{-s,--no-session}'[Leave the Claude session unattributed]' ;;
      esac
      ;;
    status)
      # tack status [slug] [--json] [--all]
      # tack status set <slug> <tack-id> <status>
      case "$CURRENT" in
        3) local -a subcmds; subcmds=('set:Set a tack status with no guards'); _describe 'subcommand' subcmds; _tack_routes; _arguments '--json[Output JSON]' '--all[Include dropped tacks]' ;;
        4)
          if [[ "\${words[3]}" == "set" ]]; then
            _tack_routes
          else
            _arguments '--json[Output JSON]' '--all[Include dropped tacks]'
          fi
          ;;
        5)
          if [[ "\${words[3]}" == "set" ]]; then
            _tack_tack_ids "\${words[4]}"
          fi
          ;;
        6)
          if [[ "\${words[3]}" == "set" ]]; then
            compadd pending in_progress done blocked dropped
          fi
          ;;
        *) _arguments '--json[Output JSON]' '--all[Include dropped tacks]' ;;
      esac
      ;;
    list)
      # tack list [--json]
      _arguments '--json[Output JSON]'
      ;;
    tree)
      # tack tree [path] [-d <depth>] [--json]
      case "$CURRENT" in
        3) _tack_tree_path; _arguments '-d[Expansion depth (1-3)]:depth:(1 2 3)' '--depth[Expansion depth (1-3)]:depth:(1 2 3)' '--json[Output JSON]' ;;
        *) _arguments '-d[Expansion depth (1-3)]:depth:(1 2 3)' '--depth[Expansion depth (1-3)]:depth:(1 2 3)' '--json[Output JSON]' ;;
      esac
      ;;
    recent)
      # tack recent [--count <n>] [--since <date>] [--json]
      _arguments '--count[Max routes]:count' '--since[Updated since date]:since' '--json[Output JSON]'
      ;;
    add)
      # tack add <slug> <summary> [--depends-on <id,...>] [--deliverable <url>] [--link "label,url"]...
      case "$CURRENT" in
        3) _tack_routes ;;
        4) _message 'summary' ;;
        *) _arguments \
             '--depends-on[Comma-separated tack IDs]:depends' \
             '--done[Create the tack already done]' \
             '--date[Backfill done_at]:date:' \
             '--deliverable[Set deliverable URL on creation]:url:' \
             '*--link[Attach a link (label,url); repeatable]:link:' \
             '(-s --no-session)'{-s,--no-session}'[Leave the Claude session unattributed]' ;;
      esac
      ;;
    start|done|drop)
      # tack {start|done|drop} <slug> <tack-id>
      case "$CURRENT" in
        3) _tack_routes ;;
        4) _tack_tack_ids "\${words[3]}" ;;
      esac
      ;;
    serve)
      # tack serve [install|uninstall|status] [--port <n>]
      case "$CURRENT" in
        3) local -a subcmds; subcmds=('install:Install the supervised server' 'uninstall:Remove it' 'status:Report installed and running state'); _describe 'subcommand' subcmds; _arguments '--port[Port to bind]:port:' ;;
        *) _arguments '--port[Port to bind]:port:' ;;
      esac
      ;;
    reconcile)
      # tack reconcile [slug] [--dry-run]
      case "$CURRENT" in
        3) _tack_routes; _arguments '--dry-run[Report what would close without writing]' ;;
        *) _arguments '--dry-run[Report what would close without writing]' ;;
      esac
      ;;
    remove)
      # tack remove <slug> <tack-id> [--force]
      case "$CURRENT" in
        3) _tack_routes ;;
        4) _tack_tack_ids "\${words[3]}" ;;
        *) _arguments '--force[Strip dependent references]' ;;
      esac
      ;;
    edit)
      # tack edit <slug> <tack-id> <summary>
      case "$CURRENT" in
        3) _tack_routes ;;
        4) _tack_tack_ids "\${words[3]}" ;;
        5) _message 'summary' ;;
      esac
      ;;
    merge)
      # tack merge <slug> <source-id> <target-id>
      case "$CURRENT" in
        3) _tack_routes ;;
        4) _tack_tack_ids "\${words[3]}" ;;
        5) _tack_tack_ids "\${words[3]}" ;;
      esac
      ;;
    move)
      # tack move <src-slug>/<tack-id> <dst-slug> [--include-dependents]
      case "$CURRENT" in
        3) _tack_move_src ;;
        4) _tack_routes ;;
        *) _arguments '--include-dependents[Move dependents too]' ;;
      esac
      ;;
    merge-routes)
      # tack merge-routes <new-slug> <src-slug>... [--group <slug>] [--created-at <date>]
      case "$CURRENT" in
        3) _message 'new-slug' ;;
        *) _alternative 'routes:source route:_tack_routes' \
             'flags:flag:((--group\:"Set the group on the new route" --created-at\:"Backdate created_at (YYYY-MM-DD)"))' ;;
      esac
      ;;
    deliverable)
      # tack deliverable <slug> <tack-id> <url> [--label <text>] [--force]
      # tack deliverable rm <slug> <tack-id> [--to-link]
      if [[ "\${words[3]}" == "rm" ]]; then
        case "$CURRENT" in
          3) _tack_routes ;;
          4) _tack_routes ;;
          5) _tack_tack_ids "\${words[4]}" ;;
          *) _arguments '--to-link[Demote the deliverable into links]' ;;
        esac
      else
        case "$CURRENT" in
          3) _alternative 'subcommands:subcommand:((rm\:"clear or demote the deliverable"))' 'routes:route:_tack_routes' ;;
          4) _tack_tack_ids "\${words[3]}" ;;
          5) _message 'url' ;;
          *) _arguments '--label[Override the derived label]:label:' '--force[Overwrite existing deliverable]' ;;
        esac
      fi
      ;;
    link)
      # tack link {add|rm} ...
      case "$CURRENT" in
        3) local -a subcmds; subcmds=('add:Add a link' 'rm:Remove a link'); _describe 'subcommand' subcmds ;;
        4) _tack_routes ;;
        5) _tack_tack_ids "\${words[4]}" ;;
        *)
          case "\${words[3]}" in
            add)
              # tack link add <slug> <tack-id> <label> <url>
              case "$CURRENT" in
                6) _message 'label' ;;
                7) _message 'url' ;;
              esac
              ;;
            rm)
              # tack link rm <slug> <tack-id> <url>
              case "$CURRENT" in
                6) _tack_link_urls "\${words[4]}" "\${words[5]}" ;;
              esac
              ;;
          esac
          ;;
      esac
      ;;
    depends)
      # tack depends {add|rm} <slug> <tack-id> <dep-id>
      # <dep-id> takes a bare t<N> in this route, or <slug>/t<N> in another —
      # once a slug and slash are typed, complete tack ids from that route.
      case "$CURRENT" in
        3) local -a subcmds; subcmds=('add:Add a dependency' 'rm:Remove a dependency'); _describe 'subcommand' subcmds ;;
        4) _tack_routes ;;
        5) _tack_tack_ids "\${words[4]}" ;;
        6)
          if [[ "$PREFIX" == */* ]]; then
            local dep_route="\${PREFIX%%/*}"
            compset -P '*/'
            _tack_tack_ids "$dep_route"
          else
            _tack_tack_ids "\${words[4]}"
            _tack_routes -S /
          fi
          ;;
      esac
      ;;
    rename)
      # tack rename <old-slug> <new-slug>
      case "$CURRENT" in
        3) _tack_routes ;;
        4) _message 'new-slug' ;;
      esac
      ;;
    group)
      # tack group <slug> [<group>] [--clear]
      case "$CURRENT" in
        3) _tack_routes ;;
        *) _arguments '--clear[Remove the route group]' ;;
      esac
      ;;
    title)
      # tack title <slug> [<text>] [--clear]
      case "$CURRENT" in
        3) _tack_routes ;;
        4) _message 'title text' ;;
        *) _arguments '--clear[Remove the route title]' ;;
      esac
      ;;
    describe)
      # tack describe <slug> [<text>] [--file <path>] [--clear]
      case "$CURRENT" in
        3) _tack_routes ;;
        4) _message 'description text' ;;
        *)
          if [[ "\${words[CURRENT-1]}" == "--file" ]]; then
            _files
          else
            _arguments '--file[Read the description from a file (- for stdin)]:file:_files' '--clear[Remove the route description]'
          fi
          ;;
      esac
      ;;
    session)
      # tack session <slug> <session-id> [--tack <tack-id>] | end <slug> <session-id>
      case "$CURRENT" in
        3) _alternative 'subcommands:subcommand:((end\:"stamp the session finished"))' 'routes:route:_tack_routes' ;;
        4)
          if [[ "\${words[3]}" == "end" ]]; then
            _tack_routes
          else
            _message 'session-id'
          fi
          ;;
        5)
          if [[ "\${words[3]}" == "end" ]]; then
            _message 'session-id'
          fi
          ;;
        *)
          if [[ "\${words[CURRENT-1]}" == "--tack" ]]; then
            _tack_tack_ids "\${words[3]}"
          else
            _arguments '--tack[Bind the session to a tack]:tack-id:'
          fi
          ;;
      esac
      ;;
    repo)
      # tack repo [<partial>] [--json] | prune | rm <match> | label [<path>|<key>] [--json]
      case "$CURRENT" in
        3) _alternative 'subcommands:subcommand:((prune\:"drop stale locals" rebuild\:"backfill from routes" rm\:"remove a repo" label\:"print the shortest unique label"))' 'repos:repo:_tack_repo_names' 'options:option:((--json\:"emit JSON"))' ;;
        4)
          case "\${words[3]}" in
            rm) _tack_repo_names ;;
            label) _alternative 'dirs:checkout:_files -/' 'options:option:((--json\:"emit JSON"))' ;;
          esac
          ;;
      esac
      ;;
    rm)
      # tack rm <slug> [--force]
      case "$CURRENT" in
        3) _tack_routes ;;
        *) _arguments '--force[Skip confirmation]' ;;
      esac
      ;;
    find)
      # tack find --url <url> [--json] | tack find --path [<dir>] [--json]
      _arguments \
        '--url[Find tacks referencing a URL]:url:' \
        '--path[Find routes covering a repo checkout]:dir:_files -/' \
        '--json[Output JSON]'
      ;;
    doctor)
      # tack doctor [--json]
      _alternative 'options:option:((--json\:"emit JSON"))'
      ;;

    export)
      # tack export [--out-file <path>] [--compress]
      _arguments '--out-file[Write to a file instead of stdout]:file:_files' '--compress[Gzip the output]'
      ;;
    import)
      # tack import <file> [--merge|--replace] [--dry-run]
      case "$CURRENT" in
        3) _files ;;
        *) _arguments '--merge[Combine with local store (default)]' '--replace[Restore this machine wholesale]' '--dry-run[Preview without writing]' ;;
      esac
      ;;
    install-cli)
      # tack install-cli [--dir <path>] [--prompt]
      _arguments '--dir[Install directory (default ~/.local/bin)]:dir:_files -/' '--prompt[Install the prompt integration]'
      ;;
    prompt)
      # tack prompt zsh
      case "$CURRENT" in
        3) compadd zsh ;;
      esac
      ;;
    completions)
      # tack completions <shell> [--print]
      case "$CURRENT" in
        3) compadd zsh ;;
        4) compadd -- --print ;;
      esac
      ;;
  esac
}

_tack "$@"
`;
