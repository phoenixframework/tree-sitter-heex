# Changelog

## Unreleased

- Parse the contents of `<script>` and `<style>` tags as `raw_text`, like the HEEx compiler, so `{` and `<` in JavaScript and CSS are no longer parsed as expressions or tags. This adds an external scanner (`src/scanner.c`)
- Inject JavaScript and CSS into the `raw_text` of `<script>` and `<style>` tags
- Support the `:type` HEEx special attribute (colocated hooks, JS and CSS)

## 0.9.0

- Add new nodes to support HTML entities (e.g. `&amp;`, `&lbrace;`, `&rbrace;`)
- Add injection queries for `<style>`/`<script>` tags and `style`/`onEVENT` attributes
- Support `:key` HEEx special attributes on tags, components, and slots
- Support all reserved do-end keywords as partial expression values

## 0.8.1

- Fix edge cases where expression includes delimiters

## 0.8.0

- Update tree-sitter requirement. The Rust crate now depends on tree-sitter-language

## 0.7.0
- Support HEEx expressions `{...}` within the body of a tag, thanks @kevinschweikert and @jonatanklosko!
- Support NEEx template highlighting, thanks @bcardarella!
- Separate ending expressions from beginning/middle expressions, thanks @the-mikedavis and @dvic!
- Enable query constants for Rust projects, thanks @knoebber!
- Documentation fixes, thanks @the-mikedavis!
- Remove unnecessary conflicts from grammar, thanks @amaanq!
- Dependency updates, thanks @SomeoneToIgnore!
- Add MIT license

## 0.6.0
- Support `:if` HEEx special attributes on tags, components, and slots
- Upgrade to tree-sitter-cli 0.20.7
- Upgrade to nan 2.16.0
- Upgrade to prettier 2.7.1

## 0.5.0
- Add new nodes to support HEEx special attributes `:let`, `:for`, and `:stream`
- Support self-closing HEEx slots
- Support hyphens in HTML tag names
- Update README
- Add prettier code formatter

## 0.4.1
- Add package.json metadata required to integrate with tree-sitter-elixir
- Update tree-sitter-cli and regenerate parser

## 0.4.0

- Add new nodes to support HEEx slots
- Fix: allow for empty comments
- Update highlights to match those in nvim-treesitter
- Update README

## 0.3.1

- Upgrade to tree-sitter-cli 0.20.4

## 0.3.0

- Add highlight queries, thanks @the-mikedavis!
- Add injection queries, thanks @the-mikedavis!
- Add `partial_expression_value` node to support multi-clause directives, thanks @the-mikedavis!
- Add support for multi-line EEx comments, thanks @the-mikedavis!
- Add support for HTML comments, thanks @the-mikedavis!

## 0.2.1

- Bugfix: allow brackets in `expression_value` nodes, thanks @the-mikedavis!

## 0.2.0

- Add missing `doctype` node
- Simplify comments definition by removing redundant choice calls

## 0.1.0

- Initial release
