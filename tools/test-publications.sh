#!/usr/bin/env bash
# Checks the BibTeX parser against a known-good fixture.
#
# The fixture (exampleSite/assets/parser-fixture.bib) is synthetic and deliberately
# awkward: quoted values, three levels of brace nesting, \emph markup, LaTeX accents,
# a @string line, a @comment entry, month names, a bare numeric year, a biblatex date
# with no year field, and a DOI written as a full URL. It is kept separate from the
# demo site's real bibliography so neither constrains the other, and is selected by the
# "parsertest" config environment.
set -euo pipefail

cd "$(dirname "$0")/.."

hugo --source exampleSite --environment parsertest --quiet \
  --destination public-test --cleanDestinationDir

if diff -u tools/expected-publications.json exampleSite/public-test/publications/index.json; then
  echo "PASS  publication parsing matches the fixture"
else
  echo "FAIL  parsed publications differ from tools/expected-publications.json" >&2
  echo "      If the change is intended, run:" >&2
  echo "      cp exampleSite/public-test/publications/index.json tools/expected-publications.json" >&2
  exit 1
fi
