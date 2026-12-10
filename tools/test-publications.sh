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
# The demo site deliberately leaves the projects section untranslated, so the menu's
# partial-translation fallback actually executes and can be asserted.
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

  local ok=0
  diff -u "$expected" "$out/publications/index.json" || ok=1

  # The RIS export had 51 lines of type mapping and page splitting with nothing
  # asserting it; this also pins funcs/name-last-first.html, whose only caller is the
  # AU lines, and the OpenAlex abstract reconstruction, which reaches the AB field.
  diff -u "${expected%.json}.ris" "$out/publications/publications.ris" || ok=1

  # The nav behaviours were all mutation-green before these two greps existed.
  grep -q 'nav-parent is-active' "$out/publications/index.html" \
    || { echo "FAIL  $env: parent menu entry not marked active on a child page" >&2; ok=1; }
  grep -q 'hreflang="en"' "$out/fr/index.html" \
    || { echo "FAIL  $env: untranslated section did not fall back with hreflang" >&2; ok=1; }

  if [ "$ok" = 0 ]; then
    echo "PASS  $env"
  else
    echo "FAIL  $env differs from $expected" >&2
    echo "      If the change is intended, run:" >&2
    echo "      cp $out/publications/index.json $expected" >&2
    echo "      cp $out/publications/publications.ris ${expected%.json}.ris" >&2
    status=1
  fi
}

check parsertest tools/expected-publications.json
check openalextest tools/expected-openalex.json
exit $status
