// A tag whose contents are raw text: `<name ...>raw text</name>`, or the
// self-closing `<name ... />`. `startTag` and `selfClosingTag` are rules
// built by `rawTextStartTag`, aliased so the tree matches other tags.
function rawTextTag($, rawText, startTag, selfClosingTag) {
  return choice(
    seq(
      alias(startTag, $.start_tag),
      repeat(choice(alias(rawText, $.raw_text), $.directive, $.comment)),
      $.end_tag
    ),
    alias(selfClosingTag, $.self_closing_tag)
  );
}

function rawTextStartTag($, name, close) {
  return seq(
    "<",
    alias(name, $.tag_name),
    repeat(choice($.attribute, $.expression, $.special_attribute)),
    close
  );
}

module.exports = grammar({
  name: "heex",

  // The contents of `<script>` and `<style>` tags, up to the closing tag or an
  // EEx directive (see src/scanner.c).
  externals: ($) => [$._script_raw_text, $._style_raw_text],

  rules: {
    fragment: ($) => repeat($._node),

    _node: ($) =>
      choice(
        $.doctype,
        $.tag,
        $.component,
        $.entity,
        $.text,
        $.comment,
        $.directive,
        $.expression
      ),

    doctype: ($) => seq("<!", "DOCTYPE", "html", ">"),

    tag: ($) =>
      choice(
        seq($.start_tag, repeat($._node), $.end_tag),
        $.self_closing_tag,
        $._script_tag,
        $._style_tag
      ),

    // Like the HEEx compiler, `<script>` and `<style>` contents are raw text:
    // no tags or `{...}` expressions, only EEx directives and comments.
    _script_tag: ($) =>
      rawTextTag(
        $,
        $._script_raw_text,
        $._script_start_tag,
        $._script_self_closing_tag
      ),
    _script_start_tag: ($) => rawTextStartTag($, "script", ">"),
    _script_self_closing_tag: ($) => rawTextStartTag($, "script", "/>"),

    _style_tag: ($) =>
      rawTextTag(
        $,
        $._style_raw_text,
        $._style_start_tag,
        $._style_self_closing_tag
      ),
    _style_start_tag: ($) => rawTextStartTag($, "style", ">"),
    _style_self_closing_tag: ($) => rawTextStartTag($, "style", "/>"),

    component: ($) =>
      choice(
        seq(
          $.start_component,
          repeat(choice($._node, $.slot)),
          $.end_component
        ),
        $.self_closing_component
      ),

    slot: ($) =>
      choice(
        seq($.start_slot, repeat($._node), $.end_slot),
        $.self_closing_slot
      ),

    start_tag: ($) =>
      seq(
        "<",
        $.tag_name,
        repeat(choice($.attribute, $.expression, $.special_attribute)),
        ">"
      ),

    end_tag: ($) => seq("</", $.tag_name, ">"),

    self_closing_tag: ($) =>
      seq(
        "<",
        $.tag_name,
        repeat(choice($.attribute, $.expression, $.special_attribute)),
        "/>"
      ),

    start_component: ($) =>
      seq(
        "<",
        $.component_name,
        repeat(choice($.attribute, $.expression, $.special_attribute)),
        ">"
      ),

    end_component: ($) => seq("</", $.component_name, ">"),

    self_closing_component: ($) =>
      seq(
        "<",
        $.component_name,
        repeat(choice($.attribute, $.expression, $.special_attribute)),
        "/>"
      ),

    start_slot: ($) =>
      seq(
        "<:",
        alias($.tag_name, $.slot_name),
        repeat(choice($.attribute, $.expression, $.special_attribute)),
        ">"
      ),

    end_slot: ($) => seq("</:", alias($.tag_name, $.slot_name), ">"),

    self_closing_slot: ($) =>
      seq(
        "<:",
        alias($.tag_name, $.slot_name),
        repeat(choice($.attribute, $.expression, $.special_attribute)),
        "/>"
      ),

    expression: ($) =>
      seq(
        "{",
        prec.left(
          seq(alias(repeat($._expression_value), $.expression_value), "}")
        )
      ),

    _expression_value: ($) =>
      // Note that we alias "{" and "}", so they are not targetted by
      // delimiter highlight queries.
      choice(
        /[^{}]+/,
        seq(
          alias("{", "left"),
          repeat($._expression_value),
          alias("}", "right")
        )
      ),

    special_attribute: ($) => seq($.special_attribute_name, "=", $.expression),

    special_attribute_name: ($) =>
      choice(":let", ":for", ":key", ":stream", ":if", ":type"),

    attribute: ($) =>
      seq(
        $.attribute_name,
        optional(
          seq(
            "=",
            choice($.quoted_attribute_value, $.attribute_value, $.expression)
          )
        )
      ),

    attribute_value: ($) => /[^<>{}"'=\s]+/,

    quoted_attribute_value: ($) =>
      choice(
        seq("'", optional(alias(/[^']+/, $.attribute_value)), "'"),
        seq('"', optional(alias(/[^"]+/, $.attribute_value)), '"')
      ),

    directive: ($) =>
      seq(
        choice("<%", "<%=", "<%%", "<%%="),
        prec.left(
          seq(
            choice(
              $.partial_expression_value,
              $.ending_expression_value,
              $.expression_value
            ),
            "%>"
          )
        )
      ),

    comment: ($) => choice($._html_comment, $._bang_comment, $._hash_comment),

    _html_comment: ($) => seq("<!--", prec.left(seq(repeat(/[^-]+|-/), "-->"))),

    _bang_comment: ($) =>
      seq("<%!--", prec.left(seq(repeat(/[^-]+|-/), "--%>"))),

    _hash_comment: ($) => seq("<%#", prec.left(seq(repeat($._code), "%>"))),

    expression_value: ($) => repeat1($._code),

    partial_expression_value: ($) =>
      seq(
        repeat($._code),
        choice("do", "catch", "rescue", "after", "else", "->"),
        optional(seq("#", repeat($._code)))
      ),

    ending_expression_value: ($) => seq(/end[\)\]\}]*/, repeat($._code)),

    component_name: ($) =>
      choice(seq(optional($.module), seq(".", $.function)), $.module),

    module: ($) => /([A-Z][^\-<>{}!"'/=\s\.]*)(\.[A-Z][^\-<>{}!"'/=\s\.]*)*/,

    function: ($) => /[a-z][^\-<>{}!"'/=\s\.]*/,

    _code: ($) => /[^%\s]+|[%\s]/,

    tag_name: ($) => /[a-z]+[^<>{}!"'/=\s]*/,

    attribute_name: ($) => token(prec(-1, /[^:<>{}"'/=\s][^<>{}"'/=\s]*/)),

    text: ($) => /[^<>{}&\s]([^<>{}&]*[^<>{}&\s])?/,

    entity: ($) => /&(#([xX][0-9a-fA-F]{1,6}|[0-9]{1,5})|[A-Za-z]{1,30});?/,
  },
});
