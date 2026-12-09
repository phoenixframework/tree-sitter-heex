; Directives are standalone tags like '<%= @x %>'
;
; partial_expression_values are elixir code that is part of an expression that
; spans multiple directive nodes, so they must be combined. For example:
;     <%= if true do %>
;       <p>hello, tree-sitter!</p>
;     <% end %>
((directive
  [
    (partial_expression_value)
    (ending_expression_value)
  ] @injection.content)
  (#set! injection.language "elixir")
  (#set! injection.include-children)
  (#set! injection.combined))

; Regular expression_values do not need to be combined
((directive
  (expression_value) @injection.content)
  (#set! injection.language "elixir"))

; Expressions live within HTML tags, and do not need to be combined
;     <link href={ Routes.static_path(..) } />
; Note that we include children, because expression_value may consist
; of multiple nodes, when the value contains { and }
((expression
  (expression_value) @injection.content)
  (#set! injection.language "elixir")
  (#set! injection.include-children))

; Syntax highlight for style tags. Their contents are raw text, split only by
; EEx directives and comments.
((tag
  (start_tag
    (tag_name) @_tag_name)
  (raw_text) @injection.content)
  (#eq? @_tag_name "style")
  (#set! injection.language "css"))

; Sytanx highlight for style attributes
(attribute
  (attribute_name) @_attribute_name
  (quoted_attribute_value
    (attribute_value) @injection.content)
  (#eq? @_attribute_name "style")
  (#set! injection.language "css"))

; Syntax highlight for script tags. Their contents are raw text, split only by
; EEx directives and comments.
((tag
  (start_tag
    (tag_name) @_tag_name)
  (raw_text) @injection.content)
  (#eq? @_tag_name "script")
  (#set! injection.language "javascript"))

; Syntax highlight for onEVENT attributes
(attribute
  (attribute_name) @_attribute_name
  (quoted_attribute_value
    (attribute_value) @injection.content)
  (#match? @_attribute_name "^on[a-z]+$")
  (#set! injection.language "javascript"))
