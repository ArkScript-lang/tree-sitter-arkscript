/**
 * @file A small, lisp-inspired, functional scripting language
 * @author Lexy Plateau <lexy@elranet.eu>
 * @license MIT
 */

/// <reference types="tree-sitter-cli/dsl" />
// @ts-check

export default grammar({
  name: "arkscript",

  extras: $ => [
    /\s/,
    $.comment,
  ],

  rules: {
    source_file: $ => repeat($._expression),

    _expression: $ => choice(
      $.variable_def,
      $.function_node,
      $.condition,
      $.loop,
      $.import_node,
      $.block,
      $.macro_condition,
      $.macro,
      $.del_node,
      $.list_node,
      $.function_call,
      $.string,
      $.number,
      $.bool,
      $.nil,
      $.field_access,
      $.spread,
      $.identifier,
    ),

    bool: $ => choice(
      'true',
      'false'
    ),

    nil: $ => prec(
      1,
      choice(
        'nil',
        seq('(', ')')
      )
    ),

    string: $ => /r?"(\\\"|[^\"])*"/,

    number: $ => /[0-9]+(\.[0-9]+|[eE][+-][0-9]+)?/,

    variable_def: $ => seq(
      '(',
      choice('let', 'mut', 'set'),
      field('name', $._expression),
      field('value', $._expression),
      ')'
    ),

    field_access: $ => seq(
      $.identifier,
      '.',
      choice(
        $.identifier,
        $.field_access
      )
    ),

    spread: $ => /\.\.\.[A-Za-z:!?@_\-\+\*\/\|=<>%\$][A-Za-z0-9:!?@_\-+*/|=<>%\$]*/,
    identifier: $ => /[A-Za-z:!?@_\-\+\*\/\|=<>%\$][A-Za-z0-9:!?@_\-+*/|=<>%\$]*/,
    capture: $ => /&[A-Za-z:!?@_\-\+\*\/\|=<>%\$][A-Za-z0-9:!?@_\-+*/|=<>%\$]*/,
    import_name: $ => /:[A-Za-z:!?@_\-\+\*\/\|=<>%\$][A-Za-z0-9:!?@_\-+*/|=<>%\$]*/,

    function_node: $ => seq(
      '(',
      'fun',
      field('args', choice($.parameter_list, $._expression)),
      field('body', $._expression),
      ')'
    ),

    parameter_list: $ => prec(2, seq(
        '(',
        optional(
          repeat(
            prec(2, choice(
              $.identifier,
              $.capture,
              $.ref_arg,
              $.mut_arg
            ))
          )
        ),
        ')'
      )),

    ref_arg: $ => seq(
      '(',
      'ref',
      $.identifier,
      ')'
    ),
    mut_arg: $ => seq(
      '(',
      'mut',
      $.identifier,
      ')'
    ),

    condition: $ => seq(
      '(',
      'if',
      $._expression,
      $._expression,
      optional($._expression),
      ')'
    ),

    loop: $ => seq(
      '(',
      'while',
      field('condition', $._expression),
      field('body', $._expression),
      ')'
    ),

    package_name: $ => /[a-zA-Z][a-zA-Z_\-]+/,
    _package: $ => repeat1(
      choice(
        $.package_name,
        seq(
          $.package_name,
          '.',
          $._package
        )
      )
    ),

    import_node: $ => seq(
      '(',
      'import',
      field('package', $._package),
      optional(
        field('import_list', choice(
          ':*',
          repeat($.import_name)
        ))
      ),
      ')'
    ),

    block: $ => choice(
      seq(
        '{',
        optional(repeat($._expression)),
        '}'
      ),
      seq(
        '(',
        'begin',
        optional(repeat($._expression)),
        ')'
      )
    ),

    macro_condition: $ => seq(
      '(',
      '$if',
      field('condition', $._expression),
      field('then', $._expression),
      optional(field('else', $._expression)),
      ')'
    ),

    macro_parameter_list: $ => prec(2, seq(
      '(',
      optional(
        repeat(prec(2, $.identifier))
      ),
      optional($.spread),
      ')'
    )),

    macro: $ => seq(
      '(',
      'macro',
      field('name', $.identifier),
      optional($.macro_parameter_list),
      field('value', $._expression),
      ')'
    ),

    del_node: $ => seq(
      '(',
      'del',
      field('name', $.identifier),
      ')'
    ),

    function_call: $ => seq(
      '(',
      field('function', $._expression),
      optional(field('args', repeat($._expression))),
      ')'
    ),

    list_node: $ => choice(
      seq(
        '[',
        optional(repeat($._expression)),
        ']'
      ),
      seq(
        '(',
        'list',
        optional(repeat($._expression)),
        ')'
      )
    ),

    comment: $ => token(seq('#', /.*/)),
  }
});
