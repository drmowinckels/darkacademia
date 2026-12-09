#!/usr/bin/env bash
# Pins the two halves of the publication pipeline against known-good fixtures.
#
#   parsertest    assets/parser-fixture.bib only. Synthetic and deliberately awkward:
#                 quoted values, three levels of brace nesting, \emph markup, LaTeX
#                 accents, a @string line, a @comment entry, month names, a bare
#                 numeric year, a biblatex date with no year field, and a DOI written
#                 as a full URL.
#
#   openalextest  the same .bib plus assets/openalex-fixture.json, a recorded API
#                 response read from disk. Covers the OpenAlex normaliser (type
#                 mapping, a work with no venue, abstract reconstruction from the
#                 inverted index) and the merge between the two sources: one recorded
#                 work shares a DOI with a .bib entry, so the curated entry must win
#                 on title and venue while picking up the citation count and
#                 open-access flag.
#
# Both are kept separate from the demo bibliography so neither constrains the other.
#
# Output goes OUTSIDE exampleSite on purpose: anything written inside it is seen by a
# running `hugo server`, which rebuilds, which writes more files, which the watcher
# sees again.
set -euo pipefail

cd "$(dirname "$0")/.."
status=0

check() {
  local env="$1" expected="$2"
  local out="$PWD/.test-build/$env"
  hugo --source exampleSite --environment "$env" --quiet \
    --destination "$out" --cleanDestinationDir

  if diff -u "$expected" "$out/publications/index.json"; then
    echo "PASS  $env"
  else
    echo "FAIL  $env differs from $expected" >&2
    echo "      If the change is intended, run:" >&2
    echo "      cp $out/publications/index.json $expected" >&2
    status=1
  fi
}

check parsertest tools/expected-publications.json
check openalextest tools/expected-openalex.json
exit $status
