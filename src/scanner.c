#include "tree_sitter/parser.h"

// Scans the contents of `<script>` and `<style>` tags as raw text, as the
// HEEx compiler does (Phoenix.LiveView.TagEngine.Tokenizer reads them up to
// the closing tag without parsing tags or `{...}` interpolation).
//
// EEx is handled before the HEEx tokenizer, so `<%` directives and comments
// still work inside these tags: the raw text also stops there, and the
// grammar parses them as usual.

enum TokenType {
  SCRIPT_RAW_TEXT,
  STYLE_RAW_TEXT,
};

void *tree_sitter_heex_external_scanner_create(void) { return NULL; }

void tree_sitter_heex_external_scanner_destroy(void *payload) {}

unsigned tree_sitter_heex_external_scanner_serialize(void *payload,
                                                     char *buffer) {
  return 0;
}

void tree_sitter_heex_external_scanner_deserialize(void *payload,
                                                   const char *buffer,
                                                   unsigned length) {}

// Consumes text up to (not including) `</` + `tag_name`, `<%`, or the end of
// the input. Returns whether any text was consumed.
static bool scan_raw_text(TSLexer *lexer, const char *tag_name) {
  bool has_content = false;

  while (!lexer->eof(lexer)) {
    if (lexer->lookahead != '<') {
      lexer->advance(lexer, false);
      has_content = true;
      lexer->mark_end(lexer);
      continue;
    }

    // Look past `<` without including it in the token yet.
    lexer->advance(lexer, false);

    if (lexer->lookahead == '%') {
      return has_content;
    }

    if (lexer->lookahead == '/') {
      lexer->advance(lexer, false);
      const char *expected = tag_name;
      while (*expected && lexer->lookahead == *expected) {
        lexer->advance(lexer, false);
        expected++;
      }
      if (*expected == '\0') {
        return has_content;
      }
    }

    // Not the end of the raw text: what we looked at is content.
    has_content = true;
    lexer->mark_end(lexer);
  }

  return has_content;
}

bool tree_sitter_heex_external_scanner_scan(void *payload, TSLexer *lexer,
                                            const bool *valid_symbols) {
  // Both are only valid at once during error recovery: don't guess then.
  if (valid_symbols[SCRIPT_RAW_TEXT] && valid_symbols[STYLE_RAW_TEXT]) {
    return false;
  }

  if (valid_symbols[SCRIPT_RAW_TEXT]) {
    lexer->result_symbol = SCRIPT_RAW_TEXT;
    return scan_raw_text(lexer, "script");
  }

  if (valid_symbols[STYLE_RAW_TEXT]) {
    lexer->result_symbol = STYLE_RAW_TEXT;
    return scan_raw_text(lexer, "style");
  }

  return false;
}
