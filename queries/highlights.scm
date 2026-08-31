[
  "let"
  "mut"
  "set"
  "while"
  "fun"
  "macro"
  "if"
  "$if"
  "import"
  "del"
  "begin"
  "ref"
  ] @keyword

((identifier) @operator
  (#match? @operator "^(\\+|\\-|\\*|/|mod|toNumber|toString|<|<=|>|>=|=|!=|not|len|empty\\?|head|tail|@|@@|append!?|concat!?|pop!?)$"))

(number) @number
(string) @string
(identifier) @variable
(bool) @constant.builtin

(comment) @comment

(field_access (identifier) @variable (identifier))

(parameter_list (identifier) @variable.parameter)
(capture) @variable.parameter
(mut_arg (identifier) @variable.parameter)
(ref_arg (identifier) @variable.parameter)

(macro_parameter_list (identifier) @variable.parameter)
(spread) @variable.parameter

(variable_def name: (identifier) @function value: (function_node))
(function_call function: (identifier) @function)
