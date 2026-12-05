#!/usr/bin/env zsh

emulate -L zsh
setopt errexit nounset pipefail extendedglob

source "${0:A:h}/util/say.zsh"

typeset -r shhhhhh_root_dir="${0:A:h:h}"
typeset -r conformance_dir="${shhhhhh_root_dir}/conformance-tests"
typeset -r required_node_version="24.12.0"

if ! command -v node >/dev/null 2>&1; then
  say_error "node is required to generate conformance tests." >&2
  exit 1
fi

typeset current_node_version
current_node_version="$(node --version | sed 's/^v//')"

autoload -Uz is-at-least
if ! is-at-least "${required_node_version}" "${current_node_version}"; then
  say_error "Node.js version ${current_node_version} is less than required ${required_node_version}." >&2
  exit 1
fi

if [[ ! -d "${conformance_dir}/node_modules/typescript" ]]; then
  typeset -a npm_install_args=(
    "npm"
    "--prefix"
    "${conformance_dir}"
    "ci"
    "--fund=false"
    "--audit=false"
  )
  if [[ ! -f "${conformance_dir}/package-lock.json" ]]; then
    npm_install_args=(
      "npm"
      "--prefix"
      "${conformance_dir}"
      "install"
      "--fund=false"
      "--audit=false"
    )
  fi
  say_args "${npm_install_args[@]}"
  "${npm_install_args[@]}"
fi

say "==> Type-checking conformance tests..."
typeset -a tsc_args=(
  "npm"
  "--prefix"
  "${conformance_dir}"
  "run"
  "typecheck"
)
say_args "${tsc_args[@]}"
"${tsc_args[@]}"

say "==> Generating native iOS and Android conformance tests..."
typeset -a gen_args=(
  "node"
  "${conformance_dir}/src/codegen/generate.ts"
)
say_args "${gen_args[@]}"
"${gen_args[@]}"

say "==> Conformance tests successfully generated for iOS and Android!"
